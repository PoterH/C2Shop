import { deliverBoleto } from './_boleto.js';
import { products } from './_products.js';
import { getEfiInstance, isMockMode } from './_efi.js';
import { sendConfirmationEmail } from './_email.js';
import { sendFacebookCapiEvent } from './_fbCapi.js';
import { errorDetails, firstValue, type ApiRequest, type ApiResponse } from './_http.js';
import type { Product } from './_products.js';

interface EmailItemInput {
  slug: string;
  name?: string;
  price?: number;
}

interface SendEmailBody {
  txid?: string;
  productSlug?: string;
  products?: EmailItemInput[];
  buyer?: { name?: string; email?: string; phone?: string };
  subOption?: string;
  paymentMethod?: string;
}

export default async function handler(req: ApiRequest<SendEmailBody>, res: ApiResponse) {
  // Configuração de CORS para desenvolvimento local e chamadas de produção
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const { txid, productSlug, products: items, buyer, subOption, paymentMethod } = req.body;

  if (!txid || (!productSlug && (!items || !Array.isArray(items))) || !buyer || !buyer.email || !buyer.name) {
    return res.status(400).json({ error: 'Parâmetros obrigatórios ausentes' });
  }

  if(paymentMethod === 'boleto') {
    if(!/^\d+$/.test(String(txid)))return res.status(400).json({error:'Boleto inválido.'});
    try {const result=await deliverBoleto(Number(txid));return res.status(result.paid?200:400).json({success:result.paid});}
    catch{return res.status(502).json({error:'Falha ao entregar boleto confirmado.'});}
  }
  // Backwards compatibility for single productSlug and array of products
  let emailItems: EmailItemInput[] = [];
  if (items && Array.isArray(items)) {
    emailItems = items;
  } else if (productSlug) {
    emailItems = [{ slug: productSlug }];
  }

  // Find all matched products
  const matchedProducts: Array<Product & { customSlug: string; customName: string }> = [];
  for (const item of emailItems) {
    let matched = products.find(p => p.slug === item.slug);
    if (!matched) {
      matched = products.find(p =>
        p.licenseOptions?.some(opt => opt.downloadSlug === item.slug)
      );
    }
    if (!matched) {
      return res.status(404).json({ error: `Produto não encontrado: ${item.slug}` });
    }
    matchedProducts.push({
      ...matched,
      customSlug: item.slug,
      customName: item.name || matched.name,
    });
  }

  let confirmedTotal: number | undefined;
  // Validação de segurança: verifica no Efí Bank se a transação do Pix realmente foi paga (CONCLUIDA)
  const isMock = isMockMode() || txid.startsWith('mock_');
  if (!isMock) {
    try {
      const efi = getEfiInstance();
      if (!efi) {
        throw new Error('Instância Efí não inicializada');
      }

      const response = await efi.pixDetailCharge({ txid });
      const paidValue = Number(response.valor?.original);
      if (Number.isFinite(paidValue) && paidValue > 0) confirmedTotal = paidValue;
      if (response.status !== 'CONCLUIDA') {
        return res.status(400).json({ 
          success: false, 
          error: 'Transação do Pix não concluída ou pendente de pagamento.',
          status: response.status 
        });
      }
    } catch (err) {
      console.error('Erro ao verificar status do Pix no Efí Bank:', err);
      return res.status(500).json({ 
        error: 'Erro de comunicação ao verificar status de pagamento com o Efí Bank.', 
        details: errorDetails(err)
      });
    }
  }

  // Dispara o envio do e-mail via Resend e evento Purchase na CAPI do Facebook
  try {
    const processedProducts = matchedProducts.map((p, idx) => {
      const itemOverridePrice = items?.[idx]?.price;
      let finalPrice = itemOverridePrice || p.price;
      if (p.isSubscription && !itemOverridePrice) {
        finalPrice = subOption === 'recurrent' ? (p.recurrencePrice || p.price) : p.price;
      } else if (!p.isSubscription) {
        finalPrice = finalPrice * 0.95; // Aplica desconto do Pix (5%) para exibir o valor correto do recibo
      }
      return {
        slug: p.customSlug || p.slug,
        name: p.customName || p.name,
        price: finalPrice
      };
    });

    if (confirmedTotal !== undefined) {
      const weight = processedProducts.reduce((sum, item) => sum + item.price, 0);
      let remaining = Math.round(confirmedTotal * 100);
      processedProducts.forEach((item, index) => {
        const cents = index === processedProducts.length - 1 ? remaining : Math.round(confirmedTotal! * 100 * item.price / weight);
        item.price = cents / 100;
        remaining -= cents;
      });
    }
    const totalValue = processedProducts.reduce((acc, item) => acc + item.price, 0);
    const clientIp = firstValue(req.headers['x-forwarded-for'])?.split(',')[0]?.trim() || req.socket?.remoteAddress;
    const userAgent = firstValue(req.headers['user-agent']);

    // Dispara evento Purchase via API de Conversões (deduplicado com navegador via eventId = txid)
    await sendFacebookCapiEvent({
      eventName: 'Purchase',
      eventId: String(txid),
      buyer: {
        name: buyer.name,
        email: buyer.email,
        phone: buyer.phone,
        clientIp,
        userAgent,
      },
      customData: {
        value: totalValue,
        currency: 'BRL',
        contentIds: processedProducts.map(p => p.slug),
        contentName: processedProducts.map(p => p.name).join(', '),
        numItems: processedProducts.length,
        orderId: String(txid),
      },
    });

    const emailResult = await sendConfirmationEmail({
      buyerName: buyer.name,
      buyerEmail: buyer.email,
      products: processedProducts,
      orderId: txid,
      paymentMethod: 'pix'
    });

    if (!emailResult.success) {
      return res.status(500).json({ success: false, error: emailResult.error });
    }

    return res.status(200).json({ success: true, message: 'E-mail enviado com sucesso!' });
  } catch (err) {
    console.error('Erro interno ao disparar e-mail de confirmação:', err);
    return res.status(500).json({ error: 'Erro interno ao disparar e-mail', details: errorDetails(err) });
  }
}

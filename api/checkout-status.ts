import { getEfiChargesInstance } from './_efi.js';
import { errorDetails, firstValue, type ApiRequest, type ApiResponse } from './_http.js';
import { getEfiInstance, isMockMode } from './_efi.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const txid = firstValue(req.query.txid);
  const created = firstValue(req.query.created);
  const chargeId = firstValue(req.query.chargeId);

  if (chargeId) {
    if(!/^\d+$/.test(String(chargeId)))return res.status(400).json({error:'Cobrança inválida'});
    try { const response=await getEfiChargesInstance().detailCharge({id:Number(chargeId)}); return res.status(200).json({success:true,status:['paid','settled'].includes(response.data?.status)?'CONCLUIDA':response.data?.status}); }
    catch {return res.status(502).json({error:'Não foi possível consultar o boleto.'});}
  }
  if (!txid) {
    return res.status(400).json({ error: 'txid é obrigatório' });
  }

  // MOCK MODE FOR EASY DEVELOPMENT
  if (isMockMode() || txid.startsWith('mock_')) {
    // Simula confirmação após 10 segundos com base no timestamp enviado pelo cliente
    const creationTime = Number(created) || Date.now();
    const elapsedTime = (Date.now() - creationTime) / 1000;

    if (elapsedTime >= 10) {
      return res.status(200).json({
        success: true,
        status: 'CONCLUIDA',
        mock: true
      });
    } else {
      return res.status(200).json({
        success: true,
        status: 'ATIVA',
        timeLeft: Math.max(0, Math.round(10 - elapsedTime)),
        mock: true
      });
    }
  }

  try {
    const efi = getEfiInstance();
    if (!efi) {
      throw new Error('Instância Efí não inicializada');
    }

    const response = await efi.pixDetailCharge({ txid });

    return res.status(200).json({
      success: true,
      status: response.status, // ativa, concluida, removida pelo usuario, etc.
    });
  } catch (error) {
    console.error('Erro ao consultar status do Pix:', error);
    return res.status(500).json({ 
      error: 'Erro ao consultar status no Efí Bank', 
      details: errorDetails(error)
    });
  }
}

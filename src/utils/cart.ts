import type { Product } from '../data/products';
import { getEffectiveCheckoutUrl, getInternationalCheckoutUrl } from '../data/internationalCheckouts.js';
import type { LanguageCode } from './locale';
import { orderBumpPrice, ORDER_BUMP_DISCOUNT_PERCENT } from '../data/orderBumps';
export const cartItemKey = (item: Product) => `${item.id}:${item.selectedLicenseOption?.quantity ?? 'base'}:${item.selectedSubOption ?? 'avulso'}`;
const basePrice = (item: Product) => item.selectedLicenseOption?.price ?? (item.isSubscription && item.selectedSubOption !== 'avulso' ? item.recurrencePrice ?? item.price : item.price);
export const itemUnitPrice = (item: Product) => item.orderBump ? orderBumpPrice(basePrice(item)) : basePrice(item);
export const itemCount = (item: Product) => Math.min(99, Math.max(1, Math.trunc(item.deviceCount || 1)));
export const itemTotal = (item: Product) => Math.round(itemUnitPrice(item) * itemCount(item) * 100) / 100;
export const itemVersion = (item: Product) => {
  const option = item.selectedLicenseOption;
  if (option?.year && !/^(windows|macos|mac)$/i.test(option.year.trim())) return option.year.trim();
  const version = option?.label || '';
  const selected = version.match(/(?:20\d{2}(?:\.\d+[a-z]?)?|\bX\d+\b|\d+(?:\.\d+)+(?:[a-z])?)/i)?.[0];
  return selected || item.version.match(/(?:20\d{2}(?:\.\d+[a-z]?)?|\bX\d+\b|\d+(?:\.\d+)*(?:[a-z])?)/i)?.[0] || item.version.replace(/Windows|macOS|[()]/gi, '').trim();
};
export const itemValidity = (item: Product) => item.isSubscription ? `Assinatura • ${item.selectedLicenseOption?.label || 'Mensal'}` : 'Licença vitalícia';
export const paymentUrl = (item: Product, international: boolean) => {
  const primary = getEffectiveCheckoutUrl(item, item.selectedLicenseOption, international);
  const url = /^https:\/\/pay\.cakto\.com\.br\//.test(primary || '') ? primary : getInternationalCheckoutUrl(item.id, item.selectedLicenseOption?.quantity, item.selectedLicenseOption?.downloadSlug);
  return /^https:\/\/pay\.cakto\.com\.br\//.test(url || '') ? url : undefined;
};
export const whatsappOrderUrl = (items: Product[], method: string) => {
  const details = items.map(item => `• ${item.name} — ${item.selectedLicenseOption?.label || item.version} — ${item.selectedLicenseOption?.platform || item.compatibility} — quantidade: ${itemCount(item)}${item.orderBump ? ` — oferta do checkout (${ORDER_BUMP_DISCOUNT_PERCENT}% off)` : ''}`).join('\n');
  return `https://wa.me/5581997349300?text=${encodeURIComponent(`Olá! Quero finalizar meu pedido via ${method}:\n${details}${new Set(items.map(item => item.id)).size >= 2 ? '\nQuero aproveitar os 10% de desconto para 2 softwares ou mais.' : ''}`)}`;
};

// International buyers finish on WhatsApp: the message, in the buyer's language, lists what is being bought
// (software, version, system, quantity and price as shown on the site) so support can send the payment.
const INTL_ORDER_TEXT: Record<LanguageCode, { intro: string; quantity: string; total: string; coupon: string; offer: string; buyer: string }> = {
  en: { intro: "Hello! I'm outside Brazil and would like to buy:", quantity: 'quantity', total: 'Total shown on the site', coupon: 'Coupon', offer: 'checkout offer', buyer: 'Name / email' },
  es: { intro: '¡Hola! Estoy fuera de Brasil y quiero comprar:', quantity: 'cantidad', total: 'Total mostrado en el sitio', coupon: 'Cupón', offer: 'oferta del checkout', buyer: 'Nombre / correo' },
  'pt-BR': { intro: 'Olá! Quero fazer um pagamento internacional para comprar:', quantity: 'quantidade', total: 'Total mostrado no site', coupon: 'Cupom', offer: 'oferta do checkout', buyer: 'Nome / e-mail' },
  'pt-PT': { intro: 'Olá! Estou fora do Brasil e quero comprar:', quantity: 'quantidade', total: 'Total mostrado no site', coupon: 'Cupão', offer: 'oferta do checkout', buyer: 'Nome / e-mail' },
};
export const internationalWhatsappOrderUrl = (
  items: Product[],
  language: LanguageCode,
  formatPrice: (amountBRL: number) => string,
  total: number,
  couponCode?: string,
  buyer?: { name: string; email: string },
) => {
  const copy = INTL_ORDER_TEXT[language] || INTL_ORDER_TEXT.en;
  const lines = items.map(item => {
    const option = item.selectedLicenseOption;
    const version = option?.label || item.version;
    const platform = (option?.platform || item.compatibility || '').replace(' e ', ' / ');
    const parts = [item.name, version, version.includes(platform) ? '' : platform, `${copy.quantity}: ${itemCount(item)}`, formatPrice(itemTotal(item))];
    if (item.orderBump) parts.push(`${copy.offer} (${ORDER_BUMP_DISCOUNT_PERCENT}% off)`);
    return `• ${parts.filter(Boolean).join(' — ')}`;
  });
  if (couponCode) lines.push(`${copy.coupon}: ${couponCode}`);
  const contact = [buyer?.name.trim(), buyer?.email.trim()].filter(Boolean).join(' / ');
  return `https://wa.me/5581997349300?text=${encodeURIComponent(`${copy.intro}\n${lines.join('\n')}\n${copy.total}: ${formatPrice(total)}${contact ? `\n${copy.buyer}: ${contact}` : ''}`)}`;
};

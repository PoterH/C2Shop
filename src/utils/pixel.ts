declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
  }
}

export const FB_PIXEL_ID = '2173184286781548';
export const GOOGLE_ADS_ID = 'AW-18525568667';
export const GOOGLE_ADS_PURCHASE_SEND_TO = 'AW-18525568667/_shwCMrG2NgdEJv91oFF';

const GA_EVENT_MAP: Record<string, string> = {
  ViewContent: 'view_item',
  AddToCart: 'add_to_cart',
  InitiateCheckout: 'begin_checkout',
  AddPaymentInfo: 'add_payment_info',
  Purchase: 'purchase',
  Contact: 'contact',
};

export const trackPageView = () => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'PageView');
  }
};

export const trackEvent = (
  eventName: string,
  data?: Record<string, any>,
  eventId?: string
) => {
  if (typeof window === 'undefined') return;

  const payload = data || {};

  if (window.fbq) {
    if (eventId) {
      window.fbq('track', eventName, payload, { eventID: eventId });
    } else {
      window.fbq('track', eventName, payload);
    }
  }

  if (window.gtag) {
    const gaEvent = GA_EVENT_MAP[eventName] || eventName;
    if (eventName === 'Purchase') {
      window.gtag('event', 'conversion', {
        send_to: GOOGLE_ADS_PURCHASE_SEND_TO,
        value: Number(payload.value) || 0,
        currency: payload.currency || 'BRL',
        ...(eventId ? { transaction_id: eventId } : {}),
      });
    }
    window.gtag('event', gaEvent, {
      ...(eventId ? { transaction_id: eventId } : {}),
      ...(payload.value !== undefined ? { value: Number(payload.value) } : {}),
      ...(payload.currency ? { currency: payload.currency } : {}),
      ...(payload.content_ids ? { item_ids: payload.content_ids } : {}),
      ...(payload.content_name ? { item_name: payload.content_name } : {}),
      ...(payload.num_items !== undefined ? { num_items: payload.num_items } : {}),
    });
  }
};

import { formatWhatsAppMessage } from '../utils/formatWhatsAppMessage.js';

export const whatsappService = {
  createOrderNotification: (orderData, settings) => {
    const text = formatWhatsAppMessage({
      ...orderData,
      currency: settings?.currencySymbol || '₹'
    });

    const cleanPhone = (settings?.whatsappNumber || process.env.WHATSAPP_PHONE || '').replace(/\D/g, '');
    const encoded = encodeURIComponent(text);
    return `https://wa.me/${cleanPhone}?text=${encoded}`;
  }
};

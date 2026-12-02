/**
 * WhatsApp Order Message Formatter & Link Generator
 */

export const generateWhatsAppMessage = ({
  orderId,
  customerName,
  customerPhone,
  customerAddress,
  tableNumber,
  orderType, // 'dine_in' | 'takeaway' | 'delivery'
  items,
  specialInstructions,
  subTotal,
  taxAmount,
  serviceCharge,
  grandTotal,
  currency = '₹',
  paymentMethod = 'Cash / Counter'
}) => {
  const line = '──────────────────────';
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  let msg = `*NEW ORDER: #${orderId}*\n`;
  msg += `_Placed at: ${timeStr}_\n`;
  msg += `${line}\n`;
  if (customerName) msg += `*Customer:* ${customerName}\n`;
  if (customerPhone) msg += `*Phone:* ${customerPhone}\n`;
  msg += `*Type:* ${
    orderType === 'dine_in'
      ? `Dine-In (Table #${tableNumber})`
      : orderType === 'delivery'
      ? 'Home Delivery'
      : 'Takeaway / Parcel'
  }\n`;
  if (customerAddress) msg += `*Address:* ${customerAddress}\n`;
  msg += `*Payment:* ${paymentMethod}\n`;
  msg += `${line}\n`;
  msg += `*ORDER ITEMS:*\n`;

  items.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    const dietLabel = item.isVeg !== false ? '[VEG]' : '[NON-VEG]';
    msg += `${index + 1}. ${dietLabel} *${item.name}* x ${item.quantity} = ${currency}${itemTotal}\n`;
    if (item.specialNotes) {
      msg += `   -> _Note: ${item.specialNotes}_\n`;
    }
  });

  msg += `${line}\n`;
  msg += `*Subtotal:* ${currency}${subTotal.toFixed(2)}\n`;
  if (taxAmount > 0) msg += `*Taxes & GST:* ${currency}${taxAmount.toFixed(2)}\n`;
  if (serviceCharge > 0) msg += `*Packaging / Service:* ${currency}${serviceCharge.toFixed(2)}\n`;
  msg += `*TOTAL AMOUNT:* *${currency}${grandTotal.toFixed(2)}*\n`;
  msg += `${line}\n`;

  if (specialInstructions && specialInstructions.trim()) {
    msg += `*Chef Notes:* ${specialInstructions.trim()}\n`;
    msg += `${line}\n`;
  }

  msg += `_Thank you for ordering with us! Please confirm this order to start kitchen preparation._`;

  return msg;
};

export const getWhatsAppUrl = (phoneNumber, message) => {
  // Strip non-digits
  const cleanPhone = (phoneNumber || '').replace(/\D/g, '');
  const encodedMsg = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMsg}`;
};

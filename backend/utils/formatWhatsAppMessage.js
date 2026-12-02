export const formatWhatsAppMessage = ({
  orderId,
  customerName,
  customerPhone,
  customerAddress,
  tableNumber,
  orderType,
  items,
  specialInstructions,
  subTotal,
  taxAmount,
  serviceCharge,
  grandTotal,
  currency = '₹',
  paymentMethod = 'Counter'
}) => {
  const line = '──────────────────────';
  let msg = `*NEW ORDER: #${orderId}*\n`;
  msg += `${line}\n`;
  if (customerName) msg += `*Customer:* ${customerName}\n`;
  if (customerPhone) msg += `*Phone:* ${customerPhone}\n`;
  msg += `*Type:* ${
    orderType === 'dine_in'
      ? `Dine-In (Table #${tableNumber})`
      : orderType === 'delivery'
      ? 'Home / Office Delivery'
      : 'Takeaway / Parcel'
  }\n`;
  if (customerAddress) msg += `*Address:* ${customerAddress}\n`;
  msg += `*Payment:* ${paymentMethod}\n`;
  msg += `${line}\n`;
  msg += `*ORDER ITEMS:*\n`;

  items.forEach((item, index) => {
    msg += `${index + 1}. *${item.name}* x ${item.quantity} = ${currency}${item.price * item.quantity}\n`;
    if (item.specialNotes) {
      msg += `   -> _Note: ${item.specialNotes}_\n`;
    }
  });

  msg += `${line}\n`;
  msg += `*Subtotal:* ${currency}${subTotal}\n`;
  if (taxAmount > 0) msg += `*Tax / GST:* ${currency}${taxAmount}\n`;
  if (serviceCharge > 0) msg += `*Packaging:* ${currency}${serviceCharge}\n`;
  msg += `*TOTAL:* *${currency}${grandTotal}*\n`;

  if (specialInstructions) {
    msg += `${line}\n*Notes:* ${specialInstructions}\n`;
  }

  return msg;
};

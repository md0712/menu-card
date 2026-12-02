/**
 * Enhanced Bill / Receipt Printing Utility
 * Generates a modern, clean, thermal-compatible 80mm POS receipt & PDF invoice.
 */
const formatPhone = (raw) => {
  if (!raw) return '';
  const str = String(raw).trim();
  return str.startsWith('+') ? str : `+${str}`;
};

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const printCustomerBill = (order, settings = {}) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to print the bill.');
    return;
  }

  const restaurantName = settings.shopName || settings.restaurantName || 'Gourmet Feast';
  const logo = settings.logo || '';
  const tagline = settings.tagline || 'Fresh Flavors, Memorable Moments';
  const address = settings.address || '124 Park Avenue, Food Street, City Center';
  const phone = formatPhone(settings.whatsappNumber || '919498501925');
  const upiId = settings.upiId || '';
  const orderId = order.orderId || order.id || 'GF-000';
  const orderDate =
    order.orderDateTime ||
    new Date(order.createdAt || Date.now()).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  const isDineIn = order.orderType === 'dine_in';
  const isDelivery = order.orderType === 'delivery';
  const table = isDineIn
    ? `Table #${order.tableNumber || '1'}`
    : isDelivery
    ? 'Home Delivery'
    : 'Takeaway Parcel';
  const customer = order.customerName || '';
  const customerPhone = formatPhone(order.customerPhone || '');
  const customerAddress = order.customerAddress || '';
  const items = order.items || [];
  const subTotal = Number(order.subTotal || 0).toFixed(2);
  const tax = Number(order.taxAmount || 0).toFixed(2);
  const service = Number(order.serviceCharge || 0).toFixed(2);
  const total = Number(order.grandTotal || 0).toFixed(2);

  // Generate QR for quick UPI or order tracking
  const upiQrUrl = upiId
    ? `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(
        `upi://pay?pa=${upiId}&pn=${encodeURIComponent(restaurantName)}&am=${total}&cu=INR`
      )}`
    : `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(
        `${window.location.origin}/orders?id=${orderId}`
      )}`;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>Invoice - ${escapeHtml(orderId)} - ${escapeHtml(restaurantName)}</title>
        <style>
          @page {
            size: 80mm auto;
            margin: 4mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            font-size: 12px;
            color: #111827;
            margin: 0;
            padding: 20px 10px;
            background: #f1f5f9;
            line-height: 1.45;
          }
          .receipt-card {
            width: 100%;
            max-width: 340px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 16px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 10px 28px rgba(15, 23, 42, 0.08);
            overflow: hidden;
          }
          .top-accent {
            height: 6px;
            background: linear-gradient(90deg, #ea580c 0%, #f59e0b 100%);
          }
          .receipt-body {
            padding: 18px 16px 16px 16px;
          }

          /* Header Section */
          .header {
            text-align: center;
            padding-bottom: 12px;
            border-bottom: 1.5px dashed #cbd5e1;
          }
          .header .logo-img {
            max-height: 52px;
            max-width: 140px;
            object-fit: contain;
            margin: 0 auto 8px auto;
            display: block;
            border-radius: 10px;
          }
          .header h1 {
            margin: 0;
            font-size: 19px;
            font-weight: 800;
            letter-spacing: -0.3px;
            color: #0f172a;
          }
          .header .tagline {
            font-size: 10.5px;
            color: #64748b;
            margin: 2px 0 6px 0;
            font-weight: 500;
          }
          .header .contact-info {
            font-size: 10px;
            color: #475569;
            margin: 2px 0;
          }
          .tax-badge {
            display: inline-block;
            margin-top: 8px;
            padding: 3px 12px;
            background: #0f172a;
            color: #ffffff;
            border-radius: 999px;
            font-size: 9.5px;
            font-weight: 800;
            letter-spacing: 1px;
            text-transform: uppercase;
          }

          /* Meta Card */
          .meta-card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 10px 12px;
            margin: 12px 0;
            font-size: 11px;
          }
          .meta-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 7px;
            margin-bottom: 7px;
            border-bottom: 1px solid #e2e8f0;
          }
          .bill-no {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 12.5px;
            font-weight: 800;
            color: #0f172a;
          }
          .mode-pill {
            display: inline-block;
            padding: 2px 8px;
            background: #fff7ed;
            color: #c2410c;
            border: 1px solid #fed7aa;
            font-weight: 800;
            font-size: 9.5px;
            border-radius: 999px;
            text-transform: uppercase;
          }
          .meta-row {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 8px;
            margin-bottom: 3px;
            color: #475569;
            font-size: 10.5px;
          }
          .meta-row:last-child {
            margin-bottom: 0;
          }
          .meta-row b {
            color: #0f172a;
          }
          .address-box {
            margin-top: 6px;
            padding-top: 6px;
            border-top: 1px dashed #cbd5e1;
            font-size: 10.5px;
            color: #334155;
            line-height: 1.35;
          }

          /* Items Table */
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 10px 0;
            font-size: 11px;
          }
          .items-table th {
            border-top: 1px solid #e2e8f0;
            border-bottom: 1px solid #e2e8f0;
            background: #f8fafc;
            padding: 6px 4px;
            font-weight: 800;
            font-size: 9.5px;
            color: #64748b;
            letter-spacing: 0.5px;
            text-transform: uppercase;
          }
          .items-table td {
            padding: 7px 4px;
            vertical-align: middle;
            border-bottom: 1px dashed #f1f5f9;
          }
          .item-title {
            display: flex;
            align-items: flex-start;
            gap: 6px;
          }
          .veg-mark {
            width: 10px;
            height: 10px;
            border: 1.5px solid #16a34a;
            border-radius: 2px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            margin-top: 2px;
          }
          .veg-mark::after {
            content: '';
            width: 5px;
            height: 5px;
            border-radius: 50%;
            background: #16a34a;
          }
          .nonveg-mark {
            border-color: #dc2626;
          }
          .nonveg-mark::after {
            background: #dc2626;
          }
          .item-name {
            font-weight: 700;
            color: #0f172a;
            font-size: 11px;
            line-height: 1.3;
          }
          .qty-pill {
            display: inline-block;
            background: #f1f5f9;
            color: #0f172a;
            font-weight: 800;
            font-size: 10px;
            padding: 1px 6px;
            border-radius: 6px;
          }
          .num {
            font-variant-numeric: tabular-nums;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          }

          /* Totals Section */
          .totals {
            border-top: 1.5px dashed #cbd5e1;
            padding-top: 10px;
            margin-top: 6px;
            font-size: 11px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            color: #475569;
            margin-bottom: 4px;
          }
          .total-row span:last-child {
            font-weight: 700;
            color: #0f172a;
          }
          .grand-total-box {
            background: #0f172a;
            color: #ffffff;
            padding: 10px 12px;
            border-radius: 12px;
            margin: 10px 0 8px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .grand-total-label {
            font-size: 10.5px;
            font-weight: 800;
            letter-spacing: 0.8px;
            text-transform: uppercase;
            color: #cbd5e1;
          }
          .grand-total-value {
            font-size: 17px;
            font-weight: 900;
            color: #fbbf24;
          }

          /* Verification Stamp */
          .verified-stamp {
            text-align: center;
            padding: 6px 10px;
            margin: 8px 0;
            background: #ecfdf5;
            border: 1px solid #a7f3d0;
            border-radius: 10px;
            color: #047857;
            font-weight: 800;
            font-size: 9.5px;
            letter-spacing: 0.6px;
            text-transform: uppercase;
          }

          /* QR & Barcode Section */
          .qr-section {
            text-align: center;
            margin: 10px 0 8px 0;
            padding: 10px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
          }
          .qr-img {
            width: 88px;
            height: 88px;
            margin: 0 auto 5px auto;
            display: block;
            border-radius: 8px;
            background: #fff;
            padding: 4px;
            border: 1px solid #e2e8f0;
          }
          .qr-caption {
            font-size: 9.5px;
            font-weight: 700;
            color: #475569;
            margin: 0;
          }
          .barcode-bars {
            margin: 6px auto 0 auto;
            width: 140px;
            height: 18px;
            background: repeating-linear-gradient(
              90deg,
              #1e293b 0px,
              #1e293b 2px,
              transparent 2px,
              transparent 4px,
              #1e293b 4px,
              #1e293b 5px,
              transparent 5px,
              transparent 8px
            );
            opacity: 0.75;
          }

          /* Footer */
          .footer {
            text-align: center;
            margin-top: 10px;
            padding-top: 10px;
            border-top: 1.5px dashed #cbd5e1;
            font-size: 10px;
            color: #64748b;
          }
          .footer .bold-msg {
            font-weight: 800;
            font-size: 11px;
            color: #0f172a;
            margin: 0 0 2px 0;
            letter-spacing: 0.4px;
          }
          .print-btn-wrap {
            max-width: 340px;
            margin: 12px auto 0 auto;
            text-align: center;
          }
          .print-btn {
            width: 100%;
            padding: 10px 16px;
            background: #ea580c;
            color: #fff;
            border: none;
            border-radius: 10px;
            font-weight: 800;
            font-size: 12px;
            cursor: pointer;
          }

          @media print {
            body {
              background: #fff;
              padding: 0;
            }
            .receipt-card {
              max-width: 100%;
              border: none;
              border-radius: 0;
              box-shadow: none;
            }
            .receipt-body {
              padding: 4px 2px;
            }
            .no-print {
              display: none !important;
            }
          }
        </style>
      </head>
      <body>
        <div class="receipt-card">
          <div class="top-accent"></div>
          <div class="receipt-body">
            <div class="header">
              ${logo ? `<img src="${escapeHtml(logo)}" alt="${escapeHtml(restaurantName)}" class="logo-img" />` : ''}
              <h1>${escapeHtml(restaurantName)}</h1>
              <p class="tagline">${escapeHtml(tagline)}</p>
              <p class="contact-info">${escapeHtml(address)}</p>
              <p class="contact-info">WhatsApp Orders: ${escapeHtml(phone)}</p>
              <div class="tax-badge">TAX INVOICE / CASH BILL</div>
            </div>

            <div class="meta-card">
              <div class="meta-top">
                <span class="bill-no">#${escapeHtml(orderId)}</span>
                <span class="mode-pill">${isDineIn ? escapeHtml(table) : isDelivery ? 'Delivery' : 'Takeaway'}</span>
              </div>
              <div class="meta-row">
                <span>Date: ${escapeHtml(orderDate)}</span>
              </div>
              <div class="meta-row">
                <span><b>${escapeHtml(customer || customerPhone || 'Customer')}</b></span>
                ${customer && customerPhone ? `<span class="num">${escapeHtml(customerPhone)}</span>` : ''}
              </div>
              ${
                customerAddress
                  ? `<div class="address-box"><b>Address:</b> ${escapeHtml(customerAddress)}</div>`
                  : ''
              }
            </div>

            <table class="items-table">
              <thead>
                <tr>
                  <th align="left" style="width: 48%;">Item</th>
                  <th align="center" style="width: 14%;">Qty</th>
                  <th align="right" style="width: 18%;">Rate</th>
                  <th align="right" style="width: 20%;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${items
                  .map(
                    (item) => `
                  <tr>
                    <td align="left">
                      <div class="item-title">
                        <span class="veg-mark ${item.isVeg === false ? 'nonveg-mark' : ''}"></span>
                        <span class="item-name">${escapeHtml(item.name)}</span>
                      </div>
                    </td>
                    <td align="center"><span class="qty-pill">x${item.quantity}</span></td>
                    <td align="right" class="num">₹${Number(item.price).toFixed(0)}</td>
                    <td align="right" class="num"><b>₹${Number(item.price * item.quantity).toFixed(2)}</b></td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>

            <div class="totals">
              <div class="total-row">
                <span>Item Subtotal</span>
                <span class="num">₹${subTotal}</span>
              </div>

              ${
                Number(tax) > 0
                  ? `<div class="total-row">
                      <span>GST / Tax (5%)</span>
                      <span class="num">₹${tax}</span>
                    </div>`
                  : ''
              }

              ${
                Number(service) > 0
                  ? `<div class="total-row">
                      <span>${isDelivery ? 'Packaging & Delivery' : 'Packaging Charge'}</span>
                      <span class="num">₹${service}</span>
                    </div>`
                  : ''
              }

              <div class="grand-total-box">
                <span class="grand-total-label">Net Amount</span>
                <span class="grand-total-value num">₹${total}</span>
              </div>
            </div>

            <div class="verified-stamp">
              ✓ Order Confirmed &amp; Kitchen Dispatched
            </div>

            <div class="qr-section">
              <img src="${upiQrUrl}" alt="Scan QR" class="qr-img" />
              <p class="qr-caption">${
                upiId ? 'Scan with GPay / PhonePe / Paytm to Pay' : 'Scan to Track Order Status Live'
              }</p>
              <div class="barcode-bars"></div>
            </div>

            <div class="footer">
              <p class="bold-msg">THANK YOU FOR VISITING!</p>
              <p style="margin: 2px 0;">We hope you loved your food. Please visit again.</p>
              <p style="font-size: 9px; color: #94a3b8; margin-top: 5px;">
                ${escapeHtml(restaurantName)} • Powered by Digital Menu POS
              </p>
            </div>
          </div>
        </div>

        <div class="print-btn-wrap no-print">
          <button class="print-btn" onclick="window.print()">Print / Save Receipt as PDF</button>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
    </html>
  `);

  printWindow.document.close();
};

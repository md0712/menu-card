/**
 * Enhanced Bill / Receipt Printing Utility
 * Generates an official, thermal-compatible 80mm POS receipt with professional formatting, icons, and styling.
 */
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
  const phone = settings.whatsappNumber || '919498501925';
  const upiId = settings.upiId || '';
  const orderId = order.orderId || order.id || 'GF-000';
  const orderDate = order.orderDateTime || new Date(order.createdAt || Date.now()).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
  const isDineIn = order.orderType === 'dine_in';
  const table = isDineIn ? `Table #${order.tableNumber || '1'}` : 'Takeaway Parcel';
  const customer = order.customerName || 'Valued Guest';
  const customerPhone = order.customerPhone || '';
  const items = order.items || [];
  const subTotal = Number(order.subTotal || 0).toFixed(2);
  const tax = Number(order.taxAmount || 0).toFixed(2);
  const service = Number(order.serviceCharge || 0).toFixed(2);
  const total = Number(order.grandTotal || 0).toFixed(2);

  // Generate QR for quick UPI or order tracking
  const upiQrUrl = upiId
    ? `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
        `upi://pay?pa=${upiId}&pn=${encodeURIComponent(restaurantName)}&am=${total}&cu=INR`
      )}`
    : `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
        `${window.location.origin}/orders?id=${orderId}`
      )}`;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>Invoice - ${orderId} - ${restaurantName}</title>
        <style>
          @page {
            size: 80mm auto;
            margin: 3mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body {
            font-family: 'Courier New', Courier, monospace;
            font-size: 12px;
            color: #111;
            width: 100%;
            max-width: 310px;
            margin: 0 auto;
            padding: 8px 6px;
            line-height: 1.35;
            background: #fff;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .text-left { text-align: left; }
          .bold { font-weight: 700; }
          .uppercase { text-transform: uppercase; }

          /* Header Section */
          .header {
            text-align: center;
            border-bottom: 1.5px dashed #333;
            padding-bottom: 8px;
            margin-bottom: 8px;
          }
          .header .logo-img {
            max-height: 48px;
            max-width: 130px;
            object-fit: contain;
            margin: 0 auto 5px auto;
            display: block;
          }
          .header h1 {
            margin: 0;
            font-size: 17px;
            font-weight: 800;
            letter-spacing: 0.5px;
            color: #000;
          }
          .header .tagline {
            font-size: 10px;
            color: #444;
            margin: 2px 0 4px 0;
            font-style: italic;
          }
          .header .contact-info {
            font-size: 10px;
            color: #333;
            margin: 1px 0;
            line-height: 1.25;
          }
          .tax-badge {
            display: inline-block;
            margin-top: 5px;
            padding: 2px 8px;
            border: 1px solid #111;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 1px;
            text-transform: uppercase;
          }

          /* Meta Box */
          .meta-box {
            font-size: 11px;
            border-bottom: 1px dashed #333;
            padding-bottom: 6px;
            margin-bottom: 8px;
          }
          .meta-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 3px;
          }
          .mode-pill {
            display: inline-block;
            padding: 1px 6px;
            background: #000;
            color: #fff;
            font-weight: bold;
            font-size: 10px;
            border-radius: 3px;
          }

          /* Items Table */
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 8px;
            font-size: 11px;
          }
          .items-table th {
            border-top: 1px dashed #333;
            border-bottom: 1px dashed #333;
            padding: 5px 0;
            font-weight: 800;
            font-size: 10px;
            text-transform: uppercase;
          }
          .items-table td {
            padding: 4px 0;
            vertical-align: top;
          }
          .item-name {
            font-weight: 700;
            color: #000;
          }
          .food-dot {
            font-size: 9px;
            margin-right: 3px;
          }

          /* Totals Section */
          .totals {
            border-top: 1px dashed #333;
            padding-top: 6px;
            margin-top: 4px;
            font-size: 11px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 3px;
          }
          .grand-total-box {
            border-top: 2px solid #000;
            border-bottom: 2px solid #000;
            padding: 6px 0;
            margin: 6px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 15px;
            font-weight: 900;
          }

          /* Verification Stamp */
          .verified-stamp {
            text-align: center;
            padding: 4px;
            margin: 8px 0;
            border: 1px dashed #16a34a;
            color: #16a34a;
            font-weight: bold;
            font-size: 10px;
            letter-spacing: 0.5px;
            text-transform: uppercase;
          }

          /* QR & Barcode Section */
          .qr-section {
            text-align: center;
            margin: 10px 0 6px 0;
            padding: 6px 0;
            border-top: 1px dashed #ccc;
          }
          .qr-img {
            width: 80px;
            height: 80px;
            margin: 0 auto 3px auto;
            display: block;
          }
          .qr-caption {
            font-size: 9px;
            color: #444;
          }
          .barcode {
            font-family: 'Libre Barcode 39', monospace, sans-serif;
            font-size: 24px;
            letter-spacing: 4px;
            margin: 4px 0 1px 0;
          }

          /* Footer */
          .footer {
            text-align: center;
            margin-top: 8px;
            padding-top: 6px;
            border-top: 1px dashed #333;
            font-size: 10px;
            color: #333;
          }
          .footer .bold-msg {
            font-weight: 800;
            font-size: 11px;
            margin-bottom: 2px;
          }

          @media print {
            body { max-width: 100%; padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        
        {/* 1. Header with Logo & Store Info */}
        <div class="header">
          ${logo ? `<img src="${logo}" alt="${restaurantName}" class="logo-img" />` : ''}
          <h1>${restaurantName}</h1>
          <p class="tagline">${tagline}</p>
          <p class="contact-info">📍 ${address}</p>
          <p class="contact-info">📞 WhatsApp Orders: +${phone}</p>
          <div class="tax-badge">TAX INVOICE / CASH BILL</div>
        </div>

        {/* 2. Order & Customer Meta */}
        <div class="meta-box">
          <div class="meta-row">
            <span>Bill No: <b style="font-size: 13px;">#${orderId}</b></span>
            <span class="mode-pill">${isDineIn ? `🍽️ ${table}` : '🛍️ Takeaway'}</span>
          </div>
          <div class="meta-row">
            <span>📅 Date: ${orderDate}</span>
          </div>
          <div class="meta-row">
            <span>👤 Guest: <b>${customer}</b></span>
            ${customerPhone ? `<span>📱 +${customerPhone}</span>` : ''}
          </div>
        </div>

        {/* 3. Itemized Order Table */}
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
                  <span class="food-dot">${item.isVeg !== false ? '🟢' : '🔴'}</span>
                  <span class="item-name">${item.name}</span>
                </td>
                <td align="center"><b>x${item.quantity}</b></td>
                <td align="right">₹${Number(item.price).toFixed(0)}</td>
                <td align="right"><b>₹${Number(item.price * item.quantity).toFixed(2)}</b></td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        {/* 4. Financial Calculations */}
        <div class="totals">
          <div class="total-row">
            <span>Item Subtotal:</span>
            <span>₹${subTotal}</span>
          </div>

          ${Number(tax) > 0 ? `
            <div class="total-row">
              <span>GST / Tax (5%):</span>
              <span>₹${tax}</span>
            </div>
          ` : ''}

          ${Number(service) > 0 ? `
            <div class="total-row">
              <span>Packaging / Delivery:</span>
              <span>₹${service}</span>
            </div>
          ` : ''}

          <div class="grand-total-box">
            <span>NET AMOUNT:</span>
            <span>₹${total}</span>
          </div>
        </div>

        {/* 5. Verified Status Stamp */}
        <div class="verified-stamp">
          ✓ ORDER CONFIRMED & KITCHEN DISPATCHED
        </div>

        {/* 6. UPI Scan & Pay / Track QR Code */}
        <div class="qr-section">
          <img src="${upiQrUrl}" alt="Scan QR" class="qr-img" />
          <p class="qr-caption">${upiId ? 'Scan with GPay / PhonePe / Paytm to Pay' : 'Scan to Track Order Status Live'}</p>
          <div class="barcode">||| | |||| || ||| |||| |</div>
        </div>

        {/* 7. Footer Thank You Note */}
        <div class="footer">
          <p class="bold-msg">*** THANK YOU FOR VISITING ***</p>
          <p style="margin: 2px 0;">We hope you loved your food! Please visit again.</p>
          <p style="font-size: 8.5px; color: #666; margin-top: 4px;">
            ${restaurantName} • Powered by Digital Menu POS
          </p>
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

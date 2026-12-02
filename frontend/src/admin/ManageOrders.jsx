import React, { useState, useEffect } from 'react';
import { Printer, RefreshCw, Utensils, Receipt, MapPin } from 'lucide-react';
import { api } from '../services/api';
import AdminNavbar from './AdminNavbar';
import { printCustomerBill } from '../utils/billPrinter';

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [settings, setSettings] = useState({});

  useEffect(() => {
    loadOrders();
    api.getSettings().then((s) => s && setSettings(s)).catch(() => {});
    const interval = setInterval(loadOrders, 4000);
    return () => clearInterval(interval);
  }, []);

  async function loadOrders() {
    const data = await api.getOrders();
    setOrders(data);
  }

  const handleUpdateStatus = async (orderId, newStatus) => {
    await api.updateOrderStatus(orderId, newStatus);
    loadOrders();
  };

  const handlePrintKOT = (order) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>KOT - Order #${order.orderId || order.id}</title>
          <style>
            body { font-family: monospace; padding: 20px; font-size: 14px; max-width: 300px; margin: auto; }
            .header { text-align: center; border-bottom: 2px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
            .item { display: flex; justify-content: space-between; margin-bottom: 5px; }
            .footer { border-top: 2px dashed #000; padding-top: 10px; margin-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h3>KITCHEN ORDER TICKET (KOT)</h3>
            <p>Order #${order.orderId || order.id}</p>
            <p>${order.orderType === 'dine_in' ? `Table: <b>${order.tableNumber || '1'}</b>` : order.orderType === 'delivery' ? '<b>HOME DELIVERY</b>' : '<b>TAKEAWAY</b>'}</p>
            <p>Time: ${new Date(order.createdAt).toLocaleTimeString()}</p>
          </div>
          <div>
            ${order.items.map((i) => `<div class="item"><span>${i.quantity}x ${i.name}</span></div>`).join('')}
          </div>
          ${order.specialInstructions ? `<div style="margin-top:10px;font-weight:bold;">Notes: ${order.specialInstructions}</div>` : ''}
          <div class="footer">
            <p>Guest: ${order.customerName || 'Diner'}</p>
            ${order.customerPhone ? `<p>Phone: ${order.customerPhone}</p>` : ''}
            ${order.customerAddress ? `<p>Address: <b>${order.customerAddress}</b></p>` : ''}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const filtered = orders.filter((o) => {
    if (filterStatus !== 'all' && o.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50/70 pb-20 lg:pl-64">
      
      <AdminNavbar title="Live Kitchen Orders" badge={`${orders.length} total`} />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
        
        {/* Status Filters Bar - Horizontal swipe on mobile */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-white p-1 rounded-2xl border border-gray-200 text-xs font-bold w-full sm:w-auto">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap min-h-[36px] ${
                filterStatus === 'all' ? 'bg-gray-900 text-white' : 'text-gray-600'
              }`}
            >
              All ({orders.length})
            </button>
            <button
              onClick={() => setFilterStatus('pending')}
              className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap min-h-[36px] ${
                filterStatus === 'pending' ? 'bg-amber-500 text-white' : 'text-amber-800'
              }`}
            >
              Pending ({orders.filter((o) => o.status === 'pending').length})
            </button>
            <button
              onClick={() => setFilterStatus('preparing')}
              className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap min-h-[36px] ${
                filterStatus === 'preparing' ? 'bg-blue-600 text-white' : 'text-blue-800'
              }`}
            >
              Preparing ({orders.filter((o) => o.status === 'preparing').length})
            </button>
            <button
              onClick={() => setFilterStatus('ready')}
              className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap min-h-[36px] ${
                filterStatus === 'ready' ? 'bg-emerald-600 text-white' : 'text-emerald-800'
              }`}
            >
              Ready ({orders.filter((o) => o.status === 'ready').length})
            </button>
            <button
              onClick={() => setFilterStatus('completed')}
              className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap min-h-[36px] ${
                filterStatus === 'completed' ? 'bg-gray-700 text-white' : 'text-gray-600'
              }`}
            >
              Served ({orders.filter((o) => o.status === 'completed').length})
            </button>
          </div>
        </div>

        {/* Orders Cards Grid - 1 col on mobile, 2 on tablet, 3 on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {filtered.map((order) => {
            const orderId = order.orderId || order.id;
            return (
              <div
                key={orderId}
                className={`bg-white rounded-2xl sm:rounded-3xl border shadow-xs p-4 sm:p-5 flex flex-col justify-between transition-all ${
                  order.status === 'pending'
                    ? 'border-amber-300 ring-2 ring-amber-400/20'
                    : 'border-gray-100'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-sm text-gray-900">#{orderId}</span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-gray-100 text-gray-800">
                        {order.orderType === 'dine_in'
                          ? `Table ${order.tableNumber}`
                          : order.orderType === 'delivery'
                          ? 'Delivery'
                          : 'Takeaway'}
                      </span>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                        order.status === 'pending'
                          ? 'bg-amber-100 text-amber-800 animate-pulse'
                          : order.status === 'preparing'
                          ? 'bg-blue-100 text-blue-800'
                          : order.status === 'ready'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="py-2 text-[11px] text-gray-500 flex justify-between">
                    <span>
                      Customer: <b>{order.customerName || order.customerPhone || 'Mobile Customer'}</b>
                      {order.customerName && order.customerPhone ? ` (${order.customerPhone})` : ''}
                    </span>
                    <span>{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  {order.customerAddress && (
                    <div className="mb-2 px-2.5 py-2 rounded-xl bg-brand-50/70 border border-brand-100 text-[11px] text-gray-700 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                      <span className="font-medium leading-snug">{order.customerAddress}</span>
                    </div>
                  )}

                  {/* Items list */}
                  <div className="bg-gray-50 rounded-xl p-3 my-1.5 space-y-1 text-xs">
                    {order.items?.map((it, idx) => (
                      <div key={idx} className="flex justify-between font-medium text-gray-800">
                        <span>{it.quantity}x {it.name}</span>
                        <span className="font-bold">₹{it.price * it.quantity}</span>
                      </div>
                    ))}

                    {order.specialInstructions && (
                      <div className="pt-1.5 border-t border-gray-200 text-amber-800 text-[10px] font-bold">
                        Note: {order.specialInstructions}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-baseline text-xs font-bold text-gray-900 pt-1">
                    <span>Total Amount:</span>
                    <span className="text-sm font-black text-brand-600">₹{order.grandTotal}</span>
                  </div>
                </div>

                {/* Status action buttons - large tap targets */}
                <div className="pt-3 border-t border-gray-100 mt-3 space-y-2">
                  <div className="grid grid-cols-3 gap-1.5 text-xs font-bold">
                    <button
                      onClick={() => handleUpdateStatus(orderId, 'preparing')}
                      className={`py-2 rounded-xl border transition-all min-h-[40px] ${
                        order.status === 'preparing'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-gray-200 text-blue-800'
                      }`}
                    >
                      Preparing
                    </button>

                    <button
                      onClick={() => handleUpdateStatus(orderId, 'ready')}
                      className={`py-2 rounded-xl border transition-all min-h-[40px] ${
                        order.status === 'ready'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-gray-200 text-emerald-800'
                      }`}
                    >
                      Ready
                    </button>

                    <button
                      onClick={() => handleUpdateStatus(orderId, 'completed')}
                      className={`py-2 rounded-xl border transition-all min-h-[40px] ${
                        order.status === 'completed'
                          ? 'bg-gray-800 text-white border-gray-800'
                          : 'border-gray-200 text-gray-700'
                      }`}
                    >
                      Completed
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => handlePrintKOT(order)}
                      className="py-2 px-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-[11px] font-bold text-gray-700 flex items-center justify-center gap-1 min-h-[40px]"
                      title="Print KOT for Kitchen Staff"
                    >
                      <Printer className="w-3.5 h-3.5 text-gray-500" />
                      <span>Print KOT</span>
                    </button>

                    <button
                      onClick={() => printCustomerBill(order, settings)}
                      className="py-2 px-2 rounded-xl bg-gray-900 hover:bg-black text-white text-[11px] font-bold flex items-center justify-center gap-1 shadow-xs transition-colors min-h-[40px]"
                      title="Print Official Customer Bill Receipt"
                    >
                      <Receipt className="w-3.5 h-3.5 text-brand-400" />
                      <span>Print Bill</span>
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-3xl border border-gray-100">
            <Utensils className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 font-bold text-xs sm:text-sm">No orders matching this status</p>
          </div>
        )}

      </div>

    </div>
  );
}

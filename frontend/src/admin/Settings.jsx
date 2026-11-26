import React, { useState, useEffect } from 'react';
import { Save, QrCode, Phone, Store, Check, Download } from 'lucide-react';
import { api } from '../services/api';
import AdminNavbar from './AdminNavbar';

export default function Settings() {
  const [settings, setSettings] = useState({
    restaurantName: '',
    tagline: '',
    whatsappNumber: '',
    currencySymbol: '₹',
    taxRate: 5,
    tableCount: 20,
    address: '',
    openingHours: '',
    upiId: ''
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [selectedTableQR, setSelectedTableQR] = useState('1');

  useEffect(() => {
    async function load() {
      const data = await api.getSettings();
      setSettings(data);
    }
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.updateSettings(settings);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const getTableQrUrl = (tbl) => {
    const baseUrl = window.location.origin;
    const targetUrl = `${baseUrl}/?table=${tbl}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(targetUrl)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50/70 pb-20">
      
      <AdminNavbar title="Settings & QR Standees" badge="Store Config" />

      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-4">
        
        {savedSuccess && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Settings saved successfully!</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8">
          
          {/* Left: General Settings Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-gray-100 shadow-xs">
            <h2 className="font-black text-sm sm:text-base text-gray-900 mb-4 flex items-center gap-2">
              <Store className="w-4 h-4 sm:w-5 sm:h-5 text-brand-600" />
              General Restaurant Configuration
            </h2>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Restaurant Name</label>
                <input
                  type="text"
                  value={settings.restaurantName}
                  onChange={(e) => setSettings({ ...settings, restaurantName: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none min-h-[44px]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">WhatsApp Order Receiving Number (with country code)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={settings.whatsappNumber}
                    onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                    placeholder="919498501925"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs font-mono focus:outline-none min-h-[44px]"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1">
                  Customer WhatsApp orders will be addressed and opened to this number automatically.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Currency Symbol</label>
                  <input
                    type="text"
                    value={settings.currencySymbol}
                    onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 font-bold text-center text-base sm:text-xs focus:outline-none min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">GST Tax (%)</label>
                  <input
                    type="number"
                    value={settings.taxRate}
                    onChange={(e) => setSettings({ ...settings, taxRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 font-bold text-base sm:text-xs focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Total Tables</label>
                  <input
                    type="number"
                    value={settings.tableCount}
                    onChange={(e) => setSettings({ ...settings, tableCount: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 font-bold text-base sm:text-xs focus:outline-none min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">UPI ID</label>
                  <input
                    type="text"
                    value={settings.upiId || ''}
                    onChange={(e) => setSettings({ ...settings, upiId: e.target.value })}
                    placeholder="name@upi"
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 font-mono text-base sm:text-xs focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Restaurant Address</label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none min-h-[44px]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-black text-xs shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 min-h-[48px]"
              >
                <Save className="w-4 h-4" />
                <span>Save All Settings</span>
              </button>
            </form>
          </div>

          {/* Right: Table QR Code Standee Generator */}
          <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-gray-100 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <h2 className="font-black text-sm sm:text-base text-gray-900 mb-1 flex items-center gap-2">
                <QrCode className="w-4 h-4 sm:w-5 sm:h-5 text-brand-600" />
                Table QR Standee Generator
              </h2>
              <p className="text-[11px] text-gray-500 mb-4">
                Customers scan to open menu with table automatically selected.
              </p>

              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-700 mb-1">Choose Table Number</label>
                <select
                  value={selectedTableQR}
                  onChange={(e) => setSelectedTableQR(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-800 min-h-[44px]"
                >
                  {Array.from({ length: settings.tableCount || 20 }, (_, i) => i + 1).map((num) => (
                    <option key={num} value={num}>Table #{num}</option>
                  ))}
                </select>
              </div>

              {/* QR Preview Card */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-brand-200 rounded-2xl p-4 text-center space-y-2">
                <span className="text-[10px] uppercase font-extrabold text-brand-600 tracking-wider">
                  {settings.restaurantName || 'Gourmet Feast'}
                </span>
                <h3 className="text-base font-black text-gray-900">Table #{selectedTableQR}</h3>

                <div className="p-2.5 bg-white rounded-xl shadow-xs inline-block mx-auto border border-gray-200">
                  <img
                    src={getTableQrUrl(selectedTableQR)}
                    alt={`Table ${selectedTableQR} QR Code`}
                    className="w-36 h-36 object-contain mx-auto"
                  />
                </div>

                <p className="text-[10px] text-gray-500 font-medium">
                  Scan to View Menu & Order
                </p>
              </div>
            </div>

            <div>
              <a
                href={getTableQrUrl(selectedTableQR)}
                target="_blank"
                rel="noreferrer"
                download={`Table-${selectedTableQR}-QR.png`}
                className="w-full py-3 px-4 rounded-xl border border-brand-500 text-brand-600 font-extrabold text-xs hover:bg-brand-50 flex items-center justify-center gap-1.5 min-h-[44px]"
              >
                <Download className="w-4 h-4" />
                <span>Open / Download Standee</span>
              </a>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

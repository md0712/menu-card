import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Search, Flame, X } from 'lucide-react';
import { api } from '../services/api';
import AdminNavbar from './AdminNavbar';

export default function ManageMenu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'starters',
    price: '',
    isVeg: true,
    rating: 4.8,
    description: '',
    image: '',
    video: '',
    badge: '',
    spicy: false,
    available: true
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [menu, cats] = await Promise.all([api.getMenuItems(), api.getCategories()]);
    setItems(menu);
    setCategories(cats);
  }

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      category: categories[1]?.id || 'starters',
      price: '',
      isVeg: true,
      rating: 4.8,
      description: '',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
      video: '',
      badge: '',
      spicy: false,
      available: true
    });
    setShowModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({ ...item });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;

    const priceNum = parseFloat(formData.price);

    if (editingItem) {
      await api.updateMenuItem(editingItem.id || editingItem._id, { ...formData, price: priceNum });
    } else {
      await api.addMenuItem({ ...formData, price: priceNum });
    }

    setShowModal(false);
    loadData();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this menu dish?')) {
      await api.deleteMenuItem(id);
      loadData();
    }
  };

  const handleToggleAvailability = async (item) => {
    const itemId = item.id || item._id;
    await api.updateMenuItem(itemId, { available: !item.available });
    loadData();
  };

  const filtered = items.filter((it) => {
    if (selectedCategory !== 'all' && it.category !== selectedCategory) return false;
    if (search && !it.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50/70 pb-20 lg:pl-64">
      
      <AdminNavbar title="Manage Menu Dishes" badge={`${items.length} dishes`} />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-4 sm:space-y-6">
        
        {/* Top Controls: Search, Category Filter, and Add Dish Button */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[44px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 focus:outline-none flex-1 sm:flex-none min-h-[44px]"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <button
              onClick={handleOpenAdd}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-md shadow-brand-500/20 active:scale-95 min-h-[44px] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Dish</span>
            </button>
          </div>

        </div>

        {/* MOBILE CARD VIEW (< md breakpoint) */}
        <div className="block md:hidden space-y-3">
          {filtered.map((item) => {
            const itemId = item.id || item._id;
            return (
              <div
                key={itemId}
                className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-xs space-y-3"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-gray-100"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-gray-900 text-sm truncate">{item.name}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] font-black uppercase ${
                          item.isVeg ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.isVeg ? 'Veg' : 'Non-Veg'}
                      </span>
                    </div>

                    <p className="text-gray-400 text-[11px] line-clamp-1 mt-0.5">{item.description}</p>
                    <p className="text-xs font-black text-brand-600 mt-1">₹{item.price}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(item)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all min-h-[36px] ${
                      item.available
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {item.available ? '● In Stock' : '✕ Out of Stock'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="p-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 min-w-[36px] min-h-[36px] flex items-center justify-center"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(itemId)}
                      className="p-2 rounded-xl border border-gray-200 text-rose-600 hover:bg-rose-50 min-w-[36px] min-h-[36px] flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* DESKTOP TABLE VIEW (>= md breakpoint) */}
        <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-bold border-b border-gray-100">
              <tr>
                <th className="p-4">Dish Details</th>
                <th className="p-4">Category</th>
                <th className="p-4">Type</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((item) => {
                const itemId = item.id || item._id;
                return (
                  <tr key={itemId} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900">{item.name}</span>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-amber-100 text-amber-800">
                              {item.badge}
                            </span>
                          )}
                          {item.spicy && (
                            <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                          )}
                        </div>
                        <p className="text-gray-400 text-[11px] max-w-xs truncate">{item.description}</p>
                      </div>
                    </td>

                    <td className="p-4 font-semibold text-gray-700 capitalize">{item.category}</td>

                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          item.isVeg ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.isVeg ? 'Veg' : 'Non-Veg'}
                      </span>
                    </td>

                    <td className="p-4 font-black text-gray-900">₹{item.price}</td>

                    <td className="p-4">
                      <button
                        onClick={() => handleToggleAvailability(item)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                          item.available
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {item.available ? '● In Stock' : '✕ Out of Stock'}
                      </button>
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-brand-50 hover:text-brand-600 min-w-[32px] min-h-[32px] flex items-center justify-center"
                          title="Edit Dish"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(itemId)}
                          className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:bg-rose-50 hover:text-rose-600 min-w-[32px] min-h-[32px] flex items-center justify-center"
                          title="Delete Dish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

      {/* Modal - Fully Mobile Optimized */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {editingItem ? 'Edit Dish Details' : 'Add New Menu Dish'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 min-w-[36px] min-h-[36px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Dish Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none min-h-[44px]"
                  placeholder="e.g. Crispy Paneer Sliders"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:outline-none font-semibold capitalize min-h-[44px]"
                  >
                    {categories.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none font-bold min-h-[44px]"
                    placeholder="299"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Diet Type</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isVeg: true })}
                      className={`flex-1 py-2 rounded-xl font-bold border transition-all min-h-[44px] ${
                        formData.isVeg ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-200 text-gray-700'
                      }`}
                    >
                      Veg
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isVeg: false })}
                      className={`flex-1 py-2 rounded-xl font-bold border transition-all min-h-[44px] ${
                        !formData.isVeg ? 'bg-rose-600 text-white border-rose-600' : 'border-gray-200 text-gray-700'
                      }`}
                    >
                      Non-Veg
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Badge (Optional)</label>
                  <input
                    type="text"
                    value={formData.badge || ''}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none min-h-[44px]"
                    placeholder="Chef's Choice / Popular"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Image URL</label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none min-h-[44px]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Product Sizzle Video URL (MP4 / Web Video - Optional)
                </label>
                <input
                  type="url"
                  value={formData.video || formData.videoUrl || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, video: e.target.value, videoUrl: e.target.value })
                  }
                  placeholder="https://.../video.mp4"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none min-h-[44px]"
                />
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Allows diners to watch a live chef cooking or food video reel for this dish.
                </p>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Description</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-700 min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={formData.spicy}
                    onChange={(e) => setFormData({ ...formData, spicy: e.target.checked })}
                    className="rounded text-brand-500 w-4 h-4"
                  />
                  <span>Mark Spicy 🌶️</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-700 min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={formData.available}
                    onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                    className="rounded text-brand-500 w-4 h-4"
                  />
                  <span>In Stock</span>
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 font-bold text-gray-600 min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-extrabold min-h-[44px]"
                >
                  Save Dish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

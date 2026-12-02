import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Search,
  Flame,
  X,
  Upload,
  Image as ImageIcon,
  Star,
  Link2
} from 'lucide-react';
import { api } from '../services/api';
import AdminNavbar from './AdminNavbar';

const DEFAULT_FOOD_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

// Compress uploaded image files so multiple images fit cleanly in DB & localStorage
const compressImageFile = (file, maxWidth = 900, quality = 0.8) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function ManageMenu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'starters',
    price: '',
    isVeg: true,
    rating: 4.8,
    description: '',
    image: '',
    images: [],
    video: '',
    badge: '',
    spicy: false,
    available: true,
    enabled: true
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
    setNewImageUrl('');
    setFormData({
      name: '',
      category: categories[1]?.id || 'starters',
      price: '',
      isVeg: true,
      rating: 4.8,
      description: '',
      image: DEFAULT_FOOD_IMAGE,
      images: [DEFAULT_FOOD_IMAGE],
      video: '',
      badge: '',
      spicy: false,
      available: true,
      enabled: true
    });
    setShowModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setNewImageUrl('');
    const existingImages =
      Array.isArray(item.images) && item.images.length > 0
        ? item.images
        : item.image
        ? [item.image]
        : [];
    setFormData({
      ...item,
      images: existingImages,
      image: existingImages[0] || item.image || '',
      enabled: item.enabled !== false
    });
    setShowModal(true);
  };

  const handleMultipleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles = files.filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      alert('Please select valid image files (JPG, PNG, WebP).');
      return;
    }

    setUploadingImages(true);
    try {
      const compressedList = await Promise.all(
        validFiles.map((file) => compressImageFile(file))
      );

      setFormData((prev) => {
        // Drop default placeholder if user is uploading custom photos for a new item
        const current = (prev.images || []).filter(
          (img) => !(prev.images.length === 1 && img === DEFAULT_FOOD_IMAGE && !editingItem)
        );
        const merged = [...current, ...compressedList];
        return {
          ...prev,
          images: merged,
          image: merged[0] || prev.image
        };
      });
    } catch (err) {
      alert('Failed to process one or more images. Please try again.');
    } finally {
      setUploadingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setFormData((prev) => {
      const current = (prev.images || []).filter(
        (img) => !(prev.images.length === 1 && img === DEFAULT_FOOD_IMAGE && !editingItem)
      );
      const merged = [...current, trimmed];
      return {
        ...prev,
        images: merged,
        image: merged[0] || trimmed
      };
    });
    setNewImageUrl('');
  };

  const handleRemoveImage = (indexToRemove) => {
    setFormData((prev) => {
      const nextImages = (prev.images || []).filter((_, idx) => idx !== indexToRemove);
      return {
        ...prev,
        images: nextImages,
        image: nextImages[0] || ''
      };
    });
  };

  const handleSetPrimaryImage = (indexToPromote) => {
    setFormData((prev) => {
      const list = [...(prev.images || [])];
      if (indexToPromote <= 0 || indexToPromote >= list.length) return prev;
      const [chosen] = list.splice(indexToPromote, 1);
      const reordered = [chosen, ...list];
      return {
        ...prev,
        images: reordered,
        image: chosen
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;

    const priceNum = parseFloat(formData.price);
    const finalImages =
      formData.images && formData.images.length > 0
        ? formData.images
        : formData.image
        ? [formData.image]
        : [DEFAULT_FOOD_IMAGE];

    const payload = {
      ...formData,
      price: priceNum,
      images: finalImages,
      image: finalImages[0]
    };

    if (editingItem) {
      await api.updateMenuItem(editingItem.id || editingItem._id, payload);
    } else {
      await api.addMenuItem(payload);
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

  const handleToggleEnabled = async (item) => {
    const itemId = item.id || item._id;
    const nextEnabled = item.enabled === false ? true : false;
    await api.updateMenuItem(itemId, { enabled: nextEnabled });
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
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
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
            const isEnabled = item.enabled !== false;
            const photoCount = item.images?.length || (item.image ? 1 : 0);
            return (
              <div
                key={itemId}
                className={`bg-white rounded-2xl p-3.5 border shadow-xs space-y-3 ${
                  isEnabled ? 'border-gray-100' : 'border-gray-200 opacity-75'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={item.images?.[0] || item.image || DEFAULT_FOOD_IMAGE}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover bg-gray-100"
                    />
                    {photoCount > 1 && (
                      <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-md bg-gray-900 text-white text-[9px] font-black">
                        +{photoCount - 1}
                      </span>
                    )}
                  </div>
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

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 flex-wrap">
                  <div className="flex items-center gap-2">
                    {/* Enable / Disable Product Toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggleEnabled(item)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all min-h-[34px] ${
                        isEnabled
                          ? 'bg-brand-50 text-brand-700 border-brand-200'
                          : 'bg-gray-100 text-gray-500 border-gray-200'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isEnabled ? 'bg-brand-500' : 'bg-gray-400'
                        }`}
                      />
                      <span>{isEnabled ? 'Active' : 'Disabled'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(item)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all min-h-[34px] ${
                        item.available
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {item.available ? 'In Stock' : 'Out of Stock'}
                    </button>
                  </div>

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
                <th className="p-4">Diet</th>
                <th className="p-4">Price</th>
                <th className="p-4">Visibility</th>
                <th className="p-4">Stock Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((item) => {
                const itemId = item.id || item._id;
                const isEnabled = item.enabled !== false;
                const photoCount = item.images?.length || (item.image ? 1 : 0);
                return (
                  <tr
                    key={itemId}
                    className={`hover:bg-gray-50/50 transition-colors ${!isEnabled ? 'opacity-65' : ''}`}
                  >
                    <td className="p-4 flex items-center gap-3">
                      <div className="relative shrink-0">
                        <img
                          src={item.images?.[0] || item.image || DEFAULT_FOOD_IMAGE}
                          alt={item.name}
                          className="w-12 h-12 rounded-xl object-cover"
                        />
                        {photoCount > 1 && (
                          <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-md bg-gray-900 text-white text-[9px] font-black">
                            {photoCount}
                          </span>
                        )}
                      </div>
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
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          item.isVeg ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                          }`}
                        />
                        {item.isVeg ? 'Veg' : 'Non-Veg'}
                      </span>
                    </td>

                    <td className="p-4 font-black text-gray-900">₹{item.price}</td>

                    {/* Enable / Disable Switch */}
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => handleToggleEnabled(item)}
                        className="inline-flex items-center gap-2 cursor-pointer"
                        title={isEnabled ? 'Disable Product on Customer Menu' : 'Enable Product on Customer Menu'}
                      >
                        <span
                          className={`w-10 h-5.5 rounded-full p-0.5 transition-colors flex items-center ${
                            isEnabled ? 'bg-brand-500 justify-end' : 'bg-gray-300 justify-start'
                          }`}
                        >
                          <span className="w-4.5 h-4.5 rounded-full bg-white shadow-xs" />
                        </span>
                        <span className={`text-[11px] font-bold ${isEnabled ? 'text-gray-900' : 'text-gray-400'}`}>
                          {isEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </button>
                    </td>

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

      {/* Add / Edit Modal - Multi-Image Upload + Veg/Non-Veg + Availability */}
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

            <form onSubmit={handleSave} className="space-y-4 text-xs">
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
                    {categories
                      .filter((c) => c.id !== 'all')
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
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
                  <label className="block font-bold text-gray-700 mb-1">Veg / Non-Veg *</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isVeg: true })}
                      className={`flex-1 py-2 rounded-xl font-bold border transition-all min-h-[44px] flex items-center justify-center gap-1.5 ${
                        formData.isVeg
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-gray-200 text-gray-700'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          formData.isVeg ? 'bg-white' : 'bg-emerald-600'
                        }`}
                      />
                      <span>Veg</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isVeg: false })}
                      className={`flex-1 py-2 rounded-xl font-bold border transition-all min-h-[44px] flex items-center justify-center gap-1.5 ${
                        !formData.isVeg
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'border-gray-200 text-gray-700'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          !formData.isVeg ? 'bg-white' : 'bg-rose-600'
                        }`}
                      />
                      <span>Non-Veg</span>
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

              {/* Multi-Image Upload & Gallery Manager */}
              <div className="p-3.5 rounded-2xl bg-gray-50/90 border border-gray-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-black text-gray-800 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-brand-600" />
                    <span>Product Images ({(formData.images || []).length})</span>
                  </label>
                  <span className="text-[10px] text-gray-400 font-semibold">
                    Supports multi-image upload
                  </span>
                </div>

                {/* Upload Multiple Files from Device / Drive */}
                <div>
                  <input
                    ref={fileInputRef}
                    id="product-multi-image-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMultipleFileUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="product-multi-image-upload"
                    className="w-full py-2.5 px-3 rounded-xl border-2 border-dashed border-brand-300 bg-white hover:bg-brand-50/50 text-brand-700 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors min-h-[44px]"
                  >
                    <Upload className="w-4 h-4 text-brand-600" />
                    <span>
                      {uploadingImages
                        ? 'Processing Images...'
                        : 'Upload One or Multiple Product Images'}
                    </span>
                  </label>
                </div>

                {/* Or Add Image URL */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Link2 className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Or paste image URL and click Add..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none min-h-[38px]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3 py-2 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs shrink-0"
                  >
                    Add URL
                  </button>
                </div>

                {/* Uploaded Image Gallery Grid */}
                {(formData.images || []).length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
                    {formData.images.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className={`relative group rounded-xl overflow-hidden border bg-white aspect-square ${
                          idx === 0 ? 'border-brand-500 ring-2 ring-brand-500/20' : 'border-gray-200'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`Product ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />

                        {idx === 0 ? (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-brand-500 text-white text-[8px] font-black uppercase">
                            Cover
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryImage(idx)}
                            className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[8px] font-bold hover:bg-brand-500 flex items-center gap-0.5"
                            title="Set as main cover photo"
                          >
                            <Star className="w-2.5 h-2.5" />
                            <span>Main</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow hover:bg-rose-700"
                          title="Remove image"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-700 min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={formData.enabled !== false}
                    onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                    className="rounded text-brand-500 w-4 h-4"
                  />
                  <span>Product Enabled</span>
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

                <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-700 min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={formData.spicy}
                    onChange={(e) => setFormData({ ...formData, spicy: e.target.checked })}
                    className="rounded text-brand-500 w-4 h-4"
                  />
                  <span>Mark Spicy</span>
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

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X, Layers } from 'lucide-react';
import { api } from '../services/api';
import AdminNavbar from './AdminNavbar';

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [name, setName] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    const cats = await api.getCategories();
    setCategories(cats);
  }

  const handleOpenAdd = () => {
    setEditingCat(null);
    setName('');
    setShowModal(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCat(cat);
    setName(cat.name);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    if (editingCat) {
      const updated = categories.map((c) =>
        c.id === editingCat.id ? { id: c.id, name: trimmed, sortOrder: c.sortOrder || 0 } : c
      );
      await api.saveCategories(updated);
    } else {
      const newId = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `cat-${Date.now()}`;
      const updated = [
        ...categories,
        { id: newId, name: trimmed, sortOrder: categories.length }
      ];
      await api.saveCategories(updated);
    }

    setShowModal(false);
    loadCategories();
  };

  const handleDelete = async (id) => {
    if (id === 'all') {
      alert('The "All Dishes" root category cannot be deleted.');
      return;
    }
    if (window.confirm('Delete this category?')) {
      const updated = categories.filter((c) => c.id !== id);
      await api.saveCategories(updated);
      loadCategories();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/70 pb-20 lg:pl-64">
      <AdminNavbar title="Manage Categories" badge={`${categories.length} categories`} />

      <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-4">
        <div className="flex justify-between items-center bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
          <div>
            <h2 className="text-base sm:text-lg font-black text-gray-900">Product Categories</h2>
            <p className="text-xs text-gray-500">Add, edit, or delete menu categories cleanly</p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-md shadow-brand-500/20 min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs flex items-center justify-between hover:border-brand-200 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-gray-900 truncate">{cat.name}</h4>
                  <p className="text-[10px] font-mono text-gray-400 truncate">slug: {cat.id}</p>
                </div>
              </div>

              {cat.id !== 'all' && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-brand-50 hover:text-brand-600 min-w-[36px] min-h-[36px] flex items-center justify-center"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="p-2 rounded-lg border border-gray-200 text-rose-500 hover:bg-rose-50 min-w-[36px] min-h-[36px] flex items-center justify-center"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-black text-base text-gray-900">
                {editingCat ? 'Edit Category' : 'Create Category'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sizzlers"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[44px]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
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
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

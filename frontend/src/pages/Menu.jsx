import React, { useState, useEffect, useMemo } from 'react';
import { Search, ShoppingBag, X, ArrowUpDown } from 'lucide-react';
import { api } from '../services/api';
import FoodCard from '../components/FoodCard';
import CategoryList from '../components/CategoryList';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { Link } from 'react-router-dom';

export default function Menu() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [loading, setLoading] = useState(true);

  const { totalItemsCount, subTotal } = useCart();
  const { currentUser, loading: authLoading, openSignUpModal } = useAuth();
  const { settings } = useSettings();

  // Step 1: When arriving at Menu, automatically pop up Mobile Login if enabled in Customer Details Settings
  useEffect(() => {
    if (!authLoading && !currentUser && settings?.requireLoginOnStart !== false) {
      openSignUpModal();
    }
  }, [authLoading, currentUser, settings?.requireLoginOnStart]);

  useEffect(() => {
    async function fetchMenu() {
      try {
        const [cats, items] = await Promise.all([api.getCategories(), api.getMenuItems()]);
        setCategories(cats);
        setMenuItems(items);
      } catch (err) {
        console.error('Error fetching menu:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchMenu();
  }, []);

  const filteredItems = useMemo(() => {
    return menuItems
      .filter((item) => {
        if (item.enabled === false) return false;
        if (activeCategory !== 'all' && item.category !== activeCategory) return false;
        if (dietFilter === 'veg' && !item.isVeg) return false;
        if (dietFilter === 'nonveg' && item.isVeg) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = item.name.toLowerCase().includes(q);
          const matchDesc = item.description?.toLowerCase().includes(q);
          if (!matchName && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        return 0;
      });
  }, [menuItems, activeCategory, dietFilter, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50/60 pb-28 overflow-x-clip">
      
      {/* Top Banner & Search Controls - Mobile Friendly */}
      <div className="bg-white border-b border-gray-100 shadow-xs sticky top-16 sm:top-20 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 space-y-2.5">
          
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
            {/* Search Input - 16px font-size to prevent mobile zoom */}
            <div className="relative w-full flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search pizzas, burgers, biryani..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 text-base sm:text-xs focus:bg-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 min-h-[44px]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Diet Filter & Sort Controls Row */}
            <div className="flex items-center justify-between sm:justify-start gap-1.5 sm:gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar py-0.5">
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                {/* All */}
                <button
                  type="button"
                  onClick={() => setDietFilter('all')}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap min-h-[34px] sm:min-h-[36px] flex items-center gap-1 border ${
                    dietFilter === 'all'
                      ? 'bg-gray-900 text-white border-gray-900 shadow-xs'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  All
                </button>

                {/* Pure Veg */}
                <button
                  type="button"
                  onClick={() => setDietFilter('veg')}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap min-h-[34px] sm:min-h-[36px] flex items-center gap-1 border ${
                    dietFilter === 'veg'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-500 ring-1 ring-emerald-500 shadow-xs'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                  }`}
                >
                  <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded border border-emerald-600 flex items-center justify-center p-0.5 bg-white shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0"></span>
                  </span>
                  <span>Veg</span>
                </button>

                {/* Non-Veg */}
                <button
                  type="button"
                  onClick={() => setDietFilter('nonveg')}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap min-h-[34px] sm:min-h-[36px] flex items-center gap-1 border ${
                    dietFilter === 'nonveg'
                      ? 'bg-rose-50 text-rose-800 border-rose-500 ring-1 ring-rose-500 shadow-xs'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-rose-300 hover:bg-rose-50/40'
                  }`}
                >
                  <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded border border-rose-600 flex items-center justify-center p-0.5 bg-white shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 shrink-0"></span>
                  </span>
                  <span>Non-Veg</span>
                </button>
              </div>

              {/* Sort Selector */}
              <div className="relative shrink-0">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="pl-2.5 pr-6 sm:pl-3 sm:pr-8 py-1.5 rounded-full border border-gray-200 bg-white text-[11px] sm:text-xs font-bold text-gray-700 hover:border-gray-300 focus:outline-none focus:border-brand-500 min-h-[34px] sm:min-h-[36px] appearance-none cursor-pointer shadow-2xs"
                >
                  <option value="popular">Recommended</option>
                  <option value="rating">Top Rated (★)</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
                <ArrowUpDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-400 absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Category List Pills */}
          <CategoryList
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        
        {/* Count summary */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-semibold text-gray-500">
            Showing <span className="font-extrabold text-gray-900">{filteredItems.length}</span> dishes
          </p>
          {(activeCategory !== 'all' || dietFilter !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setActiveCategory('all');
                setDietFilter('all');
                setSearchQuery('');
              }}
              className="text-xs font-bold text-rose-500 hover:underline min-h-[32px]"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-64 bg-white rounded-2xl animate-pulse border border-gray-100 p-4 space-y-3">
                <div className="h-36 bg-gray-200 rounded-xl"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6">
            {filteredItems.map((item) => (
              <FoodCard key={item.id || item._id} item={item} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 sm:p-12 text-center max-w-md mx-auto border border-gray-100 shadow-sm mt-6">
            <div className="w-14 h-14 rounded-full bg-brand-50 text-brand-500 flex items-center justify-center mx-auto mb-3">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-gray-900">No dishes found</h3>
            <p className="text-xs text-gray-500 mt-1 mb-4">
              Try adjusting your search keywords or clear filters.
            </p>
            <button
              onClick={() => {
                setActiveCategory('all');
                setDietFilter('all');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 rounded-xl bg-brand-500 text-white font-bold text-xs"
            >
              Reset Filters
            </button>
          </div>
        )}

      </div>

      {/* Sticky Bottom Cart Bar on Mobile & Desktop */}
      {totalItemsCount > 0 && (
        <div className="fixed bottom-3 left-3 right-3 max-w-md mx-auto z-50 animate-in slide-in-from-bottom-4 duration-200">
          <Link
            to="/cart"
            className="flex items-center justify-between p-3 sm:p-3.5 rounded-2xl bg-gray-900 hover:bg-black text-white shadow-2xl border border-gray-800 transition-all min-h-[56px]"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white font-black text-sm shrink-0">
                {totalItemsCount}
              </div>
              <div className="leading-tight">
                <p className="text-[11px] text-gray-400 font-medium">{totalItemsCount} dish(es) in cart</p>
                <p className="text-sm font-black">₹{subTotal.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-brand-400 font-bold text-xs sm:text-sm">
              <span>View Cart & Bill</span>
              <span>→</span>
            </div>
          </Link>
        </div>
      )}

    </div>
  );
}

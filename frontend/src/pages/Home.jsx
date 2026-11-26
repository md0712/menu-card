import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Flame, Award, Star, UtensilsCrossed } from 'lucide-react';
import { api } from '../services/api';
import FoodCard from '../components/FoodCard';
import CategoryList from '../components/CategoryList';
import { useCart } from '../context/CartContext';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const { tableNumber } = useCart();

  useEffect(() => {
    async function loadData() {
      try {
        const [cats, menu] = await Promise.all([api.getCategories(), api.getMenuItems()]);
        setCategories(cats);
        setFeaturedItems(menu);
      } catch (err) {
        console.error('Failed to load menu items:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const trendingItems = featuredItems.slice(0, 4);
  const chefSpecials = featuredItems.filter((i) => i.badge === "Chef's Choice" || i.rating >= 4.8).slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 overflow-x-hidden">
      
      {/* Hero Section - Mobile First */}
      <section className="relative overflow-hidden bg-gradient-to-br from-dark-900 via-dark-800 to-amber-950 text-white py-10 sm:py-16 md:py-20 px-3 sm:px-6 lg:px-8">
        <div className="absolute top-0 right-0 w-72 sm:w-96 h-72 sm:h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-300 text-[11px] sm:text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              TABLE #{tableNumber} CONNECTED • SMART DIGITAL MENU
            </div>

            <h1 className="text-2xl xs:text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              Delight In Every Bite, <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-amber-300">
                Ordered From Your Table
              </span>
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-gray-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Explore freshly prepared artisan cuisine crafted by top chefs. Customize your spice, save favorites, and send your order straight to the kitchen or captain on WhatsApp.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <Link
                to="/menu"
                className="w-full sm:w-auto px-6 sm:px-8 py-3.5 rounded-2xl bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-brand-500/30 active:scale-95 transition-all min-h-[48px]"
              >
                <span>Browse Full Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/wishlist"
                className="w-full sm:w-auto px-5 sm:px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 backdrop-blur-md transition-all min-h-[48px]"
              >
                <span>View Saved Dishes</span>
              </Link>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 sm:pt-6 border-t border-white/10 text-center sm:text-left">
              <div>
                <p className="text-lg sm:text-2xl font-black text-amber-400">100%</p>
                <p className="text-[10px] sm:text-xs text-gray-400">Fresh Ingredients</p>
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-black text-brand-400">15-20m</p>
                <p className="text-[10px] sm:text-xs text-gray-400">Quick Prep Time</p>
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-black text-emerald-400">4.9 ★</p>
                <p className="text-[10px] sm:text-xs text-gray-400">Customer Rating</p>
              </div>
            </div>
          </div>

          {/* Right Featured Card - Responsive */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm">
              <div className="relative bg-dark-800 border border-slate-700/80 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xl">
                <div className="relative h-44 sm:h-52 rounded-xl sm:rounded-2xl overflow-hidden mb-3">
                  <img
                    src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80"
                    alt="Butter Chicken Biryani"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-amber-500 text-white text-[9px] sm:text-[10px] font-black uppercase px-2 py-0.5 rounded-full shadow-xs">
                    Today's Star Special
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 bg-black/75 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    ₹399
                  </div>
                </div>

                <h3 className="font-bold text-base sm:text-lg text-white">Signature Butter Chicken Biryani</h3>
                <p className="text-[11px] sm:text-xs text-gray-400 mt-1 line-clamp-2">
                  Slow dum-cooked basmati rice with velvety aromatic makhani gravy and roasted tender chicken.
                </p>

                <div className="mt-3 pt-3 border-t border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span className="font-bold">4.9</span>
                    <span className="text-gray-400">(210)</span>
                  </div>
                  <Link
                    to="/menu"
                    className="text-xs font-bold text-brand-400 hover:text-brand-300 flex items-center gap-1"
                  >
                    Order Now →
                  </Link>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Main Body Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mt-6 sm:mt-10 space-y-8 sm:space-y-12">
        
        {/* Category Pills Bar */}
        <section className="bg-white p-3 sm:p-5 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm sm:text-base font-extrabold text-gray-900">
              Explore Categories
            </h2>
            <Link to="/menu" className="text-xs font-bold text-brand-600 hover:underline">
              View All
            </Link>
          </div>
          <CategoryList
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />
        </section>

        {/* Trending Dishes - 1 col on 320px, 2 col on 425px+, 4 col on desktop */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500 fill-rose-500" />
                <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight">
                  Most Ordered & Trending
                </h2>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-500">Crowd favorites recommended by our guests</p>
            </div>
            <Link
              to="/menu"
              className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              <span>See Menu</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {trendingItems.map((item) => (
              <FoodCard key={item.id || item._id} item={item} />
            ))}
          </div>
        </section>

        {/* Chef's Signature Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Award className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
                <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight">
                  Chef's Special Recommendations
                </h2>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-500">Handpicked gourmet creations crafted with passion</p>
            </div>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {chefSpecials.map((item) => (
              <FoodCard key={item.id || item._id} item={item} />
            ))}
          </div>
        </section>

        {/* Contactless Ordering Steps */}
        <section className="bg-gradient-to-r from-brand-50 to-amber-50 rounded-2xl sm:rounded-3xl border border-brand-100 p-5 sm:p-8">
          <div className="text-center max-w-xl mx-auto space-y-1 mb-6">
            <span className="text-[10px] sm:text-xs uppercase font-extrabold text-brand-600 tracking-wider">Fast & Contactless</span>
            <h3 className="text-lg sm:text-2xl font-black text-gray-900">How To Order From Your Table</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
            <div className="bg-white p-4 rounded-xl sm:rounded-2xl border border-gray-100 shadow-xs flex items-center sm:flex-col sm:text-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 flex items-center justify-center font-black text-base shrink-0">
                1
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-xs sm:text-sm">Pick Your Dishes</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">Browse menu, select quantities & customize notes.</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl sm:rounded-2xl border border-gray-100 shadow-xs flex items-center sm:flex-col sm:text-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-black text-base shrink-0">
                2
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-xs sm:text-sm">Order on WhatsApp</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">Send formatted order details directly to the captain.</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl sm:rounded-2xl border border-gray-100 shadow-xs flex items-center sm:flex-col sm:text-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-black text-base shrink-0">
                3
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-xs sm:text-sm">Hot Table Service</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">Kitchen prepares meal fresh. Pay at table comfortably.</p>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

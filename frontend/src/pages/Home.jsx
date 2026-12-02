import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Flame,
  Award,
  Star,
  UtensilsCrossed,
  ChevronLeft,
  ChevronRight,
  Check,
  Plus,
  Clock,
  X
} from 'lucide-react';
import { api } from '../services/api';
import FoodCard from '../components/FoodCard';
import CategoryList from '../components/CategoryList';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const { tableNumber, setTableNumber, orderType, setOrderType, addToCart } = useCart();
  const { settings } = useSettings();

  // Sliding Products State
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [addedItemNotice, setAddedItemNotice] = useState(null);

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

  const shopBgImage =
    settings?.heroBannerImage ||
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80';

  const enabledItems = featuredItems.filter((item) => item.enabled !== false);
  const slidingProducts = enabledItems.slice(0, 5);

  // Auto-play sliding products
  useEffect(() => {
    if (isPaused || slidingProducts.length <= 1) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slidingProducts.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused, slidingProducts.length]);

  const handlePrevSlide = (e) => {
    e?.stopPropagation();
    setActiveSlide((prev) => (prev - 1 + slidingProducts.length) % slidingProducts.length);
  };

  const handleNextSlide = (e) => {
    e?.stopPropagation();
    setActiveSlide((prev) => (prev + 1) % slidingProducts.length);
  };

  const handleQuickAdd = (item, e) => {
    e?.stopPropagation();
    addToCart(item);
    setAddedItemNotice(item.name);
    setTimeout(() => {
      setAddedItemNotice(null);
    }, 2000);
  };

  const trendingItems = enabledItems.slice(0, 4);
  const chefSpecials = enabledItems.filter((i) => i.badge === "Chef's Choice" || i.rating >= 4.8).slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 overflow-x-clip">
      
      {/* Hero Section with Shop Background & Side-by-Side Sliding Products */}
      <section className="relative overflow-hidden text-white py-5 sm:py-8 lg:py-20 px-3.5 sm:px-6 lg:px-8">
        
        {/* Background Shop Image with Atmospheric Gradient Scrim */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src={shopBgImage}
            alt="Shop Background"
            className="w-full h-full object-cover object-center filter brightness-[0.30] contrast-[1.12] scale-105 transform duration-1000 ease-out"
          />
          {/* Atmospheric Layering Gradients */}
          <div className="absolute inset-0 bg-gradient-to-r from-dark-950 via-dark-900/95 to-dark-950/80" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-950/90 via-transparent to-black/60" />
          {/* Ambient Warm Glow Highlights */}
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">

          {/* ======================================================== */}
          {/* MOBILE VIEW HERO (block lg:hidden)                       */}
          {/* Ultra-sleek, compact, app-like mobile experience          */}
          {/* ======================================================== */}
          <div className="block lg:hidden space-y-3.5">
            {/* Heading & Subtitle */}
            <div className="space-y-1.5 text-left">
              <h1 className="text-2xl xs:text-3xl font-black tracking-tight leading-tight text-white">
                Delight In Every Bite,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-amber-300 to-amber-400">
                  Ordered From Your Table
                </span>
              </h1>
              <p className="text-xs text-gray-300 font-medium leading-relaxed">
                Explore freshly prepared artisan cuisine crafted by top chefs.
              </p>
            </div>

            {/* Quick Action Buttons (Side by Side on Mobile) */}
            <div className="grid grid-cols-2 gap-2.5 pt-0.5">
              <Link
                to="/menu"
                className="px-4 py-3 rounded-xl bg-gradient-to-r from-brand-500 via-amber-500 to-brand-500 hover:brightness-110 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-brand-500/30 active:scale-95 transition-all min-h-[44px]"
              >
                <span>Browse Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                to="/orders"
                className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5 backdrop-blur-md active:scale-95 transition-all min-h-[44px]"
              >
                <Clock className="w-3.5 h-3.5 text-amber-300" />
                <span>Track Orders</span>
              </Link>
            </div>

            {/* Compact Horizontal Metrics Bar */}
            <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 text-center">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-amber-400">100%</span>
                <span className="text-[10px] text-gray-300 font-medium">Fresh</span>
              </div>
              <span className="text-white/20">•</span>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-brand-400">15-20m</span>
                <span className="text-[10px] text-gray-300 font-medium">Quick Prep</span>
              </div>
              <span className="text-white/20">•</span>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-emerald-400">4.9 ★</span>
                <span className="text-[10px] text-gray-300 font-medium">Customer Rating</span>
              </div>
            </div>

            {/* Mobile Specialty Spotlight Card */}
            {slidingProducts.length > 0 && slidingProducts[activeSlide] ? (
              <div className="relative mt-2 rounded-2xl bg-dark-900/90 backdrop-blur-xl border border-white/15 p-3.5 shadow-xl overflow-hidden">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1 text-amber-400 text-[10px] font-black uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Specialty Spotlight</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-full text-[10px] font-mono text-gray-300 border border-white/10">
                    <span className="font-bold text-white">{activeSlide + 1}</span>
                    <span>/</span>
                    <span>{slidingProducts.length}</span>
                  </div>
                </div>

                <div className="relative h-44 rounded-xl overflow-hidden mb-2.5 bg-dark-950">
                  <img
                    src={slidingProducts[activeSlide].images?.[0] || slidingProducts[activeSlide].image}
                    alt={slidingProducts[activeSlide].name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-950/90 via-transparent to-black/30" />

                  {/* Badge */}
                  <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <span className="bg-gradient-to-r from-brand-500 to-amber-500 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow-md">
                      {slidingProducts[activeSlide].badge || "Today's Star Special"}
                    </span>
                    <span className="bg-white/95 px-1.5 py-0.5 rounded text-[9px] font-black flex items-center gap-1">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          slidingProducts[activeSlide].isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                      <span className={slidingProducts[activeSlide].isVeg ? 'text-emerald-700' : 'text-rose-700'}>
                        {slidingProducts[activeSlide].isVeg ? 'VEG' : 'NON-VEG'}
                      </span>
                    </span>
                  </div>

                  {/* Price Tag */}
                  <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-md text-amber-300 text-xs font-black px-2.5 py-1 rounded-lg border border-white/15 shadow-md">
                    ₹{slidingProducts[activeSlide].price}
                  </div>

                  {/* Navigation Arrows */}
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    className="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/60 text-white border border-white/20 backdrop-blur-md flex items-center justify-center active:scale-90"
                    aria-label="Previous Slide"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSlide}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/60 text-white border border-white/20 backdrop-blur-md flex items-center justify-center active:scale-90"
                    aria-label="Next Slide"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Dish Info & Quick Add */}
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-black text-sm text-white truncate">
                        {slidingProducts[activeSlide].name}
                      </h3>
                      <div className="flex items-center gap-0.5 text-[10px] text-amber-400 shrink-0 bg-white/10 px-1.5 py-0.5 rounded border border-white/10">
                        <Star className="w-2.5 h-2.5 fill-amber-400" />
                        <span className="font-bold">{slidingProducts[activeSlide].rating || 4.8}</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-300 line-clamp-1 mt-0.5">
                      {slidingProducts[activeSlide].description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(slidingProducts[activeSlide], e)}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-brand-500 to-amber-500 text-white font-black text-xs flex items-center gap-1 shadow-md shadow-brand-500/25 active:scale-95 transition-all shrink-0 min-h-[38px]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Added Toast */}
                {addedItemNotice && (
                  <div className="mt-2 p-2 rounded-lg bg-emerald-500 text-white text-[11px] font-black text-center shadow flex items-center justify-center gap-1 animate-in slide-in-from-bottom-2">
                    <Check className="w-3.5 h-3.5" />
                    <span>Added to order!</span>
                  </div>
                )}

                {/* Navigation Dots */}
                {slidingProducts.length > 1 && (
                  <div className="flex items-center justify-center gap-1 pt-2">
                    {slidingProducts.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          activeSlide === idx
                            ? 'w-5 bg-brand-400'
                            : 'w-1.5 bg-white/30 hover:bg-white/50'
                        }`}
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* ======================================================== */}
          {/* DESKTOP VIEW HERO (hidden lg:grid)                       */}
          {/* Exact original 12-col side-by-side layout preserved      */}
          {/* ======================================================== */}
          <div className="hidden lg:grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Column: Heading, CTAs, Metrics */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-left">
            
            <h1 className="text-3xl xs:text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              Delight In Every Bite, <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-amber-300 to-amber-400">
                Ordered From Your Table
              </span>
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-gray-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              Explore freshly prepared artisan cuisine crafted by top chefs. Customize your spice, save favorites, and send your order straight to the kitchen or captain on WhatsApp.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <Link
                to="/menu"
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-brand-500 via-amber-500 to-brand-500 hover:brightness-110 text-white font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-brand-500/30 active:scale-95 transition-all min-h-[48px]"
              >
                <span>Browse Full Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/orders"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 backdrop-blur-md transition-all min-h-[48px]"
              >
                <span>Track Orders</span>
              </Link>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 sm:pt-6 border-t border-white/15 text-center sm:text-left">
              <div>
                <p className="text-lg sm:text-2xl font-black text-amber-400">100%</p>
                <p className="text-[10px] sm:text-xs text-gray-300 font-medium">Fresh Ingredients</p>
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-black text-brand-400">15-20m</p>
                <p className="text-[10px] sm:text-xs text-gray-300 font-medium">Quick Prep Time</p>
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-black text-emerald-400">4.9 ★</p>
                <p className="text-[10px] sm:text-xs text-gray-300 font-medium">Customer Rating</p>
              </div>
            </div>
          </div>

          {/* Right Column: PRODUCTS IS SIDEING (Side-by-side Horizontal Sliding Product Carousel) */}
          <div className="lg:col-span-5 flex justify-center w-full">
            <div
              className="relative w-full max-w-sm sm:max-w-md group"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              {/* Radiant Glow Frame */}
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-500/30 via-amber-500/20 to-brand-500/30 rounded-3xl blur-xl opacity-75 group-hover:opacity-100 transition duration-500 pointer-events-none"></div>

              {/* Glass Carousel Container */}
              <div className="relative bg-dark-900/90 backdrop-blur-xl border border-white/15 rounded-3xl p-4 sm:p-5 shadow-2xl overflow-hidden">
                
                {/* Carousel Header & Counter */}
                <div className="flex items-center justify-between mb-3 text-xs">
                  <div className="flex items-center gap-1.5 text-amber-400 font-extrabold uppercase tracking-wider text-[10px] sm:text-xs">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Specialty Spotlight</span>
                  </div>
                  {slidingProducts.length > 0 && (
                    <div className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-full text-[10px] font-mono text-gray-300 border border-white/10">
                      <span className="font-bold text-white">{activeSlide + 1}</span>
                      <span>/</span>
                      <span>{slidingProducts.length}</span>
                    </div>
                  )}
                </div>

                {/* Empty State when no items added yet */}
                {slidingProducts.length === 0 ? (
                  <div className="py-8 sm:py-10 text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-brand-500/20 text-brand-400 flex items-center justify-center mx-auto border border-brand-500/30">
                      <UtensilsCrossed className="w-6 h-6" />
                    </div>
                    <h3 className="font-black text-base sm:text-lg text-white">Fresh Cuisine in Kitchen</h3>
                    <p className="text-xs text-gray-300 max-w-xs mx-auto">
                      Chef specials will appear here as soon as menu dishes are published.
                    </p>
                    <Link
                      to="/menu"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-500 to-amber-500 text-white font-bold text-xs shadow-md shadow-brand-500/25 active:scale-95 transition-all"
                    >
                      <span>Explore Full Menu</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  slidingProducts[activeSlide] && (
                  <div className="relative">
                    {/* Food Photo Container */}
                    <div className="relative h-48 sm:h-56 rounded-2xl overflow-hidden mb-3.5 bg-dark-950">
                      <img
                        src={slidingProducts[activeSlide].images?.[0] || slidingProducts[activeSlide].image}
                        alt={slidingProducts[activeSlide].name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-black/30" />

                      {/* Badge */}
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 items-center">
                        <span className="bg-gradient-to-r from-brand-500 to-amber-500 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full shadow-md">
                          {slidingProducts[activeSlide].badge || "Today's Star Special"}
                        </span>
                        <span className="bg-white/95 px-2 py-0.5 rounded-md text-[10px] font-black flex items-center gap-1">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              slidingProducts[activeSlide].isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                            }`}
                          />
                          <span className={slidingProducts[activeSlide].isVeg ? 'text-emerald-700' : 'text-rose-700'}>
                            {slidingProducts[activeSlide].isVeg ? 'VEG' : 'NON-VEG'}
                          </span>
                        </span>
                      </div>

                      {/* Price Pill */}
                      <div className="absolute bottom-2.5 right-2.5 bg-black/80 backdrop-blur-md text-amber-300 text-sm font-black px-3 py-1 rounded-xl border border-white/15 shadow-lg">
                        ₹{slidingProducts[activeSlide].price}
                      </div>

                      {/* Left & Right Slide Arrows */}
                      <button
                        type="button"
                        onClick={handlePrevSlide}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all opacity-80 hover:opacity-100 hover:scale-110 active:scale-95 shadow-md"
                        aria-label="Previous Slide"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextSlide}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all opacity-80 hover:opacity-100 hover:scale-110 active:scale-95 shadow-md"
                        aria-label="Next Slide"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Dish Title & Rating */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-black text-base sm:text-lg text-white truncate">
                          {slidingProducts[activeSlide].name}
                        </h3>
                        <div className="flex items-center gap-1 text-xs text-amber-400 shrink-0 bg-white/10 px-2 py-0.5 rounded-lg border border-white/10">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          <span className="font-extrabold">{slidingProducts[activeSlide].rating || 4.8}</span>
                        </div>
                      </div>

                      <p className="text-[11px] sm:text-xs text-gray-300 line-clamp-2 leading-relaxed">
                        {slidingProducts[activeSlide].description}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between gap-3">
                      <Link
                        to="/menu"
                        className="text-xs font-bold text-gray-300 hover:text-white transition-colors"
                      >
                        Order Now →
                      </Link>

                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(slidingProducts[activeSlide], e)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-brand-500/25 active:scale-95 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Order</span>
                      </button>
                    </div>

                    {/* Added Toast */}
                    {addedItemNotice && (
                      <div className="absolute inset-x-2 bottom-3 p-2.5 rounded-xl bg-emerald-500 text-white text-xs font-black text-center shadow-lg flex items-center justify-center gap-1.5 animate-in slide-in-from-bottom-2 duration-150 z-20">
                        <Check className="w-4 h-4" />
                        <span>Added to order!</span>
                      </div>
                    )}
                  </div>
                ))}

                {/* Sliding Navigation Dots */}
                {slidingProducts.length > 1 && (
                  <div className="flex items-center justify-center gap-1.5 mt-3 pt-2">
                    {slidingProducts.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          activeSlide === idx
                            ? 'w-6 bg-brand-400'
                            : 'w-1.5 bg-white/30 hover:bg-white/50'
                        }`}
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}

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
        {trendingItems.length > 0 && (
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
        )}

        {/* Chef's Signature Section */}
        {chefSpecials.length > 0 && (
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
        )}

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

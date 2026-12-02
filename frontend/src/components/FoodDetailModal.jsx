import React, { useState, useEffect } from 'react';
import {
  X,
  Heart,
  Star,
  Flame,
  Plus,
  Minus,
  ShoppingBag,
  Utensils,
  Sparkles,
  Check,
  Play,
  Image as ImageIcon,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function FoodDetailModal({ item, isOpen, onClose }) {
  const { cart, addToCart, updateQuantity } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const cartItem = cart.find((i) => i.id === item.id || i.id === item._id);
  const existingQuantity = cartItem ? cartItem.quantity : 0;
  const [modalQty, setModalQty] = useState(existingQuantity > 0 ? existingQuantity : 1);
  const [customerNote, setCustomerNote] = useState('');
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [mediaMode, setMediaMode] = useState('photo'); // 'photo' | 'video'
  const [isMuted, setIsMuted] = useState(true);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  const images =
    Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : item.image
      ? [item.image]
      : [];

  useEffect(() => {
    setActiveImgIdx(0);
    setMediaMode('photo');
  }, [item?.id, isOpen]);

  const videoSource = item.video || item.videoUrl;
  const wishlisted = isWishlisted(item.id || item._id);

  if (!isOpen) return null;

  const handleAddToCart = () => {
    if (existingQuantity > 0) {
      updateQuantity(item.id || item._id, modalQty);
    } else {
      addToCart({ ...item, notes: customerNote }, modalQty);
    }
    setAddedAnimation(true);
    setTimeout(() => {
      setAddedAnimation(false);
      onClose();
    }, 600);
  };

  const totalPrice = item.price * modalQty;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] sm:max-h-[85vh] animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Pull Drag Bar */}
        <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto my-2.5 sm:hidden shrink-0" />

        {/* Hero Media Container (Photo & Sizzle Video) */}
        <div className="relative h-56 sm:h-64 w-full bg-slate-950 shrink-0 overflow-hidden">
          {mediaMode === 'video' && videoSource ? (
            <video
              src={videoSource}
              poster={images[0] || item.image}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <img
                src={images[activeImgIdx] || images[0] || item.image}
                alt={item.name}
                className="w-full h-full object-cover transition-all duration-300"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center z-10"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImgIdx((prev) => (prev + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center z-10"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />

          {/* Top Bar Controls */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10">
            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() => toggleWishlist(item)}
              className={`w-9 h-9 rounded-full backdrop-blur-md transition-all shadow-md flex items-center justify-center active:scale-90 ${
                wishlisted ? 'bg-rose-50 text-rose-500' : 'bg-black/40 text-white hover:text-rose-400'
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
            </button>

            {/* Photo / Video Mode Switcher (if video available) */}
            <div className="flex items-center gap-1.5">
              {videoSource && (
                <div className="flex items-center bg-black/60 backdrop-blur-md p-0.5 rounded-full border border-white/20 text-[10px] font-bold text-white shadow-md">
                  <button
                    type="button"
                    onClick={() => setMediaMode('photo')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all ${
                      mediaMode === 'photo'
                        ? 'bg-white text-gray-900 font-black shadow-xs'
                        : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    <ImageIcon className="w-3 h-3" />
                    <span>Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaMode('video')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all ${
                      mediaMode === 'video'
                        ? 'bg-amber-400 text-amber-950 font-black shadow-xs'
                        : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Sizzle Reel</span>
                  </button>
                </div>
              )}

              {/* Mute / Unmute when in video mode */}
              {mediaMode === 'video' && videoSource && (
                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md transition-all border border-white/20 shadow-md"
                  title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-gray-300" /> : <Volume2 className="w-3.5 h-3.5 text-amber-400" />}
                </button>
              )}

              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-md transition-all active:scale-95 shadow-md"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Floating Watch Video prompt if in photo mode and video is available */}
          {mediaMode === 'photo' && videoSource && (
            <button
              type="button"
              onClick={() => setMediaMode('video')}
              className="absolute inset-0 m-auto w-fit h-fit flex items-center gap-2 px-4 py-2 rounded-full bg-black/65 hover:bg-black/85 text-white font-extrabold text-xs backdrop-blur-md border border-amber-400/50 shadow-xl active:scale-95 transition-all group"
            >
              <span className="w-6 h-6 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                <Play className="w-3 h-3 fill-amber-950 ml-0.5" />
              </span>
              <span>Watch Chef Video</span>
            </button>
          )}

          {/* Bottom Overlay Badges */}
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between pointer-events-none">
            <div className="flex flex-wrap gap-1.5 items-center">
              {/* Veg / Non-Veg Badge */}
              <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-bold shadow-xs">
                <div
                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center p-0.5 ${
                    item.isVeg ? 'border-emerald-600' : 'border-rose-600'
                  }`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                </div>
                <span className={item.isVeg ? 'text-emerald-700' : 'text-rose-700'}>
                  {item.isVeg ? 'PURE VEG' : 'NON-VEG'}
                </span>
              </div>

              {item.badge && (
                <span className="px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wide bg-amber-500 text-white shadow-xs">
                  {item.badge}
                </span>
              )}

              {item.spicy && (
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-500 text-white shadow-xs">
                  <Flame className="w-3.5 h-3.5 fill-white" />
                  <span>Spicy</span>
                </span>
              )}

              {videoSource && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-black/75 backdrop-blur-md text-amber-300 border border-amber-400/40">
                  ● 4K Video Reel
                </span>
              )}
            </div>

            {/* Rating */}
            {item.rating && (
              <div className="flex items-center gap-1 text-xs font-black text-amber-900 bg-amber-400 px-2 py-1 rounded-lg shadow-xs">
                <Star className="w-3.5 h-3.5 fill-amber-900" />
                <span>{item.rating}</span>
                {item.reviews && <span className="opacity-80 text-[10px]">({item.reviews})</span>}
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* Thumbnail Gallery Strip when multiple images exist */}
          {mediaMode === 'photo' && images.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {images.map((imgSrc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                    activeImgIdx === idx
                      ? 'border-brand-500 scale-105 shadow-sm'
                      : 'border-gray-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgSrc} alt={`${item.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {/* Title & Price */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-snug">
                {item.name}
              </h2>
              <span className="text-xs font-bold text-gray-400 capitalize">
                Category: {item.category}
              </span>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] text-gray-400 block font-bold uppercase">Price</span>
              <span className="text-xl sm:text-2xl font-black text-brand-600">
                ₹{item.price}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="bg-gray-50/80 rounded-2xl p-3.5 border border-gray-100">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-brand-500" />
              <span>Description & Ingredients</span>
            </h4>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Highlights / Features */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl border border-gray-100 bg-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <div>
                <span className="block font-bold text-gray-800">Freshly Made</span>
                <span className="text-[10px] text-gray-400">Cooked upon order</span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl border border-gray-100 bg-white flex items-center gap-2">
              <Utensils className="w-4 h-4 text-brand-500 shrink-0" />
              <div>
                <span className="block font-bold text-gray-800">Dine-in & To-Go</span>
                <span className="text-[10px] text-gray-400">Packed with care</span>
              </div>
            </div>
          </div>

          {/* Custom Cooking Instructions */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Special Cooking Instructions (Optional):
            </label>
            <input
              type="text"
              placeholder="e.g., Less spicy, no onions, extra dip on side..."
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-gray-50/50 focus:bg-white focus:outline-none focus:border-brand-500 transition-colors"
            />
          </div>
        </div>

        {/* Bottom Sticky Action Footer */}
        <div className="p-3.5 sm:p-5 border-t border-gray-100 bg-white flex items-center gap-3 shrink-0">
          {/* Quantity Controls */}
          {item.available && (
            <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg bg-white text-gray-800 flex items-center justify-center shadow-xs hover:bg-gray-200 transition-colors active:scale-95"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-black text-sm text-gray-900 w-6 text-center">
                {modalQty}
              </span>
              <button
                type="button"
                onClick={() => setModalQty((q) => q + 1)}
                className="w-8 h-8 rounded-lg bg-white text-gray-800 flex items-center justify-center shadow-xs hover:bg-gray-200 transition-colors active:scale-95"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Primary Action Button */}
          {item.available ? (
            <button
              type="button"
              onClick={handleAddToCart}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white transition-all shadow-md active:scale-98 min-h-[44px] ${
                addedAnimation
                  ? 'bg-emerald-600 shadow-emerald-500/25'
                  : 'bg-brand-500 hover:bg-brand-600 shadow-brand-500/25'
              }`}
            >
              {addedAnimation ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {existingQuantity > 0 ? 'Update Order' : 'Add to Cart'} • ₹{totalPrice}
                  </span>
                </>
              )}
            </button>
          ) : (
            <button
              disabled
              className="flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm bg-gray-200 text-gray-400 cursor-not-allowed text-center"
            >
              Currently Out of Stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

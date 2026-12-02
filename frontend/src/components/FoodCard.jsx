import React, { useState } from 'react';
import { Heart, Plus, Minus, Star, Flame, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import FoodDetailModal from './FoodDetailModal';

export default function FoodCard({ item }) {
  const { cart, addToCart, updateQuantity } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  const images =
    Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : item.image
      ? [item.image]
      : [];
  const currentImg = images[activeImgIdx] || images[0] || '';

  const cartItem = cart.find((i) => i.id === item.id || i.id === item._id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;
  const wishlisted = isWishlisted(item.id || item._id);

  return (
    <>
      <div
        onClick={() => setIsDetailOpen(true)}
        className="group relative bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs hover:shadow-lg hover:border-brand-200 transition-all duration-200 flex flex-col overflow-hidden w-full cursor-pointer"
      >
        
        {/* Food Image Container */}
        <div className="relative h-44 sm:h-48 md:h-52 w-full overflow-hidden bg-gray-100">
        <img
          src={currentImg}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
          loading="lazy"
        />

        {/* Multi-image navigation controls */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-black/80 active:scale-90"
              aria-label="Previous product photo"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImgIdx((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-black/80 active:scale-90"
              aria-label="Next product photo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="absolute bottom-2.5 right-2.5 bg-black/70 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
              {activeImgIdx + 1}/{images.length}
            </span>
          </>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60"></div>

        {/* Badges on top left */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 items-start max-w-[70%]">
          {(item.video || item.videoUrl) && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-black/75 backdrop-blur-md text-amber-300 border border-amber-400/40 shadow-xs">
              <Play className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
              <span>Video</span>
            </span>
          )}
          {item.badge && (
            <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider bg-amber-500 text-white shadow-xs">
              {item.badge}
            </span>
          )}
          {item.spicy && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-rose-500 text-white shadow-xs">
              <Flame className="w-3 h-3 fill-white" />
              <span className="hidden xs:inline">Spicy</span>
            </span>
          )}
        </div>

        {/* Veg / Non-Veg Indicator */}
        <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold shadow-xs">
          <div
            className={`w-3 h-3 rounded border flex items-center justify-center p-0.5 ${
              item.isVeg ? 'border-emerald-600' : 'border-rose-600'
            }`}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
          </div>
          <span className={item.isVeg ? 'text-emerald-700' : 'text-rose-700'}>
            {item.isVeg ? 'VEG' : 'NON-VEG'}
          </span>
        </div>

        {/* Wishlist Button - generous tap target min 44x44px on mobile */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(item);
          }}
          className={`absolute top-2 right-2 p-2 rounded-full backdrop-blur-md transition-all shadow-md min-w-[40px] min-h-[40px] flex items-center justify-center active:scale-90 ${
            wishlisted
              ? 'bg-rose-50 text-rose-500'
              : 'bg-white/80 text-gray-700 hover:text-rose-500 hover:bg-white'
          }`}
          aria-label={wishlisted ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
        </button>

        {/* Out of Stock overlay if item is unavailable */}
        {!item.available && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-red-500 text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header & Rating */}
          <div className="flex items-start justify-between gap-1.5 mb-1">
            <h3 className="font-extrabold text-gray-900 text-sm sm:text-base group-hover:text-brand-600 transition-colors line-clamp-1">
              {item.name}
            </h3>
            {item.rating && (
              <div className="flex items-center gap-1 text-[11px] font-black text-amber-500 bg-amber-50 px-1.5 py-0.5 rounded shrink-0">
                <Star className="w-3 h-3 fill-amber-500" />
                <span>{item.rating}</span>
              </div>
            )}
          </div>

          {/* Description */}
          <p className="text-[11px] sm:text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3">
            {item.description}
          </p>
        </div>

        {/* Pricing and Cart Actions */}
        <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between mt-auto">
          <div>
            <span className="text-[10px] text-gray-400 block font-medium uppercase">Price</span>
            <span className="text-base sm:text-lg font-black text-gray-900">₹{item.price}</span>
          </div>

          {/* Add to cart / Quantity buttons - Mobile Touch Target Friendly */}
          {item.available ? (
            quantityInCart > 0 ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1.5 bg-brand-50 border border-brand-200 rounded-xl p-0.5 shadow-xs"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateQuantity(item.id || item._id, quantityInCart - 1);
                  }}
                  className="w-8 h-8 rounded-lg bg-white text-brand-700 flex items-center justify-center shadow-xs hover:bg-brand-500 hover:text-white transition-colors active:scale-95 min-w-[32px] min-h-[32px]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-black text-xs sm:text-sm text-brand-900 w-5 text-center">
                  {quantityInCart}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(item, 1);
                  }}
                  className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center shadow-xs hover:bg-brand-600 transition-colors active:scale-95 min-w-[32px] min-h-[32px]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(item, 1);
                }}
                className="flex items-center justify-center gap-1 px-3 sm:px-4 py-2 rounded-xl bg-gray-900 hover:bg-brand-500 text-white text-xs font-bold transition-all shadow-xs active:scale-95 min-h-[36px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )
          ) : (
            <span className="text-[11px] font-semibold text-gray-400 italic">Sold Out</span>
          )}
        </div>
      </div>
    </div>

    {/* Dish Details "Show More" Modal */}
    <FoodDetailModal
      item={item}
      isOpen={isDetailOpen}
      onClose={() => setIsDetailOpen(false)}
    />
  </>
  );
}

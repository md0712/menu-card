import React from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-white rounded-2xl border border-gray-100 shadow-xs hover:border-brand-200 transition-all">
      {/* Thumbnail */}
      <img
        src={item.image}
        alt={item.name}
        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl shrink-0"
      />

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <div
            className={`w-3 h-3 rounded border flex items-center justify-center p-0.5 ${
              item.isVeg ? 'border-emerald-600' : 'border-rose-600'
            }`}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
          </div>
          <h4 className="font-bold text-gray-900 text-sm sm:text-base truncate">{item.name}</h4>
        </div>

        <div className="flex items-baseline gap-2 mt-0.5">
          <span className="text-xs text-gray-500 font-medium">₹{item.price} each</span>
          <span className="text-xs text-gray-300">•</span>
          <span className="text-xs font-extrabold text-brand-600">Total: ₹{item.price * item.quantity}</span>
        </div>

        {item.specialNotes && (
          <p className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded mt-1.5 w-fit">
            Note: {item.specialNotes}
          </p>
        )}
      </div>

      {/* Quantity Controls */}
      <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl p-1">
        <button
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
          className="w-7 h-7 rounded-lg bg-white text-gray-700 flex items-center justify-center shadow-xs hover:bg-rose-50 hover:text-rose-600 transition-colors"
          title="Decrease"
        >
          {item.quantity === 1 ? <Trash2 className="w-3.5 h-3.5 text-rose-500" /> : <Minus className="w-3.5 h-3.5" />}
        </button>

        <span className="font-extrabold text-xs sm:text-sm text-gray-900 w-5 text-center">
          {item.quantity}
        </span>

        <button
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
          className="w-7 h-7 rounded-lg bg-brand-500 text-white flex items-center justify-center shadow-xs hover:bg-brand-600 transition-colors"
          title="Increase"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Delete button */}
      <button
        onClick={() => removeFromCart(item.id)}
        className="text-gray-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
        title="Remove"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, Phone, Clock, MapPin, MessageCircle, Heart } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function Footer() {
  const { settings } = useSettings();
  const shopName = settings?.shopName || settings?.restaurantName || 'Gourmet Feast';
  const logo = settings?.logo || '';
  const address = settings?.address || '124 Park Avenue, Food Street, City Center';
  const openingHours = settings?.openingHours || '11:00 AM – 11:30 PM';
  const whatsappNumber = settings?.whatsappNumber || '919498501925';

  return (
    <footer className="bg-dark-900 text-gray-300 mt-20 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              {logo ? (
                <img
                  src={logo}
                  alt={shopName}
                  className="w-9 h-9 rounded-xl object-contain bg-white/10 p-1 border border-white/20"
                />
              ) : (
                <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center text-white">
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
              )}
              <span className="font-extrabold text-xl text-white tracking-tight">
                {shopName}
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Experience touchless, seamless digital dining. Browse our chef-crafted menu, customize your dishes, and place your order directly via WhatsApp or at the counter.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-3 py-1.5 rounded-full w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Kitchen Open for Dine-In & Takeaway
            </div>
          </div>

          {/* Timings & Location */}
          <div className="space-y-3">
            <h4 className="text-white text-sm font-bold uppercase tracking-wider">Opening Hours</h4>
            <div className="space-y-2 text-xs text-gray-400">
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-200">Monday - Sunday</p>
                  <p>{openingHours}</p>
                  <p className="text-[11px] text-gray-500">Happy Hours: 4 PM - 7 PM</p>
                </div>
              </div>
              <div className="flex items-start gap-2 pt-2">
                <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <p>{address}</p>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="space-y-3">
            <h4 className="text-white text-sm font-bold uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/menu" className="hover:text-brand-400 transition-colors">
                  Explore Full Digital Menu
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-brand-400 transition-colors">
                  Your Favorites & Saved Dishes
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-brand-400 transition-colors">
                  View Current Bill & Cart
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-brand-400 transition-colors">
                  Track Orders & History
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-brand-400 transition-colors">
                  Staff & Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* WhatsApp Direct Ordering Card */}
          <div className="space-y-3 bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60">
            <h4 className="text-white text-sm font-bold flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              Order on WhatsApp
            </h4>
            <p className="text-xs text-gray-400">
              Need assistance or want to order directly? Chat with our team right now on WhatsApp.
            </p>
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-900/30"
            >
              <MessageCircle className="w-4 h-4" />
              Connect on WhatsApp
            </a>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} {shopName}. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for delicious dining
          </p>
        </div>
      </div>
    </footer>
  );
}

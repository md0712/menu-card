import React, { useState, useEffect } from 'react';
import { ChefHat, CheckCircle2, Clock, MapPin, Sparkles, Check } from 'lucide-react';
import { api } from '../services/api';

export default function LiveOrderTracker({ order, tableNumber, orderType, onOrderCompleted }) {
  const [updating, setUpdating] = useState(false);
  const [localStatus, setLocalStatus] = useState(order?.status || 'pending');

  useEffect(() => {
    setLocalStatus(order?.status || 'pending');
  }, [order?.status, order?.orderId, order?.id]);

  // Simulated or live order stages: 'confirmed' -> 'preparing' -> 'ready' -> 'completed'
  const [currentStage, setCurrentStage] = useState(
    localStatus === 'ready' ? 2 : localStatus === 'completed' ? 3 : 1
  );
  const [estimatedMinutes, setEstimatedMinutes] = useState(14);

  useEffect(() => {
    if (localStatus === 'ready') setCurrentStage(2);
    else if (localStatus === 'completed') setCurrentStage(3);
    else setCurrentStage(1);

    if (localStatus === 'completed') return;

    const timer = setInterval(() => {
      setEstimatedMinutes((prev) => (prev > 2 ? prev - 1 : 2));
    }, 45000);

    return () => clearInterval(timer);
  }, [localStatus]);

  const handleCustomerMarkCompleted = async () => {
    const orderId = order?.orderId || order?.id;
    if (!orderId || updating) return;
    setUpdating(true);
    try {
      await api.updateOrderStatus(orderId, 'completed');
      setLocalStatus('completed');
      setCurrentStage(3);
      try {
        const recentStr = sessionStorage.getItem('guest_recent_order');
        if (recentStr) {
          const recent = JSON.parse(recentStr);
          if (recent.orderId === orderId || recent.id === orderId) {
            sessionStorage.setItem('guest_recent_order', JSON.stringify({ ...recent, status: 'completed' }));
          }
        }
      } catch (_) {}
      if (onOrderCompleted) {
        onOrderCompleted({ ...order, status: 'completed' });
      }
    } catch (err) {
      console.error('Failed to mark order completed:', err);
    } finally {
      setUpdating(false);
    }
  };

  const stages = [
    { title: 'Order Confirmed', desc: 'Received & sent to KOT', icon: CheckCircle2 },
    { title: 'Kitchen Cooking', desc: 'Chef is preparing your food', icon: ChefHat },
    { title: 'Plating & Ready', desc: 'Garnished & quality checked', icon: Sparkles },
    {
      title:
        orderType === 'dine_in'
          ? `Serving Table #${tableNumber || '1'}`
          : orderType === 'delivery'
          ? 'Delivering to Address'
          : 'Ready for Counter Pickup',
      desc:
        orderType === 'dine_in'
          ? 'Captain delivering to your table'
          : orderType === 'delivery'
          ? order?.customerAddress || 'Rider on the way to your location'
          : 'Collect at front counter',
      icon: MapPin
    }
  ];

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 border border-emerald-100 shadow-md space-y-5 text-left">
      
      {/* Header with Live Badge & ETA */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <h3 className="font-black text-sm text-gray-900 tracking-tight">Live Kitchen & Table Tracker</h3>
        </div>
        
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-black border border-emerald-200">
          <Clock className="w-3.5 h-3.5 text-emerald-600" />
          <span>ETA ~{estimatedMinutes} mins</span>
        </div>
      </div>

      {/* 1. Interactive Visual Floor Map / Live Kitchen Tracking Card (White Theme) */}
      <div className="relative rounded-2xl sm:rounded-3xl bg-white p-4 sm:p-5 text-gray-900 overflow-hidden shadow-xs border border-gray-200/80">
        {/* Subtle Warm & Mint Corner Tints */}
        <div className="absolute -top-10 -left-10 w-36 h-36 rounded-full bg-orange-50 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-36 h-36 rounded-full bg-emerald-50 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between gap-2 py-2 px-0.5 sm:px-3">
          {/* Node 1: Kitchen Station */}
          <div className="flex flex-col items-center text-center space-y-1.5 sm:space-y-2 shrink-0 w-20 sm:w-28">
            <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-orange-50 text-brand-600 flex items-center justify-center shadow-xs border border-orange-200/80">
              <ChefHat className="w-5 h-5 sm:w-7 sm:h-7" />
            </div>
            <div>
              <span className="font-black text-[11px] sm:text-sm text-gray-900 block leading-tight">
                Main Kitchen
              </span>
              <span className="text-[9px] sm:text-[10px] text-amber-700 font-bold flex items-center justify-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                <span className="truncate">Station 01</span>
              </span>
            </div>
          </div>

          {/* Path Connector with Clean Progress Rail & Live Stage Pill */}
          <div className="flex-1 min-w-0 px-1 sm:px-4 relative flex flex-col items-center">
            <div className="w-full h-2 sm:h-2.5 bg-gray-100 rounded-full relative overflow-hidden border border-gray-200/70">
              <div
                className="h-full bg-gradient-to-r from-brand-500 via-amber-400 to-emerald-500 rounded-full transition-all duration-1000"
                style={{ width: currentStage === 1 ? '45%' : currentStage === 2 ? '78%' : '100%' }}
              ></div>
            </div>

            <div className="mt-2 flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-[9px] sm:text-[11px] text-amber-800 font-extrabold shadow-2xs text-center max-w-full">
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-600 animate-pulse shrink-0" />
              <span className="truncate">
                {currentStage === 1
                  ? 'KOT Active • Preparing'
                  : currentStage === 2
                  ? 'Plated • Quality Check'
                  : 'Delivered at Destination'}
              </span>
            </div>
          </div>

          {/* Node 2: Dining Table / Delivery / Pickup Destination */}
          <div className="flex flex-col items-center text-center space-y-1.5 sm:space-y-2 shrink-0 w-20 sm:w-28">
            <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-xs border border-emerald-200/80">
              <MapPin className="w-5 h-5 sm:w-7 sm:h-7" />
            </div>
            <div className="w-full">
              <span className="font-black text-[11px] sm:text-sm text-gray-900 block leading-tight truncate">
                {orderType === 'dine_in'
                  ? `Table #${tableNumber || '12'}`
                  : orderType === 'delivery'
                  ? 'Home Delivery'
                  : 'Pickup Area'}
              </span>
              <span className="text-[9px] sm:text-[10px] text-emerald-700 font-semibold mt-0.5 block truncate">
                {orderType === 'dine_in'
                  ? 'Dine-In Area'
                  : orderType === 'delivery'
                  ? order?.customerAddress || 'Customer Address'
                  : 'Takeaway Counter'}
              </span>
            </div>
          </div>
        </div>

        {/* Clean White Footer Bar */}
        <div className="relative z-10 mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-gray-700">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-gray-500 font-semibold">Current Status:</span>
            <span className="font-extrabold text-gray-900 bg-gray-100 px-2.5 py-0.5 rounded-lg border border-gray-200/80">
              {localStatus === 'completed' ? 'Order Completed' : stages[currentStage]?.title}
            </span>
          </div>
          <span className="text-[11px] font-mono font-bold text-gray-600 bg-gray-50 px-2.5 py-0.5 rounded-lg border border-gray-200">
            Order #{order?.orderId || order?.id}
          </span>
        </div>
      </div>

      {/* 2. Step by Step Timeline */}
      <div className="space-y-3 pt-1">
        {stages.map((st, idx) => {
          const Icon = st.icon;
          const isCompletedOrder = localStatus === 'completed';
          const isDone = idx < currentStage || (isCompletedOrder && idx === 3);
          const isCurrent = idx === currentStage && !isCompletedOrder;

          return (
            <div key={idx} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                    isDone
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : isCurrent
                      ? 'bg-brand-500 text-white ring-4 ring-brand-100 animate-pulse'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                {idx < stages.length - 1 && (
                  <div className={`w-0.5 h-6 my-0.5 ${isDone ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                )}
              </div>

              <div className="flex-1 pb-1">
                <div className="flex items-center justify-between">
                  <p
                    className={`text-xs font-bold ${
                      isCurrent ? 'text-brand-600 font-black' : isDone ? 'text-gray-900' : 'text-gray-400'
                    }`}
                  >
                    {st.title}
                  </p>
                  {isCurrent && (
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-brand-50 text-brand-600 border border-brand-200">
                      In Progress
                    </span>
                  )}
                  {isDone && (
                    <span className="text-[10px] font-bold text-emerald-600">
                      ✓ Done
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-500 mt-0.5">{st.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Customer Order Picked / Completed Action Button */}
      {order && localStatus !== 'cancelled' && (
        <div className="pt-3 border-t border-gray-100">
          {localStatus === 'completed' ? (
            <div className="w-full py-3 px-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Order Picked Up &amp; Completed</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleCustomerMarkCompleted}
              disabled={updating}
              className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-black text-xs sm:text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all min-h-[46px] disabled:opacity-60"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>
                {updating
                  ? 'Completing Order...'
                  : orderType === 'delivery'
                  ? 'Confirm Order Received (Completed)'
                  : orderType === 'dine_in'
                  ? 'Confirm Order Served (Completed)'
                  : 'Order Picked Up (Completed)'}
              </span>
            </button>
          )}
        </div>
      )}

    </div>
  );
}

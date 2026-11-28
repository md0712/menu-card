import React, { useState, useEffect } from 'react';
import { ChefHat, CheckCircle2, Clock, MapPin, Navigation, Sparkles, UtensilsCrossed, Video, Play, X, Volume2, VolumeX, Eye } from 'lucide-react';

export default function LiveOrderTracker({ order, tableNumber, orderType }) {
  // Simulated or live order stages: 'confirmed' -> 'preparing' -> 'ready' -> 'served'
  const [currentStage, setCurrentStage] = useState(order?.status === 'ready' ? 2 : order?.status === 'completed' ? 3 : 1);
  const [estimatedMinutes, setEstimatedMinutes] = useState(14);
  const [isCamOpen, setIsCamOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [liveTime, setLiveTime] = useState(new Date().toLocaleTimeString('en-IN'));

  useEffect(() => {
    // If order has a real status from DB, use it
    if (order?.status === 'ready') setCurrentStage(2);
    else if (order?.status === 'completed') setCurrentStage(3);
    else setCurrentStage(1);

    // Timer countdown simulation for customer delight
    const timer = setInterval(() => {
      setEstimatedMinutes((prev) => (prev > 2 ? prev - 1 : 2));
    }, 45000);

    const clockTimer = setInterval(() => {
      setLiveTime(new Date().toLocaleTimeString('en-IN'));
    }, 1000);

    return () => {
      clearInterval(timer);
      clearInterval(clockTimer);
    };
  }, [order?.status]);

  const stages = [
    { title: 'Order Confirmed', desc: 'Received & sent to KOT', icon: CheckCircle2 },
    { title: 'Kitchen Cooking', desc: 'Chef is preparing your food', icon: ChefHat },
    { title: 'Plating & Ready', desc: 'Garnished & quality checked', icon: Sparkles },
    {
      title: orderType === 'dine_in' ? `Serving Table #${tableNumber || '1'}` : 'Ready for Counter Pickup',
      desc: orderType === 'dine_in' ? 'Captain delivering to your table' : 'Collect at front counter',
      icon: MapPin
    }
  ];

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 border border-emerald-100 shadow-md space-y-5 text-left">
      
      {/* Header with Live Badge */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <h3 className="font-black text-sm text-gray-900 tracking-tight">Live Kitchen & Table Tracker</h3>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCamOpen(!isCamOpen)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black transition-all shadow-xs active:scale-95 ${
              isCamOpen
                ? 'bg-rose-500 text-white shadow-rose-500/25'
                : 'bg-slate-900 hover:bg-black text-amber-300 border border-slate-700'
            }`}
          >
            <Video className="w-3.5 h-3.5 animate-pulse" />
            <span>{isCamOpen ? 'Close Live Cam' : 'Watch Live Kitchen Cam'}</span>
          </button>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-black border border-emerald-200">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            <span>ETA ~{estimatedMinutes} mins</span>
          </div>
        </div>
      </div>

      {/* Live Kitchen Stream Video Feed */}
      {isCamOpen && (
        <div className="relative rounded-2xl overflow-hidden bg-black border border-slate-700 shadow-xl animate-in zoom-in-95 duration-200">
          <video
            src="https://cdn.pixabay.com/video/2020/05/25/40130-425256247_large.mp4"
            autoPlay
            loop
            muted={isMuted}
            playsInline
            className="w-full h-48 sm:h-56 object-cover opacity-90"
          />

          {/* Video Feed Overlay HUD */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/60 pointer-events-none" />

          {/* Top Video Header */}
          <div className="absolute top-2.5 inset-x-3 flex items-center justify-between text-white text-[11px]">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white font-black text-[9px] uppercase tracking-wider animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                LIVE STREAM
              </span>
              <span className="font-mono text-gray-200 text-[10px] font-bold">
                CAM-01 • {liveTime}
              </span>
            </div>

            <div className="flex items-center gap-1 pointer-events-auto">
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20"
                title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-amber-400" />}
              </button>
              <button
                type="button"
                onClick={() => setIsCamOpen(false)}
                className="p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Bottom Video Meta */}
          <div className="absolute bottom-2.5 inset-x-3 flex items-end justify-between text-white text-[10px] font-bold">
            <div>
              <span className="text-amber-300 font-black block text-xs">Live Order #{order?.orderId || order?.id}</span>
              <span className="text-gray-300 font-medium">Main Kitchen: Frying, Grilling & Preparation</span>
            </div>
            <span className="text-emerald-400 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded border border-emerald-500/30">
              HD 1080p 60fps
            </span>
          </div>
        </div>
      )}

      {/* 1. Interactive Visual Floor Map / Live Kitchen Tracking HUD */}
      <div className="relative rounded-3xl bg-gradient-to-br from-gray-950 via-zinc-900 to-gray-900 p-4 sm:p-5 text-white overflow-hidden shadow-xl border border-white/10">
        
        {/* Soft Ambient Warm Glow Highlights */}
        <div className="absolute -top-12 -left-12 w-44 h-44 rounded-full bg-brand-500/15 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-44 h-44 rounded-full bg-emerald-500/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between py-3 px-1 sm:px-3">
          
          {/* Node 1: Kitchen Station */}
          <button
            type="button"
            onClick={() => setIsCamOpen(!isCamOpen)}
            className="flex flex-col items-center text-center space-y-2 group cursor-pointer focus:outline-none"
            title="Click to toggle Live Kitchen Cam stream"
          >
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-brand-500/30 border border-white/20 group-hover:scale-105 transition-transform">
              <ChefHat className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <span className="font-black text-xs sm:text-sm text-white block group-hover:text-amber-300 transition-colors">
                Main Kitchen
              </span>
              <span className="text-[10px] text-amber-300/90 font-medium flex items-center justify-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Station 01 (Live)
              </span>
            </div>
          </button>

          {/* Path Connector with Animated Gradient Rail & Live Stage Badge */}
          <div className="flex-1 px-3 sm:px-6 relative flex flex-col items-center">
            {/* Glowing Flow Track */}
            <div className="w-full h-2 bg-white/10 rounded-full relative overflow-hidden backdrop-blur-md">
              <div
                className="h-full bg-gradient-to-r from-brand-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-1000 shadow-sm"
                style={{ width: currentStage === 1 ? '45%' : currentStage === 2 ? '78%' : '100%' }}
              ></div>
            </div>

            {/* In-transit delivery badge */}
            <div className="mt-2.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[10px] sm:text-[11px] text-amber-300 font-extrabold shadow-md backdrop-blur-md">
              <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
              <span>
                {currentStage === 1
                  ? 'KOT Active • Frying & Grilling'
                  : currentStage === 2
                  ? 'Plated • Quality Check'
                  : 'Delivered at Destination'}
              </span>
            </div>
          </div>

          {/* Node 2: Dining Table / Pickup Destination */}
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 border border-white/20">
              <MapPin className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <span className="font-black text-xs sm:text-sm text-white block">
                {orderType === 'dine_in' ? `Table #${tableNumber || '12'}` : 'Pickup Area'}
              </span>
              <span className="text-[10px] text-emerald-300/90 font-medium mt-0.5 block">
                {orderType === 'dine_in' ? 'Dine-In Area' : 'Takeaway Counter'}
              </span>
            </div>
          </div>

        </div>

        {/* Live Status Glass Footer Bar */}
        <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-gray-200">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-gray-400 font-medium">Current Status:</span>
            <span className="font-extrabold text-white bg-white/10 px-2 py-0.5 rounded-md border border-white/10">
              {stages[currentStage]?.title}
            </span>
          </div>
          <span className="text-[11px] font-mono font-bold text-gray-400 bg-black/40 px-2.5 py-0.5 rounded-lg border border-white/5">
            Order #{order?.orderId || order?.id}
          </span>
        </div>
      </div>

      {/* 2. Step by Step Timeline */}
      <div className="space-y-3 pt-1">
        {stages.map((st, idx) => {
          const Icon = st.icon;
          const isDone = idx < currentStage;
          const isCurrent = idx === currentStage;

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

    </div>
  );
}

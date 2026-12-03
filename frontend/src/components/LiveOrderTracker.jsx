import React, { useState, useEffect, useMemo } from 'react';
import { ChefHat, CheckCircle2, Clock, MapPin, Sparkles, Check, ExternalLink, Navigation } from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { api } from '../services/api';
import { useSettings } from '../context/SettingsContext';

function GoogleOrderMapContent({ storeName, storeAddress, deliveryAddress, isDelivery }) {
  const map = useMap();
  const geocodingLib = useMapsLibrary('geocoding');
  const [storePos, setStorePos] = useState(null);
  const [deliveryPos, setDeliveryPos] = useState(null);

  useEffect(() => {
    if (!geocodingLib || !storeAddress) return;
    let cancelled = false;
    const geocoder = new geocodingLib.Geocoder();

    const resolveLocations = async () => {
      try {
        const storeRes = await geocoder.geocode({ address: storeAddress });
        if (!cancelled && storeRes?.results?.[0]?.geometry?.location) {
          const loc = storeRes.results[0].geometry.location;
          setStorePos({ lat: loc.lat(), lng: loc.lng() });
        }
      } catch (_) {}

      if (isDelivery && deliveryAddress) {
        try {
          const destRes = await geocoder.geocode({ address: deliveryAddress });
          if (!cancelled && destRes?.results?.[0]?.geometry?.location) {
            const loc = destRes.results[0].geometry.location;
            setDeliveryPos({ lat: loc.lat(), lng: loc.lng() });
          }
        } catch (_) {}
      } else if (!cancelled) {
        setDeliveryPos(null);
      }
    };

    resolveLocations();
    return () => {
      cancelled = true;
    };
  }, [geocodingLib, storeAddress, deliveryAddress, isDelivery]);

  useEffect(() => {
    if (!map) return;
    if (storePos && deliveryPos && window.google?.maps?.LatLngBounds) {
      const bounds = new window.google.maps.LatLngBounds();
      bounds.extend(storePos);
      bounds.extend(deliveryPos);
      map.fitBounds(bounds, 48);
    } else if (storePos) {
      map.panTo(storePos);
      map.setZoom(15);
    }
  }, [map, storePos, deliveryPos]);

  return (
    <>
      {storePos && (
        <AdvancedMarker position={storePos} title={storeName || 'Restaurant Kitchen'}>
          <Pin background="#ea580c" glyphColor="#ffffff" borderColor="#c2410c" />
        </AdvancedMarker>
      )}
      {deliveryPos && (
        <AdvancedMarker position={deliveryPos} title={deliveryAddress || 'Delivery Location'}>
          <Pin background="#10b981" glyphColor="#ffffff" borderColor="#047857" />
        </AdvancedMarker>
      )}
    </>
  );
}

export default function LiveOrderTracker({ order, tableNumber, orderType, onOrderCompleted }) {
  const { settings } = useSettings();
  const [updating, setUpdating] = useState(false);
  const [localStatus, setLocalStatus] = useState(order?.status || 'pending');

  const googleMapsApiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || settings?.googleMapsApiKey || '').trim();
  const storeName = settings?.shopName || settings?.restaurantName || 'Restaurant Kitchen';
  const storeAddress = settings?.address || '';
  const isDelivery = orderType === 'delivery';
  const deliveryAddress = order?.customerAddress || '';

  const googleMapsExternalUrl = useMemo(() => {
    if (isDelivery && storeAddress && deliveryAddress) {
      return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(storeAddress)}&destination=${encodeURIComponent(deliveryAddress)}`;
    }
    const queryTarget = isDelivery && deliveryAddress ? deliveryAddress : storeAddress || storeName;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryTarget)}`;
  }, [isDelivery, storeAddress, deliveryAddress, storeName]);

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

      {/* 1. Google Maps Live Location & Route Tracker Card (White Theme) */}
      <div className="relative rounded-2xl sm:rounded-3xl bg-white p-3.5 sm:p-5 text-gray-900 overflow-hidden shadow-xs border border-gray-200/80 space-y-3">
        {/* Top Location Bar + Open in Google Maps Link */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-brand-50 border border-brand-200/80 text-brand-600 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-gray-900 truncate">{storeName}</p>
              <p className="text-[11px] text-gray-500 font-medium truncate">
                {isDelivery
                  ? deliveryAddress || 'Customer Delivery Address'
                  : orderType === 'dine_in'
                  ? `${storeAddress || 'Restaurant Floor'} • Table #${tableNumber || '1'}`
                  : `${storeAddress || 'Front Counter'} • Takeaway Pickup`}
              </p>
            </div>
          </div>

          <a
            href={googleMapsExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-[11px] font-extrabold transition-colors shrink-0"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>{isDelivery ? 'Route in Google Maps' : 'Open in Google Maps'}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Interactive Google Map (when API key is configured) or Google Maps Launcher Card */}
        {googleMapsApiKey ? (
          <div className="w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-gray-200 bg-gray-50">
            <APIProvider apiKey={googleMapsApiKey}>
              <Map
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_git_agentskills_v1']}
                defaultCenter={{ lat: 0, lng: 0 }}
                defaultZoom={2}
                gestureHandling="greedy"
                className="w-full h-full"
              >
                <GoogleOrderMapContent
                  storeName={storeName}
                  storeAddress={storeAddress}
                  deliveryAddress={deliveryAddress}
                  isDelivery={isDelivery}
                />
              </Map>
            </APIProvider>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200/80 bg-gray-50/70 p-4 sm:p-5 text-center space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 shadow-2xs text-brand-600 flex items-center justify-center mx-auto">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-gray-900">
                {isDelivery ? 'Google Maps Delivery Tracking' : 'Google Maps Store Location'}
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5 max-w-md mx-auto">
                {storeAddress || storeName}
                {isDelivery && deliveryAddress ? ` → ${deliveryAddress}` : ''}
              </p>
            </div>
            <p className="text-[10px] text-gray-400 font-medium">
              Add <code className="px-1 py-0.5 rounded bg-white border border-gray-200 text-gray-600">VITE_GOOGLE_MAPS_API_KEY</code> in <code className="px-1 py-0.5 rounded bg-white border border-gray-200 text-gray-600">frontend/.env</code> to render the embedded interactive Google Map.
            </p>
          </div>
        )}

        {/* Clean White Footer Bar */}
        <div className="relative z-10 pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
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

      {/* 3. Customer Order Picked / Completed Action Button (shown only once order is Plating & Ready or Completed) */}
      {order && (localStatus === 'ready' || localStatus === 'completed') && (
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

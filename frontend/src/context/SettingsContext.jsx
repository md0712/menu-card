import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    shopName: 'Gourmet Feast',
    restaurantName: 'Gourmet Feast',
    logo: '',
    tagline: 'Digital QR & WhatsApp Ordering',
    heroBannerImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80',
    whatsappNumber: '919498501925',
    currencySymbol: '₹',
    taxRate: 5,
    serviceCharge: 20,
    tableCount: 20,
    address: '124 Park Avenue, Food Street, City Center',
    openingHours: '11:00 AM - 11:30 PM',
    upiId: 'gourmetfeast@upi',
    googleMapsApiKey: '',
    isTakingOrders: true,
    enableTakeaway: true,
    enableDineIn: true,
    enableDelivery: true,
    otpAuthEnabled: true,
    requireLoginOnStart: true,
    showCustomerName: true,
    requireCustomerName: false,
    requireCustomerPhone: true,
    requireDeliveryAddress: true
  });
  const [loading, setLoading] = useState(true);

  // Load settings on boot and sync when window regains focus or localStorage updates
  useEffect(() => {
    refreshSettings();

    const handleFocus = () => refreshSettings();
    const handleStorage = (e) => {
      if (e.key === 'digital_menu_settings') {
        refreshSettings();
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Sync document title and favicon/metadata whenever shopName changes
  useEffect(() => {
    const brand = settings.shopName || settings.restaurantName || 'Gourmet Feast';
    document.title = `${brand} - Digital QR & WhatsApp Ordering`;

    const faviconLink = document.querySelector("link[rel*='icon']");
    if (faviconLink) {
      if (settings.logo && !/wowffle/i.test(settings.logo) && settings.logo !== '/the-wowffles-logo.jpg') {
        faviconLink.href = settings.logo;
      } else {
        faviconLink.href = '/favicon.svg';
      }
    }
  }, [settings.shopName, settings.restaurantName, settings.logo]);

  const refreshSettings = async () => {
    try {
      const data = await api.getSettings();
      if (data && typeof data === 'object') {
        const isOldWaffle = /wowffle/i.test(data.shopName || '') || /wowffle/i.test(data.logo || '') || data.logo === '/the-wowffles-logo.jpg';
        const canonicalName = isOldWaffle ? 'Gourmet Feast' : (data.shopName || data.restaurantName || 'Gourmet Feast');
        const activeLogo = isOldWaffle ? '' : (data.logo || '');
        const activeTagline = isOldWaffle ? 'Digital QR & WhatsApp Ordering' : (data.tagline || 'Digital QR & WhatsApp Ordering');
        setSettings((prev) => ({
          ...prev,
          ...data,
          shopName: canonicalName,
          restaurantName: canonicalName,
          logo: activeLogo,
          tagline: activeTagline
        }));
      }
    } catch (err) {
      console.warn('Failed to fetch settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newFields) => {
    try {
      const canonicalName = newFields.shopName || newFields.restaurantName || settings.shopName || 'Gourmet Feast';
      const merged = {
        ...settings,
        ...newFields,
        shopName: canonicalName,
        restaurantName: canonicalName
      };
      setSettings(merged);
      const saved = await api.updateSettings(merged);
      return saved;
    } catch (err) {
      console.error('Error updating settings:', err);
      throw err;
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loading,
        updateSettings,
        refreshSettings
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    return {
      settings: {
        shopName: 'Gourmet Feast',
        restaurantName: 'Gourmet Feast',
        logo: '',
        tagline: 'Digital QR & WhatsApp Ordering',
        currencySymbol: '₹',
        whatsappNumber: '919498501925'
      },
      updateSettings: async () => {},
      refreshSettings: async () => {}
    };
  }
  return ctx;
};

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSettings } from './SettingsContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { settings } = useSettings();
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('digital_menu_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [tableNumber, setTableNumber] = useState(() => {
    // Check URL search params for ?table=3
    const urlParams = new URLSearchParams(window.location.search);
    const tableFromUrl = urlParams.get('table');
    if (tableFromUrl) return tableFromUrl;

    const saved = localStorage.getItem('digital_menu_table');
    return saved || '1';
  });

  // Takeaway must be selected as the default order type
  const [orderType, setOrderType] = useState('takeaway');
  const [customerAddress, setCustomerAddress] = useState(() => {
    return localStorage.getItem('digital_menu_address') || '';
  });
  const [specialInstructions, setSpecialInstructions] = useState('');

  const enableTakeaway = settings?.enableTakeaway !== false;
  const enableDineIn = settings?.enableDineIn !== false;
  const enableDelivery = settings?.enableDelivery !== false;

  // Keep active orderType synchronized with admin-enabled order types
  useEffect(() => {
    const isCurrentValid =
      (orderType === 'takeaway' && enableTakeaway) ||
      (orderType === 'dine_in' && enableDineIn) ||
      (orderType === 'delivery' && enableDelivery);

    if (!isCurrentValid) {
      if (enableTakeaway) setOrderType('takeaway');
      else if (enableDineIn) setOrderType('dine_in');
      else if (enableDelivery) setOrderType('delivery');
    }
  }, [orderType, enableTakeaway, enableDineIn, enableDelivery]);

  useEffect(() => {
    localStorage.setItem('digital_menu_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (tableNumber) {
      localStorage.setItem('digital_menu_table', tableNumber);
    }
  }, [tableNumber]);

  useEffect(() => {
    localStorage.setItem('digital_menu_address', customerAddress);
  }, [customerAddress]);

  const addToCart = (item, quantity = 1, specialNotes = '') => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + quantity, specialNotes: specialNotes || i.specialNotes } : i
        );
      }
      return [...prev, { ...item, quantity, specialNotes }];
    });
  };

  const updateQuantity = (itemId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart((prev) => prev.map((item) => (item.id === itemId ? { ...item, quantity: newQty } : item)));
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
    setSpecialInstructions('');
  };

  const getItemQuantity = (itemId) => {
    const found = cart.find((i) => i.id === itemId);
    return found ? found.quantity : 0;
  };

  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getItemQuantity,
        totalItemsCount,
        subTotal,
        tableNumber,
        setTableNumber,
        orderType,
        setOrderType,
        customerAddress,
        setCustomerAddress,
        specialInstructions,
        setSpecialInstructions,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

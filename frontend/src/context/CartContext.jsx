import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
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

  const [orderType, setOrderType] = useState('dine_in'); // dine_in or takeaway
  const [specialInstructions, setSpecialInstructions] = useState('');

  useEffect(() => {
    localStorage.setItem('digital_menu_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (tableNumber) {
      localStorage.setItem('digital_menu_table', tableNumber);
    }
  }, [tableNumber]);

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
        specialInstructions,
        setSpecialInstructions,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

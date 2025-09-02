// src/context/CartContext.jsx
'use client';

import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

  useEffect(() => {
    const storedCart = localStorage.getItem('cartItems');
    if (storedCart) setCartItems(JSON.parse(storedCart));
    // hydrate from server cart as well
    (async () => {
      try {
        console.log('[Cart] Hydrate from API', `${API_BASE}/cart`);
        const res = await fetch(`${API_BASE}/cart`, { cache: 'no-store', credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items) && data.items.length > 0) {
            setCartItems(data.items);
          }
        }
      } catch (e) {
        console.error('[Cart] Hydration failed:', e);
      }
    })();
  }, []);

  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    // push to server cart
    (async () => {
      try {
        console.log('[Cart] Sync to API', `${API_BASE}/cart`, cartItems);
        const res = await fetch(`${API_BASE}/cart`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: cartItems }),
          credentials: 'include',
        });
        if (!res.ok) {
          const text = await res.text();
          console.error('[Cart] Sync failed:', res.status, text);
        }
      } catch (e) {
        console.error('[Cart] Sync error:', e);
      }
    })();
  }, [cartItems]);

  const addToCart = (product, selectedColor, selectedSize) => {
    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex(
        (item) =>
          item.productId === product.id &&
          item.color === selectedColor &&
          item.size === selectedSize,
      );

      if (existingItemIndex >= 0) {
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex].quantity += 1;
        return updatedItems;
      }

      return [
        ...prevItems,
        {
          id: `${product.id}-${selectedColor}-${selectedSize}`,
          productId: product.id,
          name: product.name,
          price: product.price,
          color: selectedColor,
          size: selectedSize,
          quantity: 1,
          imageUrl: product.imageUrl,
        },
      ];
    });
  };

  const removeFromCart = (itemId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const clearCart = () => setCartItems([]);

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

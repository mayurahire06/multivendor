import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], totalAmount: 0, totalItems: 0 });
  const [loadingCart, setLoadingCart] = useState(true);
  const { user } = useAuth(); // Depend on the auth user to refetch or clear cart

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCart({ items: [], totalAmount: 0, totalItems: 0 });
      setLoadingCart(false);
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      setLoadingCart(true);
      const data = await cartService.getCart();
      setCart(data || { items: [], totalAmount: 0, totalItems: 0 });
    } catch (err) {
      console.error('Error fetching cart:', err);
      setCart({ items: [], totalAmount: 0, totalItems: 0 });
    } finally {
      setLoadingCart(false);
    }
  };

  const addToCart = async (productId, quantity) => {
    if (!user) {
      throw new Error("You must be logged in to add to cart.");
    }
    try {
      const data = await cartService.addToCart(productId, quantity);
      setCart(data);
      return data;
    } catch (err) {
      console.error('Error adding to cart:', err);
      throw err;
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      const data = await cartService.updateQuantity(cartItemId, quantity);
      setCart(data);
      return data;
    } catch (err) {
      console.error('Error updating cart quantity:', err);
      throw err;
    }
  };

  const removeItem = async (cartItemId) => {
    try {
      const data = await cartService.removeItem(cartItemId);
      setCart(data);
      return data;
    } catch (err) {
      console.error('Error removing from cart:', err);
      throw err;
    }
  };

  return (
    <CartContext.Provider value={{ cart, loadingCart, fetchCart, addToCart, updateQuantity, removeItem }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  total_items: 0,
  subtotal: '0.00',
  delivery_fee: '0.00',
  total_amount: '0.00',
};

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest('/cart/');
      setCart(data);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (itemType, itemId, quantity = 1, label = 'Item') => {
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your cart.');
      return { requiresAuth: true };
    }
    try {
      const res = await apiRequest('/cart/add/', {
        method: 'POST',
        body: { item_type: itemType, item_id: itemId, quantity },
      });
      setCart(res.cart);
      toast.success(`${label} added to cart`);
      return { ok: true };
    } catch (err) {
      toast.error(err.message);
      return { ok: false, error: err.message };
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      const updated = await apiRequest(`/cart/items/${cartItemId}/`, {
        method: 'PATCH',
        body: { quantity },
      });
      setCart(updated);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removeItem = async (cartItemId) => {
    try {
      const updated = await apiRequest(`/cart/items/${cartItemId}/`, {
        method: 'DELETE',
      });
      setCart(updated);
      toast.info('Item removed from cart');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const clearCart = async () => {
    try {
      const updated = await apiRequest('/cart/clear/', { method: 'DELETE' });
      setCart(updated);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const getItemQuantity = (itemType, itemId) => {
    const match = cart.items.find((i) =>
      itemType === 'product'
        ? i.item_type === 'product' && i.product === itemId
        : i.item_type === 'menu_item' && i.menu_item === itemId
    );
    return match ? match : null;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount: cart.total_items || 0,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        getItemQuantity,
        resetLocalCart: () => setCart(EMPTY_CART),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

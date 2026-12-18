"use client";
import { useState, useEffect } from 'react';

import {track} from '../lib/analytics';
import {canAdd} from '../lib/basket';
import { CartContext } from './cartStore';

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const load = () => {
      try {
        const items = JSON.parse(localStorage.getItem('stellara_cart') || '[]');
        if (Array.isArray(items)) setCart(items.filter(x => x?.product?.id && Number.isInteger(x.quantity) && x.quantity > 0));
      } catch { /* Ignore malformed local carts. */ }
      setIsLoaded(true);
    };
    const frame = requestAnimationFrame(load);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Persist cart to localStorage on change
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('stellara_cart', JSON.stringify(cart));
    } catch (e) {
      console.warn('Failed to save cart to localStorage', e);
    }
  }, [cart, isLoaded]);

  const [removed,setRemoved] = useState(null);
  const addToCart = (product, size = null, quantity = 1) => {
    if (!canAdd(cart,product,size,quantity)) {
      alert('The selected quantity is unavailable.');
      return false;
    }
    setCart(prev => {
      const index=prev.findIndex(x=>x.product.id===product.id && x.size===size);
      if(index<0) return [...prev,{product,size,quantity}];
      return prev.map((item,i)=>i===index?{...item,quantity:item.quantity+quantity}:item);
    });
    track('add_to_cart',[{product,quantity}]);
    setIsCartOpen(true);
    return true;
  };

  const removeFromCart = index => {
    track('remove_from_cart',[cart[index]]);
    setRemoved(cart[index]);
    setCart(prev=>prev.filter((_,i)=>i!==index));
  };
  const undoRemoval = () => {
    if(removed && addToCart(removed.product,removed.size,removed.quantity)) setRemoved(null);
  };
  const updateQuantity = (index,qty) => {
    if(qty<1) return removeFromCart(index);
    const item=cart[index];
    if(!item) return;
    if(!canAdd(cart.filter((_,i)=>i!==index),item.product,item.size,qty)){
      alert('The selected quantity is unavailable.');
      return;
    }
    setCart(prev=>prev.map((x,i)=>i===index?{...x,quantity:qty}:x));
  };
  const clearCart = () => {
    setRemoved(null);
    setCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartTotal = cart.reduce((sum, item) => {
    const effectivePrice = item.product.discount_price !== null && item.product.discount_price !== undefined ? item.product.discount_price : item.product.price;
    const price = parseFloat(effectivePrice) || 0;
    return sum + price * item.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart, removed, undoRemoval,
      updateQuantity,
      clearCart,
      cartCount,
      cartTotal,
      isCartOpen,
      setIsCartOpen
    }}>
      {children}
    </CartContext.Provider>
  );
};

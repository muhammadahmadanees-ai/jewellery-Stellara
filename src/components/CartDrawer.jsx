"use client";
import { useRef, useCallback } from 'react';
import { useDialog } from './useDialog';
import StoreImage from './StoreImage';

import {track} from '../lib/analytics';
import {deliveryPKR} from '../lib/shipping';
import { useCart } from './cartStore';
import { useRouter } from 'next/navigation';
import { parseProductImages } from './imageHelper';
import './CartDrawer.css';

const CartDrawer = () => {
  const { cart, removed, undoRemoval, removeFromCart, updateQuantity, cartCount, cartTotal, isCartOpen, setIsCartOpen } = useCart();
  const router = useRouter();
  const panel = useRef(null);
  const close = useCallback(()=>setIsCartOpen(false),[setIsCartOpen]);
  useDialog(panel,isCartOpen,close);

  const handleCheckout = () => {
    setIsCartOpen(false);
    track('begin_checkout',cart);
    router.push('/checkout');
  };

  const formatPrice = (price) => {
    const num = parseFloat(price) || 0;
    return `Rs. ${num.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={`cart-drawer-overlay ${isCartOpen ? 'open' : ''}`} 
        onClick={() => setIsCartOpen(false)} 
      />

      {/* Drawer */}
      <div ref={panel} inert={!isCartOpen} role="dialog" aria-modal="true" aria-label="Shopping cart" className={`cart-drawer ${isCartOpen ? 'open' : ''}`}>
        <div className="cart-drawer-header">
          <h3 id="cart-heading">Your Cart ({cartCount})</h3>
          <button aria-label="Close cart" className="cart-close-btn" onClick={() => setIsCartOpen(false)}>&times;</button>
        </div>

        {removed && <div role="status" style={{padding:12}}>{removed.product.name} removed. <button className="save-piece" onClick={undoRemoval}>Undo</button></div>}
        {cart.length === 0 ? (
          <div className="cart-empty">
            <i className="fas fa-shopping-bag"></i>
            <h4>Your cart is empty</h4>
            <p>Explore our collections and find something you love.</p>
            <button className="cart-empty-btn" onClick={() => setIsCartOpen(false)}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="cart-drawer-items">
              {cart.map((item, index) => {
                const parsedImg = parseProductImages(item.product.img);
                const selectedColor = item.size && item.size.startsWith('Color:')
                  ? item.size.split('|')[0].replace('Color:', '').trim()
                  : null;
                const itemImg = (selectedColor && parsedImg.colors && parsedImg.colors[selectedColor]) || parsedImg.defaultImg;

                return (
                  <div className="cart-item" key={`${item.product.id}-${item.size || 'no-size'}-${index}`}>
                    {itemImg ? (
                      <StoreImage slot={240} src={itemImg} alt={item.product.name} className="cart-item-img" />
                    ) : (
                      <div className="cart-item-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: '0.7rem' }}>
                        No Image
                      </div>
                    )}
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.product.name}</div>
                    {item.size && <div className="cart-item-size">{item.size.startsWith('Color:') ? item.size : `Size: ${item.size}`}</div>}
                    <div className="cart-item-price">
                      {item.product.discount_price ? (
                        <>
                          <span style={{ textDecoration: 'line-through', color: '#999', marginRight: '6px', fontSize: '0.85em' }}>
                            {formatPrice(item.product.price)}
                          </span>
                          <span style={{ color: '#8B1A1A', fontWeight: 'bold' }}>
                            {formatPrice(item.product.discount_price)}
                          </span>
                        </>
                      ) : (
                        formatPrice(item.product.price)
                      )}
                    </div>
                    <div className="cart-item-qty">
                      <button aria-label="Reduce quantity" onClick={() => updateQuantity(index, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button aria-label="Increase quantity" onClick={() => updateQuantity(index, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <button className="cart-item-remove" onClick={() => removeFromCart(index)} title="Remove">
                    <i className="fas fa-trash-alt"></i>
                  </button>
                  </div>
                );
              })}
            </div>

            <div className="cart-drawer-footer">
              <div className="cart-total-row">
                <span className="cart-total-label">Subtotal</span>
                <span className="cart-total-amount">{formatPrice(cartTotal)}</span>
              </div>
              <p aria-live="polite">Delivery {formatPrice(deliveryPKR)} · Total {formatPrice(cartTotal+deliveryPKR)}</p>
              <button className="cart-checkout-btn" onClick={handleCheckout}>
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default CartDrawer;

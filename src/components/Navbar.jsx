"use client";

import {useState,useCallback} from 'react';
import {useRouter} from 'next/navigation';
import dynamic from 'next/dynamic';
import {slugify} from '../lib/slug';
const Browse = dynamic(()=>import('./MenuDrawer'),{ssr:false});
import StoreImage from './StoreImage';
import Link from 'next/link';
import { useCart } from './cartStore';

const Navbar = ({ onToggleDrawer, onGoHome, onGoCollections }) => {
  const [open,setOpen]=useState(false);
  const close=useCallback(()=>setOpen(false),[]);
  const router=useRouter();
  const { cartCount, setIsCartOpen } = useCart();

  const handleHomeClick = (e) => {
    if (onGoHome) {
      e.preventDefault();
      onGoHome();
    }
  };

  const handleCollectionsClick = (e) => {
    if (onGoCollections) {
      e.preventDefault();
      onGoCollections();
    }
  };

  return (
    <>
    <header id="navbar">
      <div className="container nav-container mobile-nav-layout">
        <div className="nav-logo-group">
          {onToggleDrawer && (
            <button
              id="nav-menu-toggle-btn"
              className="menu-toggle-btn nav-mobile-left"
              onClick={onToggleDrawer}
              aria-label="Toggle Menu"
              style={{
                display: 'flex',
                background: 'none',
                border: 'none',
                fontSize: '1.5rem',
                cursor: 'pointer',
                marginRight: '15px',
                color: 'var(--text-color)',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px',
                transition: 'color 0.2s',
              }}
            >
              <i className="fas fa-bars"></i>
            </button>
          )}
          <Link
            href="/"
            onClick={handleHomeClick}
            className="logo nav-mobile-center"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}
          >
            <StoreImage loading="eager" slot={240} width={240} height={240}
              src="/brand-240.webp"
              alt="Stellara Jewellery Logo"
              className="logo-img"
              style={{ height: '40px', width: 'auto', borderRadius: '4px' }}
            />
            <span
              className="logo-text"
              style={{ fontFamily: 'var(--font-serif)', fontWeight: 'bold', fontSize: '1.4rem', letterSpacing: '2px' }}
            >
              <span style={{ color: 'var(--brand-gold)' }}>STELLARA</span>
            </span>
          </Link>
        </div>

        <nav aria-label="Main navigation">
          <ul className="nav-links pc-only-flex">
            <li>
              <Link href="/" id="nav-home-btn" onClick={handleHomeClick}>
                Home
              </Link>
            </li>
            <li>
              <Link href="/collections" id="nav-collections-btn" onClick={handleCollectionsClick}>
                Collections
              </Link>
            </li>
            <li>
              <Link href="/about">About</Link>
            </li>
            <li>
              <Link href="/faq">FAQ</Link>
            </li>
            <li>
              <Link href="/contact">Contact</Link>
            </li>
          </ul>
        </nav>

        <div className="nav-actions nav-mobile-right">
          <button className="search-trigger" aria-label="Search jewellery" onClick={()=>setOpen(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          </button>
          <button
            className="cart-icon-btn"
            onClick={() => setIsCartOpen(true)}
            aria-label="Cart"
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.35rem',
              cursor: 'pointer',
              color: 'var(--text-color)',
              position: 'relative',
              padding: '4px 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.2s',
            }}
          >
            <i className="fas fa-shopping-bag"></i>
            {cartCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '0px',
                  background: '#8B1A1A',
                  color: '#fff',
                  fontSize: '0.6rem',
                  fontWeight: '700',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: '1',
                  boxShadow: '0 1px 4px rgba(139,26,26,0.4)',
                }}
              >
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
    {open && <Browse isOpen onClose={close}
      onSelectCollection={c=>router.push('/collections/'+slugify(c.name))}
      onOpenProduct={p=>router.push('/products/'+slugify(p.name))}/>}
    </>
  );
};

export default Navbar;

"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from './Navbar';
import Hero from './Hero';
import GardenBox from './GardenBox';
import RecentlyViewed from './RecentlyViewed';
import {gardenTarget} from '../lib/gardenRoutes.mjs';
import {useCart} from './cartStore';
import Contact from './Contact';
import FAQ from './FAQ';
import Footer from './Footer';

// Drawer & Modals
import MenuDrawer from './MenuDrawer';
import OrderModal from './OrderModal';
import SampleFormModal from './SampleFormModal';
import Lightbox from './Lightbox';
import ScrollToTop from './ScrollToTop';
import WhatsAppButton from './WhatsAppButton';
import CartDrawer from './CartDrawer';
import { recordRecentlyViewed } from '../lib/recentlyViewed';

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export default function HomePageClient({ initialCollections = [], products, bestSellers, children }) {
  const router = useRouter();
  const {setIsCartOpen}=useCart();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Modal states
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isSampleFormOpen, setIsSampleFormOpen] = useState(false);
  const [sampleProduct, setSampleProduct] = useState(null);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [lightboxImages, setLightboxImages] = useState([]);

  // ── On mount: client-side safety net redirect for legacy query parameters ──
  useEffect(() => {


    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const collectionSlug = params.get('collection');
      const productId = params.get('product');

      if (productId) {
        router.replace(`/products/${productId}`);
        return;
      }
      if (collectionSlug) {
        router.replace(`/collections/${collectionSlug}`);
        return;
      }
    }

    const navigate = () => {
      const hash=window.location.hash;
      const target=gardenTarget(hash);
      if(target){
        if(target.startsWith('/#')) window.location.replace(target.slice(1));
        else router.replace(target);
        return;
      }
      if(hash==='#bag' || hash==='#search'){
        if(hash==='#bag')setIsCartOpen(true);
        else setIsDrawerOpen(true);
        history.replaceState(null,'',window.location.pathname+window.location.search);
        return;
      }
      const id=hash==='#collection'?'collections':hash.slice(1);
      if(id) document.getElementById(id)?.scrollIntoView({block:'start'});
    };
    navigate();
    window.addEventListener('hashchange',navigate);
    return ()=>window.removeEventListener('hashchange',navigate);
  }, [router,setIsCartOpen]);

  // Navigate to canonical product route
  const handleOpenProduct = (prod) => {
    if (!prod) return;
    recordRecentlyViewed(prod);
    const slug = prod.slug || slugify(prod.name) || prod.id;
    router.push(`/products/${slug}`);
  };

  // Navigate to canonical collection route
  const handleSelectCollection = (col) => {
    if (!col) return;
    const slug = col.slug || slugify(col.name) || col.id;
    router.push(`/collections/${slug}`);
  };

  return (
    <div className="home-page">
      <Navbar
        onOrderSamples={() => setIsOrderModalOpen(true)}
        onToggleDrawer={() => setIsDrawerOpen(true)}
        onGoHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <MenuDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSelectCollection={handleSelectCollection}
        onOpenProduct={handleOpenProduct}
      />

      <main id="main-content" tabIndex={-1}>
        <Hero products={products} collections={initialCollections}/>
        <GardenBox products={products} bestSellers={products.filter(p=>bestSellers.some(b=>b.id===p.id))}/>
        <div className="rg-wrap"><RecentlyViewed onOpenProduct={handleOpenProduct}/></div>
        <div id="guides">{children}</div>
        <FAQ />
        <Contact />
      </main>
      <Footer />

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Modals */}
      {isOrderModalOpen && (
        <OrderModal
          onClose={() => setIsOrderModalOpen(false)}
          onOpenSampleForm={() => {
            setIsOrderModalOpen(false);
            setSampleProduct(null);
            setIsSampleFormOpen(true);
          }}
        />
      )}

      {isSampleFormOpen && (
        <SampleFormModal
          onClose={() => setIsSampleFormOpen(false)}
          initialProduct={sampleProduct}
        />
      )}

      {lightboxImg && (
        <Lightbox
          img={lightboxImg}
          images={lightboxImages}
          onClose={() => {
            setLightboxImg(null);
            setLightboxImages([]);
          }}
        />
      )}
      <ScrollToTop />
      <WhatsAppButton />
    </div>
  );
}

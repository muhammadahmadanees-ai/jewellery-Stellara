"use client";
import StoreImage from './StoreImage';
import Link from 'next/link';

const Hero = () => {
  return (
    <section className="hero" style={{ minHeight: '100vh', overflow: 'hidden', paddingTop: '90px', paddingBottom: '30px' }}>
      <div className="hero-overlay"></div>
      <div className="container hero-split-container" style={{ minHeight: 'calc(100vh - 150px)', alignItems: 'stretch' }}>
        <div className="hero-content" style={{ paddingRight: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <span className="atelier-label">STELLARA &nbsp; / &nbsp; CHINA GOLD</span>
          <h1 className="fade-in-up hero-title" style={{
            fontFamily: "var(--font-serif)",
            letterSpacing: '1px',
            fontSize: '2.5rem',
            lineHeight: '1.2',
            fontWeight: '800',
            textTransform: 'uppercase',
            marginBottom: '0.8rem',
            background: 'none',
            WebkitTextFillColor: 'initial',
            backgroundClip: 'unset'
          }}>
            <span style={{ color: 'var(--brand-gold)' }}>Artificial Jewellery</span>
            <br />
            <span style={{ color: '#1a1a1c' }}>in Pakistan</span>
          </h1>
          <div className="hero-text-body fade-in-up delay-1" style={{ fontSize: '0.9rem', lineHeight: '1.55', color: '#444', fontFamily: "var(--font-primary)", marginBottom: '1.2rem', textAlign: 'left' }}>
            <p><strong>Stellar Jewellery, Starry Nights.</strong></p>
            <p style={{ marginBlock: 16 }}>Shop artificial jewellery online in Pakistan, from everyday zircon studs to matching pendant and earring sets for weddings. Explore our China Gold jewellery designs and compare prices in Pakistani rupees.</p>
            <Link href="/guides/china-gold-jewellery">Read the China Gold jewellery buying guide</Link>
          </div>
          <div className="hero-ctas fade-in-up delay-2" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <a href="#collections" className="btn btn-primary" style={{ padding: '0.7rem 1.8rem', fontSize: '0.85rem', fontWeight: '600' }}>Shop collections</a>
            <Link className="edit-link" href="/collections/zircon-earrings">Explore earrings ↗</Link>
          </div>
        </div>
        <div className="hero-video-wrapper" style={{ height: 'auto', alignSelf: 'stretch', display: 'flex' }}>
          <StoreImage slot={1280} fetchPriority="high" loading="eager" width={1024} height={1024} src="/hero.png" alt="STELLARA artificial jewellery collection" style={ { width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' } } />
        </div>
      </div>
    </section>
  );
};

export default Hero;

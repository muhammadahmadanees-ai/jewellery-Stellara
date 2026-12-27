import { connection } from 'next/server';
import StoreImage from '../../src/components/StoreImage';
import { metadataFor } from '../../src/lib/seo';
import Link from 'next/link';
import { getCollections, getProducts, getWebPageSchema, getBreadcrumbSchema, SITE_URL } from '../../src/lib/data';
import {availability,effectivePrice,affordableProducts,affordablePath} from "../../src/lib/merchandising";
import Navbar from '../../src/components/Navbar';
import Footer from '../../src/components/Footer';
import CartDrawer from '../../src/components/CartDrawer';
import ScrollToTop from '../../src/components/ScrollToTop';
import WhatsAppButton from '../../src/components/WhatsAppButton';


export const metadata = metadataFor('/collections');

export default async function CollectionsPage() {
  await connection();
  const [collections,products] = await Promise.all([getCollections(),getProducts(null,true)]);
  const selection=collections.flatMap(c=>products.filter(p=>p.collectionId===c.id && availability(p)==='in_stock' && effectivePrice(p)>0).slice(0,3));
  const budget=affordableProducts(products).length>=4;

  const breadcrumbs = [
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Collections', url: `${SITE_URL}/collections` },
  ];

  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      getWebPageSchema({
        breadcrumbs,
        title: metadata.title,
        description: metadata.description,
        url: `${SITE_URL}/collections`,
        type: 'CollectionPage',
      }),
      getBreadcrumbSchema(breadcrumbs),
    ],
  };

  return (
    <div className="home-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd).replaceAll('<', '\\u003c') }}
      />
      <Navbar />

      <main id="main-content" tabIndex={-1} style={{ minHeight: '80vh', paddingTop: '100px', paddingBottom: '80px' }}>
        <div className="container">
          {/* Visual Breadcrumb Trail */}
          <nav aria-label="Breadcrumb" style={{ marginBottom: '2rem' }}>
            <ol style={{ display: 'flex', gap: '8px', listStyle: 'none', padding: 0, margin: 0, fontSize: '0.9rem', color: '#666' }}>
              <li>
                <Link href="/" style={{ color: '#76552e', textDecoration: 'none' }}>
                  <i className="fas fa-home" style={{ marginRight: '4px' }}></i> Home
                </Link>
              </li>
              <li>/</li>
              <li style={{ color: '#1a1a1c', fontWeight: '600' }}>Collections</li>
            </ol>
          </nav>

          <div className="section-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem', color: '#1a1a1c' }}>
              Zircon Jewellery in Pakistan
            </h1>
            <p style={{ maxWidth: '650px', margin: '0 auto', color: '#666', fontSize: '1.05rem', lineHeight: '1.6' }}>
              Explore STELLARA’s zircon jewellery collections in Pakistan. Compare earrings, pendants with chains and matching jewellery sets by design, colour, box contents and price.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px,100%), 1fr))',
              gap: '2rem',
            }}
          >
            {collections.map((col) => (
              <Link
                className="rg-collection" key={col.id}
                href={`/collections/${col.slug}`}
                style={{
                  textDecoration: 'none',
                  color: 'inherit',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  background: '#fff',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                  border: '1px solid #f0ebe3',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '280px',
                    position: 'relative',
                    overflow: 'hidden',
                    backgroundColor: '#faf8f5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {col.img ? (
                    <StoreImage
                      src={col.img}
                      alt={col.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        padding: '1.5rem',
                        transition: 'transform 0.4s ease',
                      }}
                    />
                  ) : (
                    <i className="fas fa-layer-group fa-4x" style={{ color: '#ccc' }}></i>
                  )}
                </div>
                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      letterSpacing: '2px',
                      textTransform: 'uppercase',
                      color: '#76552e',
                      fontWeight: '600',
                      marginBottom: '0.5rem',
                    }}
                  >
                    Collection
                  </span>
                  <h2
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.4rem',
                      fontWeight: '700',
                      marginBottom: '0.6rem',
                      color: '#1a1a1c',
                    }}
                  >
                    {col.name}
                  </h2>
                  <p
                    style={{
                      fontSize: '0.9rem',
                      color: '#666',
                      lineHeight: '1.5',
                      marginBottom: '1.2rem',
                      flexGrow: 1,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {col.desc}
                  </p>
                  <span
                    style={{
                      fontWeight: '600',
                      color: '#8B1A1A',
                      fontSize: '0.9rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    Explore Products &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <section aria-labelledby="available-designs" style={{marginTop:'3rem'}}>
            <h2 id="available-designs">Available designs</h2>
            {selection.length ? <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(180px,100%),1fr))',gap:'1rem',marginTop:'1rem'}}>
              {selection.map(p=><Link key={p.id} href={'/products/'+p.slug} style={{textDecoration:'none',color:'inherit',border:'1px solid #eee',borderRadius:12,padding:12}}>
                {p.defaultImg && <StoreImage src={p.defaultImg} alt={p.name} slot={400} style={{width:'100%',aspectRatio:'1',objectFit:'contain'}}/>}
                <h3 style={{fontSize:'1rem',marginTop:8}}>{p.name}</h3>
                <p>Rs. {effectivePrice(p).toLocaleString('en-PK')}</p>
                <p style={{fontSize:'.85rem'}}>{p.specs?.included ? 'Includes '+p.specs.included : p.collectionName}{p.specs?.stone ? ' · '+p.specs.stone : ''}</p>
              </Link>)}
            </div>:<p>Current stock is unavailable. Browse the collections or contact STELLARA for availability.</p>}
            {budget && <p style={{marginTop:'1rem'}}><Link href={affordablePath}>Artificial jewellery under Rs. 2,000</Link></p>}
          </section>
          <div style={{marginTop:'2rem',overflowX:'auto'}}>
            <table style={{width:'100%',textAlign:'left',borderCollapse:'collapse'}}><caption>How to choose a design</caption>
              <thead><tr><th scope="col">Type</th><th scope="col">Check before ordering</th></tr></thead>
              <tbody><tr><td>Earrings</td><td>Pair and fastening details</td></tr><tr><td>Pendant</td><td>Chain, pendant and necklace length</td></tr><tr><td>Matching set</td><td>Exact included pieces; ring inclusion varies</td></tr></tbody>
            </table>
          </div>
          <section aria-labelledby="zircon-buying-heading" style={{ maxWidth: '800px', margin: '3rem auto 0', lineHeight: 1.7, color: '#444' }}>
            <h2 id="zircon-buying-heading" style={{ fontFamily: 'var(--font-serif)', color: '#1a1a1c', marginBottom: '1rem' }}>Choosing zircon jewellery online</h2>
            <p>For everyday outfits, compare the size and fastening of <Link href="/collections/zircon-earrings">zircon earrings</Link>. For a wedding or dinner, try a <Link href="/collections/zircon-pendants">pendant with a chain</Link> or a <Link href="/collections/zircon-pendant-set">matching zircon pendant set</Link>. Check the individual listing to see which pieces are included; not every set includes a ring.</p>
            <p style={{ marginTop: '0.8rem' }}>The stone description and the metal finish are separate details. Our <Link href="/guides/china-gold-jewellery">China Gold jewellery guide</Link> explains what to ask about materials, while our <Link href="/guides/pendant-set">pendant set fitting guide</Link> and <Link href="/guides/earrings">earring styling guide</Link> help you compare designs before you order.</p>
            <p style={{ marginTop: '0.8rem' }}>Order through STELLARA’s <Link href="/">artificial jewellery store in Pakistan</Link>. Current prices and availability are shown on each product page; see <Link href="/shipping-policy">delivery charges and times</Link>.</p>
          </section>
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <ScrollToTop />
      <aside aria-label="Customer support"><WhatsAppButton /></aside>
    </div>
  );
}

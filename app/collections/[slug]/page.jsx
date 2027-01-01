import { availability, stockPriceRange } from '../../../src/lib/merchandising';
import { deliveryPKR } from '../../../src/lib/shipping';
import StoreImage from '../../../src/components/StoreImage';
import { metadataFor } from '../../../src/lib/seo';
import { permanentRedirect } from 'next/navigation';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  getCollections,
  getCollectionBySlug,
  getProducts,
  getWebPageSchema,
  getBreadcrumbSchema,
  SITE_URL,
} from '../../../src/lib/data';
import Navbar from '../../../src/components/Navbar';
import Footer from '../../../src/components/Footer';
import CartDrawer from '../../../src/components/CartDrawer';
import ScrollToTop from '../../../src/components/ScrollToTop';
import WhatsAppButton from '../../../src/components/WhatsAppButton';
import CollectionProductsGrid from '../../../src/components/CollectionProductsGrid';

export const revalidate = 300;

// On-demand ISR avoids a catalogue dependency during deployment.
export function generateStaticParams() {
  return [];
}

function collectionMetadata(collection) {
  return metadataFor('/collections/' + collection.slug, collection.name, collection.img || undefined);

}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);

  if (!collection) notFound();
  return collectionMetadata(collection);
}

export default async function CollectionDetailPage({ params }) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    notFound();
  }
  if (slug !== collection.slug) permanentRedirect('/collections/' + collection.slug);

  const [allCollections, products] = await Promise.all([
    getCollections(),
    getProducts(collection.id),
  ]);

  const priceRange = stockPriceRange(products);
  const isSet = slug === 'zircon-pendant-set';
  const isEarrings = slug === 'zircon-earrings';
  const isPendant = slug === 'zircon-pendants';
  const exampleSlugs = isEarrings
    ? ['the-silver-halo-studs', 'the-amour-heart-huggies', 'the-empress-rhombus-drops']
    : isSet ? ['midnight-eclipse-suite', 'golden-solstice-suite', 'crimson-solaris-suite']
      : isPendant ? ['the-eternal-halo-pendant', 'the-royal-teardrop-pendant', 'the-princess-arch-pendant'] : [];
  const examples = exampleSlugs.map(example => products.find(p => p.slug === example)).filter(Boolean);
  const ringSets = isSet ? products.filter(p => p.specs?.ring === 'Flexible') : [];
  const otherCollections = allCollections.filter((c) => c.id !== collection.id);

  const canonicalUrl = `${SITE_URL}/collections/${collection.slug}`;
  const breadcrumbs = [
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Collections', url: `${SITE_URL}/collections` },
    { name: collection.name, url: canonicalUrl },
  ];

  const metadata = collectionMetadata(collection);
  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemList',
        itemListElement: products.map((p, i) => ({
          '@type': 'ListItem', position: i + 1, name: p.name, url: SITE_URL + '/products/' + p.slug,
        })),
      },
      getWebPageSchema({
        breadcrumbs,
        ...metadata,
        url: canonicalUrl,
        type: 'CollectionPage',
        primaryImage: collection.img || null,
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
          <nav aria-label="Breadcrumb" style={{ marginBottom: '1.5rem' }}>
            <ol style={{ display: 'flex', gap: '8px', listStyle: 'none', padding: 0, margin: 0, fontSize: '0.9rem', color: '#666', flexWrap: 'wrap' }}>
              <li>
                <Link href="/" style={{ color: 'var(--brand-gold)', textDecoration: 'none' }}>
                  <i className="fas fa-home" style={{ marginRight: '4px' }}></i> Home
                </Link>
              </li>
              <li>/</li>
              <li>
                <Link href="/collections" style={{ color: 'var(--brand-gold)', textDecoration: 'none' }}>
                  Collections
                </Link>
              </li>
              <li>/</li>
              <li style={{ color: '#1a1a1c', fontWeight: '600' }}>{collection.name}</li>
            </ol>
          </nav>

          {/* Collection Header Banner */}
          <div
            style={{
              padding: '2.5rem 2rem',
              background: 'linear-gradient(135deg, #faf8f5 0%, #f4ede2 100%)',
              borderRadius: '16px',
              border: '1px solid #ebdccb',
              marginBottom: '2.5rem',
            }}
          >
            <div style={{ maxWidth: '800px' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  letterSpacing: '2.5px',
                  textTransform: 'uppercase',
                  color: '#8B1A1A',
                  fontWeight: '700',
                  display: 'inline-block',
                  marginBottom: '0.5rem',
                }}
              >
                Collection
              </span>
              <h1
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '2.4rem',
                  fontWeight: '700',
                  marginBottom: '1rem',
                  color: '#1a1a1c',
                  lineHeight: '1.2',
                }}
              >
                {isSet ? 'Zircon Pendant Sets' : collection.name} in Pakistan
              </h1>
              <p
                style={{
                  color: '#555',
                  fontSize: '1.05rem',
                  lineHeight: '1.6',
                  margin: 0,
                }}
              >
                {collection.desc || metadata.description}
              </p>
              {priceRange && <p style={{ marginTop: 12 }}>
                <strong>In-stock prices · {priceRange}</strong> · <Link href="/shipping-policy">Delivery across Pakistan for Rs. {deliveryPKR} per order</Link>
              </p>}

              {(isEarrings || isSet || isPendant) && <section style={{ marginTop: 20 }}>
                <h2 style={{ fontSize: '1.65rem', lineHeight: 1.2 }}>{isEarrings ? 'Compare studs, huggies and drops' : isSet ? 'Compare matching pendant and earring sets' : 'China Gold and zircon pendants with chains'}</h2>
                <p>{isEarrings ? 'Choose close-fitting studs for a wide dupatta border, huggies for a small hoop or drops for movement. Each pair is sold together. Compare the photographs and ask us for exact dimensions before ordering.' : isSet ? 'Choose a coordinated pendant and earrings for an embroidered outfit. Compare the included pieces for each design; a flexible ring is only included where explicitly listed.' : 'For a pendant necklace, compare the round halo, teardrop and geometric designs. Every listed pendant includes a chain; the stones are AAA Zircon and the base is metal. China Gold describes the gold look, not solid gold.'}</p>
                {examples.length > 0 && <ul style={{paddingInlineStart:20}}>
                  {examples.map(p => <li key={p.slug}><Link href={'/products/' + p.slug}>{p.name}</Link> — {p.specs?.included || 'See design details'}{stockPriceRange([p]) ? ' · ' + stockPriceRange([p]) : ''}</li>)}
                </ul>}
                <p>{isEarrings ? <Link href="/guides/earrings">How to choose zircon earrings for a dupatta</Link> : isSet ? <Link href="/guides/pendant-set">How to choose a zircon pendant set for your neckline</Link> : <Link href="/guides/china-gold-jewellery">China Gold jewellery buying guide</Link>} · <Link href="/guides/care">How to care for artificial jewellery</Link></p>
              </section>}
              {isPendant && <p>Prefer coordinated earrings? <Link href="/collections/zircon-pendant-set">Shop zircon pendant sets with matching earrings</Link>.</p>}
              {isSet && <section id="sets-with-ring" style={{ marginTop: 20, scrollMarginTop: 160 }}>
                <h2 style={{ fontSize: '1.65rem', lineHeight: 1.2 }}>Which zircon pendant sets include a ring?</h2>
                {ringSets.length ? <>
                  <p>These sets include a flexible ring. <Link href="/contact">Ask about fit</Link> if you need a specific size.</p>
                  <ul style={{ paddingInlineStart: 20 }}>
                    {ringSets.map(p => <li key={p.id} style={{ paddingBlock: 5 }}>
                      <Link href={'/products/' + p.slug}>{p.name}</Link> · {availability(p) === 'out_of_stock' ? 'Sold out' : stockPriceRange([p]) || 'Check availability'}
                    </li>)}
                  </ul>
                </> : <p>There are currently no listed sets with a confirmed flexible ring.</p>}
              </section>}
              <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#665355', fontWeight: '500' }}>
                Showing {products.length} design{products.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <CollectionProductsGrid products={products} />

          {/* Explore Other Collections */}
          {otherCollections.length > 0 && (
            <div
              style={{
                borderTop: '1px solid #e8e0d5',
                marginTop: '5rem',
                paddingTop: '3rem',
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <p
                  style={{
                    color: '#8B1A1A',
                    fontSize: '0.8rem',
                    letterSpacing: '3px',
                    textTransform: 'uppercase',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                  }}
                >
                  Discover More
                </p>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.8rem',
                    fontWeight: '700',
                    margin: 0,
                    color: 'var(--text-color)',
                  }}
                >
                  Explore Other Collections
                </h3>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                  gap: '1.5rem',
                }}
              >
                {otherCollections.map((col) => (
                  <Link
                    key={col.id}
                    href={`/collections/${col.slug}`}
                    style={{
                      textDecoration: 'none',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      background: '#fff',
                      boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                      border: '1px solid #f0ebe3',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.25s ease',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: '180px',
                        background: '#f9f6f2',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      {col.img ? (
                        <StoreImage slot={400}
                          src={col.img}
                          alt={col.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            padding: '1rem',
                          }}
                        />
                      ) : (
                        <i className="fas fa-gem" style={{ fontSize: '2rem', color: '#ccc' }}></i>
                      )}
                    </div>
                    <div style={{ padding: '1rem' }}>
                      <p
                        style={{
                          margin: 0,
                          fontWeight: '600',
                          fontSize: '0.95rem',
                          color: 'var(--text-color)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {col.name}
                      </p>
                      <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#8B1A1A', fontWeight: '600' }}>
                        View Collection &rarr;
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
        <p style={{textAlign:'center', marginTop:24}}>
          {slug === 'zircon-earrings' ? <Link href="/collections/zircon-pendant-set">Compare earrings with matching pendants</Link> :
            <Link href="/guides/pendant-set">Measuring a chain and styling a pendant</Link>}
        </p>
        <p style={{textAlign:'center', marginTop:32}}><Link href="/guides/china-gold-jewellery">What is China Gold?</Link> · <Link href="/shipping-policy">Delivery in Pakistan</Link> · <Link href="/refund-policy">Returns</Link></p>
      </main>

      <Footer />
      <CartDrawer />
      <ScrollToTop />
      <WhatsAppButton />
    </div>
  );
}

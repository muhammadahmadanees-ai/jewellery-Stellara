import {feedback} from '../../../src/lib/productFeedback';
import ProductFeedback from '../../../src/components/ProductFeedback';
import {productVideo} from '../../../src/lib/productMedia';
import { metadataFor } from '../../../src/lib/seo';
import { permanentRedirect } from 'next/navigation';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  getProducts,
  getProductBySlugOrId,
  getProductSchema,
  getWebPageSchema,
  getBreadcrumbSchema,
  SITE_URL,
} from '../../../src/lib/data';
import Navbar from '../../../src/components/Navbar';
import Footer from '../../../src/components/Footer';
import CartDrawer from '../../../src/components/CartDrawer';
import ProductDetailClient from '../../../src/components/ProductDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlugOrId(slug);

  if (!product) notFound();
  return metadataFor('/products/' + product.slug, product.name, product.defaultImg || undefined);
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlugOrId(slug);

  if (!product) {
    notFound();
  }
  if (slug !== product.slug) permanentRedirect('/products/' + product.slug);

  // Fetch other products in same collection for related items
  const [catalogue,reviews]=await Promise.all([getProducts(null,true),feedback(product.id)]);
  const video=productVideo(product,SITE_URL);
  const allCollectionProducts = catalogue.filter(p => p.collectionId === product.collectionId);
  const position = allCollectionProducts.findIndex(p => p.id === product.id);
  const relatedProducts = position < 0 ? allCollectionProducts : [
    ...allCollectionProducts.slice(position + 1), ...allCollectionProducts.slice(0, position),
  ];

  const canonicalUrl = `${SITE_URL}/products/${product.slug}`;
  const collectionUrl = product.collectionSlug
    ? `${SITE_URL}/collections/${product.collectionSlug}`
    : `${SITE_URL}/collections`;

  const breadcrumbs = [
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Collections', url: `${SITE_URL}/collections` },
    ...(product.collectionName
      ? [{ name: product.collectionName, url: collectionUrl }]
      : []),
    { name: product.name, url: canonicalUrl },
  ];

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {...getProductSchema(product),aggregateRating:reviews?.summary,subjectOf:video ? {'@id': canonicalUrl + '#film'} : undefined},
      ...(video ? [{...video, '@id': canonicalUrl + '#film', about: {'@id': canonicalUrl + '#product'}}] : []),
      getWebPageSchema({
        breadcrumbs,
        ...metadataFor('/products/' + product.slug, product.name),
        url: canonicalUrl,
        type: 'ItemPage',
        primaryImage: product.defaultImg || null,
      }),
      getBreadcrumbSchema(breadcrumbs),
    ],
  };

  return (
    <div className="home-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replaceAll('<', '\\u003c') }}
      />
      <Navbar />

      <main id="main-content" tabIndex={-1} style={{ minHeight: '80vh', paddingTop: '100px', paddingBottom: '80px' }}>
        <div className="container">
          {/* Visual Breadcrumb Trail */}
          <nav aria-label="Breadcrumb" style={{ marginBottom: '2rem' }}>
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
              {product.collectionName && (
                <>
                  <li>/</li>
                  <li>
                    <Link
                      href={`/collections/${product.collectionSlug}`}
                      style={{ color: 'var(--brand-gold)', textDecoration: 'none' }}
                    >
                      {product.collectionName}
                    </Link>
                  </li>
                </>
              )}
              <li>/</li>
              <li style={{ color: '#1a1a1c', fontWeight: '600' }}>{product.name}</li>
            </ol>
          </nav>

          <ProductDetailClient product={product} relatedProducts={relatedProducts}>
            {video && (
              <figure id="product-film" style={{textAlign:'center',margin:'2rem auto',maxWidth:480,scrollMarginTop:120}}>
                <h2 style={{fontFamily:'var(--font-serif)',marginBottom:16}}>{video.name}</h2>
                <video controls playsInline muted preload="none" poster={new URL(video.thumbnailUrl).pathname}
                  width="540" height="960" aria-label={video.name} src={new URL(video.contentUrl).pathname}
                  style={{width:'min(100%, 340px, 39vh)',height:'auto',borderRadius:18}}>
                  <a href={new URL(video.contentUrl).pathname}>Watch the 10-second film</a>
                </video>
                <figcaption style={{marginTop:12,lineHeight:1.6}}>{video.description}</figcaption>
              </figure>
            )}
          </ProductDetailClient>
          <ProductFeedback data={reviews} product={product}/>
        </div>
        {product.collectionSlug && <p style={{textAlign:'center', marginTop:24}}><Link href={'/collections/' + product.collectionSlug}>{({
          'zircon-earrings': 'Shop all zircon earrings',
          'zircon-pendant-set': 'Shop all zircon pendant sets',
          'zircon-pendants': 'Shop all zircon pendants',
        })[product.collectionSlug] || 'Shop more ' + (product.collectionName || 'jewellery')}</Link></p>}
        <p style={{textAlign:'center', marginTop:32}}><Link href={product.collectionSlug === "zircon-earrings" ? "/guides/earrings" : "/guides/pendant-set"}>{product.collectionSlug === "zircon-earrings" ? "Choosing earrings for your outfit" : "Choosing a pendant and chain"}</Link> · <Link href="/guides/china-gold-jewellery">What is China Gold?</Link> · <Link href="/shipping-policy">Delivery in Pakistan</Link> · <Link href="/refund-policy">Returns</Link></p>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}

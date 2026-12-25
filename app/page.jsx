import { metadataFor } from '../src/lib/seo';
import { permanentRedirect } from 'next/navigation';
import {
  getCollections,
  getProducts,
  getBestSellers,
  getProductBySlugOrId,
  getCollectionBySlug,
  getWebPageSchema,
  getFAQSchema,
  SITE_URL,
} from '../src/lib/data';
import JewelleryShoppingGuide from '../src/components/JewelleryShoppingGuide';
import HomePageClient from '../src/components/HomePageClient';

export const revalidate = 3600; // ISR: revalidate at most once per hour

export const metadata = metadataFor('/');

export default async function Page({ searchParams }) {
  const sp = await searchParams;

  // 0c Priority Fix: Server-side permanent redirect for legacy query parameters
  if (sp?.product) {
    const prod = await getProductBySlugOrId(sp.product);
    if (prod) {
      permanentRedirect(`/products/${prod.slug}`);
    }
  }

  if (sp?.collection) {
    const col = await getCollectionBySlug(sp.collection);
    if (col) {
      permanentRedirect(`/collections/${col.slug}`);
    }
  }

  const [collections, products, ranked] = await Promise.all([
    getCollections(), getProducts(null, true), getBestSellers(),
  ]);
  const bestSellers = ranked.slice(0, 3).map(({ id, name, img, price, discount_price }) =>
    ({ id, name, img, price, discount_price }));

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      getWebPageSchema({
        title: metadata.title,
        description: metadata.description,
        url: `${SITE_URL}/`,
        primaryImage: `${SITE_URL}/hero.png`,
      }),
      getFAQSchema(),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd).replaceAll('<', '\\u003c') }}
      />
      <HomePageClient initialCollections={collections} products={products} bestSellers={bestSellers}>
        <JewelleryShoppingGuide products={products} />
      </HomePageClient>
    </>
  );
}

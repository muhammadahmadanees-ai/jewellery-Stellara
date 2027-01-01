import { imageUrls } from '../src/lib/productMedia';
import { connection } from 'next/server';
import { affordablePath, affordableProducts } from '../src/lib/merchandising';
import guides from '../src/lib/guides.json';
import pages from '../src/lib/catalogue.json';
import { getCollections, getProducts, SITE_URL } from '../src/lib/data';


export default async function sitemap() {
  await connection();
  const [collections, products] = await Promise.all([
    getCollections(),
    getProducts(null, true),
  ]);

  if (!collections.length || !products.length) throw new Error('Catalogue unavailable for sitemap');
  const articles = guides.filter(g => ['ready', 'published'].includes(g.status))
    .map(g => ({ url: SITE_URL + g['Proposed path'], lastModified: g.modified || undefined }));
  const staticRoutes = Object.keys(pages)
    .filter(path => !/^\/(products|collections|guides)\//.test(path))
    .map(path => ({ url: SITE_URL + path, lastModified: pages[path].modified || undefined }));

  // Dynamic collection routes
  const collectionRoutes = collections.map((col) => ({
    url: `${SITE_URL}/collections/${col.slug}`,
    lastModified: pages['/collections/' + col.slug]?.modified || undefined,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // Dynamic product routes
  const productRoutes = products.map((prod) => ({
    url: `${SITE_URL}/products/${prod.slug}`,
    images: imageUrls(prod,SITE_URL),
    lastModified: pages['/products/'+prod.slug]?.modified || undefined,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...articles, ...staticRoutes, ...collectionRoutes, ...productRoutes, ...(affordableProducts(products).length >= 4 ? [{ url: SITE_URL + affordablePath }] : [])];
}

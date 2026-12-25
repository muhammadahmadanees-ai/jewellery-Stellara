import { getProducts, SITE_URL } from '../../src/lib/data';
import { merchantFeed } from '../../src/lib/merchantFeed';

export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const products = await getProducts(null, true);
    if (!products.length) throw new Error('Catalogue unavailable');
    return new Response(merchantFeed(products, SITE_URL), {
      headers: {'Content-Type':'application/rss+xml; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'},
    });
  } catch {
    return new Response('Catalogue temporarily unavailable', {status:503,headers:{'Cache-Control':'no-store'}});
  }
}

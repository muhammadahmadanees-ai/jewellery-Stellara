import { notFound, permanentRedirect } from 'next/navigation';
import { getProductBySlugOrId } from '../../../src/lib/data';

export default async function LegacyProduct({ params, searchParams }) {
  const product = await getProductBySlugOrId((await params).slug);
  if (!product) notFound();
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const item of [value].flat()) query.append(key, item);
  }
  permanentRedirect('/products/' + product.slug + (query.size ? '?' + query : ''));
}

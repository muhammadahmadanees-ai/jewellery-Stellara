import Link from 'next/link';
import CatalogueLanding from '../../src/components/CatalogueLanding';
import { getProducts } from '../../src/lib/data';
import { availability, effectivePrice } from '../../src/lib/merchandising';
import { metadataFor } from '../../src/lib/seo';
import { deliveryPKR } from '../../src/lib/shipping';

const path = '/artificial-jewellery-punjab';
export const dynamic = 'force-dynamic';
export const metadata = metadataFor(path);

const categories = [
  ['zircon-earrings', 'Earrings'],
  ['zircon-pendants', 'Pendants with chains'],
  ['zircon-pendant-set', 'Matching pendant sets'],
];

export default async function PunjabPage() {
  const products = await getProducts(null, true);
  const available = products.filter(p => availability(p) === 'in_stock' &&
    Number.isFinite(effectivePrice(p)) && effectivePrice(p) > 0)
    .sort((a, b) => effectivePrice(a) - effectivePrice(b));
  const examples = categories.map(([slug, label]) => ({
    label, piece: available.find(p => p.collectionSlug === slug),
  })).filter(row => row.piece);

  return <CatalogueLanding
    storefront
    title="Artificial Jewellery in Punjab"
    path={path}
    metadata={metadata}
    intro={<>Shop STELLARA earrings, pendants and matching sets online. We ship from Lahore across Punjab for Rs. {deliveryPKR} per order. Allow 4–5 working days after confirmation. <a href="#punjab-cost">Compare prices including delivery</a>.</>}
    products={products}
    productHeading="All jewellery and prices"
    productSectionId="shop-punjab"
    collectionLinks={categories.map(([slug, label]) => ({ href: '/collections/' + slug, label }))}
  >
    <section aria-labelledby="punjab-cost">
      <h2 id="punjab-cost" style={{ scrollMarginTop: 160 }}>How much will one piece cost with delivery in Punjab?</h2>
      {examples.length > 0 && <>
        <p>These are the lowest-priced in-stock designs in each available category. Each total includes delivery for a single-item order.</p>
        <ul>{examples.map(({ label, piece }) => (
          <li key={piece.slug}><strong>{label}</strong> · <Link href={'/products/' + piece.slug}>{piece.name}</Link> · Rs. {(effectivePrice(piece) + deliveryPKR).toLocaleString('en-PK')} delivered</li>
        ))}</ul>
      </>}
      <p>Ordering more than one piece together? Add the listed product prices and count the Rs. {deliveryPKR} delivery fee just once. Check your final total at checkout.</p>
    </section>
    <section lang="ur-Latn-PK">
      <h2>Punjab mein jewellery ki delivery kitne din mein hoti hai?</h2>
      <p>Order confirm honay ke baad aam tor par 4–5 working days lagtay hain. Aik hi order mein do ya zyada cheezein mangwayen to delivery ke Rs. {deliveryPKR} sirf aik baar denay hotay hain.</p>
    </section>
    <section aria-labelledby="punjab-delivery">
      <h2 id="punjab-delivery">Planning an order for a wedding or gift?</h2>
      <p>Whether you are ordering for Faisalabad, Multan, Rawalpindi or another city in Punjab, count 4–5 working days from order confirmation. Allow extra time for payment verification before an event.</p>
      <p>Include the recipient’s phone number, street and city at checkout. For an address outside a city centre, <Link href="/contact">check delivery with STELLARA</Link> before paying.</p>
      <p>See our <Link href="/shipping-policy">shipping policy</Link>, <Link href="/artificial-jewellery-lahore">Lahore shopping page</Link> or <Link href="/">Pakistan store</Link>.</p>
    </section>
  </CatalogueLanding>;
}

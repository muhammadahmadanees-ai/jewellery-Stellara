import Link from 'next/link';
import { notFound } from 'next/navigation';
import CatalogueLanding from '../../src/components/CatalogueLanding';
import { getProducts } from '../../src/lib/data';
import { metadataFor } from '../../src/lib/seo';
import { affordablePath, affordableProducts } from '../../src/lib/merchandising';
import { deliveryPKR } from '../../src/lib/shipping';

export const dynamic = 'force-dynamic';
export const metadata = {
  ...metadataFor(affordablePath, 'Artificial Jewellery Under Rs. 2,000', '/hero.png',
    'Browse in-stock artificial jewellery under Rs. 2,000 at STELLARA. Compare current earring and pendant prices before adding your delivery fee.'),
};
export default async function BudgetPage() {
  const products = affordableProducts(await getProducts(null, true));
  if (products.length < 4) notFound();
  return <CatalogueLanding
    path={affordablePath}
    title="Artificial Jewellery Under Rs. 2,000"
    metadata={metadata}
    intro={`These pieces are confirmed in stock and have a current item price below Rs. 2,000. Prices exclude the Rs. ${deliveryPKR} per-order delivery charge. Check the total at checkout before paying.`}
    products={products}
    productHeading="Shop jewellery under Rs. 2,000"
    collectionLinks={[
      { href: '/collections/zircon-earrings', label: 'Shop earrings' },
      { href: '/collections/zircon-pendants', label: 'Shop pendants' },
      { href: '/collections', label: 'All collections' },
    ]}
  >
    <section aria-labelledby="compare-budget">
      <h2 id="compare-budget">Compare your total</h2>
      <p>If your budget includes shipping, subtract the delivery charge first. Check the individual listing for colour and sizing options. Explore <Link href="/collections">all collections</Link> or the <Link href="/guides/buying">buying guide</Link> to compare designs.</p>
    </section>
    <section aria-labelledby="budget-delivery">
      <h2 id="budget-delivery">Delivery and returns</h2>
      <p>Read our <Link href="/shipping-policy">delivery policy</Link> and <Link href="/refund-policy">returns policy</Link>.</p>
    </section>
  </CatalogueLanding>;
}

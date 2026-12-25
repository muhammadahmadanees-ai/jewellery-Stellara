import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReadingPage from '../../src/components/ReadingPage';
import StoreImage from '../../src/components/StoreImage';
import { getProducts } from '../../src/lib/data';
import { metadataFor } from '../../src/lib/seo';
import { affordablePath, affordableProducts, effectivePrice } from '../../src/lib/merchandising';
import { deliveryPKR } from '../../src/lib/shipping';

export const dynamic = 'force-dynamic';
export const metadata = {
  ...metadataFor(affordablePath, 'Artificial Jewellery Under Rs. 2,000', '/hero.png',
    'Browse in-stock artificial jewellery under Rs. 2,000 at STELLARA. Compare current earring and pendant prices before adding your delivery fee.'),
};
export default async function BudgetPage() {
  const products = affordableProducts(await getProducts(null, true));
  if (products.length < 4) notFound();
  return <ReadingPage path={affordablePath} title="Artificial Jewellery Under Rs. 2,000">
    <p>These pieces are confirmed in stock and have a current item price below Rs. 2,000. Prices exclude the Rs. {deliveryPKR} per-order delivery charge. Check the total at checkout before paying.</p>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:20}}>
      {products.map(p => <Link key={p.id} href={'/products/'+p.slug}>
        {p.defaultImg && <StoreImage src={p.defaultImg} alt={p.name} style={{width:'100%',height:'auto'}}/>}
        <strong>{p.name}</strong><div>Rs. {effectivePrice(p).toLocaleString('en-PK')}</div>
      </Link>)}
    </div>
    <h2 id="compare-budget">Compare your total</h2>
    <p>If your budget includes shipping, subtract the delivery charge first. Check the individual listing for colour and sizing options. Explore <Link href="/collections">all collections</Link> or the <Link href="/guides/buying">buying guide</Link> to compare designs.</p>
    <p>Read our <Link href="/shipping-policy">delivery policy</Link> and <Link href="/refund-policy">returns policy</Link>.</p>
  </ReadingPage>;
}

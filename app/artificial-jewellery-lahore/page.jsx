import Link from 'next/link';
import CatalogueLanding from '../../src/components/CatalogueLanding';
import { getProducts } from '../../src/lib/data';
import { metadataFor } from '../../src/lib/seo';
import {affordableProducts,affordablePath} from "../../src/lib/merchandising";
import { deliveryPKR } from '../../src/lib/shipping';

export const dynamic = 'force-dynamic';
export const metadata = metadataFor('/artificial-jewellery-lahore');

export default async function LahorePage() {
  const products = await getProducts(null, true);
  const picks = ['zircon-earrings', 'zircon-pendants', 'zircon-pendant-set']
    .map(slug => products.find(p => p.collectionSlug === slug && p.stock > 0 && p.defaultImg))
    .filter(Boolean);
  return <CatalogueLanding
    title="Artificial Jewellery in Lahore"
    path="/artificial-jewellery-lahore"
    metadata={metadata}
    intro="STELLARA is an online jewellery store shipping from Lahore. Browse zircon earrings, pendants with chains and matching sets for everyday outfits or special occasions. We deliver across Pakistan; this page is for online ordering, not a physical shop address."
    products={picks}
    productHeading="Choose a piece online"
    productSectionId="shop-lahore"
    collectionLinks={[
      { href: '/collections/zircon-earrings', label: 'Shop earrings' },
      { href: '/collections/zircon-pendants', label: 'Shop pendants' },
      { href: '/collections/zircon-pendant-set', label: 'Shop matching sets' },
    ]}
  >
    <section aria-labelledby="delivery-punjab">
      <h2 id="delivery-punjab">Artificial jewellery delivery in Punjab</h2>
      <p>Orders ship from Lahore to destinations across Punjab and the rest of Pakistan. Standard delivery is Rs. {deliveryPKR} per order and takes 4–5 working days after confirmation. Read the <Link href="/shipping-policy">shipping policy</Link> before ordering.</p>
    </section>
    <section aria-labelledby="buying-advice">
      <h2 id="buying-advice">What to check before buying</h2>
      <p>Choose studs or drops by comparing their size against your outfit. For pendants, measure a chain you already wear; for matching sets, confirm the pieces included and ring size if applicable. Our <Link href="/guides/earrings">earring styling guide</Link> and <Link href="/guides/pendant-set">pendant set guide</Link> explain how.</p>
      {affordableProducts(products).length>=4 && <p><Link href={affordablePath}>Artificial jewellery under Rs. 2,000</Link></p>}
      <p>China Gold is a name for artificial jewellery with a gold look, not solid gold. Ask about the metal and finish before buying; see the <Link href="/guides/china-gold-jewellery">China Gold buying guide</Link>.</p>
    </section>
    <section aria-labelledby="ordering-faq">
      <h2 id="ordering-faq">Ordering questions</h2>
      <div className="landing-faq">
        <div><h3 id="payment">How do I pay?</h3><p>Pay in advance via SadaPay or bank transfer using the details displayed at checkout. Upload your receipt and place your order. We confirm your order after verifying your payment.</p></div>
        <div><h3 id="returns">What if my item arrives damaged?</h3><p>Report a broken, defective or incorrect piece within seven days with the order details and required evidence. Change-of-mind returns are not accepted. Read the <Link href="/refund-policy">return and refund conditions</Link> for the claim process.</p></div>
        <div><h3 id="store-location">Can I shop online from Lahore?</h3><p>Yes. Choose pieces online and enter your delivery details at checkout. If you need measurements or have an order question, <Link href="/contact">contact STELLARA</Link>.</p></div>
      </div>
    </section>
  </CatalogueLanding>;
}

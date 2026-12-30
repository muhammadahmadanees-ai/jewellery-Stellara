import Link from 'next/link';
import CatalogueLanding from '../../src/components/CatalogueLanding';
import { getProducts } from '../../src/lib/data';
import { metadataFor } from '../../src/lib/seo';
import { affordableProducts, affordablePath, availability, effectivePrice } from "../../src/lib/merchandising";
import { deliveryPKR } from '../../src/lib/shipping';

export const dynamic = 'force-dynamic';
export const metadata = metadataFor('/artificial-jewellery-lahore');

export default async function LahorePage() {
  const products = await getProducts(null, true);
  const picks = products.filter(p => p.defaultImg && availability(p) === 'in_stock' && Number.isFinite(effectivePrice(p)) && effectivePrice(p) > 0);
  const prices = picks.map(effectivePrice);
  const priceNote = prices.length ? ` In-stock designs start at Rs. ${Math.min(...prices).toLocaleString('en-PK')}.` : '';
  return <CatalogueLanding
    storefront
    title="Artificial Jewellery in Lahore"
    path="/artificial-jewellery-lahore"
    metadata={metadata}
    intro={`STELLARA Jewellery is an online-only store based in Lahore. Compare earrings, pendants with chains and matching sets.${priceNote} Delivery costs Rs. ${deliveryPKR} per order across Pakistan and takes 4–5 working days after confirmation.`}
    products={products}
    productHeading="All jewellery and prices"
    productSectionId="shop-lahore"
    collectionLinks={[
      { href: '/collections/zircon-earrings', label: 'Shop earrings' },
      { href: '/collections/zircon-pendants', label: 'Shop pendants' },
      { href: '/collections/zircon-pendant-set', label: 'Shop matching sets' },
    ]}
  >
    <section aria-labelledby="delivery-punjab">
      <h2 id="delivery-punjab">Artificial jewellery delivery in Punjab</h2>
      <p>Orders ship from Lahore to destinations across Punjab and the rest of Pakistan. Standard delivery is Rs. {deliveryPKR} per order and takes 4–5 working days after confirmation. <Link href="/artificial-jewellery-punjab">Compare prices including delivery in Punjab</Link> or read the <Link href="/shipping-policy">shipping policy</Link> before ordering.</p>
    </section>
    <section lang="ur-Latn-PK">
      <h2>Lahore mein artificial jewellery kahan se khareedein?</h2>
      <p>STELLARA Lahore se online orders bhejta hai. Hamari walk-in dukaan nahi hai. Dupattay ke saath chhoti baaliyan pasand hain? <Link href="/collections/zircon-earrings">Zircon studs aur huggies</Link> ki tasveerein aur qeematein dekhein.</p>
    </section>
    <section aria-labelledby="buying-advice">
      <h2 id="buying-advice">What to check before buying</h2>
      <p>Choose studs or drops by comparing their size against your outfit. For pendants, measure a chain you already wear. If you want matching earrings and a ring, <Link href="/collections/zircon-pendant-set#sets-with-ring">compare sets with a flexible ring</Link>. Our <Link href="/guides/earrings">earring styling guide</Link> and <Link href="/guides/pendant-set">pendant set guide</Link> explain how.</p>
      {affordableProducts(products).length>=4 && <p><Link href={affordablePath}>Artificial jewellery under Rs. 2,000</Link></p>}
      <p>China Gold is a name for artificial jewellery with a gold look, not solid gold. Our pieces have a metal base. Learn how to compare finishes in the <Link href="/guides/china-gold-jewellery">China Gold buying guide</Link>.</p>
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

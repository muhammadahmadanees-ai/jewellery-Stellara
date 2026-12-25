import Link from 'next/link';
import ReadingPage from '../../src/components/ReadingPage';
import StoreImage from '../../src/components/StoreImage';
import { getProducts } from '../../src/lib/data';
import { metadataFor } from '../../src/lib/seo';
import { deliveryPKR } from '../../src/lib/shipping';

export const dynamic = 'force-dynamic';
export const metadata = metadataFor('/artificial-jewellery-lahore');

export default async function LahorePage() {
  const products = await getProducts(null, true);
  const picks = ['zircon-earrings', 'zircon-pendants', 'zircon-pendant-set']
    .map(slug => products.find(p => p.collectionSlug === slug && p.stock > 0 && p.defaultImg))
    .filter(Boolean);
  return <ReadingPage title="Artificial Jewellery in Lahore" path="/artificial-jewellery-lahore">
    <p>STELLARA is an online jewellery store shipping from Lahore. Browse zircon earrings, pendants with chains and matching sets for everyday outfits or special occasions. We deliver across Pakistan; this page is for online ordering, not a physical shop address.</p>
    <h2 id="shop-lahore">Choose a piece online</h2>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:16}}>
      {picks.map(p => <Link key={p.id} href={'/products/'+p.slug}>
        <StoreImage src={p.defaultImg} alt={p.name} style={{width:'100%',height:'auto'}}/>
        <strong>{p.name}</strong><div>Rs. {(p.discountPrice || p.price).toLocaleString('en-PK')}</div>
      </Link>)}
    </div>
    <p>Explore <Link href="/collections/zircon-earrings">earrings</Link>, <Link href="/collections/zircon-pendants">pendants with chains</Link> and <Link href="/collections/zircon-pendant-set">matching sets</Link> to compare current prices, styles and available options.</p>
    <h2 id="delivery-punjab">Artificial jewellery delivery in Punjab</h2>
    <p>Orders ship from Lahore to destinations across Punjab and the rest of Pakistan. Standard delivery is Rs. {deliveryPKR} per order and takes 4–5 working days after confirmation. Read the <Link href="/shipping-policy">shipping policy</Link> before ordering.</p>
    <h2 id="buying-advice">What to check before buying</h2>
    <p>Choose studs or drops by comparing their size against your outfit. For pendants, measure a chain you already wear; for matching sets, confirm the pieces included and ring size if applicable. Our <Link href="/guides/earrings">earring styling guide</Link> and <Link href="/guides/pendant-set">pendant set guide</Link> explain how.</p>
    <p>China Gold is a name for artificial jewellery with a gold look, not solid gold. Ask about the metal and finish before buying; see the <Link href="/guides/china-gold-jewellery">China Gold buying guide</Link>.</p>
    <h2 id="ordering-faq">Ordering questions</h2>
    <h3 id="payment">How do I pay?</h3><p>Payment is advance only via SadaPay or bank transfer when secure checkout is available. Upload the payment receipt in checkout and wait for verification. Do not send payment if checkout is unavailable.</p>
    <h3 id="returns">What if my item arrives damaged?</h3><p>Report a broken, defective or incorrect piece within seven days with the order details and required evidence. Change-of-mind returns are not accepted. Read the <Link href="/refund-policy">return and refund conditions</Link> for the claim process.</p>
    <h3 id="store-location">Can I shop online from Lahore?</h3><p>Yes. Choose pieces online and enter your delivery details at checkout. If you need measurements or have an order question, <Link href="/contact">contact STELLARA</Link>.</p>
  </ReadingPage>;
}

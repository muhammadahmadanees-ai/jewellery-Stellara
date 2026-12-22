import Link from 'next/link';
import { deliveryPKR } from '../lib/shipping';

export default function JewelleryShoppingGuide() {
  return (
    <section aria-labelledby="shopping-guide-heading" className="container" style={{ paddingBlock: '3rem', lineHeight: 1.7, color: '#444' }}>
      <h2 id="shopping-guide-heading" style={{ fontFamily: 'var(--font-serif)', color: '#1a1a1c', marginBottom: '1rem' }}>Find artificial jewellery for your style and occasion</h2>
      <p>Shopping for a family gathering, a wedding or everyday wear? Start with the pieces you need rather than buying a full set. Compare the photos, colour options, box contents and current price on each product page.</p>
      <ul style={{ paddingInlineStart: '1.4rem', marginBlock: '1rem', display: 'grid', gap: '0.6rem' }}>
        <li><Link href="/collections/zircon-earrings">Zircon earrings</Link> — browse studs, huggies and drops to suit your hairstyle and neckline.</li>
        <li><Link href="/collections/zircon-pendants">Zircon pendants with chains</Link> — compare halo and teardrop shapes or a geometric design.</li>
        <li><Link href="/collections/zircon-pendant-set">Zircon jewellery sets</Link> — find matching pendants and earrings, checking the individual listing for any included ring.</li>
      </ul>
      <p>Prices are listed in Pakistani rupees. Standard delivery is Rs. {deliveryPKR} per order across Pakistan, with an estimated 4–5 working days after confirmation. See our <Link href="/shipping-policy">shipping details</Link> and <Link href="/refund-policy">return conditions</Link> before ordering.</p>
      <p style={{ marginTop: '0.8rem' }}>Explore <Link href="/collections">all zircon jewellery collections</Link>, or read our <Link href="/guides/buying">guide to buying artificial jewellery online in Pakistan</Link> and <Link href="/guides/china-gold-jewellery">China Gold jewellery guide</Link> to compare materials and finishes.</p>
    </section>
  );
}

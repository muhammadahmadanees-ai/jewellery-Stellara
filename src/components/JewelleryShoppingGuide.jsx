import Link from 'next/link';
import { collectionPriceComparison, effectivePrice, affordablePath, affordableProducts } from '../lib/merchandising';

const collections = [
  ['zircon-earrings', 'Zircon earrings', 'Studs, huggies and drops', 'A pair of earrings'],
  ['zircon-pendants', 'Zircon pendants', 'Halo, teardrop and geometric designs', 'A pendant with a chain'],
  ['zircon-pendant-set', 'Zircon pendant sets', 'Matching designs', 'Pendant, chain and earrings. Selected sets include a flexible ring.'],
];

export default function JewelleryShoppingGuide({ products }) {
  return (
    <section className="container shopping-guide" aria-labelledby="shopping-guide-heading">
      <h2 id="china-gold">What is China Gold jewellery?</h2>
      <p>STELLARA jewellery has a metal base. China Gold describes a gold look. It is not solid gold. Ask us about the specific alloy or finish if you have a metal sensitivity.</p>
      <h2 id="shopping-guide-heading">Which artificial jewellery should you choose?</h2>
      <div style={{ overflowX: 'auto' }} role="region" aria-label="Collection comparison" tabIndex={0}>
        <table>
          <caption>Compare artificial jewellery prices in Pakistan (in-stock designs)</caption>
          <thead><tr>
            <th scope="col">Collection</th><th scope="col">Styles</th>
            <th scope="col">What's included</th><th scope="col">Price range</th><th scope="col">Lowest-priced design</th>
          </tr></thead>
          <tbody>{collections.map(([slug, name, styles, contents]) => {
              const { range, example } = collectionPriceComparison(products, slug);
              return (
            <tr key={slug}>
              <th scope="row"><Link href={'/collections/' + slug}>{name}</Link></th>
              <td>{styles}</td><td>{contents}</td><td>{range || 'Check availability'}</td>
              <td>{example ? <Link href={'/products/' + example.slug}>{example.name} · Rs. {effectivePrice(example).toLocaleString('en-PK')}</Link> : '—'}</td>
            </tr>
              );
          })}</tbody>
        </table>
      </div>
      <p>Looking for a matching ring? <Link href="/collections/zircon-pendant-set#sets-with-ring">Compare zircon pendant sets with a flexible ring</Link>.</p>
      <p>Explore <Link href="/collections">all collections</Link> or read our <Link href="/guides/buying">buying guide</Link> and <Link href="/guides/china-gold-jewellery">China Gold guide</Link>.</p>
      {affordableProducts(products).length >= 4 && <p>Shopping on a budget? <Link href={affordablePath}>Artificial jewellery under Rs. 2,000</Link>.</p>}
      <p>For everyday styling, read our <Link href="/guides/earrings">earring guide</Link>, <Link href="/guides/pendant-set">pendant set guide</Link> or <Link href="/guides/care">jewellery care guide</Link>.</p>
      <section lang="ur-Latn-PK">
        <h2>Pakistan mein artificial jewellery ki qeemat kya hai?</h2>
        <p>Har design ki qeemat alag hai. Upar diye gaye table mein har collection ki qeemat ki range dekhein. Sirf chain aur locket chahiye to <Link href="/collections/zircon-pendants">zircon pendants</Link> dekhein. Matching baaliyan bhi chahiye hon to <Link href="/collections/zircon-pendant-set">pendant set</Link> chunein.</p>
      </section>
      <h2 id="how-to-order">How do I order from STELLARA?</h2>
      <ol style={{ paddingInlineStart: '1.4rem' }}>
        <li>Choose a piece, select any options and add it to your cart.</li>
        <li>Open checkout, enter your contact and delivery details and review the total.</li>
        <li>Pay in advance via SadaPay or bank transfer using the payment details shown at checkout.</li>
        <li>Upload your payment receipt, select Place Order and keep your order number. Our team confirms your order after verifying your payment.</li>
      </ol>
      <p>Check the <Link href="/shipping-policy">shipping details</Link> and <Link href="/refund-policy">return conditions</Link> before ordering.</p>
    </section>
  );
}

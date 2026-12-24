import Link from 'next/link';
import ReadingPage from '../../src/components/ReadingPage';
import { metadataFor } from '../../src/lib/seo';
import { deliveryPKR } from '../../src/lib/shipping';

const path = '/about';
export const metadata = metadataFor(path);

export default function AboutPage() {
  return <ReadingPage path={path} title="About STELLARA" type="AboutPage">
    <p>Muhammad Ahmad Anees founded STELLARA in 2026 as an online store for artificial jewellery in Pakistan. Our <Link href="/collections">collections</Link> include earrings, pendants with chains and matching sets. Our zircon designs feature AAA-grade zircon.</p>
    <h2 id="delivery-and-returns">Delivery and returns</h2>
    <p>We ship from Lahore to destinations across Pakistan for Rs. {deliveryPKR} per order. Allow 4 to 5 working days after confirmation. See our <Link href="/shipping-policy">shipping policy</Link>.</p>
    <p>If your order arrives damaged, defective or incorrect, contact us within 7 days of delivery. Keep your order number, photos and unboxing video. We do not accept change-of-mind returns. Read the <Link href="/refund-policy">return conditions</Link> before sending anything back.</p>
    <h2 id="contact-stellara">Contact STELLARA</h2>
    <p>Email <a href="mailto:jewellerystellara@gmail.com">jewellerystellara@gmail.com</a> or message us on <a href="https://wa.me/923164934759">WhatsApp at +92 316 4934759</a>.</p>
    <p>Find us on Instagram at <a href="https://www.instagram.com/jewellerystellara">@jewellerystellara</a>.</p>
  </ReadingPage>;
}

import ReadingPage from '../../src/components/ReadingPage';
import { metadataFor } from '../../src/lib/seo';
import { deliveryPKR } from '../../src/lib/shipping';

const path = '/shipping-policy';
export const metadata = metadataFor(path);

export default function Page() {
  return <ReadingPage path={path} title="Shipping in Pakistan">
    <h2 id="delivery-charge">Delivery charge</h2>
    <p>We ship orders from Lahore. Standard delivery across Pakistan costs Rs. {deliveryPKR} per order. You can review the total at checkout before payment.</p>
    <h2 id="when-will-my-order-arrive">When will my order arrive?</h2>
    <p>Allow 4 to 5 working days from order confirmation. For an update, send us your order number through the contact page.</p>
    <a href="/refund-policy">Report a damaged delivery</a>
  </ReadingPage>;
}

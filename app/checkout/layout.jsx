import Link from 'next/link';

export const metadata = {
  title: 'checkout | STELLARA',
  robots: { index: false, follow: false },
};
export default function Layout({ children }) {
  return <>
    {children}
    <nav aria-label="Checkout policies" style={{textAlign:'center',padding:'16px 24px',lineHeight:2}}>
      <Link href="/shipping-policy">Shipping</Link> · <Link href="/refund-policy">Returns</Link> · <Link href="/terms-and-conditions">Terms</Link> · <Link href="/privacy-policy">Privacy</Link> · <Link href="/contact">Contact</Link>
    </nav>
  </>;
}

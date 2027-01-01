import Link from 'next/link';

const Footer = () => {
  return (
    <footer>
      <div className="container footer-content">
        <div className="footer-brand">
          <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
            <h3 id="footer-brand" style={{ fontFamily: 'var(--font-serif)', color: 'var(--brand-gold)' }}>Stellara Jewellery</h3>
          </Link>
          <p>&copy; {new Date().getFullYear()} Stellara Jewellery. All rights reserved.</p>
        </div>
        <div className="footer-links">
          <Link href="/shop">Shop all jewellery</Link>
          <Link href="/shop?compare=1">Compare pieces</Link>
          <Link href="/#box">My jewellery box</Link>
          <Link href="/collections">Zircon jewellery collections</Link>
          <Link href="/artificial-jewellery-lahore">Jewellery delivery in Lahore</Link>
          <Link href="/artificial-jewellery-lahore#punjab-cost">Artificial jewellery in Punjab</Link>
          <Link href="/about">About</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/guides/china-gold-jewellery">China Gold jewellery guide</Link>
          <Link href="/guides/care">Jewellery care guide</Link>
          <Link href="/guides/buying">Jewellery buying guide</Link>
          <Link href="/guides/earrings">Earring guide</Link>
          <Link href="/guides/pendant-set">Pendant set guide</Link>
          <Link href="/shipping-policy">Shipping</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/refund-policy">Refund Policy</Link>
          <Link href="/terms-and-conditions">Terms of Service</Link>
          <a href="https://www.instagram.com/jewellerystellara" target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </div>



    </footer>
  );
};

export default Footer;

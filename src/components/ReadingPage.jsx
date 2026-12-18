import Link from 'next/link';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import { getBreadcrumbSchema, SITE_URL } from '../lib/data';

export default function ReadingPage({ title, path, article, children }) {
  const crumbs = [{ name: 'Home', url: SITE_URL + '/' }, { name: title, url: SITE_URL + path }];
  const graph = [getBreadcrumbSchema(crumbs), {
    '@type': article ? 'Article' : 'WebPage', name: title, url: SITE_URL + path, ...article,
  }];
  return <div className="home-page">
    <Navbar />
    <main style={{maxWidth:800, margin:'auto', padding:'128px 24px 80px', lineHeight:1.8}}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
        '@context':'https://schema.org', '@graph':graph,
      }).replaceAll('<', '\\u003c')}} />
      <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / {title}</nav>
      <h1 style={{marginBlock:24, lineHeight:1.2}}>{title}</h1>
      {children}
      <p style={{marginTop:32}}>Need help with a piece? <Link href="/contact">Contact STELLARA</Link> or <Link href="/faq">read the FAQs</Link>.</p>
    </main>
    <Footer />
    <CartDrawer />
  </div>;
}

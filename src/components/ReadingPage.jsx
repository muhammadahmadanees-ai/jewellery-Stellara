import Link from 'next/link';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import { getBreadcrumbSchema, getWebPageSchema, SITE_URL } from '../lib/data';

import { metadataFor } from '../lib/seo';

export default function ReadingPage({ title, path, article, children, type = 'WebPage' }) {
  const crumbs = [{ name: 'Home', url: SITE_URL + '/' }, { name: title, url: SITE_URL + path }];
  const url = SITE_URL + path;
  const description = article?.description || metadataFor(path, title).description;
  const page = getWebPageSchema({ title, description, url, type, breadcrumbs: crumbs });
  const graph = [getBreadcrumbSchema(crumbs), page];
  if (article) graph.push({
    '@type': 'Article', '@id': url + '#article', name: title, url, description,
    mainEntityOfPage: { '@id': page['@id'] }, breadcrumb: page.breadcrumb,
    inLanguage: page.inLanguage, author: page.author, publisher: page.publisher, ...article,
  });
  return <div className="home-page">
    <Navbar />
    <main id="main-content" tabIndex={-1} style={{maxWidth:800, margin:'auto', padding:'128px 24px 80px', lineHeight:1.8}}>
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

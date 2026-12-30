import Link from 'next/link';
import { StoreIntro } from './Hero';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import ScrollToTop from './ScrollToTop';
import WhatsAppButton from './WhatsAppButton';
import CollectionProductsGrid from './CollectionProductsGrid';
import { getBreadcrumbSchema, getWebPageSchema, SITE_URL } from '../lib/data';
import styles from './CatalogueLanding.module.css';

export default function CatalogueLanding({ storefront = false, title, path, metadata, intro, products, productHeading, productSectionId = "shop-landing-products", collectionLinks, children }) {
  const url = SITE_URL + path;
  const breadcrumbs = [{ name: 'Home', url: SITE_URL + '/' }, { name: title, url }];
  const page = getWebPageSchema({ title: metadata.title, description: metadata.description, url, type: 'CollectionPage', breadcrumbs });
  const graph = [page, getBreadcrumbSchema(breadcrumbs), {
    '@type': 'ItemList',
    '@id': url + '#products',
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem', position: index + 1, name: product.name, url: SITE_URL + '/products/' + product.slug,
    })),
  }];

  return (
    <div className="home-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') }} />
      <Navbar />
      <main id="main-content" tabIndex={-1} className={styles.main}>
        {storefront && <StoreIntro products={products} title={title}>
          <p>{intro}</p>
          <div className="rg-row">
            <a href={'#' + productSectionId} className="rg-primary">Shop all jewellery →</a>
            <Link href="/collections" className="rg-outline">View collections</Link>
          </div>
        </StoreIntro>}
        <div className="rg-wrap rg-shop">
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <ol>
              <li><Link href="/"><i className="fas fa-home" aria-hidden="true" /> Home</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{title}</li>
            </ol>
          </nav>
          {!storefront && <div className={styles.banner}>
            <h1>{title}</h1>
            <p>{intro}</p>
            {collectionLinks && <nav className={styles.collectionLinks} aria-label="Shop collections">
              {collectionLinks.map(({href, label}) => <Link className="rg-outline" key={href} href={href}>{label}</Link>)}
            </nav>}
          </div>}
          <section aria-labelledby={productSectionId} className={styles.catalogue}>
            <h2 id={productSectionId}>{productHeading}</h2>
            {storefront && <nav className="rg-row" aria-label="Shop collections">
              {collectionLinks.map(({href, label}) => <Link className="rg-outline" key={href} href={href}>{label}</Link>)}
            </nav>}
            <CollectionProductsGrid products={products} />
          </section>
          <div className={styles.details}>{children}</div>
          <aside className={styles.help}>
            <h2>Need help choosing a piece?</h2>
            <p>Contact STELLARA or read the FAQs before ordering.</p>
            <div className={styles.collectionLinks}>
              <Link className="rg-primary" href="/contact">Contact STELLARA</Link>
              <Link className="rg-outline" href="/faq">Read the FAQs</Link>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <ScrollToTop />
      <WhatsAppButton />
    </div>
  );
}

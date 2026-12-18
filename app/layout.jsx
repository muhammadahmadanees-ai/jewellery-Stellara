import './globals.css';
import './storefront.css';
import { CartProvider } from '../src/components/CartContext';
import { getOrganizationSchema, getWebSiteSchema } from '../src/lib/data';

export const metadata = {
  metadataBase: new URL('https://www.jewellerystellara.com'),
  title: 'STELLARA Jewellery',
  authors: [{ name: 'Stellara', url: 'https://www.jewellerystellara.com' }],
  creator: 'Stellara',
  publisher: 'Stellara',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  category: 'shopping',
};

// Sitewide JSON-LD (@graph containing Organization and WebSite)
const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    getOrganizationSchema(),
    getWebSiteSchema(),
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-PK">
      <head>
        <link rel="icon" type="image/png" sizes="96x96" href="/stellara-icon/96" />
        <link rel="apple-touch-icon" sizes="180x180" href="/stellara-icon/180" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
        <link href="https://fonts.cdnfonts.com/css/blanka" rel="stylesheet" />
        {/* Sitewide JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd).replaceAll('<', '\\u003c') }}
        />
      </head>
      <body>
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}

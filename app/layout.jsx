import { Outfit } from 'next/font/google';
import './globals.css';
import './storefront.css';
import './garden.css';
import AnalyticsConsent from '../src/components/AnalyticsConsent';
import { CartProvider } from '../src/components/CartContext';
import { getOrganizationSchema, getWebSiteSchema } from '../src/lib/data';

const outfit = Outfit({ subsets: ['latin'], display: 'swap', variable: '--font-outfit' });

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
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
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
    <html lang="en-PK" className={outfit.variable}>
      <head>
        <link rel="icon" type="image/png" sizes="96x96" href="/stellara-icon/96" />
        <link rel="apple-touch-icon" sizes="180x180" href="/stellara-icon/180" />
        <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
        {/* Sitewide JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd).replaceAll('<', '\\u003c') }}
        />
      </head>
      <body>
        <a className="skip-content" href="#main-content">Skip to content</a>
        <CartProvider>
          {children}
          <AnalyticsConsent />
        </CartProvider>
      </body>
    </html>
  );
}

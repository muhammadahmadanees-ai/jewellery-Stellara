import { imageUrls } from './productMedia.js';
import pages from './catalogue.json' with { type: 'json' };
import { cleanCollectionDescription } from './collectionDescription.js';
import { cache } from 'react';
import { faqs } from './faq.js';
import { deliveryPKR } from './shipping.js';
import { availability, effectivePrice } from './merchandising.js';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://demctbygmsrlycyaewwy.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'missing-publishable-key';

// Server / build-time Supabase client
const catalogueClient = fresh => createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: {
    fetch: async (url, init = {}) => {
      const timeout = AbortSignal.timeout(6000);
      const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
      const target = new URL(typeof url === 'string' ? url : url.url || url.href);
      const live = fresh || target.searchParams.has('id') || init.method !== 'GET';
      const tag = target.pathname.endsWith('/collections') ? 'collections' : 'products';
      const policy = live ? { cache:'no-store' } : { next:{ revalidate:tag==='collections'?300:60, tags:[tag] } };
      const request = () => fetch(url, { ...init, signal, ...policy });
      const result = await request();
      if (!live && [502,503,504].includes(result.status) && !signal.aborted) return request();
      return result;
    },
  },
});
export const supabaseServer = catalogueClient(false);
const liveCatalogue = catalogueClient(true);

export const SITE_URL = 'https://www.jewellerystellara.com';

// ── Slugify Helper ─────────────────────────────────────────────────────────────
import { slugify } from './slug.js';
export { slugify };

// ── Image Parser ───────────────────────────────────────────────────────────────
export function parseProductImages(imgField) {
  if (!imgField) {
    return { images: [], colors: {}, colorStock: {}, defaultImg: '' };
  }
  if (typeof imgField === 'string' && imgField.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(imgField);
      const images = parsed.images || [];
      const colors = parsed.colors || {};
      const colorStock = parsed.colorStock || {};
      const defaultImg = images[0] || Object.values(colors)[0] || '';
      return { images, colors, colorStock, defaultImg };
    } catch {
      // fallback
    }
  }
  return {
    images: [imgField],
    colors: {},
    colorStock: {},
    defaultImg: imgField,
  };
}

// ── Collections Fetcher ────────────────────────────────────────────────────────
export const getCollections = cache(async function getCollections() {
  try {
    const { data, error } = await supabaseServer
      .from('collections')
      .select('*')
      .order('order', { ascending: true });

    if (error || !data) throw Error('Catalogue request failed');

    return (data || []).map((col) => {
      const slug = slugify(col.name || col.title || 'unnamed');
      return {
        id: col.id,
        slug,
        name: col.name || col.title || 'Unnamed',
        desc: pages['/collections/' + slug]?.copy || cleanCollectionDescription(col.description || col.desc),
        img: col.img || col.imageurl || col.image || '',
        parentId: col.parent_id || col.parentId || '',
        type: col.type || 'collection',
        order: col.order !== undefined ? Number(col.order) : 0,
      };
    });
  } catch {
    throw Error('Catalogue temporarily unavailable');
  }
});

export async function getCollectionBySlug(slug) {
  const collections = await getCollections();
  return (
    collections.find(
      (c) => c.slug === slug || c.id === slug || slugify(c.name) === slug
    ) || null
  );
}

// ── Products Fetcher ───────────────────────────────────────────────────────────
export const getProducts = cache(async function getProducts(collectionId = null, fresh = false) {
  try {
    let query = (fresh ? liveCatalogue : supabaseServer).from('client_products').select('*').order('order', { ascending: true });
    if (collectionId) {
      query = query.eq('collection_id', collectionId);
    }

    const { data, error } = await query;
    if (error || !data) throw Error('Catalogue request failed');

    const collections = await getCollections();
    const colMap = {};
    collections.forEach((c) => {
      colMap[c.id] = c;
    });

    return (data || []).map((prod) => {
      const col = colMap[prod.collection_id];
      const colName = col ? col.name : '';
      const colSlug = col ? col.slug : '';
      const slug = slugify(prod.name || 'product') || prod.id;
      const parsed = parseProductImages(prod.img);

      return {
        id: prod.id,
        slug,
        stone: pages['/products/' + slug]?.stone,
        specs: pages['/products/' + slug]?.specs,
        collectionId: prod.collection_id,
        collectionName: colName,
        collectionSlug: colSlug,
        name: prod.name || 'Unnamed Product',
        desc: pages['/products/' + slug]?.copy || 'See the product photos and current options. Ask STELLARA about materials, measurements and included pieces before ordering.',
        img: prod.img || '',
        parsedImg: parsed,
        defaultImg: parsed.defaultImg,
        images: parsed.images.length > 0 ? parsed.images : [parsed.defaultImg].filter(Boolean),
        colors: parsed.colors,
        colorStock: parsed.colorStock,
        sizes: prod.sizes || '',
        refcode: prod.refcode || '',
        price: Number(prod.price) || 0,
        discountPrice: prod.discount_price ? Number(prod.discount_price) : null,
        stock: prod.stock !== undefined ? prod.stock : null,
        showSizes: prod.show_sizes !== undefined ? prod.show_sizes : true,
        isBestseller: !!prod.is_bestseller,
        order: prod.order !== undefined ? Number(prod.order) : 0,
      };
    });
  } catch {
    throw Error('Catalogue temporarily unavailable');
  }
});

export async function getProductBySlugOrId(slugOrId) {
  const all = await getProducts(null, true);
  return (
    all.find(
      (p) =>
        p.slug === slugOrId ||
        p.id === slugOrId ||
        slugify(p.name) === slugOrId ||
        String(p.refcode || '').toLowerCase() === String(slugOrId).toLowerCase()
    ) || null
  );
}

export async function getBestSellers() {
  try {
    const { data, error } = await supabaseServer
      .from('best_seller_products')
      .select('*');

    if (error) {
      console.error('Error fetching best sellers view:', error);
      return [];
    }
    return data || [];
  } catch (err) {
    console.error('Exception fetching best sellers:', err);
    return [];
  }
}

// ── Schema.org Generators ──────────────────────────────────────────────────────

/**
 * §3.1 Organization Schema
 */
export function getOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'STELLARA',
    alternateName: 'STELLARA Jewellery',
    foundingDate: '2026',
    founder: { '@type': 'Person', name: 'Muhammad Ahmad Anees' },
    areaServed: 'PK',
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/logo.png`,
    },
    image: `${SITE_URL}/hero.png`,
    description:
      'Stellara is an online destination for artificial and China gold jewellery, offering earrings, pendants and matching sets shipped from Lahore across Pakistan.',
    email: 'jewellerystellara@gmail.com',
    telephone: '+923164934759',
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+923164934759',
        contactType: 'customer service',
        email: 'jewellerystellara@gmail.com',
        areaServed: 'PK',
        availableLanguage: ['en', 'ur'],
      },
    ],
    sameAs: ['https://www.instagram.com/jewellerystellara'],
    hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', merchantReturnLink: SITE_URL + '/refund-policy' },
  };
}

/**
 * §3.2 WebSite Schema
 */
export function getWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: 'STELLARA',
    alternateName: 'STELLARA Jewellery',
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
    inLanguage: 'en-PK',
  };
}

/**
 * §3.3 FAQPage Schema (Shared FAQ text)
 */
export function getFAQSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({question, answer}) => ({
      '@type': 'Question', name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer.replace(/<[^>]+>/g, '') },
    })),
  };
}

/**
 * §3.4 BreadcrumbList Schema
 */
export function getBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': items.at(-1).url + '#breadcrumb',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * §3.5 Product Schema
 */
export function getProductSchema(product) {
  const productUrl = `${SITE_URL}/products/${product.slug}`;
  const price = effectivePrice(product);
  const stock = availability(product);

  const images = imageUrls(product,SITE_URL);

  const colorKeys = product.colors ? Object.keys(product.colors) : [];
  const primaryColor = colorKeys.length > 0 ? colorKeys[0] : null;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${productUrl}#product`,
    name: product.name,
    image: images.length ? images : undefined,
    description:
      product.desc ||
      product.name,
    sku: product.refcode || product.id,
    brand: {
      '@type': 'Brand',
      name: 'STELLARA',
    },

    category: product.slug === 'the-regal-marquise-drops' ? 'Earrings' : product.collectionName || 'Jewellery',
  };

  if (product.specs?.material) schema.material = product.specs.material;

  if (primaryColor) {
    schema.color = primaryColor;
    schema.additionalProperty = [
      {
        '@type': 'PropertyValue',
        name: 'Available Colors',
        value: colorKeys.join(', '),
      },
    ];
  }

  if (product.stone) {
    schema.additionalProperty = [
      ...(schema.additionalProperty || []),
      { '@type': 'PropertyValue', name: 'Stone', value: product.stone },
    ];
  }

  schema.offers = {
    '@type': 'Offer',
    url: productUrl,
    seller: { '@type': 'Organization', '@id': SITE_URL + '/#organization', name: 'STELLARA' },
    priceCurrency: 'PKR',
    price: String(price),
    availability: stock === null ? undefined : stock === 'in_stock'
      ? 'https://schema.org/InStock'
      : 'https://schema.org/OutOfStock',
    itemCondition: 'https://schema.org/NewCondition',
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'PK' },
      shippingRate: { '@type': 'MonetaryAmount', value: deliveryPKR, currency: 'PKR' },
    },
  };

  return schema;
}

/**
 * §3.7 WebPage Schema
 */
export function getWebPageSchema({ title, description, url, type = 'WebPage', primaryImage = null, breadcrumbs }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${url}#${type.toLowerCase()}`,
    url,
    inLanguage: 'en-PK',
    author: { '@id': SITE_URL + '/#organization' },
    publisher: { '@id': SITE_URL + '/#organization' },
    breadcrumb: breadcrumbs ? { '@id': url + '#breadcrumb' } : undefined,
    name: title,
    description: description,
    isPartOf: {
      '@id': `${SITE_URL}/#website`,
    },
    about: {
      '@id': `${SITE_URL}/#organization`,
    },
  };

  if (primaryImage) {
    schema.primaryImageOfPage = {
      '@type': 'ImageObject',
      url: primaryImage,
    };
  }

  return schema;
}

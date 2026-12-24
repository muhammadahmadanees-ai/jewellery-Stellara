import pages from './catalogue.json' with { type: 'json' };

export const origin = 'https://www.jewellerystellara.com';
export function metadataFor(path, name, image = '/hero.png', descriptionOverride = '') {
  const { title, description: fallback } = pages[path] ?? {
    title: String(name || 'Jewellery').replace(/\bstellara\b/ig, '').trim() + ' | STELLARA',
    description: 'Explore ' + name + ' at STELLARA. See jewellery photos, prices in PKR and delivery information for orders across Pakistan.',
  };
  const description = descriptionOverride || fallback;
  const url = origin + path;
  const images = [{ url: image, alt: name || 'STELLARA jewellery' }];
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, images, siteName: 'STELLARA', locale: 'en_PK', type: 'website' },
    twitter: { title, description, images, card: 'summary_large_image' },
  };
}

import {mediaSource} from './variant.js';

export function imageUrls(product,origin) {
  const sources=[product.defaultImg,...(product.images||[]),...Object.values(product.colors||{})];
  const urls=new Set();
  for(const src of sources){
    if(typeof src!=='string'||!src.trim()||!/^https:\/\/|^\/(?!\/)/i.test(src)) continue;
    try {
      const url=new URL(mediaSource(src),origin);
      if(url.protocol==='https:' && !url.username && !url.password) urls.add(url.href);
    } catch {continue}
  }
  return [...urls];
}

const films = new Map([
  ['the-eternal-halo-pendant', {
    file: 'eternal-halo',
    description: 'A close look at the round halo and faceted centre in several colours against burgundy velvet.',
  }],
  ['the-princess-arch-pendant', {
    file: 'princess-arch',
    description: 'A pink arch of geometric stones with a hanging drop, shown from the front and side.',
  }],
]);

export function productVideo(product, origin) {
  const film = films.get(product.slug);
  if (!film) return null;
  const base = new URL('/films/' + film.file, origin).href;
  return {
    '@type': 'VideoObject',
    name: product.name + ' up close',
    description: film.description,
    contentUrl: base + '.mp4',
    thumbnailUrl: base + '.webp',
    uploadDate: '2027-01-01T14:21:00+05:00',
    duration: 'PT10S',
  };
}

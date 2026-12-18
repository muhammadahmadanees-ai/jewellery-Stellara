import mapping from './cdn-map.json' with { type:'json' };
import hero from './hero-media.json' with { type:'json' };

export function mediaSource(src,links=mapping) {
  if(typeof src==='string' && Object.hasOwn(hero.sources,src)) return hero.sources[src];
  if(typeof src!=='string' || !src.includes('/storage/v1/object/public/images/')) return src;
  try {
    const u=new URL(src);
    if(u.search || u.hash) return src;
    const path=u.pathname.split('/').map(p=>encodeURIComponent(decodeURIComponent(p))).join('/');
    return links[u.origin+path] || src;
  } catch { return src; }
}
export function variant(src,width,format='webp') {
  const url=mediaSource(src);
  if(typeof url!=='string' || !/\/stellara-variants\/v1\/[a-f0-9]{64}\/\d+\.webp$/.test(url)) return src;
  return url.replace(/\d+\.webp$/,width+'.'+format);
}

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

// Only configure publicly released clips with their actual publication dates.
const films={};
export function productVideo(product,origin) {
  const film=films[product.slug];
  if(!film?.file || !film.uploadDate || !imageUrls(product,origin).length) return null;
  return {'@type':'VideoObject',name:product.name+' up close',description:film.description,
    contentUrl:new URL('/films/'+film.file,origin).href,thumbnailUrl:imageUrls(product,origin)[0],
    uploadDate:film.uploadDate,duration:'PT6S'};
}

import {digest,widths} from './variants.mjs';
export function legacyKey(path) {
  if(!/^(products|collections)\/[^?#\\]+$/.test(path) ||
     path.split('/').some(piece=>!piece || piece==='.' || piece==='..')) throw Error('Invalid legacy path');
  return path.split('/').map(encodeURIComponent).join('/');
}
export function cataloguePaths(value,origin,paths=new Set()) {
  const prefix=origin.replace(/\/$/,'')+'/storage/v1/object/public/images/';
  if (typeof value==='string') {
    const text=value.trim();
    if (text.startsWith('{') || text.startsWith('[')) return cataloguePaths(JSON.parse(text),origin,paths);
    if (text.startsWith(prefix) && !/[?#]/.test(text)) {
      const path=decodeURIComponent(text.slice(prefix.length));
      if (/^(products|collections)\//.test(path)) {
        legacyKey(path);
        paths.add(path);
      }
    }
  } else if (value && typeof value==='object') {
    for (const item of Object.values(value)) cataloguePaths(item,origin,paths);
  }
  return paths;
}
export async function verifyAsset(db,origin,hash,request=fetch){
  if(!/^[a-f0-9]{64}$/.test(hash)) throw Error('Invalid asset hash');
  const {data,error}=await db.from('image_assets')
    .select('published_url,image_processing_jobs(state),image_variants(path,bytes,checksum)').eq('hash',hash).single();
  if(error || data?.image_processing_jobs?.state!=='ready') throw Error('Job not ready');
  const base=origin+'/storage/v1/object/public/stellara-variants/';
  if(data.published_url!==base+'v1/'+hash+'/960.webp') throw Error('Unexpected published URL');
  for(const width of widths) for(const format of ['webp','avif']){
    const path='v1/'+hash+'/'+width+'.'+format;
    const record=data.image_variants.find(v=>v.path===path);
    if(!record) throw Error('Incomplete variant set');
    const response=await request(base+path,{redirect:'error',signal:AbortSignal.timeout(15000)});
    const policy=response.headers.get('cache-control') || '';
    const ttl=policy.match(/(?:^|,)\s*max-age=(\d+)(?:\s*,|$)/i);
    if(!response.ok || response.headers.get('content-type')?.split(';')[0]!=='image/'+format ||
       /private|no-store|no-cache/i.test(policy) || !ttl || Number(ttl[1])<31536000) throw Error('Unexpected CDN response or cache policy');
    const bytes=Buffer.from(await response.arrayBuffer());
    if(bytes.length!==record.bytes || digest(bytes)!==record.checksum) throw Error('Variant digest mismatch');
  }
  return data.published_url;
}

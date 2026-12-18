import {checked,put} from '../src/lib/mediaServer.js';
import {variants,digest} from './variants.mjs';
export async function processJob(db,job){
  const {hash,token,attempts}=job;
  const finish=patch=>checked(db.from('image_processing_jobs').update(patch).eq('hash',hash).eq('token',token).select().single());
  try {
    if(attempts>4) throw Error('Retry limit');
    const original=await checked(db.storage.from('stellara-originals').download(hash));
    const bytes=Buffer.from(await original.arrayBuffer());
    if(digest(bytes)!==hash) throw Error('Checksum mismatch');
    await variants(bytes,async (row,buffer)=>{
      await put(db,'stellara-variants',row.path,buffer,'image/'+row.format);
      await checked(db.from('image_variants').upsert(row));
    });
    const url=db.storage.from('stellara-variants').getPublicUrl('v1/'+hash+'/960.webp').data.publicUrl;
    await checked(db.from('image_assets').update({published_url:url}).eq('hash',hash));
    await finish({state:'ready',last_error:null});
    return true;
  } catch {
    await finish({state:attempts>=4?'failed':'queued',available_at:new Date(Date.now()+30000*2**attempts).toISOString(),last_error:'Processing failed. Inspect source and storage permissions.'});
    return false;
  }
}

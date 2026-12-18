import {service,checked,put} from '../src/lib/mediaServer.js';
import {bucket,checkBucket,maxReceipt} from '../src/lib/receipts.js';
import {digest} from './variants.mjs';
import sharp from 'sharp';
const origin=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,'');
const apply=process.argv.includes('--copy');
const prefix=origin+'/storage/v1/object/public/images/';
async function run(){
  if(!origin?.startsWith('https://') || (apply && process.env.CONFIRM_RECEIPT_COPY!==origin))
    throw Error('Confirm project');
  const db=service();
  await checkBucket(db);
  let cursor,found=0,copied=0,review=0;
  for(;;){
    let q=db.from('orders').select('id,message').is('receipt_key',null)
      .like('message','%Payment Receipt: %').order('id').limit(100);
    if(cursor)q=q.gt('id',cursor);
    const rows=await checked(q);
    if(!rows.length)break;
    for(const row of rows){
      cursor=row.id;
      found++;
      const url=row.message.match(/^Payment Receipt: (\S+)\r?$/m)?.[1];
      const path=url?.startsWith(prefix)?url.slice(prefix.length):'';
      if(!/^receipts\/[a-zA-Z0-9_-]+\.(jpeg|jpg|png|webp)$/i.test(path)){review++;continue}
      if(!apply)continue;
      try{
        const file=await checked(db.storage.from('images').download(path));
        if(!file.size || file.size>maxReceipt)throw Error();
        const bytes=Buffer.from(await file.arrayBuffer());
        const input=sharp(bytes,{limitInputPixels:20000000,failOn:'warning'});
        const {format,pages}=await input.metadata();
        if(!['jpeg','png','webp'].includes(format)||pages>1)throw Error();
        await input.stats();
        const hash=digest(bytes),key='legacy/'+hash+'.'+format;
        await put(db,bucket,key,bytes,'image/'+format);
        const copy=await checked(db.storage.from(bucket).download(key));
        if(digest(Buffer.from(await copy.arrayBuffer()))!==hash)throw Error();
        await checked(db.from('orders').update({receipt_key:key,message:row.message.replace(url,'Private receipt on file')})
          .eq('id',row.id).eq('message',row.message).is('receipt_key',null).select('id').single());
        copied++;
      }catch{review++}
    }
  }
  console.log({found,copied,review});
  if(review)process.exitCode=1;
}
run().catch(()=>{console.error('Check project, credentials, private receipt migration and storage.');process.exitCode=1});

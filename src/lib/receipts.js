import sharp from 'sharp';
import {Buffer} from 'node:buffer';
import {createHash} from 'node:crypto';
import {checked,put} from './mediaServer.js';

export const bucket='stellara-receipts';
export const maxReceipt=5*1024*1024;
export const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const keyPattern=/^(?:payments|legacy)\/[a-f0-9]{64}\.(?:jpeg|png|webp)$/;
const types=new Set(['image/jpeg','image/png','image/webp']);

export async function checkBucket(db){
  const info=await checked(db.storage.getBucket(bucket));
  if(info?.public!==false || info.id!==bucket)throw Error('Private storage unavailable');
}
export async function validateReceipt(file,attempt){
  if(!uuid.test(attempt)||!types.has(file?.type)||!file.size||file.size>maxReceipt)throw Error('Invalid upload');
  const bytes=Buffer.from(await file.arrayBuffer());
  if(bytes.length!==file.size)throw Error('Invalid length');
  const input=sharp(bytes,{limitInputPixels:20000000,failOn:'warning'});
  const meta=await input.metadata();
  if('image/'+meta.format!==file.type || meta.pages>1 || !meta.width || !meta.height)throw Error('Invalid image');
  // Decode the complete image, discard metadata and trailing data, preserve orientation.
  const clean=await input.rotate().toFormat(meta.format,{quality:95}).toBuffer();
  if(clean.length>maxReceipt)throw Error('Image exceeds storage limit');
  const hash=createHash('sha256').update(attempt).update(clean).digest('hex');
  return {key:'payments/'+hash+'.'+meta.format,bytes:clean,type:file.type};
}
export async function saveReceipt(db,file,attempt){
  const receipt=await validateReceipt(file,attempt);
  await checkBucket(db);
  await put(db,bucket,receipt.key,receipt.bytes,receipt.type);
  return receipt.key;
}
export async function receiptAccess(request,authorize){
  const db=await authorize(request);
  const reject=status=>new Response(null,{status,headers:{'Cache-Control':'private, no-store'}});
  if(!db)return reject(403);
  const {orderId}=await request.json();
  if(typeof orderId!=='string'||!uuid.test(orderId))return reject(400);
  const order=await checked(db.from('orders').select('receipt_key').eq('id',orderId).maybeSingle());
  if(!keyPattern.test(order?.receipt_key))return reject(404);
  await checkBucket(db);
  const {signedUrl}=await checked(db.storage.from(bucket).createSignedUrl(order.receipt_key,60));
  if(new URL(signedUrl).origin!==new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin)return reject(503);
  return Response.json({signedUrl},{headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
}

import {Buffer} from 'node:buffer';
import {createHash, randomBytes} from 'node:crypto';
import sharp from 'sharp';

export const digest = token => createHash('sha256').update(token).digest('hex');
export const validToken = token => typeof token==='string' && /^[a-f0-9]{64}$/.test(token);
export const validReview = (rating,body) => Number.isInteger(rating) && rating>=1 && rating<=5 &&
  typeof body==='string' && body.trim().length>=3 && body.length<=1200;
export const eligible = (order, productId) => !!productId && order?.type?.startsWith('Cart Order (')===true && order.status==='delivered' && order.product_id===productId;
export function invitation(order) {
  if(!eligible(order,order?.product_id)) return null;
  const token=randomBytes(32).toString('hex');
  return {token,row:{order_id:order.id,product_id:order.product_id,token_hash:digest(token),
    expires_at:new Date(Date.now()+30*86400000).toISOString()}};
}
export async function cleanPhoto(file) {
  if(!file?.size) return null;
  if(file.size>3000000) throw Error('size');
  const pipeline=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25000000});
  const info=await pipeline.metadata();
  if(!['jpeg','png','webp'].includes(info.format) || info.pages>1) throw Error('format');
  const bytes=await pipeline.rotate().resize(800,800,{fit:'inside',withoutEnlargement:true}).webp({quality:78}).toBuffer();
  if(bytes.length>375000) throw Error('size');
  return bytes.toString('base64');
}
export function aggregate(rows) {
  if(!rows.length) return undefined;
  return {'@type':'AggregateRating',ratingValue:Number((rows.reduce((sum,r)=>sum+r.rating,0)/rows.length).toFixed(2)),reviewCount:rows.length};
}

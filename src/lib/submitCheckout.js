import {Buffer} from 'node:buffer';
import {saveReceipt,uuid} from './receipts.js';
import {deliveryPKR} from './shipping.js';
import {quote} from './quote.js';
import {checked} from './mediaServer.js';

export async function submitCheckout(db,raw,file){
  if(typeof raw!=='string'||Buffer.byteLength(raw)>65536)throw Error('Invalid request');
  const {attempt,lines,total,notes=''}=JSON.parse(raw);
  if(typeof attempt!=='string'||!uuid.test(attempt)||!Array.isArray(lines)||!lines.length||
     lines.length>100||!Number.isFinite(total)||total<=0||typeof notes!=='string'||notes.length>1500)throw Error('Invalid basket');
  const confirmation='#'+attempt.slice(0,8).toUpperCase();
  const fields=['name','email','phone','city','address'];
  const rows=lines.map(row=>{
    if(!fields.every(k=>typeof row[k]==='string'&&row[k].trim()&&row[k].length<2048&&row[k]===lines[0][k])||
       typeof row.product_id!=='string'||!uuid.test(row.product_id)||!/^[1-9]\d{0,2}$/.test(row.quantity)||
       typeof (row.selection??'')!=='string'||(row.selection?.length||0)>256||
       [...fields.map(k=>row[k]),row.selection,notes].some(v=>/[<>\0]/.test(v||'')))throw Error('Invalid order');
    return {...Object.fromEntries(fields.map(k=>[k,row[k]])),product_id:row.product_id,
      quantity:String(row.quantity),selection:row.selection||'',colour:row.selection?.match(/^Color: ([^|]+)/)?.[1].trim()||null,
      collection:typeof row.collection==='string'?row.collection.replace(/[<>]/g,'').slice(0,256):'',
      type:'Cart Order ('+confirmation+')',
      message:['Confirmation: '+confirmation,'Payment Method: SadaPay / Bank Transfer (Advance Payment)',
        'Shipping Charge: Rs. '+deliveryPKR,'Notes: '+(notes.replace(/[\r\n]+/g,' ')||'None')].join('\n')};
  });
  const products=await checked(db.from('client_products').select('id,price,discount_price,img,stock').in('id',rows.map(r=>r.product_id)));
  const items=rows.map(r=>({id:r.product_id,quantity:Number(r.quantity),size:r.selection}));
  // A committed retry must still work after the last unit sells.
  const prior=await checked(db.from('checkout_attempts').select('id').eq('id',attempt).maybeSingle());
  if(!prior && quote(items,products).total!==total)throw Error('Changed quote');
  const key=await saveReceipt(db,file,attempt);
  const created=await checked(db.rpc('stellara_private_checkout',{attempt,lines:rows.map(row=>({...row,receipt_key:key})),expected:total,delivery:deliveryPKR}));
  if(typeof created!=='boolean')throw Error('Invalid transaction response');
  return created;
}

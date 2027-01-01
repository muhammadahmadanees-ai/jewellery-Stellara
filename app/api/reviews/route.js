import {Buffer} from 'node:buffer';
import {admin,checked,service} from '../../../src/lib/mediaServer';
import {cleanPhoto,digest,eligible,invitation,validReview,validToken} from '../../../src/lib/reviews';

const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
const fail=(status=400)=>reply({error:true},status);
const table=db=>db.from('product_reviews');
const orderFor=(db,id)=>checked(db.from('orders').select('id,status,type,product_id').eq('id',id).maybeSingle());

async function manage(request,{action,id,offset=0}) {
  const db=await admin(request);
  if(!db) return fail(403);
  if(action==='list' && Number.isSafeInteger(offset) && offset>=0) {
    return reply(await checked(table(db).select('id,status,body,rating,photo,products(name)')
      .neq('status','invited').order('submitted_at',{ascending:false}).range(offset,offset+5)));
  }
  if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id)) return fail();
  if(action==='invite') {
    const invite=invitation(await orderFor(db,id));
    if(!invite) return fail(409);
    const old=await checked(table(db).select('id').eq('order_id',id).maybeSingle());
    if(old) {
      const updated=await checked(table(db).update(invite.row).eq('id',old.id).eq('status','invited').select('id').maybeSingle());
      if(!updated) return fail(409);
    } else await checked(table(db).insert(invite.row));
    return reply({token:invite.token});
  }
  if(['approved','rejected'].includes(action)){
    const updated=await checked(table(db).update({status:action}).eq('id',id).neq('status','invited').select('id').maybeSingle());
    return updated?reply({ok:true}):fail(409);
  }
  return fail();
}

export async function POST(request) {
  const type=request.headers.get('content-type')||'';
  const size=Number(request.headers.get('content-length'));
  if(request.headers.get('origin')!==new URL(request.url).origin || !(size>0 && size<=3100000)) return fail();
  try {
    if(type.startsWith('application/json') && size<2048) {
      const data=await request.json();
      if(data.action!=='lookup') return await manage(request,data);
      if(!validToken(data.token)) return fail();
      const review=await checked(table(service()).select('products(name)').eq('token_hash',digest(data.token))
        .eq('status','invited').gt('expires_at',new Date().toISOString()).maybeSingle());
      return review?.products?.name?reply({name:review.products.name}):fail(410);
    }
    if(!type.startsWith('multipart/form-data')) return fail();
    const form=await request.formData();
    const token=form.get('token'),rating=Number(form.get('rating')),body=form.get('body');
    if(!validToken(token)||!validReview(rating,body)||form.get('consent')!=='yes') return fail();
    const db=service();
    const match=q=>q.eq('token_hash',digest(token)).eq('status','invited').gt('expires_at',new Date().toISOString());
    const row=await checked(match(table(db).select('id,order_id,product_id')).maybeSingle());
    if(!row || !eligible(await orderFor(db,row.order_id),row.product_id)) return fail(410);
    let photo;
    try {photo=await cleanPhoto(form.get('photo'))} catch {return fail(422)}
    const saved=await checked(match(table(db).update({rating,body:body.trim(),photo,token_hash:null,
      status:'pending',submitted_at:new Date().toISOString()})).eq('id',row.id).select('id').maybeSingle());
    return saved?reply({ok:true}):fail(410);
  } catch {return fail(503)}
}

export async function GET(request) {
  const id=new URL(request.url).searchParams.get('id');
  if(!id || !/^[a-f0-9-]{36}$/i.test(id)) return fail(404);
  try {
    const row=await checked(table(service()).select('photo').eq('id',id).eq('status','approved').maybeSingle());
    if(!row?.photo) return fail(404);
    return new Response(Buffer.from(row.photo,'base64'),{headers:{
      'Content-Type':'image/webp','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex'
    }});
  }catch{return fail(503)}
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {readFileSync} from 'node:fs';
import {admin} from '../src/lib/mediaServer.js';
import {validateReceipt,receiptAccess,bucket,maxReceipt,saveReceipt} from '../src/lib/receipts.js';
import {submitCheckout} from '../src/lib/submitCheckout.js';
import {getFAQSchema} from '../src/lib/data.js';
import {returnCourier} from '../src/lib/faq.js';

const origin='https://isolated.example';
const id=randomUUID(), staff=randomUUID(),customer=randomUUID();
Object.assign(process.env,{STELLARA_ADMIN_IDS:staff,NEXT_PUBLIC_SUPABASE_URL:origin,SUPABASE_SERVICE_ROLE_KEY:'test-only'});
const bytes=await sharp({create:{width:20,height:15,channels:3,background:'red'}}).png().toBuffer();
const file=new File([bytes],'private.png',{type:'image/png'});
const attempt=randomUUID();
const key='payments/'+'a'.repeat(64)+'.png';
function fixture(){
  const objects=new Map(),orders=new Map(),calls=[];
  const db={objects,orders,calls,stock:2,public:false,member:true,
    auth:{getUser:async token=>({data:{user:token==='staff'?{id:staff}:token==='customer'?{id:customer}:null}})},
    storage:{
      getBucket:async name=>({data:{public:db.public,id:name}}),
      from(name){
        assert.equal(name,bucket);
        return {
          upload:async(k,b,options)=>{
            assert.equal(options.cacheControl,'0');
            assert.equal(options.upsert,false);
            if(objects.has(k))return {error:{statusCode:409}};
            objects.set(k,b);
            return {};
          },
          download:async k=>({data:new Blob([objects.get(k)])}),
          createSignedUrl:async(path,ttl)=>{calls.push({path,ttl});return {data:{signedUrl:origin+'/temporary'}}}
        };
      }
    },
    from(table){
      let value;
      return {select(){return this},eq(k,v){value=v;return this},
        in:async()=>({data:[{id,price:600,discount_price:500,stock:db.stock}]}),
        maybeSingle:async()=>{
          if(table==='stellara_admins')return {data:db.member?{user_id:value}:null};
          if(table==='orders')return {data:value===id?{receipt_key:db.key||key}:null};
          if(table==='checkout_attempts')return {data:orders.has(value)?{id:value}:null};
          throw Error('Unexpected query');
        }};
    },
    async rpc(name,args){
      assert.equal(name,'stellara_private_checkout');
      const old=orders.get(args.attempt);
      if(old)return JSON.stringify(old)===JSON.stringify(args)?{data:false}:{error:Error('Conflict')};
      if(db.fail)return {error:Error('Simulated rollback')};
      orders.set(args.attempt,args);
      db.stock-=Number(args.lines[0].quantity);
      return {data:true};
    }
  };
  return db;
}
function read(db,token,orderId=id){
  const req=new Request(origin+'/api/receipts',{method:'POST',headers:token?{authorization:'Bearer '+token}:{},body:JSON.stringify({orderId,key:'other'})});
  return receiptAccess(req,r=>admin(r,()=>db));
}
test('simulated anonymous, customer, invalid and revoked sessions cannot sign receipts',async()=>{
  const db=fixture();
  for(const token of [null,'customer','invalid'])assert.equal((await read(db,token)).status,403);
  db.member=false;
  assert.equal((await read(db,'staff')).status,403);
  assert.equal(db.calls.length,0);
});
test('authorised staff can sign only a known order key for 60 seconds',async()=>{
  const db=fixture();
  assert.equal((await read(db,'staff',randomUUID())).status,404);
  assert.equal((await read(db,'staff','../invalid')).status,400);
  db.key='../../other';
  assert.equal((await read(db,'staff')).status,404);
  db.key=key;
  const res=await read(db,'staff');
  assert.equal(res.status,200);
  assert.match(res.headers.get('cache-control'),/no-store/);
  assert.deepEqual(db.calls,[{path:key,ttl:60}]);
});
test('fail closed on public storage, oversized, malformed and disguised receipts',async()=>{
  const db=fixture();db.public=true;
  await assert.rejects(read(db,'staff'));
  await assert.rejects(saveReceipt(db,file,attempt));
  assert.equal(db.objects.size,0);
  for(const f of [null,{type:'image/png',size:maxReceipt+1},new File([bytes],'x',{type:'image/jpeg'}),new File(['text'],'x',{type:'image/png'}),new File([bytes],'x',{type:'image/svg+xml'})])
    await assert.rejects(validateReceipt(f,attempt));
});
const line={product_id:id,name:'Test',email:'a@example.org',city:'Test',address:'Test',phone:'123',quantity:'2',message:'spoofed',receipt_key:'other'};
const raw=JSON.stringify({attempt,total:1100,lines:[line]});
test('isolated checkout reserves once, retries after sellout and ignores client receipt fields',async()=>{
  const db=fixture();
  assert.equal(await submitCheckout(db,raw,file),true);
  assert.equal(await submitCheckout(db,raw,file),false);
  assert.equal(db.stock,0);
  assert.equal(db.objects.size,1);
  const saved=db.orders.get(attempt);
  assert.equal(saved.delivery,100);
  assert.ok(db.objects.has(saved.lines[0].receipt_key));
  assert.doesNotMatch(saved.lines[0].message,/spoofed|https?:/);
  await assert.rejects(submitCheckout(db,raw.replace('1100','1000'),file));
});
test('isolated checkout rejects price changes and handles a failed transaction without double upload',async()=>{
  const db=fixture();
  await assert.rejects(submitCheckout(db,raw.replace('1100','1000'),file));
  assert.equal(db.objects.size,0);
  db.fail=true;
  await assert.rejects(submitCheckout(db,raw,file));
  assert.equal(db.stock,2);assert.equal(db.orders.size,0);
  db.fail=false;
  assert.equal(await submitCheckout(db,raw,file),true);
  assert.equal(db.objects.size,1);
});
test('courier reimbursement is shared with FAQ schema and checkout contains no public receipt link',()=>{
  assert.ok(getFAQSchema().mainEntity.some(q=>q.acceptedAnswer.text===returnCourier));
  const checkout=readFileSync('app/checkout/page.jsx','utf8');
  assert.doesNotMatch(checkout,/getPublicUrl|\.from\('orders'\)|receiptUrl/);
  const sql=readFileSync('supabase/migrations/202612170001_private_receipts.sql','utf8');
  assert.equal(sql.match(/commit;/g).length,1);
  assert.match(sql,/for update;/i);
  assert.match(sql,/receipt_key\)\s+values/);
});

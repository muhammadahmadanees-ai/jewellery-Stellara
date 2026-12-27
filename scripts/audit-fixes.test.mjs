import test from 'node:test';import assert from 'node:assert/strict';
import {cartQuoteKey,requestCartQuote} from '../src/lib/checkoutQuote.js';
import {track,trackContact,trackLead,contactChannel} from '../src/lib/analytics.js';
import {submitInquiry} from '../src/lib/inquiry.js';
const cart=[{product:{id:'p1',name:'Example',price:1200},quantity:1,size:'Color: Red'}];
test('quote verifies line prices and total, no PII in request',async()=>{
 const key=cartQuoteKey(cart);
 const response=await requestCartQuote(key,1300,{fetcher:async(url,init)=>{
  assert.deepEqual(JSON.parse(init.body),[{id:'p1',size:'Color: Red',quantity:1}]);
  return {ok:true,json:async()=>({lines:[{id:'p1',quantity:1,price:1200}],total:1300})};
 }});assert.equal(response,1300);
 for(const r of [{ok:false,status:409},{ok:false,status:503},{ok:true,json:async()=>({total:1300,lines:[{id:'p1',quantity:1,price:1100}]})}])
  await assert.rejects(requestCartQuote(key,1300,{fetcher:async()=>r}));
 assert.notEqual(key,cartQuoteKey([{...cart[0],quantity:2}]));
});
test('consent gated analytics, one order_submitted not purchase, no PII',()=>{
 const calls=[];const cache=new Map();
 globalThis.window={stellaraAnalyticsConsent:false,gtag:(...v)=>calls.push(v),location:{origin:'https://example.com',pathname:'/checkout',search:'?name=PRIVATE'},sessionStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)}};
 try{
 const details={transaction_id:'12345678-1234-1234-1234-123456789abc',shipping:100,email:'private@example.com'};
 trackContact('whatsapp');trackLead();track('order_submitted',cart,details);assert.equal(calls.length,0);
 window.stellaraAnalyticsConsent=true;
 track('purchase',cart,details);track('order_submitted',cart,details);track('order_submitted',cart,details);trackContact('whatsapp');trackContact('private@example.com');trackLead();
 assert.deepEqual(calls.map(v=>v[1]),['order_submitted','contact_click','generate_lead']);
 assert.equal(calls[0][2].transaction_id,details.transaction_id);assert.equal(calls[0][2].shipping,100);assert.equal(calls[0][2].value,1200);assert.ok(!JSON.stringify(calls).includes('private'));
 assert.equal(contactChannel('https://wa.me/123?text=private'),'whatsapp');assert.equal(contactChannel('mailto:private@example.com'),'email');assert.equal(contactChannel('tel:+123'),'call');assert.equal(contactChannel('https://untrusted.test/wa.me'),null);
 }finally{delete globalThis.window;}
});
test('inquiry provider failure does not log or signal success; copy error surfaced separately',async()=>{
 let saved=0;
 const copy=async()=>{saved++;return {error:{message:'DB failure'}}};
 await assert.rejects(submitInquiry(new FormData(),{fetcher:async()=>({ok:true,json:async()=>({success:false})}),saveCopy:copy}));
 assert.equal(saved,0);
 assert.deepEqual(await submitInquiry(new FormData(),{fetcher:async()=>({ok:true,json:async()=>({success:true})}),saveCopy:copy}),{copySaved:false});
 assert.equal(saved,1);
});

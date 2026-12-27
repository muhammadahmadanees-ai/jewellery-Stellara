import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {quote} from '../src/lib/quote.js';
import {canAdd} from '../src/lib/basket.js';
import {variant} from '../src/lib/variant.js';
import {inspect,variants,digest,widths} from './variants.mjs';
import {track} from '../src/lib/analytics.js';
import {getProductSchema} from '../src/lib/data.js';
import {admin} from '../src/lib/mediaServer.js';
import {slugify} from '../src/lib/slug.js';

const p={id:'a',name:'Piece',price:2500,discount_price:2000,stock:3,img:JSON.stringify({colors:{Red:'a',Blue:'b'},colorStock:{Red:1,Blue:3}})};
const line={id:'a',quantity:1,size:'Color: Red | Size: M',price:1};
test('server ignores supplied prices and charges delivery once',()=>{
  assert.equal(quote([line],[p]).total,2100);
  assert.equal(quote([line,{...line,size:'Color: Blue',quantity:2}],[p]).total,6100);
});
test('unknown product and invalid quantities fail',()=>{
  for(const quantity of [0,-1,null,'1',1.1,1000]) assert.throws(()=>quote([{...line,quantity}],[p]));
  assert.throws(()=>quote([line],[{...p,stock:null}]),/Unavailable/);
  assert.throws(()=>quote([line],[]));
  assert.throws(()=>quote([],[p]));
});
test('duplicate lines cannot bypass variant or product limits',()=>{
  assert.throws(()=>quote([line,line],[p]));
  assert.throws(()=>quote([line,{...line,size:'Color: Blue',quantity:3}],[p]));
  assert.throws(()=>quote([{...line,size:'Color: Green'}],[p]));
});
test('cart quantities respect other sizes and colours',()=>{
  const cart=[{product:p,size:line.size,quantity:1}];
  assert.equal(canAdd(cart,p,'Color: Red',1),false);
  assert.equal(canAdd(cart,p,'Color: Blue',2),true);
  assert.equal(canAdd(cart,p,'Color: Blue',3),false);
});
test('stock ambiguity is never advertised as available',()=>{
  for(const stock of [null,undefined,-1,'unknown','',1.5]) assert.equal(getProductSchema({...p,slug:'piece',stock}).offers.availability,undefined);
  assert.match(getProductSchema({...p,slug:'piece',stock:0}).offers.availability,/OutOfStock$/);
});
test('derived URLs only rewrite immutable media paths',()=>{
  const base='/stellara-variants/v1/'+'a'.repeat(64)+'/';
  assert.equal(variant(base+'960.webp',160,'avif'),base+'160.avif');
  assert.equal(variant('/legacy.png',160),'/legacy.png');
});
test('invalid image content rejected',async()=>{
  await assert.rejects(inspect(Buffer.from('<svg/>')));
  await assert.rejects(inspect(Buffer.alloc(0)));
  await assert.rejects(inspect(Buffer.alloc(21000000)));
});
test('all slots are valid, deterministic and leave source intact',async()=>{
  const image=readFileSync('public/logo.png'),key=digest(image),paths=new Set();
  await variants(image,async(row,bytes)=>{
    assert.equal(row.hash,key);
    assert.equal(digest(bytes),row.checksum);
    assert.ok(row.width<=row.slot);
    paths.add(row.path);
  });
  assert.equal(paths.size,widths.length*2);
  assert.equal(digest(image),key);
});
test('worker surfaces failed writes',async()=>{
  await assert.rejects(variants(readFileSync('public/logo.png'),async()=>{throw Error('write failed')}),/write failed/);
});
test('unauthenticated media calls are denied',async()=>assert.equal(await admin(new Request('https://example.org')),null));
test('analytics requires consent and excludes customer information',()=>{
  const events=[];
  global.window={gtag:(...a)=>events.push(a)};
  const cart=[{product:p,quantity:1,email:'redacted'}];
  track('add_to_cart',cart);
  assert.equal(events.length,0);
  window.stellaraAnalyticsConsent=true;
  track('add_to_cart',cart);
  assert.equal(events.length,1);
  assert.ok(!JSON.stringify(events).includes('redacted'));
  track('purchase',cart,{shipping:100,transaction_id:'12345678-1234-1234-1234-123456789abc'});
  assert.equal(events.length,1);
  track('order_submitted',cart,{shipping:100,transaction_id:'12345678-1234-1234-1234-123456789abc',email:'private-email',receipt:'private-receipt'});
  assert.equal(events.length,2);
  assert.equal(events[1][2].shipping,100);
  assert.doesNotMatch(JSON.stringify(events),/private-/);
  delete global.window;
});
test('guide publication state, links and slug uniqueness',()=>{
  const guides=JSON.parse(readFileSync('src/lib/guides.json'));
  const pages=JSON.parse(readFileSync('src/lib/catalogue.json'));
  assert.equal(new Set(guides.map(g=>g['Proposed path'])).size,14);
  for(const g of guides){
    assert.ok(pages[g.Product]);
    if(g.status==='draft') assert.ok(g.sections?.length);
  }
  assert.equal(slugify(' The Silver Halo Studs '),'the-silver-halo-studs');
});
test('published guide links and images resolve to the verified catalogue',()=>{
  const guides=JSON.parse(readFileSync('src/lib/guides.json'));
  const pages=JSON.parse(readFileSync('src/lib/catalogue.json'));
  const images=new Set(Object.values(JSON.parse(readFileSync('src/lib/cdn-map.json'))).map(url=>url.replace('/960.webp','/640.webp')));
  const active=guides.filter(g=>['ready','published'].includes(g.status));
  for(const guide of active){
    assert.ok(guide.related.every(path=>active.some(other=>other!==guide && other['Proposed path']===path)));
    if(guide.status!=='published') continue;
    assert.ok(pages[guide.Hub] && pages[guide.Product]);
    assert.ok(images.has(guide.image));
    assert.ok(guide.sections.length>=4);
    assert.ok(guide['Description draft'].endsWith('.'));
  }
});

test('collection copy trims pasted quotes and preserves internal punctuation', async () => {
  const {cleanCollectionDescription: clean} = await import('../src/lib/collectionDescription.js');
  assert.equal(clean('  “  Studs  and\n drops. ”  '), 'Studs and drops.');
  assert.equal(clean('"A matching set.'), 'A matching set.');
  assert.equal(clean('  "A "halo" design." '), 'A "halo" design.');
  assert.equal(clean("A jeweller’s choice."), "A jeweller’s choice.");
  assert.equal(clean(null), '');
});


test('payment instructions are clear while checkout stays fail-closed',()=>{
  const copyPaths=['src/components/JewelleryShoppingGuide.jsx','src/components/Hero.jsx','src/lib/faq.js','src/components/TermsModal.jsx','app/artificial-jewellery-lahore/page.jsx','src/lib/guides.json'];
  for(const path of copyPaths){
    const content=readFileSync(path,'utf8');
    assert.doesNotMatch(content,/when secure checkout is available/i);
    assert.match(content,/SadaPay or bank transfer/i);
  }
  const checkout=readFileSync('app/checkout/page.jsx','utf8');
  assert.match(checkout,/Ordering is temporarily paused/);
  assert.match(checkout,/Confirm your cart and upload the matching receipt/);
  assert.match(checkout,/!confirmed \?/);
  assert.match(checkout,/disabled=\{!enabled \|\| status === 'sending' \|\| !canSubmit\}/);
  assert.match(readFileSync('app/api/checkout/route.js','utf8'),/NEXT_PUBLIC_ATOMIC_CHECKOUT!=='enabled'\)return new Response\(null,\{status:503\}\)/);
});

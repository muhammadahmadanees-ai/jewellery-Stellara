import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';
import {put} from '../src/lib/mediaServer.js';
import {cataloguePaths,legacyKey,verifyAsset} from './media-manifest.mjs';
import {mediaSource,variant} from '../src/lib/variant.js';
import {digest,variants} from './variants.mjs';
const origin='https://catalogue.example';
const prefix=origin+'/storage/v1/object/public/';
const source=fs.readFileSync('public/hero.png');
const hash=digest(source);
const url=prefix+'stellara-variants/v1/'+hash+'/960.webp';
test('homepage files use the current source digest and valid slots',()=>{
  for(const width of [400,640,960,1280]) for(const type of ['webp','avif']){
    const path=variant('/hero.png',width,type);
    assert.ok(path.includes(hash));
    assert.ok(fs.statSync('public'+path).size>0);
  }
});
test('only mapped public catalogue objects are rewritten',()=>{
  const key=prefix+'images/'+legacyKey('products/drop set.jpg');
  const map={[key]:url};
  assert.equal(mediaSource(key.replace('%20',' '),map),url);
  assert.equal(mediaSource(key+'?token=x',map),key+'?token=x');
  assert.equal(mediaSource(key,{}),key);
  for(const unsafe of ['receipts/private.png','products/../private.png','orders/a.png']) assert.throws(()=>legacyKey(unsafe));
});
test('verification requires a complete set of cacheable, uncorrupted variants',async()=>{
  const files=new Map(),rows=[];
  await variants(source,async(row,buffer)=>{
    rows.push(row); files.set(prefix+'stellara-variants/'+row.path,buffer);
  });
  const data={published_url:url,image_processing_jobs:{state:'ready'},image_variants:rows};
  const db={from:()=>db,select:()=>db,eq:()=>db,single:async()=>({data})};
  const respond=(ttl,corrupt=false)=>async path=>new Response(corrupt?'broken':files.get(path),{headers:{
    'content-type':'image/'+path.split('.').at(-1),'cache-control':'public, max-age='+ttl
  }});
  assert.equal(await verifyAsset(db,origin,hash,respond(31536000)),url);
  assert.equal(files.size,16);
  await assert.rejects(verifyAsset(db,origin,hash,respond(60)),/cache policy/);
  await assert.rejects(verifyAsset(db,origin,hash,respond(31536000,true)),/digest/);
  rows.shift();
  await assert.rejects(verifyAsset(db,origin,hash,respond(31536000)),/Incomplete/);
  data.image_processing_jobs.state='queued';
  await assert.rejects(verifyAsset(db,origin,hash,respond(31536000)),/not ready/);
});

test('local originals have complete, decodable, correctly sized derivatives',async()=>{
  for(const name of ['hero','earrings_grid','necklaces_grid','zircon_pendant_set_cover','logo']){
    const src='/'+name+'.png';
    const original=fs.readFileSync('public'+src);
    const {width}=await sharp(original).metadata();
    for(const slot of [32,160,240,400,640,960,1280,1920]) for(const format of ['webp','avif']){
      const path=variant(src,slot,format);
      assert.equal(path,'/stellara-variants/v1/'+digest(original)+'/'+slot+'.'+format);
      const image=sharp('public'+path);
      const meta=await image.metadata();
      assert.equal(meta.format,format==='avif'?'heif':'webp');
      assert.equal(meta.width,Math.min(slot,width));
      await image.raw().toBuffer();
    }
  }
});
test('migration only selects public catalogue paths and deduplicates nested values',()=>{
  const photo=prefix+'images/products/drop%20set.jpg';
  const input=JSON.stringify({images:[photo,photo+'?token=abc',photo+'#test',prefix+'images/receipts/a.jpg'],colors:{red:photo}});
  assert.deepEqual([...cataloguePaths(input,origin)],['products/drop set.jpg']);
  assert.equal(cataloguePaths(photo+'?token=x',origin).size,0);
  assert.throws(()=>cataloguePaths(prefix+'images/products/%2e%2e/a',origin));
});
test('immutable storage conflicts require identical bytes',async()=>{
  const bucket={upload:async()=>({error:{statusCode:409}}),download:async()=>({data:new Blob(['same'])})};
  const save=bytes=>put({storage:{from:()=>bucket}},'stellara-variants','path',Buffer.from(bytes),'image/webp');
  await save('same');
  await assert.rejects(save('other'),/differs/);
});

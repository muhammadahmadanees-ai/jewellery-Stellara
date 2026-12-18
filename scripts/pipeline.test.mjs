import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {inspect} from './variants.mjs';
import {enqueue} from '../src/lib/mediaServer.js';
import {processJob} from './process-job.mjs';
import {quote} from '../src/lib/quote.js';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';

test('isolated replacement, immutable originals, partial writes, retries and terminal failures',async()=>{
  const files=new Map(),assets=new Map(),jobs=new Map(),rows=new Map();
  let fail=true;
  const db={
    storage:{from:bucket=>({
      upload:async(key,bytes,opts)=>{
        const path=bucket+'/'+key;
        assert.equal(opts.upsert,false);
        if(files.has(path))return {error:{statusCode:409}};
        if(fail && key.endsWith('/240.webp'))return {error:{statusCode:500}};
        files.set(path,bytes);
        return {};
      },
      download:async key=>({data:new Blob([files.get(bucket+'/'+key)])}),
      getPublicUrl:path=>({data:{publicUrl:'https://example.com/'+bucket+'/'+path}})
    })},
    from(table){
      const map={image_assets:assets,image_processing_jobs:jobs,image_variants:rows}[table];
      return {
        upsert:async(row,opts)=>{
          const key=row.path||row.hash;
          if(!opts?.ignoreDuplicates||!map.has(key))map.set(key,{...row});
          return {};
        },
        update(patch){
          let item;
          return {eq(k,v){
            if(k==='hash')item=map.get(v);
            if(k==='token')assert.equal(item.token,v);
            Object.assign(item,patch);
            return this;
          },select(){return this},single(){return {data:item}}};
        }
      };
    }
  };
  async function upload(background){
    const bytes=await sharp({create:{width:64,height:48,channels:3,background}}).png().toBuffer();
    const info=await inspect(bytes);
    await enqueue(db,info,bytes,'image/png');
    assert.deepEqual(files.get('stellara-originals/'+info.hash),bytes);
    return jobs.get(info.hash);
  }
  const job=await upload('red');
  assert.equal(await upload('red'),job);
  assert.equal(await processJob(db,Object.assign(job,{token:'a',attempts:1})),false);
  assert.equal(job.state,'queued');
  assert.ok(Date.parse(job.available_at)>Date.now());
  assert.equal(assets.get(job.hash).published_url,undefined);
  fail=false;
  assert.ok(await processJob(db,Object.assign(job,{token:'b',attempts:2})));
  assert.equal(job.state,'ready');
  assert.equal(rows.size,16);
  const old=assets.get(job.hash).published_url;
  const replacement=await upload('blue');
  assert.ok(await processJob(db,Object.assign(replacement,{token:'c',attempts:1})));
  assert.notEqual(assets.get(replacement.hash).published_url,old);
  assert.equal(assets.get(job.hash).published_url,old);
  assert.equal(files.size,34);
  const broken=await upload('green');
  files.set('stellara-originals/'+broken.hash,Buffer.from('damaged'));
  assert.equal(await processJob(db,Object.assign(broken,{token:'d',attempts:4})),false);
  assert.equal(broken.state,'failed');
});

test('fixture dry run matches the migration manifest and refuses uploads',{skip:!fs.existsSync('scratch/fixture.json')},()=>{
  const run=(...args)=>spawnSync(process.execPath,['scripts/migrate-images.mjs','--fixture',...args],{encoding:'utf8',env:{...process.env,NEXT_PUBLIC_SUPABASE_URL:'https://demctbygmsrlycyaewwy.supabase.co'}});
  const result=run();
  assert.equal(result.status,0);
  const paths=result.stdout.trim().split(/\r?\n/).slice(1);
  const csv=fs.readFileSync('STELLARA-transformation/Images/REMOTE-MIGRATION-MANIFEST.csv','utf8').trim().split('\n').slice(1);
  assert.equal(paths.length,40);
  assert.deepEqual(paths.sort(),csv.map(line=>line.split('"')[3]).sort());
  assert.match(run('--enqueue').stderr,/read only/);
});

test('checkout rejects corrupt prices, invalid inventory and aggregate overselling',()=>{
  const line={id:'abc',quantity:2};
  const item={id:'abc',stock:3,price:500};
  assert.throws(()=>quote([line,line],[item]));
  assert.throws(()=>quote([line],[{...item,discount_price:600}]));
  assert.throws(()=>quote([line],[{...item,stock:'unknown'}]));
  assert.equal(quote([{...line,price:1}],[item]).total,1100);
});

test('dialog handles Tab, Shift+Tab, Escape, hidden controls and focus return in a simulated DOM',async()=>{
  const {registerHooks}=await import('node:module');
  const hooks=registerHooks({resolve(specifier,context,next){
    if(specifier==='react' && context.parentURL?.endsWith('/useDialog.js')){
      return {url:'data:text/javascript,export function useEffect(fn){globalThis.cleanupDialog=fn()}',shortCircuit:true};
    }
    return next(specifier,context);
  }});
  let listener,closed=0,prevented=0;
  const button=visible=>({focus(){globalThis.document.activeElement=this},getClientRects:()=>visible?[{}]:[]});
  const opener=button(true),first=button(true),last=button(true);
  globalThis.document={activeElement:opener,addEventListener(k,f){listener=f},removeEventListener(k,f){assert.equal(listener,f);listener=null}};
  try{
    const {useDialog}=await import('../src/components/useDialog.js');
    useDialog({current:{querySelectorAll:()=>[button(false),first,last,button(false)]}},true,()=>closed++);
    assert.equal(document.activeElement,first);
    const press=(key,shiftKey=false)=>listener({key,shiftKey,preventDefault(){prevented++}});
    press('Tab',true);
    assert.equal(document.activeElement,last);
    press('Tab');
    assert.equal(document.activeElement,first);
    assert.equal(prevented,2);
    press('Escape');
    assert.equal(closed,1);
    globalThis.cleanupDialog();
    assert.equal(document.activeElement,opener);
    assert.equal(listener,null);
  }finally{
    hooks.deregister();
    delete globalThis.document;
    delete globalThis.cleanupDialog;
  }
});

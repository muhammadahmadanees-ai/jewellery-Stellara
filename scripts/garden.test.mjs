import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenTarget} from '../src/lib/gardenRoutes.mjs';
import {line} from '../src/lib/boxLine.js';
import {canAdd} from '../src/lib/basket.js';
import pages from '../src/lib/catalogue.json' with {type:'json'};
import guides from '../src/lib/guides.json' with {type:'json'};

test('Garden links preserve customer paths and cannot redirect outside the shop',()=>{
  const urls=new Set([...Object.keys(pages),...guides.filter(g=>['ready','published'].includes(g.status)).map(g=>g['Proposed path'])]);
  for(const path of urls) assert.equal(gardenTarget('#/garden'+path),path);
  assert.equal(gardenTarget('#/garden'),'/');
  assert.equal(gardenTarget('#/garden/saved'),'/shop?saved=1');
  assert.equal(gardenTarget('#/garden/collection/ZPS'),'/collections/zircon-pendant-set');
  for(const path of ['//example.org','/admin','/products/../admin','/checkout/confirmed'])assert.equal(gardenTarget('#/garden'+path),null);
});
test('Box validates options, preserves cart prices and enforces existing colour stock',()=>{
  const p={id:1,colors:{Pink:'img'},stock:4,img:JSON.stringify({colorStock:{Pink:1}}),sizes:'S, M',showSizes:true,price:1500,discountPrice:1200};
  assert.equal(line(p),null);
  assert.equal(line(p,{color:'Pink'}),null);
  assert.equal(line(p,{color:'Red',size:'M'}),null);
  const entry=line(p,{color:'Pink',size:'M'});
  assert.equal(entry.size,'Color: Pink | Size: M');
  assert.equal(entry.product.discount_price,1200);
  assert.ok(canAdd([],entry.product,entry.size,1));
  assert.equal(canAdd([{...entry,quantity:1}],entry.product,entry.size,1),false);
  assert.equal(line({...p,colors:{},showSizes:false}).size,null);
});

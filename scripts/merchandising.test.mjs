import {test} from 'node:test';
import assert from 'node:assert/strict';
import {affordableProducts,availability} from '../src/lib/merchandising.js';
import {merchantFeed} from '../src/lib/merchantFeed.js';
const item={id:'1',slug:'example',name:'Sample & design',desc:'Test <text>',price:2200,discountPrice:1900,stock:2,defaultImg:'https://example.com/product.webp',collectionName:'Earrings'};
test('budget uses current sale price and conservative stock',()=>{
  assert.equal(affordableProducts([item,{...item,stock:0},{...item,discountPrice:2000},{...item,stock:null},{...item,colorStock:{Red:0}}]).length,1);
  assert.equal(availability({...item,stock:0}),'out_of_stock');
});
test('merchant feed escapes XML, includes sale price and excludes uncertain availability',()=>{
  const xml=merchantFeed([item,{...item,id:'unknown',stock:null}], 'https://example.com');
  assert.match(xml,/<g:price>2200.00 PKR<\/g:price>/);
  assert.match(xml,/<g:sale_price>1900.00 PKR<\/g:sale_price>/);
  assert.match(xml,/<g:shipping><g:country>PK<\/g:country><g:price>100.00 PKR/);
  assert.match(xml,/Sample &amp; design/);
  assert.match(xml,/Test &lt;text&gt;/);
  assert.doesNotMatch(xml,/<g:id>unknown/);
});

import {confirmationPaymentLabel} from '../src/lib/paymentLabel.js';
test('confirmation emails match the recorded advance method and never assume COD',()=>{
  assert.equal(confirmationPaymentLabel('Confirmation: #ABC\nPayment Method: SadaPay / Bank Transfer (Advance Payment)\nShipping Charge: Rs. 100'),'SadaPay / Bank Transfer (Advance Payment)');
  assert.equal(confirmationPaymentLabel('Payment Method: Cash on Delivery (COD)'),'Cash on delivery (past order)');
  assert.equal(confirmationPaymentLabel('Payment Method: Card Payment (Paid in Advance)'),'Advance payment (legacy order record)');
  assert.match(confirmationPaymentLabel('Notes: Cash on Delivery'),/not recorded/);
});

import { stockPriceRange } from '../src/lib/merchandising.js';
import pages from '../src/lib/catalogue.json' with {type:'json'};

test('price summaries only include available, valid sale and regular prices', () => {
  const missing = [{...item,stock:0},{...item,stock:null},{...item,discountPrice:'invalid'},{...item,colorStock:{Red:0}}];
  assert.equal(stockPriceRange(missing),null);
  assert.equal(stockPriceRange([item,...missing]),'Rs. 1,900');
  assert.equal(stockPriceRange([item,{...item,discountPrice:null}]),'Rs. 1,900–2,200');
});

test('only the confirmed pendant sets advertise flexible rings', () => {
  const sets = Object.entries(pages).filter(([,p])=>p.specs?.ring==='Flexible');
  assert.deepEqual(sets.map(([path])=>path).sort(),['/products/golden-solstice-suite','/products/midnight-eclipse-suite']);
  for (const [,p] of sets) assert.match(p.specs.included,/flexible ring/);
});

import { collectionPriceComparison } from '../src/lib/merchandising.js';
test('commercial price comparison selects the cheapest available design in the correct collection', () => {
  const earrings = {...item, collectionSlug:'zircon-earrings', slug:'earrings-sale'};
  const other = {...earrings, slug:'regular', price:2500, discountPrice:null};
  const candidates = [other, {...earrings, stock:0, price:100, discountPrice:null},
    {...earrings, collectionSlug:'zircon-pendants', discountPrice:500},
    {...earrings, stock:null, discountPrice:50}, {...earrings, discountPrice:'invalid'}, earrings];
  assert.deepEqual(collectionPriceComparison(candidates,'zircon-earrings'), {range:'Rs. 1,900–2,500',example:earrings});
  assert.deepEqual(collectionPriceComparison(candidates,'zircon-pendant-set'), {range:null,example:null});
});

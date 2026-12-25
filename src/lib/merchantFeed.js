import { availability, effectivePrice } from './merchandising.js';
import { deliveryPKR } from './shipping.js';
import { mediaSource } from './variant.js';

const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const tag = (name,value) => '<'+name+'>'+escape(value)+'</'+name+'>';
const amount = value => Number(value).toFixed(2)+' PKR';

export function merchantFeed(products, origin) {
  const items = products.flatMap(p => {
    const status = availability(p);
    const price = Number(p.price);
    const effective = effectivePrice(p);
    if (!p.id || !p.slug || !p.name || !p.desc || !p.defaultImg || !status || !Number.isFinite(price) || price <= 0 || effective <= 0 || effective > price) return [];
    let image;
    try { image = new URL(mediaSource(p.defaultImg), origin); } catch { return []; }
    if (image.protocol !== 'https:') return [];
    return ['<item>'+[
      ['g:id',p.id],['g:title',p.name],['g:description',p.desc],
      ['g:link',origin+'/products/'+p.slug],['g:image_link',image.href],
      ['g:availability',status],['g:price',amount(price)],['g:condition','new'],
      ['g:brand','STELLARA'],['g:product_type',p.slug === 'the-regal-marquise-drops' ? 'Earrings' : p.collectionName || 'Jewellery'],
      ...(effective < price ? [['g:sale_price',amount(effective)]] : []),
    ].map(([key,value]) => tag(key,value)).join('')+
      '<g:shipping>'+tag('g:country','PK')+tag('g:price',amount(deliveryPKR))+'</g:shipping></item>'];
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>'+
    tag('title','STELLARA Jewellery')+tag('link',origin)+tag('description','STELLARA online jewellery catalogue')+items.join('')+'</channel></rss>';
}

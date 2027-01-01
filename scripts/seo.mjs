import guides from '../src/lib/guides.json' with {type:'json'};
import {faqs} from '../src/lib/faq.js';
import {writeFileSync} from 'node:fs';
import {origin, metadataFor} from '../src/lib/seo.js';
import pages from '../src/lib/catalogue.json' with {type:'json'};
import {deliveryPKR} from '../src/lib/shipping.js';
import {getProductSchema} from '../src/lib/data.js';

const base = process.argv[2] || 'http://localhost:3000';
const errors = [], rows = [], titles = new Set();
const check = (ok, msg) => { if (!ok) errors.push(msg); };
const get = path => fetch(base + path, {redirect:'manual', headers:{'user-agent':'Googlebot'}});
const xml = await (await get('/sitemap.xml')).text();
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
check(urls.length === new Set(urls).size, 'duplicate sitemap entries');
check(!urls.includes(origin+'/artificial-jewellery-punjab'), 'redirect in sitemap');
check(urls.includes(origin+'/about'), 'About page absent from sitemap');
check(urls.includes(origin+'/guides/care'), 'Care guide absent from sitemap');
for (const path in pages) check(urls.includes(origin+path), 'missing '+path);
const robots = await (await get('/robots.txt')).text();
check(robots.includes(origin+'/sitemap.xml') && !/Disallow: \/(admin|checkout)/.test(robots),'robots');
for (const url of urls) {
  const path = new URL(url).pathname;
  const r = await get(path);
  const html = await r.text();
  const attr = (tag, key) => tag?.match(new RegExp(key+'="([^"]*)"'))?.[1]?.replaceAll('&amp;', '&').replaceAll('&#x27;',"'").replaceAll('&quot;', '"');
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]?.replaceAll('&amp;', '&');
  const meta = key => attr(html.match(new RegExp('<meta (?:name|property)="'+key+'"[^>]*>'))?.[0],'content');
  const canonical = attr(html.match(/<link rel="canonical"[^>]*>/)?.[0],'href');
  const description = meta('description');
  const test = (ok,label) => check(ok,path+' '+label);
  test(r.status===200 && !meta('robots')?.includes('noindex'),'status/index');
  test(url===origin+path && canonical && new URL(canonical).href===url,'canonical');
  test(title && !titles.has(title) && title.match(/stellara/ig)?.length===1,'title');
  titles.add(title);
  test(description && /[.!?]$/.test(description),'description');
  test(meta('og:title')===title && meta('twitter:title')===title && meta('og:description')===description,'social');
  test((html.match(/<h1\b/g)||[]).length===1,'H1');
  test([...html.matchAll(/<img\b[^>]*>/g)].every(m=>m[0].includes('alt=')),'alt');
  const links = [...new Set([...html.matchAll(/<a\b[^>]*href="(\/[^"]*)"/g)].map(m=>m[1].split(/[?#]/)[0]))];
  const graph = [...html.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].flatMap(m=>{
    const data=JSON.parse(m[1]); return data['@graph'] || data;
  });
  test(graph.length>0,'schema');
  const markup = html.replace(/<script\b[^>]*>[^]*?<\/script>/gi, '');
  const main = markup.match(/<main\b[^>]*>[^]*?<\/main>/)?.[0] || '';
  test(main.includes('id="main-content"') && markup.includes('href="#main-content"'), 'skip link');
  test(/<\/header>[^]*<main\b[^]*<\/main>[^]*<footer\b/.test(markup) && !/<(?:header|footer)\b/.test(main), 'landmarks');
  if (path === '/artificial-jewellery-lahore') test(main.includes('id="punjab-cost"') && main.includes('delivered'), 'Punjab delivered prices');
  test(!markup.includes('Loading collections...'), 'server collection menu');
  const drawer = markup.match(/<aside\b[^>]*aria-label="Browse jewellery"[^>]*>[\s\S]*?<\/aside>/)?.[0];
  for (const slug of ['zircon-earrings','zircon-pendants','zircon-pendant-set']) test(drawer?.includes('href="/collections/'+slug+'"'), 'menu link '+slug);
  if (path === '/') {
    const heading = main.match(/<h1\b[^>]*>([^]*?)<\/h1>/)?.[1];
    test(heading?.replace(/<[^>]+>/g,'').trim() === 'Artificial Jewellery in Pakistan', 'H1 spacing');
    test(/<a\b[^>]*href="\/products\/[a-z0-9-]+"/.test(main), 'crawlable product links');
  }
  if (path === '/' || path === '/faq') {
    const level = path === '/' ? 'h3' : 'h2';
    const questions = [...main.matchAll(/<(h[23])\b[^>]*id="([^"]+)"[^>]*>\s*<button\b([^>]*)>([^]*?)<\/button>\s*<\/\1>/g)];
    test(questions.length === faqs.length && questions.every(([ , tag, id, attrs, text], i) =>
      tag === level && text.includes(faqs[i].question) && attr(attrs,'aria-controls') === id+'-answer' &&
      main.includes('id="'+id+'-answer"')), 'FAQ headings and answers');
  }
  const page = graph.find(node => ['WebPage', 'ItemPage', 'CollectionPage', 'ContactPage', 'AboutPage'].includes(node['@type']));
  const crumbs = graph.find(node => node['@type'] === 'BreadcrumbList');
  if (crumbs) test(crumbs['@id'] && page?.breadcrumb?.['@id'] === crumbs['@id'], 'breadcrumb link');
  if (path === '/about') test(page?.['@type'] === 'AboutPage' && crumbs && description?.length >= 120 && description.length <= 160, 'about');
  if (path.startsWith('/products/') || path.startsWith('/collections')) {
    test(page?.name === title && page?.description === description, 'metadata parity');
  }
  if (path.startsWith('/guides/')) {
    const guide = guides.find(g => g['Proposed path'] === path);
    const article = graph.find(node => node['@type'] === 'Article');
    test(guide && article, 'guide article');
    for (const [field, key] of [['published','datePublished'],['modified','dateModified']]) {
      const date = guide?.[field];
      test(article?.[key] === (date || undefined), key);
      if (date) test(main.includes('<time dateTime="'+date+'">'+date+'</time>') ||
        main.includes('<time datetime="'+date+'">'+date+'</time>'), 'visible '+key);
    }
    if (path === '/guides/care') {
      test(title === 'How to Care for Artificial Jewellery | STELLARA', 'care title');
      const opening = main.match(/<p>(.*?)<\/p>/)?.[1];
      test(opening === guide?.intro, 'care opening content');
      for (const slug of ['zircon-earrings','zircon-pendants','zircon-pendant-set']) {
        test(main.includes('href="/collections/'+slug+'"'), 'missing '+slug);
      }
    }
  }
  if(path.startsWith('/collections/')){
    const copy = main.match(/<\/h1>\s*<p[^>]*>([^]*?)<\/p>/)?.[1]
      ?.replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&quot;', '"');
    test(copy && copy === copy.trim() && !/^["“]|["”]$/u.test(copy), 'clean collection copy');
    test(copy === pages[path]?.copy, 'visible collection description');
    const list=graph.find(x=>x['@type']==='ItemList');
    const gridStart = main.indexOf('id="products-container"');
    const gridLinks = [...new Set([...main.slice(gridStart).matchAll(/<a\b[^>]*href="(\/products\/[^"]+)"/g)].map(m=>origin+m[1]))];
    test(gridStart >= 0 && list?.itemListElement.map(x=>x.url).join()===gridLinks.join(),'item order');
  }
  if(path.startsWith('/products/')){
    const product=graph.find(x=>x['@type']==='Product');
    const offer=product?.offers;
    const video = graph.find(x=>x['@type']==='VideoObject');
    if (video) test(product.subjectOf?.['@id'] === video['@id'] && video.about?.['@id'] === product['@id'] && !product.video && main.includes('<video'), 'video schema relationship');
    const stone = pages[path]?.stone;
    if (stone) test(main.includes(stone) && product?.additionalProperty?.some(p => p.name === 'Stone' && p.value === stone), 'stone specification');
    if (path === '/products/the-regal-marquise-drops') test(product?.material === 'Metal' && !product?.additionalProperty?.some(p=>p.name==='Stone') && !/AAA (?:cubic zirconia|zircon)|AAA-grade zircon/i.test(product?.description || '') && main.includes('No stones'), 'stone exception');
    const collectionCrumb=crumbs?.itemListElement?.find(x=>x.item?.includes?.('/collections/'));
    const collectionPath=collectionCrumb?.item && new URL(collectionCrumb.item).pathname;
    test(collectionPath && main.includes('href="'+collectionPath+'"'), 'collection backlink');
    test(offer?.url===url && offer.priceCurrency==='PKR' && Number(offer.price)>0 && html.includes(product.name),'offer');
    test(offer?.shippingDetails.shippingRate.value===deliveryPKR && offer.shippingDetails.shippingDestination.addressCountry==='PK' && !offer.hasMerchantReturnPolicy,'shipping');
    const alias=await get(path.replace('/products/','/product/')+'?utm_source=test');
    test(alias.status===308 && alias.headers.get('location')?.endsWith(path+'?utm_source=test'),'alias');
  }
  rows.push({path,status:r.status,title,description,canonical,links});
}
for(const row of rows){
  row.inbound=rows.filter(x=>x!==row && x.links.includes(row.path)).map(x=>x.path);
  if(row.path.startsWith('/products/')) check(row.inbound.length>=2,'weak '+row.path);
}
for(const link of new Set(rows.flatMap(x=>x.links))) {
  if(!urls.includes(origin+link)) check((await get(link)).status===200,'link '+link);
}
const punjab = await get('/artificial-jewellery-punjab');
check(punjab.status === 308 && new URL(punjab.headers.get('location'), origin).pathname === '/artificial-jewellery-lahore', 'Punjab permanent redirect');
for(const path of ['/admin','/checkout']){
  const r=await get(path), html=await r.text();
  check(r.status===200 && /name="robots" content="noindex/.test(html) && !html.includes('rel="canonical"'),path);
}
for(const path of ['/product/no-such-stellara-item','/products/no-such-stellara-item','/guides/storage']) check((await get(path)).status===404,'404 '+path);
for(const [stock,expected] of [[null,undefined],[0,'OutOfStock'],[1,'InStock']]){
  const offer=getProductSchema({name:'Test',slug:'test',price:100,stock}).offers;
  check(offer.availability?.split('/').pop()===expected,'stock '+stock);
}
check(!/zircon/i.test(metadataFor('/products/the-regal-marquise-drops').title),'stone claim');
if(process.argv[3]) writeFileSync(process.argv[3],JSON.stringify({rows,errors},null,2));
console.log(rows.length+' pages, '+errors.length+' errors',errors);
if(errors.length) process.exitCode=1;

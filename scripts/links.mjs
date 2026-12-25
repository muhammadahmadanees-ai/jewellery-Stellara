import {writeFileSync} from 'node:fs';
import {origin} from '../src/lib/seo.js';
const base=(process.argv[2] || 'http://localhost:3000').replace(/\/$/,'');
const get=path=>fetch(base+path,{redirect:'manual',headers:{'user-agent':'Googlebot'}});
const xml=await get('/sitemap.xml');
if(!xml.ok) throw Error('Sitemap HTTP '+xml.status);
const urls=[...(await xml.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
if(!urls.includes('/') || new Set(urls).size!==urls.length) throw Error('Invalid sitemap URL list');
const errors=[], rows={}, auxiliary={}, fragments=[], cache=new Map();
const read=async path=>{
  if(!cache.has(path)){
    const r=await get(path);
    cache.set(path,{status:r.status,html:(await r.text()).replace(/<script\b[^>]*>[^]*?<\/script>/gi,'')});
  }
  return cache.get(path);
};
for(const path of [...urls,'/shop','/shop?saved=1','/shop?compare=1','/checkout']){
  const {status,html}=await read(path);
  const canonical=html.match(/<link rel="canonical"[^>]*href="([^"]+)"/)?.[1];
  const indexable=urls.includes(path);
  const noindex=/name="robots" content="[^"]*noindex/.test(html);
  if(indexable && (status!==200 || !canonical || new URL(canonical).href!==origin+path || noindex)) errors.push('Non-indexable sitemap URL '+path);
  if(!indexable && (status!==200 || !noindex)) errors.push('Unexpected public utility status/index '+path);
  const links=new Set();
  for(const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)){
    const raw=m[1].replaceAll('&amp;','&');
    const u=new URL(raw,origin+path);
    if(u.origin!==origin || !/^https?:$/.test(u.protocol)) continue;
    if(u.searchParams.has('product') || u.searchParams.has('collection') || u.pathname.startsWith('/product/')) errors.push('Legacy link '+path+' → '+raw);
    // Functional anchors and utility filters are not SEO targets.
    if(u.search && !(u.pathname==='/shop' && [...u.searchParams.keys()].every(k=>['saved','compare'].includes(k)))) errors.push('Unexpected query link '+path+' → '+raw);
    if(u.hash) fragments.push({from:path,to:u.pathname+u.search,id:decodeURIComponent(u.hash.slice(1))});
    links.add(u.pathname+u.search);
  }
  (indexable?rows:auxiliary)[path]={outgoing:[...links].sort()};
}
const all=new Set([...Object.values(rows),...Object.values(auxiliary)].flatMap(r=>r.outgoing));
for(const path of all){
  const {status}=await read(path);
  if(status!==200) errors.push('Broken/redirecting link '+path+' → '+status);
}
for(const {from,to,id} of fragments){
  const {html}=await read(to);
  if(![...html.matchAll(/\bid="([^"]+)"/g)].some(m=>m[1]===id)) errors.push('Missing anchor '+from+' → '+to+'#'+id);
}
const distances={'/':0},queue=['/'];
for(let i=0;i<queue.length;i++){
  const path=queue[i];
  for(const next of rows[path]?.outgoing || []){
    if(!rows[next] || next in distances) continue;
    distances[next]=distances[path]+1;queue.push(next);
  }
}
for(const [path,row] of Object.entries(rows)){
  row.incoming=Object.keys(rows).filter(p=>p!==path&&rows[p].outgoing.includes(path));
  row.depth=distances[path]??null;
  if(path!=='/'&&!row.incoming.length) errors.push('Orphan '+path);
  const max=/^\/collections(?:\/|$)|^\/artificial-jewellery-lahore$|^\/guides\/china-gold-jewellery$/.test(path)?2:3;
  if(row.depth===null || row.depth>max) errors.push('Depth '+path+' '+row.depth);
}
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify({rows,auxiliary,errors},null,2));
console.log(urls.length+' indexable pages + '+Object.keys(auxiliary).length+' utility routes; '+errors.length+' errors',errors);
if(errors.length)process.exitCode=1;

import fs from 'node:fs';
import sharp from 'sharp';
import {digest,widths} from './variants.mjs';
import {cataloguePaths,legacyKey} from './media-manifest.mjs';
import {variant} from '../src/lib/variant.js';
const dir='STELLARA-transformation/Images/';
const origin='https://demctbygmsrlycyaewwy.supabase.co';
const data=JSON.parse(fs.readFileSync('scratch/fixture.json'));
const refs=new Map();
for(const p of [...data.client_products,...data.collections]){
 for(const key of cataloguePaths(p.img,origin)){
   if(!refs.has(key)) refs.set(key,new Set());
   refs.get(key).add(p.name);
 }
}
const csv=(file,rows)=>fs.writeFileSync(dir+file,rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
const unknown='Unknown until source download';
csv('REMOTE-MIGRATION-MANIFEST.csv',[['Bucket','Path','Associated pieces','Public URL','Bytes','Dimensions','SHA256','Destination template','Slots','Formats','Status'],...[...refs].map(([key,names])=>['images',key,[...names].join(' | '),origin+'/storage/v1/object/public/images/'+legacyKey(key),unknown,unknown,unknown,'stellara-variants/v1/{SHA256}/{slot}.{format}',widths.join(' '),'webp avif','Blocked by external connectivity'])]);
const rows=[['File','Original bytes','Slot','Format','Width','Height','Output bytes','Savings %','RGB PSNR dB','Mean absolute RGB error','Max alpha error','SHA256']];
let original=0,stored=0,webp=0,avif=0;
for(const file of fs.readdirSync('public').filter(x=>x.endsWith('.png'))){
 const source=fs.readFileSync('public/'+file);
 if(!source.equals(fs.readFileSync('scratch/site/public/'+file)))throw Error(file);
 const meta=await sharp(source).metadata();
 original+=source.length;
 for(const slot of widths)for(const format of ['webp','avif']){
 const path='public'+variant('/'+file,slot,format);
 const bytes=fs.readFileSync(path);
 const {width,height}=await sharp(bytes).metadata();
 if(width!==Math.min(meta.width,slot)||Math.abs(height-meta.height*width/meta.width)>1)throw Error(path);
 const raw=x=>x.toColourspace('srgb').ensureAlpha().raw().toBuffer();
 const a=await raw(sharp(source).resize(width,height)),b=await raw(sharp(bytes));
 let sq=0,err=0,alpha=0;
 for(let i=0;i<a.length;i++){
 const d=Math.abs(a[i]-b[i]);
 if(i%4===3)alpha=Math.max(alpha,d);
 else{sq+=d*d;err+=d}
 }
 const count=width*height*3;
 rows.push([file,source.length,slot,format,width,height,bytes.length,(100-100*bytes.length/source.length).toFixed(2),(10*Math.log10(65025*count/sq)).toFixed(2),(err/count).toFixed(2),alpha,digest(bytes)]);
 stored+=bytes.length;
 if(slot===640){if(format==='avif')avif+=bytes.length;else webp+=bytes.length}
 }
}
csv('IMAGE-COMPRESSION-RESULTS.csv',rows);
console.log({paths:refs.size,original,stored,webp,avif,minPSNR:Math.min(...rows.slice(1).map(r=>r[8])),maxError:Math.max(...rows.slice(1).map(r=>r[9])),maxAlpha:Math.max(...rows.slice(1).map(r=>r[10]))});

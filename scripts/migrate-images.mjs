import {cataloguePaths} from './media-manifest.mjs';
import {inspect} from './variants.mjs';
import {service,checked,enqueue} from '../src/lib/mediaServer.js';
import fs from 'node:fs';
const fixture=process.argv.includes('--fixture');
const apply=process.argv.includes('--enqueue');
if(fixture && apply) throw Error('Fixtures are read only');
const db=fixture ? null : service();
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
if(apply && process.env.CONFIRM_STORAGE_ORIGIN!==url) throw Error('Confirm destination origin');
const paths=new Set();
if(fixture){
  const data=JSON.parse(fs.readFileSync('scratch/fixture.json'));
  for(const row of [...data.client_products,...data.collections]) cataloguePaths(row.img,url,paths);
} else for(const table of ['collections','products']){
  for(let start=0;;start+=500){
    const rows=await checked(db.from(table).select('id,img').order('id').range(start,start+499));
    rows.forEach(r=>cataloguePaths(r.img,url,paths));
    if(rows.length<500) break;
  }
}
console.log('Referenced legacy paths',paths.size);
for(const path of paths){
  if(!apply) { console.log(path);continue; }
  try {
    const blob=await checked(db.storage.from('images').download(path));
    const bytes=Buffer.from(await blob.arrayBuffer()), info=await inspect(bytes);
    await enqueue(db,info,bytes,blob.type);
    fs.appendFileSync('migration-map.jsonl',JSON.stringify({path,...info})+'\n');
  } catch { console.error('Review',path);process.exitCode=1; }
}

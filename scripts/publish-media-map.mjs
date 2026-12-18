import fs from 'node:fs';
import {service} from '../src/lib/mediaServer.js';
import {legacyKey,verifyAsset} from './media-manifest.mjs';
const origin=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,'');
if(origin!=='https://demctbygmsrlycyaewwy.supabase.co') throw Error('Check STELLARA project');
const db=service();
const entries=new Map();
for(const line of fs.readFileSync('migration-map.jsonl','utf8').trim().split(/\r?\n/)){
  const {path,hash}=JSON.parse(line);
  entries.set(legacyKey(path),hash);
}
const output='src/lib/cdn-map.json';
const links=JSON.parse(fs.readFileSync(output,'utf8'));
const checked=new Map();
for(const [path,hash] of entries){
  if(!checked.has(hash)) checked.set(hash,await verifyAsset(db,origin,hash));
  links[origin+'/storage/v1/object/public/images/'+path]=checked.get(hash);
}
if(process.argv.includes('--write')){
  fs.writeFileSync(output+'.tmp',JSON.stringify(links,null,2)+'\n');
  fs.renameSync(output+'.tmp',output);
}
console.log(entries.size,'verified legacy paths;',checked.size,'unique assets;',process.argv.includes('--write')?'local manifest written':'verification only');

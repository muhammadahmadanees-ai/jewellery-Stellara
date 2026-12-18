import {variants} from './variants.mjs';
import fs from 'node:fs';
const sources = {};
for (const name of ['hero','earrings_grid','necklaces_grid','zircon_pendant_set_cover','logo']) {
  const path = '/' + name + '.png';
  const info = await variants(fs.readFileSync('public'+path), async (row, bytes) => {
    const file='public/stellara-variants/'+row.path;
    fs.mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true});
    if (fs.existsSync(file)) {
      if (!fs.readFileSync(file).equals(bytes)) throw Error('Immutable file differs: '+file);
    } else fs.writeFileSync(file,bytes,{flag:'wx'});
  });
  sources[path]='/stellara-variants/v1/'+info.hash+'/960.webp';
  console.log(path, info.width, info.height);
}
fs.writeFileSync('src/lib/hero-media.json', JSON.stringify({src:sources['/hero.png'],sources},null,2)+'\n');

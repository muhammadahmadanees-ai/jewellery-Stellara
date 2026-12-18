import sharp from 'sharp';
import {createHash} from 'node:crypto';
export const widths = [32,160,240,400,640,960,1280,1920];
export function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}
export async function inspect(bytes) {
  if (!bytes?.length || bytes.length > 20*1024*1024) throw Error('Invalid image size');
  const info = await sharp(bytes,{limitInputPixels:40000000}).metadata();
  if (!['jpeg','webp','png','heif'].includes(info.format) || info.pages>1 ||
      Math.max(info.width,info.height)>12000 || info.width*info.height>40000000) throw Error('Unsupported image');
  return {hash:digest(bytes),width:info.width,height:info.height,bytes:bytes.length};
}
export async function variants(bytes, save) {
  const info = await inspect(bytes);
  for (const width of widths) {
    for (const format of ['webp','avif']) {
      const output = await sharp(bytes,{limitInputPixels:40000000}).rotate()
        .resize({width,withoutEnlargement:true}).toColourspace('srgb')
        .toFormat(format,{quality:format==='avif'?68:86,effort:4}).toBuffer();
      const result = await sharp(output).metadata();
      if (!result.height || result.width>width || result.exif) throw Error('Unexpected output');
      await save({hash:info.hash,slot:width,format,width:result.width,height:result.height,
        bytes:output.length,path:'v1/'+info.hash+'/'+width+'.'+format,checksum:digest(output)},output);
    }
  }
  return info;
}

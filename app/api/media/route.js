import { Buffer } from 'node:buffer';
import {admin,checked,enqueue} from '../../../src/lib/mediaServer';
import {inspect} from '../../../scripts/variants.mjs';
export const runtime='nodejs';
export async function POST(request) {
  const db=await admin(request);
  if(!db) return new Response(null,{status:403});
  if(!request.headers.has('content-length')) return new Response(null,{status:411});
  const length=Number(request.headers.get('content-length'));
  if(!Number.isSafeInteger(length)||length<1||length>20000000) return new Response(null,{status:413});
  const bytes=Buffer.from(await request.arrayBuffer());
  if(bytes.length!==length) return new Response(null,{status:400});
  const info=await inspect(bytes).catch(()=>null);
  if(!info) return new Response(null,{status:422});
  await enqueue(db,info,bytes,'application/octet-stream');
  return Response.json({hash:info.hash},{status:202});
}
export async function GET(request) {
  const db=await admin(request);
  if(!db) return new Response(null,{status:403});
  const hash=new URL(request.url).searchParams.get('hash');
  if(!/^[a-f0-9]{64}$/.test(hash)) return new Response(null,{status:400});
  const result=await checked(db.from('image_processing_jobs').select('state,image_assets(published_url)').eq('hash',hash).single());
  return Response.json(result,{headers:{'Cache-Control':'private, no-store'}});
}

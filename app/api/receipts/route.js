import {admin} from '../../../src/lib/mediaServer';
import {receiptAccess} from '../../../src/lib/receipts';
export const runtime='nodejs';
export async function POST(request){
  if(request.headers.get('origin')!==new URL(request.url).origin ||
    !request.headers.get('content-type')?.startsWith('application/json') ||
    !(Number(request.headers.get('content-length'))>0 && Number(request.headers.get('content-length'))<=1024))
    return new Response(null,{status:400});
  try{return await receiptAccess(request,admin)}
  catch{return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}})}
}
export async function GET(request){
  try{return new Response(null,{status:await admin(request)?204:403,headers:{'Cache-Control':'private, no-store'}})}
  catch{return new Response(null,{status:503})}
}

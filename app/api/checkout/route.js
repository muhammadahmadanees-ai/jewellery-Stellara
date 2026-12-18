import {revalidatePath,revalidateTag} from 'next/cache';
import {service} from '../../../src/lib/mediaServer';
import {maxReceipt} from '../../../src/lib/receipts';
import {submitCheckout} from '../../../src/lib/submitCheckout';
export const runtime='nodejs';
export async function POST(request){
  if(process.env.NEXT_PUBLIC_ATOMIC_CHECKOUT!=='enabled')return new Response(null,{status:503});
  if(request.headers.get('origin')!==new URL(request.url).origin ||
    !request.headers.get('content-type')?.startsWith('multipart/form-data;'))return new Response(null,{status:403});
  const length=Number(request.headers.get('content-length'));
  if(!Number.isSafeInteger(length)||length<1||length>maxReceipt+70000)return new Response(null,{status:413});
  try{
    const form=await request.formData();
    const created=await submitCheckout(service(),form.get('order'),form.get('receipt'));
    revalidateTag('products',{expire:0});
    revalidatePath('/products/[slug]','page');
    revalidatePath('/collections/[slug]','page');
    return Response.json({created},{headers:{'Cache-Control':'no-store'}});
  }catch{return new Response(null,{status:409,headers:{'Cache-Control':'no-store'}})}
}

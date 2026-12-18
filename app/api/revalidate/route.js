import {revalidatePath,revalidateTag} from 'next/cache';
import {admin} from '../../../src/lib/mediaServer';
export async function POST(request) {
  if(!await admin(request)) return new Response(null,{status:403});
  const {slug,collection,scope}=await request.json();
  if(!['products','collections'].includes(scope)) return new Response(null,{status:400});
  for(const value of [slug,collection]) {
    if(value && !/^[a-z0-9-]+$/.test(value)) return new Response(null,{status:400});
  }
  revalidateTag(scope,{expire:0});
  if(scope==='collections') revalidateTag('products',{expire:0});
  for(const path of ['/','/collections','/sitemap.xml']) revalidatePath(path);
  if(slug) revalidatePath('/products/'+slug);
  if(collection) revalidatePath('/collections/'+collection);
  return Response.json({accepted:true});
}

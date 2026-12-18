import {quote} from '../../../src/lib/quote';
import {supabaseServer} from '../../../src/lib/data';
export async function POST(request) {
  if(Number(request.headers.get('content-length'))>65536) return new Response(null,{status:413});
  try {
    const items=await request.json();
    if(!Array.isArray(items)||!items.length||items.length>100||items.some(x=>!/^[-a-z0-9]{1,64}$/i.test(x.id))) throw Error();
    const {data,error}=await supabaseServer.from('client_products').select('*').in('id',items.map(x=>x.id));
    if(error) return new Response(null,{status:503});
    return Response.json(quote(items,data),{headers:{'Cache-Control':'no-store'}});
  } catch {
    return new Response(null,{status:409});
  }
}

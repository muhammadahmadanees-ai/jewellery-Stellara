import {Buffer} from 'node:buffer';
import {createClient} from '@supabase/supabase-js';
export function service() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw Error('Media service not configured');
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,
    {auth:{persistSession:false,autoRefreshToken:false}});
}
export async function checked(request) {
  const {data,error}=await request;
  if(error) throw error;
  return data;
}
export async function admin(request,connect=service) {
  const token=request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
  if(!token || !process.env.STELLARA_ADMIN_IDS || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const db=connect();
  const {data,error}=await db.auth.getUser(token);
  if(error || !data.user || !process.env.STELLARA_ADMIN_IDS?.split(',').map(id=>id.trim()).includes(data.user.id)) return null;
  const member=await db.from('stellara_admins').select('user_id').eq('user_id',data.user.id).maybeSingle();
  return !member.error && member.data?.user_id===data.user.id ? db : null;
}
export async function put(db,bucket,key,bytes,type) {
  const {error}=await db.storage.from(bucket).upload(key,bytes,{
    contentType:type,cacheControl:bucket==='stellara-variants'?'31536000':'0',upsert:false
  });
  if (!error) return;
  if (String(error.statusCode)!=='409' && error.code!=='Duplicate') throw error;
  // Verify the existing object before recording its checksum.
  const stored=await checked(db.storage.from(bucket).download(key));
  if (!Buffer.from(await stored.arrayBuffer()).equals(bytes)) throw Error('Immutable object differs');
}
export async function enqueue(db,info,bytes,type) {
  await put(db,'stellara-originals',info.hash,bytes,type);
  await checked(db.from('image_assets').upsert(info,{ignoreDuplicates:true}));
  await checked(db.from('image_processing_jobs').upsert({hash:info.hash},{ignoreDuplicates:true}));
}

import {supabase} from '../supabase';
export async function uploadOriginal(file) {
  const {data:{session}}=await supabase.auth.getSession();
  if(!session) throw Error('Please sign in again.');
  const headers={Authorization:'Bearer '+session.access_token};
  const start=await fetch('/api/media',{method:'POST',headers,body:file});
  if(!start.ok) throw Error('Image rejected or worker not configured.');
  const {hash}=await start.json();
  for(let i=0;i<60;i++){
    await new Promise(resolve=>setTimeout(resolve,2000));
    const res=await fetch('/api/media?hash='+hash,{headers,cache:'no-store'});
    if(!res.ok) break;
    const {state,image_assets}=await res.json();
    if(state==='ready') return image_assets.published_url;
    if(state==='failed') break;
  }
  throw Error('Processing incomplete. Retry the same file to check progress.');
}

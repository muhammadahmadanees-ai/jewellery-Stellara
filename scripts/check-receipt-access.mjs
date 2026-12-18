// Read-only integration test. Use an isolated order with a synthetic receipt.
import {createClient} from '@supabase/supabase-js';
import {checkBucket,bucket,uuid} from '../src/lib/receipts.js';
import {service,checked} from '../src/lib/mediaServer.js';
const env=process.env;
async function test(){
  const url=env.NEXT_PUBLIC_SUPABASE_URL;
  if(url===undefined||env.CONFIRM_STAGING_URL!==url||new URL(url).hostname==='demctbygmsrlycyaewwy.supabase.co')
    throw Error('Use a disposable staging project');
  const origin=new URL(env.STAGING_APP_ORIGIN).origin;
  const id=env.SYNTHETIC_ORDER_ID;
  if(!uuid.test(id)||!env.STAGING_CUSTOMER_JWT||!env.STAGING_ADMIN_JWT)throw Error('Missing test settings');
  const db=service();
  await checkBucket(db);
  const order=await checked(db.from('orders').select('receipt_key').eq('id',id).single());
  if(!order?.receipt_key)throw Error('Test receipt missing');
  const key=order.receipt_key;
  const store=db.storage.from(bucket);
  const existing=await checked(store.download(key));
  const headers={'Cache-Control':'no-store'};
  const direct=await fetch(store.getPublicUrl(key).data.publicUrl,{headers,redirect:'manual'});
  if(![400,403,404].includes(direct.status))throw Error('Public endpoint check failed');
  const sign=token=>fetch(origin+'/api/receipts',{method:'POST',redirect:'manual',headers:{
    Origin:origin,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})
  },body:JSON.stringify({orderId:id})});
  for(const token of [null,env.STAGING_CUSTOMER_JWT]){
    const client=createClient(url,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false},
      global:{headers:token?{Authorization:'Bearer '+token}:{}}});
    if(token){
      const user=await checked(client.auth.getUser(token));
      if(!user?.user?.id)throw Error('Invalid test customer');
    }
    const storage=client.storage.from(bucket);
    const [listing,download,grant,orders,route]=await Promise.all([storage.list(key.split('/')[0]),storage.download(key),
      storage.createSignedUrl(key,60),client.from('orders').select('id').eq('id',id),sign(token)]);
    if(listing.data?.length||download.data||grant.data?.signedUrl||orders.data?.length||route.status!==403)
      throw Error('Denied role received access or unexpected route status');
    for(const result of [listing,download,grant,orders]){
      if(result.error && /fetch failed|network|timeout/i.test(result.error.message))throw Error('Access probe unavailable');
    }
  }
  const allowed=await sign(env.STAGING_ADMIN_JWT);
  if(!allowed.ok||!allowed.headers.get('cache-control')?.includes('no-store'))throw Error('Admin authorization failed');
  const {signedUrl}=await allowed.json();
  if(new URL(signedUrl).origin!==new URL(url).origin)throw Error('Unexpected signing origin');
  const result=await fetch(signedUrl,{headers,redirect:'manual'});
  if(!result.ok||!Buffer.from(await result.arrayBuffer()).equals(Buffer.from(await existing.arrayBuffer())))throw Error('Receipt mismatch');
  await new Promise(resolve=>setTimeout(resolve,70000));
  const expired=await fetch(signedUrl,{headers,redirect:'manual'});
  if(![400,401,403,404].includes(expired.status))throw Error('Expiry verification failed');
  console.log('Receipt role, content and expiry checks passed on staging.');
}
test().catch(()=>{console.error('Staging receipt verification incomplete. Check isolated credentials, policies and server logs privately.');process.exitCode=1});

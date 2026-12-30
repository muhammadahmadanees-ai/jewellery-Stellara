import process from 'node:process';
import {service,checked} from './mediaServer';
import {aggregate} from './reviews';

export async function feedback(id){
  if(!process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  try{
    const rows=await checked(service().from('product_reviews').select('id,rating,body,submitted_at,has_photo')
      .eq('product_id',id).eq('status','approved').order('submitted_at',{ascending:false})
      .abortSignal(AbortSignal.timeout(1800)));
    return {rows,summary:aggregate(rows)};
  }catch{return null}
}


'use client';
import {useState} from 'react';
import {supabase} from '../supabase';

async function manage(action,id,offset){
  const {data:{session}}=await supabase.auth.getSession();
  if(!session) throw Error('Sign in again.');
  const r=await fetch('/api/reviews',{method:'POST',headers:{
    Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'
  },body:JSON.stringify({action,id,offset})});
  if(!r.ok) throw Error(r.status===409?'Already submitted or no longer eligible.':'Reviews unavailable. Check admin access and the reviews migration.');
  return r.json();
}
export function Invite({order}){
  const [link,setLink]=useState('');
  const [message,setMessage]=useState('');
  if(!order.type?.startsWith('Cart Order (')||order.status!=='delivered'||!order.product_id) return null;
  async function create(){
    setMessage('Creating…');
    try {
      const {token}=await manage('invite',order.id);
      const url=location.origin+'/review#'+token;
      setLink(url);
      setMessage('Copy this private link for the buyer.');
      try {await navigator.clipboard.writeText(url);setMessage('Copied. Send only to the buyer.')} catch {setMessage('Select and copy the private link below.')}
    }catch(e){setMessage(e.message)}
  }
  return <div>{!link && <button type="button" disabled={message==='Creating…'} onClick={create}>New review link · {order.tile}</button>}
    {link && <input readOnly aria-label="Private review link" onFocus={e=>e.target.select()} value={link}/>}
    <small role="status">{message}</small></div>;
}
export default function ReviewAdmin(){
  const [rows,setRows]=useState(null);
  const [offset,setOffset]=useState(0);
  const [message,setMessage]=useState('');
  async function load(start,action,id){
    setMessage('Loading…');
    try {
      if(action) await manage(action,id);
      setRows(await manage('list',null,start));
      setOffset(start);setMessage('');
    }catch(e){setMessage(e.message)}
  }
  return <details style={{marginBottom:20}} onToggle={e=>{if(e.currentTarget.open)load(0)}}>
    <summary>Customer reviews</summary>
    <p>Create a link on a delivered order. New links replace previous invitations and expire in 30 days. Invite every buyer regardless of satisfaction.</p>
    <p>Publish honest feedback of any rating. Check for personal details, unrelated content and photo rights first.</p>
    <p role="status">{message}</p>
    {rows?.length===0 && <p>No more reviews.</p>}
    {rows?.map(r=><article key={r.id} style={{paddingBlock:12,overflowWrap:'anywhere'}}>
      <strong>{r.products?.name} · {r.rating}/5 · {r.status}</strong><p>{r.body}</p>
      {r.photo && <img width="160" src={'data:image/webp;base64,'+r.photo} alt="Buyer submission"/>}
      <button disabled={!!message && message==='Loading…'} onClick={()=>load(offset,'approved',r.id)}>Approve</button>
      <button onClick={()=>load(offset,'rejected',r.id)}>Reject or unpublish</button>
    </article>)}
    {offset>0 && <button onClick={()=>load(offset-6)}>Previous</button>}
    {rows?.length===6 && <button onClick={()=>load(offset+6)}>Next</button>}
  </details>;
}

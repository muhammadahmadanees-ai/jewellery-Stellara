'use client';
import {useState,useEffect} from 'react';

export default function Form(){
  const [status,setStatus]=useState('');
  const [item,setItem]=useState(null);
  useEffect(()=>{
    let active=true;
    const token=location.hash.slice(1);
    fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'lookup',token})})
      .then(async r=>{
        const data=await r.json();
        if(active) setItem(r.ok?{name:data.name,token}:{error:r.status===503?'Please try again later.':'Open a valid, unused invitation from STELLARA.'});
      }).catch(()=>{if(active) setItem({error:'Check your connection and try again.'})});
    return ()=>{active=false};
  },[]);
  if(!item?.name) return <p role="status">{item?.error || 'Checking your invitation…'}</p>;
  async function submit(e){
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    const token=item.token;
    if(form.get('photo')?.size>3000000) return setStatus('Choose a photo under 3 MB.');
    form.set('token',token);
    setStatus('Sending…');
    try {
      const r=await fetch('/api/reviews',{method:'POST',body:form});
      if(r.ok){history.replaceState(null,'','/review');setStatus('done')}
      else setStatus(({410:'This invitation has expired or was already used.',422:'Try a smaller JPEG, PNG or WebP photo.',400:'Check the rating and enter at least three characters.'})[r.status]||'Please try again later.');
    }catch{setStatus('Check your connection and try again.')}
  }
  if(status==='done') return <p role="status">Thank you. Your review is awaiting moderation.</p>;
  return <form onSubmit={submit} style={{display:'grid',gap:22}}>
    <h2>{item.name}</h2>
    <p>How did the piece look and feel? We welcome all ratings. Leave out contact details, faces and receipt information.</p>
    <fieldset style={{padding:12}}><legend>Your rating</legend>
      {[1,2,3,4,5].map(i=><label key={i} style={{display:'inline-block',padding:10}}>
        <input required type="radio" name="rating" value={i}/> {i} ★</label>)}
    </fieldset>
    <label>Your experience<textarea name="body" required minLength={3} maxLength={1200} rows={6} style={{display:'block',width:'100%',padding:12}}/></label>
    <label>Optional product photo, up to 3 MB<input style={{display:'block',maxWidth:'100%'}} type="file" name="photo" accept="image/jpeg,image/png,image/webp"/></label>
    <label><input type="checkbox" required name="consent" value="yes"/> This is my experience. I own any photo attached and agree to public display of my review and photo without my name.</label>
    <button style={{background:'#933955',color:'white',padding:14,borderRadius:26}} disabled={status==='Sending…'}>Submit review</button>
    <p role="status">{status}</p>
  </form>;
}

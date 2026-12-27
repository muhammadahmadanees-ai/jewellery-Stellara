// Preserve email as the delivery channel; admin copy is best-effort.
export async function submitInquiry(formData,{fetcher=fetch,saveCopy}){
  const response=await fetcher('https://api.web3forms.com/submit',{method:'POST',body:formData,signal:AbortSignal.timeout(15000)});
  const payload=await response.json();
  if(!response.ok || payload.success!==true) throw Error('Email delivery was not confirmed');
  let copySaved=false;
  try {const result=await Promise.race([saveCopy(),new Promise(resolve=>{const timer=setTimeout(()=>resolve({error:true}),5000);timer.unref?.();})]);copySaved=!result?.error;}catch{ /* best effort */ }
  return {copySaved};
}

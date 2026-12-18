// The host installs gtag and grants consent. Never forward customer or receipt fields.
export function track(event,cart,details={}) {
  if(typeof window==='undefined' || !window.stellaraAnalyticsConsent || typeof window.gtag!=='function') return;
  try {
    const items=cart.map(({product:p,quantity})=>({
      item_id:p.id,item_name:p.name,price:Number(p.discount_price ?? p.discountPrice ?? p.price),quantity,
    }));
    window.gtag('event',event,{currency:'PKR',value:items.reduce((n,i)=>n+i.price*i.quantity,0),items,...details});
  } catch { /* Analytics must never interrupt shopping. */ }
}

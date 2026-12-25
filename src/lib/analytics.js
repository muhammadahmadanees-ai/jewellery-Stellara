const events = new Set(['view_item_list','select_item','view_item','begin_checkout','add_to_cart','remove_from_cart','purchase']);
export function track(event,cart,details={}) {
  if(typeof window==='undefined' || !window.stellaraAnalyticsConsent || typeof window.gtag!=='function' || !events.has(event)) return;
  try {
    const items=cart.map(({product:p,quantity})=>({
      item_id:String(p.id),item_name:String(p.name),price:Number(p.discount_price ?? p.discountPrice ?? p.price),quantity:Number(quantity),
    })).filter(i=>Number.isFinite(i.price)&&Number.isFinite(i.quantity));
    const fields={currency:'PKR',value:items.reduce((n,i)=>n+i.price*i.quantity,0),items,...(window.location ? {page_location:window.location.origin+window.location.pathname} : {}),page_referrer:''};
    if(event==='purchase' && Number.isFinite(details.shipping)) fields.shipping=details.shipping;
    window.gtag('event',event,fields);
  } catch { /* Analytics must never interrupt shopping. */ }
}

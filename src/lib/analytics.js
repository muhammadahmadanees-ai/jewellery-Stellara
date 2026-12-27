const events = new Set(['view_item_list','select_item','view_item','begin_checkout','add_to_cart','remove_from_cart','order_submitted']);
const sentOrders=new Set();
const contactChannels=new Set(['whatsapp','call','email']);
function locationFields() {
  return { ...(window.location ? {page_location:window.location.origin+window.location.pathname} : {}),page_referrer:'' };
}
function allowed() {
  return typeof window!=='undefined' && window.stellaraAnalyticsConsent && typeof window.gtag==='function';
}
export function track(event,cart,details={}) {
  if(!allowed() || !events.has(event)) return;
  // Verified purchases are intentionally not emitted client-side.
  try {
    const items=cart.map(({product:p,quantity})=>({
      item_id:String(p.id),item_name:String(p.name),price:Number(p.discount_price ?? p.discountPrice ?? p.price),quantity:Number(quantity),
    })).filter(i=>Number.isFinite(i.price)&&Number.isFinite(i.quantity));
    const fields={currency:'PKR',value:items.reduce((n,i)=>n+i.price*i.quantity,0),items,...locationFields()};
    if(event==='order_submitted'){
      if(!/^[a-f0-9-]{36}$/i.test(details.transaction_id||'')) return;
      fields.transaction_id=details.transaction_id;
      if(Number.isFinite(details.shipping)) fields.shipping=details.shipping;
      const key='stellara-event:'+event+':'+details.transaction_id;
      if(sentOrders.has(key)) return;
      try {if(window.sessionStorage?.getItem(key)) return;}catch{ /* storage unavailable */ }
      window.gtag('event',event,fields);
      sentOrders.add(key);
      try {window.sessionStorage?.setItem(key,'1');}catch{ /* session-only deduplication */ }
      return;
    }
    window.gtag('event',event,fields);
  } catch { /* Analytics must never interrupt shopping. */ }
}
export function trackContact(channel) {
  if(!allowed() || !contactChannels.has(channel)) return;
  try {window.gtag('event','contact_click',{channel,...locationFields()});}catch{ /* best effort */ }
}
export function trackLead() {
  if(!allowed()) return;
  try {window.gtag('event','generate_lead',{method:'contact_form',...locationFields()});}catch{ /* best effort */ }
}
export function contactChannel(href) {
  if(typeof href!=='string') return null;
  if(href.startsWith('tel:')) return 'call';
  if(href.startsWith('mailto:')) return 'email';
  try {const url=new URL(href); if(['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(url.hostname) && url.protocol==='https:') return 'whatsapp';}catch{ /* best effort */ }
  return null;
}

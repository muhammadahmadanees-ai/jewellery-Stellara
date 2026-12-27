// No personal information enters the quote request.
export function cartQuoteKey(cart) {
  return JSON.stringify(cart.map(({product,size,quantity}) => ({id:product.id,size,quantity,price:Number(product.discount_price ?? product.price)})));
}
export async function requestCartQuote(key, total, {fetcher=fetch,signal}={}) {
  const entries=JSON.parse(key);
  const response=await fetcher('/api/quote',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal,
    body:JSON.stringify(entries.map(({id,size,quantity})=>({id,size,quantity})))});
  if(!response.ok) throw Error('Quote unavailable');
  const quote=await response.json();
  if(quote.total!==total || !Array.isArray(quote.lines) || quote.lines.length!==entries.length ||
     !quote.lines.every((line,i)=>line.id===entries[i].id && line.quantity===entries[i].quantity && line.price===entries[i].price)) {
    throw Error('Price or availability changed');
  }
  return quote.total;
}
export const QUOTE_TTL=5*60*1000;

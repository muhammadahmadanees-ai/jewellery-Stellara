import {deliveryPKR} from './shipping.js';
export function quote(items,products) {
  if(!Array.isArray(items)||!items.length||items.length>100) throw Error('Invalid basket');
  const demand=new Map();
  function reserve(id,n,available) {
    const count=(demand.get(id)||0)+n;
    if(available!=null && (!Number.isSafeInteger(Number(available)) || count>Number(available))) throw Error('Unavailable');
    demand.set(id,count);
  }
  const lines=items.map(({id,quantity,size})=>{
    const p=products.find(row=>row.id===id);
    if(!p || !Number.isSafeInteger(quantity)||quantity<1||quantity>999) throw Error('Invalid product');
    if(p.stock==null) throw Error('Unavailable');
    reserve(id,quantity,p.stock);
    const color=size?.match(/^Color: ([^|]+)/)?.[1].trim();
    const data=typeof p.img==='string' && p.img.trim().startsWith('{') ? JSON.parse(p.img) : {};
    if(Object.keys(data.colors||{}).length){
      if(!Object.hasOwn(data.colors,color)) throw Error('Choose colour');
      reserve(id+':'+color,quantity,data.colorStock?.[color]);
    }
    const price=Number(p.discount_price || p.price);
    if(!Number.isFinite(Number(p.price)) || price>Number(p.price)) throw Error('Invalid discount');
    if(!Number.isFinite(price)||price<=0) throw Error('Check price');
    return {id,quantity,price};
  });
  return {lines,total:lines.reduce((sum,x)=>sum+x.price*x.quantity,deliveryPKR)};
}

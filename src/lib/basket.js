export function canAdd(cart, product, size, quantity) {
  if(!Number.isSafeInteger(quantity) || quantity<1) return false;
  const same=cart.filter(i=>i.product.id===product.id);
  if(product.stock!=null && same.reduce((s,i)=>s+i.quantity,quantity)>product.stock) return false;
  const color=size?.match(/^Color: ([^|]+)/)?.[1].trim();
  if(color && typeof product.img==='string' && product.img.trim().startsWith('{')){
    try {
      const limit=JSON.parse(product.img).colorStock?.[color];
      if(limit!=null && same.filter(i=>i.size?.split('|')[0].trim()==='Color: '+color).reduce((s,i)=>s+i.quantity,quantity)>Number(limit)) return false;
    } catch {return false}
  }
  return true;
}

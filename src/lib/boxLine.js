export const sizes=p=>p.showSizes?(p.sizes||'').split(/[,\n]/).map(s=>s.trim()).filter(Boolean):[];
export function line(p,choice={}){
  const colors=Object.keys(p.colors||{}), options=sizes(p);
  if((colors.length && !colors.includes(choice.color)) || (options.length && !options.includes(choice.size))) return null;
  const size=[colors.length && 'Color: '+choice.color,options.length && 'Size: '+choice.size].filter(Boolean).join(' | ')||null;
  const {id,name,stock,img,refcode,price,sizes:available}=p;
  return {product:{id,name,stock,img,refcode,price,sizes:available,discount_price:p.discountPrice,collection:p.collectionName},size};
}

// Only storefront routes may be reached through a prototype link.
export const aliases = {
  home:'/', story:'/about', saved:'/shop?saved=1', compare:'/shop?compare=1',
  finder:'/shop', bundle:'/#box', box:'/#box', bag:'/#bag', search:'/#search',
  guides:'/#guides', guide:'/guides/china-gold-jewellery', buying:'/guides/buying',
  shipping:'/shipping-policy', refund:'/refund-policy', terms:'/terms-and-conditions',
  privacy:'/privacy-policy', 'collection/ZE':'/collections/zircon-earrings',
  'collection/ZS':'/collections/zircon-pendants','collection/ZPS':'/collections/zircon-pendant-set'
};
export const pages=['shop','collections','faq','about','contact','checkout','shipping-policy','refund-policy','privacy-policy','terms-and-conditions'];
export function gardenTarget(hash){
  const match=/^#\/garden(?:\/(.*))?$/.exec(hash);
  if(!match)return null;
  const path=(match[1]||'').replace(/\/+$/,'');
  if(!path)return '/';
  if(Object.hasOwn(aliases,path))return aliases[path];
  if(pages.includes(path)||/^(products|collections|guides)\/[a-z0-9-]+$/.test(path))return '/'+path;
  return null;
}

"use client";
import {useState,useCallback} from 'react';
import {useRouter} from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {slugify} from '../lib/slug';
import {deliveryPKR} from '../lib/shipping';
import {useCart} from './cartStore';
import {useBox} from '../lib/gardenBox';

const icons={
  menu:'M3 6h18M3 12h18M3 18h18',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
  heart:'M12 21 3 12C-2 5 7-1 12 6 17-1 26 5 21 12Z',
  gift:'M3 10v11h18V10M2 6h20v4H2zM12 6v15M12 6C4 6 4 1 7 1Q10 1 12 6Q14 1 17 1C20 1 20 6 12 6',
  bag:'M4 7h16l1 15H3zM8 10V6a4 4 0 0 1 8 0v4'
};
function Icon({name}){
  return <svg className={'rg-'+name} aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"><path d={icons[name]}/></svg>;
}
const Browse = dynamic(()=>import('./MenuDrawer'),{ssr:false});
export default function Navbar({onToggleDrawer}) {
  const [open,setOpen]=useState(false);
  const close=useCallback(()=>setOpen(false),[]);
  const router=useRouter();
  const {cartCount,setIsCartOpen}=useCart();
  const count=useBox().length;
  return <>
    <header id="navbar" className="rg-header">
      <Link href="/shipping-policy" className="rg-delivery">Delivery Rs. {deliveryPKR} per order across Pakistan, 4–5 working days after confirmation</Link>
      <div className="rg-wrap rg-nav">
        <nav aria-label="Shop">
          <button aria-label="Shop menu" onClick={onToggleDrawer || (()=>setOpen(true))}><span>Shop ⌄</span><Icon name="menu"/></button>
          <Link href="/collections">Collections</Link>
          <Link href="/#guides">Guides</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <Link href="/" className="rg-word">STELLARA<em>Stellar Jewellery, Starry Nights.</em></Link>
        <nav aria-label="Shopping tools">
          <button aria-label="Search jewellery" onClick={()=>setOpen(true)}><Icon name="search"/></button>
          <Link aria-label="Saved pieces" href="/shop?saved=1"><Icon name="heart"/></Link>
          <Link aria-label="My box" href="/#box"><Icon name="gift"/><span>My box</span>{count>0 && <sup>{count}</sup>}</Link>
          <button aria-label="Shopping bag" onClick={()=>setIsCartOpen(true)}><Icon name="bag"/>{cartCount>0 && <sup>{cartCount}</sup>}</button>
        </nav>
      </div>
    </header>
    {open && <Browse isOpen onClose={close}
      onSelectCollection={c=>router.push('/collections/'+(c.slug||slugify(c.name)))}
      onOpenProduct={p=>router.push('/products/'+(p.slug||slugify(p.name)))}/>}
  </>;
}

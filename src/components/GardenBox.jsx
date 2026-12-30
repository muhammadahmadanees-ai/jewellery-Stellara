"use client";
import {useState} from 'react';
import Link from 'next/link';
import {sizes,line} from '../lib/boxLine';
import {canAdd} from '../lib/basket';
import {useCart} from './cartStore';
import StoreImage from './StoreImage';
import SavePiece from './SavePiece';

import {useBox,write} from "../lib/gardenBox";
export function BoxButton({id}){
  const ids=useBox();
  return ids.includes(id)?<Link className="save-piece" href="/#box-contents">View box →</Link>:
    <button className="save-piece" type="button" onClick={e=>{e.stopPropagation();write([...ids,id])}}>+ My box</button>;
}

const price=p=>p.discountPrice||p.price;
const rs=n=>'Rs. '+n.toLocaleString('en-PK');

export default function GardenBox({products,bestSellers}){
  const ids=useBox();
  const {cart,addToCart}=useCart();
  const [choices,setChoices]=useState({});
  const selected=products.filter(p=>ids.includes(p.id));
  const featured=['ZE-01','ZPS-02','ZE-03','ZS-01','ZE-02','ZPS-04'].map(code=>products.find(p=>p.refcode===code));
  const picks=[...new Set([...featured,...products].filter(Boolean))];
  const items=selected.map(p=>line(p,choices[p.id]));
  const ready=items.length===ids.length && items.length>0 && items.every(x=>x && canAdd(cart,x.product,x.size,1));
  function move(){
    if(!ready)return;
    for(const x of items) addToCart(x.product,x.size,1);
    write([]);
  }
  return <section className="rg-gather" id="box"><div className="rg-wrap">
    <h2>Build your <em>jewellery box</em></h2>
    <p>Drag a piece into your box or tap “+ My box”. <a href="#box-contents">View your box</a> to choose options and move pieces to your bag.</p>
    <div className="rg-builder">
      <div className="rg-grid">{picks.map(p=><article key={p.id} draggable={p.stock !== 0} onDragStart={e=>e.dataTransfer.setData('text/plain',p.slug)}>
        <Link href={'/products/'+p.slug}>{p.defaultImg && <StoreImage src={p.defaultImg} alt=""/>}<h3>{p.name}</h3></Link>
        <b>{rs(price(p))}</b>
        <div><SavePiece id={p.id}/> {p.stock === 0 ? <span>Sold out</span> : <BoxButton id={p.id}/>}</div>
      </article>)}</div>
      <aside id="box-contents" style={{ scrollMarginTop: 160 }} className="rg-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{
        e.preventDefault();
        const slug=e.dataTransfer.getData('text/plain');
        const p=products.find(x=>x.slug===slug);
        if(p && p.stock !== 0 && !ids.includes(p.id))write([...ids,p.id]);
      }}>
        <h3><i className="fas fa-gift" aria-hidden="true"/> My jewellery box</h3>
        {ids.length!==selected.length && <p>A piece is no longer listed. Clear your box to start again.</p>}
        {!selected.length && <p>Drop your favourites here.</p>}
        {selected.map((p,i)=><div key={p.id} className="rg-line">
          <Link href={'/products/'+p.slug}>{p.name}</Link> · {rs(price(p))}
          {Object.entries({color:Object.keys(p.colors||{}),size:sizes(p)}).map(([k,list])=>list.length>0 &&
            <select key={k} aria-label={p.name+' '+k} value={choices[p.id]?.[k]||''} onChange={e=>setChoices({...choices,[p.id]:{...choices[p.id],[k]:e.target.value}})}>
              <option value="">Choose {k}</option>
              {list.map(x=><option key={x} disabled={k==='color' && p.colorStock?.[x]===0}>{x}</option>)}
            </select>)}
          {(p.stock===0 || (items[i] && !canAdd(cart,items[i].product,items[i].size,1))) && <p>Unavailable in this quantity</p>}
          <button className="save-piece" onClick={()=>write(ids.filter(id=>id!==p.id))}>Remove</button>
        </div>)}
        <p aria-live="polite">{selected.length} selected · <b>{rs(selected.reduce((s,p)=>s+price(p),0))}</b> before delivery</p>
        <button className="rg-primary" disabled={!ready} onClick={move}>Move all to bag</button>
        {ids.length>0 && <button className="save-piece" onClick={()=>write([])}>Clear box</button>}
      </aside>
    </div>
    <Link className="rg-outline" href="/shop">Shop all jewellery →</Link>
    {bestSellers.length>0 && <div className="rg-row rg-best"><strong>Best sellers</strong>{bestSellers.map(p=><Link key={p.id} href={'/products/'+p.slug}>{p.name}</Link>)}</div>}
  </div></section>;
}

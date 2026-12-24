"use client";
import {useState} from 'react';
import Link from 'next/link';
import StoreImage from './StoreImage';
export default function GardenCompare({products}){
  const [pair,setPair]=useState([0,1]);
  return <section><h2>Compare pieces</h2>
    <div className="rg-pair">{pair.map((index,i)=>{
      const p=products[index];
      if(!p)return null;
      return <article key={i}>
        <select aria-label={'Piece '+(i+1)} value={index} onChange={e=>setPair(pair.map((v,j)=>j===i?Number(e.target.value):v))}>
          {products.map((item,j)=><option key={item.id} value={j} disabled={pair[1-i]===j}>{item.name}</option>)}
        </select>
        <Link href={'/products/'+p.slug}>{p.defaultImg && <StoreImage src={p.defaultImg} alt=""/>}{p.name} →</Link>
        <p>Rs. {(p.discountPrice||p.price).toLocaleString('en-PK')}</p>
        <p>{p.collectionName}</p><p>{Object.keys(p.colors).join(', ')}</p>
        <p>{p.stock===0?'Sold out':p.stock>0?'In stock':'Check availability'}</p>
      </article>;
    })}</div>
  </section>;
}

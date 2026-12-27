"use client";
import {useState} from "react";
import dimensions from '../lib/local-image-dimensions.json';
import {variant} from "../lib/variant";
export default function StoreImage({src,slot=640,alt='',loading='lazy',...props}) {
  const [failed,setFailed]=useState(null);
  const responsive=variant(src,640,'webp')!==variant(src,640,'avif') && failed!==src;
  const candidates=[160,240,400,640,960,1280,1920].filter(n=>n<=slot);
  const set=format=>candidates.map(n=>variant(src,n,format)+' '+n+'w').join(', ');
  const sizes=src==='/hero.png'?'(max-width: 760px) 88vw, 48vw':slot===1920?'90vw':slot<=240?slot+'px':slot<=640?'(max-width: 700px) 48vw, 360px':'(max-width: 800px) 95vw, 640px';
  const asset=variant(src,640)?.split?.('/')?.at(-2);
  const known=dimensions[src] || dimensions[asset];
  const img=<img width={known?.width} height={known?.height} {...props} src={responsive?variant(src,slot):src} alt={alt} decoding="async" loading={loading}
    onError={event=>responsive?setFailed(src):props.onError?.(event)} srcSet={responsive?set('webp'):undefined} sizes={responsive?sizes:undefined}/>;
  return responsive?<picture style={{display:'contents'}}><source type="image/avif" srcSet={set('avif')} sizes={sizes}/>{img}</picture>:img;
}

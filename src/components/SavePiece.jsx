"use client";
import {key,useSaved} from "../lib/saved";
export default function SavePiece({id}){
  const saved=useSaved(), active=saved.includes(id);
  return <button type="button" className="save-piece" aria-pressed={active} onClick={e=>{
    e.stopPropagation();
    try {
      localStorage.setItem(key,JSON.stringify(active?saved.filter(x=>x!==id):[...saved,id]));
      window.dispatchEvent(new Event('favourites'));
    } catch {window.alert('Enable browser storage to save pieces.')}
  }}>{active?'♥ Saved':'♡ Save'}</button>;
}

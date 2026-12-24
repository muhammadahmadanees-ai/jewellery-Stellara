"use client";
import {useSyncExternalStore} from "react";
const key='stellara_box_v1';
function read(){try{return localStorage.getItem(key)||'[]'}catch{return '[]'}}
function watch(fn){
  window.addEventListener('storage',fn);
  window.addEventListener('gardenbox',fn);
  return ()=>{window.removeEventListener('storage',fn);window.removeEventListener('gardenbox',fn)};
}
export function useBox(){
  const raw=useSyncExternalStore(watch,read,()=>'[]');
  try {
    const ids=JSON.parse(raw);
    return Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==='string'||typeof id==='number'))]:[];
  }catch{return []}
}
export function write(ids){
  try{
    localStorage.setItem(key,JSON.stringify(ids));
    window.dispatchEvent(new Event('gardenbox'));
  }catch{window.alert('Enable browser storage to use your jewellery box.')}
}

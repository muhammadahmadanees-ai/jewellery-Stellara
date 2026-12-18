"use client";
import {useSyncExternalStore} from 'react';
export const key='stellara_favourites_v1';
function read(){try{return localStorage.getItem(key)||'[]'}catch{return '[]'}}
function watch(fn){
  window.addEventListener('storage',fn);
  window.addEventListener('favourites',fn);
  return ()=>{window.removeEventListener('storage',fn);window.removeEventListener('favourites',fn)};
}
export function useSaved(){
  const raw=useSyncExternalStore(watch,read,()=>'[]');
  try{const ids=JSON.parse(raw);return Array.isArray(ids)?ids:[]}catch{return []}
}

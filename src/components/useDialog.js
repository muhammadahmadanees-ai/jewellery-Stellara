import {useEffect} from 'react';
export function useDialog(ref,active,close) {
  useEffect(()=>{
    const el=ref.current;
    if(!el||!active) return;
    const previous=document.activeElement;
    const controls=()=>Array.from(el.querySelectorAll('button:not([disabled]),a[href],input,select,[tabindex="0"]')).filter(n=>n.getClientRects().length);
    controls()[0]?.focus();
    function onKey(e){
      if(e.key==='Escape') close();
      if(e.key!=='Tab')return;
      const list=controls(),first=list[0],last=list.at(-1);
      if(e.shiftKey && document.activeElement===first){e.preventDefault();last?.focus()}
      if(!e.shiftKey && document.activeElement===last){e.preventDefault();first?.focus()}
    }
    document.addEventListener('keydown',onKey);
    return ()=>{document.removeEventListener('keydown',onKey);previous?.focus()};
  },[ref,active,close]);
}

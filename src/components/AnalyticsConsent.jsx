"use client";
import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {contactChannel,trackContact} from '../lib/analytics';

const KEY = 'stellara-analytics-choice';
const EVENT = 'stellara-consent-change';
/* global process */
const ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const valid = /^G-[A-Z0-9]+$/.test(ID || '');
const subscribe = fn => {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener(EVENT, fn); window.removeEventListener('storage', fn); };
};
const snapshot = () => { try { return localStorage.getItem(KEY) || ''; } catch { return window.stellaraAnalyticsChoice || ''; } };
const serverSnapshot = () => '';
function save(choice) {
  window.stellaraAnalyticsChoice = choice;
  try { localStorage.setItem(KEY, choice); } catch { /* Session-only choice. */ }
  window.stellaraAnalyticsConsent = choice === 'yes';
  window['ga-disable-'+ID] = choice !== 'yes';
  window.dispatchEvent(new Event(EVENT));
}
function initTag() {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('consent','update',{analytics_storage:'granted'});
  window.gtag('js',new Date());
  window.gtag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+'/',page_referrer:''});
  const script=document.createElement('script');
  script.async=true;
  script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ID);
  document.head.appendChild(script);
}
export default function AnalyticsConsent() {
  const choice=useSyncExternalStore(subscribe,snapshot,serverSnapshot);
  const path=usePathname();
  const [editing,setEditing]=useState(false);
  useEffect(()=>{
    const click=e=>{
      const target=e.target instanceof Element ? e.target.closest('a[href]') : null;
      if(!target) return;
      const channel=contactChannel(target.href);
      if(channel) trackContact(channel);
    };
    document.addEventListener('click',click);
    return ()=>document.removeEventListener('click',click);
  },[]);
  const publicPage=!/^\/(admin|checkout)(\/|$)/.test(path);
  useEffect(()=>{
    if(!valid) return;
    window.stellaraAnalyticsConsent=choice==='yes' && !path.startsWith('/admin');
    window['ga-disable-'+ID]=!window.stellaraAnalyticsConsent;
    if(!window.stellaraAnalyticsConsent) return;
    initTag();
    if(!publicPage) return;
    window.gtag('consent','update',{analytics_storage:'granted'});
    window.gtag('event','page_view',{page_location:location.origin+path,page_referrer:'',page_title:document.title});
  },[choice,path,publicPage]);
  if (!valid || !publicPage) return null;
  return <>
    <button type="button" onClick={()=>setEditing(true)} className="save-piece" style={{position:'fixed',bottom:8,left:8,zIndex:95}}>Cookie settings</button>
    {(!choice || editing) && <aside aria-label="Analytics cookie choices" style={{position:'fixed',bottom:48,left:12,right:12,maxWidth:420,zIndex:96,background:'#fff',color:'#222',border:'1px solid #ddd',padding:16,borderRadius:12,boxShadow:'0 3px 16px #0002'}}>
      <p>Allow optional analytics to help improve the store? Shopping works without it. Read our <Link href="/privacy-policy">privacy policy</Link>.</p>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        <button className="rg-outline" onClick={()=>{save('no');setEditing(false);}}>Reject analytics</button>
        <button className="rg-primary" onClick={()=>{save('yes');setEditing(false);}}>Allow analytics</button>
      </div>
    </aside>}
  </>;
}

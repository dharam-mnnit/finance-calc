'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import {Moon,Sun} from 'lucide-react';
const THEME='fincalc-theme-v1',CONSENT='fincalc-analytics-v1';
const read=(key:string)=>{try{return localStorage.getItem(key);}catch{return null;}};
const write=(key:string,value:string)=>{try{localStorage.setItem(key,value);}catch{}};
export function ThemeToggle(){
 const [dark,setDark]=useState(false);
 useEffect(()=>{const saved=read(THEME),value=saved==='dark'||(saved===null&&window.matchMedia('(prefers-color-scheme: dark)').matches);setDark(value);document.documentElement.dataset.theme=value?'dark':'light';},[]);
 return <button type="button" className="theme-toggle" aria-label={dark?'Switch to light theme':'Switch to dark theme'} aria-pressed={dark} onClick={()=>{const next=!dark;setDark(next);document.documentElement.dataset.theme=next?'dark':'light';write(THEME,next?'dark':'light');}}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button>;
}
type AnalyticsWindow=Window & {dataLayer?:unknown[];gtag?:(...args:unknown[])=>void;[key:string]:unknown};
export function AnalyticsConsent({id}:{id:string}){
 const pathname=usePathname(),[choice,setChoice]=useState<string|null>(null),[ready,setReady]=useState(false),[open,setOpen]=useState(false);
 useEffect(()=>{setChoice(read(CONSENT));setReady(true);},[]);
 useEffect(()=>{
  if(!id||choice!=='granted')return;
  const w=window as unknown as AnalyticsWindow;w['ga-disable-'+id]=false;
  if(!w.gtag){w.dataLayer=w.dataLayer||[];w.gtag=function(){w.dataLayer!.push(arguments);};w.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});w.gtag('js',new Date());w.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});w.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});}
  w.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  if(!document.getElementById('fincalc-ga')){const script=document.createElement('script');script.id='fincalc-ga';script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(script);}
  w.gtag('event','page_view',{send_to:id,page_location:location.origin+pathname,page_title:document.title});
 },[id,choice,pathname]);
 function choose(value:string){if(value==='denied'){const w=window as unknown as AnalyticsWindow;w['ga-disable-'+id]=true;w.gtag?.('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});}write(CONSENT,value);setChoice(value);setOpen(false);}
 if(!id||!ready)return null;
 return <><button type="button" className="privacy-pref subtle-btn" onClick={()=>setOpen(x=>!x)}>Analytics preferences</button>{(choice===null||open)&&<aside className="consent-panel" aria-label="Optional analytics"><strong>Optional analytics</strong><p>Allow visitor measurement with Google Analytics? Calculator inputs are never intentionally sent. Declining leaves the tools fully usable. Change your choice at any time.</p><div><button className="secondary-btn" onClick={()=>choose('denied')}>Decline analytics</button><button className="primary-btn" onClick={()=>choose('granted')}>Allow analytics</button></div></aside>}</>;
}

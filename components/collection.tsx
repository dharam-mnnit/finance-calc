'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Star,History} from 'lucide-react';
import {sanitizeSlugs,toolPaths} from '../lib/navigation';
const FAV='fincalc-favorites-v1',RECENT='fincalc-recent-v1',EVENT='fincalc-library-change';
function read(key:string,max=50){try{return sanitizeSlugs(JSON.parse(localStorage.getItem(key)||'[]'),max);}catch{return [];}}
function write(key:string,list:string[]){try{localStorage.setItem(key,JSON.stringify(list));window.dispatchEvent(new Event(EVENT));return true;}catch{return false;}}
export function FavoriteTool({slug}:{slug:string}){
 const [saved,setSaved]=useState(false),[message,setMessage]=useState('');
 useEffect(()=>{const update=()=>setSaved(read(FAV).includes(slug));update();write(RECENT,[slug,...read(RECENT,8).filter(x=>x!==slug)].slice(0,8));window.addEventListener(EVENT,update);window.addEventListener('storage',update);return()=>{window.removeEventListener(EVENT,update);window.removeEventListener('storage',update);};},[slug]);
 return <div className="favorite-action"><button type="button" className="secondary-btn" aria-pressed={saved} onClick={()=>{const old=read(FAV);const next=saved?old.filter(s=>s!==slug):[slug,...old].slice(0,50);if(write(FAV,next)){setSaved(!saved);setMessage(saved?'Removed from favorites.':'Saved on this device.');}else setMessage('Local storage is unavailable.');}}><Star size={17} fill={saved?'currentColor':'none'} aria-hidden="true"/>{saved?'Saved':'Save calculator'}</button><span role="status" className="muted">{message}</span></div>;
}
export function LocalCollections(){
 const [favorites,setFavorites]=useState<string[]>([]),[recent,setRecent]=useState<string[]>([]);
 useEffect(()=>{const update=()=>{setFavorites(read(FAV));setRecent(read(RECENT,8));};update();window.addEventListener(EVENT,update);window.addEventListener('storage',update);return()=>{window.removeEventListener(EVENT,update);window.removeEventListener('storage',update);};},[]);
 function links(ids:string[]){return ids.map(s=>{const t=toolPaths.find(x=>x.slug===s)!;return <Link prefetch={false} className="collection-link" key={s} href={'/calculators/'+s+'/'}>{t.name}</Link>});}
 if(!favorites.length&&!recent.length)return null;
 return <section className="section local-collection" aria-label="Your calculators"><div className="section-head"><h2>Your calculators</h2><button className="subtle-btn" onClick={()=>{const a=write(FAV,[]),b=write(RECENT,[]);if(a&&b){setFavorites([]);setRecent([]);}}}>Clear saved lists</button></div>{favorites.length>0&&<><h3><Star size={17}/> Favorites</h3><div className="collection-list">{links(favorites)}</div></>}{recent.length>0&&<><h3><History size={17}/> Recently visited</h3><div className="collection-list">{links(recent)}</div></>}</section>;
}

/** Static-build configuration. Values are public identifiers, never secrets. */
export type SiteSettings={origin:string;indexable:boolean;googleVerification:string;publisherId:string;analyticsId:string;contactEmail:string};
export function siteSettings(env:Record<string,string|undefined>):SiteSettings{
 const raw=env.NEXT_PUBLIC_SITE_URL?.trim()||'';
 let origin='http://localhost:3000',configured=false;
 if(raw){try{const u=new URL(raw);if((u.protocol==='https:'||u.protocol==='http:')&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash){origin=u.origin;configured=u.protocol==='https:'&&!['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&!u.hostname.endsWith('.example');}}catch{}}
 const indexable=configured&&env.NEXT_PUBLIC_INDEXABLE==='true';
 const token=env.NEXT_PUBLIC_GOOGLE_VERIFICATION?.trim()||'';
 const publisher=env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID?.trim()||'';
 const ga=env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim()||'';
 const email=env.NEXT_PUBLIC_CONTACT_EMAIL?.trim()||'';
 return {origin,indexable,googleVerification:/^[A-Za-z0-9_-]{10,200}$/.test(token)?token:'',publisherId:/^ca-pub-\d{16}$/.test(publisher)?publisher:'',analyticsId:indexable&&/^G-[A-Z0-9]{5,20}$/.test(ga)?ga:'',contactEmail:/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)?email:''};
}
export const site=siteSettings({
 NEXT_PUBLIC_SITE_URL:process.env.NEXT_PUBLIC_SITE_URL,
 NEXT_PUBLIC_INDEXABLE:process.env.NEXT_PUBLIC_INDEXABLE,
 NEXT_PUBLIC_GOOGLE_VERIFICATION:process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
 NEXT_PUBLIC_ADSENSE_PUBLISHER_ID:process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID,
 NEXT_PUBLIC_GA_MEASUREMENT_ID:process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
 NEXT_PUBLIC_CONTACT_EMAIL:process.env.NEXT_PUBLIC_CONTACT_EMAIL,
});
export function adsText(publisherId:string){return /^ca-pub-\d{16}$/.test(publisherId)?'google.com, '+publisherId.slice(3)+', DIRECT, f08c47fec0942fa0\n':'# No authorized advertising sellers configured.\n';}
export const absolute=(path:string)=>new URL(path,site.origin).href;
export function breadcrumbData(items:{name:string;path:string}[]){return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((x,i)=>({'@type':'ListItem',position:i+1,name:x.name,item:absolute(x.path)}))};}
export function jsonLd(data:unknown){return JSON.stringify(data).replace(/</g,'\\u003c');}

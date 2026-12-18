// Explicit, read-only post-deployment smoke check. Never deploys or changes a site.
// Usage: npm run check:live -- https://<your-financial-calculator-domain>
import {performance} from 'node:perf_hooks';
import {isIP} from 'node:net';
const input=process.argv[2];
let base;try{base=new URL(input);}catch{}
if(!base||base.protocol!=='https:'||base.pathname!=='/'||base.search||base.hash||base.username||base.password||!base.hostname.includes('.')||isIP(base.hostname)||/(^|\.)(localhost|example|invalid|test|local|internal|home|lan)$/.test(base.hostname)||/(^|\.)example\.(com|org|net)$/.test(base.hostname)){
 console.error('Provide your separate real HTTPS origin, without a URL path or credentials. No site is contacted unless this argument is valid.');process.exit(1);
}
const paths=['/','/calculators/sip/','/calculators/emi/','/calculators/income-tax/','/category/investment/','/privacy/','/contact/','/robots.txt','/sitemap.xml','/ads.txt','/__fincalc_missing_page_check__/'];
let failed=0;
for(const path of paths){
 const start=performance.now(),url=new URL(path,base);
 try{
  const r=await fetch(url,{signal:AbortSignal.timeout(10000),redirect:'manual'}),body=await r.text(),expected=path.startsWith('/__fincalc_missing')?404:200;
  const html=expected===200&&path.endsWith('/');
  let ok=r.status===expected;
  if(html)ok&&=body.includes('<h1')&&body.includes('rel="canonical" href="'+url.href+'"')&&!body.includes('name="robots" content="noindex');
  if(path==='/robots.txt')ok&&=!body.includes('Disallow: /')&&body.includes(base.origin+'/sitemap.xml');
  if(path==='/sitemap.xml')ok&&=body.includes(base.origin+'/calculators/sip/')&&(body.match(/<loc>/g)||[]).length===276;
  if(expected===200)ok&&=r.headers.get('x-content-type-options')==='nosniff'&&r.headers.get('x-frame-options')==='DENY';
  console.log((ok?'PASS':'FAIL')+' '+r.status+' '+Math.round(performance.now()-start)+'ms '+path);
  if(!ok)failed++;
 }catch(e){console.error('FAIL '+path+': '+String(e));failed++;}
}
console.log('Live smoke checks: '+(paths.length-failed)+'/'+paths.length+' passed. Request timing is not a Core Web Vitals score.');
if(failed)process.exitCode=1;

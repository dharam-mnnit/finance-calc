import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {createPreviewServer,securityHeaders} from './preview-server.mjs';
import {request} from 'node:http';
const root=resolve('out'),server=createPreviewServer(root);
const dirs=folder=>readdirSync(join(root,folder),{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name);
const pages=['/',...dirs('calculators').map(x=>'/calculators/'+x+'/'),...dirs('category').map(x=>'/category/'+x+'/'),...['about','privacy','disclaimer','contact','methodology'].map(x=>'/'+x+'/')];
assert.equal(pages.length,276);
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const port=server.address().port;
const base='http://127.0.0.1:'+port;
const checks={htmlRoutes:0,assets:0,protocolChecks:0};
function verifyHeaders(response){for(const [name,value] of Object.entries(securityHeaders))assert.equal(response.headers.get(name),value);assert.equal(response.headers.get('X-Robots-Tag'),'noindex, nofollow');}
function raw(path,method='GET'){return new Promise((resolve,reject)=>{const req=request({hostname:'127.0.0.1',port,path,method},res=>{res.resume();res.on('end',()=>resolve(res));});req.on('error',reject);req.end();});}
try{
 const assets=new Set();
 for(let i=0;i<pages.length;i+=12)await Promise.all(pages.slice(i,i+12).map(async path=>{
  const response=await fetch(base+path,{redirect:'manual'});assert.equal(response.status,200,path);verifyHeaders(response);assert.match(response.headers.get('content-type'),/text\/html/);
  const body=await response.text();assert.match(body,/<h1(?:\s|>)/,path);assert.match(body,/<title>[^<]+<\/title>/,path);
  for(const m of body.matchAll(/(?:src|href)="(\/_next\/static\/[^"?#]+)"/g))assets.add(m[1]);
  checks.htmlRoutes++;
 }));
 for(let i=0,paths=[...assets];i<paths.length;i+=12)await Promise.all(paths.slice(i,i+12).map(async path=>{
  const res=await fetch(base+path);assert.equal(res.status,200,path);assert.ok(Number(res.headers.get('content-length'))>0,path);assert.match(res.headers.get('cache-control'),/immutable/);verifyHeaders(res);await res.arrayBuffer();checks.assets++;
 }));
 for(const path of ['/robots.txt','/sitemap.xml','/ads.txt']){const r=await fetch(base+path);assert.equal(r.status,200,path);verifyHeaders(r);await r.text();checks.protocolChecks++;}
 const missing=await fetch(base+'/does-not-exist-qa/');assert.equal(missing.status,404);checks.protocolChecks++;
 const head=await fetch(base+'/',{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');checks.protocolChecks++;
 const redirect=await fetch(base+'/calculators/sip?test=1',{redirect:'manual'});assert.equal(redirect.status,308);assert.equal(redirect.headers.get('location'),'/calculators/sip/?test=1');checks.protocolChecks++;
 for(const path of ['//calculators/sip','/%2fcalculators/sip','/../package.json','/%2e%2e/package.json','/%252e%252e/package.json','/%5c..%5cpackage.json','/%00','/.env','/%2Egit/config']){const r=await raw(path);assert.equal(r.statusCode,400,path);checks.protocolChecks++;}
 assert.equal((await raw('/','POST')).statusCode,405);checks.protocolChecks++;
 assert.equal((await raw('/_headers')).statusCode,404);checks.protocolChecks++;
 assert.equal(checks.htmlRoutes,276);
 // Validate deployment header manifest exists in export and includes all expected headers.
 const manifest=readFileSync(join(root,'_headers'),'utf8');for(const [key,val] of Object.entries(securityHeaders))assert.ok(manifest.includes(key+': '+val),key);
 console.log(JSON.stringify(checks,null,2));
}finally{await new Promise(r=>server.close(r));}

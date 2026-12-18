// Static transfer-size budget, not measured browser/Lighthouse performance.
import {readdirSync,readFileSync,statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const root=resolve('out');
const dirs=folder=>readdirSync(join(root,folder),{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name);
const routes=['/',...dirs('calculators').map(x=>'/calculators/'+x+'/'),...dirs('category').map(x=>'/category/'+x+'/'),...['about','privacy','disclaimer','contact','methodology'].map(x=>'/'+x+'/')];
const cache=new Map();
const bytes=file=>{if(!cache.has(file)){const buffer=readFileSync(file);cache.set(file,{raw:buffer.length,gzip:gzipSync(buffer,{level:9}).length});}return cache.get(file);};
let max={htmlRaw:0,htmlGzip:0,jsGzip:0,cssGzip:0,totalGzip:0};let worst={};
const limits={htmlRaw:256*1024,htmlGzip:80*1024,jsGzip:300*1024,cssGzip:40*1024,totalGzip:400*1024};
for(const path of routes){
 const file=join(root,path,'index.html'),data=bytes(file),html=readFileSync(file,'utf8');
 const staticAssets=[...new Set([...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"?#]+\.(?:js|css))"/g)].map(m=>m[1]))];
 let jsGzip=0,cssGzip=0;
 for(const asset of staticAssets){const size=bytes(join(root,asset));if(asset.endsWith('.js'))jsGzip+=size.gzip;else cssGzip+=size.gzip;}
 const measures={htmlRaw:data.raw,htmlGzip:data.gzip,jsGzip,cssGzip,totalGzip:data.gzip+jsGzip+cssGzip};
 for(const [key,value] of Object.entries(measures)){if(value>max[key]){max[key]=value;worst[key]=path;}assert.ok(value<=limits[key],path+' '+key+' '+value+' exceeds budget '+limits[key]);}
}
assert.equal(routes.length,276);
console.log(JSON.stringify({routesChecked:routes.length,maxBytes:max,worstRoutes:worst,limitsBytes:limits,method:'gzip estimate of static HTML and referenced initial JS/CSS; excludes lazy requests, headers, fonts, browser rendering and analytics'},null,2));

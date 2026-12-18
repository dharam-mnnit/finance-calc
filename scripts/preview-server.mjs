// Dependency-free localhost-only preview of a completed static Next.js export.
// Not a production reverse proxy. Deploy only out/ to a real static host.
import http from 'node:http';
import {createReadStream,statSync,existsSync,readFileSync,realpathSync} from 'node:fs';
import {resolve,join,relative,sep,extname} from 'node:path';
import {pathToFileURL} from 'node:url';

export const securityHeaders={
 'X-Content-Type-Options':'nosniff',
 'X-Frame-Options':'DENY',
 'Referrer-Policy':'strict-origin-when-cross-origin',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.ico':'image/x-icon','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff','.map':'application/json; charset=utf-8'};
const isWithin=(root,candidate)=>{const r=relative(root,candidate);return r===''||(!r.startsWith('..'+sep)&&r!=='..'&&!r.startsWith(sep)&&!r.includes(':'));};
const file=(p)=>{try{return statSync(p).isFile();}catch{return false;}};
const directory=(p)=>{try{return statSync(p).isDirectory();}catch{return false;}};
export function createPreviewServer(rootPath=resolve('out')){
 if(!file(join(rootPath,'index.html')))throw new Error('Production export missing. Run npm run build first.');
 const root=realpathSync(rootPath);
 const previewNoIndex=readFileSync(join(root,'robots.txt'),'utf8').includes('Disallow: /');
 return http.createServer((req,res)=>{
  for(const [k,v] of Object.entries(securityHeaders))res.setHeader(k,v);
  // Local listener is never a production site, even with a launch-configured export.
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('Cache-Control','no-cache');
  const respond=(status,text)=>{res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8'});res.end(req.method==='HEAD'?'':text);};
  if(!['GET','HEAD'].includes(req.method||'')){res.setHeader('Allow','GET, HEAD');return respond(405,'Method not allowed');}
  let pathname;
  try{
   // Decode once, reject traversal and encoded separator/control tricks before resolution.
   const raw=(req.url||'/').split('?')[0];
   pathname=decodeURIComponent(raw);
   if(!pathname.startsWith('/')||pathname.startsWith('//')||pathname.includes('\\')||/%[0-9a-f]{2}/i.test(pathname)||/[\u0000-\u001f\u007f]/.test(pathname)||pathname.split('/').some(s=>s==='.'||s==='..'||s.startsWith('.')))return respond(400,'Invalid path');
  }catch{return respond(400,'Invalid path');}
  let target=resolve(root,'.'+pathname);
  if(!isWithin(root,target))return respond(400,'Invalid path');
  // Deployment configuration files aren't web assets.
  if(['/_headers','/_redirects'].includes(pathname))return respond(404,'Not found');
  if(directory(target)){
   if(!pathname.endsWith('/')){res.writeHead(308,{Location:pathname+'/'+((req.url||'').includes('?')?'?'+req.url.split('?').slice(1).join('?'):'' )});return res.end();}
   target=join(target,'index.html');
  }
  let status=200;
  if(!file(target)){status=404;target=join(root,'404.html');if(!file(target))return respond(status,'Not found');}
  let resolved;
  try{resolved=realpathSync(target);}catch{return respond(404,'Not found');}
  if(!isWithin(root,resolved))return respond(404,'Not found');
  const extension=extname(resolved);
  res.setHeader('Content-Type',types[extension]||'application/octet-stream');
  res.setHeader('Content-Length',statSync(resolved).size);
  if(status===200&&pathname.startsWith('/_next/static/'))res.setHeader('Cache-Control','public, max-age=31536000, immutable');
  if(previewNoIndex)res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.writeHead(status);
  if(req.method==='HEAD')return res.end();
  const stream=createReadStream(resolved);stream.on('error',()=>res.destroy());stream.pipe(res);
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const port=Number(process.env.PORT||'3000');
 if(!Number.isInteger(port)||port<1||port>65535)throw new Error('PORT must be an integer from 1 to 65535.');
 const server=createPreviewServer();server.listen(port,'127.0.0.1',()=>console.log('FinCalc preview available at http://localhost:'+port));
}

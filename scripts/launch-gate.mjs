// Preflight for an intentionally public build; this cannot verify DNS ownership,
// account approval, financial correctness, or live host headers.
import {readFileSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {isIP} from 'node:net';
const root=resolve('out');
const read=p=>readFileSync(join(root,p),'utf8');
if(!existsSync(join(root,'index.html'))){console.error('Run npm run build before launch:check.');process.exit(1);}
const html=read('index.html'),robots=read('robots.txt'),contact=read('contact/index.html');
const origin=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]||'';
const checks=[];
const check=(name,pass,details)=>checks.push({name,pass,details});
let u;try{u=new URL(origin);}catch{}
const host=u?.hostname||'';
check('Real HTTPS domain',!!u&&u.protocol==='https:'&&host.includes('.')&&!isIP(host)&&!/(^|\.)(localhost|example|invalid|test|local|internal|home|lan)$/.test(host)&&!/(^|\.)example\.(com|org|net)$/.test(host),'Set NEXT_PUBLIC_SITE_URL to the separate real HTTPS domain.');
check('Indexing enabled',!robots.includes('Disallow: /')&&!html.includes('noindex'), 'Set NEXT_PUBLIC_INDEXABLE=true only after approval to launch.');
check('Sitemap uses configured origin',!!u&&read('sitemap.xml').includes(u.origin+'/calculators/sip/'), 'Rebuild after setting domain.');
const email=contact.match(/href="mailto:([^"]+)"/)?.[1]||'';
check('Real public contact email',/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)&&!/(@|\.)example\.(com|org|net)$/.test(email),'Configure NEXT_PUBLIC_CONTACT_EMAIL with a monitored address.');
check('Static host security manifest',existsSync(join(root,'_headers')),'Include _headers or set equivalent host response headers.');
for(const c of checks)console.log((c.pass?'PASS':'BLOCK')+' '+c.name+(c.pass?'':' — '+c.details));
if(checks.some(c=>!c.pass)){console.error('Launch gate blocked. Local preview and development remain available.');process.exitCode=1;}else{console.log('Local configuration gate passed. Complete browser, financial, hosting, and account checks before publishing.');}

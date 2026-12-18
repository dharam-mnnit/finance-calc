import {readFileSync,readdirSync,statSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('out');
const read=p=>readFileSync(p,'utf8');
const dirs=p=>readdirSync(p,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name);
const calculators=dirs(join(root,'calculators'));
const categories=dirs(join(root,'category'));
assert.equal(calculators.length,250);
assert.equal(categories.length,20);
const files=[join(root,'index.html'),...calculators.map(s=>join(root,'calculators',s,'index.html')),...categories.map(s=>join(root,'category',s,'index.html')),...['about','privacy','disclaimer','contact','methodology'].map(s=>join(root,s,'index.html'))];
const canonicalUrls=new Set(),titles=new Set();let links=0,schemas=0;let max=0;let origin;
for(const file of files){
 const html=read(file);max=Math.max(max,statSync(file).size);
 const title=html.match(/<title>(.*?)<\/title>/)?.[1];
 assert.ok(title,file);assert.ok(!titles.has(title),'Duplicate title: '+title);titles.add(title);
 assert.match(html,/<meta name="description" content="[^"]+"/,file);
 const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
 assert.ok(canonical,'Missing canonical '+file);assert.ok(!canonicalUrls.has(canonical),'Duplicate canonical '+canonical);canonicalUrls.add(canonical);
 const url=new URL(canonical);origin??=url.origin;assert.equal(url.origin,origin);
 assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,file);
 for(const match of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)"/g)){
  const path=match[1];if(path.startsWith('//'))continue;
  const target=join(root,path);assert.ok(existsSync(join(target,'index.html'))||existsSync(target),'Broken link: '+file+' -> '+path);links++;
 }
 for(const match of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)){JSON.parse(match[1]);schemas++;}
 if(file.includes('/calculators/')||file.includes('\\calculators\\')){assert.match(html,/Frequently asked questions/,file);assert.match(html,/Assumptions and limitations/,file);assert.match(html,/BreadcrumbList/,file);assert.match(html,/WebApplication/,file);}
 assert.ok(!/<script[^>]+src="https:\/\/(?:www\.googletagmanager\.com|pagead2\.googlesyndication\.com)/.test(html),'Third-party tag unexpectedly present in static HTML');
}
const sitemap=read(join(root,'sitemap.xml'));assert.equal((sitemap.match(/<loc>/g)||[]).length,276);
for(const canonical of canonicalUrls)assert.ok(sitemap.includes(canonical),'Missing sitemap URL: '+canonical);
const robots=read(join(root,'robots.txt'));
if(robots.includes('Disallow: /'))assert.match(read(join(root,'index.html')),/<meta name="robots" content="noindex, nofollow"/);
assert.ok(existsSync(join(root,'ads.txt')));
console.log(JSON.stringify({calculatorPages:calculators.length,categoryPages:categories.length,htmlPagesChecked:files.length,uniqueTitles:titles.size,uniqueCanonicals:canonicalUrls.size,internalLinksChecked:links,jsonLdBlocks:schemas,sitemapUrls:276,largestHtmlBytes:max,origin,previewNoIndex:robots.includes('Disallow: /')},null,2));

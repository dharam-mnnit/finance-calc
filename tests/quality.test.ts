import test from 'node:test';
import assert from 'node:assert/strict';
import {defs,defaults,validate,fieldError} from '../lib/engine';
import {categories,tools} from '../lib/catalog';
import {categoryGuidance,topicFaqs} from '../lib/content';
import {siteSettings,adsText,breadcrumbData,jsonLd} from '../lib/site';
import {searchTools,relatedSlugs,sanitizeSlugs} from '../lib/navigation';
import {toolSummaries} from '../lib/tool-summary';

test('preview configuration does not index or load analytics',()=>{const p=siteSettings({NEXT_PUBLIC_GA_MEASUREMENT_ID:'G-ABCDEF1234',NEXT_PUBLIC_INDEXABLE:'true'});assert.equal(p.indexable,false);assert.equal(p.analyticsId,'');assert.equal(p.origin,'http://localhost:3000');});
test('valid launch settings and ads authorization; credentials and URL paths rejected',()=>{
 const p=siteSettings({NEXT_PUBLIC_SITE_URL:'https://finance.example.org/',NEXT_PUBLIC_INDEXABLE:'true',NEXT_PUBLIC_CONTACT_EMAIL:'feedback@example.org',NEXT_PUBLIC_ADSENSE_PUBLISHER_ID:'ca-pub-1234567890123456',NEXT_PUBLIC_GA_MEASUREMENT_ID:'G-ABCDE12345'});
 assert.equal(p.indexable,true);assert.equal(p.origin,'https://finance.example.org');assert.equal(p.analyticsId,'G-ABCDE12345');assert.equal(adsText(p.publisherId),'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n');
 for(const origin of ['javascript:alert(1)','https://user:password@example.org','https://example.org/sub','https://example.org/?x=1','http://example.org'])assert.equal(siteSettings({NEXT_PUBLIC_SITE_URL:origin,NEXT_PUBLIC_INDEXABLE:'true'}).indexable,false);
 assert.match(adsText('bad'),/^#/);
});
test('JSON-LD escaping and valid breadcrumb positions',()=>{const x=breadcrumbData([{name:'Home',path:'/'},{name:'Tool',path:'/calculators/sip/'}]);assert.equal(x.itemListElement[1].position,2);assert.ok(!jsonLd({x:'</script>'}).includes('<'));assert.equal(JSON.parse(jsonLd({x:'</script>'})).x,'</script>');});
test('directory supports name, alias, category, normalized multiword text',()=>{
 assert.ok(searchTools(toolSummaries,'systematic investment plan').some(t=>t.slug==='sip'));
 assert.ok(searchTools(toolSummaries,'website advertising').some(t=>t.slug==='google-adsense-revenue'));
 assert.ok(searchTools(toolSummaries,'gold','gold').every(t=>t.category==='gold'));
 assert.equal(searchTools(toolSummaries,'not-a-real-calculator-zzzz').length,0);
 assert.equal(searchTools(toolSummaries,'').length,250);
});
test('local favorites sanitize unknown slugs, duplicates, malformed storage and limit',()=>{
 assert.deepEqual(sanitizeSlugs(['sip','sip','../../bad',23,'emi'],1),['sip']);assert.deepEqual(sanitizeSlugs({}),[]);
});
test('every category has original guidance and every tool has valid related recommendations',()=>{
 assert.equal(Object.keys(categoryGuidance).length,20);
 for(const c of categories)assert.ok(categoryGuidance[c.slug].intro&&categoryGuidance[c.slug].check);
 for(const t of tools){const related=relatedSlugs(t.slug);assert.equal(related.length,4,t.slug);assert.equal(new Set(related).size,4);assert.ok(!related.includes(t.slug));assert.ok(related.every(s=>tools.find(x=>x.slug===s)?.category===t.category));}
 assert.ok(topicFaqs('sip').length>0);
});
const near=(a:number,b:number)=>Math.abs(a-b)<=Math.max(.02,Math.abs(a)*1e-8,Math.abs(b)*1e-8);
for(const [slug,d] of Object.entries(defs)){
 test('all-field validation and output accounting: '+slug,()=>{
  const base=defaults(d),out=validate(d,base);
  assert.ok(out.metrics.every(m=>Number.isFinite(m.value)));
  for(const field of d.fields){
   assert.equal(fieldError(field,base[field.key]),undefined);
   for(const invalid of [NaN,Infinity,-Infinity,field.min-1,field.max+1])assert.throws(()=>validate(d,{...base,[field.key]:invalid}),slug+': '+field.key);
  }
  for(const row of out.schedule||[]){
   assert.ok(near(row.payment,row.interest+row.principal),slug+' payment accounting');
   assert.ok(near(row.opening-row.principal,row.closing),slug+' principal accounting');
  }
 });
}

import {tools,categories} from './catalog';
export type ToolSummary={slug:string;name:string;category:string;description:string;icon:string};
const aliases:Record<string,string>={
 sip:'systematic investment plan mutual fund monthly compounding',
 emi:'equated monthly instalment loan repayment',
 'fixed-deposit-fd':'fd bank deposit maturity taxable',
 'recurring-deposit-rd':'rd monthly deposit bank',
 'public-provident-fund':'ppf',
 ppf:'public provident fund',
 epf:'employee provident fund pf',
 nps:'national pension system',
 gst:'goods services tax inclusive exclusive',
 'income-tax':'itr income tax old new slab',
 'ctc-to-in-hand-salary':'salary take home ctc net pay',
 'loan-prepayment':'extra payment early repayment',
 'google-adsense-revenue':'website advertising rpm ads earnings',
 'financial-number-to-words-converter':'rupees paise crore lakh cheque words',
 'currency-converter':'forex exchange rupees dollars usd inr',
 'stock-profit-and-loss':'equity trading profit pnl',
 'emergency-fund':'cash reserve savings',
};
const normalize=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function searchTools(index:ToolSummary[],query:string,category='all'){
 const words=normalize(query).split(' ').filter(Boolean);
 return index.filter(t=>{if(category!=='all'&&t.category!==category)return false;const text=normalize(t.name+' '+t.description+' '+t.category+' '+(aliases[t.slug]||''));return words.every(w=>text.includes(w));});
}
export const toolPaths=tools.map(t=>({slug:t.slug,name:t.name,category:t.category}));
export const isKnownSlug=(slug:string)=>toolPaths.some(t=>t.slug===slug);
export function sanitizeSlugs(value:unknown,max=50):string[]{return Array.isArray(value)?[...new Set(value.filter((s):s is string=>typeof s==='string'&&isKnownSlug(s)))].slice(0,max):[];}
export function relatedSlugs(slug:string):string[]{
 const t=tools.find(x=>x.slug===slug);if(!t)return [];
 const category=categories.find(c=>c.slug===t.category)!;
 const current=category.tools.findIndex(x=>x.slug===slug);
 const others=category.tools.filter(x=>x.slug!==slug);
 const tokens=(s:string)=>normalize(s.replace(/calculator/gi,'')).split(' ').filter(x=>x.length>2&&!['and','for','the'].includes(x));
 const key=tokens(t.name);
 return others.sort((a,b)=>{
  const score=(x:typeof a)=>tokens(x.name).filter(w=>key.includes(w)).length*100-Math.abs(category.tools.findIndex(y=>y.slug===x.slug)-current);
  return score(b)-score(a);
 }).slice(0,4).map(t=>t.slug);
}

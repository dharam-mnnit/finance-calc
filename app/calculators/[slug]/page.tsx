import {notFound} from 'next/navigation';
import Link from 'next/link';
import type {Metadata} from 'next';
import {liveTools,categories} from '../../../lib/catalog';
import {defs} from '../../../lib/engine';
import {Calculator} from '../../../components/calculator';
import {SummaryCard} from '../../../components/tool-card';
import {summaryBySlug} from '../../../lib/tool-summary';
import {relatedSlugs} from '../../../lib/navigation';
import {FavoriteTool} from '../../../components/collection';
import {JsonLd} from '../../../components/jsonld';
import {absolute,breadcrumbData} from '../../../lib/site';
import {categoryGuidance} from '../../../lib/content';
export function generateStaticParams(){return liveTools.map(t=>({slug:t.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const t=liveTools.find(t=>t.slug===slug);if(!t)return {};const description=defs[slug].description;return {title:t.name,description,alternates:{canonical:'/calculators/'+slug+'/'},openGraph:{title:t.name+' | FinCalc India',description,url:'/calculators/'+slug+'/'},twitter:{card:'summary',title:t.name+' | FinCalc India',description}};}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const t=liveTools.find(t=>t.slug===slug);if(!t)notFound();const cat=categories.find(c=>c.slug===t.category)!,related=relatedSlugs(slug),guide=categoryGuidance[cat.slug],path='/calculators/'+slug+'/';return <main className="shell detail"><JsonLd data={breadcrumbData([{name:'Home',path:'/'},{name:cat.name,path:'/category/'+cat.slug+'/'},{name:t.name,path}])}/><JsonLd data={{'@context':'https://schema.org','@type':'WebApplication',name:t.name,url:absolute(path),description:defs[slug].description,applicationCategory:'FinanceApplication',operatingSystem:'Any',browserRequirements:'JavaScript enabled',isAccessibleForFree:true,inLanguage:'en-IN',offers:{'@type':'Offer',price:'0',priceCurrency:'INR'}}}/><nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href={'/category/'+cat.slug+'/'}>{cat.name}</Link><span aria-hidden="true">/</span><span aria-current="page">{t.name}</span></nav><div className="detail-heading"><h1>{t.name}</h1><p>{defs[slug].description}</p><FavoriteTool slug={slug}/></div><Calculator slug={slug}/><section className="article"><h2>Using your result</h2><p>{guide.compare}</p><p>{guide.check}</p><p><Link className="text-link" href="/methodology/">Calculator methodology</Link> · <Link href="/disclaimer/" className="text-link">Financial disclaimer</Link></p></section><div className="ad-slot" aria-label="Reserved advertising space"><span>ADVERTISEMENT</span><small>Reserved space · No live ads</small></div><section className="section"><h2>Related calculators</h2><div className="tool-grid">{related.map(s=><SummaryCard key={s} tool={summaryBySlug[s]}/>)}</div><Link href={'/category/'+cat.slug+'/'} className="text-link">See all {cat.name.toLowerCase()} calculators</Link></section></main>}

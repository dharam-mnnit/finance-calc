import Link from 'next/link';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {categories} from '../../../lib/catalog';
import {SummaryCard} from '../../../components/tool-card';
import {summaryBySlug} from '../../../lib/tool-summary';
import {categoryGuidance} from '../../../lib/content';
import {breadcrumbData} from '../../../lib/site';
import {JsonLd} from '../../../components/jsonld';
export function generateStaticParams(){return categories.map(c=>({slug:c.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const c=categories.find(x=>x.slug===slug);return c?{title:c.name+' Calculators',description:categoryGuidance[slug].intro,alternates:{canonical:'/category/'+slug+'/'},openGraph:{title:c.name+' Calculators | FinCalc India',description:categoryGuidance[slug].intro,url:'/category/'+slug+'/'}}:{};}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const c=categories.find(x=>x.slug===slug);if(!c)notFound();const live=c.tools.filter(t=>t.live),guide=categoryGuidance[slug];return <main className="shell detail"><JsonLd data={breadcrumbData([{name:'Home',path:'/'},{name:c.name,path:'/category/'+slug+'/'}])}/><nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">{c.name}</span></nav><div className="detail-heading"><h1>{c.name} Calculators</h1><p>{guide.intro}</p><p>{live.length} available calculators</p></div><section className="section"><h2>Choose a calculator</h2><div className="tool-grid">{live.map(t=><SummaryCard key={t.slug} tool={summaryBySlug[t.slug]}/>)}</div></section><section className="article"><h2>How to compare results</h2><p>{guide.compare}</p><h3>What to verify</h3><p>{guide.check}</p><Link className="text-link" href="/methodology/">Read our calculator methodology</Link></section><Link href="/#directory" className="primary-btn">Explore all tools</Link></main>}

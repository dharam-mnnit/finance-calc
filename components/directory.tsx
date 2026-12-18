'use client';
import {useState,useMemo} from 'react';
import {Search,CheckCircle2} from 'lucide-react';
import {categories} from '../lib/catalog';
import {searchTools,type ToolSummary} from '../lib/navigation';
import {SummaryCard} from './tool-card';
export default function Directory({index}:{index:ToolSummary[]}){
 const [q,setQ]=useState(''),[cat,setCat]=useState('all'),[limit,setLimit]=useState(24);
 const filtered=useMemo(()=>searchTools(index,q,cat),[index,q,cat]);
 return <section id="directory" className="section"><div className="section-head"><div><h2>Find the right calculator</h2><p>Search all {index.length} tools by name, description or category.</p></div></div><div className="directory-controls"><label className="search-input"><Search size={21} aria-hidden="true"/><input value={q} onChange={e=>{setQ(e.target.value);setLimit(24);}} placeholder="Search calculators..." aria-label="Search calculators"/></label><select value={cat} onChange={e=>{setCat(e.target.value);setLimit(24);}} aria-label="Filter category"><option value="all">All categories</option>{categories.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select><button className="subtle-btn" onClick={()=>{setQ('');setCat('all');setLimit(24);}}>Clear filters</button></div><div className="result-count" role="status"><CheckCircle2 size={16} aria-hidden="true"/>{filtered.length} matching calculators</div><div className="tool-grid">{filtered.slice(0,limit).map(t=><SummaryCard key={t.slug} tool={t}/>)}</div>{limit<filtered.length&&<button className="secondary-btn load-more" onClick={()=>setLimit(n=>n+24)}>Show more calculators ({filtered.length-limit} remaining)</button>}{!filtered.length&&<div className="empty">No calculators match these filters. Try a different search or category.</div>}</section>;
}

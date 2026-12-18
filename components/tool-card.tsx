import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import type {ToolSummary} from '../lib/navigation';
import {CategoryIcon} from './icons';
export function SummaryCard({tool}:{tool:ToolSummary}){return <Link prefetch={false} href={'/calculators/'+tool.slug+'/'} className="tool-card"><div className="tool-top"><span className="small-icon"><CategoryIcon name={tool.icon}/></span><ArrowUpRight size={17} className="muted" aria-hidden="true"/></div><h3>{tool.name}</h3><p>{tool.description}</p></Link>}

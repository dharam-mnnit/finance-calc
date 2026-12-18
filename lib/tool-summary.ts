import {categories,tools} from './catalog';
import {defs} from './engine';
import type {ToolSummary} from './navigation';
export const toolSummaries:ToolSummary[]=tools.filter(t=>t.live).map(t=>({slug:t.slug,name:t.name,category:t.category,description:defs[t.slug].description,icon:categories.find(c=>c.slug===t.category)!.icon}));
export const summaryBySlug=Object.fromEntries(toolSummaries.map(t=>[t.slug,t]));

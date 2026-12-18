import type {MetadataRoute} from 'next';
import {categories,liveTools} from '../lib/catalog';
import {absolute} from '../lib/site';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{return ['/',...liveTools.map(t=>'/calculators/'+t.slug+'/'),...categories.map(c=>'/category/'+c.slug+'/'),'/about/','/privacy/','/disclaimer/','/contact/','/methodology/'].map(p=>({url:absolute(p)}));}

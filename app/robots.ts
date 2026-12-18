import type {MetadataRoute} from 'next';
import {site,absolute} from '../lib/site';
export const dynamic='force-static';
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',...(site.indexable?{allow:'/'}:{disallow:'/'})},...(site.indexable?{sitemap:absolute('/sitemap.xml')}:{})};}

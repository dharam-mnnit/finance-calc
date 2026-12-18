import {site,adsText} from '../../lib/site';
export const dynamic='force-static';
export function GET(){return new Response(adsText(site.publisherId),{headers:{'Content-Type':'text/plain; charset=utf-8'}});}

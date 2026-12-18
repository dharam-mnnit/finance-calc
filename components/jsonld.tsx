import {jsonLd} from '../lib/site';
export function JsonLd({data}:{data:unknown}){return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(data)}}/>}

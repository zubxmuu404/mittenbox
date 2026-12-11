import React,{useId} from 'react';
const motifs={
hearts:'M16 24C-2 12 9 3 16 12C23 3 34 12 16 24Z',
stars:'M16 3L20 12L29 12L22 18L25 28L16 22L7 28L10 18L3 12L12 12Z',
flowers:'M16 16C1 2 2 25 16 16C2 30 30 30 16 16C30 30 31 2 16 16C30 2 2 2 16 16Z',
bows:'M16 15C-2 0 1 26 16 15C34 0 31 26 16 15L9 27M16 15L23 27',
trees:'M16 3L8 14H12L5 24H27L20 14H24ZM16 24V29',
snowflakes:'M16 3V29M5 9L27 23M5 23L27 9M12 6L16 10L20 6M12 26L16 22L20 26',
candy:'M10 28V10C10 0 25 0 25 10V13M10 12L15 8M10 20L15 16',
gingerbread:'M3 15L16 4L29 15M7 13V28H25V13M13 28V20H19V28M12 13H20',
reindeer:'M8 13L4 4M8 9L13 4M24 13L28 4M24 9L19 4M8 13Q16 7 24 13L25 21Q16 34 7 21ZM12 17H13M19 17H20M14 24H18',
gift:'M5 12H27V28H5ZM16 12V28M5 19H27M16 12C0 0 4 16 16 12C32 0 28 16 16 12'
};
export default function GiftPattern({p}){
 const id=useId();
 if(['ribbon','plaid','polka-dot','plain'].includes(p))return null;
 const mix=p==='christmas-mix',size=mix?96:32;
 return <svg className="gift-motif" width="100%" height="100%" aria-hidden="true"><defs><pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse"><g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{mix?['trees','reindeer','gingerbread','gift','snowflakes','stars','candy'].map((k,i)=><path key={k} transform={'translate('+((i%3)*32)+' '+(Math.floor(i/3)*32)+')'} d={motifs[k]}/>):motifs[p]?<path d={motifs[p]}/>:<path strokeWidth={p==='gingham'?12:5} opacity=".55" d={p==='vertical'?'M8 0V32M24 0V32':p==='horizontal'?'M0 8H32M0 24H32':p==='diagonal'?'M-16 16L16 -16M0 32L32 0M16 48L48 16':'M8 0V32M0 8H32'}/>}</g></pattern></defs><rect width="100%" height="100%" fill={'url(#'+id+')'}/></svg>
}

// Metadata only. No stock images or preview URLs are shipped.
const groups=[
 ['acrylic','rhinestones','acrylic','2239325080',Array.from({length:14},(_,i)=>i+1)],
 ['puffy','puffy-pearl','puffy','885689716',Array.from({length:12},(_,i)=>i+1)],
 ['pearls','pearls','pearls','2070883699',[1,2,3,4]],
 ['mixed','mixed-charms','mixed','2063846793',Array.from({length:27},(_,i)=>i+1).filter(i=>i!==4)],
 ['frames','pearl-frames','pearls','1522187772',Array.from({length:9},(_,i)=>i+1)],
 ['christmas_real','christmas-realistic','multicolor','2239893493',Array.from({length:15},(_,i)=>i+1)],
 ['christmas_illustrated','christmas-illustrated','multicolor','2224267371',Array.from({length:37},(_,i)=>i+1).filter(i=>i!==36)]
];
const metal=new Set([1,5,6,8,10,11,13,15,17,20,25,27]);
const mixedMaterial={2:'pearls',3:'plastic',7:'plastic',9:'crystal',12:'plastic',14:'iridescent',16:'crystal',18:'acrylic',19:'plastic',21:'shell',22:'multicolor',23:'mixed',24:'plastic',26:'glitter'};
const pad=n=>String(n).padStart(2,'0');
function entry(prefix,category,material,sourceId,n,preview=false){
 const id=prefix+'-'+pad(n);
 if(prefix==='mixed')material=metal.has(n)?'metal':mixedMaterial[n]??'mixed';
 return Object.freeze({id,category,material,sourceId,designStatus:preview?'reference-only':'approved',licenseStatus:preview?'preview-only':'verified',assetPath:preview?null:'/assets/stickers/'+id+'.png',thumbnailPath:preview?null:'/assets/stickers/thumbs/'+id+'.webp',colorEngine:preview?null:({acrylic:'photographic-v2',puffy:'puffy-v1',pearls:'pearl-v1',metal:'metal-v1'}[material]??null)});
}
export const assetRegistry=Object.freeze([...groups.flatMap(([p,c,m,s,ns])=>ns.map(n=>entry(p,c,m,s,n))),entry('acrylic','rhinestones','acrylic',null,15,true)]);
const index=new Map(assetRegistry.map(a=>[a.id,a]));
export const getAsset=id=>index.get(id)??null;
export const canPublish=a=>Boolean(a&&a.designStatus==='approved'&&a.licenseStatus==='verified'&&typeof a.assetPath==='string'&&/^\/assets\/stickers\/[a-z0-9_-]+\.png$/.test(a.assetPath)&&typeof a.thumbnailPath==='string'&&/^\/assets\/stickers\/thumbs\/[a-z0-9_-]+\.webp$/.test(a.thumbnailPath));
export const availableAssets=()=>assetRegistry.filter(canPublish);
export const assetCategories=Object.freeze([...new Set(assetRegistry.map(a=>a.category))]);

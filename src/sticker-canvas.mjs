import {normalizeSticker,categoryAssets} from './sticker-inspector.mjs';
import {getAsset} from './sticker-registry.mjs';
export function createSticker(id,settings,ratio='3:4'){
 const s=normalizeSticker(settings),a=getAsset(s.assetId);if(!a||!categoryAssets(a.category).some(v=>v.id===a.id))return null;
 const [rw,rh]=ratio.split(':').map(Number),h=Math.min(90,s.size*(rw/rh));
 return {id,kind:'sticker',title:a.id,value:'',sticker:s,position:{x:8,y:8,w:s.size,h,angle:s.angle}};
}
export function editSticker(items,id,settings){
 return items.map(v=>v.id===id&&v.kind==='sticker'&&!v.locked?{...v,sticker:normalizeSticker({...v.sticker,...settings,assetId:v.sticker.assetId})}:v);
}

import {getAsset,canPublish,assetRegistry} from './sticker-registry.mjs';
const clamp=(v,min,max,fallback)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback;
export const tintModes=['Natural Tint','Vivid Color','Iridescent'];
export function normalizeSticker(s={}){
 const a=getAsset(s.assetId);
 return {assetId:a?.id??null,color:typeof s.color==='string'&&/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#E6B2B6',strength:clamp(s.strength,0,1,1),size:clamp(s.size,5,60,22),angle:clamp(s.angle,-180,180,0),opacity:clamp(s.opacity,0,1,1),mode:tintModes.includes(s.mode)?s.mode:tintModes[0]};
}
export const categoryAssets=category=>assetRegistry.filter(a=>a.category===category&&a.designStatus==='approved');
export function previewSource(id){const a=getAsset(id);return canPublish(a)?a.assetPath:null;}
export function colorOptions(s){const n=normalizeSticker(s),a=getAsset(n.assetId);return a?.colorEngine?{color:n.color,strength:n.strength,material:a.material,mode:n.mode}:null;}

import {getTexture,canPublishTexture} from './texture-registry.mjs';
export const defaultPaper=Object.freeze({schemaVersion:2,ratio:'3:4',color:'#FAF7EF',textureId:null,strength:.65,scale:1});
export function normalizePaper(p={}){
 p=p??{};return {schemaVersion:2,ratio:['1:1','3:4','4:3','9:16','16:9'].includes(p.ratio)?p.ratio:defaultPaper.ratio,color:/^#[0-9a-f]{6}$/i.test(p.color)?p.color:defaultPaper.color,textureId:getTexture(p.textureId)?.id??null,strength:Number.isFinite(p.strength)?Math.max(0,Math.min(1,p.strength)):.65,scale:Number.isFinite(p.scale)?Math.max(.25,Math.min(4,p.scale)):1};
}
export function normalizeBox(b){return Array.isArray(b)?{items:b,paper:defaultPaper}:{items:Array.isArray(b?.items)?b.items:[],paper:normalizePaper(b?.paper)}}
export function patchPaper(box,patch){const b=normalizeBox(box);return {...b,paper:normalizePaper({...b.paper,...patch})}}
export function paperStyle(p){const s=normalizePaper(p),t=getTexture(s.textureId);return {backgroundColor:s.color,...(canPublishTexture(t)?{backgroundImage:'url("'+t.assetPath+'")',backgroundSize:(100*s.scale)+'% auto'}:{})}}

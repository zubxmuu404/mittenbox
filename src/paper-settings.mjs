export const defaultPaper=Object.freeze({schemaVersion:2,ratio:'3:4',color:'#FAF7EF'});
export function normalizePaper(p={}){
 p=p??{};return {schemaVersion:2,ratio:['1:1','3:4','4:3','9:16','16:9'].includes(p.ratio)?p.ratio:defaultPaper.ratio,color:/^#[0-9a-f]{6}$/i.test(p.color)?p.color:defaultPaper.color};
}
export function normalizeBox(b){return Array.isArray(b)?{items:b,paper:defaultPaper}:{items:Array.isArray(b?.items)?b.items:[],paper:normalizePaper(b?.paper)}}
export function patchPaper(box,patch){const b=normalizeBox(box);return {...b,paper:normalizePaper({...b.paper,...patch})}}
export function paperStyle(p){return {backgroundColor:normalizePaper(p).color}}

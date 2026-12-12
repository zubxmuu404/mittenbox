import {createCache} from './editor-cache.mjs';
export function createThumbnailCache(limit=64,ImageClass=globalThis.Image){
 const cache=createCache(limit);
 return {load(url){return cache.get(url,()=>new Promise((resolve,reject)=>{const img=new ImageClass();img.onload=()=>resolve(img);img.onerror=reject;img.src=url}).catch(e=>{cache.clear();throw e}));},get size(){return cache.size}};
}

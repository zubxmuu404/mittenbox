import React,{useEffect,useRef,useState} from 'react';
import {normalizeSticker,previewSource,colorOptions} from './sticker-inspector.mjs';
import {recolorCanvas} from './browser-color-engine.mjs';
import {createCache} from './editor-cache.mjs';
const colors=createCache(24);
const sources=createCache(24);
function loadSource(path){return sources.get(path,()=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=import.meta.env.BASE_URL+path.replace(/^\//,'')} ).catch(e=>{sources.clear();throw e}));}
export default function StickerPreview({settings,tr,style={}}){
 const state=normalizeSticker(settings),opts=colorOptions(state),canvas=useRef(null),[error,E]=useState(false);
 useEffect(()=>{let cancelled=false;const target=canvas.current;if(!target)return;const ctx=target.getContext('2d');if(!ctx)return;E(false);ctx.clearRect(0,0,128,128);
 const draw=source=>{if(cancelled)return;try{const result=opts?colors.get(JSON.stringify([state.assetId,previewSource(state.assetId),opts]),()=>recolorCanvas(source,opts)):source;ctx.clearRect(0,0,128,128);const w=result.width,h=result.height,k=Math.min(128/w,128/h);ctx.drawImage(result,(128-w*k)/2,(128-h*k)/2,w*k,h*k)}catch{E(true);ctx.clearRect(0,0,128,128)}};
 const placeholder=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(44,35,2,64,64,52);g.addColorStop(0,'#fff');g.addColorStop(.5,'#aaa');g.addColorStop(1,'#444');x.fillStyle=g;x.beginPath();x.arc(64,64,50,0,Math.PI*2);x.fill();draw(c)};
 const path=previewSource(state.assetId);if(path){loadSource(path).then(draw).catch(()=>{if(!cancelled){E(true)}})}else E(true);return()=>{cancelled=true};
 },[state.assetId,state.color,state.strength,state.mode]);

 return <canvas ref={canvas} width={128} height={128} role="img" aria-label={error?tr('Preview unavailable','ไม่สามารถแสดงตัวอย่างได้'):previewSource(state.assetId)?tr('Sticker','สติกเกอร์'):tr('Placeholder sticker','สติกเกอร์ตัวอย่าง')} style={{width:'100%',height:'100%',objectFit:'contain',...style}}/>;
}

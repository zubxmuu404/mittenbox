export const presets=Object.freeze({Everyday:['Happy','Lucky','Lovely','Sweet','Dream','Smile','Magic','Shine','Angel','Darling','Pretty','Wish','XOXO','Forever','Sparkle'],Love:['Love You','My Love','With Love','Be Mine','Kiss Me','Miss You','Sweetheart','You & Me','Always & Forever','Love Always'],Friendship:['Best Friends','My Favorite','Besties','Together','Friends Forever'],Holidays:['Merry Christmas','Merry & Bright','Ho Ho Ho','Let It Snow','Joy','Noel','Xmas','Happy New Year','Cheers','New Beginnings',"Happy Valentine's Day",'Be My Valentine','Cupid','Happy Halloween','Boo!','Trick or Treat','Happy Easter','Hoppy Easter'],Celebrations:['Happy Birthday','Make a Wish','Birthday Girl','Birthday Boy','Happy Anniversary','Forever Yours','Congrats','You Did It','Class of 2027','Congratulations','Thank You','Good Luck','Celebrate','Best Wishes']});
export const fonts={'Elegant Script':'190px "La Belle Aurore", cursive','Romantic Serif':'italic 190px "DejaVu Serif", Georgia, serif','Classic Serif':'bold 190px "DejaVu Serif", Georgia, serif','Playful Rounded':'bold 190px Lato, sans-serif'};
export const validText=t=>typeof t==='string'&&t.length<=100&&/^[A-Za-z0-9 &'!.,?+\-:()]+$/.test(t)&&/[A-Za-z0-9]/.test(t);
import {sampleMask} from './lettering-mask.mjs';
export {sampleMask};
async function computeLayout(s){if(!validText(s.text)||!Object.hasOwn(fonts,s.font))throw RangeError('Invalid English lettering');const font=fonts[s.font];await document.fonts.load(font,s.text);const c=document.createElement('canvas'),ctx=c.getContext('2d');ctx.font=font;const m=ctx.measureText(s.text),pad=s.diameter+4,l=m.actualBoundingBoxLeft||0,r=m.actualBoundingBoxRight||m.width,t=m.actualBoundingBoxAscent||190,b=m.actualBoundingBoxDescent||0;c.width=Math.ceil(l+r+2*pad);c.height=Math.ceil(t+b+2*pad);ctx.font=font;ctx.fillText(s.text,pad+l,pad+t);const rgba=ctx.getImageData(0,0,c.width,c.height).data,mask=Uint8Array.from({length:c.width*c.height},(_,i)=>rgba[i*4+3]>100?1:0);return {width:c.width,height:c.height,points:await workerSample(mask,c.width,c.height,s.diameter,s.gap)};}

import {createCache} from './editor-cache.mjs';
const layouts=createCache(16);
function workerSample(mask,width,height,diameter,gap){
 if(typeof Worker==='undefined')return Promise.resolve(sampleMask(mask,width,height,diameter,gap));
 return new Promise((resolve,reject)=>{let w;try{w=new Worker(new URL('./lettering.worker.mjs',import.meta.url),{type:'module'});}catch{resolve(sampleMask(mask,width,height,diameter,gap));return;}
 const finish=(fn,v)=>{clearTimeout(timer);w.terminate();fn(v)};const timer=setTimeout(()=>finish(reject,new Error('Lettering timeout')),15000);
 w.onmessage=e=>e.data.error?finish(reject,new Error(e.data.error)):finish(resolve,e.data.points);w.onerror=()=>finish(reject,new Error('Lettering worker failed'));w.postMessage({mask,width,height,diameter,gap},[mask.buffer]);});
}
export async function letteringLayout(s){const key=JSON.stringify([s.text,s.font,s.diameter,s.gap]);return layouts.get(key,()=>computeLayout(s).catch(e=>{layouts.clear();throw e}));}

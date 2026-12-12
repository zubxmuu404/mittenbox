export const presets=Object.freeze({Everyday:['Happy','Lucky','Lovely','Sweet','Dream','Smile','Magic','Shine','Angel','Darling','Pretty','Wish','XOXO','Forever','Sparkle'],Love:['Love You','My Love','With Love','Be Mine','Kiss Me','Miss You','Sweetheart','You & Me','Always & Forever','Love Always'],Friendship:['Best Friends','My Favorite','Besties','Together','Friends Forever'],Holidays:['Merry Christmas','Merry & Bright','Ho Ho Ho','Let It Snow','Joy','Noel','Xmas','Happy New Year','Cheers','New Beginnings',"Happy Valentine's Day",'Be My Valentine','Cupid','Happy Halloween','Boo!','Trick or Treat','Happy Easter','Hoppy Easter'],Celebrations:['Happy Birthday','Make a Wish','Birthday Girl','Birthday Boy','Happy Anniversary','Forever Yours','Congrats','You Did It','Class of 2027','Congratulations','Thank You','Good Luck','Celebrate','Best Wishes']});
import {fonts,ensureLetteringFont} from './lettering-fonts.mjs';
export {fonts};
const allowedText = /^[A-Za-z0-9ก-ฺเ-๛ &'!.,?+\-:()]+$/u;
const visibleLetter = /[A-Za-z0-9ก-ฮะาำเ-ไ๐-๙]/u;
const orphanThaiMark = /(?:^|[^ก-ฮัิ-ฺ็-๎])[ัิ-ฺ็-๎]/u;

export function validText(text) {
  return typeof text === 'string' && text.length <= 100 &&
    allowedText.test(text) && visibleLetter.test(text) && !orphanThaiMark.test(text);
}

import {sampleMask} from './lettering-mask.mjs';
export {sampleMask};

async function computeLayout({text, font: style, diameter, gap}) {
  if (!validText(text) || !Object.hasOwn(fonts, style)) throw RangeError('Invalid lettering');
  if (!Number.isFinite(diameter) || diameter < 4 || diameter > 30 ||
      !Number.isFinite(gap) || gap < 0 || gap > 20) throw RangeError('Invalid lettering geometry');
  const font = await ensureLetteringFont(style, text);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const pad = diameter + 4;
  const left = metrics.actualBoundingBoxLeft;
  const top = metrics.actualBoundingBoxAscent;
  canvas.width = Math.ceil(left + metrics.actualBoundingBoxRight + 2 * pad);
  canvas.height = Math.ceil(top + metrics.actualBoundingBoxDescent + 2 * pad);
  ctx.font = font;
  // Rasterize the full run so the browser shapes above- and below-base marks together.
  ctx.fillText(text, pad + left, pad + top);
  const {width, height} = canvas;
  const rgba = ctx.getImageData(0, 0, width, height).data;
  const mask = Uint8Array.from({length: width * height}, (_, i) => rgba[i * 4 + 3] > 100 ? 1 : 0);
  return {width, height, points: await workerSample(mask, width, height, diameter, gap)};
}

import {createCache} from './editor-cache.mjs';
const layouts=createCache(16);
function workerSample(mask,width,height,diameter,gap){
 if(typeof Worker==='undefined')return Promise.resolve(sampleMask(mask,width,height,diameter,gap));
 return new Promise((resolve,reject)=>{let w;try{w=new Worker(new URL('./lettering.worker.mjs',import.meta.url),{type:'module'});}catch{resolve(sampleMask(mask,width,height,diameter,gap));return;}
 const finish=(fn,v)=>{clearTimeout(timer);w.terminate();fn(v)};const timer=setTimeout(()=>finish(reject,new Error('Lettering timeout')),15000);
 w.onmessage=e=>e.data.error?finish(reject,new Error(e.data.error)):finish(resolve,e.data.points);w.onerror=()=>finish(reject,new Error('Lettering worker failed'));w.postMessage({mask,width,height,diameter,gap},[mask.buffer]);});
}
export async function letteringLayout(s){const key=JSON.stringify([s.text,s.font,s.diameter,s.gap]);return layouts.get(key,()=>computeLayout(s).catch(e=>{layouts.clear();throw e}));}

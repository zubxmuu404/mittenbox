// Pure material color operation. No unverified assets are bundled.
export function tintTexture(luminance,hex,strength=1){
 if(!/^#[0-9a-f]{6}$/i.test(hex)||!Number.isFinite(strength)||strength<0||strength>1)throw new RangeError('Invalid material settings');
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),out=new Uint8ClampedArray(luminance.length*4);
 for(let i=0;i<luminance.length;i++){const d=(luminance[i]-128)*strength;for(let c=0;c<3;c++)out[i*4+c]=Math.max(0,Math.min(255,Math.trunc(rgb[c]+d)));out[i*4+3]=255}
 return out;
}
export function tileTexture(tile,w,h,outW,outH){
 if(![w,h,outW,outH].every(n=>Number.isInteger(n)&&n>0)||tile.length!==w*h||outW*outH>16000000)throw new RangeError('Invalid tile dimensions');
 const out=new Uint8Array(outW*outH);for(let y=0;y<outH;y++)for(let x=0;x<outW;x++)out[y*outW+x]=tile[(y%h)*w+x%w];return out;
}

const W=[.2126,.7152,.0722], dot=a=>a.reduce((s,v,i)=>s+v*W[i],0), clamp=x=>Math.max(0,Math.min(1,x));
const modes={'Natural Tint':.65,'Vivid Color':1.65,'Iridescent':.95};
const materials={puffy:[.72,.20,.22],pearls:[.58,.30,.38],metal:[.94,.40,.06]};
export function recolorPixels(data,width,height,{color,material='acrylic',mode='Natural Tint',strength=1}={}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||data.length!==width*height*4)throw new RangeError('Invalid RGBA dimensions');
 if(typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color)||!Number.isFinite(strength)||strength<0||strength>1)throw new RangeError('Invalid color or strength');
 if(material!=='acrylic'&&!Object.hasOwn(materials,material)||material==='acrylic'&&!Object.hasOwn(modes,mode))throw new RangeError('Unknown material or mode');
 const t=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255),tl=dot(t),out=new Uint8ClampedArray(data);
 for(let i=0;i<data.length;i+=4){const rgb=[data[i]/255,data[i+1]/255,data[i+2]/255],l=dot(rgb);let y=l,d;
 if(material==='acrylic'){let c=t.map(v=>(v-tl)*modes[mode]);if(mode==='Iridescent'){const p=i/4,phase=2*Math.PI*(.85*(p%width)/Math.max(width-1,1)+.65*Math.floor(p/width)/Math.max(height-1,1)+.25*l),wave=[Math.cos(phase),Math.cos(phase-2*Math.PI/3),Math.cos(phase+2*Math.PI/3)],wl=dot(wave);c=c.map((v,j)=>v+.26*(wave[j]-wl));}d=c.map(v=>v*Math.max(0,Math.sin(Math.PI*l))**.65);}
 else{const [amount,contrast,neutral]=materials[material];y=clamp(l+(tl-.65)*contrast*Math.max(0,Math.sin(Math.PI*l))**1.4);d=t.map((v,j)=>(v-tl)*amount*Math.max(0,Math.sin(Math.PI*y))**.7+(rgb[j]-l)*neutral);}
 const scale=Math.min(1,...d.map(v=>v>0?(1-y)/v:v<0?-y/v:1));for(let j=0;j<3;j++)out[i+j]=255*(rgb[j]*(1-strength)+clamp(y+d[j]*scale)*strength);
 }return out;
}
export function recolorCanvas(source,options){const width=source.naturalWidth||source.width,height=source.naturalHeight||source.height;const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw new Error('Canvas unavailable');ctx.drawImage(source,0,0);const image=ctx.getImageData(0,0,width,height);image.data.set(recolorPixels(image.data,width,height,options));ctx.putImageData(image,0,0);return canvas;}

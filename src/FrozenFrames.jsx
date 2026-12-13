import React,{useId,useEffect,useRef} from 'react';
import {frameRegistry,getFrame} from './frame-registry.mjs';
import {getFrozenGeometry} from './frozen-frame-geometry.mjs';
import {slotImage,setSlotImage} from './frame-shapes.mjs';
import hybrid from './hybrid-frame-data.json';
import {openingAlpha} from './frame-opening.mjs';
const original=id=>hybrid.find(v=>'F'+String(v.id).padStart(2,'0')===id);
const preset=v=>{const a=original(v.id);return {...v.preset,baseColor:a.bg,pattern:{...v.preset.pattern,color:a.fg,placement:'original',size:a.size??8,spacing:a.gap??28}}};
const modes=['original','plain','repeat','staggered','border','stripes','diagonal','gingham','plaid'];
const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;
const bounded=(v,d,min,max)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):d;
export function patternSettings(f){
 const recipes={pink:['repeat','star',10,35],lace:['plain','dot',4,20],four:['border','star',8,25],stripe:['stripes','dot',8,18],hearts:['plain','heart',8,25],land:['staggered','dot',3,19],strip:['repeat','dot',4,13]};
 const [mode,motif,size,spacing]=recipes[f.recipeId]??['repeat','star',8,25],p=f.pattern??{};
 return {placement:modes.includes(p.placement)?p.placement:mode,motif:['star','heart','dot'].includes(p.motif)?p.motif:motif,size:bounded(p.size,size,2,30),spacing:bounded(p.spacing,spacing,8,65),color:hex(p.color,'#987456')};
}
function Shape({s,fill}){if(s.type==='rect')return <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={fill}/>;if(s.type==='ellipse')return <ellipse cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} fill={fill}/>;if(s.type==='polygon')return <polygon points={s.points.map(p=>p.join(',')).join(' ')} fill={fill}/>;return <path d={s.d} fill={fill}/>}
function Motif({p,x,y}){return <g transform={'translate('+x+' '+y+') scale('+p.size/10+')'} fill={p.color}>{p.motif==='dot'?<circle r="3"/>:p.motif==='heart'?<path d="M0 -2C-8 -9 -10 2 0 7C10 2 8 -9 0 -2Z"/>:<path d="M0 -5L1.5 -1.5L5 -1.5L2.3 1L3 5L0 2.8L-3 5L-2.3 1L-5 -1.5L-1.5 -1.5Z"/>}</g>}
const images=new Map();
function load(src){if(!images.has(src)){const p=new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src});images.set(src,p);if(images.size>120)images.delete(images.keys().next().value)}return images.get(src)}
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const openings = new Map();
function photoOpenings(artwork, material) {
 if (!openings.has(artwork.id)) {
   const {width,height,slots}=artwork;
   const ctx=canvas(width,height).getContext('2d');
   ctx.drawImage(material,0,0);
   const pixels=ctx.getImageData(0,0,width,height).data;
   openings.set(artwork.id,slots.map(([x,y,w,h])=>{
     const mask=canvas(w,h);
     const context=mask.getContext('2d');
     const image=context.createImageData(w,h);
     const alpha=openingAlpha(pixels,width,x,y,w,h);
     for(let i=0;i<alpha.length;i++)image.data[i*4+3]=alpha[i];
     context.putImageData(image,0,0);
     return mask;
   }));
 }
 return openings.get(artwork.id);
}
async function drawPhotos(ctx, item, artwork, material) {
 const sources=artwork.slots.map((_,index)=>slotImage(item,index));
 if(!sources.some(Boolean))return;
 const masks=photoOpenings(artwork,material);
 const photos=await Promise.all(sources.map(src=>src?load(src).catch(()=>null):null));
 for(const [i,photo] of photos.entries()) {
   if(!photo)continue;
   const [x,y,w,h]=artwork.slots[i];
   const crop=item.crops?.[i]??{};
   const scale=Math.max(w/photo.width,h/photo.height)*bounded(crop.z,1,1,3);
   const sw=photo.width*scale,sh=photo.height*scale;
   const clipped=canvas(w,h),draw=clipped.getContext('2d');
   draw.drawImage(photo,-(sw-w)*bounded(crop.x,50,0,100)/100,-(sh-h)*bounded(crop.y,50,0,100)/100,sw,sh);
   draw.globalCompositeOperation='destination-in';
   draw.drawImage(masks[i],0,0);
   ctx.drawImage(clipped,x,y);
 }
}
export function FrozenFrame({item,preview=false}){
 const ref=useRef(null),f=item.frame,a=original(f.frameId),p=patternSettings(f);
 useEffect(()=>{if(!a||preview)return;let cancelled=false;async function render(){
 const [base,pat,mask,deco,combined]=await Promise.all(['base','pattern','material-mask','decorations','recombined'].map(k=>load(a.layers[k])));
 const w=a.width,h=a.height,c=canvas(w,h),g=c.getContext('2d'),out=canvas(w,h),o=out.getContext('2d');
 const bg=hex(f.baseColor,a.bg),fg=p.color;
 if(p.placement==='original'&&bg.toLowerCase()===a.bg.toLowerCase()&&fg.toLowerCase()===a.fg.toLowerCase())g.drawImage(combined,0,0);
 else{g.drawImage(base,0,0);g.globalCompositeOperation='source-in';g.fillStyle=bg;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';
 if(p.placement==='original'){const q=canvas(w,h),z=q.getContext('2d');z.drawImage(pat,0,0);if(fg.toLowerCase()!==a.fg.toLowerCase()){z.globalCompositeOperation='source-in';z.fillStyle=fg;z.fillRect(0,0,w,h)}g.drawImage(q,0,0)}
 else if(p.placement!=='plain'){const step=p.spacing*3,size=p.size*3;g.fillStyle=fg;for(let y=step/2;y<h;y+=step)for(let x=step/2;x<w;x+=step){g.beginPath();if(['stripes','gingham','plaid','diagonal'].includes(p.placement)){g.globalAlpha=p.placement==='stripes'?1:.48;if(y===step/2)g.fillRect(x-size/2,0,size,h);if(p.placement!=='stripes'&&x===step/2)g.fillRect(0,y-size/2,w,size);g.globalAlpha=1;continue}if(p.motif==='dot')g.arc(x,y,size/2,0,Math.PI*2);else if(p.motif==='heart'){g.moveTo(x,y+size/2);g.bezierCurveTo(x-size,y-size/4,x-size/3,y-size,x,y-size/4);g.bezierCurveTo(x+size/3,y-size,x+size,y-size/4,x,y+size/2)}else{for(let j=0;j<10;j++){const t=j*Math.PI/5-Math.PI/2,r=size/2*(j%2?.45:1);g.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r)}g.closePath()}g.fill()}}
 const m=canvas(w,h),q=m.getContext('2d');q.drawImage(mask,0,0);const md=q.getImageData(0,0,w,h);for(let i=0;i<md.data.length;i+=4)md.data[i+3]=md.data[i];q.putImageData(md,0,0);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);g.globalCompositeOperation=[17,18].includes(a.id)?'source-over':'destination-over';g.drawImage(deco,0,0)}
 await drawPhotos(o,item,a,mask);
 o.drawImage(c,0,0);if(!cancelled&&ref.current){ref.current.width=w;ref.current.height=h;ref.current.getContext('2d').drawImage(out,0,0)}
 }render().catch(()=>{if(!cancelled&&ref.current)ref.current.getContext('2d').clearRect(0,0,ref.current.width,ref.current.height)});return()=>{cancelled=true}},[item,preview,a]);
 if(!a)return null;if(preview)return <img src={a.layers.recombined} alt={a.name} draggable={false} style={{width:'100%',height:'100%',objectFit:'contain'}}/>;
 return <canvas ref={ref} width={a.width} height={a.height} aria-label={a.name} style={{width:'100%',height:'100%',objectFit:item.frameStretch?'fill':'contain',display:'block'}}/>;
}
export function FrozenInspector({item,update,tr,paperRatio}){
 const f=item.frame??{},p=patternSettings(f),set=patch=>update({frame:{...f,...patch}}),pattern=patch=>set({pattern:{...p,...patch}}),entry=getFrame(f.frameId);
 function chooseFrame(frame) {
   const artwork=original(frame.id);
   const position=item.position;
   if(!position||!paperRatio||!artwork){
     update({frame:preset(frame),frameStretch:false});
     return;
   }
   const [width,height]=paperRatio.split(':').map(Number);
   const ratio=(artwork.height/artwork.width)*(width/height);
   const w=Math.max(1,Math.min(position.w,100-position.x,(100-position.y)/ratio));
   update({frame:preset(frame),frameStretch:false,position:{...position,w,h:w*ratio}});
 }
 return <div className="photo-frame-settings">
   {entry&&Array.from({length:entry.slotCount},(_,i)=><div key={i} className="frame-photo-slot">
     <label>{tr('Photo','รูป')} {i+1}<input type="file" accept="image/*" onChange={e=>{
       const file=e.target.files?.[0];
       if(!file||!file.type.startsWith('image/')||file.size>20*1024*1024)return;
       const reader=new FileReader();
       reader.onload=()=>update({photos:setSlotImage(item.photos,i,reader.result)});
       reader.readAsDataURL(file);
     }}/></label>
     {slotImage(item,i)&&<details><summary>{tr('Crop photo','ครอปรูป')}</summary>
       {[['x','Horizontal','ซ้าย–ขวา'],['y','Vertical','บน–ล่าง'],['z','Zoom','ซูม']].map(([k,en,th])=><label key={k}>
         {tr(en,th)}<input aria-label={'Crop '+k+' '+(i+1)} type="range" min={k==='z'?1:0} max={k==='z'?3:100} step={k==='z'?.05:1}
           value={item.crops?.[i]?.[k]??(k==='z'?1:50)} onChange={e=>update({crops:{...item.crops,[i]:{...item.crops?.[i],[k]:+e.target.value}}})}/>
       </label>)}
     </details>}
   </div>)}
   <details open={!entry}><summary>{tr('Choose frame','เลือกกรอบ')}</summary>
     <button type="button" onClick={()=>update({frame:{type:'none'}})}>{tr('No frame','ไม่ใส่กรอบ')}</button>
     <div className="photo-frame-options">{frameRegistry.map(v=><button type="button" key={v.id} aria-pressed={f.frameId===v.id} onClick={()=>chooseFrame(v)}>
       <span style={{display:'block',height:64}}><FrozenFrame item={{frame:preset(v)}} preview/></span><small>{v.name}</small>
     </button>)}</div>
   </details>
   {entry&&<details><summary>{tr('Colors and pattern','สีและลวดลาย')}</summary>
     {[['baseColor',tr('Frame color','สีกรอบ'),f.baseColor,v=>set({baseColor:v})],['color',tr('Pattern color','สีลาย'),p.color,v=>pattern({color:v})]].map(([k,l,v,fn])=><div className="frame-color-row" key={k}>
       <label>{l}<input type="color" value={hex(v,'#FAF7EF')} onChange={e=>fn(e.target.value)}/></label>
       <input aria-label={l+' HEX'} key={v} defaultValue={v} maxLength={7} onBlur={e=>{if(/^#[0-9a-f]{6}$/i.test(e.target.value))fn(e.target.value);else e.target.value=v}}/>
     </div>)}
     <label>{tr('Motif','ลวดลาย')}<select value={p.motif} onChange={e=>pattern({motif:e.target.value})}>{['star','heart','dot'].map(m=><option key={m}>{m}</option>)}</select></label>
     <details><summary>{tr('Pattern adjustments','ปรับรายละเอียดลาย')}</summary>
       <label>{tr('Placement','การจัดเรียง')}<select value={p.placement} onChange={e=>pattern({placement:e.target.value})}>{modes.map(m=><option key={m}>{m}</option>)}</select></label>
       {[['size',2,30,'Size','ขนาด'],['spacing',8,65,'Spacing','ระยะห่าง']].map(([k,min,max,en,th])=><label key={k}>{tr(en,th)} {p[k]}
         <input type="range" min={min} max={max} value={p[k]} onChange={e=>pattern({[k]:+e.target.value})}/>
       </label>)}
     </details>
     <button type="button" onClick={()=>update({frame:preset(entry)})}>{tr('Reset frame','คืนค่ากรอบ')}</button>
   </details>}
 </div>
}

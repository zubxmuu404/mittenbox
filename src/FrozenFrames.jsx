import React,{useId,useEffect,useRef} from 'react';
import {frameRegistry,getFrame} from './frame-registry.mjs';
import {getFrozenGeometry} from './frozen-frame-geometry.mjs';
import {slotImage,setSlotImage} from './frame-shapes.mjs';
import hybrid from './hybrid-frame-data.json';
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
 await Promise.all(a.slots.map(async ([x,y,b,k],i)=>{const src=slotImage(item,i);if(!src)return;const im=await load(src),crop=item.crops?.[i]??{},scale=Math.max(b/im.width,k/im.height)*bounded(crop.z,1,1,3),ww=im.width*scale,hh=im.height*scale;return {im,x,y,b,k,ww,hh,crop}})).then(rows=>{for(const row of rows){if(!row)continue;const {im,x,y,b,k,ww,hh,crop}=row;o.save();o.beginPath();o.rect(x,y,b,k);o.clip();o.drawImage(im,x-(ww-b)*bounded(crop.x,50,0,100)/100,y-(hh-k)*bounded(crop.y,50,0,100)/100,ww,hh);o.restore()}});
 o.drawImage(c,0,0);if(!cancelled&&ref.current){ref.current.width=w;ref.current.height=h;ref.current.getContext('2d').drawImage(out,0,0)}
 }render().catch(()=>{if(!cancelled&&ref.current)ref.current.getContext('2d').clearRect(0,0,ref.current.width,ref.current.height)});return()=>{cancelled=true}},[item,preview,a]);
 if(!a)return null;if(preview)return <img src={a.layers.recombined} alt={a.name} draggable={false} style={{width:'100%',height:'100%',objectFit:'contain'}}/>;
 return <canvas ref={ref} width={a.width} height={a.height} aria-label={a.name} style={{width:'100%',height:'100%',objectFit:'contain',display:'block'}}/>;
}
export function FrozenInspector({item,update,tr}){
 const f=item.frame??{},p=patternSettings(f),set=patch=>update({frame:{...f,...patch}}),pattern=patch=>set({pattern:{...p,...patch}}),entry=getFrame(f.frameId);
 return <div style={{display:'grid',gap:8}}><button onClick={()=>update({frame:{type:'none'}})}>{tr('No frame','ไม่ใส่กรอบ')}</button><div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8}}>{frameRegistry.map(v=><button type="button" key={v.id} aria-pressed={f.frameId===v.id} onClick={()=>update({frame:preset(v)})} style={{minWidth:0,padding:5,background:'#FAF7EF',border:'1px solid '+(f.frameId===v.id?'#54372A':'#D5C1AD')}}><span style={{display:'block',height:76}}><FrozenFrame item={{frame:preset(v)}} preview/></span><small>{v.name}</small></button>)}</div>{entry&&<>{[['baseColor',tr('Frame color','สีกรอบ'),f.baseColor,v=>set({baseColor:v})],['color',tr('Pattern color','สีลาย'),p.color,v=>pattern({color:v})]].map(([k,l,v,fn])=><label key={k}>{l}<input type="color" value={hex(v,'#FAF7EF')} onChange={e=>fn(e.target.value)}/><input aria-label={l+' HEX'} key={v} defaultValue={v} maxLength={7} onBlur={e=>{if(/^#[0-9a-f]{6}$/i.test(e.target.value))fn(e.target.value);else e.target.value=v}}/></label>)}<label>{tr('Placement','การจัดเรียง')}<select value={p.placement} onChange={e=>pattern({placement:e.target.value})}>{modes.map(m=><option key={m}>{m}</option>)}</select></label><label>{tr('Motif','ลวดลาย')}<select value={p.motif} onChange={e=>pattern({motif:e.target.value})}>{['star','heart','dot'].map(m=><option key={m}>{m}</option>)}</select></label>{[['size',2,30],['spacing',8,65]].map(([k,min,max])=><label key={k}>{k} {p[k]}<input type="range" min={min} max={max} value={p[k]} onChange={e=>pattern({[k]:+e.target.value})}/></label>)}<button onClick={()=>update({frame:preset(entry)})}>{tr('Reset frame','คืนค่ากรอบ')}</button>{Array.from({length:entry.slotCount},(_,i)=><label key={i}>{tr('Photo','รูป')} {i+1}<input type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];if(!file||!file.type.startsWith('image/')||file.size>20*1024*1024)return;const reader=new FileReader();reader.onload=()=>update({photos:setSlotImage(item.photos,i,reader.result)});reader.readAsDataURL(file)}}/>{['x','y','z'].map(k=><input key={k} aria-label={'Crop '+k+' '+(i+1)} type="range" min={k==='z'?1:0} max={k==='z'?3:100} step={k==='z'?.05:1} value={item.crops?.[i]?.[k]??(k==='z'?1:50)} onChange={e=>update({crops:{...item.crops,[i]:{...item.crops?.[i],[k]:+e.target.value}}})}/>)}</label>)}</>}</div>
}

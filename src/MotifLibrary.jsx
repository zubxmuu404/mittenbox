import React,{useState,useMemo} from 'react';
import {motifNames,motifMaterials,positions} from './motif-engine.mjs';
import StickerPreview from './StickerPreview';
export function MotifPreview({settings,tr}){
 const {name,material,color,diameter,gap,opacity=1}=settings;
 const pts=useMemo(()=>positions(name,diameter,gap),[name,diameter,gap]);
 return <div role="img" aria-label={name+' — '+tr('placeholder','ตัวอย่าง')} style={{position:'relative',width:'100%',height:'100%',display:'grid',placeItems:'center',opacity}}><div style={{position:'relative',width:'100%',maxHeight:'100%',aspectRatio:'1',containerType:'size'}}>{pts.map(([x,y],i)=><span key={i} style={{position:'absolute',left:x*100+'%',top:y*100+'%',width:diameter*100+'%',aspectRatio:'1',transform:'translate(-50%,-50%)',borderRadius:'50%',background:'radial-gradient(circle at 30% 25%,white,'+color+' 45%,#777 100%)'}}/>)}</div></div>;
}
export default function MotifLibrary({tr,onAdd}){
 const [s,S]=useState({name:'Bow 1',material:'acrylic',color:'#E6B2B6',diameter:.045,gap:.004,opacity:1});const patch=p=>S(v=>({...v,...p}));
 return <section><h3>{tr('Motifs','ลวดลาย')}</h3><select aria-label={tr('Motif','ลวดลาย')} value={s.name} onChange={e=>{const name=e.target.value;patch({name,material:motifMaterials(name).includes(s.material)?s.material:'acrylic'})}}>{motifNames.map(n=><option key={n}>{n}</option>)}</select><select aria-label={tr('Material','วัสดุ')} value={s.material} onChange={e=>patch({material:e.target.value})}>{motifMaterials(s.name).map(m=><option key={m} value={m}>{m==='acrylic'?'Crystal':'Pearl'}</option>)}</select><div style={{width:180,height:180,margin:'auto'}}><MotifPreview settings={s} tr={tr}/></div><p className="small">{tr('Synthetic placeholder — no stock images included.','ภาพจำลอง — ไม่รวมภาพสต็อก')}</p><label>HEX <input type="color" value={s.color} onChange={e=>patch({color:e.target.value})}/></label>{[['diameter',tr('Bead size','ขนาดเม็ด'),.015,.15],['gap',tr('Gap','ระยะห่าง'),0,.08]].map(([k,l,min,max])=><label key={k} style={{display:'block'}}>{l} {Math.round(s[k]*1000)/10}%<input type="range" min={min} max={max} step=".001" value={s[k]} onChange={e=>patch({[k]:Number(e.target.value)})}/></label>)}<button onClick={()=>onAdd(s)}>{tr('Add motif','เพิ่มลวดลาย')}</button></section>;
}

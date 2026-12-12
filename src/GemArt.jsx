import React,{useId} from 'react';
import {normalizeGem,shapes} from './gem-engine.mjs';
import {MasterGem,masterShapes} from './MasterGem.jsx';
export function GemArt({gem,label}){
 const {material,shape,color,opacity}=normalizeGem(gem),id=useId().replace(/[^a-zA-Z0-9_-]/g,'_'),url=k=>'url(#'+id+k+')';
 if(masterShapes[material]===shape)return <MasterGem material={material} color={color} opacity={opacity} label={label}/>;
 return <svg viewBox="0 0 100 100" width="100%" height="100%" role={label?'img':undefined} aria-label={label} aria-hidden={label?undefined:true} style={{display:'block',opacity}}>
 <defs><clipPath id={id+'clip'}><path d={shapes[shape]}/></clipPath>
 <radialGradient id={id+'jelly'} cx=".32" cy=".23" r=".82"><stop stopColor="#fff" stopOpacity=".9"/><stop offset=".38" stopColor={color} stopOpacity=".72"/><stop offset=".82" stopColor={color}/><stop offset="1" stopColor="#B8D8EE" stopOpacity=".8"/></radialGradient>
 <radialGradient id={id+'pearl'} cx=".29" cy=".22" r=".85"><stop stopColor="#fff"/><stop offset=".42" stopColor={color} stopOpacity=".7"/><stop offset=".82" stopColor={color}/><stop offset="1" stopColor="#887878"/></radialGradient>
 <linearGradient id={id+'metal'} x2="1" y2="1"><stop stopColor={color}/><stop offset=".22" stopColor="#FFF8E8"/><stop offset=".42" stopColor={color}/><stop offset=".63" stopColor="#74604E"/><stop offset=".82" stopColor="#fff"/><stop offset="1" stopColor={color}/></linearGradient></defs>
 <g clipPath={url('clip')}><rect width="100" height="100" fill={material==='acrylic'?color:url(material)}/>
 {material==='acrylic'&&<><path d="M0 0L28 25L50 18L72 25L100 0Z" fill="#fff" opacity=".55"/><path d="M0 0L28 25L24 68L0 100Z" fill="#fff" opacity=".25"/><path d="M100 0L72 25L76 68L100 100Z" fill="#000" opacity=".14"/><path d="M28 25L50 18L72 25L76 68L50 82L24 68Z" fill={color} stroke="#fff" strokeOpacity=".35"/><path d="M0 100L24 68L50 82L76 68L100 100Z" fill="#000" opacity=".18"/></>}
 {material==='jelly'&&<><ellipse cx="31" cy="26" rx="17" ry="6" transform="rotate(-24 31 26)" fill="#fff" opacity=".72"/><path d="M18 73Q50 103 82 73" stroke="#D9F6FF" strokeWidth="5" fill="none" opacity=".65"/></>}
 {material==='pearl'&&<ellipse cx="30" cy="24" rx="15" ry="9" fill="#fff" opacity=".42"/>}
 </g><path d={shapes[shape]} fill="none" stroke={color} strokeOpacity=".5" strokeWidth=".7"/></svg>
}

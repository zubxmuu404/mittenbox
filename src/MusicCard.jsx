import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {musicLink} from './music-link.mjs';
import {normalizeFrame} from './frame-pattern.mjs';

function Player({source,title,tr,onClose}) {
  const ref = useRef(null);
  useEffect(() => {ref.current.showModal();},[]);
  return createPortal(<dialog ref={ref} className="music-player" onCancel={e=>e.stopPropagation()} onClose={e=>{e.stopPropagation();onClose()}} aria-label={title}
    onClick={e=>{if(e.target===ref.current)ref.current.close()}}>
    <button type="button" className="close" onClick={()=>ref.current.close()} aria-label={tr('Close player','ปิดตัวเล่น')}>×</button>
    <h2>{title}</h2>
    <iframe src={source.embed} title={title+' · '+source.provider} referrerPolicy="strict-origin-when-cross-origin"
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen/>
    <a href={source.url} target="_blank" rel="noopener noreferrer">{tr('Open in','เปิดใน')} {source.provider} ↗</a>
  </dialog>,document.body);
}

export function MusicCard({item,readonly,tr,sample=false}) {
  const [player,setPlayer] = useState(false);
  const source = sample ? null : musicLink(item.value);
  const title = item.title?.trim() || tr('A song for you','เพลงสำหรับเธอ');
  const frame = normalizeFrame(item.frame??{});
  const symbol = {dots:'•',stars:'★',hearts:'♥',flowers:'✿'}[frame.pattern];
  const pattern = ['gingham','stripes'].includes(frame.pattern) ? frame.pattern : 'plain';
  const open = tr('Open in','เปิดใน')+' '+source?.provider;
  return <div className={'music-card music-card-'+frame.type+' music-pattern-'+pattern+(sample?' music-card-sample':'')}
    style={{'--music-paper':frame.base??'#E8D4BF','--music-ink':frame.ink??'#54372A','--music-padding':(frame.padding??6)/4+'cqw',fontFamily:item.font}}>
    <span className="music-cover" aria-hidden="true"><span>♫</span></span>
    <div className="music-card-copy">
      <strong title={title}>{title}</strong>
      {item.artist && <small title={item.artist}>{item.artist}</small>}
      {typeof symbol==='string'&&<small className="music-motif" aria-hidden="true" style={{letterSpacing:(frame.size??2)/10+'em'}}>{symbol.repeat(Math.max(1,Math.min(5,Math.round((frame.density??5)/2))))}</small>}
      {source && (readonly
        ? source.embed
          ? <button type="button" className="music-play" onClick={()=>setPlayer(true)}>{tr('Listen','ฟังเพลง')}</button>
          : <a href={source.url} target="_blank" rel="noopener noreferrer">{open} ↗</a>
        : <small>{source.provider}</small>)}
    </div>
    {player&&source?.embed&&<Player source={source} title={title} tr={tr} onClose={()=>setPlayer(false)}/>}
  </div>;
}

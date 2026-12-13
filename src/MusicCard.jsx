import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {musicLink} from './music-link.mjs';

function Player({source,title,tr,onClose}) {
  const ref = useRef(null);
  useEffect(() => {ref.current.showModal();},[]);
  const providerClass = source.provider === 'Apple Music' ? 'apple'
    : source.provider === 'Spotify' && source.embed.includes('/track/') ? 'spotify-track'
    : source.provider === 'Spotify' ? 'spotify' : 'video';
  return createPortal(<dialog ref={ref} className={'music-player music-player-'+providerClass} onCancel={e=>e.stopPropagation()} onClose={e=>{e.stopPropagation();onClose()}} aria-label={title}
    onClick={e=>{if(e.target===ref.current)ref.current.close()}}>
    <button type="button" className="close" onClick={()=>ref.current.close()} aria-label={tr('Close player','ปิดตัวเล่น')}>×</button>
    <h2 dir="auto">{title}</h2>
    <iframe src={source.embed} title={title+' · '+source.provider} referrerPolicy="strict-origin-when-cross-origin"
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen/>
    <a href={source.url} target="_blank" rel="noopener noreferrer">{tr('Open in','เปิดใน')} {source.provider} <span aria-hidden="true">↗︎</span></a>
  </dialog>,document.body);
}

export function MusicCard({item,readonly,tr,sample=false}) {
  const [player,setPlayer] = useState(false);
  const source = sample ? null : musicLink(item.value);
  const title = item.title?.trim() || tr('A song for you','เพลงสำหรับเธอ');
  const cover = item.photos?.[0];
  const rasterCover = typeof cover === 'string' && /^data:image\/jpeg;base64,[a-z0-9+/]+={0,2}$/i.test(cover) ? cover : null;
  const portrait = item.musicLayout === 'portrait';
  return <div className={'music-card '+(portrait?'music-card-portrait':'music-card-horizontal')+(sample?' music-card-sample':'')}>
    <div className="music-cover" aria-hidden="true">
      {rasterCover ? <img src={rasterCover} alt="" draggable={false}/> : <span>♫</span>}
    </div>
    <div className="music-card-copy">
      <strong title={title} dir="auto">{title}</strong>
      {item.artist && <small title={item.artist} dir="auto">{item.artist}</small>}
      <div className="music-card-actions">{readonly && source ? source.embed
        ? <button type="button" className="music-play" onClick={()=>setPlayer(true)} aria-label={tr('Listen','ฟังเพลง')}>
            <span className="music-play-icon" aria-hidden="true"/>
          </button>
        : <a href={source.url} target="_blank" rel="noopener noreferrer">{tr('Open in','เปิดใน')} {source.provider} <span aria-hidden="true">↗︎</span></a>
        : <span className="music-play music-play-preview" aria-hidden="true"><span className="music-play-icon"/></span>}</div>
    </div>
    {player&&source?.embed&&<Player source={source} title={title} tr={tr} onClose={()=>setPlayer(false)}/>}
  </div>;
}

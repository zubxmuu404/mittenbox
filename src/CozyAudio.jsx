import React,{useEffect,useRef,useState} from 'react';
import {stored,remember} from './Cozy';

export function cozySound(name) {
  window.dispatchEvent(new CustomEvent('mittenbox-sound',{detail:name}));
}
export function CozyAudio({lang}) {
  const audio=useRef(null),context=useRef(null),fade=useRef(0),currentTrack=useRef(false);
  const [music,setMusic]=useState(false);
  const [sfx,setSfx]=useState(false);
  const [failed,setFailed]=useState(false);
  const tr=(en,th)=>lang==='th'?th:en;

  function sync(playing) {
    currentTrack.current=playing;
    const track=audio.current;
    cancelAnimationFrame(fade.current);
    if(!track)return;
    const target=playing ? 0.16 : 0;
    if(playing)track.play().catch(()=>{if(currentTrack.current){setFailed(true);setMusic(false);}});
    const from=track.volume,start=performance.now();
    function step(now){
      const progress=Math.min(1,(now-start)/300);
      track.volume=from+(target-from)*progress;
      if(progress<1)fade.current=requestAnimationFrame(step);
      else if(!playing)track.pause();
    }
    if(document.hidden){track.pause();track.volume=0;}
    else fade.current=requestAnimationFrame(step);
  }
  function toggleMusic() {
    const next=!music;
    remember('site-music',next?'on':'off');
    setFailed(false);
    setMusic(next);
    if(!next){sync(false);return;}
    if(!audio.current.src){
      audio.current.src=import.meta.env.BASE_URL+'assets/audio/gymnopedie-1.mp3';
      audio.current.volume=0;
    }
    if(!document.querySelector('.music-player[open]'))sync(true);
  }
  useEffect(()=>{
    function state(){
      const blocked=document.hidden||!!document.querySelector('.music-player[open]');
      if(blocked){cancelAnimationFrame(fade.current);currentTrack.current=false;audio.current.pause();audio.current.volume=0;}
      else if(music)sync(true);
    }
    const observer=new MutationObserver(records=>{
      if(records.some(record=>record.target.matches?.('.music-player')||
        [...record.addedNodes,...record.removedNodes].some(node=>node.matches?.('.music-player'))))state();
    });
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
    document.addEventListener('visibilitychange',state);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',state);};
  },[music]);
  useEffect(()=>{
    function sound(event){
      if(!sfx||document.hidden||document.querySelector('.music-player[open]'))return;
      const ctx=context.current;
      if(!ctx||ctx.state!=='running')return;
      const notes=event.detail==='published'?[523,659,784]:[392,523];
      notes.forEach((note,i)=>{
        const voice=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+.05*i;
        voice.frequency.value=note;
        gain.gain.setValueAtTime(.022,start);
        gain.gain.exponentialRampToValueAtTime(.001,start+.16);
        voice.connect(gain).connect(ctx.destination);voice.start(start);voice.stop(start+.17);
      });
    }
    window.addEventListener('mittenbox-sound',sound);
    return ()=>window.removeEventListener('mittenbox-sound',sound);
  },[sfx]);
  useEffect(()=>()=>{cancelAnimationFrame(fade.current);context.current?.close();},[]);
  function toggleSfx(){
    const next=!sfx;
    if(next){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      context.current??=new Audio();
      context.current.resume().catch(()=>{});
    }
    remember('site-sfx',next?'on':'off');setSfx(next);
  }
  return <details className="cozy-tools"><summary>{tr('Sound','เสียง')}</summary><div className="cozy-tool-panel">
    <button type="button" aria-pressed={music} onClick={toggleMusic}>{tr('Background music','เพลงพื้นหลัง')}</button>
    <button type="button" aria-pressed={sfx} onClick={toggleSfx}>{tr('Sound effects','เสียงประกอบ')}</button>
    {!music&&stored('site-music','off')==='on'&&<small>{tr('Tap to resume music','แตะเพื่อเปิดเพลงต่อ')}</small>}
    {!sfx&&stored('site-sfx','off')==='on'&&<small>{tr('Tap to resume effects','แตะเพื่อเปิดเสียงประกอบต่อ')}</small>}
    {failed&&<p role="status">{tr('Music could not start. Try again.','เปิดเพลงไม่ได้ ลองกดอีกครั้ง')}</p>}
    </div><audio ref={audio} loop preload="none"/>
  </details>;
}

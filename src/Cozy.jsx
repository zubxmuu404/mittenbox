import React,{useEffect,useState} from 'react';
import {themes} from './cozy-settings.mjs';
import './cozy.css';

export function stored(key,fallback) {
  try {return localStorage.getItem('mittenbox-'+key)??fallback;} catch {return fallback;}
}
export function remember(key,value) {
  try {localStorage.setItem('mittenbox-'+key,value);} catch {}
}
export function Ambient({kind,enabled=true}) {
  const [active,setActive]=useState(false);
  useEffect(()=>{
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setActive(!document.hidden&&!motion.matches);
    update();
    document.addEventListener('visibilitychange',update);
    motion.addEventListener('change',update);
    return ()=>{
      document.removeEventListener('visibilitychange',update);
      motion.removeEventListener('change',update);
    };
  },[]);
  const marks={confetti:'▰',snow:'❄',petals:'❀',hearts:'♡',sparkles:'✧'};
  if(!active||!enabled||!marks[kind])return null;
  return <div aria-hidden="true" className={'cozy-ambient cozy-'+kind}>
    {Array.from({length:24},(_,i)=>{
      const duration=11+(i*5%9);
      const dot=kind==='snow'&&i%3!==0;
      const color=kind==='confetti'?['#bb4782','#389382','#dc8634','#8365ad'][i%4]:undefined;
      return <span key={i} style={{
        color,left:(2+i*37%94)+'%',
        '--delay':-(i*13%24)*duration/24+'s',
        '--duration':duration+'s',
        '--pulse':(2+i%5*.45)+'s',
        '--size':(dot?10+i%5*3:20+i%5*4)+'px',
        '--drift':(i%2===0?1:-1)*(10+i%6*3)+'px'
      }}>{dot?'●':marks[kind]}</span>;
    })}
  </div>;
}
export function ThemeTools({lang,theme,onTheme,ambient,onAmbient}) {
  const tr=(en,th)=>lang==='th'?th:en;
  return <details className="cozy-tools"><summary>{tr('Atmosphere','บรรยากาศ')}</summary><div className="cozy-tool-panel">
    <label>{tr('Website theme','ธีมเว็บไซต์')}<select value={theme} onChange={e=>onTheme(e.target.value)}>
      <option value="seasonal">{tr('Follow the season','เปลี่ยนตามเทศกาล')}</option>
      {themes.map(([id,en,th])=><option key={id} value={id}>{tr(en,th)}</option>)}
    </select></label>
    <label><input type="checkbox" checked={ambient} onChange={e=>onAmbient(e.target.checked)}/> {tr('Ambient motion','แอนิเมชันบรรยากาศ')}</label>
  </div></details>;
}
export function CozyFooter({lang}) {
  return <footer className="cozy-footer"><img alt="" src={import.meta.env.BASE_URL+'assets/illustrations/stamp.svg'}/>
    <span>{lang==='th'?'MittenBox · เก็บเรื่องเล็ก ๆ ไว้เป็นของขวัญ':'MittenBox · Little moments, wrapped with love.'}</span>
  </footer>;
}

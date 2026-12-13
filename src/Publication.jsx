import {cozySound} from './CozyAudio';
import {Ambient} from './Cozy';
import React,{useEffect,useRef,useState} from 'react';
import {FreeformCanvas} from './CalendarBuilder';
import {normalizeBox} from './paper-settings.mjs';
import {allOpened,openingDuration,readOpened,writeOpened} from './opening-state.mjs';
import GiftPattern from './GiftPattern';

const text = (lang,en,th) => lang === 'th' ? th : en;
export function RecipientCalendar({publication,preview=false}) {
  const {id,calendar} = publication;
  const {name,to,from,lang,ratio,design,layout,boxes} = calendar;
  const {type,style,doors,picture} = design;
  const openingMode=design.opening??'envelope';
  const tr = (en,th) => text(lang,en,th);
  const ids = layout.cells.map(cell => cell.id);
  const key = 'mittenbox-opened-'+id;
  const envelopeKey='mittenbox-envelope-'+id;
  const [unsealed,setUnsealed] = useState(() => {
    if(openingMode==='none')return true;
    try {return !preview && localStorage.getItem(envelopeKey)==='1';} catch {return false;}
  });
  const [celebrate,setCelebrate]=useState(false);
  const [unsealing,setUnsealing] = useState(false);
  const envelopeTimer=useRef(null);
  const heading=useRef(null);
  const [opened,setOpened] = useState(() => preview ? [] : readOpened(localStorage,key,ids));
  const [popup,setPopup] = useState(null);
  const [opening,setOpening] = useState(null);
  const timer = useRef(null);
  const busy = useRef(false);
  const dialog = useRef(null);
  useEffect(() => {if(!preview)writeOpened(localStorage,key,opened);},[key,opened,preview]);
  useEffect(() => () => {clearTimeout(timer.current);clearTimeout(envelopeTimer.current);},[]);
  useEffect(() => {if (popup !== null) dialog.current.showModal();},[popup]);

  function open(door) {
    if (busy.current) return;
    if (opened.includes(door)) {
      setPopup(door);
      return;
    }
    const duration = openingDuration(type,doors[door].p,matchMedia('(prefers-reduced-motion: reduce)').matches);
    busy.current = true;
    setOpening(door);
    timer.current = setTimeout(() => {
      setOpened(values => [...values,door]);
      setOpening(null);
      setPopup(door);
      busy.current = false;
    },duration);
  }

  const box = normalizeBox(boxes[popup]);
  const [rw,rh] = ratio.split(':').map(Number);
  const width = picture ? Math.max(1,picture.w/picture.h/(rw/rh))*picture.zoom : 1;
  const height = picture ? Math.max(1,(rw/rh)/(picture.w/picture.h))*picture.zoom : 1;
  function unseal(skip=false) {
    if(unsealing&&!skip)return;
    if(skip)clearTimeout(envelopeTimer.current);
    const finish=()=>{
      if(!preview)try {localStorage.setItem(envelopeKey,'1');} catch {}
      setCelebrate(!skip&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
      setUnsealed(true);
      setUnsealing(false);
      requestAnimationFrame(()=>heading.current?.focus());
    };
    if(skip||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
    cozySound('unseal');
    setUnsealing(true);
    envelopeTimer.current=setTimeout(finish,openingMode==='fade'?320:620);
  }
  if(!unsealed)return <section className="recipient-envelope">
    <button type="button" className={`cozy-opening-${openingMode} ${unsealing?'is-unsealing':''}`} onClick={()=>unseal()} aria-disabled={unsealing}>
      {openingMode==='envelope'?<span className="envelope-art" aria-hidden="true"><i/><b>♡</b></span>:
      <img className="cozy-stage-mark" width="128" height="128" alt="" src={import.meta.env.BASE_URL+'assets/illustrations/'+(openingMode==='ribbon'?'ribbon':'gift')+'.svg'}/>}
      <span>{openingMode==='envelope'?tr('Open letter','เปิดจดหมาย'):tr('Open gift','เปิดของขวัญ')}</span>
    </button>
    <button type="button" onClick={()=>unseal(true)}>{tr('Skip animation','ข้ามแอนิเมชัน')}</button>
  </section>;
  return <section className="recipient-calendar recipient-arrival">
    <Ambient kind={design.giftAmbient} enabled={!popup}/>
    {celebrate&&<span className="cozy-celebration" aria-hidden="true" onAnimationEnd={()=>setCelebrate(false)}>✧　♡　✧</span>}
    <div className="recipient-gift-label">
      <h1 tabIndex={-1} ref={heading}>{name}</h1>
      <p><span>{tr('To','ถึง')} <b>{to}</b></span></p>
    </div>
    <img className="recipient-gift-divider" src={import.meta.env.BASE_URL+'assets/illustrations/heart-divider.svg'} alt=""/>
    <div className="calendar-scroll"><div className={'calendar builder-calendar '+(type==='picture'?'picture-calendar':'')}
      style={{aspectRatio:ratio.replace(':','/'),'--calendar-min-width':layout.minCanvasWidth+'px',backgroundColor:style.background}}>
      {type==='picture' && <img className="builder-picture" alt="" src={picture.url}
        style={{width:width*100+'%',height:height*100+'%',left:(1-width)*picture.x+'%',top:(1-height)*picture.y+'%'}}/>}
      {layout.cells.map(({id,x,y,w,h}) => {
        const {color,pattern,number,border,p} = doors[id];
        const gift = type==='gift';
        const used = opened.includes(id);
        const gap = gift ? style.gap : 0;
        const cls = 'door reveal-door'+(gift?'':' picture-cell picture-reveal')+
          (used?' opened-box':'')+(opening===id?' is-opening':'');
        return <button type="button" key={id} aria-label={tr('Box','กล่อง')+' '+id} className={cls}
          aria-disabled={opening!==null} onClick={() => open(id)}
          style={{left:`calc(${x*100}% + ${gap/2}px)`,top:`calc(${y*100}% + ${gap/2}px)`,
            width:`calc(${w*100}% - ${gap}px)`,height:`calc(${h*100}% - ${gap}px)`,
            '--box-color':color,'--pattern-color':pattern,'--number-color':gift?number:(style.number??'#FAF7EF'),
            borderColor:gift?border:style.border,borderWidth:gift?style.weight:1}}>
          <span className="reveal-cavity" aria-hidden="true"/>
          {(!used || !gift) && <span className={'reveal-lid '+(gift?'gift-pattern pattern-'+p:'picture-lid')}>
            {gift && <GiftPattern p={p}/>}<span className="box-number">{id}</span>
            {gift && p==='ribbon' && <svg className="ribbon-bow" viewBox="0 0 100 75" aria-hidden="true">
              <path d="M50 30C5 -8 0 55 50 30C95 -8 100 55 50 30M50 30L28 70M50 30L72 70" fill="none" stroke="currentColor" strokeWidth="4"/>
            </svg>}
          </span>}
        </button>;
      })}
    </div></div>
    <footer className="recipient-signature">
      <p>{tr('From','จาก')} <b>{from}</b></p>
      {typeof design.message==='string'&&design.message.trim()&&<p className="recipient-message">{design.message.slice(0,500)}</p>}
    </footer>
    {openingMode!=='none'&&<button type="button" className="envelope-replay" disabled={opening!==null} onClick={()=>{setUnsealed(false);requestAnimationFrame(()=>document.querySelector('.recipient-envelope button')?.focus())}}>
      {tr('See envelope again','ดูซองจดหมายอีกครั้ง')}
    </button>}
    {allOpened(opened,ids) && <button type="button" onClick={() => setOpened([])}>
      {tr('Open them all over again','เปิดกล่องทั้งหมดอีกครั้ง')}
    </button>}
    {popup !== null && <dialog ref={dialog} className="scrapbook-preview-dialog recipient-dialog" onClose={() => setPopup(null)}>
      <button className="close" aria-label={tr('Close preview','ปิดตัวอย่าง')} onClick={() => dialog.current.close()}>×</button>
      <h2>{tr('Box','กล่อง')} {popup}</h2>
      <FreeformCanvas items={box.items} ratio={box.paper.ratio} paperSettings={box.paper} tr={tr} readonly/>
      <img className="heart-divider" src={import.meta.env.BASE_URL+'assets/illustrations/heart-divider.svg'} alt=""/>
    </dialog>}
  </section>;
}

import {contrastInk} from './window-layout.mjs';
import {CozyAudio} from './CozyAudio';
import {ScheduledGift} from './ScheduledGift';
import {Ambient,CozyFooter,ThemeTools,stored,remember} from './Cozy';
import {themes,seasonalTheme} from './cozy-settings.mjs';
import React,{useState,useEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import en from '../locales/en.json';
import th from '../locales/th.json';
import {getLayout} from './layouts';
import './app.css';
import './scrapbook-finish.css';
import {readDraft,saveDraft} from './drafts.mjs';
import {ScrapbookExamples} from './ScrapbookExamples';
import CalendarBuilder from './CalendarBuilder';
import GiftPattern from './GiftPattern';
import {RecipientCalendar} from './Publication';
import {publicationError} from './PublishControls';
import {activePublication,publicationRequest} from './publication-client.mjs';
import {allOpened,openingDuration} from './opening-state.mjs';
const homeMessages={"en":["You don’t have to have everything figured out today.","Little things can mean the most.","You are allowed to rest.","Some memories deserve a little box of their own.","There is no rush. Grow at your own pace.","You make ordinary days special.","A small note can make someone’s whole day.","Be as kind to yourself as you are to others.","Even slow progress is progress.","Keep a little space for joy.","Some feelings are easier to put in a box than into words.","You are enough, just as you are.","Make something for someone you miss.","Not every gift needs a special occasion.","A little box, a lot of love."],"th":["วันนี้ไม่ต้องมีคำตอบให้ทุกเรื่องก็ได้","บางครั้งเรื่องเล็ก ๆ ก็มีความหมายที่สุด","เธอพักบ้างได้นะ","บางความทรงจำก็ควรมีกล่องเล็ก ๆ เป็นของตัวเอง","ไม่ต้องรีบ เติบโตในจังหวะของตัวเอง","เธอทำให้วันธรรมดากลายเป็นวันพิเศษ","ข้อความสั้น ๆ อาจทำให้ใครบางคนยิ้มได้ทั้งวัน","ใจดีกับตัวเองเหมือนที่ใจดีกับคนอื่นนะ","ค่อย ๆ ไปก็ยังถือว่าเดินหน้า","เหลือพื้นที่เล็ก ๆ ให้ความสุขบ้าง","บางความรู้สึกเก็บไว้ในกล่องได้ง่ายกว่าพูดออกมา","เธอดีพอในแบบที่เป็นอยู่","ลองสร้างอะไรสักอย่างให้คนที่คิดถึง","ของขวัญไม่จำเป็นต้องรอโอกาสพิเศษ","กล่องเล็ก ๆ ที่เต็มไปด้วยความรัก"]};
const homePatterns=['ribbon','plaid','polka-dot','hearts','vertical','stars','gingham','flowers','diagonal','bows','horizontal','snowflakes','trees','candy','plain'];
const homeLayout={aspectRatio:'1:1',minCanvasWidth:0,cells:[[0,0,5,5],[5,0,4,2],[9,0,3,3],[5,2,2,3],[7,2,2,1],[7,3,5,2],[0,5,2,2],[2,5,3,4],[5,5,3,2],[8,5,4,4],[0,7,2,2],[5,7,3,2],[0,9,4,3],[4,9,3,3],[7,9,5,3]].map(([x,y,w,h],i)=>({id:i+1,x:x/12,y:y/12,w:w/12,h:h/12}))};
const asset=p=>import.meta.env.BASE_URL+'assets/'+p;
document.documentElement.style.setProperty('--paper-grain-image', `url("${new URL(asset('patterns/paper-grain.svg'),document.baseURI).href}")`);
const copy={en:{dear:'Dear someone special,',intro:'For the memories, the words left unsaid, and all the little things that remind you of someone.',sample:'A little reminder that you make ordinary days special.',back:'Back',start:'Let’s create',local:'Local preview only — publishing is not available yet.'},th:{dear:'ถึงใครสักคนที่พิเศษ,',intro:'สำหรับความทรงจำ คำพูดที่ยังไม่ได้บอก และทุกเรื่องเล็ก ๆ ที่ทำให้คิดถึงใครสักคน',sample:'อยากบอกว่าเธอทำให้วันธรรมดากลายเป็นวันพิเศษ',back:'ย้อนกลับ',start:'เริ่มสร้างปฏิทิน',local:'ตัวอย่างในเครื่องเท่านั้น ยังไม่สามารถเผยแพร่ได้'}};
function App(){
const [giftTemplate,setGiftTemplate]=useState('blank');
const [theme,setTheme]=useState(()=>stored('site-theme','everyday'));
const [ambient,setAmbient]=useState(()=>stored('site-ambient','on')==='on');
const currentTheme=themes.find(row=>row[0]===(theme==='seasonal'?seasonalTheme():theme))??themes[0];
const [savedDraft,setSavedDraft]=useState(null),[restored,setRestored]=useState(null),[draftFailed,setDraftFailed]=useState(false);
useEffect(()=>{let active=true;readDraft().then(value=>{if(active)setSavedDraft(value)}).catch(()=>{if(active)setDraftFailed(true)});return()=>{active=false}},[]);
function persistDraft(calendar,meta){
 const draft={calendar,meta,time:Date.now()};
 saveDraft(draft).then(()=>{setSavedDraft(draft);setDraftFailed(false)}).catch(()=>setDraftFailed(true));
}
function resumeDraft(){
 const {calendar,meta}=savedDraft;
 setRestored(savedDraft);
 L(calendar.lang);N(calendar.name);T(calendar.to);F(calendar.from);C(calendar.layout.cells.length);R(calendar.ratio);
 moveTo(meta.mode==='boxes'||meta.mode==='publish'?'boxes':'preview');
}
const [lang,L]=useState(()=>{try{return localStorage.getItem('mittenbox-lang')==='th'?'th':'en'}catch{return 'en'}}),[page,P]=useState('home'),[name,N]=useState(''),[to,T]=useState(''),[from,F]=useState(''),[count,C]=useState(12),[ratio,R]=useState('4:3'),[opened,O]=useState([]),[popup,Q]=useState(null),[opening,OP]=useState(null);const timer=useRef(null),busy=useRef(false);useEffect(()=>()=>clearTimeout(timer.current),[]);function moveTo(next){P(next);window.scrollTo(0,0)}function cancelOpening(){clearTimeout(timer.current);busy.current=false;OP(null);Q(null)}useEffect(()=>{if(page!=='home')return;const reset=e=>{if(e.persisted){cancelOpening();O([])}};window.addEventListener('pageshow',reset);return()=>window.removeEventListener('pageshow',reset)},[page]);function openDoor(id,pattern){if(busy.current)return;if(opened.includes(id)){Q(id);return}busy.current=true;OP(id);timer.current=setTimeout(()=>{O(a=>a.includes(id)?a:[...a,id]);OP(null);busy.current=false;Q(id)},openingDuration('gift',pattern,window.matchMedia('(prefers-reduced-motion: reduce)').matches))}const t={...(lang==='th'?th:en),...copy[lang]};useEffect(()=>{document.documentElement.lang=lang;try{localStorage.setItem('mittenbox-lang',lang)}catch{}},[lang]);const layout=page==='home'?homeLayout:getLayout(count,ratio);const colors=['#54372A','#E0C8AF','#987456','#82957C','#D5C1AD','#B88D88','#E5D6AC'];function calendar(){return <div className="calendar-scroll"><div className="calendar" style={{aspectRatio:layout.aspectRatio.replace(':','/'),'--calendar-min-width':layout.minCanvasWidth+'px'}}>{layout.cells.map((c,i)=><button key={c.id} aria-label={t.boxNumber.replace('{{number}}',c.id)} className={'door reveal-door '+(opened.includes(c.id)?'opened-box':'')+(opening===c.id?' is-opening':'')} aria-disabled={opening!==null} style={{left:c.x*100+'%',top:c.y*100+'%',width:c.w*100+'%',height:c.h*100+'%','--box-color':colors[i%7],'--pattern-color':[1,4,5,6].includes(i%7)?'#54372A':'#E0C8AF','--number-color':contrastInk(colors[i%7])}} onClick={()=>openDoor(c.id,homePatterns[i])}><span className="reveal-cavity" aria-hidden="true"/>{!opened.includes(c.id)&&<span className={'reveal-lid gift-pattern pattern-'+homePatterns[i]}><GiftPattern p={homePatterns[i]}/><span className="box-number">{c.id}</span>{homePatterns[i]==='ribbon'&&<svg className="ribbon-bow" viewBox="0 0 100 75"><path d="M50 30C5 -8 0 55 50 30C95 -8 100 55 50 30M50 30L28 70M50 30L72 70" fill="none" stroke="currentColor" strokeWidth="4"/></svg>}</span>}</button>)}</div>{allOpened(opened,homeLayout.cells.map(c=>c.id))&&<div className="reveal-complete"><p className="hand">{lang==='th'?'บางความทรงจำก็อยากเปิดอีกครั้ง':'Some memories are worth opening again.'}</p><button className="primary" onClick={()=>{cancelOpening();O([])}}>{lang==='th'?'เปิดกล่องทั้งหมดอีกครั้ง':'Open them all over again'}</button></div>}</div>}
return <div className="cozy-shell" data-theme={currentTheme[0]}>{page==='home'&&<Ambient kind={currentTheme[3]} enabled={ambient}/>}<header><button className="brand" onClick={()=>{cancelOpening();O([]);moveTo('home')}}><img src={asset('brand/logo-horizontal.svg')} alt="MittenBox"/></button><nav aria-label={lang==='th'?'ภาษา':'Language'}>{['th','en'].map(l=><button key={l} aria-pressed={lang===l} onClick={()=>L(l)}>{l.toUpperCase()}</button>)}</nav><ThemeTools lang={lang} theme={theme} onTheme={value=>{setTheme(value);remember('site-theme',value)}} ambient={ambient} onAmbient={value=>{setAmbient(value);remember('site-ambient',value?'on':'off')}}/><CozyAudio lang={lang}/></header><main>{page!=='home'&&<nav className="creation-steps" aria-label={lang==='th'?'ขั้นตอนการสร้าง':'Creation steps'}><span aria-current={page==='setup'?'step':undefined}>1. {t.setup}</span><span aria-current={page==='preview'?'step':undefined}>2. {t.style}</span><span aria-current={page==='boxes'?'step':undefined}>3. {t.boxes}</span><span aria-current={page==='publish'?'step':undefined}>4. {t.publish}</span></nav>}{page==='home'?<><section className="hero"><div><p className="hand">{t.dear}</p><h1>{t.hero}</h1><p>{t.intro}</p><button className="primary" onClick={()=>{cancelOpening();setRestored(null);setGiftTemplate('blank');P('setup')}}>{t.create}</button><p className="small">{t.noAccount}</p>{savedDraft&&<button type="button" onClick={resumeDraft}>{lang==='th'?'ทำต่อจากฉบับร่าง':'Continue draft'}</button>}</div><div className={!opened.length&&opening===null&&ambient?'demo-idle':''}>{calendar()}</div></section><ScrapbookExamples lang={lang} onTemplate={id=>{cancelOpening();setRestored(null);setGiftTemplate(id);moveTo('setup')}}/><CozyFooter lang={lang}/></>:page==='setup'?<form className="scrapbook-setup" onSubmit={e=>{e.preventDefault();P('preview')}}><h1>{t.create}</h1>{[[t.calendarName,name,N],[t.recipient,to,T],[t.sender,from,F]].map(([label,v,set])=><label key={label}>{label}<input required maxLength={100} value={v} onChange={e=>set(e.target.value)}/></label>)}<label>{t.boxCount}<select value={count} onChange={e=>C(+e.target.value)}>{Array.from({length:21},(_,i)=><option key={i}>{i+5}</option>)}</select></label><button className="primary">{t.start}</button></form>:<CalendarBuilder giftTemplate={giftTemplate} initialCalendar={restored?.calendar} initialDraft={restored?.meta} onDraft={persistDraft} draftStatus={draftFailed?false:savedDraft?.time} lang={lang} t={t} name={name} to={to} from={from} count={count} ratio={ratio} setRatio={R} mode={page==='preview'?'style':page} onNext={()=>moveTo(page==='boxes'?'publish':'boxes')} onBack={()=>{if(page==='preview'&&savedDraft)setRestored(savedDraft);moveTo(page==='publish'?'boxes':page==='boxes'?'preview':'setup')}}/>}</main>{popup!==null&&<dialog ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={()=>Q(null)}><button className="close" aria-label={t.close} onClick={()=>Q(null)}>×</button><h2>{t.boxNumber.replace('{{number}}',popup)}</h2><p>{page==='home'?homeMessages[lang][popup-1]:t.local}</p><img className="heart-divider" src={asset('illustrations/heart-divider.svg')} alt=""/></dialog>}</div>}
function OwnerCalendar({publication,token}) {
  const [details,setDetails] = useState(publication.calendar);
  const [mode,setMode] = useState('boxes');
  const {lang,name,to,from,ratio} = details;
  const t = {...(lang==='th'?th:en),...copy[lang]};
  const update = (key,value) => setDetails(old => ({...old,[key]:value}));
  const navigate = next => {setMode(next);window.scrollTo(0,0);};
  return <CalendarBuilder initialCalendar={publication.calendar} owner={{token,revision:publication.revision}}
    lang={lang} t={t} name={name} to={to} from={from} ratio={ratio} count={publication.calendar.layout.cells.length}
    setRatio={value => update('ratio',value)} mode={mode} onBack={() => setMode(mode==='boxes'?'style':'boxes')}
    onNext={() => navigate(mode==='boxes'?'publish':'boxes')} updateIdentity={update}/>;
}

function LinkedCalendar({route}) {
  const [publication,setPublication] = useState(null);
  const [error,setError] = useState(null);
  const [checkAgain,setCheckAgain]=useState(0);
  const lang = publication?.calendar?.lang ?? (localStorage.getItem('mittenbox-lang')==='th'?'th':'en');
  useEffect(() => {
    const controller = new AbortController();
    publicationRequest('/'+route.role,{token:route.token,signal:controller.signal})
      .then(setPublication).catch(e => {if (!controller.signal.aborted) setError(e);});
    return () => controller.abort();
  },[route,checkAgain]);
  useEffect(() => {
    document.documentElement.lang = lang;
    if (publication) document.title = 'A gift from MittenBox';
  },[lang,publication]);
  return <>
    <header><a href={import.meta.env.BASE_URL} className="brand"><img src={asset('brand/logo-horizontal.svg')} alt="MittenBox"/></a><CozyAudio lang={lang}/></header>
    <main>
      {error ? <p role="alert">{publicationError(lang,error)}</p> : !publication
        ? <div className="delivery-loading" role="status"><span className="mail-photo" aria-hidden="true"><b>♡</b></span>{lang==='th'?'มีความสุขเล็ก ๆ กำลังเดินทางมาหาคุณ…':'Something lovely is on its way…'}</div>
        : publication.locked ? <ScheduledGift lock={publication} lang={lang} onRetry={()=>{setError(null);setCheckAgain(value=>value+1)}}/>
        : route.role==='edit' ? <OwnerCalendar publication={publication} token={route.token}/>
        : <RecipientCalendar publication={publication}/>}
    </main>
  </>;
}

const route = activePublication();
if (route) {
  const robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'noindex, nofollow';
  document.head.append(robots);
}
createRoot(document.getElementById('root')).render(route ? <LinkedCalendar route={route}/> : <App/>);

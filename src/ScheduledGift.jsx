import React,{useEffect,useState} from 'react';

export function ScheduledGift({lock,onRetry,lang='en'}) {
  const initial=Date.parse(lock.releaseAt)-Date.parse(lock.serverNow);
  const [remaining,setRemaining]=useState(Math.max(0,initial));
  useEffect(()=>{
    const start=performance.now();
    const update=()=>setRemaining(Math.max(0,initial-(performance.now()-start)));
    update();
    const timer=setInterval(update,1000);
    return ()=>clearInterval(timer);
  },[initial]);
  const minutes=Math.ceil(remaining/60000);
  const days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60);
  const tr=(en,th)=>lang==='th'?th:en;
  return <section className="recipient-envelope"><div>
    <h1>{tr('A gift is waiting','มีของขวัญรออยู่')}</h1>
    <p><time dateTime={lock.releaseAt}>{new Intl.DateTimeFormat(lang==='th'?'th':'en',{dateStyle:'long',timeStyle:'short',timeZoneName:undefined}).format(new Date(lock.releaseAt))}</time>{' · '+Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
    <p>{remaining>0?tr(`Opens in ${days}d ${hours}h ${minutes%60}m`,`อีก ${days} วัน ${hours} ชั่วโมง ${minutes%60} นาที`):tr('Check whether your gift is ready.','ลองตรวจว่าของขวัญเปิดได้แล้วหรือยัง')}</p>
    <button className="primary" type="button" onClick={onRetry}>{tr('Check opening time','ตรวจเวลาเปิด')}</button>
  </div></section>;
}

import {giftTemplateStyle} from './gift-templates.mjs';
import {effects} from './cozy-settings.mjs';
import {RecipientCalendar} from './Publication';
import {alternateLayout,boxType} from './box-layouts.mjs';
import {makeSticker,templateItems} from './card-tools.mjs';
import './scrapbook-ui.css';
import LetteringLibrary,{LetteringPreview,LetteringControls} from './LetteringLibrary';
import MotifLibrary,{MotifPreview,MotifControls} from './MotifLibrary';
import StickerPreview from './StickerPreview';
import {createSticker,editSticker} from './sticker-canvas.mjs';
import StickerLibrary from './StickerLibrary';
import {normalizeBox,patchPaper,paperStyle} from './paper-settings.mjs';
import {transformObject} from './object-transform.mjs';
import {musicLink} from './music-link.mjs';
import {MusicCard} from './MusicCard';
import {DecorativeFrame,FrameInspector} from './DecorativeFrames';
import {record,travel} from './editor-history.mjs';
import React,{useState,useEffect} from 'react';
import {getLayout} from './layouts';
import './builder.css';
import GiftPattern from './GiftPattern';
import {PublishControls} from './PublishControls';
import {pictureCells,contrastInk} from './window-layout.mjs';
import {useRef} from 'react';
const labels={
en:{type:'Calendar type',picture:'Picture Window',gift:'Gift Box',pictureHelp:'One picture, little windows to open.',giftHelp:'A collection of little wrapped gifts.',upload:'Choose a picture',remove:'Remove picture',zoom:'Zoom',horizontal:'Horizontal position',vertical:'Vertical position',patterns:'Patterns',colors:'Box colors',add:'Add color',removeColor:'Remove color',background:'Background',pattern:'Pattern color',number:'Number color',border:'Border color',ribbon:'Ribbon',plaid:'Plaid','polka-dot':'Polka Dot',preview:'Live preview',reset:'Reset style',error:'Please choose a valid image under 20 MB.',empty:'Choose a picture to see your windows.',local:'Local preview only. Publishing is coming later.'},
th:{type:'ประเภทปฏิทิน',picture:'กล่องฉลุ',gift:'กล่องของขวัญ',pictureHelp:'ภาพเดียวกับช่องเปิดเล็ก ๆ',giftHelp:'กล่องของขวัญเล็ก ๆ ที่ห่อด้วยความตั้งใจ',upload:'เลือกรูปภาพ',remove:'ลบรูปภาพ',zoom:'ขยายภาพ',horizontal:'ตำแหน่งแนวนอน',vertical:'ตำแหน่งแนวตั้ง',patterns:'ลวดลาย',colors:'สีกล่อง',add:'เพิ่มสี',removeColor:'ลบสี',background:'สีพื้นหลัง',pattern:'สีลวดลาย',number:'สีตัวเลข',border:'สีขอบ',ribbon:'ริบบิ้น',plaid:'ลายตาราง','polka-dot':'ลายจุด',preview:'ตัวอย่างแบบทันที',reset:'คืนค่ารูปแบบ',error:'กรุณาเลือกรูปภาพที่ถูกต้อง ขนาดไม่เกิน 20 MB',empty:'เลือกรูปภาพเพื่อดูตัวอย่างช่องเปิด',local:'ตัวอย่างในเครื่องเท่านั้น ระบบเผยแพร่จะเพิ่มในภายหลัง'}
};
const patterns=['ribbon','plaid','polka-dot','vertical','horizontal','diagonal','gingham','plain','hearts','stars','flowers','bows','trees','snowflakes','candy','gingerbread','reindeer','christmas-mix'];
const thNames=['ริบบิ้น','ลายตาราง','ลายจุด','เส้นตั้ง','เส้นนอน','เส้นทแยง','ตารางกิงแฮม','สีพื้น','หัวใจ','ดาว','ดอกไม้','โบ','ต้นสน','เกล็ดหิมะ','ไม้เท้าลูกกวาด','บ้านขนมปังขิง','กวาง','คริสต์มาสรวม'];
const enNames=['Ribbon','Plaid','Polka Dot','Vertical Stripes','Horizontal Stripes','Diagonal Stripes','Gingham','Plain','Little Hearts','Little Stars','Little Flowers','Little Bows','Christmas Trees','Snowflakes','Candy Canes','Gingerbread','Reindeer','Christmas Mix'];
const defaults=()=>({colors:['#54372A','#E0C8AF','#987456','#82957C','#D5C1AD'],patterns:['ribbon','plaid','polka-dot'],background:'#FAF7EF',pattern:null,number:null,border:'#FAF7EF',gap:3,weight:1});


function mediaInfo(value,kind){
 if(kind==='music')return musicLink(value);
 try{const u=new URL(value);if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return null;
 const h=u.hostname.toLowerCase();
 const provider=h==='open.spotify.com'?'Spotify':h==='music.apple.com'?'Apple Music':h==='music.youtube.com'?'YouTube Music':['youtube.com','www.youtube.com','youtu.be'].includes(h)?'YouTube':['vimeo.com','www.vimeo.com'].includes(h)?'Vimeo':null;
 return {url:u.href,provider};
 }catch{return null}
}
async function readMusicCover(file) {
 if (!['image/jpeg','image/png','image/webp','image/gif','image/avif','image/bmp'].includes(file.type)||file.size>20*1024*1024)throw new Error('Invalid image');
 const url=URL.createObjectURL(file);
 try {
   const image=new Image();
   image.src=url;
   await image.decode();
   const size=Math.min(image.naturalWidth,image.naturalHeight);
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=Math.min(size,512);
   canvas.getContext('2d').drawImage(image,(image.naturalWidth-size)/2,(image.naturalHeight-size)/2,size,size,0,0,canvas.width,canvas.height);
   return canvas.toDataURL('image/jpeg',0.85);
 } finally {
   URL.revokeObjectURL(url);
 }
}
function MusicFrameEditor({item,update,tr,onUploading}) {
 const [error,setError]=useState(false),pending=useRef(0);
 async function upload(event) {
   const input=event.currentTarget;
   const file=input.files?.[0];
   if(!file)return;
   input.value='';
   const request=++pending.current;
   setError(false);
   onUploading(true);
   try {
     const cover=await readMusicCover(file);
     if(pending.current===request)update({photos:{0:cover}});
   } catch {
     if(pending.current===request)setError(true);
   } finally {
     if(pending.current===request)onUploading(false);
   }
 }
 function changeLayout(musicLayout) {
   const h=musicLayout==='portrait'?50:24;
   const position=item.position;
   update({musicLayout,...(position&&{position:{...position,w:Math.min(100-position.x,musicLayout==='portrait'?36:65),h:Math.min(100-position.y,h)}})});
 }
 return <div className="music-frame-editor">
   <div className="music-layouts" role="group" aria-label={tr('Music frame','กรอบเพลง')}>
     {['horizontal','portrait'].map(layout=><button key={layout} type="button"
       aria-pressed={(item.musicLayout??'horizontal')===layout} onClick={()=>changeLayout(layout)}>
       {layout==='horizontal'?tr('Horizontal','แนวนอน'):tr('Portrait','แนวตั้ง')}
     </button>)}
   </div>
   <label>{tr('Upload square cover','อัปโหลดปกเพลงสี่เหลี่ยม')}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp" onChange={upload}/></label>
   {item.photos?.[0]&&<button type="button" onClick={()=>{pending.current++;onUploading(false);update({photos:{}})}}>{tr('Remove cover','นำปกออก')}</button>}
   {error&&<p role="alert">{tr('Choose a supported image under 20 MB.','เลือกรูปที่รองรับ ขนาดไม่เกิน 20 MB')}</p>}
 </div>;
}
function MediaEditor({item,update,tr,onUploading}){
 const info=mediaInfo(item.value,item.kind);
 return <div className="media-editor" style={{display:'grid',gap:8}}>
 <label>{item.kind==='music'?tr('Song title','ชื่อเพลง'):tr('Display title','ข้อความที่แสดง')}<input value={item.title??''} onChange={e=>update({title:e.target.value})}/></label>
 {item.kind==='music'&&<label>{tr('Artist','ศิลปิน')}<input value={item.artist??''} onChange={e=>update({artist:e.target.value})}/></label>}
 <label>{tr('URL','ลิงก์')}<input type="url" placeholder="https://" value={item.value??''} onChange={e=>update({value:e.target.value})}/></label>
 {item.kind==='music'&&<>
   <small>Spotify · Apple Music · YouTube / YouTube Music</small>
   <MusicFrameEditor item={item} update={update} tr={tr} onUploading={onUploading}/>
   <div className="music-editor-preview"><MusicCard item={item} tr={tr} sample/></div>
 </>}
 {item.value&&!info&&<small role="alert">{tr('Enter a valid supported link.','กรุณากรอกลิงก์ที่ถูกต้องและรองรับ')}</small>}
 {info&&item.kind!=='music'&&<div style={item.kind==='music'?{border:'1px solid #D5C1AD',padding:12}:undefined}><a href={info.url} target="_blank" rel="noopener noreferrer">{item.title||info.provider||info.url}</a>{item.kind==='video'&&info.provider&&<small> · {info.provider}</small>}</div>}
 </div>
}

function DrawingEditor({item,update,tr}){
 const canvas=useRef(null),gesture=useRef(null);
 const [ink,setInk]=useState('#54372A'),[width,setWidth]=useState(4),[eraser,setEraser]=useState(false);
 const strokes=item.strokes??[],redo=item.redo??[];
 function paint(ctx,stroke){const p=stroke.points;if(!p.length)return;ctx.save();ctx.globalCompositeOperation=stroke.eraser?'destination-out':'source-over';ctx.strokeStyle=stroke.ink;ctx.fillStyle=stroke.ink;ctx.lineWidth=stroke.width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);for(const q of p.slice(1))ctx.lineTo(q.x,q.y);if(p.length===1){ctx.arc(p[0].x,p[0].y,stroke.width/2,0,Math.PI*2);ctx.fill()}else ctx.stroke();ctx.restore()}
 function redraw(extra){const ctx=canvas.current?.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,800,500);for(const stroke of strokes)paint(ctx,stroke);if(extra)paint(ctx,extra)}
 useEffect(()=>{redraw()},[item.strokes]);
 function point(e){const r=canvas.current.getBoundingClientRect();return {x:(e.clientX-r.left)*800/r.width,y:(e.clientY-r.top)*500/r.height}}
 function down(e){if(gesture.current||e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);gesture.current={pointer:e.pointerId,ink,width,eraser,points:[point(e)]};redraw(gesture.current)}
 function move(e){if(gesture.current?.pointer!==e.pointerId)return;gesture.current.points.push(point(e));redraw(gesture.current)}
 function finish(e){if(gesture.current?.pointer!==e.pointerId)return;const stroke=gesture.current;gesture.current=null;update({strokes:[...strokes,stroke],redo:[]})}
 return <div className="drawing-editor"><div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}><input type="color" aria-label={tr('Pen color','สีปากกา')} value={ink} onChange={e=>{setInk(e.target.value);setEraser(false)}}/><label>{tr('Stroke width','ขนาดเส้น')} {width}<input type="range" min="1" max="32" value={width} onChange={e=>setWidth(+e.target.value)}/></label><button aria-pressed={eraser} onClick={()=>setEraser(!eraser)}>{tr('Eraser','ยางลบ')}</button><button disabled={!strokes.length} onClick={()=>update({strokes:strokes.slice(0,-1),redo:[...redo,strokes.at(-1)]})}>{tr('Undo','ย้อนกลับ')}</button><button disabled={!redo.length} onClick={()=>update({strokes:[...strokes,redo.at(-1)],redo:redo.slice(0,-1)})}>{tr('Redo','ทำซ้ำ')}</button><button disabled={!strokes.length} onClick={()=>{if(window.confirm(tr('Clear this drawing?','ล้างภาพวาดนี้หรือไม่?')))update({strokes:[],redo:[]})}}>{tr('Clear','ล้างภาพ')}</button></div><canvas ref={canvas} width={800} height={500} aria-label={tr('Drawing canvas','พื้นที่วาดภาพ')} style={{display:'block',width:'100%',height:'auto',background:'#FAF7EF',border:'1px solid #D5C1AD',touchAction:'none'}} onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={e=>{if(gesture.current?.pointer===e.pointerId){gesture.current=null;redraw()}}} onLostPointerCapture={e=>{if(gesture.current?.pointer===e.pointerId){gesture.current=null;redraw()}}}/></div>
}

const toolPaths={"text":"M4 5h16M12 5v15M8 20h8","photo":"M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M16 8h.1","drawing":"M4 20l4-1L20 7l-4-4L4 15z M13 6l4 4","link":"M10 8l3-3a5 5 0 017 7l-3 3 M14 16l-3 3a5 5 0 01-7-7l3-3 M8 16l8-8","music":"M9 18V5l11-2v13 M9 18a3 2 0 11-6 0 3 2 0 016 0 M20 16a3 2 0 11-6 0 3 2 0 016 0","video":"M3 4h18v16H3z M10 8l6 4-6 4z","sticker":"M12 3a9 9 0 100 18l9-9a9 9 0 00-9-9z M12 21v-9h9","motif":"M3 8l4-5h10l4 5-9 13z M3 8h18 M7 3l5 18 5-18","lettering":"M3 19L9 5l6 14 M5 14h8 M16 12h5v7h-5z","layers":"M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5","undo":"M9 5L3 11l6 6 M3 11h11a6 6 0 016 6","redo":"M15 5l6 6-6 6 M21 11H10a6 6 0 00-6 6","copy":"M8 8h12v12H8z M16 8V4H4v12h4","up":"M5 12l7-7 7 7 M12 5v15","down":"M5 12l7 7 7-7 M12 19V4","delete":"M4 6h16 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7","close":"M5 5l14 14 M19 5L5 19"};
function ToolIcon({name}){return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={toolPaths[name]}/></svg>}
function BoxPreview({items,tr,number,onClose,ratio,paperSettings}){
 const ref=useRef(null);
 useEffect(()=>{const d=ref.current;d.showModal();return()=>d.close()},[]);
 return <dialog className="scrapbook-preview-dialog" ref={ref} onCancel={onClose} onClick={e=>{if(e.target===ref.current)onClose()}} style={{background:'#FAF7EF',color:'#54372A',border:'none',padding:24,width:'min(90vw,480px)',maxHeight:'85vh',overflow:'auto'}}><button onClick={onClose} aria-label={tr('Close preview','ปิดตัวอย่าง')} style={{float:'right'}}><ToolIcon name="close"/></button><h2>{tr('Box','กล่อง')} {number}</h2><FreeformCanvas items={items} tr={tr} ratio={ratio} paperSettings={paperSettings} readonly/></dialog>
}
function DrawingPreview({strokes}){
 const ref=useRef(null);
 useEffect(()=>{const ctx=ref.current.getContext('2d');ctx.clearRect(0,0,800,500);for(const s of strokes){if(!s.points.length)continue;ctx.globalCompositeOperation=s.eraser?'destination-out':'source-over';ctx.strokeStyle=ctx.fillStyle=s.ink;ctx.lineWidth=s.width;ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();const p=s.points[0];if(s.points.length===1){ctx.arc(p.x,p.y,s.width/2,0,Math.PI*2);ctx.fill()}else{ctx.moveTo(p.x,p.y);for(const q of s.points.slice(1))ctx.lineTo(q.x,q.y);ctx.stroke()}}ctx.globalCompositeOperation='source-over'},[strokes]);
 return <canvas ref={ref} width={800} height={500} style={{width:'100%',height:'auto'}}/>
}

export function FreeformCanvas({items,save,tr,ratio='3:4',paperSettings,readonly=false,selected:externalSelected,onSelect}){
 const paper=useRef(null),gesture=useRef(null);
 const [localSelected,setLocal]=useState(null),[draft,D]=useState(null); const selected=onSelect?externalSelected:localSelected; const select=onSelect??setLocal;
 const bounds=(item,i)=>item.position??{x:8+(i%3)*8,y:6+(i%5)*15,w:65,h:20,angle:0};
 const patch=(id,p)=>save(a=>{const item=a.find(v=>v.id===id);if(!item||item.locked)return a;const old=bounds(item,a.indexOf(item));const group=item.group? a.filter(v=>v.group===item.group):[item];if(group.some(v=>v.locked))return a;const dx=p.x-old.x,dy=p.y-old.y;const moving=p.w===old.w&&p.h===old.h&&p.angle===old.angle;const positions=group.map(v=>bounds(v,a.indexOf(v)));const tx=Math.max(-Math.min(...positions.map(v=>v.x)),Math.min(100-Math.max(...positions.map(v=>v.x+v.w)),dx));const ty=Math.max(-Math.min(...positions.map(v=>v.y)),Math.min(100-Math.max(...positions.map(v=>v.y+v.h)),dy));return a.map((v,i)=>v.id===id?{...v,position:moving?{...old,x:old.x+tx,y:old.y+ty}:p,...(item.kind==='photo'&&(p.w!==old.w||p.h!==old.h)&&{frameStretch:true})}:moving&&item.group&&v.group===item.group?{...v,position:{...bounds(v,i),x:bounds(v,i).x+tx,y:bounds(v,i).y+ty}}:v)});
 const handles = [
   ['nw','Resize top left','ปรับมุมซ้ายบน'], ['n','Resize top','ปรับขอบบน'], ['ne','Resize top right','ปรับมุมขวาบน'],
   ['w','Resize left','ปรับขอบซ้าย'], ['e','Resize right','ปรับขอบขวา'],
   ['sw','Resize bottom left','ปรับมุมซ้ายล่าง'], ['s','Resize bottom','ปรับขอบล่าง'], ['se','Resize element','ปรับขนาดองค์ประกอบ'],
   ['rotate','Rotate element','หมุนองค์ประกอบ']
 ];
 const point = e => ({x:e.clientX,y:e.clientY});
 function cancel(e) {
   if (gesture.current?.pointer!==e.pointerId) return;
   gesture.current=null;
   D(null);
 }
 function start(e,item,i,handle='move') {
   if(readonly||e.button!==0||gesture.current)return;
   e.preventDefault();
   e.stopPropagation();
   select(item.id);
   if(item.locked||item.group&&items.some(v=>v.group===item.group&&v.locked))return;
   gesture.current={id:item.id,pointer:e.pointerId,start:point(e),rect:paper.current.getBoundingClientRect(),pos:bounds(item,i),handle};
   e.currentTarget.setPointerCapture(e.pointerId);
 }
 function move(e) {
   const g=gesture.current;
   if(g?.pointer!==e.pointerId)return;
   g.next=transformObject(g.pos,g.handle,g.start,point(e),g.rect);
   D({id:g.id,pos:g.next});
 }
 function end(e) {
   const g=gesture.current;
   if(g?.pointer!==e.pointerId)return;
   if(g.next&&Object.keys(g.pos).some(key=>g.pos[key]!==g.next[key]))patch(g.id,g.next);
   cancel(e);
 }
 function keyboard(e,item,i,handle='move') {
   const steps={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
   if(readonly||item.locked||!Object.hasOwn(steps,e.key))return;
   e.preventDefault();
   e.stopPropagation();
   const [x,y]=steps[e.key],step=e.shiftKey?10:1;
   const pos=bounds(item,i);
   const rect=paper.current.getBoundingClientRect();
   const rad=pos.angle*Math.PI/180;
   const cx=rect.left+(pos.x+pos.w/2)*rect.width/100,cy=rect.top+(pos.y+pos.h/2)*rect.height/100;
   const delta=(x+y)*step*Math.PI/180;
   const next=handle==='rotate'
     ? transformObject(pos,handle,{x:cx+1,y:cy},{x:cx+Math.cos(delta),y:cy+Math.sin(delta)},rect)
     : transformObject(pos,handle,{x:0,y:0},handle==='move'?{x:x*step,y:y*step}
         :{x:step*(x*Math.cos(rad)-y*Math.sin(rad)),y:step*(x*Math.sin(rad)+y*Math.cos(rad))},rect);
   if(Object.keys(pos).some(key=>pos[key]!==next[key]))patch(item.id,next);
 }
 function rotationSide(position) {
   const rect=paper.current?.getBoundingClientRect();
   if(!rect?.width)return 'top';
   const {x,y,w,h,angle}=position;
   const rad=angle*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad);
   const cx=(x+w/2)*rect.width/100,cy=(y+h/2)*rect.height/100;
   const halfWidth=w*rect.width/200,halfHeight=h*rect.height/200;
   const candidates=[['top',0,-halfHeight-20],['bottom',0,halfHeight+20],['right',halfWidth+20,0],['left',-halfWidth-20,0]];
   return candidates.find(([,dx,dy])=>{
     const px=cx+dx*cos-dy*sin,py=cy+dx*sin+dy*cos;
     return px>=16&&px<=rect.width-16&&py>=16&&py<=rect.height-16;
   })?.[0]??'inside';
 }
 return <div className={readonly?undefined:'editable-paper'} style={readonly?undefined:{'--paper-aspect':ratio.split(':').map(Number).reduce((w,h)=>w/h)}}><div ref={paper} onClick={()=>select(null)} style={{position:'relative',aspectRatio:ratio.replace(':','/'),...paperStyle(paperSettings),overflow:'hidden',containerType:'inline-size',border:readonly?'none':'1px solid #D5C1AD'}}>{items.map((item,i)=>{const b=draft?.id===item.id?draft.pos:bounds(item,i);const info=mediaInfo(item.value,item.kind);return <div key={item.id} data-object-kind={item.kind} tabIndex={readonly?undefined:0} onFocus={()=>select(item.id)} onClick={e=>e.stopPropagation()} onPointerDown={e=>start(e,item,i)} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel} onKeyDown={e=>keyboard(e,item,i)} style={{position:'absolute',left:b.x+'%',top:b.y+'%',width:b.w+'%',height:b.h+'%',transform:'rotate('+b.angle+'deg)',outline:!readonly&&selected===item.id?'1px dashed #987456':'none',touchAction:readonly?'auto':'none',cursor:readonly?'auto':'move',overflow:readonly?'hidden':'visible',color:item.color??'#54372A',fontSize:((item.size??16)/4)+'cqw',fontWeight:item.bold?'bold':'normal',fontStyle:item.italic?'italic':'normal',textDecoration:item.underline?'underline':'none',textAlign:item.align??'left',whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}><div data-object-content style={{width:"100%",height:"100%",opacity:item.kind==="sticker"?item.sticker.opacity:(item.opacity??1)}}>{item.kind==="lettering"?<LetteringPreview settings={item.lettering} tr={tr}/>:item.kind==="motif"?<MotifPreview settings={item.motif} tr={tr}/>:item.kind==="sticker"?<StickerPreview settings={item.sticker} tr={tr} style={{opacity:1}}/>:item.kind==="music"?<MusicCard item={item} readonly={readonly} tr={tr}/>:<DecorativeFrame item={item}>{item.kind==='photo'&&item.value?<img src={item.value} alt={item.title||''} draggable={false} style={{width:(item.width??100)+'%',height:'100%',objectFit:item.frameStretch?'fill':'contain',rotate:(item.rotation??0)+'deg'}}/>:item.kind==='drawing'?<DrawingPreview strokes={item.strokes??[]}/>:info?(readonly?<a href={info.url} target="_blank" rel="noopener noreferrer">{item.title||info.provider||info.url}</a>:item.title||info.provider||info.url):item.value||(!readonly?tr('Empty '+item.kind,'องค์ประกอบว่าง'):'')}</DecorativeFrame>}</div>{!readonly&&!item.locked&&selected===item.id&&handles.map(([handle,en,th])=><button key={handle} type="button" className={'object-handle object-handle-'+handle+(handle==='rotate'?' rotate-'+rotationSide(b):'')}
   aria-label={tr(en,th)} onClick={e=>e.stopPropagation()} onPointerDown={e=>start(e,item,i,handle)}
   onKeyDown={e=>keyboard(e,item,i,handle)}>{handle==='rotate'?'↻':null}</button>)}</div>})}</div></div>
}

export default function CalendarBuilder({lang,t,name,to,from,count,ratio,setRatio,onBack,onNext,mode='style',initialCalendar,owner,updateIdentity,initialDraft,onDraft,draftStatus,giftTemplate}){
 const [showPreview,SP]=useState(false);
 const [recipientPreview,setRecipientPreview]=useState(null);
 const recipientDialog=useRef(null);
 useEffect(()=>{if(recipientPreview)recipientDialog.current.showModal()},[recipientPreview]);

 const [giftAmbient,setGiftAmbient]=useState(initialCalendar?.design?.giftAmbient??'none');
 const [releaseAt,setReleaseAt]=useState(initialCalendar?.design?.releaseAt??null);
 const [scheduling,setScheduling]=useState(false);
 const [outerMessage,setOuterMessage]=useState(initialCalendar?.design?.message??'');
 const [layoutChoice,setLayoutChoice]=useState(initialDraft?.layoutChoice??(owner?'saved':'primary'));
 const [customStickers,setCustomStickers]=useState(initialDraft?.customStickers??[]);
 const [circleCrop,setCircleCrop]=useState(false);
 const [stickerError,setStickerError]=useState(false);
 const [stickerBusy,setStickerBusy]=useState(false);
 const [uploadingCover,setUploadingCover]=useState(null);
 const [selectedContent,SC]=useState(null); const [draftItem,DI]=useState(null); const [tool,ST]=useState(null);
 const [contentBox,CB]=useState(initialDraft?.activeBox??1),[journal,J]=useState(()=>({present:initialCalendar?.boxes??{},past:{},future:{}})),[marked,M]=useState([]);
 const contents=Object.fromEntries(Object.entries(journal.present).map(([k,b])=>[k,normalizeBox(b).items]));
 const CS=fn=>J(j=>record(j,old=>{const arrays=Object.fromEntries(Object.entries(old).map(([k,b])=>[k,normalizeBox(b).items]));const next=fn(arrays);return Object.fromEntries(Object.entries(next).map(([k,items])=>[k,items===arrays[k]?old[k]:{...normalizeBox(old[k]),items}]))}));
 function history(k,redo=false){J(j=>travel(j,k,redo))}
 const publishing=mode==='publish',editing=mode==='boxes',activeBox=Math.min(contentBox,count);
 const items=contents[activeBox]??[];
 const paperSettings=normalizeBox(journal.present[activeBox]).paper;
 const setPaper=patch=>J(j=>record(j,old=>({...old,[activeBox]:patchPaper(old[activeBox],patch)})));
 useEffect(()=>{M([]);SC(null);DI(null);ST(null)},[activeBox]);
 const save=fn=>CS(old=>({...old,[activeBox]:fn(old[activeBox]??[])})); const editItems=draftItem?[draftItem]:items; const editSave=fn=>draftItem?DI(d=>d?.id===draftItem.id?fn([d])[0]??null:d):save(fn); const currentItem=items.find(v=>v.id===selectedContent);
 const l=labels[lang],layout=layoutChoice==='alternate'?alternateLayout(count,ratio):getLayout(count,ratio);
 const initialDesign=initialCalendar?.design;
 const [type,setType]=useState(initialDesign?.type??'gift'),[style,S]=useState(()=>initialDesign?.style??giftTemplateStyle(giftTemplate,defaults())),[picture,I]=useState(initialDesign?.picture??null),[error,E]=useState(''),[zoom,Z]=useState(initialDesign?.picture?.zoom??1),[x,X]=useState(initialDesign?.picture?.x??50),[y,Y]=useState(initialDesign?.picture?.y??50);
 const uploadRef=useRef(null);
 const [selected,Q]=useState(null),[overrides,O]=useState(initialDesign?.overrides??{}),[offset,F]=useState(initialDesign?.offset??0);
 const [recent,R]=useState([]),[paletteIndex,PI]=useState(0);
 const remember=v=>R(old=>[v.toUpperCase(),...old.filter(c=>c.toUpperCase()!==v.toUpperCase())].slice(0,12));
 const tr=(en,th)=>lang==='th'?th:en;
 const base=(i)=>{const color=style.colors[(i+offset)%style.colors.length];return {color,p:style.patterns[(i+offset)%style.patterns.length],pattern:style.pattern??contrastInk(color),number:style.number??contrastInk(color),border:style.border}};
 const box=(id,i)=>({...base(i),...overrides[id]});
 const edit=(k,v)=>{if(k!=='p')remember(v);O(old=>({...old,[selected]:{...current,...old[selected],[k]:v}}))};
 const current=selected===null?null:box(selected,layout.cells.findIndex(c=>c.id===selected));

 const change=(k,v)=>{if(typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))remember(v);S(s=>({...s,[k]:v}))};
 const picker=(value,set,label)=><div className="polish-picker"><input aria-label={label} type="color" value={value} onChange={e=>set(e.target.value)}/><input aria-label={label+' HEX'} key={value} defaultValue={value} maxLength={7} onBlur={e=>{if(/^#[0-9a-f]{6}$/i.test(e.target.value))set(e.target.value);else e.target.value=value}} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}}/></div>;
 const library=(active,choose)=><div className="pattern-library">{[[0,8,tr('Classic','คลาสสิก')],[8,12,tr('Lovely','น่ารัก')],[12,18,tr('Christmas','คริสต์มาส')]].map(([a,b,n])=><div key={a}><small>{n}</small><div className="pattern-grid">{patterns.slice(a,b).map(p=><button type="button" key={p} aria-pressed={active.includes(p)} onClick={()=>choose(p)} title={(lang==='th'?thNames:enNames)[patterns.indexOf(p)]}><span className={'pattern-sample gift-pattern pattern-'+p} style={{'--box-color':'#987456','--pattern-color':'#FAF7EF'}}><GiftPattern p={p}/>{p==='ribbon'&&<svg className="ribbon-bow" viewBox="0 0 100 75"><path d="M50 30C5 -8 0 55 50 30C95 -8 100 55 50 30M50 30L28 70M50 30L72 70" fill="none" stroke="currentColor" strokeWidth="4"/></svg>}</span><small>{(lang==='th'?thNames:enNames)[patterns.indexOf(p)]}</small></button>)}</div></div>)}</div>;
 const recentColors=set=><div className="recent-colors">{recent.length>0&&<small>{tr('Recent colors','สีที่ใช้ล่าสุด')}</small>}{recent.map(c=><button key={c} title={c} aria-label={c} style={{background:c}} onClick={()=>set(c)}/>)}</div>;
 function upload(e){const f=e.target.files?.[0];e.target.value='';if(!f)return;if(!f.type.startsWith('image/')||f.size>20*1024*1024){E(l.error);return}const reader=new FileReader();reader.onload=()=>{const url=reader.result,img=new Image();img.onload=()=>{I({url,name:f.name,w:img.naturalWidth,h:img.naturalHeight});Z(1);X(50);Y(50);E('')};img.onerror=()=>E(l.error);img.src=url};reader.onerror=()=>E(l.error);reader.readAsDataURL(f)}
 const color=(key,label)=><label className="builder-color" key={key}>{label}{picker(style[key]??(key==='pattern'?'#E0C8AF':'#FAF7EF'),v=>change(key,v),label)}</label>;
 const range=(label,value,set,min,max,step,unit='')=><label><span>{label} <small>{value}{unit}</small></span><input type="range" min={min} max={max} step={step} value={value} onChange={e=>set(+e.target.value)}/></label>;
 const originalLayout=layoutChoice==='saved' && initialCalendar?.ratio===ratio && initialCalendar.layout.cells.length===count && initialDesign.type===type
  ? initialCalendar.layout : null;
 const displayCells=originalLayout?.cells??(type==='picture'?pictureCells(layout.cells):layout.cells);
 function revealMobilePreview(){
  if(matchMedia('(max-width:899px), (orientation:portrait) and (max-width:1100px)').matches) {
   requestAnimationFrame(()=>document.querySelector('.builder-preview')?.scrollIntoView({block:'start'}));
  }
 }
 function snapshot(){
  return {version:1,name,to,from,lang,ratio,layout:{minCanvasWidth:originalLayout?.minCanvasWidth??layout.minCanvasWidth,cells:displayCells},
   design:{type,style,overrides,offset,giftAmbient,opening:'envelope',releaseAt,message:outerMessage.trim(),doors:Object.fromEntries(displayCells.map((cell,i)=>[cell.id,box(cell.id,i)])),
    picture:type==='picture'&&picture?{...picture,zoom,x,y}:null},
   boxes:Object.fromEntries(Object.entries(journal.present).filter(([id])=>Number(id)<=count).map(([id,b])=>[id,normalizeBox(b)]))};
 }
 useEffect(()=>{
   if(onDraft)onDraft(snapshot(),{mode,layoutChoice,activeBox,customStickers});
 },[name,to,from,lang,count,ratio,mode,type,style,picture,zoom,x,y,overrides,offset,journal.present,outerMessage,layoutChoice,activeBox,customStickers,giftAmbient,releaseAt]);

 function addCustomSticker(sticker) {
   const [pw,ph]=paperSettings.ratio.split(':').map(Number);
   const w=Math.min(32,42*sticker.aspect/(pw/ph));
   const id=crypto.randomUUID();
   save(values=>[...values,{id,kind:'photo',customSticker:true,value:sticker.value,title:'',
     position:{x:12,y:12,w,h:w*(pw/ph)/sticker.aspect,angle:0}}]);
   SC(id);ST(null);revealMobilePreview();
 }
 async function uploadSticker(event) {
   const file=event.currentTarget.files?.[0];
   event.currentTarget.value='';
   if(!file||stickerBusy)return;
   setStickerBusy(true);setStickerError(false);
   try {
     const sticker=await makeSticker(file,circleCrop);
     setCustomStickers(list=>[...list,sticker]);
   } catch {setStickerError(true);}
   finally {setStickerBusy(false);}
 }
 const [rw,rh]=ratio.split(':').map(Number);const ar=rw/rh;
 const iw=picture?Math.max(1,picture.w/picture.h/ar)*zoom:1,ih=picture?Math.max(1,ar/(picture.w/picture.h))*zoom:1;
 return <section className="builder">
 {recipientPreview&&<dialog ref={recipientDialog} className="recipient-draft-preview" onClose={()=>setRecipientPreview(null)}>
   <button type="button" className="close" aria-label={tr('Close recipient preview','ปิดตัวอย่างผู้รับ')} onClick={()=>recipientDialog.current.close()}>×</button>
   <RecipientCalendar publication={{id:'draft',calendar:recipientPreview}} preview/>
 </dialog>}{showPreview&&<BoxPreview items={items} tr={tr} number={activeBox} ratio={paperSettings.ratio} paperSettings={paperSettings} onClose={()=>SP(false)}/>}<nav className="builder-step-nav" aria-label={tr('Page navigation','การนำทาง')}>
 <button type="button" onClick={onBack}><span aria-hidden="true">← </span>{t.back}</button>
 {!publishing&&<button type="button" onClick={onNext} aria-label={editing?tr('Next: Publishing','ถัดไป: เผยแพร่'):tr('Next: Boxes','ถัดไป: กล่อง')}>
 {tr('Next','ถัดไป')} <span aria-hidden="true">→</span></button>}
 </nav>{publishing&&<><h1>{name}</h1><p>{t.recipient}: {to} · {t.sender}: {from}</p></>}
 <div hidden={publishing}><div className={'builder-grid scrapbook-grid '+(editing?'editing-grid':'style-grid')}>
 <div className="builder-controls">
 {onDraft&&<small className="draft-status">{draftStatus===false?tr('Could not save a local draft','บันทึกฉบับร่างในเครื่องไม่ได้'):draftStatus?tr('Draft saved at','บันทึกฉบับร่างเมื่อ')+' '+new Date(draftStatus).toLocaleTimeString(lang==='th'?'th-TH':'en',{hour:'2-digit',minute:'2-digit'}):null}</small>}
 <details key={mode} className="compact-identity">
   <summary>{tr('Calendar details','รายละเอียดปฏิทิน')}</summary>
   {!owner&&<p><strong>{name}</strong><br/>{t.recipient}: {to} · {t.sender}: {from}</p>}
   {owner&&<>
     {[[t.calendarName,'name',name],[t.recipient,'to',to],[t.sender,'from',from]].map(([label,key,value])=>
       <label key={key}>{label}<input value={value} maxLength={100} onChange={e=>updateIdentity(key,e.target.value)}/></label>)}
     {editing&&<button type="button" onClick={onBack}>{tr('Edit calendar design','แก้รูปแบบปฏิทิน')}</button>}
   </>}
 </details>
 {editing?<div className="content-editor">
 {!items.length&&!draftItem&&<details className="card-template-menu"><summary>{tr('Card layouts','แบบจัดหน้าการ์ด')}</summary>
   {[['memory','Photo and note','รูปกับโน้ต'],['letter','Full-page letter','จดหมายเต็มหน้า'],['song','Song and note','เพลงกับโน้ต']].map(([kind,en,th])=>
     <button key={kind} type="button" onClick={()=>{const next=templateItems(kind);save(values=>[...values,...next]);SC(next[0].id);ST(null)}}>{tr(en,th)}</button>)}
 </details>}
 <div className="editor-tools">{[["text","Text","ข้อความ"],["photo","Photo","รูปภาพ"],["drawing","Drawing","วาดภาพ"],["link","Link","ลิงก์"],["music","Music","เพลง"],["video","Video","วิดีโอ"],["sticker","Stickers","สติกเกอร์"],["motif","Motifs","ลวดลาย"],["lettering","Lettering","ตัวอักษร"],["layers","Layers","เลเยอร์"]].map(([kind,en,th])=><button key={kind} aria-pressed={(tool??draftItem?.kind??currentItem?.kind)===kind} onClick={()=>{const id=crypto.randomUUID();ST(kind);SC(null);if(["sticker","motif","lettering","layers"].includes(kind)){DI(null);return}DI({id,kind,value:"",title:"",position:{x:8,y:8,w:65,h:kind==='photo'||kind==='drawing'?40:kind==='music'?24:20,angle:0}})}}><ToolIcon name={kind}/><small>{tr(en,th)}</small></button>)}</div>{tool==='sticker'&&<section className="active-library"><details><summary>{tr('My photo stickers','สติกเกอร์จากรูปของฉัน')}</summary>
 <label><input type="checkbox" checked={circleCrop} onChange={event=>setCircleCrop(event.target.checked)}/>{tr('Crop to a circle','ครอปเป็นวงกลม')}</label>
 <label>{tr('Upload sticker image','อัปโหลดรูปสติกเกอร์')}<input type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={uploadSticker} disabled={stickerBusy}/></label>
 {stickerError&&<p role="alert">{tr('Choose a supported image under 20 MB.','เลือกรูปที่รองรับ ขนาดไม่เกิน 20 MB')}</p>}
 <div className="custom-sticker-list">{customStickers.map((sticker,index)=><button type="button" key={index} aria-label={tr('Add my sticker','เพิ่มสติกเกอร์ของฉัน')+' '+(index+1)} onClick={()=>addCustomSticker(sticker)}><img src={sticker.value} alt=""/></button>)}</div>
 </details><StickerLibrary tr={tr} onAdd={settings=>{const item=createSticker(crypto.randomUUID(),settings,paperSettings.ratio);if(item){save(a=>[...a,item]);SC(item.id);ST(null);revealMobilePreview()}}}/></section>}{tool==='motif'&&<section className="active-library"><MotifLibrary tr={tr} onAdd={settings=>{const id=crypto.randomUUID();save(a=>[...a,{id,kind:"motif",title:settings.name,value:"",motif:settings,position:{x:8,y:8,w:45,h:45,angle:0}}]);SC(id);ST(null);revealMobilePreview()}}/></section>}{tool==='lettering'&&<section className="active-library"><LetteringLibrary tr={tr} onAdd={settings=>{const id=crypto.randomUUID();save(a=>[...a,{id,kind:"lettering",title:settings.text,value:"",lettering:settings,position:{x:8,y:8,w:65,h:25,angle:0}}]);SC(id);ST(null)}}/></section>}{tool==='layers'&&<section className="layer-panel"><button disabled={!journal.past[activeBox]?.length} onClick={()=>history(activeBox)}>{tr('Undo','ย้อนกลับ')}</button><button disabled={!journal.future[activeBox]?.length} onClick={()=>history(activeBox,true)}>{tr('Redo','ทำซ้ำ')}</button><button disabled={items.filter(v=>marked.includes(v.id)&&!v.locked).length<2} onClick={()=>{const group=crypto.randomUUID();save(a=>a.map(v=>marked.includes(v.id)&&!v.locked?{...v,group}:v));M([])}}>{tr('Group','จัดกลุ่ม')}</button><button disabled={!items.some(v=>v.id===selectedContent&&v.group&&!v.locked)} onClick={()=>save(a=>{const group=a.find(v=>v.id===selectedContent)?.group;return a.map(v=>group&&v.group===group?{...v,group:null}:v)})}>{tr('Ungroup','แยกกลุ่ม')}</button>{[...items].reverse().map(v=><div key={v.id} className="layer-row" data-active={selectedContent===v.id}><input type="checkbox" aria-label={tr('Select layer','เลือกเลเยอร์')} checked={marked.includes(v.id)} onChange={e=>M(old=>e.target.checked?[...old,v.id]:old.filter(id=>id!==v.id))}/><button aria-pressed={selectedContent===v.id} onClick={()=>SC(v.id)}><span className="layer-thumb" aria-hidden="true">{v.kind==='photo'&&v.value?<img src={v.value} alt=""/>:v.kind==='drawing'?<DrawingPreview strokes={v.strokes??[]}/>:v.kind==='sticker'?<StickerPreview settings={v.sticker} tr={tr}/>:v.kind==='motif'?<MotifPreview settings={v.motif} tr={tr}/>:v.kind==='lettering'?<LetteringPreview settings={v.lettering} tr={tr}/>:v.kind==='music'&&v.photos?.[0]?<img src={v.photos[0]} alt=""/>:({music:'♫',link:'↗',video:'▷',text:v.value?.slice(0,2)||'T'}[v.kind]||'▧')}</span>{v.title||v.kind}{v.group?' · G':''}</button><button aria-label={v.locked?tr('Unlock','ปลดล็อก'):tr('Lock','ล็อก')} onClick={()=>save(a=>a.map(x=>x.id===v.id?{...x,locked:!x.locked}:x))}><svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="2" y="8" width="12" height="9" rx="2"/><path d={v.locked?'M4 8V5a4 4 0 018 0v3':'M4 8V5a4 4 0 018 0'}/></svg></button><button disabled={v.locked||items.at(-1)?.id===v.id} onClick={()=>save(a=>{const i=a.findIndex(x=>x.id===v.id),b=[...a];[b[i],b[i+1]]=[b[i+1],b[i]];return b})}>↑</button><button disabled={v.locked||items[0]?.id===v.id} onClick={()=>save(a=>{const i=a.findIndex(x=>x.id===v.id),b=[...a];[b[i],b[i-1]]=[b[i-1],b[i]];return b})}>↓</button></div>)}</section>}{items.length===0&&<p className="small">{tr("Leave this box empty or add a little something.","ปล่อยกล่องนี้ว่างไว้ หรือเพิ่มสิ่งเล็ก ๆ ลงไป")}</p>}{editItems.map((item,i)=>(draftItem?.id===item.id||selectedContent===item.id)&&!item.locked?<div key={item.id} style={{borderTop:"1px solid #D5C1AD",padding:"12px 0"}}><strong>{tr(({text:"Text",photo:"Photo",drawing:"Drawing",link:"Link",music:"Music",video:"Video",sticker:"Sticker",motif:"Motif",lettering:"Lettering"})[item.kind],({text:"ข้อความ",photo:"รูปภาพ",drawing:"วาดภาพ",link:"ลิงก์",music:"เพลง",video:"วิดีโอ",sticker:"สติกเกอร์",motif:"ลวดลาย",lettering:"ตัวอักษรเพชรและมุก"})[item.kind])}</strong>{!draftItem&&<details className="inspector-section object-opacity"><summary>{tr('Opacity','ความโปร่งใส')}</summary>{range(tr("Opacity","ความโปร่งใส"),Math.round((item.kind==="sticker"?item.sticker.opacity:(item.opacity??1))*100),v=>save(a=>item.kind==="sticker"?editSticker(a,item.id,{opacity:v/100}):a.map(x=>x.id===item.id&&!x.locked?{...x,opacity:v/100}:x)),0,100,1 ,"%")}</details>}{!item.customSticker&&item.kind!=="music"&&item.kind!=="sticker"&&item.kind!=="motif"&&item.kind!=="lettering"&&<details className="inspector-section" open={item.kind==="photo"}><summary>{tr("Frame & decoration","กรอบและการตกแต่ง")}</summary><FrameInspector item={item} paperRatio={paperSettings.ratio} tr={tr} update={patch=>editSave(a=>a.map(v=>v.id===item.id?{...v,...patch}:v))}/></details>}{item.kind==="lettering"?<LetteringControls settings={item.lettering} tr={tr} patch={p=>editSave(a=>a.map(v=>v.id===item.id&&!v.locked?{...v,lettering:{...v.lettering,...p},title:p.text??v.title}:v))}/>:item.kind==="motif"?<MotifControls settings={item.motif} tr={tr} patch={p=>editSave(a=>a.map(v=>v.id===item.id&&!v.locked?{...v,motif:{...v.motif,...p}}:v))}/>:item.kind==="sticker"?null:["link","music","video"].includes(item.kind)?<MediaEditor key={item.id} item={item} tr={tr} onUploading={pending=>setUploadingCover(id=>pending?item.id:id===item.id?null:id)} update={patch=>editSave(a=>a.map(x=>x.id===item.id?{...x,...patch}:x))}/>:item.kind==="drawing"?<DrawingEditor item={item} tr={tr} update={patch=>editSave(a=>a.map(x=>x.id===item.id?{...x,...patch}:x))}/>:item.kind==="photo"?item.customSticker?null:<>{item.frame?.schemaVersion!==2&&<input type="file" accept="image/*" aria-label={tr("Choose photo","เลือกรูป")} onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith("image/")||file.size>20*1024*1024){E(l.error);return}const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{editSave(a=>a.map(v=>v.id===item.id?{...v,value:reader.result}:v));E("")};img.onerror=()=>E(l.error);img.src=reader.result};reader.onerror=()=>E(l.error);reader.readAsDataURL(file)}}/>}{error&&<p role="alert">{error}</p>}{item.frame?.schemaVersion!==2&&<details className="inspector-section"><summary>{tr("Photo inside frame","ภาพภายในกรอบ")}</summary>{range(tr("Photo scale","ขนาดภาพภายในกรอบ"),item.width??100,v=>editSave(a=>a.map(x=>x.id===item.id?{...x,width:v}:x)),25,100,5,"%")}<button onClick={()=>editSave(a=>a.map(x=>x.id===item.id?{...x,rotation:((x.rotation??0)+90)%360}:x))}>{tr("Rotate photo","หมุนเฉพาะภาพ")}</button></details>}<input placeholder={tr("Caption","คำบรรยาย")} value={item.title} onChange={e=>editSave(a=>a.map(x=>x.id===item.id?{...x,title:e.target.value}:x))}/></>:<>{item.kind==="text"&&<div className="content-format">{["bold","italic","underline"].map((k,i)=><button key={k} aria-pressed={!!item[k]} aria-label={tr(["Bold","Italic","Underline"][i],["ตัวหนา","ตัวเอียง","ขีดเส้นใต้"][i])} onClick={()=>editSave(a=>a.map(x=>x.id===item.id?{...x,[k]:!x[k]}:x))}>{["B","I","U"][i]}</button>)}<select aria-label={tr("Alignment","จัดแนว")} value={item.align??"left"} onChange={e=>editSave(a=>a.map(x=>x.id===item.id?{...x,align:e.target.value}:x))}>{["left","center","right"].map((v,i)=><option key={v} value={v}>{tr(["Left","Center","Right"][i],["ซ้าย","กลาง","ขวา"][i])}</option>)}</select>{picker(item.color??"#54372A",v=>editSave(a=>a.map(x=>x.id===item.id?{...x,color:v}:x)),tr("Text color","สีข้อความ"))}{range(tr("Text size","ขนาดข้อความ"),item.size??16,v=>editSave(a=>a.map(x=>x.id===item.id?{...x,size:v}:x)),12,36,1," px")}</div>}<textarea style={item.kind==="text"?{fontWeight:item.bold?"bold":"normal",fontStyle:item.italic?"italic":"normal",textDecoration:item.underline?"underline":"none",textAlign:item.align??"left",color:item.color??"#54372A",fontSize:item.size??16}:undefined} aria-label={item.kind==="text"?tr("Message","ข้อความ"):tr("URL","ลิงก์")} value={item.value} onChange={e=>editSave(a=>a.map(v=>v.id===item.id?{...v,value:e.target.value}:v))}/></>}{draftItem?<div className="editor-tools add-actions"><button className="add-action" disabled={uploadingCover===draftItem.id} onClick={()=>{save(a=>[...a,draftItem]);SC(draftItem.id);DI(null);ST(null);revealMobilePreview()}}><span aria-hidden="true">＋</span>{tr("Add to box","เพิ่มลงกล่อง")}</button><button onClick={()=>DI(null)}>{tr("Cancel","ยกเลิก")}</button></div>:null}</div>:null)}</div>:<><label>{tr('Message below the boxes','ข้อความใต้กล่อง')}<textarea maxLength={500} value={outerMessage} onChange={e=>setOuterMessage(e.target.value)}/></label>
 <label>{tr('Box arrangement','รูปแบบการจัดกล่อง')}<select value={layoutChoice} onChange={e=>{setLayoutChoice(e.target.value);Q(null)}}>
 {owner&&<option value="saved">{tr('Published arrangement','ผังที่เผยแพร่แล้ว')}</option>}
 <option value="primary">{tr('Main arrangement','ผังหลัก')}</option><option value="alternate">{tr('Alternate arrangement','ผังสำรอง')}</option>
 </select></label>
 <label>{t.layout}<select value={ratio} onChange={e=>setRatio(e.target.value)}>{['1:1','4:3','3:4','16:9'].map(r=><option key={r}>{r}</option>)}</select></label><fieldset><legend>{l.type}</legend><div className="builder-types">{['picture','gift'].map(k=><button key={k} type="button" aria-pressed={type===k} onClick={()=>{setType(k);Q(null)}}><strong>{l[k]}</strong><small>{l[k+'Help']}</small></button>)}</div></fieldset>{type==='gift'&&current?<div className="individual-style"><h2>{tr('Box','กล่อง')} {selected}</h2><button onClick={()=>Q(null)}>{tr('Done','เสร็จ')}</button><div>{tr('Pattern','ลวดลาย')}{library([current.p],p=>edit('p',p))}</div>{[['color',tr('Box color','สีกล่อง')],['pattern',l.pattern],['number',l.number],['border',l.border]].map(([k,n])=><label key={k}>{n}<div>{picker(current[k],v=>edit(k,v),n)}{recentColors(v=>edit(k,v))}</div></label>)}<button onClick={()=>O(old=>{const next={...old};delete next[selected];return next})}>{tr('Reset this box','คืนค่ากล่องนี้')}</button></div>:<>{type==='picture'?<><div className="builder-upload"><input ref={uploadRef} className="builder-file" type="file" accept="image/*" aria-label={l.upload} onChange={upload}/><button type="button" className="primary" onClick={()=>uploadRef.current.click()}>{l.upload}</button><p className="small" aria-live="polite">{picture?.name??(lang==='th'?'ยังไม่ได้เลือกรูปภาพ':'No picture selected')}</p></div>{error&&<p role="alert">{error}</p>}{picture&&<><button onClick={()=>I(null)}>{l.remove}</button>{range(l.zoom,zoom,Z,1,3,.05)}{range(l.horizontal,x,X,0,100,1)}{range(l.vertical,y,Y,0,100,1)}</>}</>:<><fieldset><legend>{l.patterns}</legend>{library(style.patterns,p=>{if(style.patterns.includes(p)&&style.patterns.length===1)return;change('patterns',style.patterns.includes(p)?style.patterns.filter(v=>v!==p):[...style.patterns,p])})}</fieldset><fieldset><legend>{l.colors}</legend><div className="palette-grid">{style.colors.map((c,i)=><button key={i} aria-label={l.colors+' '+(i+1)} aria-pressed={paletteIndex===i} style={{background:c}} onClick={()=>PI(i)}/>)}<button aria-label={l.add} onClick={()=>{PI(style.colors.length);change('colors',[...style.colors,'#D5C1AD'])}}>+</button></div>{picker(style.colors[Math.min(paletteIndex,style.colors.length-1)],v=>{remember(v);change('colors',style.colors.map((c,i)=>i===Math.min(paletteIndex,style.colors.length-1)?v:c))},l.colors)}{recentColors(v=>change('colors',style.colors.map((c,i)=>i===Math.min(paletteIndex,style.colors.length-1)?v:c)))}<button disabled={style.colors.length===1} onClick={()=>{change('colors',style.colors.filter((_,i)=>i!==Math.min(paletteIndex,style.colors.length-1)));PI(0)}}>{l.removeColor}</button></fieldset></>}<div className="builder-color-grid">{color('background',l.background)}{type==='gift'&&color('pattern',l.pattern)}{color('number',l.number)}{color('border',l.border)}</div><button onClick={()=>{S(defaults());PI(0);O({});F(0);Z(1);X(50);Y(50)}}>{l.reset}</button>{type==='gift'&&<>{range(tr('Box spacing','ระยะห่างกล่อง'),style.gap,v=>change('gap',v),0,10,1,' px')}{range(tr('Border width','ความหนาขอบ'),style.weight,v=>change('weight',v),0,3,.5,' px')}<button onClick={()=>F(v=>v+1)}>{tr('Shuffle','สลับรูปแบบ')}</button></>}</>}</>}</div><div className={"builder-preview "+(!editing?"empty-style-preview":"")}>{editing&&<><div className="preview-toolbar"><div className="box-navigation"><button disabled={activeBox<=1} onClick={()=>CB(activeBox-1)} aria-label={tr("Previous","ก่อนหน้า")}>←</button><strong>{tr("Box","กล่อง")} {activeBox} / {count}</strong><button disabled={activeBox>=count} onClick={()=>CB(activeBox+1)} aria-label={tr("Next","ถัดไป")}>→</button><button onClick={()=>SP(true)}>{tr("Preview box","ดูตัวอย่างกล่อง")}</button></div><div className="editor-tools canvas-actions"><button disabled={!journal.past[activeBox]?.length} onClick={()=>history(activeBox)}><ToolIcon name="undo"/><span className="sr-only">{tr('Undo','ย้อนกลับ')}</span></button><button disabled={!journal.future[activeBox]?.length} onClick={()=>history(activeBox,true)}><ToolIcon name="redo"/><span className="sr-only">{tr('Redo','ทำซ้ำ')}</span></button><><button disabled={!currentItem||currentItem.locked} onClick={()=>{const id=crypto.randomUUID();save(a=>[...a,{...currentItem,id,group:null}]);SC(id)}}><ToolIcon name="copy"/><span className="sr-only">{tr('Duplicate','ทำซ้ำ')}</span></button>{[-1,1].map(d=><button key={d} disabled={!currentItem||currentItem.locked||items.indexOf(currentItem)+d<0||items.indexOf(currentItem)+d>=items.length} onClick={()=>save(a=>{const i=a.findIndex(v=>v.id===currentItem.id),b=[...a];[b[i],b[i+d]]=[b[i+d],b[i]];return b})}><ToolIcon name={d===1?"up":"down"}/><span className="sr-only">{d===1?tr('Forward','ขึ้นหน้า'):tr('Backward','ลงหลัง')}</span></button>)}<button disabled={!currentItem||currentItem.locked} onClick={()=>{save(a=>a.filter(v=>v.id!==currentItem.id));SC(null)}}><ToolIcon name="delete"/><span className="sr-only">{tr('Delete','ลบ')}</span></button></></div></div><details><summary>{tr('Paper','กระดาษ')}</summary><label>{tr("Paper ratio","สัดส่วนกระดาษ")}<select value={paperSettings.ratio} onChange={e=>setPaper({ratio:e.target.value})}>{["1:1","3:4","4:3","9:16","16:9"].map(r=><option key={r}>{r}</option>)}</select></label><label>{tr('Paper color','สีกระดาษ')}{picker(paperSettings.color,v=>setPaper({color:v}),tr('Paper color','สีกระดาษ'))}</label><button type="button" onClick={()=>setPaper({color:'#FAF7EF'})}>{tr('Reset paper','คืนค่ากระดาษ')}</button></details><FreeformCanvas paperSettings={paperSettings} key={activeBox} items={items} save={save} selected={selectedContent} onSelect={id=>{DI(null);ST(null);SC(id)}} tr={tr} ratio={paperSettings.ratio}/></>}</div><div className={editing?"calendar-overview":"style-overview"} style={{'--calendar-aspect':ar,'--preview-min':(originalLayout?.minCanvasWidth??layout.minCanvasWidth)+'px'}}><details open={!editing}><summary>{editing?tr("Calendar overview","ภาพรวมปฏิทิน"):l.preview}</summary>{type==='picture'&&!picture&&<p>{l.empty}</p>}<div className="calendar-scroll"><div className={'calendar builder-calendar '+(type==='picture'?'picture-calendar':'')} style={{aspectRatio:ratio.replace(':','/'),'--calendar-min-width':(originalLayout?.minCanvasWidth??layout.minCanvasWidth)+'px',backgroundColor:style.background}}>{type==='picture'&&picture&&<img className="builder-picture" alt="" src={picture.url} style={{width:iw*100+'%',height:ih*100+'%',left:(1-iw)*x+'%',top:(1-ih)*y+'%'}}/>}{displayCells.map((c,i)=>{const b=box(c.id,i),p=b.p;return <div key={c.id} role={editing||type==='gift'?'button':undefined} tabIndex={editing||type==='gift'?0:undefined} aria-pressed={editing?activeBox===c.id:type==='gift'?selected===c.id:undefined} aria-label={editing||type==='gift'?tr('Box','กล่อง')+' '+c.id:undefined} onClick={()=>{if(editing)CB(c.id);else if(type==='gift')Q(c.id)}} onKeyDown={e=>{if((editing||type==='gift')&&['Enter',' '].includes(e.key)){e.preventDefault();if(editing)CB(c.id);else Q(c.id)}}} data-box-size={boxType(c,count,ar).size} data-box-shape={boxType(c,count,ar).shape} className={'builder-cell '+(type==='gift'?'gift-pattern pattern-'+p+((editing?activeBox===c.id:selected===c.id)?' selected-gift':''):'picture-cell')+(editing&&activeBox===c.id?' selected-gift':'')} style={{left:type==='gift'?`calc(${c.x*100}% + ${style.gap/2}px)`:c.x*100+'%',top:type==='gift'?`calc(${c.y*100}% + ${style.gap/2}px)`:c.y*100+'%',width:type==='gift'?`calc(${c.w*100}% - ${style.gap}px)`:c.w*100+'%',height:type==='gift'?`calc(${c.h*100}% - ${style.gap}px)`:c.h*100+'%','--box-color':b.color,'--pattern-color':b.pattern,'--number-color':type==='picture'?(style.number??'#FAF7EF'):b.number,borderColor:type==='gift'?b.border:style.border,borderWidth:type==='gift'?style.weight:1}}>{type==='gift'&&<GiftPattern p={p}/>}<span className="box-number">{c.id}</span>{type==='gift'&&p==='ribbon'&&<svg className="ribbon-bow" viewBox="0 0 100 75"><path d="M50 30C5 -8 0 55 50 30C95 -8 100 55 50 30M50 30L28 70M50 30L72 70" fill="none" stroke="currentColor" strokeWidth="4"/></svg>}</div>})}</div></div></details></div></div></div>
 <div hidden={!publishing} className="publishing-step">
  <h2>{tr('Publish your MittenBox','เผยแพร่ MittenBox ของคุณ')}</h2>
  <p>{tr('Boxes with content','กล่องที่มีเนื้อหา')} {displayCells.filter(cell=>contents[cell.id]?.length).length} / {count}</p>
  <button type="button" onClick={()=>setRecipientPreview(snapshot())}>{tr('Preview as recipient','ดูแบบผู้รับ')}</button>
  <details className="cozy-open-settings"><summary>{tr('Gift opening options','ตัวเลือกการเปิดของขวัญ')}</summary>

    <label>{tr('Recipient atmosphere','บรรยากาศสำหรับผู้รับ')}<select value={giftAmbient} onChange={e=>setGiftAmbient(e.target.value)}>
      {effects.map(([id,en,th])=><option key={id} value={id}>{tr(en,th)}</option>)}
    </select></label>
    {scheduling&&<label>{tr('Optional opening date and time','กำหนดวันเปิด (ไม่บังคับ)')} · {Intl.DateTimeFormat().resolvedOptions().timeZone}
      <input type="datetime-local" value={releaseAt?new Date(Date.parse(releaseAt)-new Date(releaseAt).getTimezoneOffset()*60000).toISOString().slice(0,16):''}
        onChange={e=>{const date=new Date(e.target.value);setReleaseAt(Number.isFinite(date.getTime())?date.toISOString():null)}}/>
    </label>}
  </details>
  <PublishControls onScheduling={setScheduling} lang={lang} calendar={snapshot} owner={owner} active={publishing}/>
 </div></section>
}

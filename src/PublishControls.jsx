import {cozySound} from './CozyAudio';
import React,{useEffect,useRef,useState} from 'react';
import {publicationLink,publicationRequest} from './publication-client.mjs';

const text = (lang,en,th) => lang === 'th' ? th : en;
export function publicationError(lang,error) {
  const tr = (en,th) => text(lang,en,th);
  switch (error?.message) {
    case 'link_unavailable': return tr('This link is invalid or has expired.', 'ลิงก์นี้ใช้ไม่ได้หรือหมดอายุแล้ว');
    case 'revision_conflict': return tr('This calendar was updated elsewhere. Reload the edit link before saving again.', 'ปฏิทินถูกแก้ไขจากที่อื่นแล้ว เปิดลิงก์แก้ไขใหม่ก่อนบันทึก');
    case 'calendar_too_large': return tr('This calendar is too large to publish. Try using smaller photos.', 'ปฏิทินใหญ่เกินกว่าจะเผยแพร่ ลองใช้รูปขนาดเล็กลง');
    case 'invalid_schedule': return tr('Choose an opening time before the link expires.','เลือกเวลาเปิดก่อนลิงก์หมดอายุ');
    case 'unsupported_image': return tr('Use PNG, JPEG, WebP, GIF, AVIF or BMP photos within the upload limit.', 'ใช้รูป PNG, JPEG, WebP, GIF, AVIF หรือ BMP ที่มีขนาดตามกำหนด');
    case 'picture_required': return tr('Choose a picture for the Picture Window first.', 'เลือกรูปสำหรับปฏิทินกล่องฉลุก่อน');
    case 'invalid_calendar': return tr('Some calendar details are invalid. Check the names and content before saving.', 'ข้อมูลบางส่วนไม่ถูกต้อง ตรวจชื่อและเนื้อหาก่อนบันทึก');
    default: return tr('Publishing is unavailable right now.', 'ระบบเผยแพร่ยังใช้งานไม่ได้ในขณะนี้');
  }
}

function supportUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol==='https:' && !url.username && !url.password ? url.href : null;
  } catch {return null;}
}

const support = supportUrl(import.meta.env.VITE_MITTENBOX_SUPPORT_URL ?? "https://ezdn.app/zubxmuu");

export function PublishControls({lang, calendar, owner, onScheduling, active}) {
  const [result,setResult] = useState(null);
  const [status,setStatus] = useState('');
  const [available,setAvailable] = useState(owner ? true : null);
  const [scheduling,setScheduling]=useState(false);
  const [copyStatus,setCopyStatus] = useState('');
  const pending = useRef(false);
  const revision = useRef(owner?.revision);
  const tr = (en,th) => text(lang,en,th);
  useEffect(() => {
    if (!active) {
      if (!pending.current) setStatus('');
      setCopyStatus('');
      return;
    }
    setScheduling(false);
    onScheduling?.(false);
    const controller = new AbortController();
    publicationRequest('/status',{signal:controller.signal}).then(data => {
      if (!controller.signal.aborted) {setAvailable(owner?true:data.enabled);setScheduling(data.scheduling===true);onScheduling?.(data.scheduling===true);}
    }).catch(() => {if (!controller.signal.aborted) setAvailable(false);});
    return () => controller.abort();
  },[owner,active]);

  async function save() {
    if (pending.current) return;
    if (calendar().design.releaseAt&&!scheduling) {
      setStatus(tr('Scheduled opening is not available here.','ระบบตั้งเวลาเปิดยังไม่พร้อม'));
      return;
    }
    pending.current = true;
    setStatus('saving');
    const editToken = owner?.token ?? result?.edit;
    try {
      const data = editToken
        ? await publicationRequest('/edit',{method:'PUT',token:editToken,body:{calendar:calendar(),revision:revision.current}})
        : await publicationRequest('',{method:'POST',body:calendar()});
      revision.current = data.revision;
      if (!editToken) {setResult(data);cozySound('published');}
      setStatus('saved');
    } catch (error) {
      setStatus(publicationError(lang,error));
    } finally {
      pending.current = false;
    }
  }

  async function shareRecipient() {
    const url=publicationLink('view',result.view);
    try {
      if(navigator.share){await navigator.share({title:tr('A gift from MittenBox','ของขวัญจาก MittenBox'),url});return;}
    } catch(error) {if(error.name==='AbortError')return;}
    try {await navigator.clipboard.writeText(url);setCopyStatus(tr('Link copied.','คัดลอกลิงก์แล้ว'));}
    catch {setCopyStatus(tr('Copy the recipient link from the field below.','คัดลอกลิงก์ผู้รับจากช่องด้านล่าง'));}
  }

  if (available === null) return <p role="status">{tr('Checking publishing…','กำลังตรวจสอบการเผยแพร่…')}</p>;
  if (!available) return <p role="status">{publicationError(lang)}</p>;
  return <section className="publication-controls" aria-label={tr('Publish calendar','เผยแพร่ปฏิทิน')}>
    <button type="button" className="primary" onClick={save} disabled={status==='saving'}>
      {owner || result ? tr('Save changes','บันทึกการแก้ไข') : tr('Publish calendar','เผยแพร่ปฏิทิน')}
    </button>
    {status && <p role="status">{status==='saving'?tr('Saving…','กำลังบันทึก…'):
      status==='saved'?tr('Calendar saved.','บันทึกปฏิทินแล้ว'):status}</p>}
    {result && <>
      <button type="button" className="primary" onClick={shareRecipient}>{tr('Share with recipient','ส่งให้ผู้รับ')}</button>
      <p>{tr('Links are valid until','ลิงก์ใช้ได้ถึง')} {new Date(result.expiresAt).toLocaleString(lang==='th'?'th-TH':'en')}</p>
      {[['view',tr('Recipient link','ลิงก์สำหรับผู้รับ')],['edit',tr('Private edit link','ลิงก์แก้ไขส่วนตัว')]].map(([role,label]) =>
        <label key={role}>{label}
          <input type="url" readOnly aria-label={label} value={publicationLink(role,result[role])} onFocus={e => e.target.select()}/>
          <button type="button" aria-label={tr('Copy','คัดลอก')+' '+label} onClick={async e => {
            const field = e.currentTarget.previousElementSibling;
            field.select();
            try {
              await navigator.clipboard.writeText(field.value);
              setCopyStatus(tr('Link copied.','คัดลอกลิงก์แล้ว'));
            } catch {
              setCopyStatus(tr('Link selected. Copy it from the field.','เลือกลิงก์แล้ว คัดลอกจากช่องได้เลย'));
            }
          }}>{tr('Copy','คัดลอก')}</button>
        </label>)}
      {copyStatus&&<p aria-live="polite">{copyStatus}</p>}
      {support&&<aside className="publication-support">
        <p>{tr('Enjoying MittenBox? Support is always optional.','ชอบ MittenBox? สนับสนุนเราได้ตามสมัครใจ ♡')}</p>
        <a href={support} target="_blank" rel="noopener noreferrer">{tr('Support MittenBox','สนับสนุน MittenBox')} ↗</a>
      </aside>}
    </>}
  </section>;
}

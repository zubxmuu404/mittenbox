import React,{useEffect,useRef,useState} from 'react';
import {publicationLink,publicationRequest} from './publication-client.mjs';

const text = (lang,en,th) => lang === 'th' ? th : en;
export function publicationError(lang,error) {
  const tr = (en,th) => text(lang,en,th);
  switch (error?.message) {
    case 'link_unavailable': return tr('This link is invalid or has expired.', 'ลิงก์นี้ใช้ไม่ได้หรือหมดอายุแล้ว');
    case 'revision_conflict': return tr('This calendar was updated elsewhere. Reload the edit link before saving again.', 'ปฏิทินถูกแก้ไขจากที่อื่นแล้ว เปิดลิงก์แก้ไขใหม่ก่อนบันทึก');
    case 'calendar_too_large': return tr('This calendar is too large to publish. Try using smaller photos.', 'ปฏิทินใหญ่เกินกว่าจะเผยแพร่ ลองใช้รูปขนาดเล็กลง');
    case 'unsupported_image': return tr('Use PNG, JPEG, WebP, GIF, AVIF or BMP photos within the upload limit.', 'ใช้รูป PNG, JPEG, WebP, GIF, AVIF หรือ BMP ที่มีขนาดตามกำหนด');
    case 'picture_required': return tr('Choose a picture for the Picture Window first.', 'เลือกรูปสำหรับปฏิทินกล่องฉลุก่อน');
    case 'invalid_calendar': return tr('Some calendar details are invalid. Check the names and content before saving.', 'ข้อมูลบางส่วนไม่ถูกต้อง ตรวจชื่อและเนื้อหาก่อนบันทึก');
    default: return tr('Publishing is unavailable right now.', 'ระบบเผยแพร่ยังใช้งานไม่ได้ในขณะนี้');
  }
}

export function PublishControls({lang, calendar, owner}) {
  const [result,setResult] = useState(null);
  const [status,setStatus] = useState('');
  const [available,setAvailable] = useState(Boolean(owner));
  const pending = useRef(false);
  const revision = useRef(owner?.revision);
  const tr = (en,th) => text(lang,en,th);
  useEffect(() => {
    if (owner) return;
    const controller = new AbortController();
    publicationRequest('/status',{signal:controller.signal}).then(data => {
      if (!controller.signal.aborted) setAvailable(data.enabled);
    }).catch(() => {});
    return () => controller.abort();
  },[owner]);

  async function save() {
    if (pending.current) return;
    pending.current = true;
    setStatus('saving');
    const editToken = owner?.token ?? result?.edit;
    try {
      const data = editToken
        ? await publicationRequest('/edit',{method:'PUT',token:editToken,body:{calendar:calendar(),revision:revision.current}})
        : await publicationRequest('',{method:'POST',body:calendar()});
      revision.current = data.revision;
      if (!editToken) setResult(data);
      setStatus('saved');
    } catch (error) {
      setStatus(publicationError(lang,error));
    } finally {
      pending.current = false;
    }
  }

  if (!available) return null;
  return <section className="publication-controls" aria-label={tr('Publish calendar','เผยแพร่ปฏิทิน')}>
    <button type="button" className="primary" onClick={save} disabled={status==='saving'}>
      {owner || result ? tr('Save changes','บันทึกการแก้ไข') : tr('Publish calendar','เผยแพร่ปฏิทิน')}
    </button>
    {status && <p role="status">{status==='saving'?tr('Saving…','กำลังบันทึก…'):
      status==='saved'?tr('Calendar saved.','บันทึกปฏิทินแล้ว'):status}</p>}
    {result && <>
      <p>{tr('Links are valid until','ลิงก์ใช้ได้ถึง')} {new Date(result.expiresAt).toLocaleString(lang==='th'?'th-TH':'en')}</p>
      {[['view',tr('Recipient link','ลิงก์สำหรับผู้รับ')],['edit',tr('Private edit link','ลิงก์แก้ไขส่วนตัว')]].map(([role,label]) =>
        <label key={role}>{label}
          <input type="url" readOnly value={publicationLink(role,result[role])} onFocus={e => e.target.select()}/>
          <button type="button" onClick={e => {
            const field = e.currentTarget.previousElementSibling;
            field.select();
            navigator.clipboard?.writeText(field.value).catch(() => {});
          }}>{tr('Copy','คัดลอก')}</button>
        </label>)}
    </>}
  </section>;
}

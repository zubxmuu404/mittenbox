export const themes = [
  ['everyday','Everyday Cozy','อบอุ่นทุกวัน','sparkles'],
  ['christmas','Christmas Wonderland','คริสต์มาส','snow'],
  ['valentine','Sweet Valentine','วาเลนไทน์','hearts'],
  ['spring','Blooming Spring','ดอกไม้ผลิบาน','petals'],
  ['midnight','Dreamy Midnight','คืนดาวเต็มฟ้า','sparkles'],
  ['birthday','Birthday Party','วันเกิด','confetti']
];
export const effects = [['none','None','ไม่มี'],['snow','Snowfall','หิมะ'],['petals','Falling petals','กลีบดอกไม้'],['hearts','Floating hearts','หัวใจ'],['sparkles','Soft sparkles','ประกายดาว']];
export const openings = [['envelope','Open envelope','เปิดซอง'],['ribbon','Untie ribbon','แกะริบบิ้น'],['box','Open gift box','เปิดกล่องของขวัญ'],['fade','Soft fade','ค่อย ๆ ปรากฏ'],['none','No animation','ไม่มีแอนิเมชัน']];
export function validRelease(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}

export function seasonalTheme(day=new Date()) {
  const parts=new Intl.DateTimeFormat('en',{timeZone:'Asia/Bangkok',month:'numeric',day:'numeric'}).formatToParts(day);
  const month=Number(parts.find(part=>part.type==='month').value);
  const date=Number(parts.find(part=>part.type==='day').value);
  if(month===12&&date>=15)return 'christmas';
  if(month===2&&date>=7&&date<=14)return 'valentine';
  return 'everyday';
}

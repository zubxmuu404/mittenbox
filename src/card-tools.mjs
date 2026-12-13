const text = (x,y,w,h)=>({kind:'text',position:{x,y,w,h,angle:0}});
const photo = (x,y,w,h)=>({kind:'photo',position:{x,y,w,h,angle:0}});
const music = (x,y,w,h)=>({kind:'music',position:{x,y,w,h,angle:0}});
export const cardTemplates = {
  memory:[photo(13,8,74,49),text(13,64,74,24)],
  letter:[text(11,10,78,80)],
  song:[music(13,19,74,30),text(13,57,74,26)]
};
export function templateItems(template) {
  return cardTemplates[template].map(item=>({...item,id:crypto.randomUUID(),title:'',value:''}));
}

export async function makeSticker(file,circle) {
  if(!['image/png','image/jpeg','image/webp','image/avif'].includes(file.type)||file.size>20*1024*1024)throw new Error('Unsupported image');
  const url=URL.createObjectURL(file);
  try {
    const img=new Image();
    img.src=url;
    await img.decode();
    const size=circle?Math.min(img.width,img.height):Math.max(img.width,img.height);
    const w=circle?size:img.width,h=circle?size:img.height;
    const scale=Math.min(1,640/size);
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(w*scale));
    canvas.height=Math.max(1,Math.round(h*scale));
    const ctx=canvas.getContext('2d');
    if(circle){
      ctx.beginPath();
      ctx.arc(canvas.width/2,canvas.height/2,canvas.width/2,0,Math.PI*2);
      ctx.clip();
    }
    ctx.drawImage(img,(img.width-w)/2,(img.height-h)/2,w,h,0,0,canvas.width,canvas.height);
    return {value:canvas.toDataURL('image/png'),aspect:canvas.width/canvas.height};
  } finally {
    URL.revokeObjectURL(url);
  }
}

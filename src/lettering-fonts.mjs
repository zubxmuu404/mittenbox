const faces=Object.freeze({'Elegant Script':['MittenBox Script','script','normal','400'],'Romantic Serif':['MittenBox DejaVu Serif','romantic','italic','400'],'Classic Serif':['MittenBox DejaVu Serif','classic','normal','700'],'Playful Rounded':['MittenBox Lato','rounded','normal','700']});
export const fonts=Object.freeze(Object.fromEntries(Object.entries(faces).map(([k,[family,,slant,weight]])=>[k,slant+' '+weight+' 190px "'+family+'"'])));
const cache=new WeakMap();
export async function ensureLetteringFont(style,text,doc=globalThis.document,Face=globalThis.FontFace){
 if(!Object.hasOwn(faces,style))throw RangeError('Unknown lettering font');
 let entries=cache.get(doc);if(!entries){entries=new Map();cache.set(doc,entries)}
 if(!entries.has(style)){
  const [family,file,slant,weight]=faces[style];
  const url=new URL((import.meta.env?.BASE_URL??'/')+'assets/fonts/'+file+'.woff2',doc.baseURI);
  const pending=Promise.resolve().then(async()=>{const face=await new Face(family,'url("'+url.href+'") format("woff2")',{style:slant,weight}).load();doc.fonts.add(face);return face});
  entries.set(style,pending);pending.catch(()=>{if(entries.get(style)===pending)entries.delete(style)});
 }
 const face=await entries.get(style);
 const loaded=await doc.fonts.load(fonts[style],text);
 if(!loaded.includes(face)||!doc.fonts.check(fonts[style],text))throw Error('Required lettering font unavailable: '+style);
 return fonts[style];
}

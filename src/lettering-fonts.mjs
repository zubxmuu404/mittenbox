// Exact faces used by Python V2. Never silently substitute a different family.
export const fonts=Object.freeze({'Elegant Script':'190px "La Belle Aurore"','Romantic Serif':'italic 190px "MittenBox DejaVu Serif"','Classic Serif':'bold 190px "MittenBox DejaVu Serif"','Playful Rounded':'bold 190px "MittenBox Lato"'});
const localFaces={'Romantic Serif':['MittenBox DejaVu Serif','DejaVu Serif Italic','italic','400'],'Classic Serif':['MittenBox DejaVu Serif','DejaVu Serif Bold','normal','700'],'Playful Rounded':['MittenBox Lato','Lato Bold','normal','700']};
export async function ensureLetteringFont(style,text,doc=globalThis.document,Face=globalThis.FontFace){
 if(!Object.hasOwn(fonts,style))throw RangeError('Unknown lettering font');
 const spec=fonts[style];
 if(localFaces[style]){
 const [family,local,slant,weight]=localFaces[style];
 const face=await new Face(family,'local("'+local+'")',{style:slant,weight}).load();
 doc.fonts.add(face);
 }
 const loaded=await doc.fonts.load(spec,text);
 if(!loaded.length||!doc.fonts.check(spec,text))throw Error('Required lettering font unavailable: '+style);
 return spec;
}

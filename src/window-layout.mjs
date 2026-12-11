export function pictureCells(cells){
 return cells.map((c,i)=>{const sx=.70+(i%3)*.06,sy=.70+((i+1)%3)*.06;return {...c,x:.045+.91*(c.x+c.w*(1-sx)/2),y:.045+.91*(c.y+c.h*(1-sy)/2),w:.91*c.w*sx,h:.91*c.h*sy}});
}
export function contrastInk(hex){
 const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 const l=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
 return l>.32?'#54372A':'#FAF7EF';
}

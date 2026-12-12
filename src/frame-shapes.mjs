export const multiShapes={photobooth:4,heartfour:4,cherry:2,strip:4};
export const heartPath='M50 20 C20 -10 -20 25 50 95 C120 25 80 -10 50 20Z';
export function slots(type,p=6){
 p=Math.max(2,Math.min(18,p));
 const gap=2,w=(100-2*p-gap)/2,h=(100-2*p-gap)/2;
 if(type==='photobooth')return Array.from({length:4},(_,i)=>({x:p+i%2*(w+gap),y:p+Math.floor(i/2)*((100-2*p-gap-5)/2+gap),w,h:(100-2*p-gap-5)/2,shape:'rect'}));
 if(type==='heartfour')return Array.from({length:4},(_,i)=>({x:p+i%2*(w+gap),y:p+Math.floor(i/2)*(h+gap),w,h,shape:type==='heartfour'?'heart':'rect'}));
 if(type==='strip')return Array.from({length:4},(_,i)=>({x:p,y:p+i*(100-2*p+gap)/4,w:100-2*p,h:(100-2*p-3*gap)/4,shape:'rect'}));
 if(type==='cherry')return [{x:7,y:48,w:38,h:38,shape:'circle'},{x:55,y:48,w:38,h:38,shape:'circle'}];
 if(type==='heart')return [{x:p,y:p,w:100-2*p,h:100-2*p,shape:'heart'}];
 if(type==='keychain')return [{x:29,y:45,w:42,h:32,shape:'rect'}];
 return [{x:p,y:p,w:100-2*p,h:100-2*p,shape:type==='circle'||type==='oval'?'circle':'rect'}];
}
export const heartVertices=[[50,18],[40,7],[25,3],[12,9],[3,23],[2,38],[10,55],[25,72],[50,98],[75,72],[90,55],[98,38],[97,23],[88,9],[75,3],[60,7]];
export const heartClip='polygon('+heartVertices.map(([x,y])=>x+'% '+y+'%').join(',')+')';
export function insideHeart(x,y){let inside=false;for(let i=0,j=heartVertices.length-1;i<heartVertices.length;j=i++){const [a,b]=heartVertices[i],[c,d]=heartVertices[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside}return inside}
export function slotImage(item,i){return item.photos?.[i]??(i===0?item.value:undefined)}
export function setSlotImage(photos,i,value){return {...photos,[i]:value}}
export function shapeMotifs(type,openings,{density=5,size=2,arrangement='staggered'}={}){
 const r=Math.min(4,Math.max(.5,size)),step=100/Math.max(3,Math.min(12,density)),out=[];
 const outer=(x,y)=>type==='circle'||type==='oval'?((x-50)/50)**2+((y-50)/50)**2<=1:type==='cherry'?((x-26)/25)**2+((y-67)/25)**2<=1||((x-74)/25)**2+((y-67)/25)**2<=1:type==='keychain'?insideHeart(x,(y-22)/.78):x>=0&&x<=100&&y>=0&&y<=100;
 const hole=(x,y,s)=>{const a=(x-s.x)/s.w*100,b=(y-s.y)/s.h*100;if(s.shape==='heart')return insideHeart(a,b);if(s.shape==='circle')return ((a-50)/50)**2+((b-50)/50)**2<=1;return a>=0&&a<=100&&b>=0&&b<=100};
 for(let y=r+1,row=0;y<100-r;y+=step,row++)for(let x=r+1+(arrangement==='staggered'&&row%2?step/2:0);x<100-r;x+=step){const samples=[[x,y],...Array.from({length:16},(_,i)=>[x+Math.cos(i*Math.PI/8)*r*1.4,y+Math.sin(i*Math.PI/8)*r*1.4])];if(samples.every(([a,b])=>outer(a,b)&&!openings.some(s=>hole(a,b,s))))out.push({x,y,r})}
 return out;
}

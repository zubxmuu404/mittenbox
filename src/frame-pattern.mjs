export function motifPoints({padding=6,bottom=padding,density=5,size=2,arrangement='staggered'}={}){
 const p=Math.max(2,Math.min(18,padding)),b=Math.max(p,Math.min(35,bottom)),r=Math.min(Math.max(.5,size),p/2-.25),step=100/Math.max(3,Math.min(12,density)),points=[];
 const row=(x0,x1,y,offset=0)=>{const n=Math.max(1,Math.round((x1-x0)/step)+1);for(let i=0;i<n;i++){const x=n===1?(x0+x1)/2:x0+i*(x1-x0)/(n-1)+offset;if(x>=r&&x<=100-r)points.push({x,y,r})}};
 row(p,100-p,p/2);
 const n=Math.max(1,Math.round((100-b-p)/step));for(let i=0;i<n;i++){const y=p+(i+.5)*(100-b-p)/n;points.push({x:p/2,y,r},{x:100-p/2,y,r})}
 const rows=Math.max(1,Math.round(b/Math.max(p,step*.45)));for(let i=0;i<rows;i++)row(p/2,100-p/2,100-b+(i+.5)*b/rows,arrangement==='staggered'&&i%2?step/2:0);
 return points;
}
export function normalizeFrame(f={}){const legacy=['dots','stars','gingham'].includes(f.type);return {...f,type:legacy?'polaroid':f.type??'none',pattern:f.pattern??(legacy?f.type:'plain')}}

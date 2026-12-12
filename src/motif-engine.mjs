const lin=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)));
const curve=(a,b,c,d)=>lin(501,t=>a.map((v,j)=>(1-t)**3*v+3*(1-t)**2*t*b[j]+3*(1-t)*t*t*c[j]+t**3*d[j]));
const ellipse=(x,y,a,b)=>lin(1001,t=>[x+a*Math.cos(t*2*Math.PI),y+b*Math.sin(t*2*Math.PI)]);
const rounded=(x,y,X,Y,r)=>[[X-r,y+r,-.5,0],[X-r,Y-r,0,.5],[x+r,Y-r,.5,1],[x+r,y+r,1,1.5]].flatMap(([a,b,l,h])=>lin(101,t=>[a+r*Math.cos((l+(h-l)*t)*Math.PI),b+r*Math.sin((l+(h-l)*t)*Math.PI)])).concat([[X-r,y]]);
export const motifNames=Object.freeze([...Array.from({length:8},(_,i)=>'Bow '+(i+1)),'Butterfly','Cherry','Crown','Music note','Circle frame','Rounded square','Square','Capsule','Heart','Tall oval','Star','Wide rectangle','Rounded rectangle']);
export function paths(name){
 if(!motifNames.includes(name))throw new RangeError('Unknown motif');
 if(name.startsWith('Bow ')){const [w,h,tail,spread,double]=[[.38,.20,.38,.22,0],[.37,.27,.43,.16,0],[.39,.20,.43,.12,1],[.36,.28,.39,.27,1],[.32,.29,.45,.12,0],[.40,.15,.30,.27,0],[.36,.26,.43,.30,1],[.40,.18,.45,.10,1]][Number(name.slice(4))-1],y=.36,out=[];for(const s of [-1,1]){const p=(x,z)=>[.5+s*x,z];out.push(curve(p(0,y),p(w*.7,y-h*1.8),p(w*1.35,y-h),p(w,y)).concat(curve(p(w,y),p(w*.95,y+h),p(w*.35,y+h),p(0,y))));if(double)out.push(curve(p(0,y),p(w*.8,y-h*.85),p(w*.85,y+h*.65),p(0,y)));out.push(curve(p(0,y),p(.08,y+.12),p(spread*.65,y+tail*.8),p(spread,y+tail)));}return out;}
 if(name==='Butterfly')return [-1,1].flatMap(s=>{const p=(x,y)=>[.5+s*x,y];return [curve(p(0,.48),p(.49,-.13),p(.57,.51),p(0,.48)),curve(p(0,.48),p(.49,.48),p(.31,1.12),p(0,.48)),curve(p(0,.42),p(.02,.28),p(.07,.19),p(.13,.15))]});
 if(name==='Cherry')return [ellipse(.29,.70,.17,.17),ellipse(.71,.70,.17,.17),curve([.29,.53],[.38,.32],[.52,.25],[.55,.12]),curve([.71,.53],[.68,.35],[.57,.23],[.55,.12]),curve([.55,.12],[.73,.04],[.87,.17],[.55,.24])];
 if(name==='Crown')return [[[.12,.36],[.32,.55],[.5,.18],[.68,.55],[.88,.36],[.78,.78],[.22,.78],[.12,.36]],[[.24,.67],[.76,.67]]];
 if(name==='Music note')return [ellipse(.29,.75,.15,.10),ellipse(.72,.63,.15,.10),[[.44,.75],[.44,.22],[.87,.10],[.87,.63]],[[.44,.34],[.87,.22]]];
 if(name==='Rounded square')return [rounded(.15,.15,.85,.85,.14)];
 if(name==='Rounded rectangle')return [rounded(.10,.27,.90,.73,.14)];
 if(name==='Square')return [[[.15,.15],[.85,.15],[.85,.85],[.15,.85],[.15,.15]]];
 if(name==='Wide rectangle')return [[[.10,.27],[.90,.27],[.90,.73],[.10,.73],[.10,.27]]];
 if(name==='Tall oval')return [ellipse(.5,.5,.28,.42)];
 if(name==='Capsule')return [rounded(.25,.08,.75,.92,.25)];
 if(name==='Circle frame')return [ellipse(.5,.5,.42,.42)];
 if(name==='Heart')return [lin(1001,u=>{const t=u*2*Math.PI;return [.5+.026*16*Math.sin(t)**3,.46-.026*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]})];
 return [Array.from({length:11},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2?.19:.43;return [.5+r*Math.cos(a),.5+r*Math.sin(a)]})];
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function positions(name,diameter=.045,gap=.004){
 if(!Number.isFinite(diameter)||diameter<.015||diameter>.15||!Number.isFinite(gap)||gap<0||gap>.08)throw new RangeError('Invalid spacing');
 const step=diameter+gap+.002,out=[];
 for(const p of paths(name)){const d=[0];for(let i=1;i<p.length;i++)d.push(d.at(-1)+dist(p[i],p[i-1]));const total=d.at(-1),closed=dist(p[0],p.at(-1))<1e-6,n=Math.max(1,Math.floor(total/step));let j=1;for(let i=0;i<(closed?n:n+1);i++){const q=total*i/n;while(j<d.length-1&&d[j]<q)j++;const t=d[j]===d[j-1]?0:(q-d[j-1])/(d[j]-d[j-1]);const v=p[j-1].map((x,k)=>x+t*(p[j][k]-x));if(v.every(x=>x>=diameter/2&&x<=1-diameter/2)&&out.every(a=>dist(a,v)>=step-1e-10))out.push(v);}}
 return out;
}
export const motifMaterials=name=>motifNames.indexOf(name)<0?[]:motifNames.indexOf(name)<12?['acrylic','pearls']:['acrylic'];

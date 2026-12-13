export const boxTypes = ['XS','S','M','L','XL'].flatMap(size =>
  ['square','landscape','portrait'].map(shape=>({size,shape})));

export function boxType(cell,count,aspect) {
  const area = cell.w * cell.h * count;
  const size = area < .52 ? 'XS' : area < .82 ? 'S' : area <= 1.18 ? 'M' : area <= 1.48 ? 'L' : 'XL';
  const ratio = cell.w * aspect / cell.h;
  const shape = ratio < .83 ? 'portrait' : ratio > 1.2 ? 'landscape' : 'square';
  return {size,shape};
}
export function alternateLayout(count,ratio) {
  const [w,h] = ratio.split(':').map(Number);
  const aspect = w/h;
  const rowCount = Math.max(2,Math.round(Math.sqrt(count / aspect)));
  const rows = Array.from({length:rowCount},(_,i)=>Math.floor(count/rowCount)+(i<count%rowCount?1:0));
  const weights = rows.map((_,i)=>[1.27,.74,1.03,.92][i%4]);
  const totalHeight = weights.reduce((a,b)=>a+b,0);
  const cells=[];
  let y=0;
  let minCanvasWidth=0;
  rows.forEach((columns,row)=>{
    const height=weights[row]/totalHeight;
    const widths=Array.from({length:columns},(_,i)=>[1.6,.68,1.13,.88,.81][(i+row*2)%5]);
    const total=widths.reduce((a,b)=>a+b,0);
    let x=0;
    widths.forEach(weight=>{
      const width=weight/total;
      cells.push({id:cells.length+1,x,y,w:width,h:height});
      minCanvasWidth=Math.max(minCanvasWidth,Math.ceil(46/Math.min(width,height/aspect)));
      x+=width;
    });
    y+=height;
  });
  return {cells,minCanvasWidth};
}

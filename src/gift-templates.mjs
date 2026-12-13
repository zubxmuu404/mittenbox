export const giftTemplates = [
  {id:'blank',name:['Blank','เริ่มจากหน้าว่าง']},
  {id:'birthday',name:['Birthday','วันเกิด'],art:'gift',colors:['#BC8D83','#E8D0A9','#788C71'],patterns:['ribbon','polka-dot']},
  {id:'anniversary',name:['Anniversary','วันครบรอบ'],art:'envelope',colors:['#A36B62','#E7CBB5','#68463D'],patterns:['hearts','ribbon']},
  {id:'christmas',name:['Christmas','คริสต์มาส'],art:'ribbon',colors:['#526553','#8E534D','#E0CAA7'],patterns:['trees','ribbon','plaid']},
  {id:'valentine',name:['Valentine','วาเลนไทน์'],art:'envelope',colors:['#AD787C','#E8C8BD','#805251'],patterns:['hearts','ribbon']},
  {id:'friendship',name:['Friendship','มิตรภาพ'],art:'memory',colors:['#82957C','#D5C1AD','#987456'],patterns:['flowers','gingham']},
  {id:'everyday',name:['Everyday surprise','เซอร์ไพรส์ในวันธรรมดา'],art:'note',colors:['#54372A','#E0C8AF','#987456'],patterns:['ribbon','plaid','polka-dot']}
];
export function giftTemplateStyle(id,defaults) {
  const template=giftTemplates.find(item=>item.id===id);
  return template?.colors?{...defaults,colors:[...template.colors],patterns:[...template.patterns]}:defaults;
}

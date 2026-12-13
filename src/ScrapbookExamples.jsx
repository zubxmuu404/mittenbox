import React,{useState} from 'react';
import {giftTemplates} from './gift-templates.mjs';
import GiftPattern from './GiftPattern';
import {MusicCard} from './MusicCard';

const artwork = name => import.meta.env.BASE_URL + 'assets/illustrations/' + name + '.svg';

export function DemoPaper({hint,children}) {
  return <div className="demo-paper">
    <span className="demo-paper-tape" aria-hidden="true"/>
    <span className="demo-paper-star" aria-hidden="true">✧</span>
    <p className="hand hint">{hint}</p>
    {children}
  </div>;
}

export function ScrapbookExamples({lang,onTemplate}) {
  const tr = (en,th) => lang === 'th' ? th : en;
  const [selected,select]=useState('everyday');
  const gift=giftTemplates.find(item=>item.id===selected);
  return <section className="scrapbook-examples" aria-labelledby="scrapbook-examples-title">
    <h2 id="scrapbook-examples-title">{tr('What can you tuck inside?', 'ใส่อะไรไว้ในกล่องได้บ้าง')}</h2>
    <ul>
      <li>
        <div className="example-art"><div className="example-note hand" aria-hidden="true">{tr('Thinking of you', 'คิดถึงนะ')}</div></div>
        <span>{tr('A handwritten note', 'โน้ตเขียนมือ')}</span>
      </li>
      <li>
        <div className="example-art"><img className="example-photo" src={artwork('memory')} alt="" width="74" height="74" loading="lazy"/></div>
        <span>{tr('A framed photo', 'รูปใส่กรอบ')}</span>
      </li>
      <li>
        <div className="example-art"><div className="example-song" aria-hidden="true"><MusicCard item={{}} tr={tr} sample/></div></div>
        <span>{tr('A song card', 'การ์ดเพลง')}</span>
      </li>
    </ul>
    <details className="cozy-template-gallery"><summary>{tr('Gift templates and inspiration','เทมเพลตและไอเดียของขวัญ')}</summary>
      <div className="cozy-template-tabs">{giftTemplates.map(template=><button key={template.id} type="button" aria-pressed={selected===template.id} onClick={()=>select(template.id)}>
        {tr(...template.name)}
      </button>)}</div>
      {gift.colors&&<div className="cozy-template-preview" role="img" aria-label={tr('Template sample','ตัวอย่างเทมเพลต')+' '+tr(...gift.name)}>
        {gift.colors.map((color,i)=>{
          const pattern=gift.patterns[i%gift.patterns.length];
          return <span key={color} className={'gift-pattern pattern-'+pattern} style={{'--box-color':color,'--pattern-color':'#FAF7EF'}}><GiftPattern p={pattern}/></span>;
        })}
      </div>}
      <button type="button" className="primary" onClick={()=>onTemplate(selected)}>{tr('Start with this template','ใช้เทมเพลตนี้')}</button>
    </details>
    <p className="cozy-how">{tr('Create → Decorate → Preview → Send','สร้าง → ตกแต่ง → ดูตัวอย่าง → ส่ง')}</p>
  </section>;
}

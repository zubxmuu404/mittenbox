import React from 'react';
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

export function ScrapbookExamples({lang}) {
  const tr = (en,th) => lang === 'th' ? th : en;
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
  </section>;
}

import React, {useState, useEffect} from 'react';
import {presets, fonts, validText, letteringLayout} from './lettering-engine.mjs';
import {beadMaterialPatch} from './bead-material.mjs';
import {BeadColorControls, PhotographicBeads} from './PhotographicBeads';

export function LetteringPreview({settings, tr}) {
  const {text, font, diameter, gap} = settings;
  const [result, setResult] = useState(null);
  const key = JSON.stringify([text, font, diameter, gap]);
  useEffect(() => {
    if (!validText(text)) return;
    let active = true;
    const timer = setTimeout(() => {
      letteringLayout({text, font, diameter, gap}).then(layout => {
        if (active) setResult({key, layout});
      }).catch(() => {
        if (active) setResult({key, layout: null});
      });
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [key, text, font, diameter, gap]);

  if (!validText(text)) return null;
  if (result?.key !== key) return <small>{tr('Preparing lettering preview', 'กำลังเตรียมตัวอย่างตัวอักษร')}</small>;
  if (!result.layout) return <small>{tr('Preview unavailable', 'ไม่สามารถแสดงตัวอย่างได้')}</small>;
  return <PhotographicBeads layout={result.layout} diameter={diameter} settings={settings} label={text} tr={tr}/>;
}

export function LetteringControls({settings, patch, tr}) {
  return <>
    <label>{tr('Lettering text', 'ข้อความตกแต่ง')}
      <input maxLength={100} value={settings.text} onChange={e => patch({text: e.target.value})}/>
    </label>
    {!validText(settings.text) && <small role="alert">
      {tr('Enter Thai or English letters or numbers', 'กรอกตัวอักษรไทย อังกฤษ หรือตัวเลข')}
    </small>}
    <select aria-label={tr('English font', 'ฟอนต์ภาษาอังกฤษ')} value={settings.font}
      onChange={e => patch({font: e.target.value})}>
      {Object.keys(fonts).map(font => <option key={font}>{font}</option>)}
    </select>
    {/[\u0E00-\u0E7F]/.test(settings.text) && <small>{tr('Thai font is Mali', 'ฟอนต์ภาษาไทยใช้ Mali')}</small>}
    <select aria-label={tr('Material', 'วัสดุ')} value={settings.material}
      onChange={e => patch(beadMaterialPatch(settings, e.target.value))}>
      <option value="Crystal">{tr('Crystal', 'คริสตัล')}</option>
      <option value="Pearl">{tr('Pearl', 'มุก')}</option>
    </select>
    <BeadColorControls settings={settings} patch={patch} tr={tr}/>
    {[
      ['diameter', tr('Bead size', 'ขนาดเม็ด'), 4, 30],
      ['gap', tr('Spacing', 'ระยะห่าง'), 0, 20],
    ].map(([key, label, min, max]) => <label key={key}>
      {label} {settings[key]}
      <input type="range" min={min} max={max} value={settings[key]}
        onChange={e => patch({[key]: Number(e.target.value)})}/>
    </label>)}
  </>;
}

export default function LetteringLibrary({tr, onAdd}) {
  const [category, setCategory] = useState('Everyday');
  const [settings, setSettings] = useState({
    text: 'Happy', font: 'Elegant Script', material: 'Crystal', color: '#E6B2B6', diameter: 10, gap: 1,
  });
  const patch = changes => setSettings(current => ({...current, ...changes}));
  return <section>
    <h3>{tr('Lettering', 'ตัวอักษรตกแต่ง')}</h3>
    <select aria-label={tr('Preset category', 'หมวดข้อความสำเร็จรูป')} value={category}
      onChange={e => setCategory(e.target.value)}>
      {Object.keys(presets).map(name => <option key={name}>{name}</option>)}
    </select>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 4}}>
      {presets[category].map(text => <button key={text} aria-pressed={settings.text === text}
        onClick={() => patch({text})}>{text}</button>)}
    </div>
    <LetteringControls settings={settings} patch={patch} tr={tr}/>
    <div style={{height: 120}}><LetteringPreview settings={settings} tr={tr}/></div>
    <div className="add-actions"><button className="add-action" disabled={!validText(settings.text)} onClick={() => onAdd(settings)}>
      <span aria-hidden="true">＋</span>{tr('Add lettering', 'เพิ่มตัวอักษร')}
    </button></div>
  </section>;
}

import React, {useState} from 'react';
import {motifNames, motifMaterials, positions} from './motif-engine.mjs';
import {createCache} from './editor-cache.mjs';
import {beadMaterialPatch} from './bead-material.mjs';
import {BeadColorControls, PhotographicBeads} from './PhotographicBeads';

const cache = createCache(64);
const size = 720;

export function MotifPreview({settings, tr}) {
  const {name, diameter, gap, opacity = 1} = settings;
  const layout = cache.get(JSON.stringify([name, diameter, gap]), () => ({
    width: size,
    height: size,
    points: positions(name, diameter, gap).map(([x, y]) => [x * size, y * size]),
  }));
  return <PhotographicBeads layout={layout} diameter={diameter * size} settings={settings}
    tr={tr} label={name} opacity={opacity}/>;
}

export function MotifControls({settings, patch, tr}) {
  const {name, material} = settings;
  const materials = motifMaterials(name);
  return <>
    <select aria-label={tr('Material', 'วัสดุ')} value={material}
      onChange={e => patch(beadMaterialPatch(settings, e.target.value))}>
      {materials.map(value => <option key={value} value={value}>
        {value === 'acrylic' ? tr('Crystal', 'คริสตัล') : tr('Pearl', 'มุก')}
      </option>)}
    </select>
    <BeadColorControls settings={settings} patch={patch} tr={tr}/>
    {[
      ['diameter', tr('Bead size', 'ขนาดเม็ด'), .015, .15],
      ['gap', tr('Gap', 'ระยะห่าง'), 0, .08],
    ].map(([key, label, min, max]) => <label key={key} style={{display: 'block'}}>
      {label} {Math.round(settings[key] * 1000) / 10}%
      <input type="range" min={min} max={max} step=".001" value={settings[key]}
        onChange={e => patch({[key]: Number(e.target.value)})}/>
    </label>)}
  </>;
}

export default function MotifLibrary({tr, onAdd}) {
  const [settings, setSettings] = useState({
    name: 'Bow 1', material: 'acrylic', color: '#E6B2B6', diameter: .045, gap: .004, opacity: 1,
  });
  const patch = changes => setSettings(current => ({...current, ...changes}));
  function selectMotif(name) {
    const material = motifMaterials(name).includes(settings.material) ? settings.material : 'acrylic';
    patch({...beadMaterialPatch(settings, material), name});
  }
  return <section>
    <h3>{tr('Motifs', 'ลวดลาย')}</h3>
    <select aria-label={tr('Motif', 'ลวดลาย')} value={settings.name} onChange={e => selectMotif(e.target.value)}>
      {motifNames.map(name => <option key={name}>{name}</option>)}
    </select>
    <div style={{width: 180, height: 180, margin: 'auto'}}><MotifPreview settings={settings} tr={tr}/></div>
    <MotifControls settings={settings} patch={patch} tr={tr}/>
    <div className="add-actions"><button className="add-action" onClick={() => onAdd(settings)}><span aria-hidden="true">＋</span>{tr('Add motif', 'เพิ่มลวดลาย')}</button></div>
  </section>;
}

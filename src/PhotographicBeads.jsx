import React, {useEffect, useRef, useState} from 'react';
import {beadAppearance, beadMaterial, beadProfile, beadProfilePatch} from './bead-material.mjs';
import {recolorCanvas} from './browser-color-engine.mjs';
import {createCache} from './editor-cache.mjs';
import {tintModes} from './sticker-inspector.mjs';
import {createThumbnailCache} from './thumbnail-cache.mjs';

const sources = createThumbnailCache(2);
const sprites = createCache(16);

function tintSprite(source, options) {
  // Limit work on tint previews of large masters. Original Pixels uses the decoded PNG directly.
  const scale = Math.min(1, 384 / Math.max(source.naturalWidth, source.naturalHeight));
  if (scale === 1) return recolorCanvas(source, options);
  const resized = document.createElement('canvas');
  resized.width = Math.round(source.naturalWidth * scale);
  resized.height = Math.round(source.naturalHeight * scale);
  resized.getContext('2d').drawImage(source, 0, 0, resized.width, resized.height);
  return recolorCanvas(resized, options);
}

export function PhotographicBeads({layout, diameter, settings, label, tr, opacity = 1}) {
  const canvas = useRef(null);
  const [status, setStatus] = useState('loading');
  const {path, material, color, strength, mode} = beadAppearance(settings);
  const width = layout.width;
  const height = layout.height;

  useEffect(() => {
    let active = true;
    const ctx = canvas.current.getContext('2d');
    ctx.clearRect(0, 0, width, height);
    setStatus('loading');
    if (!path) {
      setStatus('error');
      return;
    }
    const url = import.meta.env.BASE_URL + path.slice(1);
    sources.load(url).then(source => {
      if (!active) return;
      const sprite = strength === 0 ? source : sprites.get(
        JSON.stringify([url, color, strength, mode]),
        () => tintSprite(source, {material, color, strength, mode}),
      );
      const scale = diameter / Math.max(sprite.width, sprite.height);
      const w = sprite.width * scale;
      const h = sprite.height * scale;
      for (const [x, y] of layout.points) {
        ctx.drawImage(sprite, x - w / 2, y - h / 2, w, h);
      }
      setStatus('ready');
    }).catch(() => {
      if (active) setStatus('error');
    });
    return () => { active = false; };
  }, [layout, width, height, diameter, path, material, color, strength, mode]);

  return <canvas ref={canvas} width={width} height={height} role="img"
    aria-label={status === 'error' ? tr('Preview unavailable', 'ไม่สามารถแสดงตัวอย่างได้') : label}
    aria-busy={status === 'loading'} data-bead-status={status} data-bead-material={material}
    style={{width: '100%', height: '100%', objectFit: 'contain', opacity}}/>;
}

export function BeadColorControls({settings, patch, tr}) {
  const {color, mode, strength} = beadProfile(settings);
  const change = changes => patch(beadProfilePatch(settings, changes));
  return <>
    <label>HEX <input type="color" value={color} onChange={e => change({color: e.target.value})}/></label>
    {beadMaterial(settings.material) === 'acrylic' && <label>{tr('Tint mode', 'โหมดสี')}
      <select value={mode} onChange={e => change({mode: e.target.value})}>
        {tintModes.map(value => <option key={value}>{value}</option>)}
      </select>
    </label>}
    <label>{tr('Tint strength', 'ความเข้มสี')} {Math.round(strength * 100)}%
      <input type="range" aria-label={tr('Tint strength', 'ความเข้มสี')} min="0" max="100"
        value={Math.round(strength * 100)} onChange={e => change({strength: Number(e.target.value) / 100})}/>
    </label>
    <button type="button" aria-pressed={strength === 0}
      onClick={() => change({strength: strength === 0 ? 1 : 0})}>{tr('Original Pixels', 'สีต้นฉบับ')}</button>
  </>;
}

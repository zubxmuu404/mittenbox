import {previewSource, tintModes} from './sticker-inspector.mjs';

const masterAssets = Object.freeze({acrylic: 'acrylic-07', pearls: 'pearls-04'});
const defaults = Object.freeze({color: '#E6B2B6', strength: 1, mode: 'Natural Tint'});
const profileKeys = Object.keys(defaults);

export function beadMaterial(material) {
  return material === 'Pearl' || material === 'pearls' ? 'pearls' : 'acrylic';
}

export function beadProfile(settings) {
  const {color, strength, mode} = settings;
  return {
    color: /^#[0-9a-f]{6}$/i.test(color) ? color : defaults.color,
    strength: Number.isFinite(strength) ? Math.max(0, Math.min(1, strength)) : defaults.strength,
    mode: tintModes.includes(mode) ? mode : defaults.mode,
  };
}

export function beadAppearance(settings) {
  const material = beadMaterial(settings.material);
  return {path: previewSource(masterAssets[material]), material, ...beadProfile(settings)};
}

export function beadMaterialPatch(settings, material) {
  const current = beadMaterial(settings.material);
  const next = beadMaterial(material);
  if (current === next) return {material};
  const materialProfiles = {...settings.materialProfiles, [current]: beadProfile(settings)};
  return {material, materialProfiles, ...beadProfile(materialProfiles[next] ?? defaults)};
}

export function beadProfilePatch(settings, changes) {
  const patch = {...changes};
  const material = beadMaterial(settings.material);
  if (profileKeys.some(key => Object.hasOwn(changes, key))) {
    patch.materialProfiles = {...settings.materialProfiles, [material]: beadProfile({...settings, ...changes})};
  }
  return patch;
}

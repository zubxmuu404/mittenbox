const faces = Object.freeze({
  'Elegant Script': ['MittenBox Script', 'script.woff2', 'normal', '400'],
  'Romantic Serif': ['MittenBox DejaVu Serif', 'romantic.woff2', 'italic', '400'],
  'Classic Serif': ['MittenBox DejaVu Serif', 'classic.woff2', 'normal', '700'],
  'Playful Rounded': ['MittenBox Lato', 'rounded.woff2', 'normal', '700'],
});

const thaiFamily = 'MittenBox Mali';
const thaiFace = [thaiFamily, 'mali-regular.ttf', 'normal', '400', 'U+0E00-0E7F'];
const thaiCharacters = /[\u0E00-\u0E7F]/;
const fontSpec = ([family,, slant, weight]) => slant + ' ' + weight + ' 190px "' + family + '"';
export const fonts = Object.freeze(Object.fromEntries(
  Object.entries(faces).map(([style, face]) => [style, fontSpec(face)]),
));

const cache = new WeakMap();

async function ensureFace(entries, key, faceSpec, text, doc, Face) {
  const [family, file, style, weight, unicodeRange] = faceSpec;
  if (!entries.has(key)) {
    const url = new URL((import.meta.env?.BASE_URL ?? '/') + 'assets/fonts/' + file, doc.baseURI);
    const pending = Promise.resolve().then(async () => {
      const descriptors = unicodeRange ? {style, weight, unicodeRange} : {style, weight};
      const format = file.endsWith(".woff2") ? "woff2" : "truetype";
      const face = await new Face(family, 'url("' + url.href + '") format("' + format + '")', descriptors).load();
      doc.fonts.add(face);
      return face;
    });
    entries.set(key, pending);
    pending.catch(() => { if (entries.get(key) === pending) entries.delete(key); });
  }
  const face = await entries.get(key);
  const spec = fontSpec(faceSpec);
  const loaded = await doc.fonts.load(spec, text);
  if (!loaded.includes(face) || !doc.fonts.check(spec, text)) {
    throw Error('Required lettering font unavailable: ' + key);
  }
}

export async function ensureLetteringFont(style, text, doc = globalThis.document, Face = globalThis.FontFace) {
  if (!Object.hasOwn(faces, style)) throw RangeError('Unknown lettering font');
  let entries = cache.get(doc);
  if (!entries) {
    entries = new Map();
    cache.set(doc, entries);
  }
  if (!thaiCharacters.test(text)) {
    await ensureFace(entries, style, faces[style], text, doc, Face);
    return fonts[style];
  }
  const thai = ensureFace(entries, thaiFamily, thaiFace, text, doc, Face);
  if (!/[^\u0E00-\u0E7F ]/.test(text)) {
    await thai;
    return fontSpec(thaiFace);
  }
  await Promise.all([thai, ensureFace(entries, style, faces[style], text, doc, Face)]);
  const [family,, slant, weight] = faces[style];
  return slant + ' ' + weight + ' 190px "' + thaiFamily + '", "' + family + '"';
}

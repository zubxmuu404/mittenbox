import {validRelease,effects,openings} from '../src/cozy-settings.mjs';
import {Buffer} from 'node:buffer';
import {createHash, randomBytes, randomUUID} from 'node:crypto';
import {mkdir, readFile, readdir, rename, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {motifMaterials} from '../src/motif-engine.mjs';
import {fonts, validText} from '../src/lettering-engine.mjs';

const lifetime = 30 * 24 * 60 * 60 * 1000;
const tokenPattern = /^[\w-]{43}$/;
const limit = 30 * 1024 * 1024;
const hash = token => createHash('sha256').update(token).digest('hex');
const token = () => randomBytes(32).toString('base64url');
const kinds = new Set(['text','photo','drawing','link','music','video','sticker','motif','lettering']);
const ratios = ['1:1','4:3','3:4','16:9','9:16'];
const patterns = ['ribbon','plaid','polka-dot','vertical','horizontal','diagonal','gingham','plain','hearts','stars','flowers','bows','trees','snowflakes','candy','gingerbread','reindeer','christmas-mix'];
const number = (n,min,max) => typeof n === 'number' && n >= min && n <= max;
const record = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const color = value => /^#[0-9a-f]{6}$/i.test(value);
class RequestError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}
function check(value, code = 'invalid_calendar') {
  if (!value) throw new RequestError(400, code);
}
function image(value) {
  check(typeof value === 'string', 'unsupported_image');
  const match = /^data:image\/(png|jpeg|webp|gif|avif|bmp|x-ms-bmp);base64,([a-z0-9+/]+={0,2})$/i.exec(value);
  check(match && Buffer.byteLength(match[2], 'base64') <= 20 * 1024 * 1024, 'unsupported_image');
}
function inspectJSON(value, depth = 0) {
  check(depth <= 14);
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    check(!['__proto__', 'prototype', 'constructor'].includes(key));
    inspectJSON(child, depth + 1);
  }
}
function validateItem(item) {
  check(record(item) && kinds.has(item.kind) && typeof item.id === 'string' && item.id.length <= 100);
  check(['title','artist','font','color'].every(key => item[key] === undefined || typeof item[key] === 'string'));
  check(item.opacity === undefined || number(item.opacity,0,1));
  if (item.kind === 'sticker') check(record(item.sticker));
  if (item.position) {
    const {x,y,w,h,angle} = item.position;
    check([x,y,w,h].every(n => number(n,0,100)) && number(angle,-360,360));
  }
  if (item.kind === 'photo') {
    if (item.value) image(item.value);
    if (item.photos) {
      check(record(item.photos) || Array.isArray(item.photos));
      Object.values(item.photos).filter(Boolean).forEach(image);
    }
  } else {
    check(item.value === undefined || typeof item.value === 'string' && item.value.length <= 40000);
  }
  if (item.kind === 'motif') {
    const m = item.motif ?? {};
    check(motifMaterials(m.name).includes(m.material) && number(m.diameter,.015,.15) && number(m.gap,0,.08));
  }
  if (item.kind === 'lettering') {
    const l = item.lettering ?? {};
    check(validText(l.text) && Object.hasOwn(fonts,l.font) && number(l.diameter,4,30) && number(l.gap,0,20));
  }
  if (item.kind === 'drawing') {
    check(item.strokes === undefined || Array.isArray(item.strokes) && item.strokes.every(stroke =>
      record(stroke) && color(stroke.ink) && number(stroke.width,1,32) && Array.isArray(stroke.points) &&
      stroke.points.every(point => record(point) && Number.isFinite(point.x) && Number.isFinite(point.y))));
  }
}
function calendar(value) {
  check(record(value));
  inspectJSON(value);
  const {version, name, to, from, lang, ratio, layout, design, boxes} = value;
  check(version === 1 && [name,to,from].every(s => typeof s === 'string' && s.trim() && s.length <= 100));
  check(['en','th'].includes(lang) && ratios.includes(ratio));
  check(record(layout) && number(layout.minCanvasWidth,0,3000) && Array.isArray(layout.cells) &&
    layout.cells.length >= 5 && layout.cells.length <= 25);
  const ids = new Set();
  for (const cell of layout.cells) {
    check(record(cell));
    const {id,x,y,w,h} = cell;
    check(Number.isInteger(id) && id >= 1 && id <= layout.cells.length && !ids.has(id) &&
      number(x,0,1) && number(y,0,1) && number(w,.005,1-x+1e-6) && number(h,.005,1-y+1e-6));
    ids.add(id);
  }
  check(record(design) && ['gift','picture'].includes(design.type) && record(design.style) &&
    record(design.overrides) && record(design.doors) && Number.isInteger(design.offset) && number(design.offset,0,1e7));
  const {style,doors,picture} = design;
  check(design.releaseAt == null || validRelease(design.releaseAt),'invalid_schedule');
  check(design.giftAmbient === undefined || effects.some(([id])=>id===design.giftAmbient));
  check(design.opening === undefined || openings.some(([id])=>id===design.opening));
  check(Array.isArray(style.colors) && style.colors.length >= 1 && style.colors.length <= 5 && style.colors.every(color));
  check(Array.isArray(style.patterns) && style.patterns.length >= 1 && style.patterns.length <= 3 &&
    style.patterns.every(pattern => patterns.includes(pattern)));
  check(color(style.background) && color(style.border) && number(style.gap,0,24) && number(style.weight,0,12));
  for (const id of ids) {
    const door = doors[id];
    check(record(door) && patterns.includes(door.p) && [door.color,door.pattern,door.number,door.border].every(color));
  }
  if (design.type === 'picture') {
    check(record(picture) && number(picture.w,1,100000) && number(picture.h,1,100000) &&
      number(picture.x,0,100) && number(picture.y,0,100) && number(picture.zoom,1,4), 'picture_required');
    image(picture.url);
  }
  check(record(boxes));
  for (const [id, box] of Object.entries(boxes)) {
    check(ids.has(Number(id)) && record(box) && Array.isArray(box.items) && box.items.length <= 300);
    box.items.forEach(validateItem);
    check(new Set(box.items.map(item => item.id)).size === box.items.length);
  }
  return {version,name,to,from,lang,ratio,layout,design,boxes};
}
async function json(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] ?? '')) throw new RequestError(415,'json_required');
  if (Number(req.headers['content-length']) > limit) throw new RequestError(413,'calendar_too_large');
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > limit) throw new RequestError(413,'calendar_too_large');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString()); }
  catch { throw new RequestError(400,'invalid_json'); }
}

export function publications(store, clock = Date.now) {
  return async (req,res) => {
    const path = new URL(req.url,'http://localhost').pathname;
    if (!/^\/api\/publications(?:\/|$)/.test(path)) return false;
    function send(status,data) {
      res.writeHead(status,{
        'Content-Type':'application/json; charset=utf-8',
        'Cache-Control':'private, no-store',
        'X-Robots-Tag':'noindex, nofollow',
        'Referrer-Policy':'no-referrer',
        'X-Content-Type-Options':'nosniff',
      });
      res.end(JSON.stringify(data));
      return true;
    }
    try {
      if (path === '/api/publications/status' && req.method === 'GET') return send(200,{enabled:Boolean(store),scheduling:Boolean(store)});
      if (!store) throw new RequestError(503,'publish_unavailable');
      const now = new Date(clock()).toISOString();
      if (path === '/api/publications' && req.method === 'POST') {
        const document = calendar(await json(req));
        const view = token(), edit = token(), id = randomUUID();
        const expires_at = new Date(Date.parse(now) + lifetime).toISOString();
        check(!document.design.releaseAt || (document.design.releaseAt > now && document.design.releaseAt < expires_at),'invalid_schedule');
        await store.create({id,view_hash:hash(view),edit_hash:hash(edit),expires_at,revision:1,document});
        return send(201,{id,view,edit,expiresAt:expires_at,revision:1});
      }
      const role = path.match(/^\/api\/publications\/(view|edit)$/)?.[1];
      if (!role || !['GET','PUT'].includes(req.method)) throw new RequestError(404,'not_found');
      if (req.method === 'PUT' && role !== 'edit') throw new RequestError(405,'read_only');
      const secret = (req.headers.authorization ?? '').match(/^Bearer ([\w-]+)$/)?.[1];
      if (!tokenPattern.test(secret ?? '')) throw new RequestError(404,'link_unavailable');
      const access = {column:role === 'edit' ? 'edit_hash' : 'view_hash', digest:hash(secret), now};
      const row = await store.find(access);
      if (!row) throw new RequestError(404,'link_unavailable');
      if (req.method === 'GET') {
        const releaseAt=row.document.design.releaseAt;
        if(role==='view'&&validRelease(releaseAt)&&releaseAt>now)return send(200,{locked:true,releaseAt,serverNow:now});
        return send(200,{id:row.id,expiresAt:row.expires_at,revision:row.revision,calendar:row.document});
      }
      const input = await json(req);
      check(record(input) && Number.isInteger(input.revision));
      const next=calendar(input.calendar);
      const releaseAt=next.design.releaseAt;
      check(!releaseAt || (Date.parse(releaseAt) < Date.parse(row.expires_at) && (releaseAt===row.document.design.releaseAt || releaseAt>now)),'invalid_schedule');
      const revision = input.revision + 1;
      const updated = await store.update({...access,now:new Date(clock()).toISOString(),revision:input.revision},
        {document:next,revision});
      if (!updated) throw new RequestError(409,'revision_conflict');
      return send(200,{revision,expiresAt:row.expires_at});
    } catch (error) {
      return send(error instanceof RequestError ? error.status : 503,
        {error:error instanceof RequestError ? error.message : 'publish_unavailable'});
    }
  };
}

// The remote service key is loaded only by the server.
export function databaseStore(url, key, request = fetch) {
  const endpoint = new URL('/rest/v1/mittenbox_publications',url);
  async function query(method, params, body) {
    const target = new URL(endpoint);
    target.search = new URLSearchParams(params);
    const response = await request(target,{
      method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',
        Prefer:method === 'PATCH' ? 'return=representation' : 'return=minimal'},
      body:body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw Error('Publication database unavailable');
    return ['GET','PATCH'].includes(method) ? response.json() : null;
  }
  const filter = ({column,digest,now}) => ({[column]:'eq.'+digest,expires_at:'gt.'+now});
  return {
    create:row => query('POST',{},row),
    async find(access) {
      return (await query('GET',{...filter(access),select:'id,expires_at,revision,document',limit:1}))[0];
    },
    async update(access, patch) {
      return Boolean((await query('PATCH',{...filter(access),revision:'eq.'+access.revision,select:'id'},patch)).length);
    },
  };
}

// Explicitly opt in for local development and browser tests.
export function localStore(directory) {
  const dir = resolve(directory);
  const ready = mkdir(dir,{recursive:true,mode:0o700});
  let writes = Promise.resolve();
  async function find({column,digest,now}) {
    await ready;
    for (const file of await readdir(dir)) {
      if (!/^[-\da-f]{36}\.json$/.test(file)) continue;
      const row = JSON.parse(await readFile(resolve(dir,file),'utf8'));
      if (row[column] === digest && row.expires_at > now) return row;
    }
  }
  async function save(row) {
    await ready;
    const filename = resolve(dir,row.id+'.json');
    await writeFile(filename+'.tmp',JSON.stringify(row),{mode:0o600});
    await rename(filename+'.tmp',filename);
  }
  return {
    find,create:save,
    update(access, patch) {
      const update = writes.then(async () => {
        const row = await find(access);
        if (!row || row.revision !== access.revision) return false;
        await save({...row,...patch});
        return true;
      });
      writes = update.catch(() => {});
      return update;
    },
  };
}

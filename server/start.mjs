import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {publications} from './publications.mjs';
import {configuredStore} from './store.mjs';

const api = publications(configuredStore(process.env));
const root = resolve('dist');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2',
  '.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
createServer(async (req,res) => {
  if (await api(req,res)) return;
  try {
    if (!['GET','HEAD'].includes(req.method)) {
      res.writeHead(405).end();
      return;
    }
    const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const filename = resolve(root,'.'+(path === '/' ? '/index.html' : path));
    if (!filename.startsWith(root+sep) || !(await stat(filename)).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200,{'Content-Type':types[extname(filename)]??'application/octet-stream',
      'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
    if (req.method === 'HEAD') res.end();
    else createReadStream(filename).on('error',() => res.destroy()).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
}).listen(Number(process.env.PORT) || 3000,'0.0.0.0');

import {publications} from '../../../server/publications.mjs';

const allowed = ['https://mittenbox-sticker-preview.onrender.com', 'https://mittenbox.onrender.com'];
const routes = /^\/(?:functions\/v1\/)?mittenbox-publishing(\/(?:status|view|edit))?\/?$/;

export function edgeHandler(store, origins = allowed) {
  const handle = publications(store);
  return async request => {
    const requestOrigin = request.headers.get('origin');
    const permitted = [origins].flat().includes(requestOrigin);
    const cors = permitted ? {
      'Access-Control-Allow-Origin': requestOrigin,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Vary': 'Origin',
    } : {'Vary': 'Origin'};
    if (requestOrigin && !permitted) {
      return new Response(null, {status:403,headers:cors});
    }
    const path = new URL(request.url).pathname.match(routes);
    if (!path) return new Response(null,{status:404,headers:cors});
    if (request.method === 'OPTIONS') return new Response(null,{status:204,headers:cors});

    const input = {
      method:request.method,
      url:'/api/publications'+(path[1]??''),
      headers:Object.fromEntries(request.headers),
      async *[Symbol.asyncIterator]() {
        if (!request.body) return;
        for await (const chunk of request.body) yield chunk;
      },
    };
    let status,headers,body;
    const output = {
      writeHead(code, values) { status=code;headers=values; },
      end(text) { body=text; },
    };
    await handle(input,output);
    return new Response(body,{status,headers:{...headers,...cors}});
  };
}

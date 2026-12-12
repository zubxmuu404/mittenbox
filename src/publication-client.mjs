const endpoint = new URL(import.meta.env.VITE_MITTENBOX_PUBLICATIONS_URL ||
  import.meta.env.BASE_URL + 'api/publications',document.baseURI);

export function publicationLink(role,token) {
  const link = new URL(import.meta.env.BASE_URL,document.baseURI);
  link.hash = new URLSearchParams({[role]:token}).toString();
  return link.href;
}

export function activePublication() {
  const params = new URLSearchParams(location.hash.slice(1));
  const role = params.has('edit') ? 'edit' : params.has('view') ? 'view' : null;
  return role ? {role,token:params.get(role)} : null;
}

export async function publicationRequest(path = '', {method = 'GET', token, body, signal} = {}) {
  const response = await fetch(endpoint.href+path,{
    method,signal,cache:'no-store',referrerPolicy:'no-referrer',
    headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},
    body:body ? JSON.stringify(body) : undefined,
  });
  if (!response.headers.get('content-type')?.startsWith('application/json')) throw Error('publish_unavailable');
  const data = await response.json();
  if (!response.ok) throw Error(data.error || 'publish_unavailable');
  return data;
}

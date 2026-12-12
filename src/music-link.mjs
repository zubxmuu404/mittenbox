export function musicLink(value) {
  let url;
  try {url = new URL(value);} catch {return null;}
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split('/').filter(Boolean);
  const external = {url:url.href};

  if (host === 'open.spotify.com') {
    if (/^intl-[a-z-]+$/i.test(parts[0])) parts.shift();
    const [type,id] = parts;
    const embed = ['track','album','playlist','episode'].includes(type) && /^[A-Za-z0-9]{22}$/.test(id)
      ? 'https://open.spotify.com/embed/'+type+'/'+id : null;
    return {...external,provider:'Spotify',embed};
  }
  if (host === 'music.apple.com') {
    const valid = parts.length >= 3 && ['album','song','playlist'].includes(parts[1]);
    return {...external,provider:'Apple Music',embed:valid?'https://embed.music.apple.com'+url.pathname+url.search:null};
  }
  if (['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtu.be'].includes(host)) {
    const id = host === 'youtu.be' ? parts[0]
      : ['shorts','live'].includes(parts[0]) ? parts[1] : url.searchParams.get('v');
    const embed = /^[A-Za-z0-9_-]{11}$/.test(id) ? 'https://www.youtube.com/embed/'+id : null;
    return {...external,provider:host === 'music.youtube.com'?'YouTube Music':'YouTube',embed};
  }
  return null;
}

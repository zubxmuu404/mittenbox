const description='Open a little gift made with MittenBox.';
function publicUrl(value) {
  if(!value)return null;
  const url=new URL(value);
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw new Error('MITTENBOX_PUBLIC_URL must be an HTTPS public URL');
  return url.href.endsWith('/')?url.href:url.href+'/';
}
export function siteMetadata({environment,url}={}) {
  const production=environment==='production';
  const canonical=production?publicUrl(url):null;
  if(production&&!canonical)throw new Error('Production requires MITTENBOX_PUBLIC_URL');
  const base=canonical??'https://mittenbox-sticker-preview.onrender.com/';
  const esc=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
  const meta=[
    ['og:description',description],['og:url',base],['og:type','website'],
    ['og:image',base+'assets/brand/gift-preview.png'],['og:image:alt','A sealed MittenBox envelope']
  ].map(([key,value])=>`<meta property="${key}" content="${esc(value)}">`);
  meta.push('<meta name="twitter:card" content="summary_large_image">');
  if(!production)meta.push('<meta name="robots" content="noindex, nofollow">');
  if(canonical) {
    meta.push(`<link rel="canonical" href="${esc(canonical)}">`);
    meta.push('<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'MittenBox',url:canonical}).replaceAll('<','\\u003c')+'</script>');
  }
  return {meta:meta.join('\n'),canonical,robots:'User-agent: *\nAllow: /\n'+(canonical?'Sitemap: '+canonical+'sitemap.xml\n':''),
    sitemap:canonical?`<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(canonical)}</loc></url></urlset>`:null};
}

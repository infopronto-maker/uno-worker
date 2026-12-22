// UNO worker v2
const SB='https://htnwqazenpsveduqdiej.supabase.co';
const KEY='sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED';
const APP='https://infopronto-maker.github.io/UNO/';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H={apikey:KEY,Authorization:'Bearer '+KEY};
async function get(id){
  const r=await fetch(SB+'/rest/v1/negocios?id=eq.'+encodeURIComponent(id)+'&select=name,cat,logo,val',{headers:H});
  if(!r.ok)return null;
  const a=await r.json();
  return a[0]||null;
}
function href(k,v){
  v=String(v||'').trim();
  const h=/^https:\/\//i.test(v);
  if(k=='wa')return 'https://wa.me/'+v.replace(/\D/g,'');
  if(k=='ig')return h?v:'https://instagram.com/'+v.replace('@','');
  if(k=='tt')return h?v:'https://tiktok.com/@'+v.replace('@','');
  if(k=='fb')return h?v:'https://facebook.com/'+v.replace('@','');
  if(k=='map')return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v);
  return 'https://'+v.replace(/^https?:\/\//i,'');
}
const NAMES={wa:'WhatsApp',fb:'Facebook',ig:'Instagram',tt:'TikTok',yt:'YouTube',map:'Cómo llegar'};
function links(val){
  const o=[];
  Object.keys(NAMES).forEach(k=>{if(val[k])o.push({n:NAMES[k],u:href(k,val[k])})});
  (Array.isArray(val.ls)?val.ls:(val.ot?[{n:val.otn||'Enlace',u:val.ot}]:[])).forEach(l=>{if(l&&l.u)o.push({n:l.n||'Enlace',u:href('ot',l.u)})});
  return o;
}
const TXT={'Content-Type':'text/plain;charset=utf-8','Cache-Control':'public,max-age=3600'};
export default {
  async fetch(req){
    const u=new URL(req.url);
    const p=u.pathname.split('/').filter(Boolean);
    if(!p.length)return Response.redirect(APP,302);
    if(p[0]==='robots.txt'){
      return new Response('User-agent: *\nAllow: /\nSitemap: '+u.origin+'/sitemap.xml\n',{headers:TXT});
    }
    if(p[0]==='llms.txt'){
      const t='# UNO\n> UNO crea la página digital de un negocio con enlace único y QR. Cada página reúne el nombre, la categoría, la descripción y los enlaces del negocio (WhatsApp, redes sociales, cómo llegar).\n\n## Directorio\n- [Todas las páginas]('+u.origin+'/sitemap.xml): lista completa de negocios.\n\n## Formato\nCada negocio vive en '+u.origin+'/{id}, con datos estructurados schema.org (LocalBusiness) y los enlaces en texto.\n';
      return new Response(t,{headers:TXT});
    }
    if(p[0]==='sitemap.xml'){
      const r=await fetch(SB+'/rest/v1/negocios?select=id,created_at&order=created_at.desc&limit=1000',{headers:H});
      const a=r.ok?await r.json():[];
      const x='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+a.map(n=>'<url><loc>'+esc(u.origin+'/'+encodeURIComponent(n.id))+'</loc><lastmod>'+esc(String(n.created_at||'').slice(0,10))+'</lastmod></url>').join('')+'</urlset>';
      return new Response(x,{headers:{'Content-Type':'application/xml;charset=utf-8','Cache-Control':'public,max-age=3600'}});
    }
    if(p[0]==='og'&&p[1]){
      const id=decodeURIComponent(p[1].replace(/\.jpg$/,''));
      const d=await get(id);
      const m=d&&/^data:image\/jpeg;base64,(.+)$/.exec(d.logo||'');
      if(!m)return new Response('',{status:404});
      const bin=atob(m[1]);
      const bytes=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      return new Response(bytes,{headers:{'Content-Type':'image/jpeg','Cache-Control':'public,max-age=300'}});
    }
    const id=decodeURIComponent(p[0]);
    const d=await get(id);
    if(!d)return new Response('<!doctype html><meta charset="utf-8"><title>UNO</title><p>No encontramos esa página. <a href="'+APP+'">Ir a UNO</a></p>',{status:404,headers:{'Content-Type':'text/html;charset=utf-8'}});
    const val=d.val||{};
    const desc=val.desc||(d.cat+' · Toda la información en un solo lugar');
    const page=u.origin+'/'+encodeURIComponent(id);
    const hasImg=/^data:image\/jpeg;base64,/.test(d.logo||'');
    const ls=links(val);
    const ld=JSON.stringify({'@context':'https://schema.org','@type':'LocalBusiness',name:d.name,description:desc,url:page,sameAs:ls.map(l=>l.u)}).replace(/</g,'\\u003c');
    const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><title>'+esc(d.name)+' · UNO</title>'
      +'<meta name="viewport" content="width=device-width,initial-scale=1">'
      +'<meta name="description" content="'+esc(desc)+'">'
      +'<meta property="og:type" content="website"><meta property="og:site_name" content="UNO">'
      +'<meta property="og:title" content="'+esc(d.name)+'">'
      +'<meta property="og:description" content="'+esc(desc)+'">'
      +'<meta property="og:url" content="'+esc(page)+'">'
      +(hasImg?'<meta property="og:image" content="'+esc(u.origin+'/og/'+encodeURIComponent(id)+'.jpg')+'">':'')
      +'<meta name="twitter:card" content="summary">'
      +'<script type="application/ld+json">'+ld+'</script>'
      +'<script>location.replace('+JSON.stringify(APP+'#'+id)+')</script></head>'
      +'<body><h1>'+esc(d.name)+'</h1><p>'+esc(d.cat)+'</p><p>'+esc(desc)+'</p><ul>'
      +ls.map(l=>'<li><a href="'+esc(l.u)+'">'+esc(l.n)+'</a></li>').join('')
      +'</ul></body></html>';
    return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'public,max-age=300'}});
  }
};

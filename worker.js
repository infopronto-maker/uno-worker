const SB='https://htnwqazenpsveduqdiej.supabase.co';
const KEY='sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED';
const APP='https://infopronto-maker.github.io/UNO/';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function get(id){
  const r=await fetch(SB+'/rest/v1/negocios?id=eq.'+encodeURIComponent(id)+'&select=name,cat,logo,val',{headers:{apikey:KEY,Authorization:'Bearer '+KEY}});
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
  Object.keys(NAMES).forEach(k=>{if(val[k])o.push({n:NAMES[k],u:k=='yt'?href('yt',val[k]):href(k,val[k])})});
  (Array.isArray(val.ls)?val.ls:(val.ot?[{n:val.otn||'Enlace',u:val.ot}]:[])).forEach(l=>{if(l&&l.u)o.push({n:l.n||'Enlace',u:href('ot',l.u)})});
  return o;
}
export default {
  async fetch(req){
    const u=new URL(req.url);
    const p=u.pathname.split('/').filter(Boolean);
    if(!p.length)return Response.redirect(APP,302);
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
    if(!d)return Response.redirect(APP,302);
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

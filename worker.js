// UNO worker v3
const SB='https://htnwqazenpsveduqdiej.supabase.co';
const KEY='sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED';
const APP='https://infopronto-maker.github.io/UNO/';
const H={apikey:KEY,Authorization:'Bearer '+KEY};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const js=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const titulo=s=>String(s||'').split('-').map(p=>p.charAt(0).toUpperCase()+p.slice(1)).join(' ');
const TXT={'Content-Type':'text/plain;charset=utf-8','Cache-Control':'public,max-age=3600'};
const PUB='estado=in.(verificado_fuentes,reclamado)&prueba=eq.false';
const NAMES={wa:'WhatsApp',fb:'Facebook',ig:'Instagram',tt:'TikTok',yt:'YouTube',map:'Cómo llegar'};

async function query(path){
  const r=await fetch(SB+'/rest/v1/'+path,{headers:H});
  return r.ok?await r.json():[];
}
async function get(id){
  return (await query('negocios?id=eq.'+encodeURIComponent(id)+'&select=name,cat,logo,val'))[0]||null;
}
function href(k,v){
  v=String(v||'').trim();
  const h=/^https:\/\//i.test(v);
  if(k=='wa')return h?v:'https://wa.me/'+v.replace(/\D/g,'');
  if(k=='ig')return h?v:'https://instagram.com/'+v.replace('@','');
  if(k=='tt')return h?v:'https://tiktok.com/@'+v.replace('@','');
  if(k=='fb')return h?v:'https://facebook.com/'+v.replace('@','');
  if(k=='map')return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v);
  return 'https://'+v.replace(/^https?:\/\//i,'');
}
function links(val){
  const o=[];
  Object.keys(NAMES).forEach(k=>{if(val[k])o.push({n:NAMES[k],u:href(k,val[k])})});
  (Array.isArray(val.ls)?val.ls:(val.ot?[{n:val.otn||'Enlace',u:val.ot}]:[])).forEach(l=>{if(l&&l.u)o.push({n:l.n||'Enlace',u:href('ot',l.u)})});
  return o;
}
function html(o){
  const h='<!doctype html><html lang="es"><head><meta charset="utf-8"><title>'+esc(o.title)+' · UNO</title>'
    +'<meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<meta name="description" content="'+esc(o.desc)+'">'
    +'<meta property="og:type" content="website"><meta property="og:site_name" content="UNO">'
    +'<meta property="og:title" content="'+esc(o.title)+'">'
    +'<meta property="og:description" content="'+esc(o.desc)+'">'
    +'<meta property="og:url" content="'+esc(o.page)+'">'
    +(o.img?'<meta property="og:image" content="'+esc(o.img)+'">':'')
    +'<meta name="twitter:card" content="summary">'
    +'<script type="application/ld+json">'+js(o.ld)+'</script>'
    +'<script>location.replace('+js(APP+'#'+o.hash)+')</script></head>'
    +'<body><h1>'+esc(o.name)+'</h1>'+o.text.filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+'<ul>'
    +o.links.map(l=>'<li><a href="'+esc(l.u)+'">'+esc(l.n)+'</a></li>').join('')
    +'</ul></body></html>';
  return new Response(h,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'public,max-age=300'}});
}
function noExiste(){
  return new Response('<!doctype html><meta charset="utf-8"><title>UNO</title><p>No encontramos esa página. <a href="'+APP+'">Ir a UNO</a></p>',{status:404,headers:{'Content-Type':'text/html;charset=utf-8'}});
}

async function lugar(origin,pais,ciudad,slug){
  if(!/^[a-z]{2}$/.test(pais)||!/^[a-z0-9-]+$/.test(ciudad)||!/^[a-z0-9-]+$/.test(slug))return noExiste();
  const l=(await query('lugares?pais=ilike.'+pais+'&ciudad=ilike.'+ciudad+'&slug=eq.'+slug+'&'+PUB+'&select=*'))[0];
  if(!l)return noExiste();
  const page=origin+'/'+pais+'/'+ciudad+'/'+slug;
  const city=titulo(ciudad);
  const redes=l.redes||{};
  const val={};
  ['wa','fb','ig','tt','yt'].forEach(k=>{if(redes[k])val[k]=String(redes[k]).replace(/^http:\/\//i,'https://')});
  if(l.lat!=null&&l.lng!=null)val.map=l.lat+','+l.lng;
  else if(l.direccion)val.map=l.direccion+', '+city;
  const ls=links(val);
  if(l.web)ls.push({n:'Sitio web',u:href('ot',l.web)});
  const tel=(l.telefonos||[])[0];
  const desc=l.categoria+' en '+city+(l.direccion?' · '+l.direccion:'');
  const fecha=String(l.verificado_en||'').slice(0,10);
  const estado=(l.estado==='reclamado'?'Datos confirmados por su dueño':'Datos verificados con fuentes, sin confirmar por el dueño')+(fecha?' ('+fecha+')':'');
  const ld={'@context':'https://schema.org','@type':'LocalBusiness',name:l.nombre,description:desc,url:page,
    address:{'@type':'PostalAddress',streetAddress:l.direccion||undefined,addressLocality:city,addressCountry:pais.toUpperCase()},
    telephone:tel||undefined,
    geo:l.lat!=null&&l.lng!=null?{'@type':'GeoCoordinates',latitude:l.lat,longitude:l.lng}:undefined,
    sameAs:ls.filter(x=>x.n!=='Cómo llegar').map(x=>x.u)};
  return html({title:l.nombre+' · '+l.categoria+' · '+city,name:l.nombre,desc,page,ld,
    hash:pais+'/'+ciudad+'/'+slug,text:[l.categoria,l.direccion,city,tel,estado],links:ls});
}

export default {
  async fetch(req){
    const u=new URL(req.url);
    const p=u.pathname.split('/').filter(Boolean);
    if(!p.length)return Response.redirect(APP,302);
    if(p[0]==='robots.txt'){
      return new Response('User-agent: *\nAllow: /\nSitemap: '+u.origin+'/sitemap.xml\n',{headers:TXT});
    }
    if(p[0]==='llms.txt'){
      const t='# UNO\n> UNO reúne en una sola página los datos de contacto de un negocio.\n\n## Directorio\n- [Todas las páginas]('+u.origin+'/sitemap.xml)\n\n## Formato\nCada ficha vive en '+u.origin+'/{pais}/{ciudad}/{negocio}, con datos schema.org (LocalBusiness) y la fecha de verificación.\n';
      return new Response(t,{headers:TXT});
    }
    if(p[0]==='sitemap.xml'){
      const a=await query('negocios?select=id,created_at&order=created_at.desc&limit=1000');
      const b=await query('lugares?'+PUB+'&select=pais,ciudad,slug,verificado_en&limit=1000');
      const url=(loc,f)=>'<url><loc>'+esc(loc)+'</loc>'+(f?'<lastmod>'+esc(String(f).slice(0,10))+'</lastmod>':'')+'</url>';
      const x='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        +a.map(n=>url(u.origin+'/'+encodeURIComponent(n.id),n.created_at)).join('')
        +b.map(l=>url(u.origin+'/'+[l.pais,l.ciudad,l.slug].map(s=>encodeURIComponent(String(s).toLowerCase())).join('/'),l.verificado_en)).join('')
        +'</urlset>';
      return new Response(x,{headers:{'Content-Type':'application/xml;charset=utf-8','Cache-Control':'public,max-age=3600'}});
    }
    if(p[0]==='og'&&p[1]){
      const d=await get(decodeURIComponent(p[1].replace(/\.jpg$/,'')));
      const m=d&&/^data:image\/jpeg;base64,(.+)$/.exec(d.logo||'');
      if(!m)return new Response('',{status:404});
      const bytes=Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{'Content-Type':'image/jpeg','Cache-Control':'public,max-age=300'}});
    }
    if(p.length===3)return lugar(u.origin,p[0].toLowerCase(),p[1].toLowerCase(),p[2].toLowerCase());

    const id=decodeURIComponent(p[0]);
    const d=await get(id);
    if(!d)return noExiste();
    const val=d.val||{};
    const desc=val.desc||(d.cat+' · Toda la información en un solo lugar');
    const page=u.origin+'/'+encodeURIComponent(id);
    const ls=links(val);
    return html({title:d.name,name:d.name,desc,page,hash:id,text:[d.cat,desc],links:ls,
      img:/^data:image\/jpeg;base64,/.test(d.logo||'')?u.origin+'/og/'+encodeURIComponent(id)+'.jpg':'',
      ld:{'@context':'https://schema.org','@type':'LocalBusiness',name:d.name,description:desc,url:page,sameAs:ls.map(l=>l.u)}});
  }
};

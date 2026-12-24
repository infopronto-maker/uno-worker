// UNO worker v10
const SB='https://htnwqazenpsveduqdiej.supabase.co';
const KEY='sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED';
const APP='https://infopronto-maker.github.io/UNO/';
const H={apikey:KEY,Authorization:'Bearer '+KEY};
const NOMBRE='Directorio Comercial Colombia';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const js=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const titulo=s=>String(s||'').split('-').map(p=>p.charAt(0).toUpperCase()+p.slice(1)).join(' ');
const TXT={'Content-Type':'text/plain;charset=utf-8','Cache-Control':'public,max-age=3600'};
const XML={'Content-Type':'application/xml;charset=utf-8','Cache-Control':'public,max-age=3600'};
const HTMLH={'Content-Type':'text/html;charset=utf-8','Cache-Control':'public,max-age=300'};
const PUB='estado=in.(publicado,verificado_fuentes,reclamado)&prueba=eq.false';
const NAMES={wa:'WhatsApp',fb:'Facebook',ig:'Instagram',tt:'TikTok',yt:'YouTube',map:'Cómo llegar'};
const ICONOS={'Restaurantes y comida':'🍽️','Tiendas':'🛍️','Servicios':'🛠️','Salud':'🩺','Belleza y cuidado':'💆','Peluquería':'💇','Barbería':'💈','Uñas':'💅','Salón de belleza':'✨','Transporte y viajes':'🚗','Hospedaje':'🏨','Deporte y recreación':'⚽','Arte y entretenimiento':'🎭','Educación':'📚'};
const TONOS={'Restaurantes y comida':['#ff8a3d','#d32f2f'],'Tiendas':['#ff6fa5','#b23a6f'],'Servicios':['#5b7cfa','#283593'],'Salud':['#35c3b0','#00695c'],'Belleza y cuidado':['#c77dff','#6a1b9a'],'Peluquería':['#ff7eb3','#7a3fa0'],'Barbería':['#4a78c2','#14213d'],'Uñas':['#ff8fab','#c2185b'],'Salón de belleza':['#f6a6c1','#8e44ad'],'Transporte y viajes':['#42a5f5','#0d47a1'],'Hospedaje':['#ffb74d','#bf5f00'],'Deporte y recreación':['#66bb6a','#1b5e20'],'Arte y entretenimiento':['#ab47bc','#311b92'],'Educación':['#ffca28','#e65100']};
const POR=60;
const CAMPOS='pais,ciudad,slug,nombre,categoria,direccion,telefonos,redes,estado';

async function query(path){
  const r=await fetch(SB+'/rest/v1/'+path,{headers:H});
  return r.ok?await r.json():[];
}
async function todos(path){
  let out=[];
  for(let i=0;i<40;i++){
    const a=await query(path+'&limit=1000&offset='+(i*1000));
    out=out.concat(a);
    if(a.length<1000)break;
  }
  return out;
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
function celular(l){
  for(const t of (l.telefonos||[])){
    const d=String(t).replace(/\D/g,'');
    if(/^(57)?3\d{9}$/.test(d))return '57'+d.slice(-10);
  }
  return '';
}
function whatsapp(l){
  const w=String((l.redes||{}).wa||'').replace(/^http:/i,'https:');
  if(w)return href('wa',w);
  const c=celular(l);
  return c?'https://wa.me/'+c:'';
}
const verificado=l=>l.estado==='verificado_fuentes';
const sello=l=>verificado(l)?' <span title="Verificado" style="color:#14b866">✔</span>':'';
const ruta=l=>[l.pais,l.ciudad,l.slug].map(s=>encodeURIComponent(String(s).toLowerCase())).join('/');
const limpiaQ=v=>String(v||'').replace(/[^\p{L}\p{N} #-]/gu,'').trim().slice(0,40);
const filtroQ=q=>{const x=encodeURIComponent('*'+q+'*');return '&or=(nombre.ilike.'+x+',direccion.ilike.'+x+')'};

async function ciudadesInfo(){
  const m={};
  (await query('ciudades?pais=eq.co&select=slug,nombre,departamento')).forEach(c=>{m[c.slug]=c});
  return m;
}
const conteos=()=>todos('conteos?select=pais,ciudad,categoria,total&order=pais,ciudad,categoria');

const CSS='*{box-sizing:border-box}body{font-family:-apple-system,sans-serif;max-width:640px;margin:0 auto;padding:20px 16px;background:#f5f5f7;color:#0a0a2a;line-height:1.4}'
  +'.logo{color:#e3121f;font-weight:900;font-size:34px;text-decoration:none}h1{font-size:34px;line-height:1.1;margin:14px 0 8px;overflow-wrap:anywhere}h3{margin:22px 0 0;font-size:18px}a{color:#c8333a}'
  +'.sub{color:#5a5f7a;margin:0 0 14px}input{width:100%;padding:14px 18px;border:0;border-radius:30px;font-size:16px;box-shadow:0 2px 10px #0001}'
  +'.chips{display:flex;gap:8px;overflow-x:auto;padding:14px 0}.chips a{white-space:nowrap;border-radius:30px;padding:11px 18px;background:#fff;font-size:15px;font-weight:600;color:#0a0a2a;text-decoration:none;box-shadow:0 2px 10px #0001}'
  +'.chips a.on{background:linear-gradient(90deg,#f5001e,#ff6a1a);color:#fff}'
  +'.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}.grid a{display:block;background:#fff;border-radius:22px;padding:18px 14px;color:#0a0a2a;text-decoration:none;box-shadow:0 3px 14px #0001}'
  +'.grid i{display:block;font-style:normal;font-size:34px;margin-bottom:8px}.grid b{display:block;font-size:16px}.grid span{color:#5a5f7a;font-size:13px}'
  +'.card{display:flex;gap:14px;background:#fff;border-radius:22px;padding:14px;margin:12px 0;box-shadow:0 3px 14px #0001}'
  +'.img,.tapa{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center}'
  +'.img:before,.tapa:before,.img:after,.tapa:after{content:"";position:absolute;border-radius:50%;background:#ffffff26}'
  +'.img:before,.tapa:before{width:75%;aspect-ratio:1;top:-25%;right:-20%}.img:after,.tapa:after{width:55%;aspect-ratio:1;bottom:-22%;left:-14%}'
  +'.img span,.tapa span{position:relative;z-index:1;line-height:1;filter:drop-shadow(0 4px 6px #0005)}'
  +'.img{flex:0 0 86px;height:86px;border-radius:18px}.img span{font-size:42px}.tapa{height:180px;border-radius:24px}.tapa span{font-size:84px}'
  +'.info{flex:1;min-width:0}.info h2{font-size:21px;margin:0;overflow-wrap:anywhere}.info h2 a{color:#0a0a2a;text-decoration:none}.info p{margin:4px 0;color:#5a5f7a;font-size:14px}'
  +'.btn{display:inline-block;margin-top:8px;padding:10px 20px;border-radius:30px;background:#1fae45;color:#fff;font-weight:700;text-decoration:none}.pie{font-size:13px;color:#5a5f7a;margin-top:24px}'
  +'.ancho{display:block;text-align:center;font-size:17px;padding:14px}.gris{background:#fff;color:#0a0a2a;box-shadow:0 2px 10px #0001}details{margin-top:24px;font-size:14px;color:#5a5f7a}details button{margin-top:10px;border:0;border-radius:30px;padding:10px 20px;background:#0a0a2a;color:#fff}';
function pagina(title,desc,page,body,ld){
  const h='<!doctype html><html lang="es"><head><meta charset="utf-8"><title>'+esc(title)+' · UNO</title>'
    +'<meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<meta name="description" content="'+esc(desc)+'">'
    +'<link rel="canonical" href="'+esc(page)+'">'
    +'<meta property="og:type" content="website"><meta property="og:site_name" content="UNO">'
    +'<meta property="og:title" content="'+esc(title)+'">'
    +'<meta property="og:description" content="'+esc(desc)+'">'
    +'<meta property="og:url" content="'+esc(page)+'">'
    +(ld?'<script type="application/ld+json">'+js(ld)+'</script>':'')
    +'<style>'+CSS+'</style></head>'
    +'<body><a class="logo" href="/">UNO</a><h1>'+esc(title)+'</h1>'+body+'</body></html>';
  return new Response(h,{headers:HTMLH});
}
function fichaApp(o){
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
    +'<body><h1>'+esc(o.title)+'</h1>'+o.text.filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+'<ul>'
    +o.links.map(l=>'<li><a href="'+esc(l.u)+'">'+esc(l.n)+'</a></li>').join('')
    +'</ul></body></html>';
  return new Response(h,{headers:HTMLH});
}
function noExiste(){
  return new Response('<!doctype html><meta charset="utf-8"><title>UNO</title><p>No encontramos esa página. <a href="/">Ir al directorio</a></p>',{status:404,headers:{'Content-Type':'text/html;charset=utf-8'}});
}

function portadaCat(cat,clase){
  const t=TONOS[cat]||['#8d99ae','#2b2d42'];
  return '<div class="'+clase+'" role="img" aria-label="Ilustración: '+esc(cat)+'" style="background:linear-gradient(135deg,'+t[0]+','+t[1]+')"><span>'+(ICONOS[cat]||'🏪')+'</span></div>';
}
function tarjeta(origin,l,lugarTxt){
  const wa=whatsapp(l);
  return '<div class="card">'+portadaCat(l.categoria,'img')
    +'<div class="info"><h2><a href="'+esc(origin+'/'+ruta(l))+'">'+esc(l.nombre)+'</a>'+sello(l)+'</h2><p>'+esc(l.categoria)+(lugarTxt?' · '+esc(lugarTxt):'')+(l.direccion?' · 📍 '+esc(l.direccion):'')+'</p>'
    +(wa?'<a class="btn" href="'+esc(wa)+'">WhatsApp</a>':'')+'</div></div>';
}
const buscador=(accion,q,cat)=>'<form action="'+accion+'"><input name="q" type="search" placeholder="Buscar nombre o dirección" value="'+esc(q)+'">'+(cat?'<input type="hidden" name="cat" value="'+esc(cat)+'">':'')+'</form>';
const PIE='<p class="pie">Datos de fuentes públicas. Solo las fichas con ✔ han sido verificadas. Las imágenes son ilustraciones de la categoría. Cada negocio puede pedir corrección o retiro desde su ficha.</p>';
function paginas(enlace,n,hay){
  return (n>1?'<a class="btn ancho gris" href="'+esc(enlace(n-1))+'">Anterior</a>':'')
    +(hay?'<a class="btn ancho gris" href="'+esc(enlace(n+1))+'">Ver más</a>':'');
}
const numPag=params=>Math.max(1,Math.min(1000,parseInt(params.get('p'),10)||1));
const lista60=(f,n)=>query(f+'&select='+CAMPOS+'&order=nombre.asc,slug.asc&limit='+(POR+1)+'&offset='+((n-1)*POR));

async function portada(origin,params){
  const q=limpiaQ(params.get('q'));
  const info=await ciudadesInfo();
  const nombre=s=>(info[s]||{}).nombre||titulo(s);
  if(q){
    const n=numPag(params);
    const a=await lista60('lugares?'+PUB+filtroQ(q),n);
    const lista=a.slice(0,POR);
    const enlace=p=>'/?q='+encodeURIComponent(q)+(p>1?'&p='+p:'');
    return pagina('Resultados en Colombia',NOMBRE,origin+enlace(n),
      buscador('/',q)+(lista.length?lista.map(l=>tarjeta(origin,l,nombre(l.ciudad))).join(''):'<p>No hay resultados.</p>')+paginas(enlace,n,a.length>POR)+PIE);
  }
  const por={};
  (await conteos()).forEach(c=>{
    const k=c.pais+'/'+c.ciudad;
    por[k]=(por[k]||0)+c.total;
  });
  const deps={};
  let total=0;
  Object.keys(por).forEach(k=>{
    const slug=k.split('/')[1];
    const d=(info[slug]||{}).departamento||'Otras ciudades';
    total+=por[k];
    (deps[d]=deps[d]||[]).push({k,nombre:nombre(slug),total:por[k]});
  });
  const suma=d=>deps[d].reduce((s,c)=>s+c.total,0);
  const orden=Object.keys(deps).sort((a,b)=>suma(b)-suma(a));
  const bloques=orden.map(d=>'<h3>'+esc(d)+'</h3><div class="grid">'+deps[d].sort((a,b)=>b.total-a.total).map(c=>'<a href="/'+esc(c.k)+'"><i>📍</i><b>'+esc(c.nombre)+'</b><span>'+c.total+' negocios</span></a>').join('')+'</div>').join('');
  const ld={'@context':'https://schema.org','@type':'WebSite',name:NOMBRE,url:origin+'/',potentialAction:{'@type':'SearchAction',target:origin+'/?q={q}','query-input':'required name=q'}};
  return pagina(NOMBRE,total+' negocios en las principales ciudades de Colombia',origin+'/',
    '<p class="sub">'+total+' negocios</p>'+buscador('/','')+(bloques||'<p>Todavía no hay fichas publicadas.</p>')
    +'<a class="btn ancho" href="'+APP+'">Crear la página de mi negocio</a>'+PIE,ld);
}

async function ciudadHtml(origin,pais,ciudad,params){
  const filas=await query('conteos?pais=eq.'+pais+'&ciudad=eq.'+ciudad+'&select=categoria,total');
  if(!filas.length)return noExiste();
  const info=await ciudadesInfo();
  const city=(info[ciudad]||{}).nombre||titulo(ciudad);
  const cuenta={};
  filas.forEach(f=>{cuenta[f.categoria]=f.total});
  const cats=Object.keys(cuenta).sort((a,b)=>cuenta[b]-cuenta[a]);
  const total=cats.reduce((s,c)=>s+cuenta[c],0);
  const cat=cuenta[params.get('cat')]?params.get('cat'):'';
  const q=limpiaQ(params.get('q'));
  const n=numPag(params);
  const ruta0='/'+pais+'/'+ciudad;
  const enlace=(c,p)=>{
    const s=new URLSearchParams();
    if(c)s.set('cat',c);
    if(q)s.set('q',q);
    if(p>1)s.set('p',p);
    const t=s.toString();
    return ruta0+(t?'?'+t:'');
  };

  if(!cat&&!q){
    const casillas='<div class="grid">'+cats.map(c=>'<a href="'+esc(enlace(c,1))+'"><i>'+(ICONOS[c]||'🏪')+'</i><b>'+esc(c)+'</b><span>'+cuenta[c]+' negocios</span></a>').join('')+'</div>';
    const ldc={'@context':'https://schema.org','@type':'ItemList',itemListElement:cats.map((c,i)=>({'@type':'ListItem',position:i+1,name:c+' en '+city,url:origin+enlace(c,1)}))};
    return pagina('Negocios en '+city,total+' negocios en '+city+' por categoría',origin+ruta0,
      '<p class="sub"><a href="/">‹ Colombia</a> · '+total+' negocios</p>'+buscador(ruta0,'')+casillas+PIE,ldc);
  }

  let f='lugares?pais=eq.'+pais+'&ciudad=eq.'+ciudad+'&'+PUB;
  if(cat)f+='&categoria=eq.'+encodeURIComponent(cat);
  if(q)f+=filtroQ(q);
  const a=await lista60(f,n);
  const lista=a.slice(0,POR);
  const chip=c=>'<a'+(c===cat?' class="on"':'')+' href="'+esc(enlace(c,1))+'">'+esc(c)+'</a>';
  const body=(cat?'<p class="sub">'+cuenta[cat]+' negocios</p>':'')
    +buscador(ruta0,q,cat)
    +'<div class="chips"><a href="'+ruta0+'">‹ Categorías</a>'+(cat?chip(cat):'')+cats.filter(c=>c!==cat).map(chip).join('')+'</div>'
    +(lista.length?lista.map(l=>tarjeta(origin,l)).join(''):'<p>No hay resultados.</p>')
    +paginas(p=>enlace(cat,p),n,a.length>POR)+PIE;
  const ld={'@context':'https://schema.org','@type':'ItemList',itemListElement:lista.map((l,i)=>({'@type':'ListItem',position:(n-1)*POR+i+1,name:l.nombre,url:origin+'/'+ruta(l)}))};
  const t=(cat||'Resultados')+' en '+city;
  return pagina(t,t+' con datos de contacto',origin+enlace(cat,n),body,ld);
}

const deCiudad=(pais,ciudad,campos)=>todos('lugares?pais=eq.'+pais+'&ciudad=eq.'+ciudad+'&'+PUB+'&select='+campos+'&order=slug.asc');

function urlset(lista){
  const url=x=>'<url><loc>'+esc(x.u)+'</loc>'+(x.f?'<lastmod>'+esc(String(x.f).slice(0,10))+'</lastmod>':'')+'</url>';
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+lista.map(url).join('')+'</urlset>',{headers:XML});
}

async function ciudadJson(origin,pais,ciudad){
  const a=await deCiudad(pais,ciudad,'pais,ciudad,slug,nombre,categoria,direccion,telefonos,web,redes,lat,lng,estado,verificado_en');
  const negocios=a.map(l=>({...l,verificado:verificado(l),url:origin+'/'+ruta(l)}));
  return new Response(JSON.stringify({pais:pais.toUpperCase(),ciudad,total:negocios.length,negocios}),{status:a.length?200:404,headers:{'Content-Type':'application/json;charset=utf-8','Cache-Control':'public,max-age=3600','Access-Control-Allow-Origin':'*'}});
}

const rutaValida=(pais,ciudad,slug)=>/^[a-z]{2}$/.test(pais)&&/^[a-z0-9-]+$/.test(ciudad)&&/^[a-z0-9-]+$/.test(slug);
const filtroLugar=(pais,ciudad,slug)=>'lugares?pais=eq.'+pais+'&ciudad=eq.'+ciudad+'&slug=eq.'+slug+'&'+PUB;

async function retiro(req,pais,ciudad,slug){
  if(!rutaValida(pais,ciudad,slug))return noExiste();
  const l=(await query(filtroLugar(pais,ciudad,slug)+'&select=id'))[0];
  if(!l)return noExiste();
  const f=await req.formData();
  const motivo=String(f.get('motivo')||'').slice(0,500);
  const r=await fetch(SB+'/rest/v1/eventos',{method:'POST',headers:{...H,'Content-Type':'application/json',Prefer:'return=minimal'},
    body:JSON.stringify({lugar_id:l.id,tipo:'retiro',detalle:{motivo}})});
  return pagina(r.ok?'Solicitud recibida':'No se pudo enviar','Solicitud de retiro o corrección','/',
    '<p>'+(r.ok?'La vamos a revisar.':'Intente de nuevo más tarde.')+'</p>');
}

async function lugar(origin,pais,ciudad,slug){
  if(!rutaValida(pais,ciudad,slug))return noExiste();
  const l=(await query(filtroLugar(pais,ciudad,slug)+'&select=*'))[0];
  if(!l)return noExiste();
  const redes=l.redes||{};
  if(redes.uno)return Response.redirect(origin+'/'+encodeURIComponent(redes.uno),302);
  const page=origin+'/'+pais+'/'+ciudad+'/'+slug;
  const info=await ciudadesInfo();
  const city=(info[ciudad]||{}).nombre||titulo(ciudad);
  const val={};
  ['fb','ig','tt','yt'].forEach(k=>{if(redes[k])val[k]=String(redes[k]).replace(/^http:\/\//i,'https://')});
  if(l.lat!=null&&l.lng!=null)val.map=l.lat+','+l.lng;
  else if(l.direccion)val.map=l.direccion+', '+city;
  const ls=links(val);
  const wa=whatsapp(l);
  if(wa)ls.unshift({n:'WhatsApp',u:wa});
  if(l.web)ls.push({n:'Sitio web',u:href('ot',l.web)});
  const cel=celular(l);
  const tel=cel?'+'+cel:(l.telefonos||[])[0];
  const desc=l.categoria+' en '+city+(l.direccion?' · '+l.direccion:'');
  const fecha=String(l.verificado_en||'').slice(0,10);
  const nota=verificado(l)?'Datos verificados con fuentes'+(fecha?' ('+fecha+')':'')
    :l.estado==='reclamado'?'Publicado por el negocio':'Datos de fuente pública, sin verificar';
  const ld={'@context':'https://schema.org','@type':'LocalBusiness',name:l.nombre,description:desc+'. '+nota,url:page,
    address:{'@type':'PostalAddress',streetAddress:l.direccion||undefined,addressLocality:city,addressCountry:pais.toUpperCase()},
    telephone:tel||undefined,
    geo:l.lat!=null&&l.lng!=null?{'@type':'GeoCoordinates',latitude:l.lat,longitude:l.lng}:undefined,
    sameAs:ls.filter(x=>x.n!=='Cómo llegar'&&x.n!=='WhatsApp').map(x=>x.u)};
  const body=portadaCat(l.categoria,'tapa')
    +'<div class="card"><div class="info"><p><b>'+esc(l.categoria)+'</b>'+sello(l)+'</p>'
    +(l.direccion?'<p>📍 '+esc(l.direccion)+', '+esc(city)+'</p>':'')+(tel?'<p>📞 '+esc(tel)+'</p>':'')+'</div></div>'
    +ls.map(x=>'<a class="btn ancho'+(x.n==='WhatsApp'?'':' gris')+'" href="'+esc(x.u)+'">'+esc(x.n)+'</a>').join('')
    +(cel?'<a class="btn ancho gris" href="tel:+'+cel+'">Llamar</a>':'')
    +'<p class="pie">'+esc(nota)+'. La imagen es una ilustración de la categoría.</p>'
    +'<details><summary>¿Es su negocio? Pida corrección o retiro</summary><form method="post"><p><input name="motivo" maxlength="500" placeholder="Qué hay que corregir o retirar" required></p><button>Enviar</button></form></details>'
    +'<p class="pie"><a href="/'+pais+'/'+ciudad+'">Ver más negocios en '+esc(city)+'</a></p>';
  return pagina(l.nombre,desc,page,body,ld);
}

export default {
  async fetch(req){
    const u=new URL(req.url);
    const o=u.origin;
    const p=u.pathname.split('/').filter(Boolean);
    if(req.method==='POST'){
      if(p.length!==3)return noExiste();
      return retiro(req,p[0].toLowerCase(),p[1].toLowerCase(),p[2].toLowerCase());
    }
    if(!p.length||(p.length===1&&(p[0]==='directorio'||p[0].toLowerCase()==='co')))return portada(o,u.searchParams);
    if(p[0]==='robots.txt'){
      return new Response('User-agent: *\nAllow: /\nSitemap: '+o+'/sitemap.xml\n',{headers:TXT});
    }
    if(p[0]==='llms.txt'){
      const t='# '+NOMBRE+' (UNO)\n> Datos de contacto de negocios en Colombia.\n\n## Directorio\n- [Portada]('+o+'/)\n- [Sitemap]('+o+'/sitemap.xml)\n\n## Formato\nCada ficha vive en '+o+'/{pais}/{ciudad}/{negocio}, con datos schema.org (LocalBusiness). Cada ficha dice si sus datos están verificados o si vienen de una fuente pública sin verificar.\nLista de una ciudad en JSON: '+o+'/{pais}/{ciudad}.json (campo "verificado").\n';
      return new Response(t,{headers:TXT});
    }
    if(p[0]==='sitemap.xml'){
      const c=[...new Set((await conteos()).map(x=>x.pais+'/'+x.ciudad))];
      const item=loc=>'<sitemap><loc>'+esc(loc)+'</loc></sitemap>';
      const x='<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        +item(o+'/sitemap-paginas.xml')
        +c.map(k=>item(o+'/'+k+'/sitemap.xml')).join('')
        +'</sitemapindex>';
      return new Response(x,{headers:XML});
    }
    if(p[0]==='sitemap-paginas.xml'){
      const n=await todos('negocios?select=id,created_at&order=created_at.desc,id.asc');
      const filas=await conteos();
      const c=[...new Set(filas.map(x=>x.pais+'/'+x.ciudad))];
      return urlset([{u:o+'/'}]
        .concat(c.map(k=>({u:o+'/'+k})))
        .concat(filas.map(x=>({u:o+'/'+x.pais+'/'+x.ciudad+'?cat='+encodeURIComponent(x.categoria)})))
        .concat(n.map(x=>({u:o+'/'+encodeURIComponent(x.id),f:x.created_at}))));
    }
    if(p[0]==='og'&&p[1]){
      const d=await get(decodeURIComponent(p[1].replace(/\.jpg$/,'')));
      const m=d&&/^data:image\/jpeg;base64,(.+)$/.exec(d.logo||'');
      if(!m)return new Response('',{status:404});
      const bytes=Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{'Content-Type':'image/jpeg','Cache-Control':'public,max-age=300'}});
    }

    const pais=p[0].toLowerCase();
    const esPais=/^[a-z]{2}$/.test(pais);
    if(p.length===2){
      const json=/\.json$/i.test(p[1]);
      const ciudad=p[1].toLowerCase().replace(/\.json$/,'');
      if(!esPais||!/^[a-z0-9-]+$/.test(ciudad))return noExiste();
      return json?ciudadJson(o,pais,ciudad):ciudadHtml(o,pais,ciudad,u.searchParams);
    }
    if(p.length===3){
      const ciudad=p[1].toLowerCase();
      if(p[2]==='sitemap.xml'){
        if(!esPais||!/^[a-z0-9-]+$/.test(ciudad))return noExiste();
        const a=await deCiudad(pais,ciudad,'pais,ciudad,slug,verificado_en');
        return urlset(a.map(l=>({u:o+'/'+ruta(l),f:l.verificado_en})));
      }
      return lugar(o,pais,ciudad,p[2].toLowerCase());
    }

    const id=decodeURIComponent(p[0]);
    const d=await get(id);
    if(!d)return noExiste();
    const val=d.val||{};
    const desc=val.desc||(d.cat+' · Toda la información en un solo lugar');
    const page=o+'/'+encodeURIComponent(id);
    const ls=links(val);
    return fichaApp({title:d.name,desc,page,hash:id,text:[d.cat,desc],links:ls,
      img:/^data:image\/jpeg;base64,/.test(d.logo||'')?o+'/og/'+encodeURIComponent(id)+'.jpg':'',
      ld:{'@context':'https://schema.org','@type':'LocalBusiness',name:d.name,description:desc,url:page,sameAs:ls.map(l=>l.u)}});
  }
};

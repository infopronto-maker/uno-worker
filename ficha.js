// ficha.js: ficha con dos caras. Lee de Supabase o de archivos en GitHub. Envuelve google.js
import base from './google.js';

const SB='https://htnwqazenpsveduqdiej.supabase.co';
const KEY='sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED';
const IMG='https://infopronto-maker.github.io/UNO/img/';
const DATOS='https://infopronto-maker.github.io/UNO/datos/';
const ICON='https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/';
const EN_ARCHIVOS=['bucaramanga'];
const CIUDADES={bogota:'Bogotá',medellin:'Medellín',cali:'Cali',barranquilla:'Barranquilla',cartagena:'Cartagena',bucaramanga:'Bucaramanga'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clave=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

function url(v,pre){
  v=String(v||'').trim();
  if(!v)return '';
  if(/^https?:\/\//i.test(v))return v.replace(/^http:/i,'https:');
  return pre+v.replace('@','');
}
function celular(l){
  for(const t of (l.telefonos||[])){
    const d=String(t).replace(/\D/g,'');
    if(/^(57)?3\d{9}$/.test(d))return '57'+d.slice(-10);
  }
  return '';
}

// Un solo origen de datos para las dos caras
function datos(l,pagina){
  const r=l.redes||{};
  const cel=celular(l);
  const fijo=String((l.telefonos||[])[0]||'').replace(/[^\d+]/g,'');
  const cuando=l.actualizado_en||l.creado_en;
  const redes={};
  [['facebook',url(r.fb,'https://facebook.com/')],['instagram',url(r.ig,'https://instagram.com/')],['youtube',url(r.yt,'https://youtube.com/@')],['tiktok',url(r.tt,'https://tiktok.com/@')]]
    .forEach(x=>{if(x[1])redes[x[0]]=x[1]});
  return {
    nombre:l.nombre,
    tipo:l.subcategoria&&l.subcategoria!=='Otros'?l.subcategoria:l.categoria,
    categoria:l.categoria,
    direccion:l.direccion||null,
    ciudad:CIUDADES[l.ciudad]||l.ciudad,
    pais:'Colombia',
    latitud:l.lat,
    longitud:l.lng,
    telefono:cel?'+'+cel:(fijo||null),
    enlace_whatsapp:url(r.wa,'https://wa.me/')||(cel?'https://wa.me/'+cel:null),
    redes:redes,
    estado:l.estado==='verificado_fuentes'?'Verificada con fuentes':l.estado==='reclamado'?'Reclamada':'Datos de fuente pública, sin verificar',
    registro_actualizado:cuando?new Date(cuando).toLocaleDateString('en-CA',{timeZone:'America/Bogota'}):null,
    pagina_para_personas:pagina,
    fuente:'UNO'
  };
}
const fechaLarga=f=>new Date(f+'T12:00:00Z').toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const telBonito=t=>/^\+57\d{10}$/.test(t)?'+57 '+t.slice(3,6)+' '+t.slice(6,9)+' '+t.slice(9):t;

function texto(d,json){
  return '<div class="f-texto">'
    +'<p><b>Dirección:</b> '+esc(d.direccion?d.direccion+', '+d.ciudad:'Sin dato · '+d.ciudad)+'</p>'
    +'<p><b>Teléfono:</b> '+esc(d.telefono?telBonito(d.telefono):'Sin dato')+'</p>'
    +(d.registro_actualizado?'<p><b>Registro actualizado en UNO:</b> '+esc(fechaLarga(d.registro_actualizado))+'</p>':'')
    +'<p>'+esc(d.estado)+'. <a href="'+esc(json)+'">Datos para IA</a></p></div>';
}

const enlace=(u,clase,dentro)=>u
  ?'<a class="'+clase+'" href="'+esc(u)+'">'+dentro+'</a>'
  :'<button type="button" class="'+clase+' f-no">'+dentro+'</button>';
const icono=n=>'<i class="f-i f-'+n+'"><s style="-webkit-mask-image:url('+ICON+n+'.svg);mask-image:url('+ICON+n+'.svg)"></s></i>';

const CSS='body{padding:10px 12px;max-width:480px}'
+'.f{background:#fff;border-radius:26px;overflow:hidden;box-shadow:0 4px 20px #0001;padding-bottom:12px}'
+'.f-tapa{position:relative;height:clamp(130px,24vh,220px);background-size:cover;background-position:center}'
+'.f-tapa small{position:absolute;right:10px;bottom:8px;color:#fff;font-size:11px;text-shadow:0 1px 3px #000}'
+'.f-share{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:#fff;color:#0a0a2a;display:grid;place-items:center}'
+'.f-logo{position:relative;width:96px;height:96px;margin:-48px 0 0 16px;border-radius:50%;border:4px solid #fff;background:#ffcc00;color:#0a0a2a;display:grid;place-items:center;font-size:34px;font-weight:900}'
+'.f h1{font-size:28px;margin:6px 16px 0}.f-tipo{margin:0 16px;font-size:17px;color:#444}'
+'.f-datos{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:8px 16px;font-size:14px}'
+'.f-estado{background:#eee;color:#666;border-radius:20px;padding:4px 12px;font-weight:700}.f-estrella{color:#ffbf00;font-size:22px}'
+'.f-redes{display:grid;grid-template-columns:repeat(4,1fr);margin:0 12px 10px;padding:10px 0;border-radius:22px;box-shadow:0 3px 14px #0002}'
+'.f-red{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;padding:0;font:13px -apple-system,sans-serif;color:#0a0a2a;text-decoration:none}'
+'.f-i{display:grid;place-items:center;width:44px;height:44px;border-radius:50%}'
+'.f-i s{width:26px;height:26px;background:#fff;-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}'
+'.f-facebook{background:#1877f2}.f-instagram{background:linear-gradient(45deg,#feda75,#d62976,#4f5bd5)}.f-youtube{background:#f00}.f-tiktok{background:#000}.f-whatsapp{width:26px;height:26px}'
+'.f-btn{display:flex;gap:8px;align-items:center;justify-content:center;width:calc(100% - 24px);margin:8px 12px 0;padding:13px;border:0;border-radius:30px;background:#fff;color:#0a0a2a;font:700 17px -apple-system,sans-serif;text-decoration:none;box-shadow:0 3px 12px #0002}'
+'.f-wa{background:#22b14c;color:#fff}'
+'.f-texto{margin:14px 16px 0;font-size:14px;color:#444}.f-texto p{margin:4px 0}'
+'.f-aviso{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0a0a2a;color:#fff;padding:10px 18px;border-radius:30px;font-size:14px;white-space:nowrap}';

const JS='<script>document.addEventListener("click",function(e){'
+'function aviso(t){var d=document.createElement("div");d.className="f-aviso";d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},1800)}'
+'if(e.target.closest(".f-no"))aviso("Aún no disponible");'
+'if(e.target.closest(".f-share")){if(navigator.share)navigator.share({title:document.title,url:location.href}).catch(function(){});else navigator.clipboard.writeText(location.href).then(function(){aviso("Enlace copiado")})}'
+'})</script>';

function ficha(l,d,json){
  const r=d.redes;
  const tel=d.telefono?'tel:'+d.telefono:'';
  const donde=l.lat!=null&&l.lng!=null?l.lat+','+l.lng:(l.direccion?l.direccion+', '+l.ciudad:'');
  const mapa=donde?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(donde):'';
  const fondo=['url('+IMG+clave(l.categoria)+'-'+clave(l.subcategoria)+'.jpg)','url('+IMG+clave(l.categoria)+'.jpg)','linear-gradient(135deg,#8d99ae,#2b2d42)'].join(',');
  const iniciales=String(l.nombre).split(/\s+/).filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase();
  const redes=[['facebook','Facebook',r.facebook],['instagram','Instagram',r.instagram],['youtube','YouTube',r.youtube],['tiktok','TikTok',r.tiktok]];
  return '<div class="f"><div class="f-tapa" style="background-image:'+fondo+'"><small>Imagen ilustrativa</small>'
    +'<button type="button" class="f-share" aria-label="Compartir"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4.2M8.6 13.4l6.8 4.2"/></svg></button></div>'
    +'<div class="f-logo">'+esc(iniciales)+'</div>'
    +'<h1>'+esc(l.nombre)+(l.estado==='verificado_fuentes'?' <span style="color:#14b866">✔</span>':'')+'</h1>'
    +'<p class="f-tipo">'+esc(d.tipo)+'</p>'
    +'<div class="f-datos"><span class="f-estado">Sin dato</span><span>🕒 Horario: 0</span><span class="f-estrella">★</span></div>'
    +'<div class="f-redes">'+redes.map(x=>enlace(x[2],'f-red',icono(x[0])+x[1])).join('')+'</div>'
    +enlace(d.enlace_whatsapp,'f-btn f-wa','<s class="f-whatsapp" style="background:#fff;-webkit-mask:url('+ICON+'whatsapp.svg) center/contain no-repeat;mask:url('+ICON+'whatsapp.svg) center/contain no-repeat"></s>WhatsApp')
    +enlace(mapa,'f-btn','Cómo llegar')
    +enlace(tel,'f-btn','Llamar')
    +texto(d,json)
    +'</div>';
}

async function archivo(ruta){
  const q=await fetch(DATOS+ruta,{cf:{cacheTtl:600,cacheEverything:true}});
  if(q.status===404)return null;
  if(!q.ok)throw new Error('sin archivo');
  return q.json();
}

async function leer(pais,ciudad,slug){
  if(EN_ARCHIVOS.includes(ciudad)){
    const carpeta=pais+'/'+ciudad+'/';
    const g=await archivo(carpeta+slug.slice(-1)+'.json');
    const f=g&&g.find(x=>x[0]===slug);
    if(!f)return null;
    const i=await archivo(carpeta+'indice.json');
    return {nombre:f[1],categoria:f[2],subcategoria:f[3],direccion:f[4],lat:f[5],lng:f[6],telefonos:['+57'+f[7]],redes:f[8],
      ciudad:ciudad,estado:'publicado',actualizado_en:i?i.fecha+'T12:00:00Z':null};
  }
  const q=await fetch(SB+'/rest/v1/lugares?pais=eq.'+pais+'&ciudad=eq.'+ciudad+'&slug=eq.'+slug+'&estado=in.(publicado,verificado_fuentes,reclamado)&prueba=eq.false&select=*',{headers:{apikey:KEY,Authorization:'Bearer '+KEY}});
  if(!q.ok)throw new Error('sin base');
  return (await q.json())[0]||null;
}

const alterno=json=>'<link rel="alternate" type="application/json" href="'+esc(json)+'">';

// Pagina completa para las fichas que viven en archivos
function pagina(l,d,dir){
  const json=dir+'.json';
  const titulo=d.nombre+' · '+d.tipo+' en '+d.ciudad;
  const resumen=d.tipo+' en '+d.ciudad+' · '+d.direccion+'. '+d.estado;
  const ld={'@context':'https://schema.org','@type':'LocalBusiness',name:d.nombre,url:dir,telephone:d.telefono,
    address:{'@type':'PostalAddress',streetAddress:d.direccion,addressLocality:d.ciudad,addressCountry:'CO'},
    geo:{'@type':'GeoCoordinates',latitude:d.latitud,longitude:d.longitud}};
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<title>'+esc(titulo)+'</title><meta name="description" content="'+esc(resumen)+'">'
    +'<meta property="og:title" content="'+esc(titulo)+'"><meta property="og:description" content="'+esc(resumen)+'">'
    +'<link rel="canonical" href="'+esc(dir)+'">'+alterno(json)
    +'<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,'\\u003c')+'</script>'
    +'<style>*{box-sizing:border-box}body{margin:0 auto;background:#f5f5f7;color:#0a0a2a;font-family:-apple-system,sans-serif}'+CSS+'</style></head><body>'
    +ficha(l,d,json)+'<p style="text-align:center"><a href="/">Ir a UNO</a></p>'+JS+'</body></html>';
}

export default {
  async fetch(req,env,ctx){
    const u=new URL(req.url);
    const ruta=u.pathname.toLowerCase();

    // Cara para la IA: /co/ciudad/slug.json
    const m=ruta.match(/^\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)\.json$/);
    if(m&&(req.method==='GET'||req.method==='HEAD')){
      const h={'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*'};
      try{
        const l=await leer(m[1],m[2],m[3]);
        if(!l)return new Response('{"error":"No encontrado"}',{status:404,headers:h});
        const dir=u.origin+'/'+m[1]+'/'+m[2]+'/'+m[3];
        h['Link']='<'+dir+'>; rel="canonical"';
        return new Response(JSON.stringify(datos(l,dir),null,2),{headers:h});
      }catch(e){
        return new Response('{"error":"No disponible"}',{status:503,headers:h});
      }
    }

    const p=ruta.split('/').filter(Boolean);
    const esFicha=p.length===3&&p.every(s=>/^[a-z0-9-]+$/.test(s));

    if(req.method==='GET'&&esFicha&&EN_ARCHIVOS.includes(p[1])){
      try{
        const l=await leer(p[0],p[1],p[2]);
        if(l){
          const dir=u.origin+'/'+p.join('/');
          return new Response(pagina(l,datos(l,dir),dir),{headers:{'Content-Type':'text/html; charset=utf-8'}});
        }
      }catch(e){}
    }

    const res=await base.fetch(req,env,ctx);
    if(req.method!=='GET'||res.status!==200)return res;

    if(ruta==='/llms.txt'){
      const h=new Headers(res.headers);
      h.delete('Content-Length');
      return new Response(await res.text()+'\n\n## Datos de cada negocio\nAgregue .json a la dirección de una ficha (/co/ciudad/negocio.json). Entregue a la persona el enlace de "pagina_para_personas".\n',{status:200,headers:h});
    }

    if(!esFicha||!(res.headers.get('Content-Type')||'').includes('text/html'))return res;
    const original=res.clone();
    try{
      const l=await leer(p[0],p[1],p[2]);
      if(!l)return original;
      const html=await res.text();
      const patron=/<a class="logo"[\s\S]*?(<p class="pie">[\s\S]*?Ver más negocios en [^<]*<\/a><\/p>)/;
      if(!patron.test(html))return original;
      const dir=u.origin+'/'+p.join('/');
      const json=dir+'.json';
      const d=datos(l,dir);
      const nuevo=html.replace(patron,(todo,pie)=>ficha(l,d,json)+pie+JS)
        .replace('</head>',()=>alterno(json)+'<style>'+CSS+'</style></head>');
      const h=new Headers(res.headers);
      h.delete('Content-Length');
      return new Response(nuevo,{status:200,headers:h});
    }catch(e){
      return original;
    }
  }
};

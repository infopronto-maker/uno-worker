import base from './ficha.js';

const pedir=globalThis.fetch.bind(globalThis);
globalThis.fetch=(u,o)=>pedir(typeof u==='string'?u.replace('order=nombre.asc,slug.asc','order=subcategoria.asc,nombre.asc,slug.asc'):u,o);

const CIUDAD={bogota:'Bogotá',medellin:'Medellín',cali:'Cali',barranquilla:'Barranquilla',cartagena:'Cartagena'};
const GENERAL=['Comida','Tiendas','Servicios','Salud','Belleza','Transporte','Hospedaje','Deporte','Entretenimiento','Educación','Mascotas'];
const CSS='.card.u{position:relative;align-items:center;gap:12px;padding:12px}'
  +'.foto{flex:0 0 96px;height:96px;border-radius:18px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:32px;font-weight:800}'
  +'.u h2{font-size:21px;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
  +'.u h2 a::after{content:"";position:absolute;inset:0;border-radius:22px}'
  +'.u .est{display:flex;align-items:center;white-space:nowrap;font-size:13px;color:#0a0a2a;font-weight:600}.u .est i{color:#ccc;margin:0 5px;font-style:normal}.u .est b{color:#f5b301}'
  +'.u .est a{position:relative;z-index:1;color:#0a0a2a;text-decoration:none;padding:4px 0}'
  +'.u .btn{position:relative;z-index:1;float:right;margin-top:4px;padding:9px 18px}'
  +'.u .ir{float:right;width:38px;height:38px;border-radius:50%;text-align:center;font-size:24px;line-height:34px;color:#5a5f7a;text-decoration:none;box-shadow:0 2px 10px #0002}'
  +'.grupo{font-size:22px;margin:24px 4px 0}'
  +'.f-datos{flex-wrap:nowrap;gap:8px;margin:8px 12px;font-size:13px;white-space:nowrap}.f-estado{padding:4px 8px}'
  +'.f-resenas{color:#0a0a2a;font-weight:700;text-decoration:none;padding:4px 0}.f-resenas b{color:#ffbf00;font-size:15px}';

const TARJETA=/<div class="card"><div class="img"[^>]*style="([^"]*)"><\/div><div class="info"><h2><a href="([^"]*)">([\s\S]*?)<\/a>([\s\S]*?)<\/h2><p>([\s\S]*?)<\/p>([\s\S]*?)<\/div><\/div>/g;

const ENT={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"};
const plano=s=>s.replace(/&(amp|lt|gt|quot|#39);/g,e=>ENT[e]);
const enGoogle=partes=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(partes.filter(Boolean).join(' '));

function nueva(todo,estilo,url,nombre,sello,datos,boton){
  const color=(estilo.match(/linear-gradient\([^)]*\)/)||['#8d99ae'])[0];
  const iniciales=nombre.replace(/&[^;]+;/g,' ').split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase();
  const slug=url.split('/').slice(-2)[0];
  const ciudad=CIUDAD[slug]||slug;
  const tipo=datos.split(' · ')[0];
  const direccion=datos.split('📍 ')[1]||'';
  const google=enGoogle([plano(nombre),plano(direccion),ciudad]);
  return '<div class="card u" data-t="'+tipo+'"><div class="foto" style="background:'+color+'">'+iniciales+'</div>'
    +'<div class="info"><h2><a href="'+url+'">'+nombre+'</a>'+sello+'</h2>'
    +'<p>'+tipo+' · 📍 '+ciudad+'</p>'
    +'<p class="est">🕒 Horario: 0<i>|</i><a href="'+google+'"><b>★★★</b> Reseñas</a></p>'
    +(boton||'<a class="ir" href="'+url+'">›</a>')+'</div></div>';
}

function agrupar(h){
  const marca=/<div class="card u" data-t="([^"]*)">/g;
  const grupo=t=>GENERAL.includes(t)?'Otros':t;
  if(new Set([...h.matchAll(marca)].map(m=>grupo(m[1]))).size<2)return h;
  let antes='';
  return h.replace(marca,(todo,t)=>{
    const g=grupo(t);
    if(g===antes)return todo;
    antes=g;
    return '<h3 class="grupo">'+g+'</h3>'+todo;
  });
}

function enFicha(h,slug){
  h=h.replace(/<meta property="og:image" content="[^"]*">/,'');
  const t=h.match(/<title>([^<]*)<\/title>/);
  if(!t)return h;
  const nombre=plano(t[1].split(' · UNO')[0]);
  let direccion='';
  const d=h.match(/"streetAddress":("(?:[^"\\]|\\.)*")/);
  if(d){try{direccion=JSON.parse(d[1])}catch(e){}}
  const link='<a class="f-resenas" href="'+enGoogle([nombre,direccion,CIUDAD[slug]||slug])+'"><b>★★★</b> Reseñas</a>';
  return h.replace('<span class="f-estrella">★</span>',()=>link);
}

export default {
  async fetch(req,env,ctx){
    const r=await base.fetch(req,env,ctx);
    if(!(r.headers.get('Content-Type')||'').includes('text/html'))return r;
    let h=await r.text();
    h=agrupar(h.replace(TARJETA,nueva));
    const p=new URL(req.url).pathname.split('/').filter(Boolean);
    if(req.method==='GET'&&r.ok&&p.length===3&&p[0].length===2&&!p[2].includes('.'))h=enFicha(h,p[1].toLowerCase());
    h=h.replace('</head>',()=>'<style>'+CSS+'</style></head>');
    return new Response(h,{headers:r.headers,status:r.status});
  }
};

import base from './ficha.js';

const pedir=globalThis.fetch.bind(globalThis);
globalThis.fetch=(u,o)=>pedir(typeof u==='string'?u
  .replace('order=nombre.asc,slug.asc','order=subcategoria.asc,nombre.asc,slug.asc')
  .replace(/or=\(nombre\.ilike\.([^,]+),direccion\.ilike\.[^)]+\)/,(t,x)=>'or=(nombre.ilike.'+x+',direccion.ilike.'+x+',categoria.ilike.'+x+',subcategoria.ilike.'+x+')'):u,o);

const APP='https://infopronto-maker.github.io/UNO/';
const IMG=APP+'img/';
const CIUDAD={cali:'Cali',bogota:'Bogotá',medellin:'Medellín',barranquilla:'Barranquilla'};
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

const HCSS='*{box-sizing:border-box}body{margin:0;background:#fff;color:#1d1d1f;font-family:-apple-system,sans-serif}'
+'main{max-width:440px;margin:0 auto;height:100vh;height:100svh;min-height:560px;padding:10px 18px 8px;display:flex;flex-direction:column;gap:8px}'
+'header{text-align:center}.marca{font-size:42px;line-height:1;font-weight:800;letter-spacing:-2px;color:#0b6b35}.marca i{display:inline-block;width:10px;height:10px;border-radius:50%;background:#5ccc33;margin-left:4px;vertical-align:top}'
+'h1{margin:2px 0 0;font-size:14px;font-weight:400}h1 b,.mas{color:#0b6b35}h1 b{font-weight:400}'
+'.portada{flex:1;min-height:50px;border-radius:22px;background-size:cover;background-position:center}'
+'form{display:flex;align-items:center;gap:10px;height:46px;flex:none;padding:0 18px;border-radius:23px;box-shadow:0 4px 18px #00000017}'
+'input{flex:1;min-width:0;height:40px;border:0;outline:0;font-size:16px;background:none}'
+'h2{margin:0;font-size:18px;text-align:center}nav{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
+'nav a{border-radius:18px;overflow:hidden;box-shadow:0 3px 14px #00000014;text-decoration:none;color:#1d1d1f}'
+'nav div{height:8vh;height:8svh;min-height:40px;background-size:cover;background-position:center}'
+'nav span{display:flex;justify-content:space-between;padding:6px 12px;font-weight:600}nav span i{font-style:normal;color:#0b6b35}'
+'.mas{text-align:center;font-size:14px;font-weight:600;text-decoration:none}'
+'.crear{display:flex;align-items:center;justify-content:center;gap:10px;flex:none;height:48px;border-radius:24px;background:#0b6b35;color:#fff;font-weight:700;font-size:17px;text-decoration:none}'
+'small{display:block;text-align:center;font-size:11px;color:#636366;margin-top:-4px}';

const fondo=(archivo,a,b)=>'background-image:url('+IMG+archivo+'.jpg),linear-gradient(135deg,'+a+','+b+')';
const TONO={cali:['#9fd8b0','#0b6b35'],bogota:['#b8cbe0','#3d5a80'],medellin:['#f3d9a4','#c07a2c'],barranquilla:['#a8dede','#23777a']};

function inicio(){
  const ciudades=Object.keys(CIUDAD).map(s=>'<a href="/co/'+s+'"><div style="'+fondo('ciudad-'+s,TONO[s][0],TONO[s][1])+'"></div><span>'+CIUDAD[s]+'<i>›</i></span></a>').join('');
  return '<main><header><div class="marca">UNO<i></i></div><h1>tu negocio <b>en un solo lugar</b></h1></header>'
    +'<div class="portada" style="'+fondo('inicio','#dcefe1','#8cc79c')+'"></div>'
    +'<form action="/"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0b6b35" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg><input name="q" type="search" placeholder="Busque un negocio o categoría" aria-label="Buscar"></form>'
    +'<h2>Escoja su ciudad</h2><nav>'+ciudades+'</nav>'
    +'<a class="mas" href="/?todas=1">Ver más ciudades</a>'
    +'<a class="crear" href="'+APP+'">Soy negocio, crear mi ficha →</a><small>Es gratis</small>'
    +'<small>UNO · Hecho en Colombia · Datos de fuentes públicas</small></main>';
}

const TARJETA=/<div class="card"><div class="img"[^>]*style="([^"]*)"><\/div><div class="info"><h2><a href="([^"]*)">([\s\S]*?)<\/a>([\s\S]*?)<\/h2><p>([\s\S]*?)<\/p>([\s\S]*?)<\/div><\/div>/g;
const ENT={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"};
const plano=s=>s.replace(/&(amp|lt|gt|quot|#39);/g,e=>ENT[e]);
const enGoogle=x=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.filter(Boolean).join(' '));
const clave=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

function nueva(todo,estilo,url,nombre,sello,datos,boton){
  const color=(estilo.match(/linear-gradient\([^)]*\)/)||['#8d99ae'])[0];
  const iniciales=nombre.replace(/&[^;]+;/g,' ').split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase();
  const slug=url.split('/').slice(-2)[0];
  const ciudad=CIUDAD[slug]||slug;
  const tipo=datos.split(' · ')[0];
  const google=enGoogle([plano(nombre),plano(datos.split('📍 ')[1]||''),ciudad]);
  return '<div class="card u" data-t="'+tipo+'"><div class="foto" style="background:'+color+'">'+iniciales+'</div>'
    +'<div class="info"><h2><a href="'+url+'">'+nombre+'</a>'+sello+'</h2><p>'+tipo+' · 📍 '+ciudad+'</p>'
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

async function enFicha(h,slug){
  const t=h.match(/<title>([^<]*)<\/title>/);
  if(t){
    let dir='';
    const d=h.match(/"streetAddress":("(?:[^"\\]|\\.)*")/);
    if(d){try{dir=JSON.parse(d[1])}catch(e){}}
    const link='<a class="f-resenas" href="'+enGoogle([plano(t[1].split(' · UNO')[0]),dir,CIUDAD[slug]||slug])+'"><b>★★★</b> Reseñas</a>';
    h=h.replace('<span class="f-estrella">★</span>',()=>link);
  }
  const og=h.match(/<meta property="og:image" content="([^"]*)\.jpg">/);
  const tipo=h.match(/<p class="f-tipo">([^<]*)<\/p>/);
  if(og&&tipo){
    const foto=og[1]+'-'+clave(plano(tipo[1]))+'.jpg';
    try{
      const x=await pedir(foto,{method:'HEAD'});
      if(x.ok)h=h.replace(og[0],()=>'<meta property="og:image" content="'+foto+'">');
    }catch(e){}
  }
  return h;
}

export default {
  async fetch(req,env,ctx){
    const r=await base.fetch(req,env,ctx);
    if(!(r.headers.get('Content-Type')||'').includes('text/html'))return r;
    let h=await r.text();
    const u=new URL(req.url);
    const p=u.pathname.split('/').filter(Boolean);
    const esInicio=!p.length||(p.length===1&&['co','directorio'].includes(p[0].toLowerCase()));
    if(req.method==='GET'&&r.ok&&esInicio&&!u.searchParams.get('q')&&!u.searchParams.get('todas')){
      h=h.replace(/<style>[\s\S]*?<\/style>/g,'').replace('</head>',()=>'<style>'+HCSS+'</style></head>')
        .replace(/(<body[^>]*>)([\s\S]*)<\/body>/,(t,abre,antes)=>abre+inicio()+(antes.match(/<script[\s\S]*?<\/script>/g)||[]).join('')+'</body>');
    }else{
      h=agrupar(h.replace(TARJETA,nueva));
      if(req.method==='GET'&&r.ok&&p.length===3&&p[0].length===2&&!p[2].includes('.'))h=await enFicha(h,p[1].toLowerCase());
      h=h.replace('</head>',()=>'<style>'+CSS+'</style></head>');
    }
    return new Response(h,{headers:r.headers,status:r.status});
  }
};

import base from './uno.js';

const IMG='https://infopronto-maker.github.io/UNO/img/';
const APP='https://infopronto-maker.github.io/UNO/';
const SB='https://htnwqazenpsveduqdiej.supabase.co';
const KEY='sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED';
const PRINCIPALES=['Comida','Belleza','Salud','Tiendas','Servicios','Transporte'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const CSS='*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0 auto;max-width:440px;padding:12px 18px 24px;background:#fff;color:#1d1d1f;font-family:-apple-system,sans-serif}'
+'header{text-align:center;position:relative}.marca{font-size:34px;line-height:1;font-weight:800;letter-spacing:-1.5px;color:#0b6b35;text-decoration:none}'
+'.marca i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#5ccc33;margin-left:3px;vertical-align:top}'
+'.donde{display:table;margin:8px auto 0;padding:7px 16px;border-radius:20px;background:#eef8f0;color:#1d1d1f;font-size:14px;font-weight:600;text-decoration:none}'
+'.volver{position:absolute;left:0;top:0;font-size:30px;line-height:34px;color:#0b6b35;text-decoration:none;padding:0 8px}'
+'h1{font-size:32px;line-height:1.1;margin:16px 0 14px;letter-spacing:-.5px}h1 b{display:block;color:#0b6b35}'
+'h2{font-size:22px;margin:24px 0 12px;scroll-margin-top:12px}'
+'form{display:flex;align-items:center;gap:10px;height:48px;padding:0 18px;border-radius:24px;box-shadow:0 4px 18px #00000017}'
+'input{flex:1;min-width:0;height:40px;border:0;outline:0;font-size:16px;background:none}'
+'.portada{height:190px;margin:16px 0;border-radius:22px;background-size:cover;background-position:center}'
+'.cats{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cats a{display:flex;align-items:center;justify-content:center;height:72px;border-radius:20px;background:#eef8f0;color:#0b6b35;font-size:18px;font-weight:700;text-decoration:none}'
+'summary{list-style:none;text-align:center;color:#0b6b35;font-weight:700;padding:14px;cursor:pointer}summary::-webkit-details-marker{display:none}'
+'.neg{display:flex;align-items:center;gap:10px;padding:14px;margin-bottom:10px;border-radius:20px;box-shadow:0 3px 14px #00000014}'
+'.neg div{flex:1;min-width:0}.neg div a{display:block;color:#1d1d1f;text-decoration:none;font-weight:700;overflow-wrap:anywhere}.neg span{font-size:13px;color:#636366}'
+'.neg>a{padding:10px 14px;border-radius:22px;background:#1fae45;color:#fff;font-size:14px;font-weight:700;text-decoration:none}'
+'.lista a{display:flex;align-items:center;gap:10px;padding:16px 4px;border-bottom:1px solid #eee;color:#1d1d1f;text-decoration:none;font-weight:600;font-size:17px}'
+'.lista span{margin-left:auto;font-weight:400;font-size:13px;color:#636366}.lista i{font-style:normal;color:#0b6b35;font-size:20px}'
+'.pie{font-size:11px;color:#636366;text-align:center;margin-top:20px}'
+'.hueco{height:80px}.barra{position:fixed;left:0;right:0;bottom:0;display:flex;justify-content:space-around;max-width:440px;margin:0 auto;padding:10px 0 calc(10px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid #eee}'
+'.barra a{flex:1;text-align:center;font-size:12px;font-weight:600;color:#0b6b35;text-decoration:none}.barra b{display:block;font-size:20px}';

const lupa='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0b6b35" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>';
const marca='<a class="marca" href="/">UNO<i></i></a>';
const buscador=(accion,texto)=>'<form action="'+accion+'">'+lupa+'<input name="q" type="search" placeholder="'+texto+'" aria-label="Buscar"></form>';

function celular(l){
  for(const t of (l.telefonos||[])){
    const d=String(t).replace(/\D/g,'');
    if(/^(57)?3\d{9}$/.test(d))return '57'+d.slice(-10);
  }
  return '';
}

async function descubra(slug,total,nombre){
  try{
    const dia=Math.floor((Date.now()-5*3600000)/86400000);
    const desde=(dia*37)%Math.max(1,total-40);
    const r=await fetch(SB+'/rest/v1/lugares?pais=eq.co&ciudad=eq.'+encodeURIComponent(slug)+'&estado=in.(publicado,verificado_fuentes,reclamado)&prueba=eq.false&select=slug,nombre,categoria,subcategoria,telefonos&order=slug.asc&limit=40&offset='+desde,{headers:{apikey:KEY,Authorization:'Bearer '+KEY}});
    if(!r.ok)return '';
    const conCel=(await r.json()).filter(celular);
    const tres=[];
    for(const l of conCel){
      if(tres.length<3&&!tres.some(x=>x.categoria===l.categoria))tres.push(l);
    }
    for(const l of conCel){
      if(tres.length<3&&!tres.includes(l))tres.push(l);
    }
    if(!tres.length)return '';
    return '<h2>Descubra en '+nombre+'</h2>'+tres.map(l=>{
      const tipo=l.subcategoria&&l.subcategoria!=='Otros'?l.subcategoria:l.categoria;
      return '<div class="neg"><div><a href="/co/'+slug+'/'+encodeURIComponent(l.slug)+'">'+esc(l.nombre)+'</a><span>'+esc(tipo)+'</span></div><a href="https://wa.me/'+celular(l)+'">WhatsApp</a></div>';
    }).join('');
  }catch(e){
    return '';
  }
}

async function ciudad(h,slug){
  const nombre=(h.match(/<h1>Negocios en ([^<]*)<\/h1>/)||[])[1];
  const grid=(h.match(/<div class="grid">[\s\S]*?<\/div>/)||[])[0];
  if(!nombre||!grid)return '';
  const cats=[...grid.matchAll(/<a href="([^"]*)"[^>]*><b>([^<]*)<\/b><span>(\d+) negocios<\/span><\/a>/g)]
    .map(m=>({url:m[1],nombre:m[2],total:Number(m[3])}));
  if(!cats.length)return '';
  const total=cats.reduce((s,c)=>s+c.total,0);
  const primeras=PRINCIPALES.map(n=>cats.find(c=>c.nombre===n)).filter(Boolean);
  const otras=cats.filter(c=>!primeras.includes(c));
  const tarjetas=a=>'<div class="cats">'+a.map(c=>'<a href="'+c.url+'">'+c.nombre+'</a>').join('')+'</div>';
  const pie=(h.match(/<p class="pie">[\s\S]*?<\/p>/)||[''])[0];
  return '<header>'+marca+'<a class="donde" href="/?todas=1">📍 '+nombre+', Colombia ▾</a></header>'
    +'<h1>Encuentre negocios <b>en '+nombre+'</b></h1>'
    +buscador('/co/'+slug,'¿Qué busca hoy?')
    +'<div class="portada" style="background-image:url('+IMG+'ciudad-'+slug+'.jpg),linear-gradient(135deg,#dcefe1,#8cc79c)"></div>'
    +'<h2 id="categorias">¿Qué necesita?</h2>'+tarjetas(primeras)
    +(otras.length?'<details><summary>Ver todas</summary>'+tarjetas(otras)+'</details>':'')
    +await descubra(slug,total,nombre)
    +pie+'<div class="hueco"></div>'
    +'<nav class="barra"><a href="/"><b>⌂</b>Inicio</a><a href="#categorias"><b>▦</b>Categorías</a><a href="'+APP+'"><b>＋</b>Mi negocio</a></nav>';
}

function todas(h){
  const filas=[...h.matchAll(/<a href="(\/co\/[^"?]+)" style="[^"]*"><b>([^<]*)<\/b><span>(\d+) negocios<\/span><\/a>/g)]
    .sort((a,b)=>b[3]-a[3]);
  if(!filas.length)return '';
  return '<header><a class="volver" href="/" aria-label="Volver">‹</a>'+marca+'</header>'
    +'<div style="height:16px"></div>'+buscador('/','Busque un negocio o categoría')
    +'<div class="lista">'+filas.map(f=>'<a href="'+f[1]+'">'+f[2]+'<span>'+f[3]+' negocios</span><i>›</i></a>').join('')+'</div>'
    +'<p class="pie">UNO · Hecho en Colombia · Datos de fuentes públicas</p>';
}

export default {
  async fetch(req,env,ctx){
    const r=await base.fetch(req,env,ctx);
    const u=new URL(req.url);
    const p=u.pathname.toLowerCase().split('/').filter(Boolean);
    const q=u.searchParams;
    const esCiudad=p.length===2&&p[0]==='co'&&!p[1].includes('.')&&!q.get('cat')&&!q.get('q');
    const esTodas=!p.length&&q.get('todas')&&!q.get('q');
    if(req.method!=='GET'||!r.ok||!(esCiudad||esTodas)||!(r.headers.get('Content-Type')||'').includes('text/html'))return r;
    let h=await r.text();
    const cuerpo=esCiudad?await ciudad(h,p[1]):todas(h);
    if(cuerpo){
      h=h.replace(/<style>[\s\S]*?<\/style>/g,'').replace('</head>',()=>'<style>'+CSS+'</style></head>')
        .replace(/(<body[^>]*>)([\s\S]*)<\/body>/,(t,abre,antes)=>abre+cuerpo+(antes.match(/<script[\s\S]*?<\/script>/g)||[]).join('')+'</body>');
    }
    return new Response(h,{headers:r.headers,status:r.status});
  }
};

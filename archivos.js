// archivos.js: ciudades en archivos con el mismo diseno de las demas. Envuelve marca.js
import base from './marca.js';

const DATOS='https://infopronto-maker.github.io/UNO/datos/co/';
const IMG='https://infopronto-maker.github.io/UNO/img/';
const APP='https://infopronto-maker.github.io/UNO/';
const CIUDADES={bucaramanga:'Bucaramanga'};
const PRINCIPALES=['Comida','Belleza','Salud','Tiendas','Servicios','Transporte'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const llano=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const clave=s=>llano(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

async function negocios(ciudad){
  const partes=await Promise.all('0123456789abcdef'.split('').map(async l=>{
    const q=await fetch(DATOS+ciudad+'/'+l+'.json',{cf:{cacheTtl:3600,cacheEverything:true}});
    if(q.status===404)return [];
    if(!q.ok)throw new Error('sin archivo');
    return q.json();
  }));
  return partes.flat().sort((a,b)=>a[1].localeCompare(b[1],'es'));
}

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
+'.cats{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cats a{display:flex;align-items:center;justify-content:center;height:72px;border-radius:20px;background:#eef8f0;color:#0b6b35;font-size:18px;font-weight:700;text-decoration:none;text-align:center}'
+'.cats.fotos a{height:120px;align-items:flex-end;padding:10px;color:#fff;background-size:cover;background-position:center;text-shadow:0 1px 4px #000}'
+'summary{list-style:none;text-align:center;color:#0b6b35;font-weight:700;padding:14px;cursor:pointer}summary::-webkit-details-marker{display:none}'
+'.neg{display:flex;align-items:center;gap:10px;padding:14px;margin-bottom:10px;border-radius:20px;box-shadow:0 3px 14px #00000014}'
+'.neg div{flex:1;min-width:0}.neg div a{display:block;color:#1d1d1f;text-decoration:none;font-weight:700;overflow-wrap:anywhere}.neg span{font-size:13px;color:#636366}'
+'.neg>a{padding:10px 14px;border-radius:22px;background:#1fae45;color:#fff;font-size:14px;font-weight:700;text-decoration:none}'
+'.pie{font-size:11px;color:#636366;text-align:center;margin-top:20px}'
+'.hueco{height:80px}.barra{position:fixed;left:0;right:0;bottom:0;display:flex;justify-content:space-around;max-width:440px;margin:0 auto;padding:10px 0 calc(10px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid #eee}'
+'.barra a{flex:1;text-align:center;font-size:12px;font-weight:600;color:#0b6b35;text-decoration:none}.barra b{display:block;font-size:20px}';

const lupa='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0b6b35" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>';
const marca='<a class="marca" href="/">UNO<i></i></a>';
const buscador=accion=>'<form action="'+accion+'">'+lupa+'<input name="q" type="search" placeholder="¿Qué busca hoy?" aria-label="Buscar"></form>';

function tarjeta(ciudad,f){
  const tipo=f[3]&&f[3]!=='Otros'?f[3]:f[2];
  const wa=/^3\d{9}$/.test(String(f[7]))?'<a href="https://wa.me/57'+f[7]+'">WhatsApp</a>':'';
  return '<div class="neg"><div><a href="/co/'+ciudad+'/'+f[0]+'">'+esc(f[1])+'</a><span>'+esc(tipo+(f[4]?' · '+f[4]:''))+'</span></div>'+wa+'</div>';
}

function pagina(ciudad,filas,u){
  const nombre=CIUDADES[ciudad];
  const ruta='/co/'+ciudad;
  const q=(u.searchParams.get('q')||'').trim().slice(0,60);
  const cat=u.searchParams.get('cat')||'';
  const sub=u.searchParams.get('sub')||'';
  const grupos={};
  filas.forEach(f=>{(grupos[f[2]]=grupos[f[2]]||[]).push(f)});
  const volver=a=>'<header><a class="volver" href="'+a+'" aria-label="Volver">‹</a>'+marca+'</header>';
  let titulo='Negocios en '+nombre,cuerpo;

  if(q){
    const hallados=filas.filter(f=>llano([f[1],f[2],f[3],f[4]].join(' ')).includes(llano(q)));
    titulo=q+' en '+nombre;
    cuerpo=volver(ruta)+'<h1>'+esc(q)+' <b>en '+nombre+'</b></h1>'+buscador(ruta)
      +'<p>'+hallados.length+' resultados</p>'+hallados.slice(0,200).map(f=>tarjeta(ciudad,f)).join('');
  }else if(grupos[cat]){
    const todas=grupos[cat];
    const subs=[...new Set(todas.map(f=>f[3]||'Otros'))];
    const base=ruta+'?cat='+encodeURIComponent(cat);
    titulo=(sub&&sub!=='todos'?sub:cat)+' en '+nombre;
    const cabeza=volver(sub?base:ruta)+'<h1>'+esc(sub&&sub!=='todos'?sub:cat)+' <b>en '+nombre+'</b></h1>'+buscador(ruta);
    if(!sub&&subs.length>1&&todas.length>60){
      cuerpo=cabeza+'<h2>¿Qué necesita?</h2><div class="cats fotos">'+subs.map(s=>
        '<a href="'+base+'&sub='+encodeURIComponent(s)+'" style="background-image:url('+IMG+clave(cat)+'-'+clave(s)+'.jpg),url('+IMG+clave(cat)+'.jpg),linear-gradient(135deg,#3f8f5a,#0b4f28)">'+esc(s)+'</a>').join('')
        +'</div><p style="text-align:center"><a href="'+base+'&sub=todos" style="color:#0b6b35;font-weight:700;text-decoration:none">Ver todos</a></p>';
    }else{
      const lista=sub&&sub!=='todos'?todas.filter(f=>(f[3]||'Otros')===sub):todas;
      cuerpo=cabeza+'<p>'+lista.length+' negocios</p>'+lista.map(f=>tarjeta(ciudad,f)).join('');
    }
  }else{
    const nombres=Object.keys(grupos).sort((a,b)=>grupos[b].length-grupos[a].length);
    const primeras=PRINCIPALES.filter(c=>grupos[c]);
    const otras=nombres.filter(c=>!primeras.includes(c));
    const casillas=a=>'<div class="cats">'+a.map(c=>'<a href="'+ruta+'?cat='+encodeURIComponent(c)+'">'+esc(c)+'</a>').join('')+'</div>';
    const conCel=filas.filter(f=>/^3\d{9}$/.test(String(f[7])));
    const dia=Math.floor((Date.now()-5*3600000)/86400000);
    const tres=conCel.length?[0,1,2].map(i=>conCel[(dia*37+i*97)%conCel.length]):[];
    cuerpo='<header>'+marca+'<a class="donde" href="/?todas=1">📍 '+nombre+', Colombia ▾</a></header>'
      +'<h1>Encuentre negocios <b>en '+nombre+'</b></h1>'+buscador(ruta)
      +'<div class="portada" style="background-image:url('+IMG+'ciudad-'+ciudad+'.jpg),linear-gradient(135deg,#dcefe1,#8cc79c)"></div>'
      +'<h2 id="categorias">¿Qué necesita?</h2>'+casillas(primeras)
      +(otras.length?'<details><summary>Ver todas</summary>'+casillas(otras)+'</details>':'')
      +(tres.length?'<h2>Descubra en '+nombre+'</h2>'+[...new Set(tres)].map(f=>tarjeta(ciudad,f)).join(''):'');
  }

  const canon=u.origin+ruta+(cat&&grupos[cat]?'?cat='+encodeURIComponent(cat)+(sub?'&sub='+encodeURIComponent(sub):''):'');
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
    +'<title>'+esc(titulo)+' · UNO</title><meta name="description" content="'+filas.length+' negocios en '+nombre+' con teléfono, dirección y WhatsApp.">'
    +'<link rel="canonical" href="'+esc(canon)+'"><style>'+CSS+'</style></head><body>'+cuerpo
    +'<p class="pie">UNO · Datos de fuente pública (Overture Maps), sin verificar</p><div class="hueco"></div>'
    +'<nav class="barra"><a href="/"><b>⌂</b>Inicio</a><a href="'+ruta+'#categorias"><b>▦</b>Categorías</a><a href="'+APP+'"><b>＋</b>Mi negocio</a></nav></body></html>';
}

export default {
  async fetch(req,env,ctx){
    const u=new URL(req.url);
    const ruta=u.pathname.toLowerCase().replace(/\/$/,'')||'/';
    if(req.method==='GET'){
      try{
        for(const c of Object.keys(CIUDADES)){
          if(ruta==='/co/'+c){
            return new Response(pagina(c,await negocios(c),u),{headers:{'Content-Type':'text/html; charset=utf-8'}});
          }
          if(ruta==='/sitemap-'+c+'.xml'){
            const dirs=[''].concat((await negocios(c)).map(f=>'/'+f[0]));
            return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
              +dirs.map(d=>'<url><loc>'+u.origin+'/co/'+c+d+'</loc></url>').join('')+'</urlset>',
              {headers:{'Content-Type':'application/xml; charset=utf-8'}});
          }
        }
      }catch(e){}
    }
    const res=await base.fetch(req,env,ctx);
    const esFicha=/^\/co\/[a-z0-9-]+\/[a-z0-9-]+$/.test(ruta);
    const esTodas=ruta==='/'&&u.searchParams.get('todas');
    if(req.method!=='GET'||res.status!==200||(!esTodas&&ruta!=='/robots.txt'&&!esFicha))return res;
    if(esFicha&&!(res.headers.get('Content-Type')||'').includes('text/html'))return res;
    const h=new Headers(res.headers);
    h.delete('Content-Length');
    let t=await res.text();
    if(ruta==='/robots.txt'){
      t+='\n'+Object.keys(CIUDADES).map(c=>'Sitemap: '+u.origin+'/sitemap-'+c+'.xml').join('\n')+'\n';
    }else if(esFicha){
      const m=t.match(/url\((https:\/\/infopronto-maker\.github\.io\/UNO\/img\/[^)]+)\),url\(([^)]+)\)/);
      if(m&&!t.includes('og:image')){
        const foto=m[1].endsWith('-otros.jpg')?m[2]:m[1];
        t=t.replace('</head>',()=>'<meta property="og:image" content="'+foto+'"><meta name="twitter:card" content="summary_large_image"></head>');
      }
    }else{
      for(const c of Object.keys(CIUDADES)){
        const total=(await negocios(c).catch(()=>[])).length;
        if(total)t=t.replace('<div class="lista">',m=>m+'<a href="/co/'+c+'">'+CIUDADES[c]+'<span>'+total+' negocios</span><i>›</i></a>');
      }
    }
    return new Response(t,{status:200,headers:h});
  }
};

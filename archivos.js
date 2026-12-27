// archivos.js: lista y sitemap de ciudades en archivos, y foto al compartir fichas. Envuelve marca.js
import base from './marca.js';

const DATOS='https://infopronto-maker.github.io/UNO/datos/co/';
const CIUDADES={bucaramanga:'Bucaramanga'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

async function negocios(ciudad){
  const partes=await Promise.all('0123456789abcdef'.split('').map(async l=>{
    const q=await fetch(DATOS+ciudad+'/'+l+'.json',{cf:{cacheTtl:3600,cacheEverything:true}});
    if(q.status===404)return [];
    if(!q.ok)throw new Error('sin archivo');
    return q.json();
  }));
  return partes.flat().sort((a,b)=>a[1].localeCompare(b[1],'es'));
}

function lista(ciudad,filas,origen){
  const nombre=CIUDADES[ciudad];
  const grupos={};
  filas.forEach(f=>{(grupos[f[2]]=grupos[f[2]]||[]).push(f)});
  const bloques=Object.keys(grupos).sort((a,b)=>grupos[b].length-grupos[a].length).map(c=>
    '<details><summary>'+esc(c)+' <small>'+grupos[c].length+'</small></summary>'
    +grupos[c].map(f=>'<a href="/co/'+ciudad+'/'+f[0]+'">'+esc(f[1])+'<small>'+esc((f[3]!=='Otros'?f[3]+' · ':'')+f[4])+'</small></a>').join('')
    +'</details>').join('');
  const titulo='Negocios en '+nombre;
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<title>'+titulo+' · UNO</title><meta name="description" content="'+filas.length+' negocios en '+nombre+' con teléfono, dirección y WhatsApp.">'
    +'<link rel="canonical" href="'+origen+'/co/'+ciudad+'">'
    +'<style>body{margin:0 auto;max-width:480px;padding:12px;background:#f5f5f7;color:#0a0a2a;font-family:-apple-system,sans-serif}'
    +'details{background:#fff;border-radius:18px;margin:10px 0;padding:4px 14px}summary{font-weight:700;font-size:18px;padding:12px 0}'
    +'details a{display:block;padding:10px 0;border-top:1px solid #eee;color:#0a0a2a;text-decoration:none}a small{display:block;color:#666}</style></head><body>'
    +'<p><a href="/">← UNO</a></p><h1>'+titulo+'</h1><p>'+filas.length+' negocios. Datos de fuente pública (Overture Maps), sin verificar.</p>'
    +bloques+'</body></html>';
}

export default {
  async fetch(req,env,ctx){
    const u=new URL(req.url);
    const ruta=u.pathname.toLowerCase().replace(/\/$/,'')||'/';
    if(req.method==='GET'){
      try{
        for(const c of Object.keys(CIUDADES)){
          if(ruta==='/co/'+c){
            return new Response(lista(c,await negocios(c),u.origin),{headers:{'Content-Type':'text/html; charset=utf-8'}});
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
    if(req.method!=='GET'||res.status!==200||(ruta!=='/'&&ruta!=='/robots.txt'&&!esFicha))return res;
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
      const enlaces=Object.keys(CIUDADES).map(c=>'<a href="/co/'+c+'">Negocios en '+CIUDADES[c]+'</a>').join(' · ');
      t=t.replace('</body>',()=>'<p style="text-align:center;margin:16px 0 90px">'+enlaces+'</p></body>');
    }
    return new Response(t,{status:200,headers:h});
  }
};

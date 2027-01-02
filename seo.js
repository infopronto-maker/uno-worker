// seo.js: robots, llms.txt, sitemap, IndexNow y JSON-LD de portada. Envuelve sin-crear.js
import base from './sin-crear.js';

const LLAVE='7f3c9a1e5b8d4062a4c1d9e8f0b2a637';
const CIUDADES=[['cali','Cali'],['bogota','Bogotá'],['medellin','Medellín'],['barranquilla','Barranquilla'],['cartagena','Cartagena'],['bucaramanga','Bucaramanga']];
const BOTS=['Googlebot','Bingbot','GPTBot','OAI-SearchBot','ChatGPT-User','ClaudeBot','PerplexityBot','Google-Extended'];

function texto(cuerpo,tipo){
  return new Response(cuerpo,{headers:{'Content-Type':(tipo||'text/plain')+'; charset=utf-8','Cache-Control':'public, max-age=3600'}});
}

function robots(B){
  return ['*'].concat(BOTS).map(b=>'User-agent: '+b).join('\n')+'\nAllow: /\nDisallow: /enviar\nDisallow: /soy-admin\n\nSitemap: '+B+'/sitemap.xml\n';
}

function llms(B){
  return '# UNO: Directorio Comercial Colombia\n\n'
  +'> Directorio estructurado de comercios locales en Colombia: nombre, categoría, dirección y contacto.\n\n'
  +'## Ciudades\n'+CIUDADES.map(c=>'- ['+c[1]+']('+B+'/co/'+c[0]+')').join('\n')
  +'\n\n## Datos en JSON\n'
  +'- Un negocio: agregue .json a la dirección de su ficha ('+B+'/co/{ciudad}/{negocio}.json).\n'
  +'- Una ciudad: '+B+'/co/{ciudad}.json (campo "verificado").\n\n'
  +'## Consulta rápida para agentes\n'
  +'1. Abra la lista JSON de la ciudad.\n'
  +'2. Filtre por categoría o nombre.\n'
  +'3. Abra el .json del negocio.\n'
  +'4. Entregue a la persona el enlace de "pagina_para_personas" y aclare si el dato no está verificado.\n\n'
  +'## Mapa del sitio\n- [Sitemap]('+B+'/sitemap.xml)\n';
}

async function avisar(u,urls){
  const q=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},
    body:JSON.stringify({host:u.host,key:LLAVE,keyLocation:u.origin+'/'+LLAVE+'.txt',urlList:urls})});
  return q.status;
}

export default {
  async fetch(req,env,ctx){
    const u=new URL(req.url),B=u.origin,p=u.pathname;
    if(req.method!=='GET')return base.fetch(req,env,ctx);
    if(p==='/robots.txt')return texto(robots(B));
    if(p==='/llms.txt')return texto(llms(B));
    if(p==='/'+LLAVE+'.txt')return texto(LLAVE);

    // Envio de una ciudad completa a IndexNow: /indexnow?ciudad=cali (solo su iPhone)
    if(p==='/indexnow'){
      if(!/(?:^|;\s*)uno_admin=[a-z0-9]+/.test(req.headers.get('Cookie')||''))return texto('No disponible');
      const c=(u.searchParams.get('ciudad')||'').replace(/[^a-z-]/g,'');
      let r=await base.fetch(new Request(B+'/co/'+c+'/sitemap.xml'),env,ctx);
      if(!r.ok)r=await base.fetch(new Request(B+'/sitemap-'+c+'.xml'),env,ctx);
      const urls=r.ok?[...(await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).slice(0,10000):[];
      if(!urls.length)return texto('No encontré fichas de esa ciudad.');
      const estado=await avisar(u,urls);
      return texto((estado===200||estado===202?'Enviado: ':'No se pudo (código '+estado+'): ')+urls.length+' direcciones de '+c);
    }

    const res=await base.fetch(req,env,ctx);
    if(res.status!==200)return res;

    if(p==='/sitemap.xml'){
      let xml=await res.clone().text();
      if(!xml.includes('<sitemapindex')||xml.includes('bucaramanga'))return res;
      for(const ruta of ['/co/bucaramanga/sitemap.xml','/sitemap-bucaramanga.xml']){
        const r=await base.fetch(new Request(B+ruta),env,ctx);
        if(r.ok&&(await r.text()).includes('<urlset')){
          return texto(xml.replace('</sitemapindex>','<sitemap><loc>'+B+ruta+'</loc></sitemap></sitemapindex>'),'application/xml');
        }
      }
      return res;
    }

    if(!(res.headers.get('Content-Type')||'').includes('text/html'))return res;

    // Ficha activada o editada por el dueno: avisar a IndexNow
    if(u.searchParams.has('dueno')){
      const html=await res.clone().text();
      if(html.includes('"activada":true'))ctx.waitUntil(avisar(u,[B+p]).catch(()=>{}));
      return res;
    }

    if(p==='/'){
      let html=await res.clone().text();
      if(html.includes('"WebSite"'))return res;
      const datos={'@context':'https://schema.org','@graph':[
        {'@type':'Organization','@id':B+'/#uno',name:'UNO',url:B+'/',areaServed:{'@type':'Country',name:'Colombia'}},
        {'@type':'WebSite','@id':B+'/#sitio',name:'UNO',alternateName:'Directorio Comercial Colombia',url:B+'/',inLanguage:'es-CO',publisher:{'@id':B+'/#uno'}}]};
      html=html.replace('</head>',()=>'<script type="application/ld+json">'+JSON.stringify(datos)+'</script></head>');
      const h=new Headers(res.headers);
      h.delete('Content-Length');
      return new Response(html,{status:200,headers:h});
    }
    return res;
  }
};

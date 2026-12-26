import base from './ciudad.js';

const BING='<meta name="msvalidate.01" content="1E0D2A741C040807FB2033630734515D" />';

const CSS='<style>a.logo{color:#0b6b35!important;font-size:34px;line-height:1;font-weight:800;letter-spacing:-1.5px;text-decoration:none}'
+'a.logo::after{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#5ccc33;margin-left:4px;vertical-align:top}'
+'.chips a.on{background:#0b6b35!important;color:#fff}a{color:#0b6b35}'
+'header{position:relative}.uh{text-align:center;min-height:38px;margin:0 0 10px}'
+'.uv{position:absolute;left:0;top:0;padding:0 10px;font-size:32px;line-height:36px;color:#0b6b35!important;text-decoration:none}</style>';

function anterior(u){
  const p=u.pathname.split('/').filter(Boolean);
  if(p.length===3)return '/'+p[0]+'/'+p[1];
  if(p.length===2){
    const cat=u.searchParams.get('cat');
    if(cat&&u.searchParams.get('sub'))return u.pathname+'?cat='+encodeURIComponent(cat);
    if(cat||u.searchParams.get('q'))return u.pathname;
  }
  return '/';
}

export default {
  async fetch(req,env,ctx){
    const r=await base.fetch(req,env,ctx);
    if(req.method!=='GET'||r.status!==200||!(r.headers.get('Content-Type')||'').includes('text/html'))return r;
    const u=new URL(req.url);
    let h=await r.text();
    const principal=u.pathname==='/'&&!u.searchParams.get('q')&&!u.searchParams.get('todas');
    if(!principal&&!h.includes('class="volver"')){
      const flecha='<a class="uv" aria-label="Volver" href="'+anterior(u).replace(/"/g,'%22')+'">‹</a>';
      const logo=/<a class="logo" href="\/">UNO<\/a>/;
      h=h.replace(/<a[^>]*>‹ (Volver|Categorías|Colombia)<\/a>( ·)?/g,'');
      if(logo.test(h))h=h.replace(logo,()=>'<header class="uh">'+flecha+'<a class="logo" href="/">UNO</a></header>');
      else if(h.includes('<header>'))h=h.replace('<header>',()=>'<header>'+flecha);
      else h=h.replace(/<body[^>]*>/,abre=>abre+'<header class="uh">'+flecha+'<a class="logo" href="/">UNO</a></header>');
    }
    const cabeceras=new Headers(r.headers);
    cabeceras.delete('Content-Length');
    return new Response(h.replace('</head>',()=>(principal?BING:'')+CSS+'</head>'),{status:r.status,headers:cabeceras});
  }
};

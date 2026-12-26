import base from './ciudad.js';

const CSS='<style>a.logo{color:#0b6b35!important;font-weight:800;letter-spacing:-1.5px;text-decoration:none}'
+'a.logo::after{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#5ccc33;margin-left:4px;vertical-align:top}'
+'.chips a.on{background:#0b6b35!important;color:#fff}a{color:#0b6b35}</style>';

export default {
  async fetch(req,env,ctx){
    const r=await base.fetch(req,env,ctx);
    if(req.method!=='GET'||r.status!==200||!(r.headers.get('Content-Type')||'').includes('text/html'))return r;
    const h=await r.text();
    const cabeceras=new Headers(r.headers);
    cabeceras.delete('Content-Length');
    return new Response(h.replace('</head>',()=>CSS+'</head>'),{status:r.status,headers:cabeceras});
  }
};

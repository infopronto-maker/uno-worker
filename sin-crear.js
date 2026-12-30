// sin-crear.js: quita los enlaces a la app antigua. Envuelve formulario.js
import base from './formulario.js';

const ENLACE=/<a\b[^>]*href="https:\/\/infopronto-maker\.github\.io\/UNO\/?(?:index\.html)?(?:[?#][^"]*)?"[^>]*>[\s\S]*?<\/a>/g;
const GRATIS=/<(p|small|div|span)\b[^>]*>\s*Es gratis\s*<\/\1>/g;

export default {
  async fetch(req,env,ctx){
    const res=await base.fetch(req,env,ctx);
    if(req.method!=='GET'||!(res.headers.get('Content-Type')||'').includes('text/html'))return res;
    const html=await res.clone().text();
    ENLACE.lastIndex=0;
    if(!ENLACE.test(html))return res;
    const h=new Headers(res.headers);
    h.delete('Content-Length');
    return new Response(html.replace(ENLACE,'').replace(GRATIS,''),{status:res.status,headers:h});
  }
};

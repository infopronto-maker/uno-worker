// sin-crear.js: quita los enlaces a la app antigua y sube el boton del dueno. Envuelve formulario.js
import base from './formulario.js';

const ENLACE=/<a\b[^>]*href="https:\/\/infopronto-maker\.github\.io\/UNO\/?(?:index\.html)?(?:[?#][^"]*)?"[^>]*>[\s\S]*?<\/a>/g;
const GRATIS=/<(p|small|div|span)\b[^>]*>\s*Es gratis\s*<\/\1>/g;

const DUENO=`<style>button.o-aviso{display:block;width:100%;box-sizing:border-box;border:0;border-radius:30px;background:#0f7a42;color:#fff;font:700 17px -apple-system,sans-serif;padding:16px;margin:0 0 10px;text-align:center}
#o-panel{margin:0 0 12px}</style>
<script>(function(){
var D=window.UNO;
if(!D||D.activada)return;
var av=document.querySelector('.o-aviso'),f=document.querySelector('.f'),p=document.getElementById('o-panel');
if(!av||!f||!p)return;
function buscar(){
  var l=document.querySelectorAll('button,a');
  for(var i=0;i<l.length;i++){if(l[i]!==av&&/activar mi ficha/i.test(l[i].textContent))return l[i]}
  return null;
}
if(!buscar())return;
var b=document.createElement('button');
b.type='button';b.className='o-aviso';b.textContent='¿Es su negocio? Actívelo gratis';
av.replaceWith(b);av=b;
f.before(p);
for(var n=f.nextElementSibling;n;n=n.nextElementSibling){
  if(/^(P|SMALL|FOOTER)$/.test(n.tagName))n.style.display='none';
}
function revisar(){
  var x=buscar();
  if(x&&x.style.display!=='none')x.style.display='none';
  var v=x?'':'none';
  if(av.style.display!==v)av.style.display=v;
}
av.onclick=function(){var x=buscar();if(x)x.click()};
new MutationObserver(revisar).observe(document.body,{childList:true,subtree:true});
revisar();
})()</script>`;

export default {
  async fetch(req,env,ctx){
    const res=await base.fetch(req,env,ctx);
    if(req.method!=='GET'||!(res.headers.get('Content-Type')||'').includes('text/html'))return res;
    let html=await res.clone().text();
    ENLACE.lastIndex=0;
    const enlace=ENLACE.test(html);
    const dueno=html.includes('window.UNO=');
    if(!enlace&&!dueno)return res;
    if(enlace)html=html.replace(ENLACE,'').replace(GRATIS,'');
    if(dueno)html=html.replace('</body>',()=>DUENO+'</body>');
    const h=new Headers(res.headers);
    h.delete('Content-Length');
    return new Response(html,{status:res.status,headers:h});
  }
};

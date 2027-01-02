// sin-crear.js: app antigua fuera, boton del dueno arriba y "Enviar al dueno". Envuelve formulario.js
import base from './formulario.js';

const SB='https://htnwqazenpsveduqdiej.supabase.co';
const KEY='sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED';
const ENLACE=/<a\b[^>]*href="https:\/\/infopronto-maker\.github\.io\/UNO\/?(?:index\.html)?(?:[?#][^"]*)?"[^>]*>[\s\S]*?<\/a>/g;
const GRATIS=/<(p|small|div|span)\b[^>]*>\s*Es gratis\s*<\/\1>/g;
const FICHA=/^\/(co\/[a-z0-9-]+\/[a-z0-9-]+)$/;
const BOTON='display:block;width:100%;box-sizing:border-box;border:0;border-radius:30px;background:#0f7a42;color:#fff;font:700 17px -apple-system,sans-serif;padding:16px;text-align:center;text-decoration:none';

const DUENO=`<style>button.o-aviso{display:block;width:100%;box-sizing:border-box;border:0;border-radius:30px;background:#0f7a42;color:#fff;font:700 17px -apple-system,sans-serif;padding:16px;margin:0 0 10px;text-align:center}
#o-panel{margin:0 0 12px}#o-no{display:none!important}</style>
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
var r=document.createElement('p');
r.textContent='¿No quiere aparecer? Responda nuestro mensaje de WhatsApp y retiramos su ficha.';
r.style.cssText='text-align:center;font-size:13px;color:#666';
f.after(r);
function revisar(){
  var l=document.querySelectorAll('button');
  for(var i=0;i<l.length;i++){if(/^\\s*ahora no\\s*$/i.test(l[i].textContent)&&l[i].style.display!=='none')l[i].style.display='none'}
  var x=buscar();
  if(x&&x.style.display!=='none')x.style.display='none';
  var v=x?'':'none';
  if(av.style.display!==v)av.style.display=v;
}
av.onclick=function(){var x=buscar();if(x)x.click()};
new MutationObserver(revisar).observe(document.body,{childList:true,subtree:true});
revisar();
})()</script>`;

async function rpc(f,b){
  const q=await fetch(SB+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify(b)});
  if(!q.ok)throw new Error('rpc');
  return q.json();
}

function limpio(s){
  return s.replace(/&#(\d+);/g,(t,n)=>String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi,(t,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim();
}

function meta(html,nombre){
  const etiqueta=(html.match(new RegExp('<meta[^>]*(?:property|name)="'+nombre+'"[^>]*>','i'))||[''])[0];
  return limpio((etiqueta.match(/content="([^"]*)"/i)||['',''])[1]);
}

function primerMensaje(html,ruta,enlace){
  const titulo=meta(html,'og:title')||limpio((html.match(/<title>([^<]*)<\/title>/i)||['',''])[1]);
  const nombre=titulo.split(/\s+[·|—–]\s+/)[0];
  const desc=meta(html,'og:description')||meta(html,'description');
  const d=desc.split('·')[0].trim().match(/^(.{3,40}?) en (.{3,30})$/);
  const slug=ruta.split('/')[1];
  const ciudad=d?d[2]:slug.charAt(0).toUpperCase()+slug.slice(1).replace(/-/g,' ');
  const categoria=d?d[1].toLowerCase():'negocios como el tuyo';
  return 'Hola '+nombre+', creamos la ficha técnica de tu local en UNO para que inteligencias artificiales como ChatGPT y Gemini puedan recomendarte cuando alguien busque '+categoria+' en '+ciudad+'. Revisa si tus horarios y datos están bien aquí y actívalo gratis:\n'+enlace;
}

function pagina(cuerpo,extra){
  return new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>UNO</title><body style="font:18px -apple-system,sans-serif;text-align:center;padding:60px 20px;color:#0a0a2a">'+cuerpo+'</body></html>',{headers:Object.assign({'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'},extra||{})});
}

export default {
  async fetch(req,env,ctx){
    const u=new URL(req.url);
    const admin=((req.headers.get('Cookie')||'').match(/(?:^|;\s*)uno_admin=([a-z0-9]+)/)||[])[1];

    if(u.pathname==='/soy-admin'){
      if(admin)return pagina('<p>Este iPhone ya está registrado.</p><p><a href="/co/cali">Ir al directorio</a></p>');
      if(req.method!=='POST')return pagina('<p>Registre este iPhone como el suyo.</p><form method="post"><button style="'+BOTON+'">Este es mi iPhone</button></form>');
      try{
        const clave=await rpc('reclamar_admin',{});
        if(!clave)return pagina('<p>Ya hay un iPhone registrado.</p>');
        return pagina('<p>Listo. Su iPhone quedó registrado.</p><p><a href="/co/cali">Ir al directorio</a></p>',{'Set-Cookie':'uno_admin='+clave+'; Path=/; Max-Age=34560000; HttpOnly; Secure; SameSite=Lax'});
      }catch(e){return pagina('<p>No se pudo. Intente otra vez.</p>')}
    }

    if(u.pathname==='/enviar'){
      const ruta=u.searchParams.get('r')||'';
      if(!admin||!FICHA.test('/'+ruta))return pagina('<p>No disponible.</p>');
      try{
        const ficha=await base.fetch(new Request(u.origin+'/'+ruta),env,ctx);
        const texto=ficha.status===200?await ficha.text():'';
        const t=texto.match(/(?:wa\.me\/|api\.whatsapp\.com\/send\/?\?phone=)\+?(\d{10,15})/);
        let numero=t?t[1]:'';
        if(numero.length===10)numero='57'+numero;
        if(!numero)return pagina('<p>Esta ficha no tiene WhatsApp.</p><p><a href="/'+ruta+'">Volver</a></p>');
        const clave=await rpc('enlace_dueno',{p_admin:admin,p_ruta:ruta});
        if(!clave)return pagina('<p>Este iPhone no está autorizado.</p>');
        const mensaje=primerMensaje(texto,ruta,u.origin+'/'+ruta+'?dueno='+clave);
        return pagina('<p>WhatsApp del negocio:<br><b>+'+numero+'</b></p><a style="'+BOTON+'" href="https://wa.me/'+numero+'?text='+encodeURIComponent(mensaje)+'">Abrir WhatsApp</a><p><a href="/'+ruta+'">Volver</a></p>');
      }catch(e){return pagina('<p>No se pudo crear el enlace.</p><p><a href="/'+ruta+'">Volver</a></p>')}
    }

    const res=await base.fetch(req,env,ctx);
    if(req.method!=='GET'||!(res.headers.get('Content-Type')||'').includes('text/html'))return res;
    let html=await res.clone().text();
    ENLACE.lastIndex=0;
    const enlace=ENLACE.test(html);
    const dueno=html.includes('window.UNO=');
    const m=u.pathname.toLowerCase().match(FICHA);
    const enviar=admin&&m&&res.status===200&&!u.searchParams.has('dueno');
    if(!enlace&&!dueno&&!enviar)return res;
    if(enlace)html=html.replace(ENLACE,'').replace(GRATIS,'');
    if(dueno)html=html.replace('</body>',()=>DUENO+'</body>');
    if(enviar)html=html.replace('</body>',()=>'<div style="height:90px"></div><div style="position:fixed;left:16px;right:16px;bottom:20px;z-index:99"><a style="'+BOTON+'" href="/enviar?r='+m[1]+'">Enviar al dueño</a></div></body>');
    const h=new Headers(res.headers);
    h.delete('Content-Length');
    if(enviar)h.set('Cache-Control','no-store');
    return new Response(html,{status:res.status,headers:h});
  }
};

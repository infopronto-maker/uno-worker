// formulario.js: editar la ficha en tres pasos, con direccion y telefono. Envuelve abierto.js
import base from './abierto.js';

const SB='https://htnwqazenpsveduqdiej.supabase.co';
const KEY='sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED';
const FICHA=/^\/(co\/[a-z0-9-]+\/[a-z0-9-]+)(\.json)?$/;

const JS=String.raw`<style>
#fm{position:fixed;inset:0;z-index:1000;background:#fff;color:#0a0a2a;display:flex;flex-direction:column;font:16px -apple-system,sans-serif;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}
#fm [hidden]{display:none!important}
#fm header{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;font-weight:700}
#fm main{flex:1;overflow-y:auto;padding:0 20px 20px;max-width:480px;width:100%;margin:0 auto;box-sizing:border-box}
#fm h2{font-size:26px;margin:4px 0 16px}
#fm label{display:block;font-weight:600;margin-bottom:14px}
#fm input,#fm select{display:block;width:100%;box-sizing:border-box;font:16px -apple-system,sans-serif;padding:13px;margin-top:6px;border-radius:14px;border:1px solid #ccc;background:#fff;color:#0a0a2a}
#fm input[type=file]{position:absolute;opacity:0;width:1px;height:1px}
#fm .caja{display:grid;place-items:center;margin-top:6px;border:2px dashed #bbb;color:#0f7a42;background:center/cover no-repeat;overflow:hidden}
#fm .ancha{aspect-ratio:16/9;border-radius:18px}
#fm .redonda{width:130px;height:130px;border-radius:50%}
#fm footer{display:flex;gap:10px;padding:12px 20px;max-width:480px;width:100%;margin:0 auto;box-sizing:border-box}
#fm button{font:700 17px -apple-system,sans-serif;border-radius:30px;border:1px solid #ccc;background:#fff;color:#0a0a2a;padding:14px 20px}
#fm footer button{flex:1}
#fm footer .si{background:#0f7a42;border-color:#0f7a42;color:#fff}
#fm-msg{color:#b00020;min-height:20px;text-align:center;margin:0 20px}
</style><script>(function(){
var D=window.UNO;
var HORAS=['6 a. m.','7 a. m.','8 a. m.','9 a. m.','10 a. m.','11 a. m.','12 m.','1 p. m.','2 p. m.','3 p. m.','4 p. m.','5 p. m.','6 p. m.','7 p. m.','8 p. m.','9 p. m.','10 p. m.','11 p. m.'];
var REDES=[['fb','Facebook',/(^|\.)(facebook\.com|fb\.com)$/],['ig','Instagram',/(^|\.)instagram\.com$/],['tt','TikTok',/(^|\.)tiktok\.com$/],['yt','YouTube',/(^|\.)(youtube\.com|youtu\.be)$/]];
function rpc(f,b){return fetch(D.sb+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:D.key,Authorization:'Bearer '+D.key,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function achicar(file,w,h,llenar,max,listo){
  var r=new FileReader();
  r.onload=function(){var im=new Image();im.onload=function(){
    var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,w,h);
    var s=(llenar?Math.max:Math.min)(w/im.width,h/im.height);
    x.drawImage(im,(w-im.width*s)/2,(h-im.height*s)/2,im.width*s,im.height*s);
    var q=0.8,d=c.toDataURL('image/jpeg',q);
    while(d.length>max&&q>0.3){q-=0.1;d=c.toDataURL('image/jpeg',q)}
    listo(d)};
    im.src=r.result};
  r.readAsDataURL(file);
}
function sel(i,t,ops){return '<label>'+t+'<select id="'+i+'"><option value="">Elegir</option>'+ops.map(function(o){return '<option>'+o+'</option>'}).join('')+'</select></label>'}
function actual(nombre){
  var m=document.body.innerText.match(new RegExp(nombre+':\\s*([^\\n]+)'));
  return m?m[1].trim():'';
}
function abrir(){
  var dir0=actual('Dirección'),tel0=actual('Teléfono');
  var fotos={portada:'',logo:''},paso=1,v=document.createElement('div');v.id='fm';
  v.innerHTML='<header><span id="fm-n"></span><button id="fm-x">Cerrar</button></header><main>'
  +'<section id="fm-1"><h2>Sus fotos</h2><label>Portada (horizontal)<span class="caja ancha" id="c-portada">Tocar para elegir</span><input type="file" accept="image/*" id="f-portada"></label><label>Logo<span class="caja redonda" id="c-logo">Elegir</span><input type="file" accept="image/*" id="f-logo"></label></section>'
  +'<section id="fm-2" hidden><h2>Horario y datos</h2>'+sel('h-d','Días de atención',['Lun a vie','Lun a sáb','Todos los días'])+sel('h-a','Abre',HORAS)+sel('h-c','Cierra',HORAS)
  +'<label>Dirección<input id="d-dir" maxlength="120"></label><label>Teléfono para llamadas<input id="d-tel" inputmode="tel" maxlength="17"></label></section>'
  +'<section id="fm-3" hidden><h2>Sus redes</h2><p>Abra su perfil, copie el enlace y péguelo aquí.</p>'+REDES.map(function(r){return '<label>'+r[1]+'<input id="r-'+r[0]+'" inputmode="url" autocapitalize="off" placeholder="Pegue el enlace"></label>'}).join('')+'</section>'
  +'</main><p id="fm-msg"></p><footer><button id="fm-a">Atrás</button><button class="si" id="fm-s"></button></footer>';
  document.body.appendChild(v);document.body.style.overflow='hidden';
  function $(i){return document.getElementById(i)}
  $('d-dir').value=dir0;$('d-tel').value=tel0;
  function ver(k,d){var c=$('c-'+k);c.style.backgroundImage='url('+d+')';c.textContent=''}
  function mostrar(){
    for(var i=1;i<4;i++)$('fm-'+i).hidden=i!==paso;
    $('fm-n').textContent='Paso '+paso+' de 3';$('fm-a').hidden=paso===1;
    $('fm-s').textContent=paso===3?'Publicar':'Siguiente';$('fm-msg').textContent='';
  }
  function horario(){
    var h=[$('h-d').value,$('h-a').value,$('h-c').value],n=h.filter(Boolean).length;
    if(!n)return '';
    return n<3?null:h[0]+', '+h[1]+' a '+h[2];
  }
  function cambio(i,antes){var t=$(i).value.replace(/["\\<>]/g,'').trim();return t===antes?'':t}
  $('f-portada').onchange=function(e){var f=e.target.files[0];if(f)achicar(f,1000,563,true,250000,function(d){fotos.portada=d;ver('portada',d)})};
  $('f-logo').onchange=function(e){var f=e.target.files[0];if(f)achicar(f,256,256,false,80000,function(d){fotos.logo=d;ver('logo',d)})};
  $('fm-x').onclick=function(){v.remove();document.body.style.overflow=''};
  $('fm-a').onclick=function(){paso--;mostrar()};
  $('fm-s').onclick=function(){
    var h=horario(),dir=cambio('d-dir',dir0),tel=cambio('d-tel',tel0);
    if(paso===2&&h===null){$('fm-msg').textContent='Complete días, abre y cierra.';return}
    if(paso===2&&tel&&!/^\+?[0-9 ]{7,17}$/.test(tel)){$('fm-msg').textContent='Revise el teléfono: solo números.';return}
    if(paso<3){paso++;mostrar();return}
    var b={p_ruta:D.ruta,p_clave:D.clave,p_portada:fotos.portada,p_logo:fotos.logo,p_horario:h||''};
    for(var i=0;i<REDES.length;i++){
      var r=REDES[i],t=$('r-'+r[0]).value.trim(),u=null;
      if(t){try{u=new URL(/^https?:\/\//i.test(t)?t:'https://'+t);u.protocol='https:'}catch(e){}
        if(!u||!r[2].test(u.hostname)||u.pathname.length<2){$('fm-msg').textContent='Revise el enlace de '+r[1]+'.';return}}
      b['p_'+r[0]]=u?u.href:'';
    }
    var s=$('fm-s');s.disabled=true;$('fm-msg').textContent='Publicando...';
    rpc('activar',b).then(function(ok){
      if(!ok)throw 0;
      if(!dir&&!tel)return true;
      return rpc('corregir_datos',{p_ruta:D.ruta,p_clave:D.clave,p_direccion:dir,p_telefono:tel});
    }).then(function(ok){if(!ok)throw 0;location.replace(location.pathname+'?dueno='+D.clave)}).catch(function(){s.disabled=false;$('fm-msg').textContent='No se pudo publicar. Intente otra vez.'});
  };
  mostrar();
  rpc('ver_activacion',{p_ruta:D.ruta,p_clave:D.clave}).then(function(a){
    if(!a||!v.isConnected)return;
    if(a.portada&&!fotos.portada)ver('portada',a.portada);
    if(a.logo&&!fotos.logo)ver('logo',a.logo);
    if(a.horario){var p=a.horario.split(', '),q=(p[1]||'').split(' a ');$('h-d').value=p[0];$('h-a').value=q[0];$('h-c').value=q[1]}
    REDES.forEach(function(r){if(a[r[0]])$('r-'+r[0]).value=a[r[0]]});
  }).catch(function(){});
}
document.addEventListener('click',function(e){
  if(e.target.closest('#o-si,#o-ed')){e.preventDefault();e.stopPropagation();abrir()}
},true);
})()</script>`;

async function verDatos(ruta){
  try{
    const q=await fetch(SB+'/rest/v1/rpc/ver_datos',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_ruta:ruta})});
    return q.ok?await q.json():null;
  }catch(e){return null}
}

function corregir(html,d){
  const mDir=d.direccion&&html.match(/Dirección:\s*(?:<\/[a-z]+>)?\s*([^<]+)/);
  if(mDir){
    const viejo=mDir[1].trim(),i=viejo.lastIndexOf(', ');
    const calle=i>0?viejo.slice(0,i):viejo,ciudad=i>0?viejo.slice(i+2):'';
    let nueva=d.direccion.replace(/["\\<>]/g,'').trim();
    if(ciudad&&nueva.endsWith(', '+ciudad))nueva=nueva.slice(0,-(ciudad.length+2));
    if(calle.length>5&&nueva&&nueva!==calle){
      const destino=encodeURIComponent((nueva+' '+ciudad).trim());
      html=html.split(calle).join(nueva)
        .split(encodeURIComponent(calle)).join(encodeURIComponent(nueva))
        .replace(/query=-?\d+\.\d+%2C-?\d+\.\d+/g,()=>'query='+destino);
    }
  }
  if(d.telefono){
    let n=d.telefono.replace(/[^0-9+]/g,'');
    if(n.length===10)n='+57'+n;
    html=html.replace(/(Teléfono:\s*(?:<\/[a-z]+>)?\s*)[^<]+/,(t,a)=>a+d.telefono)
      .replace(/href="tel:[^"]*"/g,()=>'href="tel:'+n+'"')
      .replace(/"telephone":"[^"]*"/g,()=>'"telephone":"'+n+'"');
  }
  return html;
}

export default {
  async fetch(req,env,ctx){
    const res=await base.fetch(req,env,ctx);
    const u=new URL(req.url);
    const m=u.pathname.toLowerCase().match(FICHA);
    if(req.method!=='GET'||res.status!==200||!m)return res;
    const d=await verDatos(m[1]);
    const hayDatos=d&&(d.direccion||d.telefono);
    const h=new Headers(res.headers);
    h.delete('Content-Length');
    if(m[2]){
      if(!hayDatos)return res;
      const j=await res.clone().json();
      if(d.direccion)j.direccion=d.direccion;
      if(d.telefono)j.telefono=d.telefono;
      return new Response(JSON.stringify(j,null,2),{status:200,headers:h});
    }
    if(!(res.headers.get('Content-Type')||'').includes('text/html'))return res;
    let html=await res.clone().text();
    const dueno=u.searchParams.has('dueno')&&html.includes('window.UNO=');
    if(!hayDatos&&!dueno)return res;
    if(hayDatos)html=corregir(html,d);
    if(dueno)html=html.replace('</body>',()=>JS+'</body>');
    return new Response(html,{status:200,headers:h});
  }
};

// activar.js: activacion de fichas por el dueno. Envuelve archivos.js
import base from './archivos.js';

const SB='https://htnwqazenpsveduqdiej.supabase.co';
const KEY='sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const REDES={fb:['facebook','Facebook'],ig:['instagram','Instagram'],yt:['youtube','YouTube'],tt:['tiktok','TikTok']};

async function ver(ruta,clave){
  try{
    const q=await fetch(SB+'/rest/v1/rpc/ver_activacion',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_ruta:ruta,p_clave:clave})});
    return q.ok?await q.json():null;
  }catch(e){return null}
}

function aplicar(html,a){
  if(a.portada)html=html
    .replace(/(<div class="f-tapa" style="background-image:)[^"]*(">)(<small>Imagen ilustrativa<\/small>)?/,(t,i,f)=>i+'url('+a.portada+')'+f)
    .replace(/\s*La imagen es de referencia, no es del local\./g,'');
  if(a.logo)html=html.replace(/<div class="f-logo">[^<]*<\/div>/,()=>'<img class="f-logo" alt="Logo" style="object-fit:cover;display:block" src="'+a.logo+'">');
  if(a.horario)html=html.replace(/Horario: [^<]*/,()=>'Horario: '+esc(a.horario)).replace('<span class="f-estado">Sin dato</span>','');
  for(const k in REDES){
    if(!a[k])continue;
    const patron=new RegExp('<(?:a|button)[^>]*class="f-red[^"]*"[^>]*>(<i class="f-i f-'+REDES[k][0]+'">[\\s\\S]*?</i>[^<]*)</(?:a|button)>');
    html=html.replace(patron,(t,dentro)=>'<a class="f-red" href="'+esc(a[k])+'">'+dentro+'</a>');
  }
  return html.replace(/Datos de fuente pública, sin verificar/g,'Actualizado por el negocio');
}

const CSS='<style>.o-aviso{background:#e4f4ea;color:#0a0a2a;border-radius:18px;padding:14px 16px;margin:0 0 10px;font-weight:700;text-align:center}'
+'#o-panel{margin:14px 0;display:grid;gap:10px;color:#0a0a2a;font:16px -apple-system,sans-serif}'
+'#o-panel button,#o-panel input,#o-panel select{width:100%;box-sizing:border-box;font:inherit;border-radius:14px;border:1px solid #ccc;background:#fff;color:#0a0a2a;padding:13px;margin-top:4px}'
+'#o-panel button{border-radius:30px;font-weight:700}#o-panel .o-si{background:#0f7a42;border-color:#0f7a42;color:#fff}'
+'#o-panel label{display:block;font-weight:600}#o-msg{text-align:center;color:#b00020;min-height:20px}'
+'.f-red.f-no{opacity:.45}.f-red.f-no::after{content:"No disponible aún";font-size:10px}</style>';

const JS=String.raw`<script>(function(){
var D=window.UNO,p=document.getElementById('o-panel');
history.replaceState(null,'',location.pathname);
function $(i){return document.getElementById(i)}
function on(i,f){$(i).onclick=f}
function rpc(f,b){return fetch(D.sb+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:D.key,Authorization:'Bearer '+D.key,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function volver(){location.replace(location.pathname+'?dueno='+D.clave)}
function inicio(){
  if(D.activada){
    p.innerHTML='<button class="o-si" id="o-sh">Compartir mi ficha</button><button id="o-ed">Editar</button><p id="o-msg"></p>';
    on('o-ed',form);
    on('o-sh',function(){var u=location.origin+location.pathname;if(navigator.share)navigator.share({url:u}).catch(function(){});else navigator.clipboard.writeText(u).then(function(){$('o-msg').textContent='Enlace copiado'})});
  }else{
    p.innerHTML='<button class="o-si" id="o-si">Activar mi ficha</button><button id="o-no">Ahora no</button>';
    on('o-si',form);on('o-no',luego);
  }
}
function luego(){
  p.innerHTML='<b>Gracias. ¿Qué prefiere?</b><button id="o-de">Dejarla como está</button><button id="o-bo">Borrarla</button>';
  on('o-de',function(){p.innerHTML='<p>Su ficha sigue publicada. Puede activarla después desde el mismo enlace.</p>'});
  on('o-bo',function(){
    p.innerHTML='<b>¿Seguro que quiere borrar la ficha?</b><button id="o-ok">Sí, borrarla</button><button class="o-si" id="o-vo">No, dejarla</button><p id="o-msg"></p>';
    on('o-vo',inicio);
    on('o-ok',function(){rpc('retirar',{p_ruta:D.ruta,p_clave:D.clave}).then(function(ok){if(!ok)throw 0;volver()}).catch(function(){$('o-msg').textContent='No se pudo. Intente otra vez.'})});
  });
}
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
    im.onerror=function(){$('o-msg').textContent='No se pudo leer la foto.'};
    im.src=r.result};
  r.readAsDataURL(file);
}
function sel(i,t,ops){return '<label>'+t+'<select id="'+i+'"><option value="">Elegir</option>'+ops.map(function(o){return '<option>'+o+'</option>'}).join('')+'</select></label>'}
function form(){
  var fotos={portada:'',logo:''};
  var horas=['6 a. m.','7 a. m.','8 a. m.','9 a. m.','10 a. m.','11 a. m.','12 m.','1 p. m.','2 p. m.','3 p. m.','4 p. m.','5 p. m.','6 p. m.','7 p. m.','8 p. m.','9 p. m.','10 p. m.','11 p. m.'];
  var redes=[['fb','Facebook',/(^|\.)(facebook\.com|fb\.com)$/],['ig','Instagram',/(^|\.)instagram\.com$/],['tt','TikTok',/(^|\.)tiktok\.com$/],['yt','YouTube',/(^|\.)(youtube\.com|youtu\.be)$/]];
  p.innerHTML='<b>Active su ficha. Deje vacío lo que no quiera cambiar.</b>'
  +'<label>1. Foto de portada (horizontal)<input type="file" accept="image/*" id="o-portada"></label>'
  +'<label>2. Logo<input type="file" accept="image/*" id="o-logo"></label>'
  +sel('o-dias','Días de atención',['Lun a vie','Lun a sáb','Todos los días'])+sel('o-ab','Abre',horas)+sel('o-ci','Cierra',horas)
  +redes.map(function(r){return '<label>'+r[1]+'<input id="o-'+r[0]+'" inputmode="url" placeholder="Pegue el enlace de '+r[1]+'"></label>'}).join('')
  +'<p id="o-msg"></p><button class="o-si" id="o-pub">Publicar</button><button id="o-vo">Volver</button>';
  $('o-portada').onchange=function(e){var f=e.target.files[0];if(f)achicar(f,1000,563,true,250000,function(d){fotos.portada=d})};
  $('o-logo').onchange=function(e){var f=e.target.files[0];if(f)achicar(f,256,256,false,80000,function(d){fotos.logo=d})};
  on('o-vo',inicio);
  on('o-pub',function(){
    var msg=$('o-msg'),b={p_ruta:D.ruta,p_clave:D.clave,p_portada:fotos.portada,p_logo:fotos.logo};
    var h=[$('o-dias').value,$('o-ab').value,$('o-ci').value],n=h.filter(Boolean).length;
    if(n&&n<3){msg.textContent='Complete el horario: días, abre y cierra.';return}
    b.p_horario=n?h[0]+', '+h[1]+' a '+h[2]:'';
    for(var i=0;i<redes.length;i++){
      var r=redes[i],v=$('o-'+r[0]).value.trim(),u=null;
      if(v){try{u=new URL(/^https?:\/\//i.test(v)?v:'https://'+v);u.protocol='https:'}catch(e){}
        if(!u||!r[2].test(u.hostname)||u.pathname.length<2){msg.textContent='Revise el enlace de '+r[1]+'. Debe ser el de su perfil.';return}}
      b['p_'+r[0]]=u?u.href:'';
    }
    var boton=$('o-pub');boton.disabled=true;msg.textContent='Publicando...';
    rpc('activar',b).then(function(ok){if(!ok)throw 0;volver()}).catch(function(){boton.disabled=false;msg.textContent='No se pudo publicar. Intente otra vez.'});
  });
}
inicio();
})()</script>`;

export default {
  async fetch(req,env,ctx){
    const u=new URL(req.url);
    const m=u.pathname.toLowerCase().match(/^\/(co\/[a-z0-9-]+\/[a-z0-9-]+)(\.json)?$/);
    if(!m||req.method!=='GET')return base.fetch(req,env,ctx);
    const ruta=m[1];
    const clave=(u.searchParams.get('dueno')||'').replace(/[^a-z0-9]/g,'').slice(0,40);
    const a=await ver(ruta,clave);
    if(a&&a.retirada)return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><p style="font:18px sans-serif;text-align:center;margin-top:80px">Esta ficha fue retirada.</p>',{status:410,headers:{'Content-Type':'text/html; charset=utf-8'}});
    const res=await base.fetch(req,env,ctx);
    if(!a||res.status!==200||!(a.activada||a.dueno))return res;
    const h=new Headers(res.headers);
    h.delete('Content-Length');
    if(m[2]){
      if(!a.activada)return res;
      const j=await res.clone().json();
      j.estado='Actualizado por el negocio';
      if(a.horario)j.horario=a.horario;
      for(const k in REDES)if(a[k]){j.redes=j.redes||{};j.redes[REDES[k][0]]=a[k]}
      return new Response(JSON.stringify(j,null,2),{status:200,headers:h});
    }
    let html=await res.text();
    if(a.activada)html=aplicar(html,a);
    if(a.dueno){
      const datos=JSON.stringify({sb:SB,key:KEY,ruta:ruta,clave:clave,activada:a.activada});
      const aviso=a.activada?'Su ficha está activada':'¿Es su negocio? Complétela gratis';
      html=html
        .replace('</head>',()=>'<meta name="robots" content="noindex">'+CSS+'</head>')
        .replace('<div class="f">',()=>'<div class="o-aviso">'+aviso+'</div><div class="f">')
        .replace('</body>',()=>'<div id="o-panel"></div><script>window.UNO='+datos+'</script>'+JS+'</body>');
      h.set('Cache-Control','no-store');
      h.set('Referrer-Policy','no-referrer');
    }
    return new Response(html,{status:200,headers:h});
  }
};

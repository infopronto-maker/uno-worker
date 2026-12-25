// ficha.js: diseño nuevo de la ficha. Envuelve google.js
import base from './google.js';

const SB='https://htnwqazenpsveduqdiej.supabase.co';
const KEY='sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED';
const IMG='https://infopronto-maker.github.io/UNO/img/';
const ICON='https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clave=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

function url(v,pre){
  v=String(v||'').trim();
  if(!v)return '';
  if(/^https?:\/\//i.test(v))return v.replace(/^http:/i,'https:');
  return pre+v.replace('@','');
}
function celular(l){
  for(const t of (l.telefonos||[])){
    const d=String(t).replace(/\D/g,'');
    if(/^(57)?3\d{9}$/.test(d))return '57'+d.slice(-10);
  }
  return '';
}
const enlace=(u,clase,dentro)=>u
  ?'<a class="'+clase+'" href="'+esc(u)+'">'+dentro+'</a>'
  :'<button type="button" class="'+clase+' f-no">'+dentro+'</button>';
const icono=n=>'<i class="f-i f-'+n+'"><s style="-webkit-mask-image:url('+ICON+n+'.svg);mask-image:url('+ICON+n+'.svg)"></s></i>';

const CSS='body{padding:10px 12px;max-width:480px}'
+'.f{background:#fff;border-radius:26px;overflow:hidden;box-shadow:0 4px 20px #0001;padding-bottom:12px}'
+'.f-tapa{position:relative;height:clamp(130px,24vh,220px);background-size:cover;background-position:center}'
+'.f-tapa small{position:absolute;right:10px;bottom:8px;color:#fff;font-size:11px;text-shadow:0 1px 3px #000}'
+'.f-share{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:#fff;color:#0a0a2a;display:grid;place-items:center}'
+'.f-logo{position:relative;width:96px;height:96px;margin:-48px 0 0 16px;border-radius:50%;border:4px solid #fff;background:#ffcc00;color:#0a0a2a;display:grid;place-items:center;font-size:34px;font-weight:900}'
+'.f h1{font-size:28px;margin:6px 16px 0}.f-tipo{margin:0 16px;font-size:17px;color:#444}'
+'.f-datos{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:8px 16px;font-size:14px}'
+'.f-estado{background:#eee;color:#666;border-radius:20px;padding:4px 12px;font-weight:700}.f-estrella{color:#ffbf00;font-size:22px}'
+'.f-redes{display:grid;grid-template-columns:repeat(4,1fr);margin:0 12px 10px;padding:10px 0;border-radius:22px;box-shadow:0 3px 14px #0002}'
+'.f-red{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;padding:0;font:13px -apple-system,sans-serif;color:#0a0a2a;text-decoration:none}'
+'.f-i{display:grid;place-items:center;width:44px;height:44px;border-radius:50%}'
+'.f-i s{width:26px;height:26px;background:#fff;-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}'
+'.f-facebook{background:#1877f2}.f-instagram{background:linear-gradient(45deg,#feda75,#d62976,#4f5bd5)}.f-youtube{background:#f00}.f-tiktok{background:#000}.f-whatsapp{width:26px;height:26px}'
+'.f-btn{display:flex;gap:8px;align-items:center;justify-content:center;width:calc(100% - 24px);margin:8px 12px 0;padding:13px;border:0;border-radius:30px;background:#fff;color:#0a0a2a;font:700 17px -apple-system,sans-serif;text-decoration:none;box-shadow:0 3px 12px #0002}'
+'.f-wa{background:#22b14c;color:#fff}'
+'.f-aviso{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0a0a2a;color:#fff;padding:10px 18px;border-radius:30px;font-size:14px;white-space:nowrap}';

const JS='<script>document.addEventListener("click",function(e){'
+'function aviso(t){var d=document.createElement("div");d.className="f-aviso";d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},1800)}'
+'if(e.target.closest(".f-no"))aviso("Aún no disponible");'
+'if(e.target.closest(".f-share")){if(navigator.share)navigator.share({title:document.title,url:location.href}).catch(function(){});else navigator.clipboard.writeText(location.href).then(function(){aviso("Enlace copiado")})}'
+'})</script>';

function ficha(l){
  const r=l.redes||{};
  const tipo=l.subcategoria&&l.subcategoria!=='Otros'?l.subcategoria:l.categoria;
  const cel=celular(l);
  const fijo=String((l.telefonos||[])[0]||'').replace(/[^\d+]/g,'');
  const wa=url(r.wa,'https://wa.me/')||(cel?'https://wa.me/'+cel:'');
  const tel=cel?'tel:+'+cel:(fijo?'tel:'+fijo:'');
  const donde=l.lat!=null&&l.lng!=null?l.lat+','+l.lng:(l.direccion?l.direccion+', '+l.ciudad:'');
  const mapa=donde?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(donde):'';
  const fondo=['url('+IMG+clave(l.categoria)+'-'+clave(l.subcategoria)+'.jpg)','url('+IMG+clave(l.categoria)+'.jpg)','linear-gradient(135deg,#8d99ae,#2b2d42)'].join(',');
  const iniciales=String(l.nombre).split(/\s+/).filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase();
  const redes=[['facebook','Facebook',url(r.fb,'https://facebook.com/')],['instagram','Instagram',url(r.ig,'https://instagram.com/')],['youtube','YouTube',url(r.yt,'https://youtube.com/@')],['tiktok','TikTok',url(r.tt,'https://tiktok.com/@')]];
  return '<div class="f"><div class="f-tapa" style="background-image:'+fondo+'"><small>Imagen ilustrativa</small>'
    +'<button type="button" class="f-share" aria-label="Compartir"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4.2M8.6 13.4l6.8 4.2"/></svg></button></div>'
    +'<div class="f-logo">'+esc(iniciales)+'</div>'
    +'<h1>'+esc(l.nombre)+(l.estado==='verificado_fuentes'?' <span style="color:#14b866">✔</span>':'')+'</h1>'
    +'<p class="f-tipo">'+esc(tipo)+'</p>'
    +'<div class="f-datos"><span class="f-estado">Sin dato</span><span>🕒 Horario: 0</span><span class="f-estrella">★</span></div>'
    +'<div class="f-redes">'+redes.map(x=>enlace(x[2],'f-red',icono(x[0])+x[1])).join('')+'</div>'
    +enlace(wa,'f-btn f-wa','<s class="f-whatsapp" style="background:#fff;-webkit-mask:url('+ICON+'whatsapp.svg) center/contain no-repeat;mask:url('+ICON+'whatsapp.svg) center/contain no-repeat"></s>WhatsApp')
    +enlace(mapa,'f-btn','Cómo llegar')
    +enlace(tel,'f-btn','Llamar')
    +'</div>';
}

export default {
  async fetch(req,env,ctx){
    const res=await base.fetch(req,env,ctx);
    const p=new URL(req.url).pathname.toLowerCase().split('/').filter(Boolean);
    if(req.method!=='GET'||res.status!==200||p.length!==3||!p.every(s=>/^[a-z0-9-]+$/.test(s))
      ||!(res.headers.get('Content-Type')||'').includes('text/html'))return res;
    const original=res.clone();
    try{
      const q=await fetch(SB+'/rest/v1/lugares?pais=eq.'+p[0]+'&ciudad=eq.'+p[1]+'&slug=eq.'+p[2]+'&estado=in.(publicado,verificado_fuentes,reclamado)&prueba=eq.false&select=*',{headers:{apikey:KEY,Authorization:'Bearer '+KEY}});
      const l=q.ok?(await q.json())[0]:null;
      if(!l)return original;
      const html=await res.text();
      const patron=/<a class="logo"[\s\S]*?(<p class="pie">[\s\S]*?Ver más negocios en [^<]*<\/a><\/p>)/;
      if(!patron.test(html))return original;
      const nuevo=html.replace(patron,(todo,pie)=>ficha(l)+pie+JS).replace('</head>',()=>'<style>'+CSS+'</style></head>');
      const h=new Headers(res.headers);
      h.delete('Content-Length');
      return new Response(nuevo,{status:200,headers:h});
    }catch(e){
      return original;
    }
  }
};

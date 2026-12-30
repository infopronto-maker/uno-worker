// abierto.js: estado en un renglon y portada con logo grande. Envuelve activar.js
import base from './activar.js';

const HORARIO=/<span[^>]*>[^<]*Horario: (Lun a vie|Lun a sáb|Todos los días), (\d{1,2}) (a\. m\.|p\. m\.|m\.) a (\d{1,2}) (a\. m\.|p\. m\.|m\.)[^<]*<\/span>/;
const DIAS=['dom','lun','mar','mié','jue','vie','sáb'];
const hora=(n,t)=>t==='m.'?12:(n%12)+(t==='p. m.'?12:0);
const bonito=h=>(h%12||12)+':00'+(h<12?'am':'pm');

function estado(dias,abre,cierra){
  const ahora=new Date(Date.now()-5*3600000); // hora de Colombia
  const h=ahora.getUTCHours()+ahora.getUTCMinutes()/60;
  const hoy=ahora.getUTCDay();
  const atiende=d=>dias==='Todos los días'||(d>=1&&d<=(dias==='Lun a vie'?5:6));
  const si=cierra>abre
    ?atiende(hoy)&&h>=abre&&h<cierra
    :(atiende(hoy)&&h>=abre)||(atiende((hoy+6)%7)&&h<cierra);
  if(si)return {si:true,texto:'hasta '+bonito(cierra)};
  if(atiende(hoy)&&h<abre)return {si:false,texto:'abre '+bonito(abre)};
  let k=1;
  while(k<7&&!atiende((hoy+k)%7))k++;
  return {si:false,texto:'abre '+(k===1?'':DIAS[(hoy+k)%7]+' ')+bonito(abre)};
}

const CSS='<style>.f-tapa{height:clamp(200px,34vh,300px)!important}'
+'.f-tapa::after{content:"";position:absolute;left:-10%;right:-10%;bottom:-34px;height:60px;background:#fff;border-radius:50%}'
+'.f-logo{width:132px!important;height:132px!important;margin-top:-108px!important;box-shadow:0 8px 18px #0004;background:#fff}'
+'.f-datos{flex-wrap:nowrap!important;gap:6px!important;margin:8px 12px!important;white-space:nowrap;overflow:hidden}'
+'.f-datos>*{margin:0!important;padding-left:0;padding-right:0}'
+'.f-datos,.f-datos *{font-size:13px!important}'
+'.f-datos>.f-marca{padding:3px 8px}'
+'.f-sep{color:#ccc}</style>';

export default {
  async fetch(req,env,ctx){
    const res=await base.fetch(req,env,ctx);
    if(req.method!=='GET'||res.status!==200||!(res.headers.get('Content-Type')||'').includes('text/html'))return res;
    const html=await res.clone().text();
    const m=html.match(HORARIO);
    if(!m)return res;
    const e=estado(m[1],hora(+m[2],m[3]),hora(+m[4],m[5]));
    const nuevo='<span class="f-marca" style="background:'+(e.si?'#e4f4ea;color:#0f7a42':'#fdeaea;color:#b00020')+';border-radius:20px;font-weight:700">● '+(e.si?'Abierto':'Cerrado')+'</span>'
      +'<span class="f-sep">|</span><span>🕒 '+e.texto+'</span><span class="f-sep">|</span>';
    const h=new Headers(res.headers);
    h.delete('Content-Length');
    return new Response(html.replace(HORARIO,()=>nuevo).replace(/★{2,}/g,'★').replace('</head>',()=>CSS+'</head>'),{status:200,headers:h});
  }
};

// abierto.js: muestra Abierto o Cerrado segun el horario. Envuelve activar.js
import base from './activar.js';

const HORARIO=/Horario: (Lun a vie|Lun a sáb|Todos los días), (\d{1,2}) (a\. m\.|p\. m\.|m\.) a (\d{1,2}) (a\. m\.|p\. m\.|m\.)/;
const hora=(n,t)=>t==='m.'?12:(n%12)+(t==='p. m.'?12:0);

function abierto(dias,abre,cierra){
  const ahora=new Date(Date.now()-5*3600000); // hora de Colombia
  const h=ahora.getUTCHours()+ahora.getUTCMinutes()/60;
  const hoy=ahora.getUTCDay();
  const atiende=d=>dias==='Todos los días'||(d>=1&&d<=(dias==='Lun a vie'?5:6));
  if(cierra>abre)return atiende(hoy)&&h>=abre&&h<cierra;
  return (atiende(hoy)&&h>=abre)||(atiende((hoy+6)%7)&&h<cierra);
}

export default {
  async fetch(req,env,ctx){
    const res=await base.fetch(req,env,ctx);
    if(req.method!=='GET'||res.status!==200||!(res.headers.get('Content-Type')||'').includes('text/html'))return res;
    const html=await res.clone().text();
    const m=html.match(HORARIO);
    if(!m)return res;
    const si=abierto(m[1],hora(+m[2],m[3]),hora(+m[4],m[5]));
    const marca='<span style="background:'+(si?'#e4f4ea;color:#0f7a42':'#fdeaea;color:#b00020')+';border-radius:20px;padding:4px 12px;font-weight:700">'+(si?'Abierto':'Cerrado')+'</span>';
    const h=new Headers(res.headers);
    h.delete('Content-Length');
    return new Response(html.replace(/<span[^>]*>[^<]*Horario: /,t=>marca+t),{status:200,headers:h});
  }
};

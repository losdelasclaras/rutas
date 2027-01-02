/* ---------- 🎬 Vídeo 3D para redes (7 dic 2026) ----------
   Un botón más en el detalle de un track tuyo (Mis cosas › track › «Más»), junto a «🖼 Imagen para redes».
   · Vídeo vertical 540×960 (letras pensadas en 720×1280 y escaladas) de ~19-28 s: 15 s de sobrevuelo (más las paradas en fotos, cumbres y puntos) siguiendo el recorrido (relieve 3D + ortofoto PNOA, línea fucsia que se va
     dibujando, km / altura / subida abajo; salida, llegada, cumbres por las que pasas y tus 📍 con su nombre) y 4 s finales con
     la ruta entera, el título y los datos.
   · La librería 3D (MapLibre 4.7.1) solo se descarga al pulsar el botón: quien no lo usa no carga nada.
   · Se monta fotograma a fotograma en un MP4 normal (WebCodecs + mp4-muxer 5.1.3, cargado también solo al pulsar); si el móvil no puede,
     se graba en directo (MediaRecorder). Hay que dejar la pantalla encendida.
   · Alturas: las del track (teselas, «ac:2») o, si no tiene, se piden a las teselas (MISPUNTOS.demPts).
   Para quitarlo: borrar 'video3d' de _mods en pwa/build_pwa.py (el botón no sale si VIDEO3D no existe). */
(function(){
const MPI=window.MISPUNTOS;if(!MPI)return;
/* 9 dic 2026 (Cienfuegos y Jonathan): vertical (lo normal, para redes y estados) o APAISADO (YouTube, ordenador, tele).
   Las medidas dejan de ser fijas: W×H es el lienzo de diseño (720×1280 o 1280×720) y WR×HR el vídeo (540×960 o 960×540). */
let W=720,H=1280,WR=540,HR=960,AP=false;
const formato=ap=>{AP=!!ap;W=AP?1280:720;H=AP?720:1280;WR=Math.round(W*.75);HR=Math.round(H*.75)};
const SC=0.75,T_FIN=5,T_INI=3,ZV=13.9,PV=58,ML="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl";
const ok=()=>{try{return!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&window.WebGL2RenderingContext&&document.createElement("canvas").getContext("webgl2"))}catch(e){return false}};
let LIB=null;
function cargaLib(){if(window.maplibregl)return Promise.resolve();if(LIB)return LIB;
  LIB=new Promise((ok,no)=>{const l=document.createElement("link");l.rel="stylesheet";l.href=ML+".css";document.head.appendChild(l);
    const s=document.createElement("script");s.src=ML+".js";s.onload=()=>ok();s.onerror=()=>{LIB=null;no(new Error("sin librería"))};document.head.appendChild(s)});return LIB}
let MUX=null;
function cargaMux(){if(window.Mp4Muxer)return Promise.resolve();if(MUX)return MUX;
  MUX=new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://unpkg.com/mp4-muxer@5.1.3/build/mp4-muxer.js";s.onload=()=>ok();s.onerror=()=>{MUX=null;no(new Error("sin mp4-muxer"))};document.head.appendChild(s)});return MUX}
document.head.insertAdjacentHTML("beforeend",`<style>
.v3ov{position:fixed;inset:0;z-index:3000;background:#0b0f0d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;box-sizing:border-box}
.v3ov[hidden]{display:none}
.v3st{position:relative;transform-origin:top left;overflow:hidden;border-radius:14px;flex:none}
.v3wrap{position:relative;overflow:hidden;border-radius:14px;flex:none;background:#000}
.v3msg{color:#fff;font:700 17px/1.35 system-ui;text-align:center;max-width:420px}
.v3msg small{display:block;font-weight:500;opacity:.8;margin-top:4px}
.v3bt{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.v3bt button{border:0;border-radius:12px;padding:12px 18px;font:800 16px system-ui;cursor:pointer;background:#fff;color:#1b1f1d}
.v3bt button.pri{background:#c3262e;color:#fff}
.v3ov video{max-width:100%;max-height:68vh;border-radius:14px;background:#000}
</style>`);
const ov=document.createElement("div");ov.className="v3ov";ov.hidden=true;document.body.appendChild(ov);
let CUR=null,PARA=false;
const fmtKm=m=>(m/1000).toLocaleString("es-ES",{minimumFractionDigits:1,maximumFractionDigits:1});
const nf=n=>Math.round(n).toLocaleString("es-ES");
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function dist(a,b){const k=Math.cos(a[1]*Math.PI/180)*111320,dx=(b[0]-a[0])*k,dy=(b[1]-a[1])*110540;return Math.sqrt(dx*dx+dy*dy)}
function rumbo(a,b){const r=Math.PI/180,y=Math.sin((b[0]-a[0])*r)*Math.cos(b[1]*r),x=Math.cos(a[1]*r)*Math.sin(b[1]*r)-Math.sin(a[1]*r)*Math.cos(b[1]*r)*Math.cos((b[0]-a[0])*r);return Math.atan2(y,x)/r}
const ang=a=>((a%360)+540)%360-180;
function caja(c,x,y,w,h,r,fill){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill()}
/* 26 dic 2026 (decidido el 23 dic con Jonathan): NOMBRES DE ALREDEDOR en el vuelo, solo con lo que ya está en la app:
   cumbres (de todos los blogs) y lugares marcados a menos de 700 m del recorrido, y pueblos de la lista del buscador a menos
   de 1,5 km (aldeas, 700 m). Sin parar el vuelo, más pequeños que las cumbres que pisas, y como mucho 3 a la vez.
   S = recorrido [lon,lat,alt,d]; YA = lo que ya sale (cumbres pisadas, tus puntos): no se repite. */
const nkA=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9ñ]+/g," ").trim();
function alrededor(S,L,YA){const out=[];try{
  let a=90,b=-90,c=180,d=-180;for(const q of S){if(q[1]<a)a=q[1];if(q[1]>b)b=q[1];if(q[0]<c)c=q[0];if(q[0]>d)d=q[0]}a-=.02;b+=.02;c-=.025;d+=.025;
  const cand=[],en=(la,lo)=>isFinite(la)&&isFinite(lo)&&la>a&&la<b&&lo>c&&lo<d;
  try{if(typeof P!=="undefined")for(const p of P){if(p.x||p.t==="inicio"||!en(p.lat,p.lon))continue;cand.push({n:p.c||p.n,lat:p.lat,lon:p.lon,a:p.a,k:p.t==="cumbre"?"c":"l"})}}catch(e){}
  try{if(window.COLX&&COLX.todo)for(const x of COLX.todo()){if(x.rr!=null||(COLX.oculto&&COLX.oculto(x))||!en(x.lat,x.lon))continue;cand.push({n:x.c,lat:x.lat,lon:x.lon,a:x.a,k:x.k==="cumbre"?"c":"l"})}}catch(e){}
  try{if(typeof TOWNS!=="undefined")for(const p of TOWNS){if(!en(p[2],p[3]))continue;cand.push({n:p[4]?String(p[4]).split(";")[0]:p[0],lat:p[2],lon:p[3],k:"p",al:p[1]==="h"})}}catch(e){}
  const ya=YA.map(m=>({n:nkA(String(m.t).replace(/^\S+\s/,"").split(" · ")[0]),lat:m.lat,lon:m.lon}));
  for(const x of cand){if(!x.n)continue;const lim=x.k==="p"?(x.al?700:1500):700;
    let bm=1e18,bd=0;for(const q of S){const k=dist(q,[x.lon,x.lat]);if(k<bm){bm=k;bd=q[3]}}
    if(bm>lim||bd<120||bd>L-120)continue;
    const nn=nkA(x.n);if(ya.some(y=>y.n===nn||dist([y.lon,y.lat],[x.lon,x.lat])<150))continue;
    if(out.some(y=>nkA(y.n)===nn&&dist([y.lon,y.lat],[x.lon,x.lat])<1500))continue;
    out.push({...x,m:bm,d:bd,
      t:x.k==="c"?"▲ "+x.n+(x.a?" · "+nf(x.a)+" m":""):x.k==="p"?"🏘 "+x.n:"◆ "+x.n,
      bg:x.k==="c"?"rgba(122,59,16,.78)":x.k==="p"?"rgba(55,58,56,.78)":"rgba(23,96,92,.8)"})}
  out.sort((x,y)=>x.d-y.d)}catch(e){}return out}
function etiqueta2(c,txt,x,y,bg,R,borde){c.font="700 22px system-ui";const w=Math.min(W-24,c.measureText(txt).width+22);let bx=Math.max(12,Math.min(W-w-12,x-w/2)),by=y-62;
  for(const r of R)if(bx<r[0]+r[2]+6&&bx+w+6>r[0]&&by<r[1]+r[3]+6&&by+38+6>r[1])return false;   // no tapa otro letrero
  if(!borde){c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=2;c.beginPath();c.moveTo(x,y-6);c.lineTo(x,by+38);c.stroke()}caja(c,bx,by,w,38,10,bg);c.fillStyle="#fff";c.textBaseline="middle";c.fillText(txt,bx+11,by+20,w-22);R.push([bx,by,w,38]);return true}
function etiqueta(c,txt,x,y,bg,img){c.font="800 26px system-ui";const I=img?40:0,w=c.measureText(txt).width+28+I;let bx=Math.max(12,Math.min(W-w-12,x-w/2)),by=y-78;
  c.strokeStyle="#fff";c.lineWidth=3;c.beginPath();c.moveTo(x,y-8);c.lineTo(x,by+44);c.stroke();caja(c,bx,by,w,44,12,bg);
  if(img)try{c.drawImage(img,bx+6,by+3,36,37)}catch(e){}c.fillStyle="#fff";c.textBaseline="middle";c.fillText(txt,bx+14+I,by+23);return[bx,by,w,44]}
function cerrar(){PARA=true;try{CUR&&CUR.enc&&CUR.enc.state!=="closed"&&CUR.enc.close()}catch(e){}try{CUR&&CUR.rec&&CUR.rec.state!=="inactive"&&CUR.rec.stop()}catch(e){}try{CUR&&CUR.map&&CUR.map.remove()}catch(e){}if(CUR&&CUR.u)URL.revokeObjectURL(CUR.u);CUR=null;ov.hidden=true;ov.innerHTML=""}
ov.addEventListener("click",async e=>{
  if(e.target.closest("[data-v3x]")){cerrar();return}
  if(e.target.closest("[data-v3dl]")&&CUR&&CUR.blob){const a=document.createElement("a");a.href=CUR.u;a.download=CUR.nombre;document.body.appendChild(a);a.click();a.remove();return}
  if(e.target.closest("[data-v3sh]")&&CUR&&CUR.blob){const f=new File([CUR.blob],CUR.nombre,{type:CUR.blob.type});
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:CUR.titulo,text:CUR.titulo});return}}catch(er){if(er&&er.name==="AbortError")return}
    toast("Tu móvil no deja compartirlo directamente: guárdalo y súbelo desde la galería",6000)}});
function mensaje(h){const m=ov.querySelector(".v3msg");if(m)m.innerHTML=h}

/* 26 dic 2026 (un probador: «las fotos bien, pero luego por el mapa va muy rápido»): el vuelo ya no dura siempre 15 s.
   Depende de lo larga que sea la ruta (20 s las cortas, 1 s más por km, hasta 35 s) y se puede pedir «🐢 Más lento» (×1,5, hasta 50 s).
   Se recuerda la última velocidad elegida (ldc-v3vel). */
let T_VUELO=20,VEL="n";try{VEL=localStorage.getItem("ldc-v3vel")==="l"?"l":"n"}catch(e){}
const tVuelo=km=>{const b=Math.max(20,Math.min(35,14+km));return VEL==="l"?Math.min(50,Math.round(b*1.5)):b};
/* primero se elige el formato (vertical, marcado; o apaisado) */
function hacer(t){if(!ok()){toast("Este móvil no puede crear el vídeo");return}
  PARA=false;ov.hidden=false;ov.innerHTML=`<div class="v3msg">🎬 Vídeo 3D de «${String(t.n||"tu ruta").replace(/[<>&"]/g,"")}»<small>¿Cómo lo quieres?</small></div>
   <div class="v3bt" style="flex-direction:column;align-items:stretch;min-width:260px">
   <label style="color:#fff;font:600 14px system-ui;margin-top:4px">👤 Tu nombre en el vídeo <small style="opacity:.7">(déjalo en blanco para que no salga)</small>
   <input data-v3nom maxlength="40" value="${nomDef().replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}" placeholder="Tu nombre o el de tu grupo" style="display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:10px 12px;border-radius:10px;border:0;font:600 16px system-ui"></label>
   <div style="color:#fff;font:600 14px system-ui;margin-top:6px">⏱ Velocidad por el mapa</div>
   <div style="display:flex;gap:8px"><button data-v3vel="n" class="${VEL==="n"?"pri":""}" style="flex:1">⚡ Normal</button><button data-v3vel="l" class="${VEL==="l"?"pri":""}" style="flex:1">🐢 Más lento</button></div>
   <div style="color:#fff;font:600 14px system-ui;margin-top:8px">Elige el formato y empieza:</div>
   <button class="pri" data-v3fm="v">📱 Vertical<small style="display:block;font-weight:600;opacity:.85;font-size:13px">Redes, estados, Reels, TikTok</small></button>
   <button data-v3fm="a">🖥 Apaisado<small style="display:block;font-weight:600;opacity:.75;font-size:13px">YouTube, el blog, verlo en el ordenador o la tele</small></button>
   <button data-v3x>Cancelar</button></div>`;
  ov._t=t}
ov.addEventListener("click",e=>{const b=e.target.closest("[data-v3vel]");if(!b)return;VEL=b.dataset.v3vel;try{localStorage.setItem("ldc-v3vel",VEL)}catch(er){}
  ov.querySelectorAll("[data-v3vel]").forEach(x=>x.classList.toggle("pri",x===b))});
/* 9 dic 2026 (idea de Cienfuegos): el nombre de quien hizo la ruta sale en el vídeo. Por defecto, el de la cuenta; se recuerda el último */
const nomDef=()=>{try{const v=localStorage.getItem("ldc-v3nombre");if(v!=null)return v}catch(e){}try{const u=window.LDCFB&&LDCFB.user&&LDCFB.user();return((u&&u.displayName)||"").trim()}catch(e){return""}};
let AUTOR="";
ov.addEventListener("click",e=>{const b=e.target.closest("[data-v3fm]");if(!b||!ov._t)return;const t=ov._t;ov._t=null;formato(b.dataset.v3fm==="a");
  const ni=ov.querySelector("[data-v3nom]");AUTOR=((ni&&ni.value)||"").replace(/\s+/g," ").trim().slice(0,40);try{localStorage.setItem("ldc-v3nombre",AUTOR)}catch(er){}crea(t)});
async function crea(t){
  PARA=false;ov.hidden=false;ov.innerHTML=`<div class="v3msg">🎬 Preparando el vídeo…<small>Deja la pantalla encendida y no salgas de la app.</small></div><div class="v3bt"><button data-v3x>Cancelar</button></div>`;
  try{await cargaLib()}catch(e){mensaje("No se ha podido cargar el 3D. Mira la conexión y prueba otra vez.");return}
  // recorrido con alturas (como mucho ~700 puntos)
  let p=MPI.ptsOf?MPI.ptsOf(t):t.pts;if(!p||p.length<2){mensaje("Este track no tiene recorrido.");return}
  if(p.some(q=>q[2]==null)&&MPI.demPts){const h=await MPI.demPts(p);if(h)p=h}
  if(PARA)return;
  const st=Math.max(1,Math.ceil(p.length/700)),S=[];let dd=0;
  for(let i=0;i<p.length;i+=st){const q=[p[i][1],p[i][0],p[i][2]];if(S.length)dd+=dist(S[S.length-1],q);q[3]=dd;S.push(q)}
  {const q=[p[p.length-1][1],p[p.length-1][0],p[p.length-1][2]];if(S[S.length-1][0]!==q[0]||S[S.length-1][1]!==q[1]){dd+=dist(S[S.length-1],q);q[3]=dd;S.push(q)}}
  const L=dd||1,conAlt=S.every(q=>q[2]!=null&&isFinite(q[2])),KM=+t.km>0?+t.km*1000:L,UPT=t.up!=null?+t.up:null,DNT=t.dn!=null?+t.dn:null;T_VUELO=tVuelo(KM/1000);   // km y desnivel: los del track (los de la app)
  // subida acumulada (mismo cálculo que la app: tramos de 60 m, repechos de 4 m), escalada al desnivel del track
  const UP=new Array(S.length).fill(0),DN=new Array(S.length).fill(0);if(conAlt){let U=0,D=0,ref=null,j0=0,sum=0;   // 15 dic 2026: también la bajada
    for(let i=0;i<S.length;i++){sum+=S[i][2];while(S[i][3]-S[j0][3]>60){sum-=S[j0][2];j0++}const e=sum/(i-j0+1);if(ref==null)ref=e;else if(e-ref>=4){U+=e-ref;ref=e}else if(ref-e>=4){D+=ref-e;ref=e}UP[i]=U;DN[i]=D}
    const k=UPT&&UP[S.length-1]?UPT/UP[S.length-1]:1;for(let i=0;i<UP.length;i++)UP[i]*=k;
    const kd=DNT&&DN[S.length-1]?DNT/DN[S.length-1]:1;for(let i=0;i<DN.length;i++)DN[i]*=kd}
  const enD=d=>{let lo=0,hi=S.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m][3]<d)lo=m;else hi=m}const a=S[lo],b=S[hi],u=b[3]>a[3]?(d-a[3])/(b[3]-a[3]):0;
    return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,z:a[2]!=null?a[2]+(b[2]-a[2])*u:null,i:lo,up:UP[lo]+(UP[hi]-UP[lo])*u,dn:DN[lo]+(DN[hi]-DN[lo])*u}};
  const dDe=(la,lo)=>{let b=1e18,bd=0;for(const q of S){const k=dist(q,[lo,la]);if(k<b){b=k;bd=q[3]}}return{d:bd,m:b}};
  // cumbres por las que pasas y tus puntos 📍
  const MARC=[];
  try{for(const c of(window.CIMAS?CIMAS.de(t):[])){const r=dDe(c.lat,c.lon);MARC.push({t:"▲ "+(c.c||c.n||"Cumbre")+(c.a?" · "+nf(c.a)+" m":""),lon:c.lon,lat:c.lat,d:r.d,bg:"#7a3b10",cu:1})}}catch(e){}
  for(const w of t.w||[])if(isFinite(w.lat)&&isFinite(w.lon)){const r=dDe(w.lat,w.lon);if(r.m<400)MARC.push({t:(window.WPI?"":(w.fo?"📷 ":"📍 "))+(w.n||"Punto").slice(0,28),lon:w.lon,lat:w.lat,d:r.d,bg:"#1a4bb0",w,ic:window.WPI?((!w.ic||w.ic==="otro")&&w.fo?"foto":WPI.de(w.ic||"otro")):null})}
  /* 2 ene 2027: el cartel del icono propio de cada punto (pwa/wpicos.js), como imagen para dibujarlo en el vídeo */
  const ICI={};await Promise.all([...new Set(MARC.map(m=>m.ic).filter(Boolean))].map(k=>new Promise(ok=>{const im=new Image();im.onload=()=>{try{const cv=document.createElement("canvas");cv.width=108;cv.height=112;const g=cv.getContext("2d");g.drawImage(im,0,0,108,112);g.getImageData(0,0,1,1);ICI[k]=cv}catch(e){}ok()};im.onerror=()=>ok();im.src=WPI.url(k)})));
  const ALR=alrededor(S,L,MARC);   // 26 dic 2026: nombres de alrededor
  /* 26 dic 2026 (Jonathan: «no salen poblaciones»): el pueblo de donde sales o al que llegas (a menos de 1,5 km) va en el letrero
     de Salida / Llegada, que es cuando se ve; y los pueblos que quedan a un lado, fuera de la imagen, salen pegados al borde con ‹ ›. */
  const puebloCerca=(lo,la)=>{let b=null,bm=1500;try{if(typeof TOWNS!=="undefined")for(const p of TOWNS){if(Math.abs(p[2]-la)>.02||Math.abs(p[3]-lo)>.03)continue;const m=dist([lo,la],[p[3],p[2]]);if(m<bm){bm=m;b=p}}}catch(e){}return b?(b[4]?String(b[4]).split(";")[0]:b[0]):""};
  const PSAL=puebloCerca(S[0][0],S[0][1]),PLLE=puebloCerca(S[S.length-1][0],S[S.length-1][1]);
  for(let i=ALR.length-1;i>=0;i--)if(ALR[i].k==="p"&&(ALR[i].n===PSAL||ALR[i].n===PLLE))ALR.splice(i,1);
  /* 7 dic 2026 (15:05): PARADAS. El vuelo se para ~2 s en cada foto (la foto sale en grande) y 1,5 s en cada cumbre o punto 📍.
     Como mucho 4 fotos y 6 paradas en total; dos paradas a menos de 500 m cuentan como una (gana la foto). */
  const PAR=[];{const cand=MARC.map(m=>({...m,dur:m.w&&m.w.fo?2.2:1.5,pr:m.w&&m.w.fo?0:m.cu?1:2})).sort((a,b)=>a.pr-b.pr);let nf2=0;
    for(const m of cand){if(m.w&&m.w.fo&&nf2>=8)continue;if(PAR.length>=10)break;if(m.d<150||m.d>L-150)continue;if(PAR.some(x=>Math.abs(x.d-m.d)<300))continue;   /* 16 dic 2026: hasta 8 fotos y 10 paradas (antes 4 y 6, a 500 m) */
    if(m.w&&m.w.fo)nf2++;PAR.push(m)}
    PAR.sort((a,b)=>a.d-b.d)}
  const FOTO={};await Promise.all(PAR.filter(m=>m.w&&m.w.fo).map(async m=>{try{const j=await MPI.fotoGet(m.w.id);if(!j)return;const im=new Image();if(/^https?:/i.test(j))im.crossOrigin="anonymous";im.src=j;await im.decode();FOTO[m.w.id]=im}catch(e){}}));
  const bb=S.reduce((b,q)=>[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[0]),Math.max(b[3],q[1])],[180,90,-180,-90]);
  const nombre=t.n||"Mi ruta",fecha=(()=>{const d=new Date(t.fh||t.f||Date.now());return isNaN(d)?"":d.toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"})})();
  const mx=conAlt?(window.ALTMAX?ALTMAX(t,Math.max(...S.map(q=>q[2]))):Math.max(...S.map(q=>q[2]))):null;
  // escenario: el mapa se dibuja a 720×1280 y se ve encogido en la pantalla
  const esc=Math.min((innerWidth-24)/WR,(innerHeight-170)/HR);
  ov.innerHTML=`<div class="v3wrap" style="width:${WR*esc}px;height:${HR*esc}px"><div class="v3st" style="width:${WR}px;height:${HR}px;transform:scale(${esc})"><div id="v3m" style="position:absolute;inset:0"></div><canvas id="v3c" width="${WR}" height="${HR}" style="position:absolute;inset:0"></canvas></div></div>
    <div class="v3msg">🎬 Cargando el mapa de la zona…<small>Deja la pantalla encendida y no salgas de la app.</small></div><div class="v3bt"><button data-v3x>Cancelar</button></div>`;
  const ORTO="https://www.ign.es/wmts/pnoa-ma?service=WMTS&request=GetTile&version=1.0.0&Format=image/jpeg&layer=OI.OrthoimageCoverage&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix={z}&TileRow={y}&TileCol={x}";
  const DEM="https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";
  const enEsp=bb[0]>-19.5&&bb[2]<4.6&&bb[1]>27.5&&bb[3]<44;
  const map=new maplibregl.Map({container:"v3m",interactive:false,attributionControl:false,preserveDrawingBuffer:true,fadeDuration:0,pixelRatio:1,
    style:{version:8,sources:{
      fondo:{type:"raster",tiles:enEsp?[ORTO]:["https://tile.opentopomap.org/{z}/{x}/{y}.png"],tileSize:256,maxzoom:enEsp?18:17},
      dem:{type:"raster-dem",tiles:[DEM],encoding:"terrarium",tileSize:256,maxzoom:14},
      dem2:{type:"raster-dem",tiles:[DEM],encoding:"terrarium",tileSize:256,maxzoom:14},
      todo:{type:"geojson",data:{type:"Feature",geometry:{type:"LineString",coordinates:S.map(q=>[q[0],q[1]])}}},
      ruta:{type:"geojson",data:{type:"Feature",geometry:{type:"LineString",coordinates:[]}}},
      yo:{type:"geojson",data:{type:"Point",coordinates:[S[0][0],S[0][1]]}},
      ext:{type:"geojson",data:{type:"FeatureCollection",features:[{type:"Feature",properties:{c:"#2a7a3b"},geometry:{type:"Point",coordinates:[S[0][0],S[0][1]]}},{type:"Feature",properties:{c:"#111"},geometry:{type:"Point",coordinates:[S[S.length-1][0],S[S.length-1][1]]}}]}}},
     layers:[{id:"fondo",type:"raster",source:"fondo"},
      {id:"hs",type:"hillshade",source:"dem2",paint:{"hillshade-exaggeration":0.2,"hillshade-shadow-color":"#000"}},
      {id:"todo",type:"line",source:"todo",layout:{"line-cap":"round",visibility:"none"/* 12 dic (Jonathan): sin el recorrido entero de antemano: la línea se dibuja según se pasa */},paint:{"line-color":"#fff","line-width":3.5,"line-opacity":0.6,"line-dasharray":[1.5,2]}},
      {id:"rutag",type:"line",source:"ruta",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ff4fc0","line-width":30,"line-blur":16,"line-opacity":0.6}},
      {id:"rutab",type:"line",source:"ruta",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#fff","line-width":10,"line-opacity":0.9}},
      {id:"ruta",type:"line",source:"ruta",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ff1aa8","line-width":7}},
      {id:"ext",type:"circle",source:"ext",paint:{"circle-radius":10,"circle-color":["get","c"],"circle-stroke-color":"#fff","circle-stroke-width":4}},
      {id:"yo",type:"circle",source:"yo",paint:{"circle-radius":11,"circle-color":"#ff1aa8","circle-stroke-color":"#fff","circle-stroke-width":4}}],
     terrain:{source:"dem",exaggeration:1.25},sky:{"sky-color":"#6fa8dc","horizon-color":"#e3eef7","fog-color":"#e3eef7","sky-horizon-blend":0.7,"horizon-fog-blend":0.8,"fog-ground-blend":0.6,"atmosphere-blend":0.8}},
    center:[S[0][0],S[0][1]],zoom:14,pitch:PV,maxPitch:75});
  CUR={map};
  const listo=()=>new Promise(r=>{let h=false;const f=()=>{if(!h){h=true;r()}};map.once("idle",f);map.triggerRepaint();setTimeout(f,7000)});
  try{await new Promise((ok,no)=>{map.once("load",ok);map.once("error",e=>{if(e&&e.error&&/WebGL/i.test(String(e.error.message||"")))no(e.error)});setTimeout(ok,15000)})}catch(e){mensaje("Este móvil no puede dibujar el 3D.");return}
  // cámara: sigue el recorrido mirando ~600 m por delante (zoom ZV), con el giro suavizado
  /* 7 dic 2026 (14:40, Jonathan: «la pantalla baila»): el giro de la cámara se calcula ANTES, para todo el vídeo:
     dirección de la ruta en un tramo largo (de 1,2 km atrás a 1,8 km adelante: las curvas y zetas no cuentan), promediada
     unos ±2,3 s de vídeo (dos pasadas) y como mucho 8°/s. Así solo gira cuando la dirección general cambia de verdad. */
  const NB=400,ub=k=>{const u=k/NB;return u*u*(3-2*u)},RB=[];
  for(let k=0;k<=NB;k++){const d=L*(0.01+0.98*ub(k)),a=enD(Math.min(L,d+700)),b=enD(Math.max(0,d-300));let r=rumbo([b.x,b.y],[a.x,a.y]);if(k)r=RB[k-1]+ang(r-RB[k-1]);RB.push(r)}
  const media=(A,w)=>A.map((_,i)=>{let s=0,n=0;for(let j=Math.max(0,i-w);j<=Math.min(A.length-1,i+w);j++){s+=A[j];n++}return s/n});
  /* 9 dic 2026 (Jonathan: «baja al sur y vuelve al norte y no gira»): con 8°/s y una ventana de 3 km, en 15 s de vuelo la cámara no
     llegaba a dar la vuelta (~90° de 180°). Ahora mira de 300 m atrás a 700 m adelante (las zetas siguen sin contar), promedia ±1,1 s
     y gira como mucho 25°/s: una media vuelta tarda unos 7 s, suave pero completa. */
  let RS=media(media(RB,30),30);const MX=25*(T_VUELO/NB);for(let k=1;k<RS.length;k++){const dd=RS[k]-RS[k-1];if(Math.abs(dd)>MX)RS[k]=RS[k-1]+Math.sign(dd)*MX}
  let BR=null;const cam=u=>{const e=u*u*(3-2*u),d=L*(0.01+0.98*e),q=enD(d),x=Math.max(0,Math.min(NB,u*NB)),i=Math.min(NB-1,Math.floor(x)),br=RS[i]+(RS[i+1]-RS[i])*(x-i);
    BR=br;return{q,d,br}};
  const uDe=d=>{const x=Math.max(0,Math.min(1,(d/L-0.01)/0.98));let a=0,b=1;for(let k=0;k<30;k++){const m=(a+b)/2;if(m*m*(3-2*m)<x)a=m;else b=m}return(a+b)/2};
  for(const m of PAR)m.u=uDe(m.d);
  const SP=PAR.reduce((a,m)=>a+m.dur,0),TF=T_VUELO+SP;   // TF: final del vuelo (con paradas)
  const at=s=>{let pre=0;for(const m of PAR){const t0=m.u*T_VUELO+pre;if(s<t0)return{u:(s-pre)/T_VUELO};if(s<t0+m.dur)return{u:m.u,p:m,tp:s-t0};pre+=m.dur}return{u:Math.min(1,(s-pre)/T_VUELO)}};
  const finCam=()=>map.cameraForBounds([[bb[0],bb[1]],[bb[2],bb[3]]],{padding:AP?{top:120*SC,bottom:140*SC,left:720*SC,right:110*SC}:{top:200*SC,bottom:580*SC,left:150*SC,right:150*SC}});
  /* 9 dic 2026 (Jonathan, «como Strava»): ENTRADA de cine (3 s): empieza alto viendo toda la ruta y baja en picado hasta la salida;
     FINAL: se aleja a la ruta entera y gira despacio a su alrededor mientras salen el título y los datos (que cuentan hacia arriba).
     Bruma a lo lejos, línea con brillo y lo que falta en discontinuo, punto con pulso y datos en un solo panel. */
  const iniCam=()=>map.cameraForBounds([[bb[0],bb[1]],[bb[2],bb[3]]],{padding:AP?{top:110*SC,bottom:230*SC,left:260*SC,right:260*SC}:{top:220*SC,bottom:380*SC,left:90*SC,right:90*SC},bearing:RS[0]});
  // primero se pasa por el recorrido para que se descarguen los mapas (si no, el vídeo saldría con huecos)
  for(let k=0;k<=18&&!PARA;k++){const c=cam(k/18);map.jumpTo({center:[c.q.x,c.q.y],zoom:ZV,pitch:PV,bearing:c.br});await listo();mensaje(`🎬 Cargando el mapa de la zona… ${Math.round(k/18*100)} %<small>Deja la pantalla encendida y no salgas de la app.</small>`)}
  if(PARA)return;{const c=finCam();for(const b of[0,8,16]){map.jumpTo({center:c.center,zoom:c.zoom,pitch:45,bearing:b});await listo();if(PARA)return}}
  let INI=null;{const c=iniCam();INI={center:c.center,zoom:Math.min(c.zoom,ZV-0.5),bearing:RS[0]};map.jumpTo({center:INI.center,zoom:INI.zoom,pitch:30,bearing:INI.bearing});await listo()}
  BR=null;if(PARA)return;
  /* 7 dic 2026 (13:00): el vídeo se monta FOTOGRAMA A FOTOGRAMA (WebCodecs + mp4-muxer) en un MP4 normal, con su duración.
     Antes se grababa en directo (MediaRecorder): el MP4 salía «troceado» y WhatsApp o Instagram solo cogían los primeros 5 s.
     Si el móvil no tiene WebCodecs con H.264, se graba en directo como antes (último recurso). */
  const cv=document.getElementById("v3c"),cx=cv.getContext("2d"),mc=map.getCanvas(),FPS=25,TT=T_INI+TF+T_FIN,NF=Math.round(TT*FPS);
  let ultD=-1,finC=null;
  /* 7 dic 2026 (21:30, Dani): el punto rosa iba a saltos (se movía cada L/400 y el mapa lo recoloca cuando puede). Ahora se pinta
     encima en cada fotograma, justo donde va la cámara; el del mapa solo se ve en el final. La línea avanza a trozos más cortos. */
  try{map.setLayoutProperty("yo","visibility","none")}catch(e){}
  const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
  const escena=s0=>{if(s0<T_INI){const u=ease(Math.min(1,s0/T_INI)),c0=cam(0),a=INI;
      if(ultD!==-2){ultD=-2;map.getSource("ruta").setData({type:"Feature",geometry:{type:"LineString",coordinates:[]}})}
      const lng0=a.center.lng!=null?a.center.lng:a.center[0],lat0=a.center.lat!=null?a.center.lat:a.center[1];
      map.jumpTo({center:[lng0+(c0.q.x-lng0)*u,lat0+(c0.q.y-lat0)*u],zoom:a.zoom+(ZV-a.zoom)*u,pitch:30+(PV-30)*u,bearing:a.bearing+ang(c0.br-a.bearing)*u,padding:{left:PADL*u,top:0,right:0,bottom:0}});
      return{intro:1,u:s0/T_INI}}
    const s=s0-T_INI;if(ultD===-2)ultD=-1;
    if(s<TF){const v=at(s),c=cam(v.u);c.p=v.p;c.tp=v.tp;map.jumpTo({center:[c.q.x,c.q.y],zoom:ZV,pitch:PV,bearing:c.br,padding:{left:PADL,top:0,right:0,bottom:0}});
      if(Math.abs(c.d-ultD)>L/1500||ultD<0){ultD=c.d;const co=[];for(let i=0;i<=c.q.i;i++)co.push([S[i][0],S[i][1]]);co.push([c.q.x,c.q.y]);
        map.getSource("ruta").setData({type:"Feature",geometry:{type:"LineString",coordinates:co}})}
      return c}
    if(!finC){try{map.setPadding({left:0,top:0,right:0,bottom:0})}catch(e){}finC=finCam();/* sin el margen del apaisado: si no, el encuadre final no cabe */try{map.setLayoutProperty("yo","visibility","visible")}catch(e){}map.getSource("ruta").setData({type:"Feature",geometry:{type:"LineString",coordinates:S.map(q=>[q[0],q[1]])}});map.getSource("yo").setData({type:"Point",coordinates:[S[S.length-1][0],S[S.length-1][1]]})}
    const u=Math.min(1,(s-TF)/1.8),e=1-Math.pow(1-u,3),q=enD(L),b0=BR||0,b1=ang(b0)<0?-0:0,gir=Math.max(0,s-TF-1.2)*4;   // luego gira despacio (~4°/s)
    map.jumpTo({center:[q.x+(finC.center.lng-q.x)*e,q.y+(finC.center.lat-q.y)*e],zoom:ZV+(finC.zoom-ZV)*e,pitch:PV-(PV-45)*e,bearing:b0+ang(b1-b0)*e+gir,padding:{left:PADL*(1-e),top:0,right:0,bottom:0}});return null};
  const PW=AP?660:W-60,TW=AP?640:W-80,PADL=AP?(PW+40)*SC:0;   // en apaisado, la cámara pone el punto a la derecha, fuera del panel   // ancho del panel de abajo y de los títulos (en apaisado, el panel va abajo a la izquierda)
  /* 7 dic 2026 (21:00, idea de Cienfuegos): perfil de la ruta abajo, que se va rellenando según avanza el vídeo */
  const PF=(()=>{if(!conAlt||S.length<3)return null;const n=S.length,z=S.map((q,i)=>{let a=0,k=0;for(let j=Math.max(0,i-3);j<=Math.min(n-1,i+3);j++){a+=S[j][2];k++}return a/k});
    let lo=Math.min(...z),hi=Math.max(...z);if(hi-lo<30){const m=(hi+lo)/2;lo=m-15;hi=m+15}
    const X0=44,X1=30+PW-14,Y0=H-282,Y1=H-176,xs=S.map(q=>X0+(X1-X0)*q[3]/L),ys=z.map(v=>Y1-(Y1-Y0)*(v-lo)/(hi-lo));
    const ln=new Path2D();xs.forEach((x,i)=>i?ln.lineTo(x,ys[i]):ln.moveTo(x,ys[i]));const ar=new Path2D(ln);ar.lineTo(X1,Y1);ar.lineTo(X0,Y1);ar.closePath();
    return{X0,X1,Y0,Y1,xs,ys,ln,ar}})();
  const perfil=d=>{const P=PF;if(!P)return;
    cx.fillStyle="rgba(255,255,255,.16)";cx.fill(P.ar);cx.strokeStyle="rgba(255,255,255,.6)";cx.lineWidth=3;cx.lineJoin="round";cx.stroke(P.ln);
    const xp=P.X0+(P.X1-P.X0)*Math.max(0,Math.min(1,d/L));cx.save();cx.beginPath();cx.rect(0,0,xp,H);cx.clip();
    cx.fillStyle="rgba(216,27,140,.55)";cx.fill(P.ar);cx.strokeStyle="#ff4fb3";cx.lineWidth=4;cx.stroke(P.ln);cx.restore();
    let i=1;while(i<P.xs.length-1&&P.xs[i]<xp)i++;const x0=P.xs[i-1],x1=P.xs[i],u=x1>x0?(xp-x0)/(x1-x0):0,yp=P.ys[i-1]+(P.ys[i]-P.ys[i-1])*Math.max(0,Math.min(1,u));
    cx.strokeStyle="rgba(255,255,255,.7)";cx.lineWidth=2;cx.beginPath();cx.moveTo(xp,P.Y0-6);cx.lineTo(xp,P.Y1);cx.stroke();
    cx.beginPath();cx.arc(xp,yp,10,0,7);cx.fillStyle="#fff";cx.fill();cx.beginPath();cx.arc(xp,yp,6,0,7);cx.fillStyle="#d81b8c";cx.fill()};
  const dibuja=(s0,c)=>{const s=s0-T_INI;cx.setTransform(1,0,0,1,0,0);cx.drawImage(mc,0,0,WR,HR);cx.setTransform(SC,0,0,SC,0,0);
    {const g=cx.createLinearGradient(0,0,0,H*.38);g.addColorStop(0,"rgba(226,236,246,.55)");g.addColorStop(.55,"rgba(226,236,246,.18)");g.addColorStop(1,"rgba(226,236,246,0)");cx.fillStyle=g;cx.fillRect(0,0,W,H*.38)}   // bruma a lo lejos
    if(c&&c.intro){const a=Math.min(1,c.u/0.15,(1-c.u)/0.25);cx.globalAlpha=Math.max(0,a);
      const g=cx.createLinearGradient(0,H*.55,0,H);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.6)");cx.fillStyle=g;cx.fillRect(0,H*.55,W,H*.45);
      cx.fillStyle="#fff";cx.textAlign="left";cx.textBaseline="alphabetic";cx.font="800 50px system-ui";cx.shadowColor="rgba(0,0,0,.5)";cx.shadowBlur=12;
      const pal=nombre.split(/\s+/);let ln="";const lns=[];for(const w of pal){const p2=ln?ln+" "+w:w;if(cx.measureText(p2).width>TW&&ln){lns.push(ln);ln=w}else ln=p2}lns.push(ln);
      lns.slice(-2).forEach((l,i,ar)=>cx.fillText(l,40,H-190-(ar.length-1-i)*58));cx.font="600 30px system-ui";cx.fillText(fecha,40,H-140);if(AUTOR){cx.font="600 28px system-ui";cx.fillText("👤 "+AUTOR,40,H-96,W-80)}cx.shadowBlur=0;cx.globalAlpha=1}
    else if(c){// salida, llegada, cumbres y puntos cerca de donde vas
      const mk=[{t:"Salida"+(PSAL?" · "+PSAL:""),lon:S[0][0],lat:S[0][1],d:0,bg:"#2a7a3b"},...MARC,{t:"Llegada"+(PLLE&&PLLE!==PSAL?" · "+PLLE:""),lon:S[S.length-1][0],lat:S[S.length-1][1],d:L,bg:"#111"}];
      const RC=[],fuera=pt=>!(pt.x>-50&&pt.x<W+50&&pt.y>120&&pt.y<H-(PF?330:190)&&!(AP&&pt.x<PW+60&&pt.y>H-(PF?330:190)));
      for(const m of mk){if(m.d<c.d-250||m.d>c.d+1200)continue;try{const p0=map.project([m.lon,m.lat]),pt={x:p0.x/SC,y:p0.y/SC};if(!fuera(pt)){const r=etiqueta(cx,m.t,pt.x,pt.y,m.bg,m.ic&&ICI[m.ic]);if(r)RC.push(r)}}catch(e){}}
      /* 27 dic (Jonathan: si alguien pone muchos puntos, que no se llene de nombres): los de alrededor solo si en pantalla hay menos de 4 letreros
         en total; los tuyos (puntos, cumbres pisadas, salida, llegada) van siempre primero */
      {let nA=0;for(const m of ALR){if(nA>=3||RC.length>=4)break;if(m.d<c.d-200||m.d>c.d+1500)continue;try{const p0=map.project([m.lon,m.lat]),pt={x:p0.x/SC,y:p0.y/SC};
        if(!fuera(pt)){if(etiqueta2(cx,m.t,pt.x,pt.y,m.bg,RC))nA++;continue}
        // a un lado y fuera de la imagen (pasa sobre todo con los pueblos): pegado al borde, con flecha hacia donde está
        if(m.k==="p"&&pt.y>140&&pt.y<H-(PF?340:200)&&(pt.x<0&&pt.x>-900||pt.x>W&&pt.x<W+900)){const iz=pt.x<0;
          if(etiqueta2(cx,(iz?"‹ ":"")+m.t+(iz?"":" ›"),iz?90:W-90,pt.y,m.bg,RC,1))nA++}}catch(e){}}}
      try{const p0=map.project([c.q.x,c.q.y]),x=p0.x/SC,y=p0.y/SC,ph=(s*1.6)%1;   // punto con pulso
        cx.beginPath();cx.arc(x,y,(15+22*ph)/SC,0,7);cx.strokeStyle=`rgba(255,79,192,${(1-ph)*.85})`;cx.lineWidth=5;cx.stroke();
        cx.beginPath();cx.arc(x,y,15/SC,0,7);cx.fillStyle="#fff";cx.fill();cx.beginPath();cx.arc(x,y,11/SC,0,7);cx.fillStyle="#ff1aa8";cx.fill()}catch(e){}
      // un solo panel abajo: perfil arriba y los tres datos debajo, separados por rayitas
      const py=PF?H-312:H-170;caja(cx,30,py,PW,H-36-py,26,"rgba(12,16,14,.55)");
      const bx=[[fmtKm(c.d*KM/L),"km"],[c.q.z!=null?nf(c.q.z):"–","altura (m)"],[conAlt?"+"+nf(c.q.up):"–","subida (m)"],[conAlt?"−"+nf(c.q.dn):"–","bajada (m)"]],w3=PW/4;
      bx.forEach((b,i)=>{const x=30+i*w3;cx.fillStyle="#fff";cx.textAlign="center";cx.textBaseline="alphabetic";
        cx.font="800 40px system-ui";cx.fillText(b[0],x+w3/2,H-82,w3-12);cx.font="600 18px system-ui";cx.globalAlpha=.75;cx.fillText(b[1].toUpperCase(),x+w3/2,H-52,w3-8);cx.globalAlpha=1;
        if(i){cx.fillStyle="rgba(255,255,255,.25)";cx.fillRect(x,H-130,2,82)}});
      cx.textAlign="left";perfil(c.d);
      const im=c.p&&c.p.w&&FOTO[c.p.w.id];
      if(im){/* 10 dic 2026 (como Relive): la foto sale del punto del mapa creciendo y al final vuelve a él encogiéndose */
        const f=ease(Math.max(0,Math.min(1,c.tp/0.45,(c.p.dur-c.tp)/0.4)));
        let ox=W/2,oy=H/2;try{const p0=map.project([c.q.x,c.q.y]);ox=p0.x/SC;oy=p0.y/SC}catch(e){}
        cx.globalAlpha=f;cx.fillStyle="rgba(0,0,0,.35)";cx.fillRect(0,0,W,H);cx.globalAlpha=1;
        const mw=W-90,mh=AP?H*.68:H*.52,k=Math.min(mw/im.width,mh/im.height),iw0=im.width*k,ih0=im.height*k,x0=(W-iw0)/2,y0=(AP?40:200)+(mh-ih0)/2;
        const e0=Math.min(1,70/Math.max(iw0,ih0)),sc=e0+(1-e0)*f,iw=iw0*sc,ih=ih0*sc,x=ox+(x0+iw0/2-ox)*f-iw/2,y=oy+(y0+ih0/2-oy)*f-ih/2,bo=4+8*f;
        caja(cx,x-bo,y-bo,iw+2*bo,ih+2*bo,6+12*f,"#fff");cx.drawImage(im,x,y,iw,ih);
        cx.globalAlpha=Math.max(0,(f-.75)/.25);
        if(c.p.w.n){cx.font="800 30px system-ui";const tw=cx.measureText(c.p.w.n).width+36;caja(cx,(W-tw)/2,y+ih+28,tw,52,14,"rgba(0,0,0,.65)");cx.fillStyle="#fff";cx.textAlign="center";cx.textBaseline="middle";cx.fillText(c.p.w.n,W/2,y+ih+55);cx.textAlign="left";cx.textBaseline="alphabetic"}
        cx.globalAlpha=1}}
    else{const g=cx.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.78)");cx.fillStyle=g;cx.fillRect(0,H*.45,W,H*.55);
      cx.globalAlpha=Math.min(1,(s-TF)/0.8);cx.fillStyle="#fff";cx.textAlign="left";cx.textBaseline="alphabetic";
      cx.font="800 54px system-ui";const y=H-330,pal=nombre.split(/\s+/);let ln="";const lns=[];for(const w of pal){const p2=ln?ln+" "+w:w;if(cx.measureText(p2).width>TW&&ln){lns.push(ln);ln=w}else ln=p2}lns.push(ln);
      lns.slice(-2).forEach((l,i,a)=>cx.fillText(l,40,y-(a.length-1-i)*62));
      {const k=ease(Math.max(0,Math.min(1,(s-TF-0.5)/1.5)));cx.font="600 34px system-ui";
        cx.fillText(`${fmtKm(KM*k).replace(/,0$/,"")} km${UPT!=null?" · +"+nf(UPT*k)+" m":""}${DNT!=null?" · −"+nf(DNT*k)+" m":""}${mx!=null?" · "+nf(mx)+" m máx.":""}`,40,y+60,W-80)}
      cx.font="500 26px system-ui";cx.globalAlpha*=.9;cx.fillText(fecha,40,y+108);if(AUTOR){cx.font="700 30px system-ui";cx.fillText("👤 "+AUTOR,40,y+152,W-80);cx.font="500 26px system-ui"}cx.fillText("Grabado con Andariega · rutas de montaña",40,AUTOR?y+196:y+150);cx.globalAlpha=1}
    if(AUTOR&&c&&!c.intro){cx.font="700 24px system-ui";const tw=Math.min(cx.measureText("👤 "+AUTOR).width,W-300)+28;caja(cx,30,34,tw,52,14,"rgba(12,16,14,.55)");
      cx.fillStyle="#fff";cx.textBaseline="middle";cx.textAlign="left";cx.fillText("👤 "+AUTOR,44,61,tw-28)}
    caja(cx,W-214,34,184,52,14,"#c3262e");cx.fillStyle="#fff";cx.font="800 26px system-ui";cx.textBaseline="middle";cx.textAlign="left";cx.fillText("⛰ Andariega",W-200,61);
    cx.font="500 15px system-ui";cx.globalAlpha=.75;cx.textBaseline="alphabetic";cx.fillText(enEsp?"Relieve: AWS Terrain Tiles · Ortofoto PNOA © IGN":"Relieve: AWS Terrain Tiles · © OpenTopoMap",12,H-12);cx.globalAlpha=1};
  // un fotograma: se espera a que se pinte; solo si falta algún trozo de mapa, a que termine de cargar (como mucho 1,5 s)
  const pintado=()=>new Promise(r=>{let h=false;const f=()=>{if(!h){h=true;r()}};map.once("render",()=>{if(map.areTilesLoaded())f();else{map.once("idle",f);setTimeout(f,1500)}});map.triggerRepaint();setTimeout(f,2500)});
  let blob=null;
  // 1) fotograma a fotograma → MP4 normal
  let cfg=null;const FFX=/firefox/i.test(navigator.userAgent);try{if(window.VideoEncoder&&window.VideoFrame)/* 22 dic 2026: en Firefox el perfil High/Main mete fotogramas B (desordenados) y mp4-muxer los rechaza («Timestamps must be monotonically increasing»); ahí se usa el perfil Baseline, que no los tiene, y en tiempo real */
for(const codec of(FFX?["avc1.42001f","avc1.42e01f"]:["avc1.640028","avc1.4d0028","avc1.42001f"])){const c0={codec,width:WR,height:HR,bitrate:3e6,framerate:FPS};if(FFX)c0.latencyMode="realtime";
    const r=await VideoEncoder.isConfigSupported(c0);if(r&&r.supported){cfg=c0;break}}}catch(e){cfg=null}
  if(cfg){try{await cargaMux();
      const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:"avc",width:WR,height:HR,frameRate:FPS},fastStart:"in-memory",firstTimestampBehavior:"offset"});  /* 12 dic: Firefox saca el primer trozo con marca 0,04 s y el muxer lo rechazaba; «offset» lo corre a 0 */
      let fallo=null;const enc=new VideoEncoder({output:(ch,meta)=>{if(fallo)return;try{mux.addVideoChunk(ch,meta)}catch(e){fallo=e}},error:e=>{fallo=e}});   /* 22 dic: un fallo del muxer ya no salta por cada fotograma */enc.configure(cfg);CUR.enc=enc;
      const T0=Date.now();for(let f=0;f<NF;f++){if(PARA)return;if(fallo)throw fallo;const s=f/FPS,c=escena(s);await pintado();dibuja(s,c);
        const fr=new VideoFrame(cv,{timestamp:Math.round(f*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(fr,{keyFrame:f%(FPS*2)===0});fr.close();
        while(enc.encodeQueueSize>4)await espera(15);
        if(f%10===0)mensaje(`🎬 Creando el vídeo… ${Math.round(f/NF*100)} %<small>Deja la pantalla encendida y no salgas de la app.</small>`)}
      await enc.flush();enc.close();mux.finalize();if(fallo)throw fallo;
      blob=new Blob([mux.target.buffer],{type:"video/mp4"});if(window.DIAG)DIAG.apunta("vídeo 3D",`creado en ${Math.round((Date.now()-T0)/1000)} s (${NF} fotogramas, ${WR}×${HR})`)}
    catch(e){console.warn("vídeo 3D (fotogramas)",e);if(window.DIAG)DIAG.apunta("vídeo 3D","fotogramas fallan: "+(e&&e.message));blob=null;ultD=-1;finC=null;BR=null}}
  if(PARA)return;
  // 2) último recurso: grabar en directo
  if(!blob){const tipos=["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"];
    const tipo=tipos.find(x=>{try{return MediaRecorder.isTypeSupported(x)}catch(e){return false}})||"";
    const rec=new MediaRecorder(cv.captureStream(30),tipo?{mimeType:tipo,videoBitsPerSecond:3e6}:{videoBitsPerSecond:3e6});
    const trozos=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)trozos.push(e.data)};const terminado=new Promise(r=>rec.onstop=r);
    let t0=null,fin=false;const pinta=now=>{if(PARA||fin)return;if(t0==null)t0=now;const s=(now-t0)/1000;if(s>=TT){fin=true;rec.stop();return}
      const c=escena(s);dibuja(s,c);mensaje(`🔴 Grabando el vídeo… ${Math.round(s)} de ${TT} s<small>Deja la pantalla encendida y no salgas de la app.</small>`);requestAnimationFrame(pinta)};
    CUR.rec=rec;rec.start();requestAnimationFrame(pinta);await terminado;if(PARA)return;
    blob=new Blob(trozos,{type:(tipo||"video/webm").split(";")[0]})}
  try{map.remove()}catch(e){}
  if(!blob||!blob.size){mensaje("No se ha podido crear el vídeo en este móvil.");return}
  const ext=/mp4/.test(blob.type)?"mp4":"webm",nom=`andariega-${String(nombre).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w]+/g,"-").toLowerCase().slice(0,40)}-3d${AP?"-apaisado":""}.${ext}`;
  try{navigator.vibrate&&navigator.vibrate([120,80,120])}catch(e){}try{const A=new(window.AudioContext||window.webkitAudioContext)(),o=A.createOscillator(),g=A.createGain();o.frequency.value=880;o.connect(g);g.connect(A.destination);g.gain.setValueAtTime(.2,A.currentTime);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+.4);o.start();o.stop(A.currentTime+.45);setTimeout(()=>A.close(),800)}catch(e){}
  CUR={blob,u:URL.createObjectURL(blob),nombre:nom,titulo:`🏔️ ${nombre}${AUTOR?", por "+AUTOR:""}, grabada con Andariega`};
  ov.innerHTML=`<video src="${CUR.u}" controls autoplay loop playsinline muted></video><div class="v3msg">¡Listo! Compártelo en WhatsApp, Instagram, Facebook…</div>
    <div class="v3bt"><button class="pri" data-v3sh>📤 Compartir</button><button data-v3dl>⬇️ Guardar</button><button data-v3x>Cerrar</button></div>`;
  if(window.DIAG)DIAG.apunta("vídeo 3D",`${nombre} · ${Math.round(blob.size/1e5)/10} MB · ${blob.type}`)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-mtvid]");if(!b)return;const t=MPI.tracks().find(x=>String(x.id)===b.dataset.mtvid);if(t)hacer(t)});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&CUR&&CUR.map&&!ov.hidden&&!(CUR&&CUR.blob)){cerrar();setTimeout(()=>toast("Se ha cancelado el vídeo porque saliste de la app. Prueba otra vez sin salir.",6000),300)}});
window.VIDEO3D={ok,hacer,alrededor};
})();

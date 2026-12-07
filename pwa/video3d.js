/* ---------- 🎬 Vídeo 3D para redes (7 dic 2026) ----------
   Un botón más en el detalle de un track tuyo (Mis cosas › track › «Más»), junto a «🖼 Imagen para redes».
   · Vídeo vertical 720×1280 de ~36 s: 30 s de sobrevuelo siguiendo el recorrido (relieve 3D + ortofoto PNOA, línea fucsia que se va
     dibujando, km / altura / subida abajo; salida, llegada, cumbres por las que pasas y tus 📍 con su nombre) y 6 s finales con
     la ruta entera, el título y los datos.
   · La librería 3D (MapLibre 4.7.1) solo se descarga al pulsar el botón: quien no lo usa no carga nada.
   · Se graba en directo (MediaRecorder sobre un lienzo): hay que dejar la pantalla encendida. MP4 si el móvil lo sabe hacer; si no, WebM.
   · Alturas: las del track (teselas, «ac:2») o, si no tiene, se piden a las teselas (MISPUNTOS.demPts).
   Para quitarlo: borrar 'video3d' de _mods en pwa/build_pwa.py (el botón no sale si VIDEO3D no existe). */
(function(){
const MPI=window.MISPUNTOS;if(!MPI)return;
const W=720,H=1280,T_VUELO=30,T_FIN=6,ML="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl";
const ok=()=>{try{return!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&window.WebGL2RenderingContext&&document.createElement("canvas").getContext("webgl2"))}catch(e){return false}};
let LIB=null;
function cargaLib(){if(window.maplibregl)return Promise.resolve();if(LIB)return LIB;
  LIB=new Promise((ok,no)=>{const l=document.createElement("link");l.rel="stylesheet";l.href=ML+".css";document.head.appendChild(l);
    const s=document.createElement("script");s.src=ML+".js";s.onload=()=>ok();s.onerror=()=>{LIB=null;no(new Error("sin librería"))};document.head.appendChild(s)});return LIB}
document.head.insertAdjacentHTML("beforeend",`<style>
.v3ov{position:fixed;inset:0;z-index:3000;background:#0b0f0d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;box-sizing:border-box}
.v3ov[hidden]{display:none}
.v3st{position:relative;width:${W}px;height:${H}px;transform-origin:top left;overflow:hidden;border-radius:14px;flex:none}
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
function etiqueta(c,txt,x,y,bg){c.font="800 26px system-ui";const w=c.measureText(txt).width+28;let bx=Math.max(12,Math.min(W-w-12,x-w/2)),by=y-78;
  c.strokeStyle="#fff";c.lineWidth=3;c.beginPath();c.moveTo(x,y-8);c.lineTo(x,by+44);c.stroke();caja(c,bx,by,w,44,12,bg);c.fillStyle="#fff";c.textBaseline="middle";c.fillText(txt,bx+14,by+23)}
function cerrar(){PARA=true;try{CUR&&CUR.rec&&CUR.rec.state!=="inactive"&&CUR.rec.stop()}catch(e){}try{CUR&&CUR.map&&CUR.map.remove()}catch(e){}if(CUR&&CUR.u)URL.revokeObjectURL(CUR.u);CUR=null;ov.hidden=true;ov.innerHTML=""}
ov.addEventListener("click",async e=>{
  if(e.target.closest("[data-v3x]")){cerrar();return}
  if(e.target.closest("[data-v3dl]")&&CUR&&CUR.blob){const a=document.createElement("a");a.href=CUR.u;a.download=CUR.nombre;document.body.appendChild(a);a.click();a.remove();return}
  if(e.target.closest("[data-v3sh]")&&CUR&&CUR.blob){const f=new File([CUR.blob],CUR.nombre,{type:CUR.blob.type});
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:CUR.titulo,text:CUR.titulo});return}}catch(er){if(er&&er.name==="AbortError")return}
    toast("Tu móvil no deja compartirlo directamente: guárdalo y súbelo desde la galería",6000)}});
function mensaje(h){const m=ov.querySelector(".v3msg");if(m)m.innerHTML=h}

async function hacer(t){if(!ok()){toast("Este móvil no puede crear el vídeo");return}
  PARA=false;ov.hidden=false;ov.innerHTML=`<div class="v3msg">🎬 Preparando el vídeo…<small>Deja la pantalla encendida y no salgas de la app.</small></div><div class="v3bt"><button data-v3x>Cancelar</button></div>`;
  try{await cargaLib()}catch(e){mensaje("No se ha podido cargar el 3D. Mira la conexión y prueba otra vez.");return}
  // recorrido con alturas (como mucho ~700 puntos)
  let p=MPI.ptsOf?MPI.ptsOf(t):t.pts;if(!p||p.length<2){mensaje("Este track no tiene recorrido.");return}
  if(p.some(q=>q[2]==null)&&MPI.demPts){const h=await MPI.demPts(p);if(h)p=h}
  if(PARA)return;
  const st=Math.max(1,Math.ceil(p.length/700)),S=[];let dd=0;
  for(let i=0;i<p.length;i+=st){const q=[p[i][1],p[i][0],p[i][2]];if(S.length)dd+=dist(S[S.length-1],q);q[3]=dd;S.push(q)}
  {const q=[p[p.length-1][1],p[p.length-1][0],p[p.length-1][2]];if(S[S.length-1][0]!==q[0]||S[S.length-1][1]!==q[1]){dd+=dist(S[S.length-1],q);q[3]=dd;S.push(q)}}
  const L=dd||1,conAlt=S.every(q=>q[2]!=null&&isFinite(q[2])),KM=+t.km>0?+t.km*1000:L,UPT=t.up!=null?+t.up:null;   // km y desnivel: los del track (los de la app)
  // subida acumulada (mismo cálculo que la app: tramos de 60 m, repechos de 4 m), escalada al desnivel del track
  const UP=new Array(S.length).fill(0);if(conAlt){let U=0,ref=null,j0=0,sum=0;
    for(let i=0;i<S.length;i++){sum+=S[i][2];while(S[i][3]-S[j0][3]>60){sum-=S[j0][2];j0++}const e=sum/(i-j0+1);if(ref==null)ref=e;else if(e-ref>=4){U+=e-ref;ref=e}else if(ref-e>=4)ref=e;UP[i]=U}
    const k=UPT&&UP[S.length-1]?UPT/UP[S.length-1]:1;for(let i=0;i<UP.length;i++)UP[i]*=k}
  const enD=d=>{let lo=0,hi=S.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m][3]<d)lo=m;else hi=m}const a=S[lo],b=S[hi],u=b[3]>a[3]?(d-a[3])/(b[3]-a[3]):0;
    return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,z:a[2]!=null?a[2]+(b[2]-a[2])*u:null,i:lo,up:UP[lo]+(UP[hi]-UP[lo])*u}};
  const dDe=(la,lo)=>{let b=1e18,bd=0;for(const q of S){const k=dist(q,[lo,la]);if(k<b){b=k;bd=q[3]}}return{d:bd,m:b}};
  // cumbres por las que pasas y tus puntos 📍
  const MARC=[];
  try{for(const c of(window.CIMAS?CIMAS.de(t):[])){const r=dDe(c.lat,c.lon);MARC.push({t:"▲ "+(c.c||c.n||"Cumbre")+(c.a?" · "+nf(c.a)+" m":""),lon:c.lon,lat:c.lat,d:r.d,bg:"#7a3b10"})}}catch(e){}
  for(const w of t.w||[])if(isFinite(w.lat)&&isFinite(w.lon)){const r=dDe(w.lat,w.lon);if(r.m<400)MARC.push({t:"📍 "+(w.n||"Punto").slice(0,28),lon:w.lon,lat:w.lat,d:r.d,bg:"#1a4bb0"})}
  const bb=S.reduce((b,q)=>[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[0]),Math.max(b[3],q[1])],[180,90,-180,-90]);
  const nombre=t.n||"Mi ruta",fecha=(()=>{const d=new Date(t.fh||t.f||Date.now());return isNaN(d)?"":d.toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"})})();
  const mx=conAlt?Math.max(...S.map(q=>q[2])):null;
  // escenario: el mapa se dibuja a 720×1280 y se ve encogido en la pantalla
  const esc=Math.min((innerWidth-24)/W,(innerHeight-170)/H);
  ov.innerHTML=`<div class="v3wrap" style="width:${W*esc}px;height:${H*esc}px"><div class="v3st" style="transform:scale(${esc})"><div id="v3m" style="position:absolute;inset:0"></div><canvas id="v3c" width="${W}" height="${H}" style="position:absolute;inset:0"></canvas></div></div>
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
      {id:"todo",type:"line",source:"todo",paint:{"line-color":"#fff","line-width":3,"line-opacity":0.35}},
      {id:"rutab",type:"line",source:"ruta",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#fff","line-width":11}},
      {id:"ruta",type:"line",source:"ruta",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ff1aa8","line-width":7}},
      {id:"ext",type:"circle",source:"ext",paint:{"circle-radius":10,"circle-color":["get","c"],"circle-stroke-color":"#fff","circle-stroke-width":4}},
      {id:"yo",type:"circle",source:"yo",paint:{"circle-radius":11,"circle-color":"#ff1aa8","circle-stroke-color":"#fff","circle-stroke-width":4}}],
     terrain:{source:"dem",exaggeration:1.35},sky:{"sky-color":"#8ec5f0","horizon-color":"#dbe9f4","fog-color":"#dbe9f4","sky-horizon-blend":0.6,"horizon-fog-blend":0.6,"fog-ground-blend":0.4}},
    center:[S[0][0],S[0][1]],zoom:14,pitch:62});
  CUR={map};
  const listo=()=>new Promise(r=>{let h=false;const f=()=>{if(!h){h=true;r()}};map.once("idle",f);map.triggerRepaint();setTimeout(f,7000)});
  try{await new Promise((ok,no)=>{map.once("load",ok);map.once("error",e=>{if(e&&e.error&&/WebGL/i.test(String(e.error.message||"")))no(e.error)});setTimeout(ok,15000)})}catch(e){mensaje("Este móvil no puede dibujar el 3D.");return}
  // cámara: sigue el recorrido mirando ~900 m por delante, con el giro suavizado
  let BR=null;const cam=u=>{const e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,d=L*(0.01+0.98*e),q=enD(d),a=enD(Math.min(L,d+900)),b=enD(Math.max(0,d-150));
    const br=rumbo([b.x,b.y],[a.x,a.y]);if(BR==null)BR=br;else BR+=ang(br-BR)*0.06;return{q,d,br:BR}};
  const finCam=()=>map.cameraForBounds([[bb[0],bb[1]],[bb[2],bb[3]]],{padding:{top:170,bottom:560,left:70,right:70}});
  // primero se pasa por el recorrido para que se descarguen los mapas (si no, el vídeo saldría con huecos)
  for(let k=0;k<=12&&!PARA;k++){const c=cam(k/12);map.jumpTo({center:[c.q.x,c.q.y],zoom:14.3,pitch:62,bearing:c.br});await listo();mensaje(`🎬 Cargando el mapa de la zona… ${Math.round(k/12*100)} %<small>Deja la pantalla encendida y no salgas de la app.</small>`)}
  if(PARA)return;{const c=finCam();map.jumpTo({center:c.center,zoom:c.zoom,pitch:35,bearing:0});await listo()}
  BR=null;if(PARA)return;
  // grabación en directo de un lienzo: el mapa + lo que se pinta encima
  const cv=document.getElementById("v3c"),cx=cv.getContext("2d"),mc=map.getCanvas();
  const tipos=["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"];
  const tipo=tipos.find(x=>{try{return MediaRecorder.isTypeSupported(x)}catch(e){return false}})||"";
  const rec=new MediaRecorder(cv.captureStream(30),tipo?{mimeType:tipo,videoBitsPerSecond:5e6}:{videoBitsPerSecond:5e6});
  const trozos=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)trozos.push(e.data)};
  const terminado=new Promise(r=>rec.onstop=r);
  let t0=null,ultD=-1,fin=false,finC=null;
  const pinta=(now)=>{if(PARA||fin)return;if(t0==null)t0=now;const s=(now-t0)/1000;
    if(s<T_VUELO){const c=cam(s/T_VUELO);map.jumpTo({center:[c.q.x,c.q.y],zoom:14.3,pitch:62,bearing:c.br});
      if(Math.abs(c.d-ultD)>L/400||ultD<0){ultD=c.d;const co=[];for(let i=0;i<=c.q.i;i++)co.push([S[i][0],S[i][1]]);co.push([c.q.x,c.q.y]);
        map.getSource("ruta").setData({type:"Feature",geometry:{type:"LineString",coordinates:co}});map.getSource("yo").setData({type:"Point",coordinates:[c.q.x,c.q.y]})}
      cx.drawImage(mc,0,0,W,H);
      // salida, llegada, cumbres y puntos cerca de donde vas
      const mk=[{t:"Salida",lon:S[0][0],lat:S[0][1],d:0,bg:"#2a7a3b"},...MARC,{t:"Llegada",lon:S[S.length-1][0],lat:S[S.length-1][1],d:L,bg:"#111"}];
      for(const m of mk){if(m.d<c.d-250||m.d>c.d+1200)continue;try{const pt=map.project([m.lon,m.lat]);if(pt.x>-50&&pt.x<W+50&&pt.y>120&&pt.y<H-200)etiqueta(cx,m.t,pt.x,pt.y,m.bg)}catch(e){}}
      // datos de abajo
      const bx=[[fmtKm(c.d*KM/L),"km"],[c.q.z!=null?nf(c.q.z):"–","altura (m)"],[conAlt?"+"+nf(c.q.up):"–","subida (m)"]];
      bx.forEach((b,i)=>{const w=(W-60-28)/3,x=30+i*(w+14);caja(cx,x,H-150,w,106,20,"rgba(0,0,0,.62)");cx.fillStyle="#fff";cx.textAlign="center";cx.textBaseline="alphabetic";
        cx.font="800 44px system-ui";cx.fillText(b[0],x+w/2,H-150+56);cx.font="500 22px system-ui";cx.globalAlpha=.85;cx.fillText(b[1],x+w/2,H-150+90);cx.globalAlpha=1});
      cx.textAlign="left"}
    else if(s<T_VUELO+T_FIN){if(!finC){finC=finCam();map.getSource("ruta").setData({type:"Feature",geometry:{type:"LineString",coordinates:S.map(q=>[q[0],q[1]])}});map.getSource("yo").setData({type:"Point",coordinates:[S[S.length-1][0],S[S.length-1][1]]})}
      const u=Math.min(1,(s-T_VUELO)/2.5),e=1-Math.pow(1-u,3),q=enD(L);
      map.jumpTo({center:[q.x+(finC.center.lng-q.x)*e,q.y+(finC.center.lat-q.y)*e],zoom:14.3+(finC.zoom-14.3)*e,pitch:62-27*e,bearing:(BR||0)*(1-e)});
      cx.drawImage(mc,0,0,W,H);const g=cx.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.78)");cx.fillStyle=g;cx.fillRect(0,H*.45,W,H*.55);
      cx.globalAlpha=Math.min(1,(s-T_VUELO)/1.2);cx.fillStyle="#fff";cx.textAlign="left";cx.textBaseline="alphabetic";
      cx.font="800 54px system-ui";let y=H-330;const pal=nombre.split(/\s+/);let ln="";const lns=[];for(const w of pal){const p2=ln?ln+" "+w:w;if(cx.measureText(p2).width>W-80&&ln){lns.push(ln);ln=w}else ln=p2}lns.push(ln);
      lns.slice(-2).forEach((l,i,a)=>cx.fillText(l,40,y-(a.length-1-i)*62));
      cx.font="600 34px system-ui";cx.fillText(`${fmtKm(KM).replace(/,0$/,"")} km${UPT!=null?" · +"+nf(UPT)+" m":""}${mx!=null?" · "+nf(mx)+" m máx.":""}`,40,y+60);
      cx.font="500 26px system-ui";cx.globalAlpha*=.9;cx.fillText(fecha,40,y+108);cx.fillText("Grabado con Andariega · rutas de montaña",40,y+150);cx.globalAlpha=1}
    else{fin=true;rec.stop();return}
    // marca y créditos
    caja(cx,W-214,34,184,52,14,"#c3262e");cx.fillStyle="#fff";cx.font="800 26px system-ui";cx.textBaseline="middle";cx.textAlign="left";cx.fillText("⛰ Andariega",W-200,61);
    cx.font="500 15px system-ui";cx.globalAlpha=.75;cx.textBaseline="alphabetic";cx.fillText(enEsp?"Relieve: AWS Terrain Tiles · Ortofoto PNOA © IGN":"Relieve: AWS Terrain Tiles · © OpenTopoMap",12,H-12);cx.globalAlpha=1;
    mensaje(`🔴 Grabando el vídeo… ${Math.min(T_VUELO+T_FIN,Math.round(s))} de ${T_VUELO+T_FIN} s<small>Deja la pantalla encendida y no salgas de la app.</small>`);
    requestAnimationFrame(pinta)};
  CUR.rec=rec;rec.start(1000);requestAnimationFrame(pinta);
  await terminado;if(PARA)return;
  try{map.remove()}catch(e){}
  const blob=new Blob(trozos,{type:(tipo||"video/webm").split(";")[0]});if(!blob.size){mensaje("No se ha podido grabar el vídeo en este móvil.");return}
  const ext=/mp4/.test(blob.type)?"mp4":"webm",nom=`andariega-${String(nombre).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w]+/g,"-").toLowerCase().slice(0,40)}-3d.${ext}`;
  CUR={blob,u:URL.createObjectURL(blob),nombre:nom,titulo:`🏔️ ${nombre}, grabada con Andariega`};
  ov.innerHTML=`<video src="${CUR.u}" controls autoplay loop playsinline muted></video><div class="v3msg">¡Listo! Compártelo en WhatsApp, Instagram, Facebook…</div>
    <div class="v3bt"><button class="pri" data-v3sh>📤 Compartir</button><button data-v3dl>⬇️ Guardar</button><button data-v3x>Cerrar</button></div>`;
  if(window.DIAG)DIAG.apunta("vídeo 3D",`${nombre} · ${Math.round(blob.size/1e5)/10} MB · ${blob.type}`)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-mtvid]");if(!b)return;const t=MPI.tracks().find(x=>String(x.id)===b.dataset.mtvid);if(t)hacer(t)});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&CUR&&CUR.map&&!ov.hidden&&!(CUR&&CUR.blob)){cerrar();setTimeout(()=>toast("Se ha cancelado el vídeo porque saliste de la app. Prueba otra vez sin salir.",6000),300)}});
window.VIDEO3D={ok,hacer};
})();

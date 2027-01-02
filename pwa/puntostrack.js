/* ---------- 📌 Puntos añadidos a mano a los tracks (3 dic 2026) ----------
   Los administradores y editores pueden añadir puntos con nombre (fuente, cabaña, collado…) al track de una ruta del grupo,
   como los que traen algunos GPX. En la ficha: «📌 Añadir punto al track» → tocas en el recorrido → escribes el nombre.
   Se guardan en Firestore › correcciones/wp_<id> = {k:"<co>|wp:<id>", co, typ:"wp", u:<entrada de la ruta>, s:JSON [nombre,lat,lon,km,altura], t, por}
   y la app los junta con los del GPX (r.gx.w) al arrancar. Los ve todo el mundo. */
(function(){
const PRJ="losdelasclaras-rutas",KEY="AIzaSyBzYlxsZhJVPJpCk0_EgxaplD7zWMOOg1I",CK="ldc-wpx";
let EX=store.get(CK,[]);   // [{id,u,w:[n,lat,lon,km,alt]}]
const em=()=>{const u=window.LDCFB&&LDCFB.user&&LDCFB.user();return u&&u.email?u.email.toLowerCase():""};
const puedo=()=>window.SELECCIONES&&SELECCIONES.puedo?SELECCIONES.puedo():Promise.resolve(false);
let ADM=false;
function junta(){const por={};for(const x of EX)(por[x.u]||(por[x.u]=[])).push(x.w.slice(0,5).concat([x.id,x.w[5]||""]));   // 2 ene 2027: [6] = icono propio (pwa/wpicos.js)
  for(const r of R){const g=r.gx;if(!g||!r.u)continue;if(!g._w0)g._w0=g.w||[];const ex=por[r.u]||[];
    if(!ex.length&&!g._wx){continue}
    g._wx=ex.length;const w=g._w0.concat(ex).sort((a,b)=>a[3]-b[3]);if(w.length)g.w=w;else delete g.w}}
junta();
const fsv=v=>v==null?null:"stringValue"in v?v.stringValue:"integerValue"in v?+v.integerValue:null;
async function carga(){if(!navigator.onLine)return;
  try{const r=await fetch(`https://firestore.googleapis.com/v1/projects/${PRJ}/databases/(default)/documents:runQuery?key=${KEY}`,{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({structuredQuery:{from:[{collectionId:"correcciones"}],where:{fieldFilter:{field:{fieldPath:"typ"},op:"EQUAL",value:{stringValue:"wp"}}}}})});
    if(!r.ok)return;const j=await r.json(),out=[];
    for(const x of j){const d=x.document;if(!d)continue;const f=d.fields||{};let w=null;try{w=JSON.parse(fsv(f.s)||"null")}catch(e){}
      if(w&&w.length>=4&&fsv(f.u))out.push({id:d.name.split("/").pop().replace(/^wp_/,""),u:fsv(f.u),w})}
    if(JSON.stringify(out)!==JSON.stringify(EX)){EX=out;store.set(CK,EX);junta()}}catch(e){}}
setTimeout(carga,4500);

document.head.insertAdjacentHTML("beforeend",`<style>
.wpadd{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:8px;width:100%;min-height:48px;margin:6px 0 10px;border-radius:14px;border:2px dashed #e8711a;background:#fff7ef;color:#a04a00;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.wpdel{flex:none;margin-left:auto;border:0;background:#f1f3f7;color:#b00020;border-radius:9px;min-width:36px;height:36px;font-size:16px;cursor:pointer}
.wpban{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:5000;width:min(94vw,460px);background:#1d2433;color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 6px 24px rgba(0,0,0,.35);display:flex;align-items:center;gap:10px;font-weight:700;font-size:15.5px}
.wpban button{flex:none;border:0;border-radius:11px;padding:10px 14px;font:inherit;font-weight:800;background:#fff;color:#1d2433;cursor:pointer}
.wpdlg{position:fixed;inset:0;z-index:6300;background:rgba(10,18,40,.5);display:grid;place-items:center;padding:16px}
.wpdlg>div{background:var(--card,#fff);color:var(--ink);border-radius:20px;padding:18px;width:min(420px,100%);box-shadow:0 10px 40px rgba(0,0,0,.3)}
.wpdlg h3{margin:0 0 4px;font-size:20px}.wpdlg p{margin:0 0 12px;color:var(--muted);font-size:14.5px}
.wpdlg input{width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1.5px solid var(--edge,#ccd);font:inherit;font-size:17px;background:var(--card,#fff);color:var(--ink)}
.wpdlg .bt{display:flex;gap:8px;margin-top:14px}.wpdlg .bt button{flex:1;padding:13px;border-radius:13px;border:0;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.wpdlg .si{background:#e8711a;color:#fff}.wpdlg .no{background:#f1f3f7;color:#3a4357}
.wpleaflet{cursor:crosshair!important}
</style>`);

// el botón en la ficha (abajo o a pantalla completa) y la ✕ en los puntos añadidos a mano
function decora(root){if(!ADM||!root)return;const f=root.querySelector(".fru");if(!f)return;
  const b=f.querySelector("[data-frgt]");if(!b)return;const id=+b.dataset.frgt,r=R[id];if(!r||!r.gx||!r.u)return;
  if(!f.querySelector(".wpadd")){const w=f.querySelector(".frwp"),p=f.querySelector(".frperf");const h=`<button type="button" class="wpadd" data-wpadd="${id}">📌 Añadir punto al track <small style="font-weight:600;font-size:13px;opacity:.75">solo lo ven los administradores</small></button>`;
    if(w)w.insertAdjacentHTML("afterend",h);else if(p)p.insertAdjacentHTML("afterend",h)}
  const g=r.gx;f.querySelectorAll(".frwp [data-frwi]").forEach(bt=>{const q=(g.w||[])[+bt.dataset.frwi];if(q&&q[5]&&!bt.querySelector(".wpdel"))bt.insertAdjacentHTML("beforeend",`<span class="wpdel" role="button" data-wpdel="${esc(q[5])}" aria-label="Quitar este punto">✕</span>`)})}
const repasa=()=>{decora(document.getElementById("sheet"));decora(document.getElementById("ov"))};
for(const id of ["sheet","ov"]){const el=document.getElementById(id);if(el)new MutationObserver(()=>{if(ADM)repasa()}).observe(el,{childList:true,subtree:true})}
async function miraAdm(){ADM=await puedo();if(ADM)repasa();else document.querySelectorAll(".wpadd,.wpdel").forEach(x=>x.remove())}
setTimeout(miraAdm,5500);let ultU="";setInterval(()=>{const e=em();if(e!==ultU){ultU=e;miraAdm()}},4000);

// distancias en metros
const dm=(a,b,c,d)=>{const k=Math.cos(a*Math.PI/180);return Math.hypot((a-c)*111320,(b-d)*111320*k)};
let MODO=null;
// la ficha otra vez (cerrándola antes un momento, para que los puntos del mapa se repinten)
function reabre(id){const sh=document.getElementById("sheet");if(sh)sh.hidden=true;setTimeout(()=>openRoute(id),30)}
function fin(){if(!MODO)return;map.off("click",MODO.on);map.getContainer().classList.remove("wpleaflet");if(MODO.ban)MODO.ban.remove();if(MODO.mk)MODO.mk.remove();if(MODO.lay)MODO.lay.remove();MODO=null}
/* 2 ene 2027: mientras se añaden, los puntos del track a la vista (los de antes y los nuevos) */
function pintaPts(r){if(!MODO)return;if(!MODO.lay)MODO.lay=L.layerGroup().addTo(map);MODO.lay.clearLayers();(r.gx.w||[]).forEach((q,i)=>MODO.lay.addLayer(L.marker([q[1],q[2]],{zIndexOffset:900,interactive:false,icon:L.divIcon({className:"",html:window.FRWMK?FRWMK(q,i):`<div class="frwk">${i+1}</div>`,iconSize:[0,0]})}).bindTooltip(esc(q[0]),{permanent:true,direction:"right",offset:[12,0],className:"lbl mpl",interactive:false})))}
async function empieza(id){const r=R[id];if(!r||!r.gx)return;fin();
  if(typeof ovCloseAll==="function")try{ovCloseAll()}catch(e){}
  if(typeof showView==="function")showView("mapa");openRoute(id);
  if(!r.gx.ln){toast("Preparando el track…");const ok=window.loadTracks?await loadTracks():false;if(!ok||!r.gx.ln){toast("Sin conexión: no puedo cargar el track");return}}
  const sh=document.getElementById("sheet");if(sh){sh.classList.remove("full");sh.hidden=true}
  if(window.showTrack)showTrack(r);
  // 2 ene 2027 (Jonathan): el zoom se queda como estaba; solo se encuadra si el track no está a la vista
  try{const bb=L.latLngBounds(r.gx.ln.map(q=>[q[0],q[1]]));if(!map.getBounds().intersects(bb))map.fitBounds(bb,{padding:[40,40]})}catch(e){}
  const ban=document.createElement("div");ban.className="wpban";ban.innerHTML=`<span style="flex:1">📌 Toca en el track el sitio del punto</span><button type="button">✓ Terminar</button>`;document.body.appendChild(ban);
  ban.querySelector("button").onclick=()=>{fin();reabre(id)};
  const on=e=>{const ln=r.gx.ln,la=e.latlng.lat,lo=e.latlng.lng;let bi=0,bd=1e12;for(let i=0;i<ln.length;i++){const d=dm(la,lo,ln[i][0],ln[i][1]);if(d<bd){bd=d;bi=i}}
    if(bd>150){toast("Toca más cerca de la línea del track");return}
    let cum=0,tot=0;for(let i=1;i<ln.length;i++){const d=dm(ln[i-1][0],ln[i-1][1],ln[i][0],ln[i][1]);tot+=d;if(i<=bi)cum+=d}
    const km=Math.round((r.gx.km&&tot?cum*r.gx.km*1000/tot:cum)/10)/100;
    let alt=ln[bi][2];if(alt==null&&r.gx.pf&&r.gx.pf.length){let b=r.gx.pf[0];for(const q of r.gx.pf)if(Math.abs(q[0]-km)<Math.abs(b[0]-km))b=q;alt=b[1]}
    const q=[ln[bi][0],ln[bi][1]];if(MODO.mk)MODO.mk.remove();
    MODO.mk=L.marker(q,{zIndexOffset:1000,icon:L.divIcon({className:"",html:`<div class="frwk">📌</div>`,iconSize:[0,0]})}).addTo(map);
    nombre(r,id,[q[0],q[1],km,alt!=null?Math.round(alt):null])};
  map.getContainer().classList.add("wpleaflet");map.on("click",on);MODO={on,ban,id};pintaPts(r)}
async function nombre(r,id,d){if(!MODO||MODO.ocupado)return;MODO.ocupado=1;
  const sub="Km "+String(d[2]).replace(".",",")+(d[3]!=null?" · "+Number(d[3]).toLocaleString("es-ES")+" m":"");
  const rr=window.WPI&&WPI.pide?await WPI.pide({tit:"📌 Punto del track · "+sub}):(()=>{const n=prompt("Nombre del punto ("+sub+")","");return n&&n.trim()?{n:n.trim(),ic:"otro"}:null})();
  if(MODO){MODO.ocupado=0;if(MODO.mk){MODO.mk.remove();MODO.mk=null}}
  if(!rr)return;const n=rr.n.replace(/\s+/g," ").slice(0,60);
  const pid=Date.now().toString(36)+Math.random().toString(36).slice(2,6),w=[n,+d[0].toFixed(5),+d[1].toFixed(5),d[2],d[3],rr.ic||"otro"];
  try{toast("Guardando…");const co=SELECCIONES.coMio?SELECCIONES.coMio():"g",a=await LDCFB.load();await a.fs.setDoc(a.fs.doc(a.db,"correcciones","wp_"+pid),{k:co+"|wp:"+pid,co,typ:"wp",u:r.u,n:n,s:JSON.stringify(w),t:Date.now(),por:em()});
    EX=EX.concat({id:pid,u:r.u,w});store.set(CK,EX);junta();pintaPts(r);
    toast("📌 «"+n+"» añadido (lo verá todo el mundo). Toca otro sitio o «✓ Terminar».",5000)}
  catch(e){toast("No se ha podido guardar: "+((e&&e.code)||"sin conexión"),6000)}}
async function borra(pid){const x=EX.find(y=>y.id===pid);if(!x)return;if(!confirm(`¿Quitar el punto «${x.w[0]}» del track? Se quita para todos.`))return;
  try{const a=await LDCFB.load();await a.fs.deleteDoc(a.fs.doc(a.db,"correcciones","wp_"+pid));EX=EX.filter(y=>y.id!==pid);store.set(CK,EX);junta();
    const r=R.find(r=>r.u===x.u);if(r){const ov=document.getElementById("ov");if(ov&&!ov.hidden&&typeof ovShow==="function")ovShow({t:"route",id:r.id});else reabre(r.id)}toast("Punto quitado")}
  catch(e){toast("No se ha podido quitar: "+((e&&e.code)||"sin conexión"))}}
document.addEventListener("click",e=>{const a=e.target.closest("[data-wpadd]");if(a){e.preventDefault();e.stopPropagation();empieza(+a.dataset.wpadd);return}
  const d=e.target.closest("[data-wpdel]");if(d){e.preventDefault();e.stopPropagation();borra(d.dataset.wpdel)}},true);
window.PUNTOSTRACK={carga,lista:()=>EX};
})();

/* ---------- ✏️ Track orientativo en las cumbres del Trofeo FEMPA (2 ene 2027, idea de Jonathan) ----------
   Para las cumbres situadas del trofeo que no tienen ruta ni reportaje en la app. Solo administradores:
   · En un track dibujado (Mis cosas, src "dib"): botón «🏅 Poner en una cumbre del trofeo» → propone la más cercana al track → se guarda.
   · En la ficha de la cumbre: «🗑 Quitar el track orientativo» (para cambiarlo, se pone otro encima).
   Todos: en la lista «✏️ Track orientativo»; en el mapa, línea a rayas; aviso en la ficha y antes de Seguir o bajar el GPX.
   Firestore › correcciones/fe_<nº> = {k:"g|fe:<nº>", co:"g", typ:"fe", u:"", n:<cumbre>, s:JSON {n,km,up,dn}, tr:JSON [[lat,lon,alt]…], t, por}.
   La app lo lee directamente (como los puntos de puntostrack.js); el robot lo ignora. Mientras el reto es borrador solo lo piden los administradores.
   Para quitarlo: borrar 'trofeotrk' de _mods en build_pwa.py (retos.js y mistracks.js lo miran con window.FETRK). */
(function(){
const PRJ="losdelasclaras-rutas",KEY="AIzaSyBzYlxsZhJVPJpCk0_EgxaplD7zWMOOg1I",CK="ldc-fetrk";
const ADM=["losdelasclaras@gmail.com","jcrespopazos@gmail.com"];
const em=()=>{const u=window.LDCFB&&LDCFB.user&&LDCFB.user();return u&&u.email?u.email.toLowerCase():""},adm=()=>ADM.includes(em());
const sh=document.getElementById("sheet");
let EX=store.get(CK,{})||{},V=1,LAY=null;
const F=()=>window.FEMPA27||[],cum=n=>F().find(x=>x[0]===+n);
const dm=(a,b)=>{const k=Math.cos(a[0]*Math.PI/180);return Math.hypot((a[0]-b[0])*111320,(a[1]-b[1])*111320*k)};
// metros de la cumbre a la línea del track (por tramos: entre dos puntos puede haber mucha distancia)
function lejos(p,ln){const k=Math.cos(p[0]*Math.PI/180),X=q=>(q[1]-p[1])*111320*k,Y=q=>(q[0]-p[0])*111320;let m=1e12;
  for(let i=1;i<ln.length;i++){const ax=X(ln[i-1]),ay=Y(ln[i-1]),dx=X(ln[i])-ax,dy=Y(ln[i])-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l)):0;m=Math.min(m,Math.hypot(ax+t*dx,ay+t*dy))}return m}
function cambia(o){EX=o;V++;store.set(CK,EX);try{if(window.RETOS)RETOS.pinta()}catch(e){}}
const fsv=v=>v==null?null:"stringValue"in v?v.stringValue:"integerValue"in v?+v.integerValue:null;
async function carga(){if(!navigator.onLine||(window.FEMPA27_BORRADOR&&!adm()))return;
  try{const r=await fetch(`https://firestore.googleapis.com/v1/projects/${PRJ}/databases/(default)/documents:runQuery?key=${KEY}`,{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({structuredQuery:{from:[{collectionId:"correcciones"}],where:{fieldFilter:{field:{fieldPath:"typ"},op:"EQUAL",value:{stringValue:"fe"}}}}})});
    if(!r.ok)return;const o={};
    for(const x of await r.json()){const d=x.document;if(!d)continue;const f=d.fields||{},num=+d.name.split("/").pop().replace(/^fe_/,"");
      try{const s=JSON.parse(fsv(f.s)||"{}"),ln=JSON.parse(fsv(f.tr)||"[]");if(num&&Array.isArray(ln)&&ln.length>1)o[num]=Object.assign({},s,{ln})}catch(e){}}
    if(JSON.stringify(o)!==JSON.stringify(EX))cambia(o)}catch(e){}}
setTimeout(carga,5000);{let u="";setInterval(()=>{const e=em();if(e!==u){u=e;carga()}},4000)}
const de=n=>{const x=EX[n];return x&&x.ln&&x.ln.length>1?x:null};
// como ruta para Seguir y el GPX (gx.dib = dibujado: los dos ya avisan de que es orientativo)
const ruta=n=>{const x=de(n),c=cum(n);return x&&c?{u:"fe:"+n,ti:c[1]+" (track orientativo)",gx:{ln:x.ln,km:x.km,up:x.up,dib:1}}:null};

document.head.insertAdjacentHTML("beforeend",`<style>
.feav{border:2px solid #e8a317;background:#fff8e6;color:#5c3d00;border-radius:14px;padding:11px 13px;margin:12px 0;font-size:16px;line-height:1.4}.feav b{display:block;font-size:17px;margin-bottom:3px}
.febt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.febt .btn{min-height:52px;font-size:17px;justify-content:center}
.feadm{width:100%;min-height:50px;margin-top:8px;border-radius:14px;border:2px dashed #e8711a;background:#fff7ef;color:#a04a00;font:inherit;font-weight:800;font-size:16px;cursor:pointer;padding:8px}
.fedlg{position:fixed;inset:0;z-index:6300;background:rgba(10,18,40,.55);display:grid;place-items:center;padding:14px}
.fedlg>div{background:var(--card,#fff);color:var(--ink);border-radius:20px;padding:18px;width:min(460px,100%);max-height:90vh;overflow:auto;box-sizing:border-box;font-size:16.5px;line-height:1.4}
.fedlg h3{margin:0 0 8px;font-size:21px}.fedlg p{margin:8px 0}.fedlg ul{margin:6px 0;padding-left:20px}
.fedlg select{width:100%;min-height:52px;font:inherit;font-size:17px;border-radius:12px;border:1.5px solid var(--edge,#ccc);background:var(--card,#fff);color:var(--ink);padding:0 10px}
.fedlg .ok,.fedlg .no{width:100%;min-height:52px;border:0;border-radius:13px;font:inherit;font-weight:800;font-size:17px;margin-top:10px;cursor:pointer}.fedlg .ok{background:#1e8e3e;color:#fff}.fedlg .ok.r{background:#c3262e}.fedlg .no{background:#f1f3f7;color:#3a4357}
</style>`);
function dlg(h){const d=document.createElement("div");d.className="fedlg";d.innerHTML=`<div role="dialog" aria-modal="true">${h}</div>`;document.body.appendChild(d);
  d.addEventListener("click",e=>{if(e.target===d||e.target.closest(".no"))d.remove()});return d}
const AV="Dibujado sobre el mapa. Nadie de la app lo ha recorrido: puede haber maleza, cortados o pasos cerrados.";

/* ---------- administradores: poner un track dibujado en una cumbre ---------- */
// las que pueden llevarlo: situadas, sin punto en la app y sin ninguna ruta que pase por la cima
const libres=()=>F().filter(x=>x.length===6&&!(window.COLX&&COLX.pasan&&COLX.pasan("fempa:"+x[0]).length)&&!((typeof DATA!=="undefined"&&DATA.pz&&DATA.pz["fempa:"+x[0]])||[]).length);
const boton=t=>adm()&&t&&t.src==="dib"&&t.pts&&t.pts.length>1?`<button type="button" class="feadm" data-fepon="${esc(String(t.id))}">🏅 Poner en una cumbre del trofeo</button>`:"";
const metros=d=>d<1000?Math.round(d)+" m":(d/1000).toFixed(1).replace(".",",")+" km";
function pon(id){const t=window.MISPUNTOS&&MISPUNTOS.tracks().find(x=>String(x.id)===String(id));if(!t||!t.pts||t.pts.length<2)return;
  const L0=libres().map(x=>({x,d:lejos([x[4],x[5]],t.pts)})).sort((a,b)=>a.d-b.d);
  if(!L0.length){toast("No hay cumbres del trofeo situadas y sin ruta");return}
  const d=dlg(`<h3>🏅 Poner en una cumbre del trofeo</h3><p>«${esc(t.n)}» quedará como <b>track orientativo</b> de:</p>
    <select aria-label="Cumbre">${L0.map(({x,d})=>`<option value="${x[0]}">${esc(x[1])} · nº ${x[0]} · a ${metros(d)}</option>`).join("")}</select>
    <p data-feinf></p><button type="button" class="ok">✓ Ponerlo</button><button type="button" class="no">Cancelar</button>`);
  const sel=d.querySelector("select"),inf=d.querySelector("[data-feinf]"),ok=d.querySelector(".ok");
  const mira=()=>{const q=L0.find(y=>y.x[0]===+sel.value),v=[];
    if(q.d>3000)v.push(`⛔ El track queda a ${metros(q.d)} de esta cumbre. Elige otra, o revisa el sitio de la cumbre.`);
    else if(q.d>100)v.push(`⚠️ El track no llega a la cima: se queda a ${metros(q.d)}.`);else v.push("✅ El track llega a la cima.");
    if(de(q.x[0]))v.push("🔁 Esta cumbre ya tiene un track orientativo: se cambiará por este.");
    inf.innerHTML=v.map(esc).join("<br>");ok.disabled=q.d>3000;ok.style.opacity=ok.disabled?.45:1};
  sel.onchange=mira;mira();
  ok.onclick=async()=>{const num=+sel.value,c=cum(num);ok.disabled=true;ok.textContent="Guardando…";
    let p=t.pts;if(p.length>1500){const s=Math.ceil(p.length/1500);p=p.filter((_,i)=>i%s===0||i===p.length-1)}
    const alt=p.every(q=>q[2]!=null),ln=p.map(q=>alt?[+(+q[0]).toFixed(5),+(+q[1]).toFixed(5),Math.round(q[2])]:[+(+q[0]).toFixed(5),+(+q[1]).toFixed(5)]);
    const s={n:String(t.n).slice(0,80),km:t.km||0,up:t.up!=null?t.up:null,dn:t.dn!=null?t.dn:null};
    try{const a=await LDCFB.load();await a.fs.setDoc(a.fs.doc(a.db,"correcciones","fe_"+num),{k:"g|fe:"+num,co:"g",typ:"fe",u:"",n:c[1],s:JSON.stringify(s),tr:JSON.stringify(ln),t:Date.now(),por:em()});
      cambia(Object.assign({},EX,{[num]:Object.assign({},s,{ln})}));d.remove();toast("✅ Puesto en «"+c[1]+"»");abre(num)}
    catch(e){console.warn("track orientativo",e);ok.disabled=false;ok.textContent="✓ Ponerlo";toast("No se ha podido guardar: "+((e&&e.code)||"sin conexión"))}}}
async function borra(num){const c=cum(num);if(!c||!window.confirm(`¿Quitar el track orientativo de «${c[1]}»? Se quita para todos. El tuyo sigue en Mis cosas.`))return;
  try{const a=await LDCFB.load();await a.fs.deleteDoc(a.fs.doc(a.db,"correcciones","fe_"+num));const o=Object.assign({},EX);delete o[num];cambia(o);quita();sh.hidden=true;toast("Track orientativo quitado")}
  catch(e){toast("No se ha podido quitar: "+((e&&e.code)||"sin conexión"))}}

/* ---------- la ficha de la cumbre con su track a rayas ---------- */
function quita(){if(LAY){try{LAY.remove()}catch(e){}LAY=null}}
new MutationObserver(()=>{if(LAY&&(sh.hidden||!sh.querySelector(".fetk")))quita()}).observe(sh,{attributes:true,attributeFilter:["hidden"],childList:true});
const kmT=k=>String((+k||0).toFixed(1)).replace(".",",")+" km",mT=v=>Number(v).toLocaleString("es-ES")+" m";
function abre(num){const R0=window.RETOS&&RETOS.item?RETOS.item("fempa27","f"+num):null,x=de(num);if(!R0||!x||!window.FICHAPT||!FICHAPT.fempa)return false;
  if(typeof showView==="function")showView("mapa");
  FICHAPT.fempa(R0);const ref=sh.querySelector(".fpt-rutas");if(!ref)return false;
  ref.insertAdjacentHTML("beforebegin",`<div class="sec fetk"><h3>✏️ Track orientativo</h3><div class="feav"><b>⚠️ Solo para orientarte</b>${AV}</div>
    <div class="meta">${x.km?`<span class="tag">${kmT(x.km)}</span>`:""}${x.up!=null?`<span class="tag">+${mT(x.up)}</span>`:""}${x.dn!=null?`<span class="tag">−${mT(x.dn)}</span>`:""}</div>
    <div class="febt"><button type="button" class="btn primary" data-feseg="${num}">▶ Seguir</button><button type="button" class="btn ghost" data-fegpx="${num}">⬇ GPX</button></div>
    ${adm()?`<button type="button" class="feadm" data-fedel="${num}">🗑 Quitar el track orientativo</button>`:""}</div>`);ref.remove();
  quita();const ll=x.ln.map(p=>[p[0],p[1]]);
  LAY=L.layerGroup([L.polyline(ll,{color:"#fff",weight:8,opacity:.85,interactive:false}),L.polyline(ll,{color:"#d9480f",weight:4.5,dashArray:"10 9",lineCap:"butt",interactive:false}),
    L.circleMarker(ll[0],{radius:7,color:"#fff",weight:3,fillColor:"#1e8e3e",fillOpacity:1,interactive:false})]).addTo(map);
  setTimeout(()=>{try{map.invalidateSize();const c=cum(num),an=map.getSize().x>=860;
    map.fitBounds(L.latLngBounds(ll.concat([[c[4],c[5]]])),{paddingTopLeft:[40,80],paddingBottomRight:an?[520,50]:[40,Math.min((sh.offsetHeight||0)+35,map.getSize().y*.75)],maxZoom:15})}catch(e){}},350);
  return true}
// aviso antes de seguirlo o bajarlo (una vez por cumbre y sesión)
const VISTO=new Set();
function avisa(num,fn){if(VISTO.has(num)){fn();return}const c=cum(num);
  const d=dlg(`<h3>⚠️ Track orientativo</h3><p><b>${AV}</b></p><ul><li>Úsalo solo para hacerte una idea de por dónde ir.</li><li>Mira bien el terreno y la meteo, y dile a alguien adónde vas.</li><li>Si no lo ves claro, <b>date la vuelta</b>.</li></ul>
    <button type="button" class="ok r">Entiendo el riesgo, seguir</button><button type="button" class="no">Cancelar</button>`);
  d.querySelector(".ok").onclick=()=>{VISTO.add(num);d.remove();fn()}}
document.addEventListener("click",e=>{const q=(s,k)=>{const b=e.target.closest(s);return b?b.dataset[k]:null};let v;
  if((v=q("[data-fepon]","fepon"))!=null){e.preventDefault();e.stopPropagation();pon(v);return}
  if((v=q("[data-fedel]","fedel"))!=null){e.preventDefault();e.stopPropagation();borra(+v);return}
  if((v=q("[data-feseg]","feseg"))!=null){e.preventDefault();e.stopPropagation();avisa(+v,()=>{const r=ruta(+v);if(r&&window.SEGUIR){quita();SEGUIR.start(r,false)}});return}
  if((v=q("[data-fegpx]","fegpx"))!=null){e.preventDefault();e.stopPropagation();avisa(+v,()=>{const r=ruta(+v);if(r)dlGPX(Object.assign(r,{u:"https://losdelasclaras.github.io/rutas/#reto=fempa27",ti:cum(+v)[1]}))})}},true);
window.FETRK={de,ruta,abre,boton,carga,v:()=>V};
})();

/* ---------- «Modo cerca» común a Rutas, Cumbres y Lugares (cerca de un sitio o de mí) + botón 🎯 Cerca del mapa ---------- */
(function(){
let PICK=false;      // esperando a que se elija sitio en la pantalla de búsqueda
window.NEAR=null;    // {lat,lon,label,rad}
// aviso fino de una línea (antes era un cuadro grande que tapaba la lista): «📍 Lugo · a menos de 15 km  [Cambiar] [✕]»
const banner=()=>NEAR?`<div class="nearchip"><span>📍 <b>${esc(NEAR.label)}</b> · a menos de ${NEAR.rad} km${NEAR.amp?" (ampliado)":""}</span><button data-cnear>Cambiar</button><button class="x" data-cnoff aria-label="Quitar «cerca de»" title="Ver todo">✕</button></div>`:"";
// Wikiloc al final de la lista de rutas: primero lo nuestro, y si no basta, «más rutas por aquí»
const wkFin=()=>"";   // 10 nov 2026: quitado el botón de Wikiloc al final de «rutas cerca»
document.head.insertAdjacentHTML("beforeend",`<style>.nearchip{display:flex;align-items:center;gap:8px;margin:6px 0 4px;padding:6px 6px 6px 12px;border:1.5px solid var(--mark);border-radius:999px;font-size:15px}
.nearchip span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nearchip button{flex:none;border:0;border-radius:999px;padding:8px 14px;font:inherit;font-weight:600;cursor:pointer;background:rgba(127,127,127,.18);color:inherit}
.nearchip button.x{padding:8px 12px}
.wizrow.cerca,.wizrow:has(#b-filt){grid-template-columns:repeat(3,1fr)}.wizrow.cerca .wizbtn,.wizrow:has(#b-filt) .wizbtn{font-size:15px;padding:11px 4px;line-height:1.2;white-space:normal;text-align:center}
a.wkbtn{display:flex;justify-content:center;width:100%;box-sizing:border-box;margin:14px 0 4px}</style>`);
window.cercaBar=(kind,C)=>`<div class="wizrow cerca"><button class="btn ghost wizbtn" data-cnear>📍 Cerca de un lugar</button><button class="btn ghost wizbtn" data-cme>🎯 Cerca de mí</button><button class="btn ghost wizbtn" data-fpopen>⚙ Filtros${fpN(C)?" ("+fpN(C)+")":""}</button></div>`+banner();
window.cercaTit=()=>PICK?"¿Cerca de dónde?":"Rutas cerca de…";
const vistaX=()=>["rutas","cumbres","lugares"].find(k=>{const v=document.getElementById("v-"+k);return v&&!v.hidden});
function ponNear(n,ir){window.NEAR=n;for(const k of ["cumbres","lugares"])COL[k].near=n;
  const v=ir||vistaX()||"rutas";if(ir||!vistaX())showView(v);renderCols();renderList();const el=document.getElementById("v-"+v);if(el)el.scrollTop=0}
window.nearPick=(lat,lon,label)=>{if(!PICK)return false;PICK=false;if(typeof OVS!=="undefined"&&OVS.length)ovCloseAll();
  setTimeout(()=>ponNear({lat,lon,label,rad:radAt(lat,lon)}),150);return true};
function geo(cb){if(!navigator.geolocation){toast("Este aparato no da la ubicación: elige un sitio");buscar();return}toast("Buscando dónde estás…");
  navigator.geolocation.getCurrentPosition(p=>cb(p.coords.latitude,p.coords.longitude),()=>{toast("No he podido saber dónde estás: elige un sitio");buscar()},{enableHighAccuracy:false,timeout:12000,maximumAge:300000})}
function buscar(){PICK=true;ovShow({t:"search"})}
function yo(ir){geo((la,lo)=>ponNear({lat:la,lon:lo,label:"tu ubicación",rad:radAt(la,lo)},ir))}
window.CERCA={yo,buscar,quitar:()=>ponNear(null),en:(lat,lon,label)=>{if(typeof OVS!=="undefined"&&OVS.length)ovCloseAll();setTimeout(()=>ponNear({lat,lon,label,rad:radAt(lat,lon)},"rutas"),150)}};
// buscador de sitios más tolerante: «Ciñera León», «Ciñera, León», «Ciñera de Gordón» → Ciñera (la de León primero)
{const FS0=window.findSites;if(typeof FS0==="function"){
  const PROV=/\b(leon|asturias|cantabria|palencia|lugo|ourense|orense|zamora|burgos|galicia|huesca|lleida|lerida|navarra|aragon|espana)\b/;
  window.findSites=function(q){let r=FS0(q);if(r.length)return r;
    const n=nk(q),pm=n.match(PROV),q2=n.replace(PROV," ").replace(/\s+/g," ").trim();
    const pon=l=>{if(!pm)return l;const w=pm[1]==="orense"?"ourense":pm[1]==="lerida"?"lleida":pm[1];const f=l.filter(s=>nk(s.reg||"").includes(w));return f.concat(l.filter(s=>!f.includes(s)))};
    if(q2&&q2!==n){r=FS0(q2);if(r.length)return pon(r)}
    const ws=(q2||n).split(" ");while(ws.length>1){ws.pop();r=FS0(ws.join(" "));if(r.length)return pon(r)}return[]}}}
document.addEventListener("click",e=>{if(!e.target.closest("#v-rutas,#v-cumbres,#v-lugares"))return;
  if(e.target.closest("[data-cnear]")){e.stopPropagation();buscar();return}
  if(e.target.closest("[data-cme]")){e.stopPropagation();yo();return}
  if(e.target.closest("[data-cnoff]")){e.stopPropagation();ponNear(null)}},true);
// si se sale de la búsqueda sin elegir sitio, no queda pendiente
addEventListener("popstate",()=>setTimeout(()=>{if(typeof OVS!=="undefined"&&!OVS.length)PICK=false},0));
// Rutas: los mismos dos botones (el de «Cerca de un lugar» ya estaba)
const b2=document.getElementById("b-near2");
if(b2){b2.setAttribute("data-cnear","");b2.insertAdjacentHTML("afterend",`<button class="btn ghost wizbtn" id="b-nearme" data-cme>🎯 Cerca de mí</button>`)}
// la lista de Rutas en modo cerca: sin años, de la más cercana a la más lejana (del grupo y de los colaboradores)
const RL=window.renderList;
window.renderList=function(){if(!NEAR)return RL.apply(this,arguments);if(window.rfSync)setTimeout(rfSync,0);
  const s=norm(document.getElementById("q").value.trim()),o=window.COLX?COLX.rsrc:"todas";
  const g=o!=="todas"&&o!=="grupo"?[]:R.filter(r=>r.u&&routeOk(r)&&(!s||norm((r.ti||"")+" "+r.p.map(i=>P[i].n).join(" ")+" "+r.r+" "+(r.sal||"")).includes(s))).map(r=>({r,d:km(NEAR,r)}));
  const c=o==="grupo"||!window.COLX||!COLX.near?[]:COLX.near(NEAR.lat,NEAR.lon).filter(x=>(o==="todas"||o==="co_"+x.r.co.id)&&(!s||x.r.txt.includes(s)));
  const all=g.concat(c);let L=all.filter(x=>x.d<=NEAR.rad);
  // 16 nov 2026: ya no se amplía sola (salían rutas a 25-30 km): si hay menos de 3, botón para ver hasta 30 km
  const masL=(L.length<3&&NEAR.rad<30)?all.filter(x=>x.d<=30).length-L.length:0;
  L.sort((a,b)=>a.d-b.d);window.NEARL={L,row:null};   // 3 dic: orden.js puede reordenarla con «↕ Ordenar»
  const row=x=>{const dd="📍 a "+(x.d<10?x.d.toFixed(1).replace(".",","):x.d.toFixed(0))+" km";return x.r.cox?COLX.rrow(x.r,dd):rowHTML(x.r,dd)};window.NEARL.row=row;
  document.getElementById("list").innerHTML=banner()+(window.COLX?COLX.rchips():"")+`<p class="count">${L.length} ${L.length===1?"ruta":"rutas"}</p>`+(L.length?`<div class="rows">${L.map(row).join("")}</div>`:`<p class="empty">No hay rutas a menos de ${NEAR.rad} km con esa búsqueda y esos filtros.</p>`)+(masL>0?`<button class="btn ghost namp" data-namp>${L.length===0?"No hay ninguna":L.length===1?"Solo hay 1 ruta":"Solo hay "+L.length+" rutas"} a menos de ${NEAR.rad} km · <b>Ver hasta 30 km</b> (${masL} más)</button>`:"")+wkFin()};
document.addEventListener("click",e=>{if(e.target.closest("[data-namp]")&&NEAR){NEAR.rad=30;NEAR.amp=1;renderList()}});
document.head.insertAdjacentHTML("beforeend","<style>.namp{display:block;width:100%;margin:12px 0;white-space:normal;line-height:1.35}</style>");

/* ---------- ⚙ Filtros: panel desde abajo en Rutas, Cumbres y Lugares ---------- */
document.head.insertAdjacentHTML("beforeend",`<style>
#b-wiz,#fbox,#list .rsrc,.wzban:has([data-wzedit]){display:none!important}
.fpanel{position:fixed;inset:0;z-index:60;display:none}
.fpanel.open{display:block}
.fpback{position:absolute;inset:0;background:rgba(0,0,0,.45)}
.fpin{position:absolute;left:0;right:0;bottom:0;max-height:86vh;overflow:auto;background:var(--paper,#fff);border-radius:18px 18px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -4px 20px rgba(0,0,0,.25)}
@media (min-width:860px){.fpin{left:50%;right:auto;width:560px;transform:translateX(-50%);bottom:24px;border-radius:18px}}
.fphead{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}.fphead b{font-size:1.25em}
.fphead .x{width:42px;height:42px;border-radius:50%;border:0;background:#c3262e;color:#fff;font-size:26px;font-weight:700;cursor:pointer}
.fpanel .chips{margin:0 0 12px}
.fpanel .chips::before{flex-basis:100%;font-size:.8em;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted,#666);margin:6px 0 2px}
.fpanel .chips[data-grp=z]::before{content:"Zona"}
.fpanel .chips[data-grp=f]::before{content:"Mis marcas"}
.fpanel .chips[data-grp=o]::before,.fpanel .chips[data-grp=rs]::before{content:"De quién"}
#v-cumbres .fpanel .chips[data-grp=g]::before{content:"Altura"}
#v-lugares .fpanel .chips[data-grp=g]::before{content:"Tipo de lugar"}
.fpanel .chips[data-grp=ep]::before{content:"Época"}
.fpanel .chips[data-grp=iv]::before{content:"Invierno"}
.fpanel .chips[data-grp=tk]::before{content:"Track"}
.fpanel .chips[data-grp=df]::before{content:"Dificultad"}
.fpfoot{display:flex;gap:12px;align-items:center;flex-wrap:wrap;position:sticky;bottom:-16px;background:inherit;padding:10px 0 4px}
.fpfoot .btn{flex:1;font-size:1.05em;padding:13px}
.fpills:empty{display:none}
.fpills{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}
.fpills button{border:0;border-radius:999px;padding:7px 12px;background:#20302a;color:#fff;font-weight:700;font-size:.92em;cursor:pointer}
</style>`);
const FP={};  // panel abierto por pestaña
const DEF={z:"cant",f:"todas",o:"todas",g:"todas"};
window.fpN=C=>["f","o","g"].filter(k=>(C[k]||"todas")!=="todas").length+(C.z!=="cant"?1:0);
window.fpOpen=(kind,C)=>`<div class="fpanel${FP[kind]?" open":""}"><div class="fpback" data-fpclose></div><div class="fpin"><div class="fphead"><b>Filtros</b><button class="x" data-fpclose aria-label="Cerrar">×</button></div>`;
window.fpClose=(kind,C,n)=>{const lab=k=>{const b=document.querySelector(`#v-${kind} .chips[data-grp=${k}] [data-v="${C[k]}"]`);return b?b.textContent.trim():C[k]};
  const act=["z","f","o","g"].filter(k=>(C[k]||DEF[k])!==DEF[k]);
  return `<div class="fpfoot"><button class="btn primary" data-fpclose>Ver ${n} ${n===1?"resultado":"resultados"}</button>${act.length?`<button class="linkbtn" data-fpreset>Quitar filtros</button>`:""}</div></div></div>`+
    (act.length?`<div class="fpills" data-fpills="${kind}">${act.map(k=>`<button data-fpx="${k}" title="Quitar">${esc(String(C["_l_"+k]||C[k]))} ✕</button>`).join("")}</div>`:"")};
// nombres legibles de los filtros activos (para las etiquetas con ✕)
function labels(kind){const C=COL[kind];for(const k of ["z","f","o","g"]){const b=document.querySelector(`#v-${kind} .chips[data-grp=${k}] [data-v="${C[k]}"]`);if(b)C["_l_"+k]=b.textContent.replace(/·\s*\d+$/,"").trim()}}
for(const k of ["cumbres","lugares"]){const v=document.getElementById("v-"+k);if(!v)continue;
  v.addEventListener("click",e=>{const C=COL[k];
    if(e.target.closest("[data-fpopen]")){FP[k]=true;renderCol(k);return}
    if(e.target.closest("[data-fpclose]")){FP[k]=false;renderCol(k);return}
    if(e.target.closest("[data-fpreset]")){Object.assign(C,DEF);renderCol(k);labels(k);renderCol(k);return}
    const x=e.target.closest("[data-fpx]");if(x){C[x.dataset.fpx]=DEF[x.dataset.fpx];if(x.dataset.fpx==="z")C.g="todas";renderCol(k);return}
    if(e.target.closest(".fpanel .chips [data-v]"))setTimeout(()=>{labels(k);renderCol(k)},0)},true)}

/* Rutas: estado propio de los filtros sencillos */
const RF={z:"",ep:"",iv:"",tk:"",df:""},CUT=new Date().getFullYear()-1; // nov 2026: «últimos 2 años» (antes: desde hace 5 años / antes)
window.RFOK=r=>(!RF.z||zoneOf(r.r)===RF.z)&&(!RF.ep||(RF.ep==="new"?(r.y||0)>=CUT:(r.y||0)<CUT))&&(!RF.iv||(RF.iv==="si"?!!r.iv:!r.iv))&&(!RF.tk||!!r.gx)&&(!RF.df||(RF.df==="0"?!nivelR(r):nivelR(r)===RF.df));   // 10 dic 2026 (BertoXuan): «Sin dificultad», para ir poniéndosela
// 16 nov 2026: filtro de dificultad. Blog: la de los listados (dl); colaboradores: nv (colab.js)
function nivelR(r){if(r.nivd!=null)return r.nivd;const d=String(r.dl||"").toLowerCase();return d==="baja"?"b":d==="moderada"?"m":d==="alta"?"a":d==="muy-alta"?"x":""}   // 18 nov: «Muy alta» aparte
const rsrc=()=>window.COLX?COLX.rsrc:"todas";
const RG=()=>[["z","Zona",[["","Todas"],["cant","Norte"],["pir","Pirineos"]]],
  ...(window.COLX?[["rs","De quién",[["todas","Todas"],["grupo","Los de las Claras"],...CO_LIST()]]]:[]),
  ["ep","Época",[["","Todas"],["new","Recientes (últimos 2 años)"]]],
  ["iv","Invierno",[["","Todas"],["si","Solo invernales"],["no","Sin invernales"]]],
  ["df","Dificultad",[["","Todas"],["b","🟢 Baja (fácil)"],["m","🟡 Moderada"],["a","🔴 Alta"],["x","⚫ Muy alta"],["0","⚪ Sin dificultad"]]],
  ["tk","Track",[["","Todas"],["si","Con track en el mapa"]]]];
const CO_LIST=()=>{const s=document.querySelectorAll("#list .rsrc [data-rsrc]");return [...s].filter(b=>/^co_/.test(b.dataset.rsrc)).map(b=>[b.dataset.rsrc,b.textContent.trim()])};
let RFO=false;
function rval(k){return k==="rs"?rsrc():RF[k]}
function ract(){return RG().filter(([k])=>k==="rs"?rsrc()!=="todas":!!RF[k])}
function rlab(k){const g=RG().find(x=>x[0]===k);const o=g&&g[2].find(x=>x[0]===rval(k));return o?o[1]:""}
window.rfSync=()=>{const lst=document.getElementById("list");if(!lst)return;
  const cnt=(lst.querySelector(".count")||{}).textContent||"";const n=parseInt(cnt)||0;
  let bf=document.getElementById("b-filt");const row=document.getElementById("b-near2")&&document.getElementById("b-near2").parentElement;
  if(!bf&&row){row.insertAdjacentHTML("beforeend",`<button class="btn ghost wizbtn" id="b-filt">⚙ Filtros</button>`);bf=document.getElementById("b-filt");bf.addEventListener("click",()=>{RFO=true;rfSync()})}
  const a=ract();if(bf)bf.textContent="⚙ Filtros"+(a.length?` (${a.length})`:"");
  let pl=document.getElementById("rfpills");if(!pl&&row){row.insertAdjacentHTML("afterend",`<div class="fpills" id="rfpills"></div>`);pl=document.getElementById("rfpills")}
  if(pl)pl.innerHTML=a.map(([k])=>`<button data-rfx="${k}">${esc(rlab(k))} ✕</button>`).join("");
  let fp=document.getElementById("rfpanel");if(!fp){document.getElementById("v-rutas").insertAdjacentHTML("beforeend",`<div class="fpanel" id="rfpanel"></div>`);fp=document.getElementById("rfpanel")}
  fp.classList.toggle("open",RFO);
  if(RFO)fp.innerHTML=`<div class="fpback" data-rfclose></div><div class="fpin"><div class="fphead"><b>Filtros</b><button class="x" data-rfclose aria-label="Cerrar">×</button></div>`+
    RG().map(([k,,ops])=>`<div class="chips" data-grp="${k}">${ops.map(([v,l])=>`<button class="chip" data-rfk="${k}" data-rfv="${v}" aria-pressed="${rval(k)===v}">${esc(l)}</button>`).join("")}</div>`).join("")+
    `<div class="fpfoot"><button class="btn primary" data-rfclose>Ver ${n} ${n===1?"ruta":"rutas"}</button>${a.length?`<button class="linkbtn" data-rfreset>Quitar filtros</button>`:""}</div></div>`};
document.getElementById("v-rutas").addEventListener("click",e=>{
  const ch=e.target.closest("[data-rfk]");if(ch){const k=ch.dataset.rfk,v=ch.dataset.rfv;if(k==="rs"){if(window.COLX)COLX.rsrc=v}else RF[k]=v;renderList();return}
  if(e.target.closest("[data-rfclose]")){RFO=false;rfSync();return}
  if(e.target.closest("[data-rfreset]")){for(const k in RF)RF[k]="";if(window.COLX)COLX.rsrc="todas";renderList();return}
  const x=e.target.closest("[data-rfx]");if(x){const k=x.dataset.rfx;if(k==="rs"){if(window.COLX)COLX.rsrc="todas"}else RF[k]="";renderList();return}});
// en Rutas, el buscador arriba del todo, como en Cumbres y Lugares
{const q=document.getElementById("q"),row=document.getElementById("b-near2");if(q&&row){q.style.marginBottom="12px";row.parentElement.parentElement.insertBefore(q,row.parentElement)}}
// sin el asistente: si estaba puesto, se quita
if(typeof F!=="undefined"&&F.wz){F.wz=null}
// 2 dic 2026: las listas (Explorar) no se ven al arrancar: se pintan justo después, para que el mapa salga antes y no se congele
setTimeout(()=>{renderList();renderCols()},0);
})();

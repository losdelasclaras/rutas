/* ---------- Explorar › Rutas: ordenar «📍 Más cerca» o «🗓 Más recientes» ----------
   «Más cerca» usa la última ubicación conocida (la de «Yo», «Cerca de mí», guardar punto…), sin pedir el GPS al abrir la app.
   Si todavía no hay ninguna, al elegir «Más cerca» se pide una vez la aproximada (wifi y datos, al momento).
   Se recuerda lo último que eligió cada uno. Con «Cerca de un lugar / de mí» puesto manda ese modo (con su radio). */
(function(){
const KO="ldc-orden-rutas",KP="ldc-ultpos";
// 3 dic 2026: desplegable «↕ Ordenar» con varios criterios (Jonathan)
const OPS=[["fecha","🗓 Más recientes"],["cerca","📍 Más cerca de mí"],["facil","🟢 Más fáciles primero"],["dificil","🔴 Más difíciles primero"],["corta","📏 Más cortas"],["larga","📏 Más largas"],["menosde","⛰️ Menos desnivel"],["masde","⛰️ Más desnivel"],["nombre","🔤 Por nombre (A-Z)"]];
let NORD=null,LASTN=null;   // el orden dentro de «Cerca de…» (no se guarda: cada sitio nuevo empieza por lo más cercano)
let ORD=store.get(KO,"fecha");if(!OPS.some(o=>o[0]===ORD))ORD="fecha";
let POS=store.get(KP,null);if(!POS||typeof POS.lat!=="number")POS=null;
if(ORD==="cerca"&&!POS)ORD="fecha"; // nov 2026: si aún no sé dónde estás, empiezo por las más recientes
// cualquier ubicación que reciba la app se apunta como «última conocida»
const G=navigator.geolocation;
if(G){const guarda=p=>{try{const c=p&&p.coords;if(!c)return;const n={lat:c.latitude,lon:c.longitude,t:Date.now()};
      const mover=!POS||Math.abs(POS.lat-n.lat)>.002||Math.abs(POS.lon-n.lon)>.002;POS=n;store.set(KP,n);
      if(mover&&ORD==="cerca"&&!window.NEAR){const v=document.getElementById("v-rutas");if(v&&!v.hidden)renderList()}}catch(e){}};
  const gcp=G.getCurrentPosition.bind(G),wp=G.watchPosition.bind(G);
  try{G.getCurrentPosition=(ok,err,o)=>gcp(p=>{guarda(p);ok&&ok(p)},err,o);G.watchPosition=(ok,err,o)=>wp(p=>{guarda(p);ok&&ok(p)},err,o)}catch(e){}}
document.head.insertAdjacentHTML("beforeend",`<style>
.ordrow{display:grid;grid-template-columns:1fr 1fr;gap:0;margin:2px 0 10px;border:2px solid #20302a;border-radius:14px;overflow:hidden}
.ordrow button{border:0;background:var(--card,#fff);color:var(--ink,#222);padding:11px 6px;font:inherit;font-weight:800;cursor:pointer;min-width:0;line-height:1.2}
.ordrow button[aria-pressed=true]{background:#20302a;border-color:#20302a;color:#fff}
.ordsel{margin:2px 0 8px}.ordsel label{display:flex;align-items:center;gap:8px;font-weight:800}
.ordsel select{flex:1;min-width:0;padding:10px 12px;border-radius:12px;border:2px solid var(--edge,#ccd);background:var(--card,#fff);color:var(--ink,#222);font:inherit;font-weight:700}
.ordnote{font-size:.85em;color:var(--muted,#666);margin:-4px 0 10px}
</style>`);
const hace=t=>{const m=Math.round((Date.now()-t)/60000);return m<2?"ahora mismo":m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:`hace ${Math.round(m/1440)} días`};
const barra=()=>`<div class="ordsel"><label>↕ Ordenar <select data-ordsel aria-label="Ordenar las rutas">${OPS.map(([v,l])=>`<option value="${v}"${v===ORD?" selected":""}>${l}</option>`).join("")}</select></label></div>`
  +(ORD==="cerca"?`<p class="ordnote">${POS?`Desde tu última ubicación (${hace(POS.t)}). <button class="linkbtn" data-ordgps>Actualizar</button>`:`Todavía no sé dónde estás. <button class="linkbtn" data-ordgps>Usar mi ubicación</button>`}</p>`:"");
// valores para ordenar, igual para las rutas del grupo y las de los colaboradores
const num=v=>{if(typeof v==="number")return v;const m=/(\d+(?:[.,]\d+)?)/.exec(String(v||"").replace(/\./g,"").replace(",","."));return m?+m[1]:null};
const kmOf=r=>r.cox?num(String(r.km||"").replace(",",".")):(+r.km||(r.gx&&r.gx.km)||null);
const deOf=r=>r.cox?num(r.de):(+r.de||(r.gx&&r.gx.up)||null);
const DN={baja:1,moderada:2,alta:3,"muy-alta":4,b:1,m:2,a:3,x:4};
const difOf=r=>r.cox?(DN[r.nivd]||null):(DN[r.dl]||null);
const nomOf=r=>String(r.ti||r.c||r.t||"").replace(/^[^\p{L}\d]+/u,"");
const fmt=n=>n==null?"":(n<10?String(Math.round(n*10)/10).replace(".",","):Math.round(n).toLocaleString("es-ES"));
const CRIT={facil:[difOf,1,"de la más fácil a la más difícil"],dificil:[difOf,-1,"de la más difícil a la más fácil"],corta:[kmOf,1,"de la más corta a la más larga"],larga:[kmOf,-1,"de la más larga a la más corta"],
  menosde:[deOf,1,"de menos a más desnivel"],masde:[deOf,-1,"de más a menos desnivel"]};
const RL=window.renderList;
window.renderList=renderList=function(){
  const r=RL.apply(this,arguments);
  if(F.wz)return r;   // las propuestas tienen su propio orden
  // 3 dic 2026: en «Cerca de…» también se puede ordenar; «Más cerca» es desde el sitio elegido
  if(window.NEAR){if(window.NEAR!==LASTN){LASTN=window.NEAR;NORD=null}const box=document.getElementById("list"),N=window.NEARL,cnt=box.querySelector(".count");if(!N||!N.row||!cnt)return r;
    const sel=`<div class="ordsel"><label>↕ Ordenar <select data-ordsel aria-label="Ordenar las rutas">${OPS.map(([v,l])=>`<option value="${v}"${v===(NORD||"cerca")?" selected":""}>${v==="cerca"?"📍 Más cerca de ese sitio":l}</option>`).join("")}</select></label></div>`;
    cnt.insertAdjacentHTML("beforebegin",sel);
    const O=NORD||"cerca";if(O==="cerca")return r;
    const L=N.L.slice();let txt;
    if(O==="fecha"){L.sort((a,b)=>((b.r.y||0)*100+(b.r.m||0))-((a.r.y||0)*100+(a.r.m||0)));txt="de la más reciente a la más antigua"}
    else if(O==="nombre"){L.sort((a,b)=>nomOf(a.r).localeCompare(nomOf(b.r),"es"));txt="por nombre"}
    else{const [f,sg,t]=CRIT[O];txt=t;L.sort((a,b)=>{const x=f(a.r),y=f(b.r);if(x==null&&y==null)return a.d-b.d;if(x==null)return 1;if(y==null)return -1;return (x-y)*sg||a.d-b.d})}
    const rows=box.querySelector(".rows");if(rows)rows.innerHTML=L.map(N.row).join("");cnt.textContent=cnt.textContent+", "+txt;
    return r}
  const box=document.getElementById("list");
  if(ORD==="cerca"&&POS){
    const s=norm(document.getElementById("q").value.trim()),o=window.COLX?COLX.rsrc:"todas";
    const g=o!=="todas"&&o!=="grupo"?[]:R.filter(r=>r.u&&routeOk(r)&&(!s||norm((r.ti||"")+" "+r.p.map(i=>P[i].n).join(" ")+" "+r.r+" "+(r.sal||"")+" "+(r.zo||"")+" "+(r.co||[]).join(" ")).includes(s))).map(r=>({r,d:km(POS,r)}));
    const c=o==="grupo"||!window.COLX||!COLX.near?[]:COLX.near(POS.lat,POS.lon).filter(x=>(o==="todas"||o==="co_"+x.r.co.id)&&(!s||x.r.txt.includes(s)));
    const L=g.concat(c).sort((a,b)=>a.d-b.d);
    const row=x=>{const dd="📍 a "+(x.d<10?x.d.toFixed(1).replace(".",","):Math.round(x.d).toLocaleString("es-ES"))+" km";return x.r.cox?COLX.rrow(x.r,dd):rowHTML(x.r,dd)};
    const pre=box.querySelector(".rsrc");
    box.innerHTML=(pre?pre.outerHTML:"")+barra()+`<p class="count">${L.length} ${L.length===1?"ruta":"rutas"}, de la más cercana a la más lejana</p>`+(L.length?`<div class="rows">${L.map(row).join("")}</div>`:`<p class="empty">No hay rutas con esa búsqueda y esos filtros.</p>`);
  }else if(ORD!=="fecha"&&ORD!=="cerca"){
    const s=norm(document.getElementById("q").value.trim()),o=window.COLX?COLX.rsrc:"todas";
    const g=o!=="todas"&&o!=="grupo"?[]:R.filter(r=>r.u&&routeOk(r)&&(!s||norm((r.ti||"")+" "+r.p.map(i=>P[i].n).join(" ")+" "+r.r+" "+(r.sal||"")+" "+(r.zo||"")+" "+(r.co||[]).join(" ")).includes(s)));
    const c=o==="grupo"||!window.COLX||!COLX.near?[]:COLX.near(43.3,-5.8).map(x=>x.r).filter(x=>(o==="todas"||o==="co_"+x.co.id)&&(!s||x.txt.includes(s)));
    let L=g.concat(c),txt;
    if(ORD==="nombre"){L.sort((a,b)=>nomOf(a).localeCompare(nomOf(b),"es"));txt="por nombre"}
    else{const [f,sg,t]=CRIT[ORD];txt=t;L.sort((a,b)=>{const x=f(a),y=f(b);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return (x-y)*sg})}
    const ex0=r=>ORD==="facil"||ORD==="dificil"?"":ORD==="corta"||ORD==="larga"?(kmOf(r)!=null?"📏 "+fmt(kmOf(r))+" km":""):ORD==="menosde"||ORD==="masde"?(deOf(r)!=null?"⛰️ +"+fmt(deOf(r))+" m":""):"";
    const row=r=>r.cox?COLX.rrow(r,""):rowHTML(r,"");   // la fila ya enseña km y desnivel
    const pre=box.querySelector(".rsrc");
    box.innerHTML=(pre?pre.outerHTML:"")+barra()+`<p class="count">${L.length} ${L.length===1?"ruta":"rutas"}, ${txt}</p>`+(L.length?`<div class="rows">${L.map(row).join("")}</div>`:`<p class="empty">No hay rutas con esa búsqueda y esos filtros.</p>`);
  }else{const cnt=box.querySelector(".count");if(cnt)cnt.insertAdjacentHTML("beforebegin",barra());else box.insertAdjacentHTML("afterbegin",barra())}
  return r};
function pideGPS(){if(!G){toast("Este aparato no da la ubicación");return}toast("Buscando dónde estás…");
  G.getCurrentPosition(()=>{toast("Rutas ordenadas desde donde estás");renderList()},()=>toast("No he podido saber dónde estás. Prueba con «Cerca de un lugar»."),{enableHighAccuracy:false,timeout:15000,maximumAge:300000})}
document.getElementById("list").addEventListener("change",e=>{const sl=e.target.closest("[data-ordsel]");if(!sl)return;if(window.NEAR){NORD=sl.value;renderList();return}ORD=sl.value;store.set(KO,ORD);if(ORD==="cerca"&&!POS){renderList();pideGPS();return}renderList()});
document.getElementById("list").addEventListener("click",(e)=>{
  const b=e.target.closest("[data-ord]");if(b){ORD=b.dataset.ord;store.set(KO,ORD);if(ORD==="cerca"&&!POS){renderList();pideGPS();return}renderList();return}
  if(e.target.closest("[data-ordgps]"))pideGPS()});
})();

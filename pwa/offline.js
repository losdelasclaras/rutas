/* ---------- Mapas sin cobertura: descargar el mapa del IGN de una ruta, de un track o de una zona ----------
   Las teselas se guardan en el móvil (caché «ldc-offline») y el service worker las sirve cuando no hay red.
   Solo el mapa del IGN (libre, CC BY 4.0) y solo España: OpenTopoMap no permite descargas masivas. */
(function(){
const OK="ldc-offline",CN="ldc-offline",ZMAX=16,LIM=4000,KB=22;
const ESPB=L.latLngBounds([35.2,-9.6],[43.95,4.6]);
const IGNURL=BASES.ign[1]._url;
const tileUrl=(z,x,y)=>L.Util.template(IGNURL,{z,x,y});
const list=()=>store.get(OK,[]);const saveList=a=>store.set(OK,a);
// «mapas en tu cuenta»: los que has descargado en cualquier aparato (se sincroniza con Entrar con Google; sin las teselas)
const WK="ldc-mapas";const wanted=()=>store.get(WK,[]);
const saveWanted=(a,quiet)=>{store.set(WK,a);if(!quiet&&window.ldcSync)ldcSync("mapas")};
const metaOf=m=>{const o={id:m.id,ref:m.ref||null,n:m.n,k:m.k,f:m.f||new Date().toISOString(),b:m.b||0};if(m.zb){o.zb=m.zb;o.z0=m.z0;o.zmax=m.zmax}return o};
const fmtMB=b=>b>=1e9?(b/1e9).toLocaleString("es-ES",{maximumFractionDigits:1})+" GB":Math.max(1,Math.round(b/1e6))+" MB";
const fmtF=f=>{try{return new Date(f).toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"})}catch(e){return""}};
document.head.insertAdjacentHTML("beforeend",`<style>
.offbar{position:fixed;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top,0px));z-index:3500;background:var(--card);color:var(--ink);border:1px solid var(--edge);border-radius:14px;box-shadow:0 6px 22px rgba(0,0,0,.28);padding:10px 12px;width:min(440px,calc(100% - 20px));box-sizing:border-box;font-size:14.5px}
.offbar .ob{height:7px;border-radius:4px;background:#e6e6e6;margin:8px 0;overflow:hidden}.offbar .ob i{display:block;height:100%;width:0;background:#2a7a3b;transition:width .2s}
.offbar .oa{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
.offzone{position:absolute;inset:0;pointer-events:none;z-index:640;border:3px dashed #2a7a3b;box-shadow:inset 0 0 0 2000px rgba(42,122,59,.06)}
</style>`);

/* teselas: x/y a partir de coordenadas */
const tx=(lon,z)=>Math.floor((lon+180)/360*2**z);
const ty=(lat,z)=>{const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**z)};
function tilesBox(b,z,set){const x0=tx(b.getWest(),z),x1=tx(b.getEast(),z),y0=ty(b.getNorth(),z),y1=ty(b.getSouth(),z);
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)set.add(z+"/"+x+"/"+y)}
// franja de ~1 km a cada lado del track
function tilesTrack(ln,zmax){const set=new Set(),B=1000;
  const pts=[];for(let i=0;i<ln.length;i++){const a=ln[i];pts.push(a);const b=ln[i+1];if(!b)break;
    const d=Math.hypot((b[0]-a[0])*111e3,(b[1]-a[1])*111e3*Math.cos(a[0]*Math.PI/180)),n=Math.floor(d/300);
    for(let k=1;k<n;k++)pts.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
  const all=L.latLngBounds(pts.map(p=>[p[0],p[1]])).pad(0.15);
  for(let z=9;z<=12;z++)tilesBox(all,z,set);
  for(let z=13;z<=zmax;z++){for(const p of pts){const dl=B/111e3,dn=B/(111e3*Math.cos(p[0]*Math.PI/180));
    tilesBox(L.latLngBounds([p[0]-dl,p[1]-dn],[p[0]+dl,p[1]+dn]),z,set)}}
  return set}
/* 12 dic 2026: antes se hacía la lista entera de trozos para cada nivel de detalle aunque la zona fuera enorme: con el mapa
   muy alejado (zoom 5-8) eran millones y la app se quedaba colgada 5-20 s (o «Set maximum size exceeded»), cada vez que se
   movía el mapa con «Descargar esta zona» abierto. Ahora primero se CUENTAN (una multiplicación por nivel) y la lista solo
   se hace si cabe; para el texto «≈ X MB» basta con contar (solo=true). */
const cuentaBox=(b,z)=>(tx(b.getEast(),z)-tx(b.getWest(),z)+1)*(ty(b.getSouth(),z)-ty(b.getNorth(),z)+1);
function tilesZone(b,solo){const z0=Math.max(8,Math.floor(map.getZoom())-3);let zmax=ZMAX;
  const n=zm=>{let s=0;for(let z=z0;z<=zm;z++)s+=cuentaBox(b,z);return s};
  while(zmax>=14&&n(zmax)>LIM)zmax--;
  if(solo||zmax<14)return{set:null,n:n(Math.max(zmax,14)),zmax,z0};
  const set=new Set();for(let z=z0;z<=zmax;z++)tilesBox(b,z,set);return{set,n:set.size,zmax,z0}}

/* descarga con barra de progreso */
let RUN=null;
async function bajar(meta,set){if(RUN){toast("Ya hay una descarga en marcha");return}
  if(!navigator.onLine){toast("Sin conexión: hace falta internet para descargar el mapa");return}
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  const keys=[...set],bar=document.createElement("div");bar.className="offbar";
  bar.innerHTML=`<b>📥 Descargando el mapa de «${esc(meta.n)}»</b><div class="ob"><i></i></div><div class="oa"><span data-otx style="margin-right:auto;color:var(--muted)">0 %</span><button class="mpb" data-ocan>Cancelar</button></div>`;
  document.body.appendChild(bar);const run=RUN={stop:false};bar.querySelector("[data-ocan]").onclick=()=>{run.stop=true};
  const c=await caches.open(CN);let done=0,bytes=0,fail=0,i=0;
  async function worker(){while(i<keys.length&&!run.stop){const k=keys[i++],[z,x,y]=k.split("/").map(Number),u=tileUrl(z,x,y);
      try{let r=await c.match(u);if(!r){r=await fetch(u,{mode:"cors"});if(r.ok){const bl=await r.clone().blob();bytes+=bl.size;await c.put(u,r)}else fail++}else{bytes+=+(r.headers.get("content-length")||KB*1000)}}
      catch(e){fail++;if(!navigator.onLine)run.stop=true}
      done++;if(done%5===0||done===keys.length){const pc=Math.round(done/keys.length*100);bar.querySelector("i").style.width=pc+"%";bar.querySelector("[data-otx]").textContent=`${pc} % · ${fmtMB(bytes)}`}}}
  await Promise.all(Array.from({length:6},worker));
  bar.remove();RUN=null;
  if(run.stop&&done<keys.length){toast(navigator.onLine?"Descarga cancelada":"Se ha cortado la conexión: vuelve a intentarlo");await limpiar([],keys.slice(0,done));return}
  if(fail>keys.length*0.2){toast("El servidor del IGN no ha respondido bien. Prueba más tarde.");await limpiar([],keys);return}
  const a=list().filter(m=>m.id!==meta.id);const nm={...meta,t:keys,b:bytes,f:meta.f||new Date().toISOString()};a.push(nm);saveList(a);
  saveWanted([...wanted().filter(m=>m.id!==meta.id),metaOf(nm)]);
  toast(`Mapa descargado (${fmtMB(bytes)}). Sin cobertura se verá el mapa del IGN.`);pintar()}
// borra las teselas que ya no usa ningún otro mapa
async function limpiar(rest,keys){const usados=new Set();for(const m of rest)for(const k of m.t)usados.add(k);
  const c=await caches.open(CN);for(const k of keys)if(!usados.has(k)){const[z,x,y]=k.split("/").map(Number);await c.delete(tileUrl(z,x,y))}}
async function borrar(id){const a=list(),m=a.find(x=>x.id===id);saveWanted(wanted().filter(x=>x.id!==id));if(!m){pintar();return}const rest=a.filter(x=>x.id!==id);saveList(rest);await limpiar(rest,m.t);toast("Mapa borrado");pintar()}
// rehacer en este aparato un mapa descargado en otro
function lnDe(m){if(m.k==="track"){const t=MISPUNTOS.tracks().find(x=>"mt:"+x.id===m.ref);return t&&t.pts}const r=R.find(x=>x.u===m.ref);return r&&r.gx&&r.gx.ln}
function bajarAqui(id){const m=wanted().find(x=>x.id===id);if(!m)return;
  if(m.k==="zona"){if(!m.zb)return;const b=L.latLngBounds([m.zb[0],m.zb[1]],[m.zb[2],m.zb[3]]),set=new Set();for(let z=m.z0||10;z<=(m.zmax||ZMAX);z++)tilesBox(b,z,set);bajar({...m},set);return}
  const ln=lnDe(m);if(!ln){if(m.k!=="track"&&window.loadTracks){toast("Preparando el track…");loadTracks().then(ok=>{if(ok&&lnDe(m))bajarAqui(id);else toast("No encuentro ese track")})}else toast("No encuentro ese track");return}
  bajar({...m},tilesTrack(ln,ZMAX))}

/* qué hay descargado */
const has=ref=>list().some(m=>m.ref===ref);
const lnRoute=r=>r&&r.gx&&r.gx.ln;
function rutaOffline(r){if(!r||!r.gx)return;if(!lnRoute(r)){toast("Preparando el track…");loadTracks().then(ok=>{if(ok)rutaOffline(r);else toast("Sin conexión")});return}
  porTrack({id:"r:"+r.u,ref:r.u,n:routeTitle(r),k:"ruta"},r.gx.ln)}
function porTrack(meta,ln,pre){if(!ln.some(p=>ESPB.contains([p[0],p[1]]))){toast("El mapa descargable (IGN) solo cubre España");return}
  if(has(meta.ref)){abrirLista();return}
  const set=tilesTrack(ln,ZMAX);confirmar(meta,set,(pre||"")+`Se descargará el mapa del IGN de una franja de 1 km a cada lado del track (≈ ${fmtMB(set.size*KB*1000)}).`)}
function confirmar(meta,set,txt){MISPUNTOS.show(`<div class="sheet-head"><h2>📥 Mapa sin cobertura</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
  <p><b>${esc(meta.n)}</b></p><p>${txt}</p><p class="note">Hazlo con wifi. Después, aunque no tengas cobertura, verás el mapa en esa zona (ponlo en Capas › Mapa › IGN si no sale solo).</p>
  <div class="mpacts"><button class="mpb pri" data-ogo>📥 Descargar</button><button class="mpb" data-close>Cancelar</button></div>`);
  sheet._off={meta,set}}
sheet.addEventListener("click",e=>{if(e.target.closest("[data-ogo]")&&sheet._off){const{meta,set}=sheet._off;sheet._off=null;sheet.hidden=true;bajar(meta,set)}});

/* zona: se encuadra el mapa y se descarga lo que se ve */
let ZB=null;
function zona(){if(typeof showView==="function")showView("mapa");sheet.hidden=true;if(ZB)return;
  const lg=document.querySelector(".legend.open");if(lg){lg.classList.remove("open")}
  const m=document.getElementById("map"),fr=document.createElement("div");fr.className="offzone";m.appendChild(fr);
  const b=document.createElement("div");b.className="mpbar";b.style.top="60px";m.appendChild(b);L.DomEvent.disableClickPropagation(b);
  const upd=()=>{const bb=map.getBounds();if(!ESPB.intersects(bb)){b.querySelector("[data-oz]").disabled=true;b.querySelector("span").textContent="El mapa descargable (IGN) solo cubre España";return}
    const{n,zmax}=tilesZone(bb,true);const ok=zmax>=14;b.querySelector("[data-oz]").disabled=!ok;
    b.querySelector("span").textContent=ok?`Encuadra la zona: ≈ ${fmtMB(n*KB*1000)}${zmax<ZMAX?" (con menos detalle: es grande)":""}`:"Zona demasiado grande: acerca el mapa"};
  b.innerHTML=`<span></span><button class="mpb pri" data-oz>📥 Descargar esta zona</button><button class="mpb" data-ozc>Cancelar</button>`;
  const fin=()=>{map.off("moveend",upd);fr.remove();b.remove();ZB=null};ZB=fin;map.on("moveend",upd);upd();
  b.addEventListener("click",e=>{if(e.target.closest("[data-ozc]")){fin();return}
    if(e.target.closest("[data-oz]")){const bb=map.getBounds(),c=bb.getCenter();const{set,zmax,z0}=tilesZone(bb);if(!set){toast("Zona demasiado grande: acerca el mapa");return}fin();
      // en el APK: la zona se guarda para la pantalla de grabar (que es donde se usa sin cobertura), con el mapa que se elija allí
      if(document.documentElement.classList.contains("apk")){let nm="la zona",bd2=1e9;for(const p of PLACES){const d=(p[2]-c.lat)**2+((p[3]-c.lng)*Math.cos(c.lat*Math.PI/180))**2;if(d<bd2){bd2=d;nm=p[0]}}
        let bz=null;try{bz=localStorage.getItem("ldc-buzon")}catch(x){}
        location.href="intent://zona"+(bz?"?b="+bz:"")+"#Intent;scheme=ldcgrabar;package=es.losdelasclaras.rutas;S.z="+encodeURIComponent([bb.getSouth(),bb.getWest(),bb.getNorth(),bb.getEast()].map(v=>v.toFixed(5)).join(","))+";S.n="+encodeURIComponent(nm)+";end";return}
      let best=null,bd=1e9;for(const p of PLACES){const d=(p[2]-c.lat)**2+((p[3]-c.lng)*Math.cos(c.lat*Math.PI/180))**2;if(d<bd){bd=d;best=p[0]}}
      bajar({id:"z:"+Date.now().toString(36),ref:null,n:"Zona de "+(best||"mapa"),k:"zona",zb:[bb.getSouth(),bb.getWest(),bb.getNorth(),bb.getEast()].map(v=>Math.round(v*1e5)/1e5),z0,zmax},set)}})}

/* recuadro en Lugares: lista de mapas descargados */
const box=document.createElement("div");box.className="mpbox";box.id="offbox";document.getElementById("mtbox").after(box);
function pintar(){const a=list().slice().sort((x,y)=>(y.f||"").localeCompare(x.f||""));const tot=a.reduce((s,m)=>s+(m.b||0),0);
  box.innerHTML=`<h2>📥 Mapas sin cobertura <small style="font-weight:500;color:#666">(${a.length}${a.length?" · "+fmtMB(tot):""})</small></h2>
  <p class="note">Descarga el mapa del IGN de una ruta (en su ficha), de uno de tus tracks o de una zona, y lo verás aunque no tengas cobertura. Solo España.</p>
  <div class="mpacts" style="margin:6px 0 8px"><button class="mpb" data-ozone>🗺️ Descargar una zona del mapa</button></div>
  ${(()=>{const aqui=new Set(a.map(m=>m.id)),fal=wanted().filter(m=>!aqui.has(m.id));if(!fal.length)return"";
    return`<p class="note" style="margin:10px 0 4px"><b>Descargados en otro aparato</b> (tu cuenta). Bájalos aquí con wifi:</p>${fal.length>1?`<div class="mpacts" style="margin:4px 0 6px"><button class="mpb pri" data-oall>📥 Descargar todos aquí (≈ ${fmtMB(fal.reduce((s,m)=>s+(m.b||0),0))})</button></div>`:""}`+
    fal.map(m=>`<div class="mprow"><span class="e" style="opacity:.55">${m.k==="zona"?"🗺️":m.k==="track"?"〰️":"📘"}</span><span><b>${esc(m.n)}</b><small>${m.b?"≈ "+fmtMB(m.b)+" · ":""}falta en este aparato</small></span><button class="mpb del" data-oget="${esc(m.id)}">📥</button></div>`).join("")+(a.length?`<p class="note" style="margin:12px 0 4px"><b>En este aparato</b></p>`:"")})()}
  ${a.map(m=>`<div class="mprow" data-ogoto="${esc(m.id)}"><span class="e">${m.k==="zona"?"🗺️":m.k==="track"?"〰️":"📘"}</span><span><b>${esc(m.n)}</b><small>${fmtMB(m.b||0)} · ${fmtF(m.f)}</small></span><button class="mpb dan del" data-odel="${esc(m.id)}"><svg class="trs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button></div>`).join("")}`;
  if(typeof window.OFFREFRESH==="function")window.OFFREFRESH();if(typeof zonas==="function")try{zonas()}catch(e){}}
let COLA=[];
async function siguiente(){if(RUN||!COLA.length)return;bajarAqui(COLA.shift());const w=setInterval(()=>{if(!RUN){clearInterval(w);siguiente()}},800)}
box.addEventListener("click",e=>{if(e.target.closest("[data-ozone]")){zona();return}
  const g1=e.target.closest("[data-oget]");if(g1){bajarAqui(g1.dataset.oget);return}
  if(e.target.closest("[data-oall]")){const aqui=new Set(list().map(m=>m.id));COLA=wanted().filter(m=>!aqui.has(m.id)).map(m=>m.id);siguiente();return}
  const d=e.target.closest("[data-odel]");if(d){if(d.dataset.sure!=="1"){d.dataset.sure="1";d.textContent="¿Seguro?";return}borrar(d.dataset.odel);return}
  const g=e.target.closest("[data-ogoto]");if(g){const m=list().find(x=>x.id===g.dataset.ogoto);if(!m||!m.t.length)return;
    // encuadra la zona descargada (con las teselas de más detalle)
    const zz=Math.max(...m.t.map(k=>+k.split("/")[0])),ks=m.t.filter(k=>+k.split("/")[0]===zz).map(k=>k.split("/").map(Number));
    const lon=x=>x/2**zz*360-180,lat=y=>{const n=Math.PI-2*Math.PI*y/2**zz;return 180/Math.PI*Math.atan(.5*(Math.exp(n)-Math.exp(-n)))};
    const b=L.latLngBounds(ks.map(([,x,y])=>[lat(y),lon(x)]).concat(ks.map(([,x,y])=>[lat(y+1),lon(x+1)])));
    showView("mapa");if(BASE!=="ign")setBase("ign");map.fitBounds(b,{padding:[10,10]})}});
function abrirLista(){if(window.LUGTAB)LUGTAB("off");else showView("lugares")}

/* botones en las fichas (ruta del blog y mis tracks) y en Capas › Mapa */
window.OFFLBL=ref=>has(ref)?"✓ Mapa sin cobertura":"📥 Mapa sin cobertura";
document.addEventListener("click",e=>{const b=e.target.closest("[data-offr],[data-offt]");if(!b)return;e.preventDefault();e.stopPropagation();
  if(b.dataset.offr!=null){const r=R[+b.dataset.offr];if(has(r.u)){abrirLista();return}rutaOffline(r);return}
  const t=MISPUNTOS.tracks().find(x=>String(x.id)===b.dataset.offt);if(!t)return;
  if(t.src==="blog"){const r=R.find(x=>x.u===t.u);if(r){if(has(r.u)){abrirLista();return}rutaOffline(r)}return}
  const ref="mt:"+t.id;if(has(ref)){abrirLista();return}porTrack({id:"t:"+t.id,ref,n:t.n,k:"track"},t.pts)},true);
const grp=[...document.querySelectorAll(".laypanel button.laygh")].find(x=>/^mapa$/i.test((x.querySelector(".tt")||x).textContent.trim()));
if(grp&&grp.nextElementSibling)grp.nextElementSibling.insertAdjacentHTML("beforeend",`<button class="lay" data-offzone><span class="lico">📥</span>${(()=>{try{return sessionStorage.getItem("ldc-apk")==="1"||document.referrer.startsWith("android-app://es.losdelasclaras.rutas")}catch(e){return false}})()?"Mapa de una zona para grabar sin cobertura":"Descargar esta zona"}</button>`);
document.querySelector(".legend").addEventListener("click",e=>{if(e.target.closest("[data-offzone]"))zona()});

// sin cobertura y con mapas descargados: se pone el mapa del IGN
function sinRed(){if(!navigator.onLine&&list().length&&BASE!=="ign"){store.set("ldc-base-antes",BASE);setBase("ign");toast("Sin cobertura: te pongo el mapa del IGN descargado")}}
addEventListener("offline",sinRed);setTimeout(sinRed,1500);
// los descargados antes de existir «mapas en tu cuenta» se apuntan también
(function(){const w=wanted(),ids=new Set(w.map(m=>m.id));let ch=false;
  for(const m of list())if(!ids.has(m.id)){const o=metaOf(m);if(m.k==="zona"&&m.t&&m.t.length){const zs=m.t.map(k=>+k.split("/")[0]),zz=Math.max(...zs);
      const ks=m.t.filter(k=>+k.split("/")[0]===zz).map(k=>k.split("/").map(Number)),lon=x=>x/2**zz*360-180,lat=y=>{const n=Math.PI-2*Math.PI*y/2**zz;return 180/Math.PI*Math.atan(.5*(Math.exp(n)-Math.exp(-n)))};
      o.zb=[Math.min(...ks.map(k=>lat(k[2]+1))),Math.min(...ks.map(k=>lon(k[1]))),Math.max(...ks.map(k=>lat(k[2]))),Math.max(...ks.map(k=>lon(k[1]+1)))];o.z0=Math.min(...zs);o.zmax=zz}
    w.push(o);ch=true}
  if(ch)saveWanted(w)})();
// al guardar una ruta del blog en Mis tracks: «¿descargo también el mapa?»
function ofrecer(r){if(!r||!r.gx||has(r.u))return;const go=()=>{if(!ESPB.contains(r.gx.st||[r.lat,r.lon]))return;
  porTrack({id:"r:"+r.u,ref:r.u,n:routeTitle(r),k:"ruta"},r.gx.ln,"<b>✓ Guardado en Mis tracks.</b> ¿Descargo también el mapa para usarlo sin cobertura? ")};
  if(r.gx.ln)go();else if(window.loadTracks)loadTracks().then(ok=>{if(ok&&r.gx.ln)go()})}
/* capa «Zonas descargadas»: se ve en el mapa dónde tienes mapa sin cobertura */
if(LAY.off===undefined)LAY.off=true;
const ZL=L.layerGroup(),ZR=L.canvas({padding:.2});
function zonas(){ZL.clearLayers();const st={stroke:false,fillColor:"#2a7a3b",fillOpacity:.13,interactive:false,renderer:ZR};
  for(const m of list()){if(m.k==="zona"&&m.zb){ZL.addLayer(L.rectangle([[m.zb[0],m.zb[1]],[m.zb[2],m.zb[3]]],st));continue}
    if(!m.t||!m.t.length)continue;const zz=Math.max(...m.t.map(k=>+k.split("/")[0]));
    const lon=x=>x/2**zz*360-180,lat=y=>{const n=Math.PI-2*Math.PI*y/2**zz;return 180/Math.PI*Math.atan(.5*(Math.exp(n)-Math.exp(-n)))};
    for(const k of m.t){const[z,x,y]=k.split("/").map(Number);if(z!==zz)continue;ZL.addLayer(L.rectangle([[lat(y+1),lon(x)],[lat(y),lon(x+1)]],st))}}
  syncZ()}
function syncZ(){const on=LAY.off&&list().length&&map.getZoom()>=9;if(on&&!map.hasLayer(ZL))ZL.addTo(map);else if(!on&&map.hasLayer(ZL))ZL.remove();
  const b=document.querySelector('[data-lay="off"]');if(b){b.hidden=!list().length;b.setAttribute("aria-pressed",!!LAY.off)}}
map.on("zoomend",syncZ);
if(grp&&grp.nextElementSibling)grp.nextElementSibling.insertAdjacentHTML("beforeend",`<button class="lay" data-lay="off" aria-pressed="${!!LAY.off}" ${list().length?"":"hidden"}><span class="lico" style="background:rgba(42,122,59,.35)"></span>Zonas descargadas</button>`);
document.querySelector(".legend").addEventListener("click",e=>{if(e.target.closest('[data-lay="off"]'))setTimeout(syncZ,0)});
/* 9 nov 2026: ¿está descargado el mapa por donde pasa esta línea? (para «Listo sin cobertura» en Mis cosas) */
let UC=null,UK="";
function union(){const a=list(),k=a.map(m=>m.id+":"+(m.t||[]).length).join("|");if(k!==UK){UK=k;UC=new Set();for(const m of a)for(const t of m.t||[])if(t.startsWith("14/"))UC.add(t)}return UC}
function cubre(ln){if(!ln||!ln.length)return false;const u=union();if(!u.size)return false;const en=p=>u.has("14/"+tx(p[1],14)+"/"+ty(p[0],14));
  const st=Math.max(1,Math.floor(ln.length/60));for(let i=0;i<ln.length;i+=st)if(!en(ln[i]))return false;return en(ln[ln.length-1])}
window.OFFLINE={cubre,has,list,zona,rutaOffline,ofrecer,wanted,setWanted:a=>{saveWanted(a,true);pintar()}};
pintar();
})();

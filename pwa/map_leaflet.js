/* ---------- map (Leaflet, mapa topográfico) ---------- */
const ZONES={
 cant:{n:"Norte",home:[-7.9,43.72,-4.35,42.4]},
 pir:{n:"Pirineos",home:[-0.85,43.0,1.12,42.55]},
 alp:{n:"Alpes y Dolomitas",s:"Alpes",home:[6.0,46.8,12.4,44.85]}};
const zoneOf=r=>r==="Pirineos"?"pir":(r==="Alpes"||r==="Dolomitas")?"alp":"cant";
const zoneAt=(lat,lon)=>lon>4?"alp":(lon>-1.6&&lat<43.25)?"pir":"cant";
let ZK=ZONES[store.get("ldc-zona","cant")]?store.get("ldc-zona","cant"):"cant";
const mapEl=document.getElementById("map");
// 19 nov 2026: los rótulos de nombre (clase «lbl», a la derecha del punto) ya no miden su tamaño cada uno al colocarse.
// Leaflet leía el alto de cada rótulo, y cada lectura obligaba al navegador a recolocar toda la página: con 50-100 rótulos,
// abrir una ruta o acercar el mapa se quedaba 1-2 s parado en el ordenador. Ahora se mide uno de cada tipo y vale para todos.
{const sp=L.Tooltip.prototype._setPosition,H={};
 L.Tooltip.prototype._setPosition=function(t){const o=this.options,k=o.className||"";
  if(o.direction!=="right"||!/(^|\s)lbl(\s|$)/.test(k))return sp.call(this,t);
  const n=this._container;if(!H[k])H[k]=n.offsetHeight||18;
  if(!n.__dr){n.__dr=1;L.DomUtil.addClass(n,"leaflet-tooltip-right")}
  L.DomUtil.setPosition(n,t.subtract(L.point(0,H[k]/2,true)).add(L.point(o.offset)).add(this._getAnchor()))};
 window.__lblH=H}
const map=L.map(mapEl,{zoomControl:false,minZoom:5,maxZoom:18,zoomSnap:0.5,worldCopyJump:false});
const OTM=L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{subdomains:"abc",maxNativeZoom:17,maxZoom:20,crossOrigin:true,zIndex:1,keepBuffer:3,
  attribution:'Mapa © <a href="https://opentopomap.org" target="_blank" rel="noopener">OpenTopoMap</a> (CC-BY-SA) · datos © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'});
map.attributionControl.setPrefix(false);
// botones +/- de zoom: solo en pantallas grandes (en el móvil se pellizca)
L.control.zoom({position:"topright",zoomInTitle:"Acercar",zoomOutTitle:"Alejar"}).addTo(map);
document.head.insertAdjacentHTML("beforeend",`<style>
.leaflet-control-zoom{display:none}
@media (min-width:860px){.leaflet-top.leaflet-right{top:12px;right:12px}.leaflet-control-zoom{display:block;border:0!important;box-shadow:0 2px 8px rgba(0,0,0,.25)!important;border-radius:12px!important;overflow:hidden}
.leaflet-control-zoom a{width:44px!important;height:44px!important;line-height:42px!important;font-size:26px!important;color:#222!important;background:#fff!important}
.leaflet-control-zoom a:hover{background:#f1f1f1!important}}
</style>`);
const TRC=L.canvas({padding:.3,tolerance:6});const MK={};let RMT=0;
// 24 nov 2026: ⭐ cumbres destacadas: icono algo más grande con estrella dorada y nombre desde zoom 10 (las demás, 12,5)
document.head.insertAdjacentHTML("beforeend",`<style>.leaflet-marker-icon.dest svg{transform:scale(1.4);filter:drop-shadow(0 0 1.5px #f5b301) drop-shadow(0 0 1.5px #f5b301)}.leaflet-marker-icon .dst{position:absolute;left:6px;top:-26px;font-size:17px;line-height:1;color:#ffc400;text-shadow:0 0 2px #000,0 0 2px #000;pointer-events:none;font-style:normal}#map .leaflet-tooltip.lbl .lrt{font-size:.85em;margin-right:3px}#map .leaflet-tooltip.lbl.dst{font-weight:800;border:2px solid #f5b301!important;box-shadow:0 0 0 1px rgba(120,80,0,.35),0 1px 3px rgba(0,0,0,.25)!important}#map:not(.hide-peaks) .leaflet-tooltip.lbl.pk.dst{display:block}</style>`);
const DESTZ=10;
const icoP=p=>L.divIcon({className:"pt "+(p.t==="cumbre"?"cumbre":"spot")+(p.x?" ini":"")+(p.dest?" dest":""),html:`<svg viewBox="-12 -12 24 24"><use href="#ic-${p.cat}" x="-12" y="-12" width="24" height="24"/></svg>${p.dest?'<i class="dst">★</i>':""}`,iconSize:[0,0]});
window.MKdest=i=>{const m=MK[i],p=P[i];if(!m)return;m.setIcon(icoP(p));m.setZIndexOffset((p.a||0)+(p.dest?6000:0));try{applyCls(i)}catch(e){}if(p.dest&&map.getZoom()>=DESTZ&&map.hasLayer(m))bindLbl(i)};
P.forEach((p,i)=>{
  const m=L.marker([p.lat,p.lon],{icon:icoP(p),title:p.c+(p.a?" · "+fmtA(p.a):""),riseOnHover:true,zIndexOffset:p.t==="cumbre"?(p.a||0)+(p.dest?6000:0):0});
  m.on("click",e=>{L.DomEvent.stopPropagation(e); if(nearMode){nearAt(p.lat,p.lon);return} pickRoute(i)});
  m.on("add",()=>{applyCls(i);if(map.getZoom()>=(P[i].dest?DESTZ:LBLZ))bindLbl(i)}); MK[i]=m; m.__blog=p.c;   // 8 dic 2026: para no repetir con Mis cosas
});
__mk("puntos creados");
// pequeñas ayudas con la misma forma que usaba el mapa anterior
// las etiquetas de nombre solo existen cuando se ven (zoom 12 o más); así el mapa no arrastra cientos de rótulos ocultos
const LBLZ=12.5; // nov 2026: antes 11.5
// 24 nov 2026: 🏆 en el nombre si la cumbre o el lugar está en algún reto (también si el reto la tiene con el punto de un colaborador)
let RTI=null,RTT=0;
function enReto(i){if(!window.RETOSDE)return false;
  if(!RTI||Date.now()-RTT>60000){const ok=!!(window.COLX&&COLX.todo);const s=new Set();
    P.forEach((p,j)=>{if(RETOSDE(p,p.t==="cumbre"?"cumbres":"lugares").length)s.add(j)});
    if(ok)try{for(const x of COLX.todo())if(x.rr==null&&x.par&&x.par.i!=null&&RETOSDE(x,x.k==="cumbre"?"cumbres":"lugares").length)s.add(x.par.i)}catch(e){}
    if(!ok)return s.has(+i);RTI=s;RTT=Date.now()}
  return RTI.has(+i)}
window.ENRETO=enReto;
function bindLbl(i){const m=MK[i],p=P[i];if(m.getTooltip())return;m.bindTooltip((enReto(i)?'<span class="lrt" title="En un reto">🏆</span>':"")+esc(p.c)+(p.t==="cumbre"&&p.a?` <span class="la">${p.a.toLocaleString("es-ES")} m</span>`:""),{permanent:true,direction:"right",offset:[10,0],className:"lbl "+(p.t==="cumbre"?"pk":p.x?"ini":"sp")+(p.dest?" dst":""),interactive:false});clearTimeout(RMT);RMT=setTimeout(refreshMarks,30)}
let LBLON=null;function syncLbls(){const z=map.getZoom(),st=z>=LBLZ?2:z>=DESTZ?1:0;if(st===LBLON)return;LBLON=st;for(const i in MK){const m=MK[i],on=st===2||(st===1&&P[i].dest);if(on){if(map.hasLayer(m))bindLbl(i)}else if(m.getTooltip())m.unbindTooltip()}}
map.on("zoomend",syncLbls);map.on("zoomstart",()=>{for(const k in window.__lblH)delete window.__lblH[k]});   // por si cambió el tamaño de letra (Aa+)
const CLS={};function applyCls(i){const el=MK[i].getElement();if(!el)return;for(const c in CLS){const f=CLS[c];el.classList.toggle(c,typeof f==="function"?!!f(+i):!!f)}}
const nodes={classed(c,f){CLS[c]=f;for(const i in MK){const el=MK[i].getElement();if(el)el.classList.toggle(c,typeof f==="function"?!!f(+i):!!f)}return nodes}};
// solo se dibujan los puntos que caen en pantalla (más un margen): el mapa va mucho más fluido
// 24 nov 2026: con el mapa lejos (círculos con número) los pone y quita agrupar.js; aquí no se crean los ~2.000 iconos
function cullMarks(){if(window.AGRUPAR&&AGRUPAR.activo&&AGRUPAR.activo()){AGRUPAR.luego();return}if(!window.AGRUPAR&&map.getZoom()<12)return;   /* 18 dic 2026: al arrancar alejado, antes de agrupar.js se ponían ~700 iconos de golpe (atasco de 4 s en Android 10); ahora los pone agrupar.js */const b=map.getBounds().pad(0.35);for(const i in MK){const m=MK[i],inb=b.contains(m.getLatLng()),on=map.hasLayer(m);if(inb&&!on)m.addTo(map);else if(!inb&&on)m.remove()}}
map.on("moveend",cullMarks);
// para agrupar.js: los puntos del grupo, si se verían (mismas reglas que el CSS: hide-peaks, hide-spots, solo-mios) y cómo ponerlos/quitarlos
window.MKAGR=()=>{const o=[];if(mapEl.classList.contains("fol-only"))return o;
  for(const i in MK){const m=MK[i],p=P[i];o.push({m,col:0,vis:()=>{const k=mkKey(p),mk=k?MARKS[k]:"",mio=(mk==="hecha"&&LAY.mh)||(mk==="quiero"&&LAY.mq);
      if(LAY.solo&&!mio)return false;if(!LAY.peaks&&p.t==="cumbre"&&!mio)return false;if(!LAY.spots&&p.t!=="cumbre"&&!p.x&&!mio)return false;return true},
    add:()=>{if(!map.hasLayer(m))m.addTo(map)},del:()=>{if(map.hasLayer(m))m.remove()}})}return o};
const tracks={classed(){return tracks}};
let probeC=null;
const probe={attr(a,v){if(a==="r"&&!v&&probeC){probeC.remove();probeC=null}return probe}};
let k=1, meDot=null;
function drawZone(zk){ZK=zk;store.set("ldc-zona",zk);renderMapbar();fitHome(true)}
function ensureZone(zk){if(zk!==ZK){ZK=zk;store.set("ldc-zona",zk);renderMapbar()}}
const FSV=[1,1.15,1.3];let FS=+store.get("ldc-fs",1.15);if(FS>1.3)FS=1.3;if(!FSV.includes(FS))FS=1.15;
document.documentElement.style.setProperty("--fs",FS);document.documentElement.style.setProperty("--fsi",(1.15/FS).toFixed(4));
document.getElementById("fsbtn").textContent=["Aa","Aa+","Aa++"][FSV.indexOf(FS)];
// capas: la primera vez, solo las cumbres del grupo (y mis marcas); después, lo que dejó la última vez
// la primera vez (y una vez a todos, nov 2026): solo las cumbres del grupo; lo demás se enciende en Capas
const LAY=Object.assign({peaks:true,spots:true,tracks:false,rsal:true,mh:true,mq:true,solo:false},store.get("ldc-capas",{}));
/* 29 dic 2026 (Jonathan: «el icono de ruta de mi Mulleiroso no sale y los de Cienfuegos y Camudando sí»): «Rutas (salida)» del grupo
   encendida por defecto, como las de los colaboradores. Se enciende una vez a todos (rsalv); si alguien la apaga después, se respeta. */
if(!LAY.rsalv){LAY.rsal=true;LAY.rsalv=1;try{store.set("ldc-capas",LAY)}catch(e){}}
if(store.get("ldc-capas2","0")!=="1"){LAY.peaks=true;LAY.spots=false;LAY.tracks=false;LAY.solo=false;store.set("ldc-capas2","1")}
// nov 2026 (4): una vez a todos y a los nuevos: cumbres y lugares encendidos, tracks apagados; después, lo que deje cada uno
// (para volver a lo de antes: quitar esta línea y la de colab.js con «ldc-capas3»)
if(store.get("ldc-capas3","0")!=="1"){LAY.peaks=true;LAY.spots=true;LAY.tracks=false;LAY.solo=false;store.set("ldc-capas3","1");store.set("ldc-capas",LAY)}
const saveLay=()=>store.set("ldc-capas",LAY);
function sizeMarks(){
  const z=map.getZoom(); k=2**(z-8);
  mapEl.style.setProperty("--ms",((z<7.5?11:z<8.5?14:z<10?19:z<12?24:28)*FS)+"px");
  mapEl.classList.toggle("lbl-peaks",LAY.peaks&&z>=13); // nov 2026: antes 12
  mapEl.classList.toggle("lbl-spots",LAY.spots&&z>=14); // nov 2026: antes 13
  mapEl.classList.toggle("hide-peaks",!LAY.peaks);
  mapEl.classList.toggle("hide-spots",!LAY.spots);
  setTimeout(syncAllTracks,0);setTimeout(syncRsal,0);setTimeout(refreshMarks,0);saveLay();
}
/* capa con todos los tracks (botón «Tracks» de la leyenda) */
let ALLTRK=null;
let TRKP=null;
function loadTracks(){if(TRKP)return TRKP;TRKP=fetch("__TRACKS__").then(r=>r.json()).then(j=>{R.forEach(r=>{if(r.gx&&j[r.u])r.gx.ln=j[r.u]});return true}).catch(()=>{TRKP=null;return false});return TRKP}
setTimeout(loadTracks,1500);
function syncAllTracks(){if(LAY.tracks&&!TRKP){loadTracks().then(syncAllTracks);return}if(LAY.tracks&&TRKP&&!R.some(r=>r.gx&&r.gx.ln)){TRKP.then(ok=>{if(ok)syncAllTracks()});return}
  if(LAY.tracks&&!ALLTRK){ALLTRK=L.layerGroup();
    R.forEach(r=>{if(!r.gx||!r.gx.ln)return;const ll=r.gx.ln.map(p=>[p[0],p[1]]);
      ALLTRK.addLayer(L.polyline(ll,{color:"#fff",weight:6,opacity:.85,interactive:false,renderer:TRC}));
      ALLTRK.addLayer(L.polyline(ll,{color:"#6a2bd1",weight:3.5,opacity:.9,renderer:TRC}).bindTooltip(esc(routeTitle(r)),{sticky:true}).on("click",e=>{L.DomEvent.stopPropagation(e);openRoute(r.id)}))})}
  const on=LAY.tracks&&!LAY.solo&&!window.FOLONLY&&map.getZoom()>=8; // con «solo los míos» se ocultan los tracks del blog (el de la ruta abierta sí se ve)
  if(ALLTRK){if(on&&!map.hasLayer(ALLTRK)){ALLTRK.addTo(map);if(TRK)TRK.eachLayer(l=>l.bringToFront&&l.bringToFront())}else if(!on&&map.hasLayer(ALLTRK))ALLTRK.remove()}}
/* 30 nov 2026 (Jonathan): capa «Rutas (salida)» del grupo: un icono 🥾 en la salida de cada ruta con track, como las de los
   colaboradores. Apagada al principio; desde zoom 10; se crea la primera vez que se enciende (180 iconos). */
let RSAL=null;
function syncRsal(){const on=LAY.rsal&&!LAY.solo&&!window.FOLONLY&&map.getZoom()>=10;
  if(on&&!RSAL){RSAL=L.layerGroup();R.forEach(r=>{const st=r.gx&&r.gx.st;if(!st||!r.u)return;
    const m=L.marker(st,{icon:L.divIcon({className:"cpt",html:'<svg viewBox="-12 -12 24 24" style="--cc:#c3262e"><use href="#ic-senda" x="-12" y="-12" width="24" height="24"/></svg>',iconSize:[0,0]}),title:routeTitle(r),riseOnHover:true,zIndexOffset:-60});
    m.on("click",e=>{L.DomEvent.stopPropagation(e);if(typeof nearMode!=="undefined"&&nearMode){nearAt(st[0],st[1]);return}openRoute(r.id)});m.__r=r.id;m.on("add",()=>{if(m.__oc&&m._icon)m._icon.classList.add("rsoc")});RSAL.addLayer(m)})}
  const antes=RSAL&&map.hasLayer(RSAL);if(RSAL){if(on&&!map.hasLayer(RSAL))RSAL.addTo(map);else if(!on&&map.hasLayer(RSAL))RSAL.remove()}
  if(antes!==!!(RSAL&&map.hasLayer(RSAL))&&window.SALJ)SALJ();rsalLbl()}
window.RSALG=()=>RSAL;
// el nombre de la ruta junto al icono desde zoom 14 (como las rutas de los colaboradores), solo para los que se ven
function rsalLbl(){if(!RSAL)return;const z=map.getZoom(),on=map.hasLayer(RSAL)&&z>=14,b=map.getBounds().pad(.2);
  RSAL.eachLayer(m=>{const ve=on&&!m.__oc&&b.contains(m.getLatLng());
    if(ve&&!m.getTooltip()){m.bindTooltip(esc(m.options.title),{permanent:true,direction:"right",offset:[10,0],className:"lbl co",interactive:false});const te=m.getTooltip().getElement();if(te)te.style.setProperty("--cc","#c3262e")}
    else if(!ve&&m.getTooltip())m.unbindTooltip()})}
map.on("moveend",()=>{if(RSAL&&map.hasLayer(RSAL))rsalLbl()});
map.on("zoomend",sizeMarks);
map.on("moveend",()=>{const c=map.getCenter();const z=zoneAt(c.lat,c.lng);if(z!==ZK){ZK=z;store.set("ldc-zona",z);renderMapbar()}});
map.on("click",e=>{if(!nearMode)return;const la=e.latlng.lat,lo=e.latlng.lng;nearAt(la,lo,nearestTown(la,lo))});
function nearestTown(la,lo){let best=null,bd=1e9;for(const p of PLACES){const d=km({lat:la,lon:lo},{lat:p[2],lon:p[3]});if(d<bd){bd=d;best=p[0]}}return bd<4?best:null}
const reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function fitHome(anim){const h=ZONES[ZK].home;map.fitBounds([[h[3],h[0]],[h[1],h[2]]],{animate:!!anim&&!reduce(),padding:[8,8]})}
function flyTo(lat,lon,kk=10){const z=Math.max(map.getZoom(),Math.min(15,Math.round(8+Math.log2(kk))));
  const r=mapEl.getBoundingClientRect();const wide=r.width>=860;
  let pt=map.project([lat,lon],z); pt=pt.add(wide?[r.width*0.12,0]:[0,r.height*0.2]);
  const c=map.unproject(pt,z);
  if(reduce())map.setView(c,z);else map.flyTo(c,z,{duration:.6})}
function markNodes(){ // el mapa no usa los filtros: se ven siempre todos los puntos
  for(const i in MK){const el=MK[i].getElement(); if(el)el.classList.remove("dim");const tt=MK[i].getTooltip(); if(tt)tt.setOpacity(1)}
}
function applyFilter(){
  renderMapbar(); renderFilters(); const n=nExtra()+(F.reg!=="todas"?1:0); document.getElementById("fsum").textContent=n?`(${n} activo${n>1?"s":""})`:"";
  markNodes(); renderList();
}
/* tu posición: punto azul grande con halo, siempre por encima de cumbres y lugares, y el círculo de precisión */
map.createPane("yo");map.getPane("yo").style.zIndex=680;map.getPane("yo").style.pointerEvents="none";
document.head.insertAdjacentHTML("beforeend",`<style>
.yodot{position:relative}.yodot i{position:absolute;left:-13px;top:-13px;width:26px;height:26px;border-radius:50%;background:#1a73e8;border:4px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.5);box-sizing:border-box}
.yodot b{position:absolute;left:-30px;top:-30px;width:60px;height:60px;border-radius:50%;background:rgba(26,115,232,.28);animation:yopulse 1.8s ease-out infinite}
@keyframes yopulse{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.3);opacity:0}}
</style>`);
let meAcc=null;
function showMe(lat,lon,acc){if(meDot)meDot.remove();if(meAcc){meAcc.remove();meAcc=null}
  if(acc&&acc>25&&acc<3000)meAcc=L.circle([lat,lon],{radius:acc,pane:"yo",color:"#1a73e8",weight:1,opacity:.5,fillColor:"#1a73e8",fillOpacity:.1,interactive:false}).addTo(map);
  meDot=L.marker([lat,lon],{pane:"yo",interactive:false,keyboard:false,icon:L.divIcon({className:"yodot",html:"<b></b><i></i>",iconSize:[0,0]})}).addTo(map)}
/* track del GPX: solo se dibuja con la ruta abierta */
let TRK=null,SHOWN=null;
/* 30 nov 2026 (idea de Javi, como la app del IGN): track por colores según la pendiente, en el sentido del track.
   Subida: verde casi llano (<3 %) · amarillo ligera (3-10) · naranja fuerte (10-20) · rojo extrema (>20). Bajada: verde leve (hasta 10) ·
   azul claro acusada (10-20) · azul intenso muy acusada (>20). Cada ~100 m, altura suavizada. Sin alturas: el color de siempre.
   Se puede apagar (ldc-pendcol=0) desde la leyenda del perfil. La pantalla de grabar del APK hace lo mismo. */
window.PEND=(()=>{const COL=["#2e9e44","#f2c200","#f07c00","#d7191c","#5aa9e6","#1f3fb4"],NOM=["Casi llano o bajada leve","Subida ligera","Subida fuerte","Subida extrema","Bajada acusada","Bajada muy acusada"];
  const on=()=>store.get("ldc-pendcol","1")!=="0";
  function tramos(t){if(!t||t.length<3||t.filter(p=>p[2]!=null&&isFinite(p[2])).length<t.length*.8)return null;
    const e=t.map(p=>p[2]);let last=e.find(x=>x!=null);for(let i=0;i<e.length;i++){if(e[i]==null)e[i]=last;else last=e[i]}
    const d=[0];for(let i=1;i<t.length;i++)d.push(d[i-1]+map.distance([t[i-1][0],t[i-1][1]],[t[i][0],t[i][1]]));
    const es=[];let a=0,b=0,sum=0;for(let i=0;i<t.length;i++){while(b<t.length&&d[b]-d[i]<=60){sum+=e[b];b++}while(d[i]-d[a]>60){sum-=e[a];a++}es.push(sum/(b-a))}
    const cl=g=>g>=20?3:g>=10?2:g>=3?1:g<=-20?5:g<=-10?4:0,out=[];let i0=0;
    while(i0<t.length-1){let i1=i0+1;while(i1<t.length-1&&d[i1]-d[i0]<100)i1++;const dd=d[i1]-d[i0],g=dd>0?(es[i1]-es[i0])/dd*100:0,c=cl(g);
      const seg=t.slice(i0,i1+1).map(p=>[p[0],p[1]]),u=out[out.length-1];if(u&&u.c===c)u.ll.push(...seg.slice(1));else out.push({c,ll:seg});i0=i1}
    return out}
  // las líneas de color (o null si no se puede o está apagado)
  function lineas(t,w){if(!on())return null;const tr=tramos(t);if(!tr)return null;return tr.map(x=>L.polyline(x.ll,{color:COL[x.c],weight:w||5,opacity:.97,interactive:false}))}
  function leyenda(){return`<div class="pendley" style="margin:6px 0 4px;font-size:13.5px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>Colores del track:</b>
    <button class="mpb" data-pendt style="font-size:13px;padding:4px 10px">${on()?"🎨 Por pendiente · cambiar a uno solo":"Uno solo · cambiar a por pendiente"}</button></div>
    ${on()?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;margin-top:6px;font-weight:600">${NOM.map((n,i)=>`<span style="display:flex;align-items:center;gap:6px"><i style="flex:none;width:20px;height:6px;border-radius:3px;background:${COL[i]}"></i>${n}</span>`).join("")}</div>`:""}</div>`}
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pendt]");if(!b)return;store.set("ldc-pendcol",on()?"0":"1");
    const L0=b.closest(".pendley");if(L0)L0.outerHTML=leyenda();if(SHOWN)showTrack(SHOWN);if(window.COLX&&COLX.repinta)COLX.repinta();
    if(typeof toast==="function")toast(on()?"🎨 Track con colores de pendiente":"Track de un solo color")});
  return{tramos,lineas,leyenda,on}})();
window.showTrack=function(r){if(TRK){TRK.remove();TRK=null}SHOWN=r;if(r&&r.gx&&!r.gx.ln){loadTracks().then(ok=>{if(ok&&SHOWN===r)showTrack(r)});return}
  if(!r||!r.gx||!r.gx.ln||!r.gx.ln.length)return;
  const ll=r.gx.ln.map(p=>[p[0],p[1]]);
  const pc=PEND.lineas(r.gx.ln,4.5);
  TRK=L.layerGroup([L.polyline(ll,{color:"#fff",weight:7,opacity:.9,interactive:false}),...(pc||[L.polyline(ll,{color:"#c3262e",weight:4,opacity:.95,interactive:false})]),
    L.circleMarker(ll[0],{radius:7,color:"#fff",weight:2,fillColor:"#2a7a3b",fillOpacity:1,interactive:false}).bindTooltip("Inicio",{direction:"top"})]).addTo(map);
  setTimeout(()=>{const el=mapEl.getBoundingClientRect(),wide=el.width>=860,sh=document.getElementById("sheet");
    const pb=!wide&&sh&&!sh.hidden?Math.min(el.height*0.62,sh.offsetHeight)+16:24;
    const b=L.latLngBounds(ll),TL=[wide?60:24,110],BR=[wide?640:76,pb+16];
    const z=Math.min(15,Math.max(12.5,map.getBoundsZoom(b,false,L.point(TL[0]+BR[0],TL[1]+BR[1]))));
    const c=map.unproject(map.project(b.getCenter(),z).add([(BR[0]-TL[0])/2,(BR[1]-TL[1])/2]),z);
    if(reduce())map.setView(c,z);else map.flyTo(c,z,{duration:.6})},450)};

setTimeout(()=>{const b=document.querySelector('[data-lay="tracks"]');if(b)b.setAttribute("aria-pressed",LAY.tracks)},0);

/* mapa de fondo: topográfico (OpenTopoMap), IGN, ortofoto PNOA o ninguno. Los del IGN solo cubren España: debajo queda el topográfico */
const ESP=L.latLngBounds([35.2,-9.6],[43.95,4.6]),IGNATT='© <a href="https://www.ign.es" target="_blank" rel="noopener">IGN</a> (CC BY 4.0 scne.es)';
const wmts=(svc,layer,fmt)=>`https://www.ign.es/wmts/${svc}?service=WMTS&request=GetTile&version=1.0.0&Format=image/${fmt}&layer=${layer}&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix={z}&TileRow={y}&TileCol={x}`;
// 24 nov 2026: «colchón» debajo del mapa: el mismo topográfico pero con 2 niveles menos de detalle (cada imagen tapa 4×4 de las normales).
// Al alejar el mapa, mientras llegan las imágenes buenas, se ve el mapa algo borroso en vez de en blanco. Pide muy pocas imágenes (1 de cada 16).
const OTMLO=L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{subdomains:"abc",tileSize:1024,zoomOffset:-2,minZoom:5,maxNativeZoom:12,maxZoom:20,crossOrigin:true,zIndex:0,keepBuffer:1,attribution:""});
OTMLO.on("add",()=>{const c=OTMLO.getContainer&&OTMLO.getContainer();if(c)c.classList.add("otmlo")});
const BASES={topo:[OTMLO,OTM],
  ign:[OTMLO,OTM,L.tileLayer(wmts("mapa-raster","MTN","jpeg"),{minZoom:4,maxNativeZoom:17,maxZoom:18,bounds:ESP,crossOrigin:true,zIndex:2,keepBuffer:3,attribution:"Mapa ráster "+IGNATT})],
  orto:[OTMLO,OTM,L.tileLayer(wmts("pnoa-ma","OI.OrthoimageCoverage","jpeg"),{minZoom:4,maxNativeZoom:19,maxZoom:20,bounds:ESP,crossOrigin:true,zIndex:2,keepBuffer:3,attribution:"Ortofoto PNOA "+IGNATT})],
  none:[]};
let BASE=store.get("ldc-base",store.get("ldc-ign","0")==="1"?"ign":"topo");if(!BASES[BASE]||BASE==="none")BASE="topo";   // 9 nov 2026: quitado «Sin mapa» de Capas
window.__TL={};for(const k in BASES)for(const l of BASES[k]){if(l.__w)continue;l.__w=1;const h=(l._url||"").split("/")[2]||"?";l.on("tileload",()=>{(__TL[h]=__TL[h]||{ok:0,err:0}).ok++}).on("tileerror",()=>{(__TL[h]=__TL[h]||{ok:0,err:0}).err++})}
/* 17 dic 2026: con IGN u ortofoto, el topográfico de debajo (OpenTopoMap, servidor lento) solo se pide si se ve algo fuera de España.
   Dentro, la ortofoto/IGN lo tapa entero y bajarlo a la vez ralentizaba el alejar (el doble de imágenes). Queda el «colchón» borroso, que pide muy pocas. */
const SINOTM=[L.latLngBounds([42.1,-7.2],[45.5,-1.8]),L.latLngBounds([38.0,-6.2],[42.1,0.0]),L.latLngBounds([36.0,-5.5],[38.0,-0.5])];
function otmHace(){if(BASE==="topo")return true;try{const bb=map.getBounds();return !SINOTM.some(x=>x.contains(bb))}catch(e){return true}}
function otmAjusta(){if(BASE==="topo"||BASE==="none"||!BASES[BASE].includes(OTM))return;const q=otmHace();if(q&&!map.hasLayer(OTM))OTM.addTo(map);else if(!q&&map.hasLayer(OTM))OTM.remove()}
map.on("moveend",otmAjusta);
/* 29 dic 2026 (Jonathan, para dibujar viendo los caminos): con la ortofoto se acerca 2 pasos más (hasta 20; el 20 algo borroso, como en Wikiloc) */
const ZMAX=b=>b==="orto"?20:18;
function setBase(b){BASE=b;store.set("ldc-base",b);map.setMaxZoom(ZMAX(b));if(map.getZoom()>ZMAX(b))map.setZoom(ZMAX(b));const want=new Set(BASES[b]);
  for(const k in BASES)for(const l of BASES[k])if(!want.has(l)&&map.hasLayer(l))l.remove();
  for(const l of BASES[b])if(!map.hasLayer(l)&&!(l===OTM&&!otmHace()))l.addTo(map);
  mapEl.classList.toggle("nobase",b==="none");
  document.querySelectorAll("[data-base]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.base===b))}
setBase(BASE);
document.querySelector(".legend").addEventListener("click",e=>{const b=e.target.closest("[data-base]");if(b)setBase(b.dataset.base)});
map.on("click",()=>{const lg=document.querySelector(".legend.open");if(lg){lg.classList.remove("open");lg.querySelector(".laytog").setAttribute("aria-expanded",false)}});

/* mis lugares: insignia ✓ (visitados) o ★ (quiero ir) en los puntos marcados; «solo los míos» oculta el resto */
function refreshMarks(){store.set("ldc-mh",LAY.mh?"1":"0");store.set("ldc-mq",LAY.mq?"1":"0");
  mapEl.classList.toggle("solo-mios",LAY.solo);
  for(const i in MK){const el=MK[i].getElement();if(!el)continue;const k=mkKey(P[i]),m=k?MARKS[k]:"";
    el.classList.toggle("mk-h",LAY.mh&&m==="hecha");el.classList.toggle("mk-q",LAY.mq&&m==="quiero");const on=(m==="hecha"&&LAY.mh)||(m==="quiero"&&LAY.mq);el.classList.toggle("mio",on);const tt=MK[i].getTooltip();if(tt)tt.setOpacity(LAY.solo&&!on?0:1)}}
map.on("layeradd",e=>{if(e.layer instanceof L.Marker){clearTimeout(RMT);RMT=setTimeout(refreshMarks,30)}});
setTimeout(()=>{for(const k of ["peaks","spots","tracks","rsal","mh","mq","solo"]){const b=document.querySelector(`[data-lay="${k}"]`);if(b)b.setAttribute("aria-pressed",LAY[k])}refreshMarks()},0);

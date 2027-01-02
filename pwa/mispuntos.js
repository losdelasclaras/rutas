/* ---------- mis puntos: guardar dónde estoy, marcar en el mapa, exportar e importar ---------- */
(function(){
const MPK="ldc-mispuntos", MTK="ldc-mistracks";
/* 2 ene 2027: iconos propios (pwa/wpicos.js), 24 en forma de cartel; las claves de siempre valen igual */
const ICOS=window.WPI?WPI.L.map(x=>[x[0],x[1],x[2]]):[["otro","📍","Punto"]];
const ICO=k=>(ICOS.find(x=>x[0]===k)||ICOS[0]);
const EMO=k=>window.WPI?WPI.svg(k):ICO(k)[1];
let MP=store.get(MPK,[]), MT=store.get(MTK,[]);
if(LAY.mp===undefined)LAY.mp=true; if(LAY.mt===undefined)LAY.mt=true;
const c5=x=>Math.round(x*1e5)/1e5;
/* 9 nov 2026: tracks más ligeros, para que quepan muchos en el móvil (el almacén de los tracks es de unos 5 MB): posición a ~1 m
   (5 decimales), altura en metros enteros y fuera los puntos a menos de 3 m del anterior (parado o GPS cada segundo).
   No cambia el recorrido, el perfil ni el desnivel guardado (km y desnivel no se recalculan). Una sola vez por track (lz). */
/* 8 dic 2026 (Cienfuegos): la HORA de cada punto. Antes solo se guardaban inicio, fin y tiempo en movimiento, y el GPX exportado
   salía sin horas («1 ene 1970» y velocidades a 0 en otras apps). Ahora va en una lista aparte, a la par que los puntos:
   t.ti0 = segundos (época) del primer punto, t.ti[i] = segundos desde ahí. (No dentro del punto: el mapa no admite puntos de 4 datos.)
   Si algo cambia los puntos y las listas dejan de cuadrar, simplemente no se usan. */
const conHoras=t=>!!(t&&t.ti&&t.ti0&&t.pts&&t.ti.length===t.pts.length);
function ponHoras(o,ms){if(!ms||!ms.length||!o.pts||ms.length!==o.pts.length||!ms.every(v=>v>1e12)){delete o.ti;delete o.ti0;return}
  const b=Math.round(ms[0]/1000);o.ti0=b;o.ti=ms.map(v=>Math.round(v/1000)-b)}
const hora=(t,i)=>conHoras(t)?`<time>${new Date((t.ti0+t.ti[i])*1000).toISOString().replace(/\.000Z$/,"Z")}</time>`:"";
function ligero(t){if(!t||t.lz||!t.pts||t.pts.length<3)return false;const P=t.pts,q=[],TI=conHoras(t)?t.ti:null,qi=[];let u=null;
  const d=(a,b)=>Math.hypot((a[0]-b[0])*111195,(a[1]-b[1])*111195*Math.cos(a[0]*Math.PI/180));
  for(let i=0;i<P.length;i++){const p=P[i];if(!p||!isFinite(p[0])||!isFinite(p[1]))continue;const n=p.slice();n[0]=c5(p[0]);n[1]=c5(p[1]);if(n.length>2&&n[2]!=null&&isFinite(n[2]))n[2]=Math.round(n[2]);
    if(u&&i<P.length-1&&d(u,n)<3)continue;q.push(n);if(TI)qi.push(TI[i]);u=n}
  if(q.length>=2){t.pts=q;if(TI)t.ti=qi;else delete t.ti}t.lz=1;return true}
const saveMP=()=>{store.set(MPK,MP);if(window.ldcSync)ldcSync("puntos")}, saveMT=()=>{for(const t of MT)ligero(t);let ok=true;try{localStorage.setItem(MTK,JSON.stringify(MT))}catch(e){ok=false;toast("No queda sitio en el móvil para más tracks")}if(window.ldcSync)ldcSync("tracks");return ok};   // 15 nov 2026: aunque no quepa en el móvil, se sube a la cuenta (antes no)
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fmtF=f=>{try{return new Date(f).toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"})}catch(e){return""}};
function alti(p){if(!navigator.onLine)return;fetch(`https://api.open-meteo.com/v1/elevation?latitude=${p.lat}&longitude=${p.lon}`).then(r=>r.json()).then(j=>{const a=j&&j.elevation&&j.elevation[0];if(a==null||!isFinite(a))return;const q=MP.find(x=>x.id===p.id);if(!q)return;q.a=Math.round(a);saveMP();drawMP();renderBox();if(MPSEL===q.id&&!sheet.hidden&&!sheet._mp)openMP(q.id)}).catch(()=>{})}

document.head.insertAdjacentHTML("beforeend",`<style>
.mpk{width:0;height:0}
/* 8 dic 2026: lo de Mis cosas es una CHINCHETA morada (gota con la punta en el sitio), para no confundirlo con los puntos de los blogs */
.mpk span{position:absolute;left:0;top:0;transform:translate(-50%,-118%) rotate(-45deg);width:calc(var(--ms,24px)*1.2);height:calc(var(--ms,24px)*1.2);min-width:24px;min-height:24px;border-radius:50% 50% 50% 0;background:#7b2cbf;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:calc(var(--ms,24px)*.62);line-height:1;box-shadow:0 1px 3px rgba(0,0,0,.35);cursor:pointer}
.mpk span>i{transform:rotate(45deg);font-style:normal;display:flex;align-items:center;justify-content:center;width:78%;height:78%;border-radius:50%;background:#fff}
/* punto de un blog que también tienes en Mis cosas: marquita morada */
.mpya::after{content:"";position:absolute;left:4px;top:-14px;width:11px;height:11px;border-radius:50%;background:#7b2cbf;border:2px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,.4);pointer-events:none}
.mpk.sel span{outline:3px solid #222;outline-offset:1px}
.wpi{width:1.3em;height:1.35em;vertical-align:-.3em;display:inline-block}
.mpk span.wpc{transform:translate(-50%,-100%);width:32px;height:33px;min-width:0;min-height:0;border:0;border-radius:0;background:none;box-shadow:none;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))}.mpk span.wpc .wpi{width:32px;height:33px;display:block}.mpk.sel span.wpc{outline:0;filter:drop-shadow(0 0 0 #222) drop-shadow(0 0 3px #000)}
.mpicos button span .wpi{width:34px;height:35px}
.wpk span{border-color:#e8711a!important;box-shadow:0 0 0 2px #fff,0 1px 4px rgba(0,0,0,.35)}
.mpcross{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;pointer-events:none;z-index:650}
.mpcross:before,.mpcross:after{content:"";position:absolute;background:#7b2cbf;box-shadow:0 0 0 1.5px #fff}
.mpcross:before{left:21px;top:0;width:3px;height:44px}.mpcross:after{top:21px;left:0;height:3px;width:44px}
.mpbar{position:absolute;left:50%;transform:translateX(-50%);top:60px;width:max-content;z-index:700;background:var(--card);border:1px solid var(--edge);border-radius:14px;box-shadow:0 4px 16px rgba(0,0,0,.25);padding:10px 12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:calc(100% - 24px);font-size:14px}
.mpb{border:1px solid var(--edge);background:var(--card);color:var(--ink);border-radius:10px;padding:9px 12px;font-weight:600;font-size:14.5px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none}
.mprow .rbs{margin-left:auto;display:flex;gap:6px;flex:none}
.rb{width:36px;height:36px;border:1px solid var(--edge);background:var(--card);color:var(--ink);border-radius:10px;display:grid;place-items:center;cursor:pointer;padding:0;font-size:18px;font-weight:700}
.rb.dan{color:#b3261e;border-color:#e3b4b0}.rb.sure{width:auto;padding:0 8px;font-size:13px;background:#b3261e;color:#fff;border-color:#b3261e}
.trs{width:1.05em;height:1.05em;vertical-align:-.17em;flex:none}
.mpb.pri{background:#7b2cbf;border-color:#7b2cbf;color:#fff}.mpb.dan{color:#b3261e;border-color:#e3b4b0}
.mpform label{display:block;font-weight:700;font-size:13.5px;margin:12px 0 5px}
.mpform input[type=text],.mpform textarea{width:100%;box-sizing:border-box;border:1px solid var(--edge);border-radius:10px;padding:10px;font:inherit;font-size:16px;background:var(--card);color:var(--ink)}
.mpicos{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px}
.mpicos button{border:1px solid var(--edge);background:var(--card);border-radius:10px;padding:7px 4px;font-size:12px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--ink)}
.mpicos button span{font-size:22px}.mpicos button[aria-pressed=true]{border:2px solid #7b2cbf;background:#f3eafc}
.mpacts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.mpbox{border:1px solid var(--edge);border-radius:14px;padding:12px 14px;margin:0 0 14px;background:var(--card)}
.mpbox h2{font-size:17px;margin:0 0 6px;display:flex;align-items:center;gap:8px}
.mprow{display:flex;align-items:center;gap:10px;padding:9px 2px;border-top:1px solid var(--edge);cursor:pointer}
.mpfold{display:flex;align-items:center;gap:10px;padding:10px 2px;border-top:1px solid var(--edge);cursor:pointer}
.mpfold .e{font-size:24px;width:30px;text-align:center}.mpfold b{display:block;font-size:16.5px}.mpfold small{color:#666}
.mpfold .chev{margin-left:auto;font-size:26px;color:var(--muted);transition:transform .15s;padding:0 6px}.mpfold.open .chev{transform:rotate(90deg)}
.mpfacts{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 10px 40px}
.mprow.inf{padding-left:40px}
.mpsep{margin:14px 2px 2px;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:700}
.mpday{border:1px solid var(--edge);border-radius:12px;padding:8px 10px;margin:8px 0}
.mpday label{display:flex;align-items:center;gap:8px;padding:5px 0;font-size:15.5px}.mpday label.mpck{padding-left:22px}
.mpday input[type=checkbox]{width:20px;height:20px;flex:none}
.mprow .e{font-size:22px;width:30px;text-align:center}.mprow b{display:block}.mprow small{color:#666}
.mprow .del{margin-left:auto}
.laypanel .lay[hidden]{display:none}
#map:not(.lbl-mp) .leaflet-tooltip.mpl{display:none}
#map .leaflet-tooltip.lbl.mpl{color:#5a189a;font-weight:800}
.bkn{font-size:13.5px;margin:6px 0 0;color:#8a4b00}.bkn.ok{color:var(--muted)}
.lay .lico.mp{background:#fff;border:2px solid #7b2cbf;font-size:11px}
</style>`);

/* capa del mapa (los nombres salen a partir del zoom 12) */
const lblMP=()=>document.getElementById("map").classList.toggle("lbl-mp",map.getZoom()>=12);map.on("zoomend",lblMP);setTimeout(lblMP,0);
const MPL=L.layerGroup(), MTL=L.layerGroup();
let MPSEL=null;
/* 8 dic 2026 (Cienfuegos): un punto de Mis cosas que es la misma cumbre o lugar que uno de un blog (mismo nombre o muy parecido,
   a menos de 300 m; con el nombre igual, hasta 1 km) ya no sale dos veces: se ve el del blog con una marquita morada y,
   al tocarlo, abajo de la ficha sale tu punto. Si el del blog no se ve (capa apagada, lejos…), sale tu chincheta como siempre. */
const MPM={};
const nkM=v=>String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\(.*?\)/g," ").replace(/[^a-z0-9ñ ]+/g," ").replace(/\s+/g," ").trim();
const palM=v=>new Set(nkM(v).split(" ").map(w=>w.replace(/u$/,"o")).filter(w=>w.length>=4&&!/^(pico|pena|picu|monte|alto|cueto|torre|desde|ruta|senda|circular)$/.test(w)));
const DISTM=/\b(pequen[ao]|grande|norte|sur|este|oeste|oriental|occidental|mayor|menor|chic[ao]|alt[ao]|baj[ao]|primera|segunda|central|vieja|nueva)\b/g;
function pareceM(a,b,d){const x=nkM(a),y=nkM(b);if(!x||!y)return false;if((x.match(DISTM)||[]).sort().join()!==(y.match(DISTM)||[]).sort().join())return false;
  if(x===y)return d<1000;if(d>=300)return false;if(x.includes(y)||y.includes(x))return true;const pa=palM(a);return[...palM(b)].some(w=>pa.has(w))}
let GMT=null,GMB=false;const GMY=new Set();
function gemelos(){clearTimeout(GMT);GMT=setTimeout(gemelos0,250)}
function gemelos0(){if(typeof map==="undefined")return;GMB=true;try{
  for(const m of GMY){const e=m.getElement&&m.getElement();if(e)e.classList.remove("mpya");m.__mpt=null}GMY.clear();
  const on=map.hasLayer(MPL),bb=map.getBounds().pad(.2),bl=[];
  if(on)map.eachLayer(l=>{if(l.__blog&&l.getLatLng&&bb.contains(l.getLatLng()))bl.push(l)});
  for(const p of MP){const m=MPM[p.id];if(!m)continue;let tw=null;
    if(on&&bl.length&&bb.contains([p.lat,p.lon])){const ll=L.latLng(p.lat,p.lon);for(const b of bl){const d=ll.distanceTo(b.getLatLng());if(d<1000&&pareceM(p.n,b.__blog,d)){tw=b;break}}}
    if(tw){(tw.__mpt ||= []).push(p.id);GMY.add(tw);const e=tw.getElement();if(e)e.classList.add("mpya");
      if(!tw.__mpck){tw.__mpck=1;tw.on("click",()=>setTimeout(()=>enFicha(tw),60))}
      if(MPL.hasLayer(m)&&MPSEL!==p.id)MPL.removeLayer(m)}
    else if(!MPL.hasLayer(m))MPL.addLayer(m)}
  }catch(e){}finally{GMB=false}}
function enFicha(tw){const ids=tw.__mpt||[],sh=document.getElementById("sheet");if(!ids.length||!sh||sh.hidden||sh.querySelector(".mpenf"))return;
  const ps=ids.map(id=>MP.find(p=>p.id===id)).filter(Boolean);if(!ps.length)return;
  sh.insertAdjacentHTML("beforeend",`<div class="sec mpenf"><h3>📌 También en Mis cosas</h3><div class="mpacts">${ps.map(p=>`<button class="mpb" data-mpabre="${esc(p.id)}">${EMO(p.ic)} ${esc(p.n)}${p.nota?" · "+esc(String(p.nota).slice(0,40)):""}</button>`).join("")}</div></div>`)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mpabre]");if(b){e.preventDefault();openMP(b.dataset.mpabre)}});
if(typeof map!=="undefined"){map.on("moveend zoomend overlayadd overlayremove",gemelos);map.on("layeradd layerremove",e=>{if(!GMB&&e.layer&&!e.layer.__mp&&(e.layer.__blog||e.layer instanceof L.LayerGroup))gemelos()})}
function drawMP(){MPL.clearLayers();for(const k in MPM)delete MPM[k];
  for(const p of MP){const m=L.marker([p.lat,p.lon],{icon:L.divIcon({className:"mpk",html:`<span class="wpc">${EMO(p.ic)}</span>`,iconSize:[0,0]}),title:p.n,zIndexOffset:900,riseOnHover:true});m.__mp=p.id;MPM[p.id]=m;
    m.on("click",e=>{L.DomEvent.stopPropagation(e);openMP(p.id)});
    m.bindTooltip(esc(p.n)+(p.a?` <span class="la">${p.a.toLocaleString("es-ES")} m</span>`:""),{permanent:true,direction:"right",offset:[14,-20],className:"lbl mpl",interactive:false});
    m.on("add",()=>{const el=m.getElement();if(el)el.classList.toggle("sel",MPSEL===p.id)});
    MPL.addLayer(m)}
  syncMP();gemelos()}
// los tracks del blog guardados no copian los puntos: se cogen de la ruta
const ptsOf=t=>t.pts&&t.pts.length?t.pts:(t.src==="blog"?(((R.find(r=>r.u===t.u)||{}).gx)||{}).ln||null:null);
let MTLOAD=false,MTTRY=false;
// km (y altura del track) donde queda un punto de la grabación: el punto del track más cercano, con la misma escala que el perfil
function kmW(t,w){const p=ptsOf(t);if(!p||p.length<2)return null;let c=0,best=1e18,bi=0,bc=0;
  for(let i=0;i<p.length;i++){if(i)c+=dist(p[i-1],p[i]);const d=dist(p[i],[w.lat,w.lon]);if(d<best){best=d;bi=i;bc=c}}
  const f=t.km&&c?t.km*1000/c:1;return{km:bc*f/1000,a:w.a!=null?w.a:p[bi][2],lejos:best>300}}
function drawMT(){MTL.clearLayers();let falta=false;
  for(const t of MT){const p=ptsOf(t);if(!p){falta=true;continue}const ll=p.map(x=>[x[0],x[1]]);
    MTL.addLayer(L.polyline(ll,{color:"#fff",weight:6,opacity:.8,interactive:false}));
    MTL.addLayer(L.polyline(ll,{color:"#e8711a",weight:3.5,opacity:.95}).bindTooltip(esc(t.n),{sticky:true}).on("click",e=>{L.DomEvent.stopPropagation(e);if(window.ADDWCLICK&&ADDWCLICK(e))return;if(window.MISTRACKS)MISTRACKS.open(t.id)}));
    // 10 nov 2026: los puntos de la grabación ya no van en la capa (con muchos tracks llenaban el mapa): solo salen al abrir ese track (foco)
    }
  if(falta&&!MTLOAD&&!MTTRY&&window.loadTracks){MTLOAD=true;MTTRY=true;loadTracks().then(ok=>{MTLOAD=false;if(ok)drawMT();else MTTRY=false})}   // solo un intento: si aun así falta alguno, no se repite en bucle
  syncMP()}
// 10 nov 2026: al abrir un track desde Mis cosas se ve SOLO ese track (con sus puntos), sin encender la capa «Mis tracks»;
// se quita al cerrar su ficha
const FOCO=L.layerGroup();let FOCOID=null;
document.head.insertAdjacentHTML("beforeend",`<style>.wpk.wpfo span{width:46px;height:46px;border-radius:10px;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.45);overflow:hidden;display:grid;place-items:center;background:#1a4bb0;font-size:22px;transform:translate(-50%,-50%)}.wpk.wpfo img{width:100%;height:100%;object-fit:cover;display:block}</style>`);
function foco(t){FOCO.clearLayers();FOCOID=null;if(!t){FOCO.remove();return}const p=ptsOf(t);if(!p||p.length<2){FOCO.remove();return}
  const ll=p.map(x=>[x[0],x[1]]);FOCOID=t.id;
  FOCO.addLayer(L.polyline(ll,{color:"#fff",weight:8,opacity:.9,interactive:false}));
  FOCO.addLayer(L.polyline(ll,{color:"#e8711a",weight:5,opacity:1}).bindTooltip(esc(t.n),{sticky:true}).on("click",e=>{L.DomEvent.stopPropagation(e);if(window.ADDWCLICK&&ADDWCLICK(e))return;if(window.MISTRACKS)MISTRACKS.open(t.id)}));
  for(const w of t.w||[]){const m=L.marker([w.lat,w.lon],{icon:L.divIcon({className:"mpk wpk"+(w.fo?" wpfo":""),html:w.fo?`<span data-mfoto="${esc(String(w.id))}">📷</span>`:`<span class="wpc">${EMO(w.ic)}</span>`,iconSize:[0,0]}),title:w.n,zIndexOffset:950,riseOnHover:true});
    if(w.fo)m.on("add",()=>{const el=m.getElement&&m.getElement(),s=el&&el.querySelector("[data-mfoto]");if(s)fotoGet(w.id).then(j=>{if(j&&s.isConnected)s.innerHTML=`<img src="${j}" alt="">`})});   // 7 dic 2026: miniatura de la foto
    m.on("click",e=>{L.DomEvent.stopPropagation(e);if(window.MISTRACKS)MISTRACKS.punto(t.id,w.id)});
    m.bindTooltip(esc(w.n),{permanent:true,direction:"right",offset:[12,0],className:"lbl mpl",interactive:false});FOCO.addLayer(m)}
  if(!map.hasLayer(FOCO))FOCO.addTo(map)}
// fuera el foco cuando se cierra la ficha (o se abre otra cosa que no sea ese track ni uno de sus puntos)
{const sh=document.getElementById("sheet");if(sh)new MutationObserver(()=>{if(FOCOID==null)return;
  if(sh.hidden||(String(sh._mt)!==String(FOCOID)&&!sh.querySelector("[data-mtfol],[data-mtdat],.tdat,.tmas,[data-mtpt],[data-wpid]")))foco(null)}).observe(sh,{attributes:true,attributeFilter:["hidden"],childList:true})}
function syncMP(){const a=LAY.mp&&MP.length&&!window.FOLONLY,b=LAY.mt&&MT.length&&!window.FOLONLY;
  if(a&&!map.hasLayer(MPL))MPL.addTo(map);else if(!a&&map.hasLayer(MPL))MPL.remove();
  if(b&&!map.hasLayer(MTL))MTL.addTo(map);else if(!b&&map.hasLayer(MTL))MTL.remove();
  const bm=document.querySelector('[data-lay="mt"]');if(bm)bm.hidden=!MT.length}

/* ficha y formulario en el panel */
function show(html){sheet.classList.remove("full");sheet.innerHTML=`<div class="grab"></div>`+html;sheet.hidden=false;sheet.scrollTop=0}
/* fotos de mis puntos: en el móvil (caché «ldc-fotos») y en la cuenta (usuarios/{uid}/fotos/{id}) */
const FC="ldc-fotos",fkey=id=>"/foto/"+id,FMEM={};
async function fotoGet(id){if(FMEM[id])return FMEM[id];try{const c=await caches.open(FC),r=await c.match(fkey(id));if(r)return await r.text()}catch(e){}
  const u=window.LDCFB&&LDCFB.user();if(!u||!navigator.onLine)return null;
  try{const a=await LDCFB.load(),d=await a.fs.getDoc(a.fs.doc(a.db,"usuarios",u.uid,"fotos",String(id)));if(!d.exists())return null;const j=d.data().j;try{(await caches.open(FC)).put(fkey(id),new Response(j))}catch(e){}return j}catch(e){return null}}
async function fotoPut(id,j){FMEM[id]=j;try{(await caches.open(FC)).put(fkey(id),new Response(j))}catch(e){}
  const u=window.LDCFB&&LDCFB.user();if(!u)return;try{const a=await LDCFB.load();await a.fs.setDoc(a.fs.doc(a.db,"usuarios",u.uid,"fotos",String(id)),{j,t:Date.now()})}catch(e){console.warn("foto",e)}}
async function fotoDel(id){delete FMEM[id];try{(await caches.open(FC)).delete(fkey(id))}catch(e){}const u=window.LDCFB&&LDCFB.user();if(!u)return;try{const a=await LDCFB.load();await a.fs.deleteDoc(a.fs.doc(a.db,"usuarios",u.uid,"fotos",String(id)))}catch(e){}}
function reduce(file,max,q){return new Promise((ok,no)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);ok(c.toDataURL("image/jpeg",q))};img.onerror=()=>{URL.revokeObjectURL(url);no(new Error("imagen"))};img.src=url})}
async function pintaFoto(el,id){const j=await fotoGet(id);if(j&&el.isConnected){el.innerHTML=`<img src="${j}" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;display:block;margin:4px 0 10px;cursor:zoom-in" data-fotobig>`}else if(el.isConnected)el.remove()}
/* 25 dic 2026 (Cienfuegos): visor de fotos de los puntos. Antes era la foto sola: no salía la nota escrita al hacerla y, al
   ampliarla con los dedos, se ampliaba toda la pantalla y no había forma de volver. Ahora: la foto entera, con el nombre y la nota
   debajo; se amplía pellizcando o tocando dos veces (otra vez dos toques = vuelve a caber), se mueve con un dedo, ✕ o «Atrás» la cierran. */
const FOTOV=(()=>{let v=null;
  function cierra(){if(v){v.remove();v=null;return true}return false}
  function abre(src,tit,nota){cierra();v=document.createElement("div");v.className="fotov";
    v.innerHTML=`<div class="fvz"><img src="${src}" alt="" draggable="false"></div><button class="fvx" aria-label="Cerrar">✕</button>
      ${tit||nota?`<div class="fvc">${tit?`<b>${esc(tit)}</b>`:""}${nota?`<p>${esc(nota)}</p>`:""}</div>`:""}<div class="fvh">Pellizca o toca dos veces para ampliar</div>`;
    document.body.appendChild(v);const z=v.querySelector(".fvz"),im=z.querySelector("img");
    let k=1,x=0,y=0;const P=new Map();let g=null,ult=0;
    const pon=(an)=>{k=Math.min(5,Math.max(1,k));if(k===1){x=0;y=0}else{const W=z.clientWidth,H=z.clientHeight,w=im.offsetWidth*k,h=im.offsetHeight*k,mx=Math.max(0,(w-W)/2),my=Math.max(0,(h-H)/2);x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y))}
      im.style.transition=an?"transform .2s":"none";im.style.transform=`translate(${x}px,${y}px) scale(${k})`;v.classList.toggle("zoom",k>1)};
    const alPunto=(nk,cx,cy)=>{const r=z.getBoundingClientRect(),ox=cx-r.left-r.width/2,oy=cy-r.top-r.height/2;x=ox-(ox-x)*nk/k;y=oy-(oy-y)*nk/k;k=nk};
    z.addEventListener("pointerdown",e=>{z.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(P.size===2){const[a,b]=[...P.values()];g={d:Math.hypot(a.x-b.x,a.y-b.y),k,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,x,y}}
      else if(P.size===1){g={px:e.clientX,py:e.clientY,x,y,mov:0}}});
    z.addEventListener("pointermove",e=>{if(!P.has(e.pointerId)||!g)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(P.size===2&&g.d){const[a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);x=g.x;y=g.y;k=g.k;alPunto(g.k*d/g.d,g.cx,g.cy);pon()}
      else if(P.size===1&&g.px!=null){g.mov=Math.max(g.mov,Math.hypot(e.clientX-g.px,e.clientY-g.py));if(k>1){x=g.x+e.clientX-g.px;y=g.y+e.clientY-g.py;pon()}}});
    const suelta=e=>{const era=g;P.delete(e.pointerId);if(P.size===1){const[a]=[...P.values()];g={px:a.x,py:a.y,x,y,mov:99}}else if(!P.size){g=null;
      if(era&&era.px!=null&&era.mov<10&&e.type==="pointerup"){const t=Date.now();if(t-ult<350){ult=0;if(k>1){k=1}else alPunto(2.5,e.clientX,e.clientY);pon(1)}else ult=t}
      if(k<1.05){k=1;pon(1)}}};
    z.addEventListener("pointerup",suelta);z.addEventListener("pointercancel",suelta);
    v.querySelector(".fvx").onclick=cierra;
    setTimeout(()=>{const h=v&&v.querySelector(".fvh");if(h)h.style.opacity=0},3500)}
  document.head.insertAdjacentHTML("beforeend",`<style>.fotov{position:fixed;inset:0;z-index:5000;background:#000;display:flex;flex-direction:column}
  .fotov .fvz{flex:1;min-height:0;position:relative;overflow:hidden;touch-action:none;display:flex;align-items:center;justify-content:center}
  .fotov .fvz img{max-width:100%;max-height:100%;object-fit:contain;transform-origin:center;user-select:none;-webkit-user-select:none}
  .fotov .fvx{position:absolute;top:calc(10px + env(safe-area-inset-top));right:10px;z-index:2;width:56px;height:56px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:28px;cursor:pointer}
  .fotov .fvc{flex:none;max-height:35vh;overflow:auto;color:#fff;background:#111;padding:12px 16px calc(14px + env(safe-area-inset-bottom));font-size:18px;line-height:1.4}
  .fotov .fvc b{display:block;font-size:19px}.fotov .fvc p{margin:4px 0 0;white-space:pre-wrap}.fotov.zoom .fvc{display:none}
  .fotov .fvh{position:absolute;left:12px;right:76px;top:calc(22px + env(safe-area-inset-top));text-align:left;color:#fff;font-size:15px;pointer-events:none;transition:opacity .6s;text-shadow:0 1px 3px #000}</style>`);
  return{abre,cierra,abierto:()=>!!v}})();
window.FOTOV=FOTOV;
document.addEventListener("click",e=>{const im=e.target.closest("[data-fotobig]");if(!im)return;const sh=im.closest("#sheet,.sheet")||document;
  const h=sh.querySelector("h2"),d=sh.querySelector(".desc");FOTOV.abre(im.src,h?h.textContent.trim():"",d?d.textContent.trim():"")});
function openMP(id){const p=MP.find(x=>x.id===id);if(!p)return;MPSEL=id;sheet._mp=null;drawMP();if(p.a==null)alti(p);
  const ll=`${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}`;
  show(`${tipoHTML("punto","Tuyo")}<div class="sheet-head"><h2>${EMO(p.ic)} ${esc(p.n)}</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
  <div class="meta"><span class="tag">Mi punto · ${esc(ICO(p.ic)[2])}</span>${p.a!=null?`<span class="tag alt">${p.a.toLocaleString("es-ES")} m</span>`:""}${p.f?`<span class="tag">${fmtF(p.f)}</span>`:""}</div>
  ${p.fo?`<div data-fotov="${p.id}" style="min-height:40px"></div>`:""}
  ${p.nota?`<p class="desc" style="white-space:pre-wrap">${esc(p.nota)}</p>`:""}
  <p class="note">${ll}${p.acc?` · precisión ±${Math.round(p.acc)} m`:""}</p>
  <div class="mpacts"><a class="mpb pri" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}">🚗 Cómo llegar</a>
  <button class="mpb" data-mpshare="${p.id}">📤 Compartir</button><button class="mpb" data-mpedit="${p.id}">✏️ Editar</button><button class="mpb" data-mtcar="${p.id}">📁 ${p.c?esc(p.c):"Carpeta"}</button>
  <button class="mpb" data-mpnear="${p.id}">🔎 Rutas cerca</button><button class="mpb dan" data-mpdel="${p.id}"><svg class="trs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg> Borrar</button></div>
  <h3 style="font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:14px 0 4px">El tiempo</h3><div class="wx" data-lat="${p.lat}" data-lon="${p.lon}" data-alt="${p.a!=null?p.a:""}"></div>`);
  const fv=sheet.querySelector("[data-fotov]");if(fv)pintaFoto(fv,p.id)}
function form(p,isNew){const ic=p.ic||"otro";
  show(`<div class="sheet-head"><h2>${isNew?"Nuevo punto":"Editar punto"}</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
  <div class="mpform"><p class="note">${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}${p.acc?` · precisión ±${Math.round(p.acc)} m`:""}</p>
  <label for="mpn">Nombre</label><input type="text" id="mpn" maxlength="80" value="${esc(p.n||"")}" placeholder="Por ejemplo: Fuente de la braña">
  <label>Icono</label><div class="mpicos">${ICOS.map(x=>`<button type="button" data-mpic="${x[0]}" aria-pressed="${x[0]===ic}"><span>${EMO(x[0])}</span>${x[2]}</button>`).join("")}</div>
  <label>Foto (opcional)</label><div class="mpfotof"><div data-fprev>${p.fo?`<div data-fotov2="${p.id}"></div>`:""}</div>
  <div class="mpacts" style="margin:4px 0 10px"><label class="mpb" style="cursor:pointer">📷 <span data-fl>${p.fo?"Cambiar foto":"Añadir foto"}</span><input type="file" accept="image/*" data-mpfoto style="display:none"></label><button type="button" class="mpb" data-mpfotourl>🔗 Foto desde un enlace</button>${p.fo?`<button type="button" class="mpb dan" data-mpfotox>Quitar foto</button>`:""}</div></div>
  <label for="mpt">Nota (opcional)</label><textarea id="mpt" rows="3" maxlength="1000" placeholder="Agua todo el año, sitio para aparcar 5 coches…">${esc(p.nota||"")}</textarea>
  <div class="mpacts"><button class="mpb pri" data-mpsave>💾 Guardar</button>${isNew?"":`<button class="mpb" data-mpmove="${p.id}">✥ Mover de sitio</button>`}<button class="mpb" data-close>Cancelar</button></div></div>`);
  sheet._mp={...p,ic,isNew};const f2=sheet.querySelector("[data-fotov2]");if(f2)pintaFoto(f2,p.id);setTimeout(()=>{const i=document.getElementById("mpn");if(i&&isNew)i.focus()},50)}
function newAt(lat,lon,acc){if(window.cuentaOk&&!cuentaOk(()=>newAt(lat,lon,acc),"puntos"))return;form({lat:c5(lat),lon:c5(lon),acc,n:"",ic:"otro"},true)}

sheet.addEventListener("change",async e=>{const i=e.target.closest("[data-mpfoto]");if(!i||!sheet._mp||!i.files||!i.files[0])return;
  try{toast("Preparando la foto…");const j=await reduce(i.files[0],1280,.72);sheet._mp.foto=j;sheet._mp.fotoX=false;sheet.querySelector("[data-fprev]").innerHTML=`<img src="${j}" alt="" style="width:100%;max-height:240px;object-fit:cover;border-radius:12px;display:block;margin:4px 0">`;sheet.querySelector("[data-fl]").textContent="Cambiar foto"}catch(er){toast("No he podido leer esa foto")}});
sheet.addEventListener("click",e=>{
  if(e.target.closest("[data-mpfotourl]")&&sheet._mp&&window.FOTOURL){const d=sheet._mp;FOTOURL.pide().then(u=>{if(!u||sheet._mp!==d)return;d.foto=u;d.fotoX=false;   /* 17 dic 2026: foto por enlace */
    const pv=sheet.querySelector("[data-fprev]");if(pv)pv.innerHTML=`<img src="${u.replace(/"/g,"%22")}" alt="" style="width:100%;max-height:240px;object-fit:cover;border-radius:12px;display:block;margin:4px 0">`;const fl=sheet.querySelector("[data-fl]");if(fl)fl.textContent="Cambiar foto";toast("Foto puesta ✓ (se guarda al pulsar Guardar)")});return}
  if(e.target.closest("[data-mpfotox]")&&sheet._mp){sheet._mp.foto=null;sheet._mp.fotoX=true;sheet.querySelector("[data-fprev]").innerHTML=`<p class="note">La foto se quitará al guardar.</p>`;return}
  const ic=e.target.closest("[data-mpic]");if(ic){sheet.querySelectorAll("[data-mpic]").forEach(b=>b.setAttribute("aria-pressed",b===ic));if(sheet._mp)sheet._mp.ic=ic.dataset.mpic;return}
  if(e.target.closest("[data-mpsave]")){const d=sheet._mp;if(!d)return;const n=(document.getElementById("mpn").value||"").trim()||ICO(d.ic)[2];const nota=(document.getElementById("mpt").value||"").trim();
    if(d.isNew){const p={id:nid(),n,ic:d.ic,nota,lat:d.lat,lon:d.lon,f:new Date().toISOString()};if(d.acc)p.acc=Math.round(d.acc);if(d.foto){p.fo=1;fotoPut(p.id,d.foto)}MP.push(p);saveMP();toast("Punto guardado");alti(p);if(!LAY.mp){LAY.mp=true;saveLay();const b=document.querySelector('[data-lay="mp"]');if(b)b.setAttribute("aria-pressed",true)}drawMP();renderBox();openMP(p.id)}
    else{const p=MP.find(x=>x.id===d.id);if(p){p.n=n;p.ic=d.ic;p.nota=nota;if(d.foto){p.fo=1;fotoPut(p.id,d.foto)}else if(d.fotoX){delete p.fo;fotoDel(p.id)}saveMP();drawMP();renderBox();openMP(p.id)}}
    return}
  const mv=e.target.closest("[data-mpmove]");if(mv){const p=MP.find(x=>x.id===mv.dataset.mpmove);if(p){map.setView([p.lat,p.lon],Math.max(map.getZoom(),16),{animate:false});cross(p.id)}return}
  const ed=e.target.closest("[data-mpedit]");if(ed){const p=MP.find(x=>x.id===ed.dataset.mpedit);if(p)form(p,false);return}
  const dl=e.target.closest("[data-mpdel]");if(dl){if(dl.dataset.sure!=="1"){dl.dataset.sure="1";dl.textContent="¿Seguro? Toca otra vez";return}
    {const q=MP.find(x=>x.id===dl.dataset.mpdel);if(q&&q.fo)fotoDel(q.id)}MP=MP.filter(x=>x.id!==dl.dataset.mpdel);saveMP();MPSEL=null;drawMP();renderBox();sheet.hidden=true;toast("Punto borrado");return}
  const sh=e.target.closest("[data-mpshare]");if(sh){const p=MP.find(x=>x.id===sh.dataset.mpshare);if(p)shareMP(p);return}
  const nr=e.target.closest("[data-mpnear]");if(nr){const p=MP.find(x=>x.id===nr.dataset.mpnear);if(p&&window.nearAt)nearAt(p.lat,p.lon,p.n);return}
  if(e.target.closest("[data-close]")){MPSEL=null;drawMP()}
});
function shareMP(p){const url=`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`,txt=`${p.n}${p.nota?" – "+p.nota:""}\n${url}`;
  if(navigator.share)navigator.share({title:p.n,text:txt}).catch(()=>{});
  else window.open("https://wa.me/?text="+encodeURIComponent(txt),"_blank")}

/* marcar: dónde estoy, punto de mira, pulsación larga */
function gps(){if(window.cuentaOk&&!cuentaOk(gps,"puntos"))return;if(!navigator.geolocation){toast("Este aparato no da la ubicación");return}toast("Buscando dónde estás…");
  navigator.geolocation.getCurrentPosition(pos=>{const{latitude:la,longitude:lo,accuracy:ac}=pos.coords;if(window.showMe)showMe(la,lo);map.flyTo([la,lo],Math.max(map.getZoom(),15));newAt(la,lo,ac)},
    ()=>toast("No he podido saber dónde estás. Revisa el permiso de ubicación."),{enableHighAccuracy:true,timeout:15000,maximumAge:10000})}
let crossOn=false;
function cross(moveId){if(!moveId&&window.cuentaOk&&!cuentaOk(()=>cross(),"puntos"))return;if(typeof showView==="function")showView("mapa");if(crossOn)return;crossOn=true;closeLegend();sheet.hidden=true;
  const v=document.getElementById("map"),c=document.createElement("div");c.className="mpcross";c.id="mpcross";v.appendChild(c);
  const b=document.createElement("div");b.className="mpbar";b.id="mpbar";b.innerHTML=`<span>${moveId?"Mueve el mapa hasta poner la cruz en el sitio correcto":"Mueve el mapa hasta poner la cruz encima del sitio"}</span><button class="mpb pri" data-mpok>${moveId?"Dejarlo aquí":"Guardar aquí"}</button><button class="mpb" data-mpcancel>Cancelar</button>`;v.appendChild(b);
  L.DomEvent.disableClickPropagation(b);
  b.addEventListener("click",e=>{if(e.target.closest("[data-mpok]")){const ce=map.getCenter();endCross();
    if(moveId){const p=MP.find(x=>x.id===moveId);if(p){p.lat=c5(ce.lat);p.lon=c5(ce.lng);delete p.acc;delete p.a;saveMP();drawMP();renderBox();openMP(p.id);toast("Punto movido")}}else newAt(ce.lat,ce.lng)}else if(e.target.closest("[data-mpcancel]"))endCross()})}
function endCross(){crossOn=false;["mpcross","mpbar"].forEach(i=>{const el=document.getElementById(i);if(el)el.remove()})}
function closeLegend(){const lg=document.querySelector(".legend.open");if(lg){lg.classList.remove("open");const t=lg.querySelector(".laytog");if(t)t.setAttribute("aria-expanded",false)}}
map.on("contextmenu",e=>{if(crossOn)return;closeLegend();newAt(e.latlng.lat,e.latlng.lng)});

/* capas: botones propios */
const lp=document.querySelector(".laypanel");
if(lp){const solo=lp.querySelector('[data-lay="solo"]');
  const add=`<button class="lay" data-lay="mp" aria-pressed="${LAY.mp}"><span class="lico mp">📍</span>Mis puntos</button><button class="lay" data-lay="mt" aria-pressed="${LAY.mt}" ${MT.length?"":"hidden"}><span class="lico" style="background:#e8711a"></span>Mis tracks</button>`;
  if(solo)solo.insertAdjacentHTML("beforebegin",add)}   /* «Añadir» quitado de Capas (3 nov): ya está en el botón 📍 Punto del mapa */
document.querySelector(".legend").addEventListener("click",e=>{const a=e.target.closest("[data-mpact]");if(a){closeLegend();if(a.dataset.mpact==="gps")gps();else cross();return}
  const b=e.target.closest('[data-lay="mp"],[data-lay="mt"]');if(b)syncMP()});

/* pestaña Lugares: lista, exportar e importar */
const box=document.createElement("div");box.className="mpbox";box.id="mpbox";
const anchor=document.getElementById("colh-lugares");anchor.parentNode.insertBefore(box,anchor);
const fin=document.createElement("input");fin.type="file";/* sin «accept»: en Android los .gpx suelen salir grises si se filtra por tipo */fin.hidden=true;document.body.appendChild(fin);
function renderBox(){const ps=MP.slice().sort((a,b)=>(b.f||"").localeCompare(a.f||""));
  box.innerHTML=`<h2>📍 Mis puntos <small style="font-weight:500;color:#666">(${MP.length})</small></h2>
  ${MP.length?"":`<p class="note">Los puntos se guardan al grabar un recorrido, con el botón 📍 de la grabadora, y van dentro de su track.</p>`}
  <div class="mpacts" style="margin:6px 0 8px">
  ${MP.length?`<button class="mpb" data-mpx="gpx">⬇️ GPX</button><button class="mpb" data-mpx="kml">⬇️ KML</button>`:""}<button class="mpb" data-mpx="imp">⬆️ Importar puntos (GPX/KML)</button>${MP.some(p=>!p.c)||MT.some(t=>!t.c)?`<button class="mpb" data-mpx="fold" style="border-color:#7b2cbf;color:#7b2cbf;font-weight:700">📁 Agrupar en carpeta</button>`:""}</div>
  ${MP.length>=1?`<input class="mpq" id="mpq" type="search" placeholder="Buscar en mis puntos…" autocomplete="off">`:""}<div id="mplist"></div>
`;pintaMP();const q=box.querySelector("#mpq");if(q){q.value=QP;q.addEventListener("input",()=>{QP=q.value.trim();pintaMP()})}if(window.MISTRACKS)MISTRACKS.render()}
let QP="";const nkP=v=>String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function rowP(p,inF){return `<div class="mprow${inF?" inf":""}" data-mpgo="${p.id}"><span class="e">${EMO(p.ic)}</span><span><b>${esc(p.n)}</b><small>${esc(ICO(p.ic)[2])}${p.a!=null?" · "+p.a.toLocaleString("es-ES")+" m":""}${p.f?" · "+fmtF(p.f):""}${p.c&&inF===2?" · 📁 "+esc(p.c):""}</small></span><span class="rbs"><button class="rb" data-mpred="${p.id}" aria-label="Editar"><svg class="trs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button><button class="rb dan" data-mprdel="${p.id}" aria-label="Borrar"><svg class="trs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button></span></div>`}
const OPENF=new Set();
const carpetas=()=>{const fs={};for(const p of MP)if(p.c)(fs[p.c]=fs[p.c]||[]).push(p);for(const t of MT)if(t.c)(fs[t.c]=fs[t.c]||[]).push(t);return fs};
const nombresCarpetas=()=>Object.keys(carpetas()).sort((a,b)=>a.localeCompare(b,"es"));
const rowT=t=>`<div class="mprow inf" data-mpgt="${esc(t.id)}"><span class="e">🧵</span><span><b>${esc(t.n)}</b><small>Track${t.km?" · "+String(t.km).replace(".",",")+" km":""}${t.up!=null?" · +"+t.up.toLocaleString("es-ES")+" m":""}</small></span></div>`;
function pintaMP(){const l=box.querySelector("#mplist");if(!l)return;const q=nkP(QP);
  if(q){const ps=MP.slice().sort((a,b)=>(b.f||"").localeCompare(a.f||"")).filter(p=>nkP(p.n+" "+(p.nota||"")+" "+ICO(p.ic)[2]+" "+(p.c||"")).includes(q));
    l.innerHTML=ps.length?ps.map(p=>rowP(p,2)).join(""):`<p class="note" style="margin:10px 2px">Ningún punto con esa búsqueda.</p>`;return}
  const fs=carpetas(),mx=a=>a.reduce((m,p)=>(p.f||"")>m?p.f:m,""),names=Object.keys(fs).sort((a,b)=>mx(fs[b]).localeCompare(mx(fs[a])));
  const sueltos=MP.filter(p=>!p.c).sort((a,b)=>(b.f||"").localeCompare(a.f||""));
  l.innerHTML=names.map(n=>{const all=fs[n],ps=all.filter(x=>x.lat!=null).sort((a,b)=>(a.f||"").localeCompare(b.f||"")),ts=all.filter(x=>x.lat==null),op=OPENF.has(n);
    const cnt=[ps.length?ps.length+" punto"+(ps.length===1?"":"s"):"",ts.length?ts.length+" track"+(ts.length===1?"":"s"):""].filter(Boolean).join(" · ");
    return`<div class="mpfold${op?" open":""}" data-mpf="${esc(n)}"><span class="e">📁</span><span><b>${esc(n)}</b><small>${cnt}${mx(all)?" · "+fmtF(mx(all)):""}</small></span><span class="chev">›</span></div>`+
    (op?`<div class="mpfacts" data-fn="${esc(n)}"><button class="mpb" data-mpfa="ver">🗺 Ver en el mapa</button><button class="mpb pri" data-mpfa="share">📤 Compartir</button><button class="mpb" data-mpfa="gpx">⬇️ GPX</button><button class="mpb" data-mpfa="ren">✏️ Nombre</button><button class="mpb" data-mpfa="undo">📂 Deshacer carpeta</button><button class="mpb" data-mpfa="prop" style="border-color:#d9480f;color:#d9480f;font-weight:700">${window.SEGUIDORES&&SEGUIDORES.esAdm&&SEGUIDORES.esAdm()?"📢 Publicar":"👥 Proponer al grupo"}</button></div>`+ts.map(rowT).join("")+ps.map(p=>rowP(p,1)).join(""):"")}).join("")+
    (names.length&&sueltos.length?`<p class="mpsep">Sin carpeta</p>`:"")+sueltos.map(p=>rowP(p,0)).join("")}
box.addEventListener("click",e=>{
  const re=e.target.closest("[data-mpred]");if(re){const p=MP.find(x=>x.id===re.dataset.mpred);if(p){showView("mapa");map.setView([p.lat,p.lon],Math.max(map.getZoom(),15),{animate:false});MPSEL=p.id;drawMP();form(p,false)}return}
  const rd=e.target.closest("[data-mprdel]");if(rd){if(rd.dataset.sure!=="1"){rd.dataset.sure="1";rd.classList.add("sure");rd.innerHTML="¿Seguro?";setTimeout(()=>{if(rd.isConnected){rd.dataset.sure="";rd.classList.remove("sure");rd.innerHTML='<svg class="trs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>'}},4000);return}
    {const q=MP.find(x=>x.id===rd.dataset.mprdel);if(q&&q.fo)fotoDel(q.id)}MP=MP.filter(x=>x.id!==rd.dataset.mprdel);saveMP();drawMP();renderBox();toast("Punto borrado");return}
  const gt=e.target.closest("[data-mpgt]");if(gt){if(window.MISTRACKS)MISTRACKS.open(gt.dataset.mpgt,true);return}
  const fa=e.target.closest("[data-mpfa]");if(fa){carpetaAccion(fa.closest("[data-fn]").dataset.fn,fa.dataset.mpfa);return}
  const fo=e.target.closest("[data-mpf]");if(fo){const n=fo.dataset.mpf;if(OPENF.has(n))OPENF.delete(n);else OPENF.add(n);pintaMP();return}
  const x=e.target.closest("[data-mpx]");
  if(x){const k=x.dataset.mpx;if(k==="gps"){showView("mapa");gps()}else if(k==="cross")cross();else if(k==="gpx")dl("mis-puntos.gpx",toGPX(),"application/gpx+xml");else if(k==="kml")dl("mis-puntos.kml",toKML(),"application/vnd.google-earth.kml+xml");else if(k==="fold")nuevaCarpeta();else if(k==="imp"){if(window.cuentaOk&&!cuentaOk(()=>toast("Ya has entrado. Pulsa otra vez «Importar» para elegir el archivo"),"puntos"))return;fin.value="";fin.click()}return}
  const g=e.target.closest("[data-mpgo]");if(g){const p=MP.find(x=>x.id===g.dataset.mpgo);if(!p)return;showView("mapa");if(!LAY.mp){LAY.mp=true;saveLay();syncMP()}map.flyTo([p.lat,p.lon],Math.max(map.getZoom(),15));openMP(p.id);return}
});
const xe=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
function toGPX(L0,TS,NM){const LL=L0||MP;return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Los de las Claras" xmlns="http://www.topografix.com/GPX/1/1">\n`+(NM||(L0&&L0[0]&&L0[0].c)?`<metadata><name>${xe(NM||L0[0].c)}</name></metadata>\n`:"")+
  LL.map(p=>`<wpt lat="${p.lat}" lon="${p.lon}"><name>${xe(p.n)}</name>${p.nota?`<desc>${xe(p.nota)}</desc>`:""}<type>${xe(ICO(p.ic)[2])}</type>${p.f?`<time>${p.f}</time>`:""}</wpt>`).join("\n")+(TS||[]).map(t=>{const q=ptsOf(t)||[];return q.length?`\n<trk><name>${xe(t.n)}</name><trkseg>${q.map((x,i)=>`<trkpt lat="${x[0]}" lon="${x[1]}">${x[2]!=null?`<ele>${x[2]}</ele>`:""}${hora(t,i)}</trkpt>`).join("")}</trkseg></trk>`:""}).join("")+`\n</gpx>\n`}
function toKML(){return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Mis puntos · Los de las Claras</name>\n`+
  MP.map(p=>`<Placemark><name>${xe(p.n)}</name><description>${xe((ICO(p.ic)[2])+(p.nota?" – "+p.nota:""))}</description><Point><coordinates>${p.lon},${p.lat},0</coordinates></Point></Placemark>`).join("\n")+`\n</Document></kml>\n`}
function dl(name,txt,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type}));a.download=name;document.body.appendChild(a);a.click();if(/\.(gpx|kml)$/i.test(name)&&!(window.GPX_CARPETA&&GPX_CARPETA()))toast("Descargado «"+name+"» en la carpeta Descargas del móvil");setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000)}
function dist(a,b){const R=6371000,t=Math.PI/180,dl=(b[0]-a[0])*t,dn=(b[1]-a[1])*t,x=Math.sin(dl/2)**2+Math.cos(a[0]*t)*Math.cos(b[0]*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
// 4 dic 2026: antes se dejaba un punto cada 15 m y, al ampliar, el track importado (de Wikiloc, por ejemplo) se veía a tramos rectos
// comparado con OruxMaps o el IGN. Ahora Douglas-Peucker a 1,5 m: solo se quitan los puntos que sobran en las rectas; las curvas quedan todas (máx. ~12.000 puntos)
function dpT(p,tol){const c=Math.cos(p[0][0]*Math.PI/180),X=q=>q[1]*111320*c,Y=q=>q[0]*110540,n=p.length,keep=new Uint8Array(n);keep[0]=keep[n-1]=1;const st=[[0,n-1]];
  while(st.length){const[a,b]=st.pop();if(b<=a+1)continue;const ax=X(p[a]),ay=Y(p[a]),bx=X(p[b]),by=Y(p[b]),dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy);let mx=-1,ix=-1;
    for(let i=a+1;i<b;i++){const x=X(p[i]),y=Y(p[i]);const d=l>0?Math.abs(dy*x-dx*y+bx*ay-by*ax)/l:Math.hypot(x-ax,y-ay);if(d>mx){mx=d;ix=i}}
    if(mx>tol){keep[ix]=1;st.push([a,ix],[ix,b])}}
  const out=[];for(let i=0;i<n;i++)if(keep[i])out.push(p[i]);return out}
function thin(pts,tms){if(tms)pts=pts.map((p,i)=>Object.assign(p.slice(),{_t:tms[i]}));if(pts.length<3){const r=pts.map(p=>p.slice());if(tms)thin.ti=pts.map(p=>p._t);return r}let tol=1.5,out=dpT(pts,tol);while(out.length>12000&&tol<30){tol*=1.6;out=dpT(pts,tol)}if(tms)thin.ti=out.map(p=>p._t);return out.map(p=>p[2]!=null&&isFinite(p[2])?[c5(p[0]),c5(p[1]),Math.round(p[2])]:[c5(p[0]),c5(p[1])])}
fin.addEventListener("change",()=>{const f=fin.files&&fin.files[0];if(!f)return;if(/\.kmz$/i.test(f.name)){toast("Los .kmz no los leo: expórtalo como .kml");return}
  const rd=new FileReader();rd.onload=()=>{try{imp(String(rd.result),f.name,true)}catch(e){toast("No he podido leer ese archivo")}};rd.readAsText(f)});
function imp(txt,fname,prev){const doc=new DOMParser().parseFromString(txt,"application/xml");if(doc.getElementsByTagName("parsererror").length)throw 0;
  const tx=(el,tag)=>{const n=el.getElementsByTagName(tag)[0];return n?n.textContent.trim():""};
  const base=fname.replace(/\.[^.]+$/,"");let np=0,nt=0;const have=new Set(MP.map(p=>p.lat.toFixed(4)+","+p.lon.toFixed(4)+"|"+p.n));
  const addP=(lat,lon,n,nota)=>{if(!isFinite(lat)||!isFinite(lon))return;const k=lat.toFixed(4)+","+lon.toFixed(4)+"|"+n;if(have.has(k))return;have.add(k);MP.push({id:nid(),n:n||"Punto importado",ic:"otro",nota:nota||"",lat:c5(lat),lon:c5(lon),f:new Date().toISOString()});np++};
  const addT=(pts,n,tms,ga)=>{if(pts.length<2)return;const okT=tms&&tms.length===pts.length&&tms.every(v=>v>1e12);thin.ti=null;const t=thin(pts,okT?tms:null);let km=0;for(let i=1;i<pts.length;i++){const d=dist(pts[i-1],pts[i]);if(d<2000)km+=d}const o={id:nid(),n:unico(n||base),km:Math.round(km/100)/10,pts:t,src:"gpx",f:new Date().toISOString()};if(okT&&thin.ti&&thin.ti.length===t.length)ponHoras(o,thin.ti);
    if(ga&&ga.length===pts.length){o.gr=1;const pa=pts.map((q,i)=>[q[0],q[1],ga[i]]);   // 15 nov 2026: altura del GPS congelada (mismo valor >1 km) o incompleta → no vale para el desnivel
      if(ga.every(v=>v!=null&&isFinite(v))&&!congel(pa,1000))o.ug=sg(pa)}desn(o);
    // si el GPX trae la hora de cada punto: inicio, fin y tiempo en movimiento (tramos de menos de 1 min y a más de 1 km/h)
    if(tms&&tms.length===pts.length){let a=null,b=null,mov=0;for(let i=0;i<tms.length;i++){if(!tms[i])continue;if(a==null)a=tms[i];b=tms[i];
        if(i&&tms[i-1]){const dt=(tms[i]-tms[i-1])/1000;if(dt>0&&dt<=60&&dist(pts[i-1],pts[i])/dt>0.28)mov+=dt}}
      if(a&&b>a){o.tm={a,b,m:Math.round(mov)};o.fh=new Date(a).toISOString()}}MT.push(o);nuevos.push(o);nt++};const nuevos=[];
  if(doc.getElementsByTagName("gpx").length){
    const gpsAlt=/Los de las Claras/.test((doc.documentElement.getAttribute("creator")||""));   // grabado con la app: altura del GPS, poco fiable
    // 8 nov 2026: en un GPX de la grabadora (un solo track) los puntos van dentro del track, no sueltos
    const WP=[...doc.getElementsByTagName("wpt")],dentro=(gpsAlt||prev)&&doc.getElementsByTagName("trk").length===1;   // y, si se enseña antes de guardar, los de cualquier GPX de un track
    if(!dentro)for(const w of WP)addP(+w.getAttribute("lat"),+w.getAttribute("lon"),tx(w,"name"),tx(w,"desc")||tx(w,"cmt"));
    for(const t of doc.getElementsByTagName("trk")){const tp=[...t.getElementsByTagName("trkpt")],pts=tp.map(p=>{const e=gpsAlt?"":tx(p,"ele");   /* 15 nov 2026: la altura del GPS de la grabadora nunca se usa para lo que se ve (antes sí, si se abría desde WhatsApp) */return e!==""?[+p.getAttribute("lat"),+p.getAttribute("lon"),+e]:[+p.getAttribute("lat"),+p.getAttribute("lon")]});
      const tms=tp.map(p=>{const v=Date.parse(tx(p,"time"));return isFinite(v)?v:0});addT(pts,tx(t,"name"),tms.some(Boolean)?tms:null,gpsAlt?tp.map(p=>{const e=tx(p,"ele");return e===""?null:+e}):null)}
    if(dentro&&nuevos.length===1&&WP.length){const o=nuevos[0];o.w=WP.map(w=>{const la=+w.getAttribute("lat"),lo=+w.getAttribute("lon"),e=tx(w,"ele"),t=Date.parse(tx(w,"time"));if(!isFinite(la)||!isFinite(lo))return null;
        const q={id:nid(),n:tx(w,"name")||"Punto",ic:"otro",nota:tx(w,"desc")||"",lat:c5(la),lon:c5(lo)};if(e!=="")q.a=Math.round(+e);if(isFinite(t))q.t=t;return q}).filter(Boolean)}
    else if(dentro)for(const w of WP)addP(+w.getAttribute("lat"),+w.getAttribute("lon"),tx(w,"name"),tx(w,"desc")||tx(w,"cmt"));
    for(const r of doc.getElementsByTagName("rte")){const pts=[...r.getElementsByTagName("rtept")].map(p=>[+p.getAttribute("lat"),+p.getAttribute("lon")]);addT(pts,tx(r,"name"))}}
  else{for(const pm of doc.getElementsByTagName("Placemark")){const n=tx(pm,"name"),d=tx(pm,"description").replace(/<[^>]+>/g," ").trim();
      for(const pt of pm.getElementsByTagName("Point")){const c=tx(pt,"coordinates").split(",");addP(+c[1],+c[0],n,d)}
      for(const ls of pm.getElementsByTagName("LineString")){const pts=tx(ls,"coordinates").split(/\s+/).filter(Boolean).map(s=>{const c=s.split(",");return c[2]!=null&&+c[2]!==0?[+c[1],+c[0],+c[2]]:[+c[1],+c[0]]});addT(pts,n)}}}
  if(!np&&!nt){toast("No he encontrado puntos ni tracks en ese archivo");return}
  if(np+nt>=2&&np>=1){const nm=(doc.getElementsByTagName("metadata")[0]&&tx(doc.getElementsByTagName("metadata")[0],"name"))||(doc.getElementsByTagName("Document")[0]&&tx(doc.getElementsByTagName("Document")[0],"name"))||base;for(const p of MP.slice(-np))if(!p.c)p.c=nm.slice(0,60);for(const t of nuevos)if(!t.c)t.c=nm.slice(0,60)}   // nov 2026: un archivo = una carpeta, con sus puntos y sus tracks
  // archivo que llega desde «Compartir»: un solo track se enseña primero, con «Guardar en mis tracks»
  if(prev&&nt===1&&!np&&window.COMPARTIR&&COMPARTIR.preview){const t=nuevos[0];MT.splice(MT.indexOf(t),1);COMPARTIR.preview(t);return}
  if(window.cuentaOk&&!cuentaOk(()=>imp(txt,fname),"tracks")){nuevos.forEach(t=>{const i=MT.indexOf(t);if(i>=0)MT.splice(i,1)});MP=store.get(MPK,[]);return}
  saveMP();if(nt&&!saveMT()){MT=store.get(MTK,[])}
  LAY.mp=true;LAY.mt=true;saveLay();["mp","mt"].forEach(k=>{const b=document.querySelector(`[data-lay="${k}"]`);if(b)b.setAttribute("aria-pressed",true)});
  drawMP();drawMT();renderBox();toast([np?`${np} punto${np===1?"":"s"}`:"",nt?`${nt} track${nt===1?"":"s"}`:""].filter(Boolean).join(" y ")+(np+nt===1?" cargado":" cargados")+" · están en Mis cosas › Guardado");
  for(const o of nuevos)if(o.pts.some(p=>p[2]==null))demAlt(o.id);
  if(nt===1&&!np&&window.MISTRACKS)MISTRACKS.open(nuevos[0].id,true)}
// desnivel de un track (con margen de 4 m para que el ruido no sume)
/* desnivel: el perfil se suaviza en tramos de 50 m (las alturas del GPS y las del mapa del terreno van a saltos) y se suman las subidas y bajadas de más de 4 m.
   Con un track real (Pico Cicueta, 12,4 km) da lo mismo que Wikiloc: +852/−882 frente a 856. */
/* 8 nov 2026: en lo GRABADO con la app (altura del GPS o, ya en la app, la del relieve de 90 m) los tramos de 50 m dejan pasar muchos saltos:
   track real del 8 nov (8,8 km) → 826 m con 50 m/4 m; Wikiloc 650. Con tramos de 150 m y repechos de 8 m o más → 653. Lo grabado usa sg() = tramos de 150 m y 8 m. */
function sg(p){return suben(p,150,8)}
function suben(p,W,TH){W=W||50;TH=TH||4;const n=p.length,c=[0];for(let i=1;i<n;i++)c.push(c[i-1]+dist(p[i-1],p[i]));const E=[];let j0=0,j1=0,s=0;
  for(let i=0;i<n;i++){while(j1<n-1&&c[j1+1]-c[i]<=W){j1++;}while(c[i]-c[j0]>W)j0++;let t=0;for(let k=j0;k<=j1;k++)t+=p[k][2];E.push(t/(j1-j0+1))}
  let U=0,D=0,ref=E[0];for(const x of E){const d=x-ref;if(d>=TH){U+=d;ref=x}else if(d<=-TH){D-=d;ref=x}}return[Math.round(U),Math.round(D)]}
function esGrab(o){return !!(o&&(o.src==="grab"||o.gr||o.ug))}
function desn(o){const p=o.pts;if(!p.length||p.some(x=>x[2]==null)){if(o.ug){o.up=o.ug[0];o.dn=o.ug[1]}else{delete o.up;delete o.dn}return}let mx=-1e9,mn=1e9;
  for(const x of p){if(x[2]>mx)mx=x[2];if(x[2]<mn)mn=x[2]}
  // si es grabado con la app, el desnivel sale de la altura del GPS (ug), que sigue mejor los repechos; las alturas que se ven, del mapa del terreno
  // lo grabado: con el filtro GR sobre las alturas que tenga el track (las del relieve en cuanto llegan); lo demás, como siempre
  /* 6 dic 2026: quitado el doble recorte. Las alturas de lo grabado son las del mapa del terreno (demAlt, «ac»), que ya vienen suaves:
     llevan el cálculo normal (50 m / 4 m). El filtro fuerte (150 m / 8 m) solo para la altura del GPS en bruto: grabado en la web
     mientras no llegan las del terreno, y el desnivel «ug». Caso real: Cerro Alto (Tarna), 15,42 km: 576 m con el doble recorte; Wikiloc 672. */
  /* 6 dic 2026 (tarde), CORREGIDO: el cálculo normal (50/4) sobre el relieve de 90 m INFLA lo grabado (Tarna: 1.022 m; Wikiloc 672),
     porque el relieve da saltos al ir el camino a media ladera. Medido con dos grabaciones reales y su dato de Wikiloc:
       150/8 → 8 nov 653 (W 650) · Tarna 595 (W 672)      120/6 → 8 nov 685 · Tarna 640      100/6 → 693 · 661
     Se queda 120 m / 6 m para lo grabado con alturas del terreno (±5 % en las dos); 150/8 para la altura del GPS en bruto. */
  // 6 dic (18:45): alturas de las teselas (ac:2) → 60 m / 4 m · las antiguas de Open-Meteo (ac:1), mientras se rehacen → 120/6 · GPS en bruto → 150/8
  const gr=esGrab(o),[U,D]=gr?(o.ac===2?suben(p,60,4):o.ac?suben(p,120,6):sg(p)):suben(p);o.up=U;o.dn=D;o.mx=mx;o.mn=mn;o.dv=gr?6:2}
// tracks grabados guardados antes del 8 nov: se recalculan una vez (también los que lleguen de la cuenta)
function fixDv(l){let k=0;for(const o of l||[])if(esGrab(o)&&o.dv!==6&&o.pts&&o.pts.length>1){
    if(!o.pts.every(x=>x[2]!=null))continue;desn(o);k++}return k}   // sin alturas: se arregla cuando llegan las del relieve (demAlt)
// 15 nov 2026: altura congelada (el mismo valor durante más de 1 km): no es real (GPS que deja de actualizarla, o relleno a medias).
// Se quitan esas alturas y se piden al mapa del terreno (una sola vez por track: «ac»).
function congel(p,M){M=M||1000;let run=0;for(let i=1;i<p.length;i++){if(p[i][2]!=null&&p[i][2]===p[i-1][2]){run+=dist(p[i-1],p[i]);if(run>M)return true}else run=0}return false}
const CONG=[];
function fixCong(l){let k=0;for(const o of l||[])if(o&&!o.ac&&o.pts&&o.pts.length>2&&o.pts.every(x=>x[2]!=null)&&congel(o.pts,1500)){
    o.pts=o.pts.map(x=>[x[0],x[1]]);delete o.ug;delete o.up;delete o.dn;delete o.mx;delete o.mn;delete o.dv;if(o.src==="grab"||o.gr||o.tm)o.gr=1;CONG.push(o.id);k++}
  if(k)setTimeout(()=>{for(const id of CONG.splice(0))demAlt(id)},4000);return k}
if(fixDv(MT)+fixCong(MT))try{localStorage.setItem(MTK,JSON.stringify(MT))}catch(e){}
if(MT.some(t=>t&&!t.lz&&t.pts&&t.pts.length>2))setTimeout(()=>{if(MT.some(t=>ligero(t)))saveMT()},3000);
// si el GPX no trae alturas, se sacan del modelo de relieve (hace falta conexión)
const DEMR={};
/* 6 dic 2026 (18:45): ALTURAS DEL TERRENO DE MAPAS EN TESELAS (AWS Terrain Tiles, formato «terrarium»), en vez de Open-Meteo.
   · Sin cupo ni límite por minuto (Open-Meteo cuenta cada altura como una consulta: ~600/min y 10.000/día, y hoy bloqueó el móvil de Jonathan).
   · Más detalle (zoom 13 ≈ 15 m por píxel) y más rápido: una ruta de 15 km son 4-5 imágenes. Se guardan en el móvil (caché «ldc-alturas»).
   · Altura = R·256 + G + B/256 − 32768, interpolada entre los 4 píxeles vecinos.
   · Calibrado (GitHub, rama prueba-dem) con dos grabaciones y su dato de Wikiloc, tramos de 60 m y repechos de 4 m:
       Tarna 659 (Wikiloc 672) · 8 nov 695 (Wikiloc 650). Con Open-Meteo, 120/6 daba 640 / 685.
   · Los tracks con alturas de Open-Meteo («ac:1») se rehacen solos con esta fuente («ac:2»). */
const TZ=13,TURL=(x,y)=>`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${TZ}/${x}/${y}.png`,TMEM=new Map();
async function tesela(x,y){const k=x+"/"+y;if(TMEM.has(k))return TMEM.get(k);
  const pr=(async()=>{const u=TURL(x,y);let r=null,cc=null;
    try{if(window.caches){cc=await caches.open("ldc-alturas");r=await cc.match(u)}}catch(e){}
    if(!r){for(let t=0;t<3&&!r;t++){try{const q=await fetch(u,{mode:"cors"});if(q.ok)r=q;else if(q.status===404)throw new Error("sin tesela")}catch(e){if(t===2)throw e;await new Promise(z=>setTimeout(z,1500*(t+1)))}}
      if(cc&&r)try{await cc.put(u,r.clone())}catch(e){}}
    const bm=await createImageBitmap(await r.blob());const cv=document.createElement("canvas");cv.width=256;cv.height=256;
    const cx=cv.getContext("2d",{willReadFrequently:true});cx.drawImage(bm,0,0);return cx.getImageData(0,0,256,256).data})();
  TMEM.set(k,pr);pr.catch(()=>TMEM.delete(k));if(TMEM.size>60)TMEM.delete(TMEM.keys().next().value);return pr}
/* 6 dic (22:10): más ligero para móviles modestos (iba a tirones): solo ~400 puntos por ruta (mismo resultado: Tarna 647 frente a 659),
   primero se cargan las teselas que hacen falta y luego se calcula todo de seguido; el resto de puntos, interpolado. */
function pixTes(la,lo){const n=2**TZ,r=la*Math.PI/180;return[(lo+180)/360*n*256-.5,(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n*256-.5]}
async function alturasTes(p){const n=p.length,st=Math.max(1,Math.ceil(n/400)),idx=[];for(let i=0;i<n;i+=st)idx.push(i);if(idx[idx.length-1]!==n-1)idx.push(n-1);
  const pos=idx.map(i=>pixTes(p[i][0],p[i][1])),need=new Set();
  for(const[px,py]of pos){const a=Math.floor(px),b=Math.floor(py);for(const i of[a,a+1])for(const j of[b,b+1])need.add(Math.floor(i/256)+"/"+Math.floor(j/256))}
  const T={};for(const k of need){const[x,y]=k.split("/").map(Number);T[k]=await tesela(x,y)}
  const v=(i,j)=>{const tx=Math.floor(i/256),ty=Math.floor(j/256),d=T[tx+"/"+ty],o=((j-ty*256)*256+(i-tx*256))*4;return d[o]*256+d[o+1]+d[o+2]/256-32768};
  const e=pos.map(([px,py])=>{const a=Math.floor(px),b=Math.floor(py),fx=px-a,fy=py-b;return v(a,b)*(1-fx)*(1-fy)+v(a+1,b)*fx*(1-fy)+v(a,b+1)*(1-fx)*fy+v(a+1,b+1)*fx*fy});
  const out=new Array(n);let a=0;for(let i=0;i<n;i++){while(a<idx.length-2&&idx[a+1]<i)a++;const i0=idx[a],i1=idx[a+1],t=i1>i0?Math.min(1,Math.max(0,(i-i0)/(i1-i0))):0;out[i]=e[a]+(e[a+1]-e[a])*t}
  return out}
async function demAlt(id,lote){const o=MT.find(x=>x.id===id);if(!o)return;
  const otra=()=>{const n=DEMR[id]=(DEMR[id]||0)+1;if(n<=5)setTimeout(()=>demAlt(id),[0,20,60,180,600,1800][n]*1000)};
  if(!navigator.onLine){addEventListener("online",()=>demAlt(id),{once:true});return}
  let h;try{h=await alturasTes(o.pts)}catch(e){if(window.DIAG)DIAG.apunta("alturas","falla · "+(o.n||"")+" · "+(e&&e.message));otra();return}
  const q=MT.find(x=>x.id===id);if(!q||h.length!==q.pts.length||h.some(v=>!isFinite(v))){otra();return}
  const antes=q.up;q.pts=q.pts.map((x,i)=>[x[0],x[1],Math.round(h[i])]);q.ac=2;if(esGrab(q)){quitaPicosAlt(q);q.ds=1}desn(q);fixAlts(q);setTimeout(()=>ignAlt(q),3000);if(!lote)saveMT();
  if(window.DIAG)DIAG.apunta("alturas","ok · "+(q.n||"")+" · desnivel "+(antes!=null?Math.round(antes)+" → ":"")+q.up+" m");if(!lote&&window.MISTRACKS)MISTRACKS.refresh(id);return true}
/* 27 dic 2026 (BertoXuan, Pico Fuentes 2021 m: el track decía 1970 m de máxima y su punto «Fuentes», 2076 m).
   El DESNIVEL NO SE TOCA (cuadra). Solo:
   · Altura máxima con BARÓMETRO (o.bb, grabaciones nuevas de la app de Android con barómetro): calibrado con el relieve al principio
     y al final (mediana de los primeros y últimos 15 min; lo que cambia la presión con el tiempo se reparte en línea recta) → o.bmx.
     Si las dos calibraciones se llevan más de 80 m, no se fía y no se usa.
   · Altura de los PUNTOS guardados al grabar (antes, la del GPS, que se va 20-60 m): la cumbre si está a menos de 100 m de una que
     has pisado; si no, la del barómetro calibrado en ese momento; si no, la del relieve en el punto del track más cercano.
     La del GPS queda en «ag». o.fa=1 cuando ya está hecho. */
function fixAlts(q){try{const p=q.pts;if(!p||p.length<2||p.some(x=>x[2]==null))return false;
  const T=(q.ti0!=null&&Array.isArray(q.ti)&&q.ti.length===p.length)?q.ti.map(s=>(q.ti0+s)*1000):null;
  let bal=null;
  if(q.bb&&q.bb.s&&q.bb.s.length>=5&&T){const S=q.bb.s.map(([sg,h])=>[q.bb.t0+sg*1000,h]);
    const demT=ms=>{let lo=0,hi=T.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(T[m]<ms)lo=m;else hi=m}return Math.abs(T[lo]-ms)<Math.abs(T[hi]-ms)?(Math.abs(T[lo]-ms)<90000?p[lo][2]:null):(Math.abs(T[hi]-ms)<90000?p[hi][2]:null)};
    const med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:null};
    const ts=S[0][0],te=S[S.length-1][0],V=15*60000;
    const d0=[],d1=[];for(const[ms,h]of S){const e=demT(ms);if(e==null)continue;if(ms-ts<=V)d0.push(e-h);if(te-ms<=V)d1.push(e-h)}
    const o0=med(d0),o1=med(d1);
    if(o0!=null&&o1!=null&&Math.abs(o1-o0)<=80&&te>ts){bal=ms=>{if(ms<ts-60000||ms>te+60000)return null;let i=0;while(i<S.length-1&&S[i+1][0]<ms)i++;const a=S[i],b=S[Math.min(i+1,S.length-1)],f=b[0]>a[0]?Math.max(0,Math.min(1,(ms-a[0])/(b[0]-a[0]))):0;
        return a[1]+(b[1]-a[1])*f+o0+(o1-o0)*(ms-ts)/(te-ts)};
      let mx=-1e9;for(const[ms]of S){const v=bal(ms);if(v!=null&&v>mx)mx=v}if(mx>-1e8)q.bmx=Math.round(mx)}}
  const cs=(window.CIMAS&&CIMAS.de)?(CIMAS.de(q)||[]):[];
  for(const w of(q.w||[])){if(w.ac)continue;if(w.ag==null&&w.a!=null)w.ag=w.a;
    let c=null,cd=100;for(const x of cs){if(x.a==null)continue;const d=dist([w.lat,w.lon],[x.lat,x.lon]);if(d<cd){cd=d;c=x}}
    if(c){w.a=Math.round(c.a);w.ac="c";continue}
    const b=bal&&w.t?bal(w.t):null;if(b!=null){w.a=Math.round(b);w.ac="b";continue}
    let bi=-1,bd=150;for(let i=0;i<p.length;i++){const d=dist([w.lat,w.lon],p[i]);if(d<bd){bd=d;bi=i}}if(bi>=0){w.a=Math.round(p[bi][2]);w.ac="r"}}
  q.fa=1;return true}catch(e){return false}}
/* 28 dic 2026 (Dani, «Pajariel desde Otero»: el GPS dio una posición falsa unos cientos de metros más allá y volvió; en el perfil, un pico
   estrecho al final de la primera bajada y metros de más en el desnivel; «esto Wikiloc lo corrige automáticamente»).
   SALTOS DEL GPS: uno o varios puntos que se van lejos y vuelven enseguida al sitio (a menos de un tercio de lo que se alejaron),
   o que exigirían ir a más de 30 km/h. Se quitan esos puntos (y su hora); el resto del track no se toca. Devuelve cuántos quitó. */
function quitaSaltos(q){const p=q.pts;if(!p||p.length<4)return 0;
  const T=(q.ti0!=null&&Array.isArray(q.ti)&&q.ti.length===p.length)?q.ti:null,fuera=new Set();
  for(let i=1;i<p.length-1;i++){if(fuera.has(i))continue;const a=dist(p[i-1],p[i]);if(a<60)continue;
    const v=T?a/Math.max(1,T[i]-T[i-1]):0;
    for(let j=i+1;j<Math.min(p.length,i+12);j++){const vuelta=dist(p[i-1],p[j]);
      if(vuelta<Math.max(35,a/3)&&(a>=120||v>8.3)){for(let k=i;k<j;k++)fuera.add(k);i=j-1;break}}
    if(!fuera.has(i)&&T&&v>8.3&&a>=150&&i+1<p.length){const b=dist(p[i],p[i+1]),vb=b/Math.max(1,T[i+1]-T[i]);if(vb>8.3&&dist(p[i-1],p[i+1])<Math.max(60,a/2))fuera.add(i)}}
  if(!fuera.size)return 0;
  q.pts=p.filter((_,i)=>!fuera.has(i));if(T)q.ti=T.filter((_,i)=>!fuera.has(i));
  let km=0;for(let i=1;i<q.pts.length;i++)km+=dist(q.pts[i-1],q.pts[i]);q.km=Math.round(km/100)/10;
  if(q.pts.every(x=>x[2]!=null))desn(q);return fuera.size}
/* 28 dic 2026 (Dani, Pajariel: con el enlace se vio que no era un salto del GPS: en el km 2,9 un punto del track tiene 662 m y los de al lado
   585 y 573, a 50 y 110 m; subir 77 m en 50 m no se puede andar: el track pasa por un sitio estrecho y hundido —un canal, una trinchera,
   un túnel— y el relieve, con un punto cada 15-30 m, da la ladera de al lado). Lo contrario pasa en un puente sobre un valle.
   PICOS DEL RELIEVE: un punto (o varios seguidos) más de 25 m por encima (o por debajo) de la línea entre lo de antes y lo de después,
   con más de un 75 % de pendiente hacia los dos lados (mirando a 30, 60 y 100 m). Su altura se pone en línea recta entre esos dos lados.
   Lo demás no se toca; el desnivel se recalcula. Devuelve cuántos puntos corrigió. */
function quitaPicosAlt(q){const p=q.pts;if(!p||p.length<5||p.some(x=>x[2]==null))return 0;
  const D=[0];for(let i=1;i<p.length;i++)D.push(D[i-1]+dist(p[i-1],p[i]));const mal=new Uint8Array(p.length);
  for(let i=1;i<p.length-1;i++)for(const L of[30,60,100]){let a=i,b=i;while(a>0&&D[i]-D[a]<L)a--;while(b<p.length-1&&D[b]-D[i]<L)b++;
    if(a===i||b===i)continue;const da=D[i]-D[a],db=D[b]-D[i],ea=p[i][2]-p[a][2],eb=p[i][2]-p[b][2],lin=p[a][2]+(p[b][2]-p[a][2])*da/(da+db);
    if(Math.abs(p[i][2]-lin)>25&&Math.sign(ea)===Math.sign(eb)&&Math.abs(ea)/da>.75&&Math.abs(eb)/db>.75){mal[i]=1;break}}
  let n=0;for(let i=1;i<p.length-1;i++){if(!mal[i])continue;let a=i-1,b=i;while(b<p.length-1&&mal[b])b++;
    for(let k=a+1;k<b;k++){p[k]=[p[k][0],p[k][1],Math.round(p[a][2]+(p[b][2]-p[a][2])*(D[k]-D[a])/Math.max(1,D[b]-D[a]))];n++}i=b}
  if(n)desn(q);return n}
/* 28 dic 2026: TIEMPO EN MOVIMIENTO igual en la ficha y en el informe (antes, 5 min parado en uno y 22 en el otro).
   Parado = un rato de más de 1 minuto avanzando a menos de 0,9 km/h (o un hueco de más de 10 min sin puntos, la pausa). */
function movDe(t){const p=t&&t.pts;if(!p||p.length<2||t.ti0==null||!Array.isArray(t.ti)||t.ti.length!==p.length)return null;
  let mov=0,blk=0;const T=t.ti;
  for(let i=1;i<p.length;i++){const dt=T[i]-T[i-1];if(!(dt>0))continue;const d=dist(p[i-1],p[i]);
    if(dt>600){if(blk<60)mov+=blk;blk=0;continue}
    if(d/dt<.25)blk+=dt;else{if(blk<60)mov+=blk;blk=0;mov+=dt}}
  if(blk<60)mov+=blk;return Math.round(mov)}
/* 27 dic 2026: ALTURA DEL IGN (MDT05: LiDAR, un punto cada 5 m) en España. Probado en rutas/prueba/ con el Cerro Alto (Tarna):
   el relieve de siempre daba 1575/1551/1541 en las 3 cimas del track y el IGN 1595/1593/1547 (0,1-0,5 s y ~20 KB cada una).
   · Solo la ALTURA MÁXIMA (q.igm) y la de los PUNTOS que no están junto a una cumbre (w.ac="i"). EL DESNIVEL NO SE TOCA.
   · Una vez por track (q.igv=1), con conexión; si el IGN no contesta, se queda como estaba y se reintenta otro día.
   · Se mira la altura en un radio de 20 m del track (no 45: en ladera cogería lo de al lado). */
const IGNV={};
function ignAsc(txt){const L=txt.trim().split(/\r?\n/),H={};let i=0;for(;i<L.length;i++){const m=L[i].trim().match(/^([a-zA-Z_]+)\s+(-?[\d.eE+-]+)$/);if(!m)break;H[m[1].toLowerCase()]=+m[2]}
  const nc=H.ncols,nr=H.nrows,cs=H.cellsize||H.dx,x0=H.xllcorner??H.xllcenter,y0=H.yllcorner??H.yllcenter,nd=H.nodata_value;if(!nc||!nr||!cs)throw new Error("sin datos");
  const v=L.slice(i).join(" ").trim().split(/\s+/).map(Number);return{nc,nr,at:(r,c)=>{const x=v[r*nc+c];return x===nd||!isFinite(x)?null:x},lon:c=>x0+(c+.5)*cs,lat:r=>y0+(nr-r-.5)*(H.dy||cs)}}
async function ignMax(la,lo,rad,dla){const dlo=dla*1.37,b=[lo-dlo,la-dla,lo+dlo,la+dla];
  const r=await fetch(`https://servicios.idee.es/wcs-inspire/mdt?service=WCS&version=1.0.0&request=GetCoverage&coverage=Elevacion4258_5&crs=EPSG:4258&bbox=${b.join(",")}&resx=0.00005&resy=0.00005&format=application/asc`,{mode:"cors"});
  if(!r.ok)throw new Error("HTTP "+r.status);const g=ignAsc(await r.text());let mx=null;
  for(let i=0;i<g.nr;i++)for(let c=0;c<g.nc;c++){const z=g.at(i,c);if(z==null)continue;if(dist([la,lo],[g.lat(i),g.lon(c)])>rad)continue;if(mx==null||z>mx)mx=z}return mx}
const enEsp=(la,lo)=>la>35.9&&la<43.9&&lo>-9.4&&lo<4.4;
async function ignAlt(q){if(!q||q.igv||IGNV[q.id]||!navigator.onLine)return;const p=q.pts;if(!p||p.length<5||p.some(x=>x[2]==null))return;
  if(!enEsp(p[0][0],p[0][1]))return;IGNV[q.id]=1;
  try{const D=[0];for(let i=1;i<p.length;i++)D.push(D[i-1]+dist(p[i-1],p[i]));
    const id=p.map((_,i)=>i).sort((a,b)=>p[b][2]-p[a][2]),C=[];for(const i of id){if(C.every(j=>Math.abs(D[j]-D[i])>400))C.push(i);if(C.length>=3)break}
    let mx=null;const log=[];for(const i of C){const v=await ignMax(p[i][0],p[i][1],20,.0011);if(v!=null){log.push(Math.round(p[i][2])+"→"+Math.round(v));if(mx==null||v>mx)mx=v}}
    if(mx==null)return;q.igm=Math.round(mx);
    let nw=0;for(const w of(q.w||[])){if(w.ac==="c"||nw>=8)continue;try{const v=await ignMax(w.lat,w.lon,12,.0004);if(v!=null){if(w.ag==null&&w.a!=null)w.ag=w.a;w.a=Math.round(v);w.ac="i";nw++}}catch(e){}}
    q.igv=1;saveMT();if(window.DIAG)DIAG.apunta("alturas","IGN · "+(q.n||"")+" · máx "+q.igm+" m ("+log.join(", ")+")"+(nw?" · "+nw+" puntos":""));
    if(window.MISTRACKS)try{MISTRACKS.refresh(q.id)}catch(e){}}
  catch(e){if(window.DIAG)DIAG.apunta("alturas","IGN no contesta · "+(q.n||"")+" · "+(e&&e.message))}}
/* al abrir la app: lo GRABADO sin alturas de las teselas (sin alturas, o con las de Open-Meteo) se rehace solo, de uno en uno */
setTimeout(async()=>{const L=MT.filter(o=>o&&esGrab(o)&&o.pts&&o.pts.length>1&&o.ac!==2).slice(0,5);let k=0;
  for(const o of L){if(!navigator.onLine)break;await new Promise(z=>setTimeout(z,1500));try{if(await demAlt(o.id,true))k++}catch(e){}}
  // 28 dic 2026: picos del relieve en lo grabado (canales, túneles, puentes): una vez por track (o.ds=1)
  for(const o of MT)if(o&&esGrab(o)&&o.ac===2&&!o.ds){o.ds=1;k++;try{const n=quitaPicosAlt(o);if(n&&window.DIAG)DIAG.apunta("alturas",`«${o.n||""}»: ${n} punto(s) con la altura del relieve imposible, corregidos`)}catch(e){}}
  // 28 dic 2026: saltos del GPS en lo ya grabado (una vez por track: o.sj=1)
  for(const o of MT)if(o&&esGrab(o)&&!o.sj){o.sj=1;k++;try{const n=quitaSaltos(o);if(n&&window.DIAG)DIAG.apunta("saltos",`«${o.n||""}»: ${n} punto(s) del GPS fuera de sitio, quitados`)}catch(e){}}
  // 27 dic 2026: lo grabado que ya tenía las alturas del relieve, con los puntos todavía a la altura del GPS
  for(const o of MT)if(o&&esGrab(o)&&o.ac===2&&!o.fa&&fixAlts(o))k++;
  if(k){saveMT();if(window.MISTRACKS)try{MISTRACKS.render()}catch(e){}}
  // 27 dic 2026: altura del IGN de lo grabado que aún no la tiene (como mucho 5 por vez, de uno en uno)
  for(const o of MT.filter(o=>o&&esGrab(o)&&o.ac===2&&!o.igv).slice(0,5)){if(!navigator.onLine)break;await ignAlt(o)}},8000);
// alturas del terreno para unos puntos sueltos (vista previa de un archivo o enlace); null si falla
async function demPts(p){if(!navigator.onLine||!p||p.length<2)return null;try{const h=await alturasTes(p);if(h.some(v=>!isFinite(v)))return null;
  return p.map((x,i)=>[x[0],x[1],Math.round(h[i])])}catch(e){return null}}


/* ---------- copia de seguridad en archivo: marcas, mis puntos y mis tracks ---------- */
const BKK="ldc-copia-fecha";
const hayDatos=()=>Object.keys(MARKS).length+MP.length+MT.length>0;
function bkpNote(){if(!hayDatos())return"";const f=store.get(BKK,null);const dias=f?(Date.now()-new Date(f))/864e5:1e9;
  return dias>30?`<p class="bkn">${f?"Hace más de un mes que no guardas copia":"Aún no has guardado ninguna copia"} de tus marcas y puntos. Si pierdes el móvil, se pierden. <button class="linkbtn" data-bkp>Guardar copia ahora</button></p>`:`<p class="bkn ok">Última copia: ${fmtF(f)}</p>`}
function bkpButtons(c){const k=c?"linkbtn":"mpb";return`<div class="sync"><button class="${k}" data-bkp>💾 Guardar copia</button><button class="${k}" data-rst>📂 Restaurar copia</button></div>${bkpNote()}`}
function refreshBkp(){renderBox();if(typeof renderCols==="function")renderCols()}
function bkpSave(){const d=new Date(),z=n=>String(n).padStart(2,"0");
  const o={app:"losdelasclaras",tipo:"copia",v:2,fecha:d.toISOString(),marcas:MARKS,puntos:MP,tracks:MT};
  const name=`copia-losdelasclaras-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}.json`;
  const txt=JSON.stringify(o);const file=typeof File==="function"?new File([txt],name,{type:"application/json"}):null;
  const done=()=>{store.set(BKK,o.fecha);refreshBkp()};
  // en el móvil, mejor el menú de compartir (guardar en Drive, enviarse por WhatsApp o correo…); si no, descarga normal
  if(file&&matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[file]})){
    navigator.share({files:[file],title:"Copia de Los de las Claras"}).then(()=>{done();toast("Copia guardada")},err=>{if(err&&err.name!=="AbortError"){dl(name,txt,"application/json");done();toast("Copia guardada en Descargas")}})}
  else{dl(name,txt,"application/json");done();toast("Copia guardada en Descargas")}}
const frs=document.createElement("input");frs.type="file";frs.accept=".json,application/json";frs.hidden=true;document.body.appendChild(frs);
frs.addEventListener("change",()=>{const f=frs.files[0];frs.value="";if(!f)return;f.text().then(t=>{let o=null;try{o=JSON.parse(t)}catch(e){}
  if(!o||o.app!=="losdelasclaras"){toast("Ese archivo no es una copia de esta app");return}
  // se suma a lo que ya hay: no se borra nada
  let nm=0,np=0,nt=0;const M=o.marcas||{};for(const k in M){if((M[k]==="hecha"||M[k]==="quiero")&&MARKS[k]!==M[k]&&MARKS[k]!=="hecha"){MARKS[k]=M[k];nm++}}
  if(nm)saveMarks();
  const same=(a,b)=>a.id===b.id||(a.n===b.n&&Math.abs(a.lat-b.lat)<1e-4&&Math.abs(a.lon-b.lon)<1e-4);
  for(const p of o.puntos||[]){if(p&&isFinite(p.lat)&&isFinite(p.lon)&&!MP.some(q=>same(p,q))){MP.push(p);np++}}if(np)saveMP();
  for(const tr of o.tracks||[]){if(tr&&tr.pts&&!MT.some(q=>q.id===tr.id)){MT.push(tr);nt++}}if(nt)saveMT();
  drawMP();drawMT();if(typeof refreshMarks==="function")refreshMarks();refreshBkp();
  toast(nm+np+nt?`Recuperado: ${nm} marca${nm===1?"":"s"}, ${np} punto${np===1?"":"s"}${nt?` y ${nt} track${nt===1?"":"s"}`:""}`:"Ya tenías todo lo de esa copia")})});
document.addEventListener("click",e=>{if(e.target.closest("[data-bkp]")){bkpSave();e.preventDefault()}else if(e.target.closest("[data-rst]")){frs.click();e.preventDefault()}});
window.ldcBkp=bkpButtons;if(typeof renderCols==="function")renderCols();
/* "ver solo los míos" también deja ver mis puntos (van en su propia capa) */
drawMP();drawMT();renderBox();
/* ---------- carpetas de puntos ---------- */
function nuevaCarpeta(){const libres=[...MP.filter(p=>!p.c),...MT.filter(t=>!t.c)];if(!libres.length){toast(MP.length||MT.length?"Todos tus puntos y tracks ya están en carpetas":"Aún no tienes nada guardado para meter en una carpeta");return}
  const dias={};for(const p of libres){const d=(p.fh||p.f||"").slice(0,10)||"—";(dias[d]=dias[d]||[]).push(p)}
  const ex=nombresCarpetas();
  const ds=Object.keys(dias).sort().reverse(),d0=ds[0];showView("mapa");
  show(`<div class="sheet-head"><h2>📁 Nueva carpeta</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
  <p class="note">Marca los puntos y tracks (por ejemplo, todos los de un día) y ponle el nombre de la ruta. Luego puedes compartir la carpeta entera.</p>
  <label style="display:block;font-weight:700;margin:10px 0 4px">Nombre de la carpeta</label><input id="mpfn" class="mpq" maxlength="60" list="mpfl" value="${d0==="—"?"Mis puntos":"Ruta del "+esc(fmtF(d0))}">
  ${ex.length?`<datalist id="mpfl">${ex.map(n=>`<option value="${esc(n)}">`).join("")}</datalist><p class="note" style="margin:6px 0 0">O añádelos a una que ya tienes: ${ex.map(n=>`<button class="mpb" data-mpfex="${esc(n)}" style="margin:4px 4px 0 0;padding:4px 10px">📁 ${esc(n)}</button>`).join("")}</p>`:""}
  ${ds.map(d=>`<div class="mpday"><label><input type="checkbox" data-fday="${d}" ${d===d0?"checked":""}><b>${d==="—"?"Sin fecha":esc(fmtF(d))}</b>&nbsp;· ${dias[d].length} punto${dias[d].length===1?"":"s"}</label>${dias[d].map(p=>`<label class="mpck"><input type="checkbox" data-fp="${esc(p.id)}" data-ft="${p.lat==null?1:""}" data-d="${d}" ${d===d0?"checked":""}>${p.lat==null?"🧵":EMO(p.ic)} ${esc(p.n)}</label>`).join("")}</div>`).join("")}
  <div class="mpacts"><button class="mpb pri" data-mpfok>📁 Crear carpeta</button><button class="mpb" data-close>Cancelar</button></div>`);sheet._mpf=1}
sheet.addEventListener("change",e=>{if(!sheet._mpf)return;const d=e.target.closest("[data-fday]");if(d)sheet.querySelectorAll(`[data-fp][data-d="${d.dataset.fday}"]`).forEach(c=>c.checked=d.checked)});
sheet.addEventListener("click",e=>{if(!sheet._mpf)return;const fx=e.target.closest("[data-mpfex]");if(fx){sheet.querySelector("#mpfn").value=fx.dataset.mpfex;return}if(!e.target.closest("[data-mpfok]"))return;
  const n=(sheet.querySelector("#mpfn").value||"").trim().slice(0,60);if(!n){toast("Ponle un nombre a la carpeta");return}
  const ids=new Set([...sheet.querySelectorAll("[data-fp]:checked")].map(c=>c.dataset.fp));if(!ids.size){toast("Marca al menos un punto o track");return}
  const go=()=>{for(const p of MP)if(ids.has(p.id))p.c=n;let nt=0;for(const t of MT)if(ids.has(String(t.id))){t.c=n;nt++}saveMP();if(nt){saveMT();if(window.MISTRACKS)MISTRACKS.render()}OPENF.add(n);sheet.hidden=true;sheet._mpf=0;renderBox();if(window.LUGTAB)LUGTAB("mp");toast(`Carpeta «${n}»: ${ids.size} cosa${ids.size===1?"":"s"} dentro`)};
  if(window.cuentaOk&&!cuentaOk(go,"puntos"))return;go()});
const enCarpeta=n=>MP.filter(p=>p.c===n).sort((a,b)=>(a.f||"").localeCompare(b.f||""));
const tracksCarpeta=n=>MT.filter(t=>t.c===n);
function carpetaAccion(n,a){const ps=enCarpeta(n),ts=tracksCarpeta(n);if(!ps.length&&!ts.length)return;
  const ll=[...ps.map(p=>[p.lat,p.lon]),...ts.flatMap(t=>(ptsOf(t)||[]).map(x=>[x[0],x[1]]))];
  if(a==="ver"){showView("mapa");if(!LAY.mp||(ts.length&&!LAY.mt)){LAY.mp=true;LAY.mt=true;saveLay();syncMP()}if(!ll.length)return;if(ll.length===1)map.setView(ll[0],15);else map.fitBounds(L.latLngBounds(ll),{padding:[50,50],maxZoom:15});return}
  if(a==="gpx"){dl(n.replace(/[^\w\sáéíóúñü-]/gi,"").trim().replace(/\s+/g,"-")+".gpx",toGPX(ps,ts,n),"application/gpx+xml");return}
  const guardaT=()=>{if(ts.length){saveMT();drawMT();if(window.MISTRACKS)MISTRACKS.render()}};
  if(a==="ren"){const nn=(prompt("Nuevo nombre de la carpeta",n)||"").trim().slice(0,60);if(!nn||nn===n)return;for(const p of MP)if(p.c===n)p.c=nn;for(const t of ts)t.c=nn;OPENF.delete(n);OPENF.add(nn);saveMP();guardaT();renderBox();return}
  if(a==="undo"){if(!confirm(`¿Deshacer la carpeta «${n}»? No se borra nada: los puntos y tracks quedan sueltos.`))return;for(const p of MP)if(p.c===n)delete p.c;for(const t of ts)delete t.c;OPENF.delete(n);saveMP();guardaT();renderBox();return}
  if(a==="share")compartirCarpeta(n,ps,ts);
  if(a==="prop"){if(window.SEGUIDORES&&SEGUIDORES.proponerCarpeta)SEGUIDORES.proponerCarpeta(n,ps,ts)}}
// guardar una carpeta que viene de otro (enlace o Seguidores)
function guardarCarpeta(n0,ps,ts,nota){let n=n0||"Compartido";if(MP.some(p=>p.c===n)||MT.some(t=>t.c===n))n=n+" (compartido)";const have=new Set(MP.map(p=>p.lat.toFixed(4)+","+p.lon.toFixed(4)+"|"+p.n));let k=0;
  for(const p of ps||[]){const h=(+p.lat).toFixed(4)+","+(+p.lon).toFixed(4)+"|"+p.n;if(have.has(h))continue;const nq={id:nid(),n:p.n||"Punto",ic:p.ic||"otro",nota:[p.nota,nota].filter(Boolean).join("\n"),lat:c5(+p.lat),lon:c5(+p.lon),a:p.a!=null?p.a:undefined,c:n,f:new Date().toISOString()};if(p.foto){nq.fo=1;fotoPut(nq.id,p.foto)}MP.push(nq);k++}
  for(const t of ts||[]){if(!t.pts||t.pts.length<2||MT.some(x=>x.n===t.n&&x.pts&&x.pts.length&&Math.abs(x.pts[0][0]-t.pts[0][0])<1e-4))continue;const o={id:nid(),n:unico(t.n||"Track"),km:t.km,pts:t.pts,src:"gpx",c:n,f:new Date().toISOString()};desn(o);MT.push(o);k++;if(t.pts.some(x=>x[2]==null))setTimeout(()=>demAlt(o.id),500)}
  saveMP();if((ts||[]).length){saveMT();drawMT();if(window.MISTRACKS)MISTRACKS.render()}OPENF.add(n);LAY.mp=true;LAY.mt=true;saveLay();drawMP();renderBox();return k}
// compartir: enlace corto (la carpeta se guarda en la nube) y, además, el archivo GPX
const r5=v=>Math.round(v*1e5)/1e5;
async function compartirCarpeta(n,ps,ts){ts=ts||[];const u=window.LDCFB&&LDCFB.user();let url=null;
  const tsd=ts.map(t=>{const q=ptsOf(t)||[];if(q.length<2)return null;const st=Math.max(1,Math.ceil(q.length/1500));return{n:t.n,km:t.km||null,pts:q.filter((_,i)=>i%st===0||i===q.length-1).map(x=>x[2]!=null?[r5(x[0]),r5(x[1]),Math.round(x[2])]:[r5(x[0]),r5(x[1])])}}).filter(Boolean);
  const datos=ps.map(p=>({n:p.n,lat:r5(p.lat),lon:r5(p.lon),a:p.a!=null?Math.round(p.a):null,ic:p.ic||"otro",nota:p.nota||""})),huella=JSON.stringify(tsd.length?{ps:datos,ts:tsd}:datos);
  let mem={};try{mem=JSON.parse(localStorage.getItem("ldc-enlaces-p")||"{}")}catch(e){}
  const base=typeof APPURL!=="undefined"?APPURL:location.origin+location.pathname;
  if(mem[n]&&mem[n].h===huella.length+":"+huella.slice(0,200))url=base+"#c="+mem[n].c;
  else if(u&&navigator.onLine){toast("Preparando el enlace…");
    try{const A0=await LDCFB.load(),fs=A0.fs;const AB="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";let c="";for(const b of crypto.getRandomValues(new Uint8Array(8)))c+=AB[b%AB.length];
      await Promise.race([fs.setDoc(fs.doc(A0.db,"enlaces",c),{uid:u.uid,tipo:"puntos",n,t:Date.now(),d:huella}),new Promise((_,no)=>setTimeout(()=>no(new Error("tarda")),8000))]);
      mem[n]={c,h:huella.length+":"+huella.slice(0,200)};try{localStorage.setItem("ldc-enlaces-p",JSON.stringify(mem))}catch(e){}url=base+"#c="+c}catch(e){console.warn("enlace carpeta",e)}}
  // sin enlace corto: enlace largo con todo dentro (puntos y tracks simplificados)
  let largo=false;
  if(!url&&window.COMPARTIR&&COMPARTIR.enc){try{const o={n,p:datos.map(p=>[p.n,p.lat,p.lon,p.ic,p.a]),t:tsd.map(t=>[t.n,COMPARTIR.enc(COMPARTIR.simple?COMPARTIR.simple(t.pts,12):t.pts)])};
    url=base+"#f="+encodeURIComponent(JSON.stringify(o));largo=true}catch(e){}}
  showView("mapa");if(!LAY.mp||(ts.length&&!LAY.mt)){LAY.mp=true;LAY.mt=true;saveLay();syncMP()}const ll=[...ps.map(p=>[p.lat,p.lon]),...tsd.flatMap(t=>t.pts.map(x=>[x[0],x[1]]))];if(ll.length===1)map.setView(ll[0],15);else if(ll.length)map.fitBounds(L.latLngBounds(ll),{paddingTopLeft:[30,90],paddingBottomRight:[30,Math.round(innerHeight*.55)],maxZoom:15});
  show(`<div class="sheet-head"><h2>📤 Compartir «${esc(n)}»</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
  <p>${[ps.length?ps.length+" punto"+(ps.length===1?"":"s"):"",tsd.length?tsd.length+" track"+(tsd.length===1?"":"s"):""].filter(Boolean).join(" y ")}.</p>
  ${url?`<p><b>Con un enlace</b>: quien lo abra lo ve en la app y lo puede guardar en sus cosas.</p>${largo?`<p class="note">El enlace sale largo porque lleva todo dentro, pero funciona igual.</p>`:`<p class="note" style="word-break:break-all">${esc(url)}</p>`}
  <div class="topacts"><button class="btn primary" data-fsh="url">📤 Enviar enlace</button><button class="btn ghost" data-fsh="copy">📋 Copiar</button></div>`:`<p class="note">${u?"Ahora no he podido crear el enlace (¿sin cobertura?).":"Para compartir con un enlace hay que entrar con tu cuenta de Google."} Puedes mandar el archivo GPX: se abre con la app (Compartir › Andariega) o con Wikiloc, OruxMaps…</p>`}
  <div class="mpacts"><button class="mpb" data-fsh="file">🗂 Enviar como archivo GPX</button></div>`);
  sheet._fsh={n,ps,ts,url,gpx:url?base+"gpx.html"+url.slice(base.length):null}}
sheet.addEventListener("click",async e=>{const d=sheet._fsh,b=e.target.closest("[data-fsh]");if(!d||!b)return;const k=b.dataset.fsh,text=`📁 «${d.n}» · ábrelo en la app de Los de las Claras`;
  if(k==="url"){try{if(navigator.share){await navigator.share({title:d.n,text,url:d.url});return}}catch(er){if(er&&er.name==="AbortError")return}
    try{await navigator.clipboard.writeText(text+"\n"+d.url);toast("Enlace copiado. Pégalo en WhatsApp.")}catch(er){window.open("https://wa.me/?text="+encodeURIComponent(text+"\n"+d.url),"_blank","noopener")}return}
  if(k==="copy"){try{await navigator.clipboard.writeText(d.url);toast("Enlace copiado")}catch(er){toast("No he podido copiarlo")}return}
  if(k==="file"){const nm=d.n.replace(/[^\w\sáéíóúñü-]/gi,"").trim().replace(/\s+/g,"-")+".gpx",txt=toGPX(d.ps,d.ts,d.n);
    try{const f=new File([txt],nm,{type:"application/gpx+xml"});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:d.n,text});return}}catch(er){if(er&&er.name==="AbortError")return}
    // Android no deja mandar archivos .gpx: se manda un enlace que descarga el GPX al abrirlo (sirve para Wikiloc, OruxMaps…)
    if(d.gpx&&navigator.share){try{await navigator.share({title:d.n+" (GPX)",text:`🗂 GPX de «${d.n}»: toca el enlace para descargarlo`,url:d.gpx});return}catch(er){if(er&&er.name==="AbortError")return}}
    dl(nm,txt,"application/gpx+xml");setTimeout(()=>toast("El móvil no deja enviar archivos GPX directamente: se ha guardado en "+(window.GPX_CARPETA&&GPX_CARPETA()?"Descargas › Andariega":"Descargas")+". En WhatsApp: 📎 › Documento › "+(window.GPX_CARPETA&&GPX_CARPETA()?"Descargas › Andariega":"Descargas")),2500)}});
// abrir una carpeta que te han compartido
let TMPC=null;
function verCompartidos(o){if(o.ps&&!Array.isArray(o.ps)){o={n:o.n,ps:o.ps.ps||[],ts:o.ps.ts||[]}}
  const ps=(o.ps||[]).filter(p=>isFinite(p.lat)&&isFinite(p.lon)),ts=(o.ts||[]).filter(t=>t.pts&&t.pts.length>1);if(!ps.length&&!ts.length){toast("Ese enlace está vacío");return}
  showView("mapa");if(TMPC)TMPC.remove();
  TMPC=L.layerGroup([...ts.flatMap(t=>[L.polyline(t.pts,{color:"#fff",weight:7,opacity:.9,interactive:false}),L.polyline(t.pts,{color:"#7b2cbf",weight:4,dashArray:"8 6",interactive:false})]),...ps.map(p=>L.marker([p.lat,p.lon],{icon:L.divIcon({className:"",html:`<div style="width:30px;height:30px;border-radius:50%;background:#fff;border:3px dashed #7b2cbf;display:grid;place-items:center;font-size:15px;box-shadow:0 1px 4px rgba(0,0,0,.35)">${EMO(p.ic)}</div>`,iconSize:[30,30],iconAnchor:[15,15]}),zIndexOffset:500}).bindTooltip(esc(p.n)+(p.a?` <span class="la">${p.a.toLocaleString("es-ES")} m</span>`:""),{permanent:true,direction:"right",offset:[14,0],className:"lbl mpl",interactive:false}))]).addTo(map);
  const ll=[...ps.map(p=>[p.lat,p.lon]),...ts.flatMap(t=>t.pts.map(x=>[x[0],x[1]]))];
  if(ll.length===1)map.setView(ll[0],15);else map.fitBounds(L.latLngBounds(ll),{paddingTopLeft:[30,90],paddingBottomRight:[30,Math.round(innerHeight*.5)],maxZoom:15});
  show(`<div class="sheet-head"><h2>📁 ${esc(o.n||"Puntos compartidos")}</h2><button class="x" aria-label="Cerrar" data-close data-tmpcx>×</button></div>
  <p class="note">Te han pasado ${[ps.length?ps.length+" punto"+(ps.length===1?"":"s"):"",ts.length?ts.length+" track"+(ts.length===1?"":"s"):""].filter(Boolean).join(" y ")}. Solo los estás viendo: guárdalos si quieres tenerlos en Mis cosas.</p>
  <div class="topacts"><button class="btn primary" data-tmpcs>☆ Guardar en Mis cosas</button></div>
  ${ts.map(t=>`<div class="mprow" style="cursor:default"><span class="e">🧵</span><span><b>${esc(t.n)}</b><small>Track${t.km?" · "+String(t.km).replace(".",",")+" km":""}</small></span></div>`).join("")}
  ${ps.map(p=>`<div class="mprow" style="cursor:default"><span class="e">${EMO(p.ic)}</span><span><b>${esc(p.n)}</b><small>${esc(ICO(p.ic)[2])}${p.a!=null?" · "+p.a.toLocaleString("es-ES")+" m":""}${p.nota?" · "+esc(p.nota):""}</small></span></div>`).join("")}`);
  sheet._tmpc={n:o.n||"Puntos compartidos",ps,ts}}
sheet.addEventListener("click",e=>{const d=sheet._tmpc;if(!d)return;
  if(e.target.closest("[data-tmpcx]")){if(TMPC){TMPC.remove();TMPC=null}sheet._tmpc=null;return}
  if(e.target.closest("[data-tmpcs]")){const go=()=>{let n=d.n;if(MP.some(p=>p.c===n))n=n+" (compartido)";const have=new Set(MP.map(p=>p.lat.toFixed(4)+","+p.lon.toFixed(4)+"|"+p.n));let k=0;
      for(const p of d.ps){const h=(+p.lat).toFixed(4)+","+(+p.lon).toFixed(4)+"|"+p.n;if(have.has(h))continue;MP.push({id:nid(),n:p.n||"Punto",ic:p.ic||"otro",nota:p.nota||"",lat:c5(+p.lat),lon:c5(+p.lon),a:p.a!=null?p.a:undefined,c:n,f:new Date().toISOString()});k++}
      for(const t of d.ts||[]){if(MT.some(x=>x.n===t.n&&x.pts&&x.pts.length&&Math.abs(x.pts[0][0]-t.pts[0][0])<1e-4))continue;const o={id:nid(),n:unico(t.n||"Track"),km:t.km,pts:t.pts,src:"gpx",c:n,f:new Date().toISOString()};desn(o);MT.push(o);k++;if(t.pts.some(x=>x[2]==null))setTimeout(()=>demAlt(o.id),500)}
      saveMP();if((d.ts||[]).length){saveMT();drawMT();if(window.MISTRACKS)MISTRACKS.render()}if(TMPC){TMPC.remove();TMPC=null}sheet._tmpc=null;OPENF.add(n);LAY.mp=true;LAY.mt=true;saveLay();drawMP();renderBox();sheet.hidden=true;toast(k?`Guardado en la carpeta «${n}» (Mis cosas › Puntos)`:"Ya tenías todo eso")};
    if(window.cuentaOk&&!cuentaOk(go,"puntos"))return;go()}});
function carpetaTrack(id){const t=MT.find(x=>String(x.id)===String(id))||MP.find(x=>String(x.id)===String(id));if(!t)return;const ex=nombresCarpetas(),esP=t.lat!=null;
  show(`<div class="sheet-head"><h2>📁 Meter en una carpeta</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
  <p>${esP?"Punto":"Track"} <b>${esc(t.n)}</b>${t.c?` · ahora en <b>📁 ${esc(t.c)}</b>`:""}</p>
  ${ex.length?`<p style="font-weight:700;margin:12px 0 4px">En una que ya tienes</p><div class="mpacts" style="margin-top:0">${ex.map(n=>`<button class="mpb${n===t.c?" pri":""}" data-ctex="${esc(n)}">📁 ${esc(n)}</button>`).join("")}</div>`:""}
  <p style="font-weight:700;margin:14px 0 4px">En una nueva</p><input id="ctn" class="mpq" maxlength="60" placeholder="Nombre de la carpeta (p. ej. la ruta)">
  <div class="mpacts"><button class="mpb pri" data-ctnew>📁 Crear y meter</button>${t.c?`<button class="mpb" data-ctout>📂 Sacar de la carpeta</button>`:""}</div>`);sheet._ct=t.id}
sheet.addEventListener("click",e=>{if(sheet._ct==null)return;const t=MT.find(x=>String(x.id)===String(sheet._ct))||MP.find(x=>String(x.id)===String(sheet._ct));if(!t)return;const esP=t.lat!=null;let n=null;
  const b=e.target.closest("[data-ctex]");if(b)n=b.dataset.ctex;
  if(e.target.closest("[data-ctnew]")){n=(sheet.querySelector("#ctn").value||"").trim().slice(0,60);if(!n){toast("Escribe el nombre de la carpeta");return}}
  const out=e.target.closest("[data-ctout]");if(!n&&!out)return;
  const go=()=>{if(out)delete t.c;else t.c=n;if(esP){saveMP();drawMP()}else{saveMT();drawMT();if(window.MISTRACKS)MISTRACKS.render()}renderBox();sheet._ct=null;toast(out?"Sacado de la carpeta":`Metido en 📁 «${n}»`);if(esP)openMP(t.id);else if(window.MISTRACKS)MISTRACKS.open(t.id,false)};
  if(window.cuentaOk&&!cuentaOk(go,esP?"puntos":"tracks"))return;go()});
document.addEventListener("click",e=>{const b=e.target.closest("[data-mtcar]");if(b)carpetaTrack(b.dataset.mtcar)});
/* 7 dic 2026: NOMBRES DE TRACKS SIN REPETIR (petición de Jonathan: «Recorrido del 6 dic 2026» salía igual en su ruta y en la de un colega).
   · Lo grabado que llega con el nombre de siempre pasa a «<cumbre más alta que pisa> · 6 dic 2026 · 09:12», o «Recorrido del 6 dic 2026 · 09:12» si no pisa ninguna.
   · Si ya tienes un track con ese nombre, el nuevo se llama «… (2)», «… (3)»…  Los que ya tenías no se tocan. */
function unico(n,lista){n=String(n||"Track").trim()||"Track";const L=lista||MT,hay=x=>L.some(t=>t&&t.n===x);if(!hay(n))return n;let k=2;while(hay(`${n} (${k})`))k++;return`${n} (${k})`}
const esDefecto=n=>!n||/^Recorrido (del |grabado)/i.test(String(n).trim());
function nombreGrab(o,t0){const d=new Date(t0||(o.tm&&o.tm.a)||o.fh||o.f||Date.now());
  const f=isNaN(d)?"":d.toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"}).replace(/\./g,""),h=isNaN(d)?"":String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
  let c=null;try{const cs=window.CIMAS?CIMAS.de(o):[];c=cs.slice().sort((a,b)=>(b.a||0)-(a.a||0))[0]||null}catch(e){}
  const cn=c&&(c.c||c.n);return(cn?cn+" · ":"Recorrido del ")+f+(h?" · "+h:"")}
window.MISPUNTOS={quitaSaltos,quitaPicosAlt,movDe,ign:t=>ignAlt(MT.find(x=>x&&t&&String(x.id)===String(t.id))),get:()=>MP,accion:carpetaAccion,nueva:nuevaCarpeta,cruz:()=>cross(),
  ver:id=>{const p=MP.find(x=>x.id===id);if(!p)return;showView("mapa");if(!LAY.mp){LAY.mp=true;saveLay();syncMP()}map.flyTo([p.lat,p.lon],Math.max(map.getZoom(),15));openMP(id)},
  exportar:k=>k==="kml"?dl("mis-puntos.kml",toKML(),"application/vnd.google-earth.kml+xml"):dl("mis-puntos.gpx",toGPX(),"application/gpx+xml"),
  guarda:()=>{saveMP();drawMP();renderBox()},verCompartidos,carpetaTrack,guardarCarpeta,fotoGet,fotoPut,fotoDel,reduce,nid,tracks:()=>MT,show,gps:()=>gps(),emo:EMO,ico:ICO,
  addPoint(p){MP.push(p);saveMP();drawMP();renderBox()},sync:()=>syncMP(),foco,ptsOf,kmW,fotoDel,desn,suben,sube:sg,hora,ponHoras,unico,esDefecto,nombreGrab,demAlt,dl,congel,demPts,
  saveTracks(a){MT.length=0;MT.push(...a);const ok=saveMT();drawMT();if(window.MISTRACKS)MISTRACKS.render();const b=document.querySelector('[data-lay="mt"]');if(b)b.hidden=!MT.length;return ok},
  importText(txt,n,prev){try{imp(String(txt),n||"track.gpx",prev)}catch(e){toast("No he podido leer ese archivo (solo GPX o KML)")}},
  importar(){if(window.cuentaOk&&!cuentaOk(()=>toast("Ya has entrado. Pulsa otra vez «Cargar GPX/KML» para elegir el archivo"),"tracks"))return;fin.value="";fin.click()},
  // la sincronización cambia lo guardado sin volver a avisar a la nube
  set(mp,mt){if(mp){MP.length=0;MP.push(...mp);store.set(MPK,MP)}if(mt){fixDv(mt);fixCong(mt);MT.length=0;MT.push(...mt);try{localStorage.setItem(MTK,JSON.stringify(MT))}catch(e){}}
    drawMP();drawMT();renderBox();if(window.MISTRACKS)MISTRACKS.render();if(MPSEL&&!MP.some(p=>p.id===MPSEL)){MPSEL=null}}};
})();

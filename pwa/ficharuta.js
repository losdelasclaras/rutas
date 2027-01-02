/* ---------- 🥾 Ficha de ruta unificada (9 nov 2026, acordada con él y enseñada a los colaboradores) ----------
   La misma ficha para las rutas del grupo, las de los colaboradores y las entradas de blog sin track:
     foto · «🥾 RUTA · <de quién>» + fecha · título · ✓ Hecha / ★ Quiero hacerla · Desnivel · Distancia · Dificultad (solo los que haya)
     · aviso si la ruta tiene más de 5 años (amarillo) o de 10 (naranja) · 📖 Leer en el blog · ▶ Seguir (si hay track) · ··· Más opciones
     (☆ Guardar ruta · 〰️ Guardar track · 📤 Compartir · 🚗 Cómo llegar al inicio; los dos de track solo si lo hay)
     · Perfil (si hay track) · Cumbres de la ruta (✓ Subida / ★ Quiero subir) · Otras rutas por la zona.
   Fuera: descripción, Wikiloc, Google Maps, el tiempo, la línea «Salida», las etiquetas sueltas, GPX y reloj.
   · «Guardar ruta»: queda en Mis cosas como RUTA (con su recorrido dentro para verla sin datos) y al abrirla sale esta ficha.
   · «Guardar track»: una copia del recorrido como track tuyo (se puede renombrar, editar y exportar). */
(function(){
const MPI=window.MISPUNTOS;
// 4 dic 2026 (Berto): «📥 Mapa» junto a Seguir en la ficha de las rutas con track (solo APK): guarda el mapa de la zona del track
// para ir sin cobertura, con el mismo guardado que Seguir (al seguirla luego lo reconoce y no lo baja otra vez)
document.head.insertAdjacentHTML("beforeend",`<style>html:not(.apk) .fracts .frmapa{display:none!important}.fracts .frmapa{flex:.8 1 0;color:#1f6b33;border-color:#2a7a3b}</style>`);
document.addEventListener("click",e=>{const b=e.target.closest(".frmapa");if(!b)return;e.preventDefault();e.stopPropagation();
  const s=b.parentNode.querySelector(".frseg");if(!s)return;window.__mapaOff=true;s.click();setTimeout(()=>{window.__mapaOff=false},120000)},true);
// 4 dic 2026: en el móvil la ficha de una ruta ocupa menos (48 % en vez de 62 %) para que el track se vea más grande y centrado encima;
// se puede subir arrastrando o con «ver todo»
document.head.insertAdjacentHTML("beforeend",`<style>@media(max-width:859px){#sheet:has(.fru):not(.full){max-height:48%}}</style>`);
document.head.insertAdjacentHTML("beforeend",`<style>
.fru .frtop{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:4px}
.fru .frtop .tipo{margin:0}
.fru .frfe{font-weight:700;color:var(--muted);font-size:15px;white-space:nowrap}
.fru .rmk{margin:8px 0 4px;background:none!important;border:0!important;padding:0!important}.fru .rmk>span:first-child{display:none}
.fru .rmk .mk{display:flex;gap:8px;width:100%}.fru .rmk .mk button{flex:1;min-height:46px;font-size:16px}
.fru .ficha{margin:10px 0 6px}
.frav{border-radius:12px;margin:8px 0;line-height:1.3}
.frdib{border-radius:12px;margin:8px 0;padding:10px 12px;line-height:1.3;background:#ffe9d6;color:#6b2c00;border:2px solid #e8711a}.frdib b{font-size:15.5px}.frdib p{margin:4px 0 0;font-size:14px}
.frdibn{color:#b34a00;font-weight:700}
.frav summary{list-style:none;cursor:pointer;padding:10px 12px;font-weight:700;font-size:15px}.frav summary::-webkit-details-marker{display:none}
.frav p{margin:0;padding:0 12px 10px;font-size:14px}
.frav.y{background:#fff4c2;color:#5c4400;border:1px solid #e9cf5c}
.frav.o{background:#ffe1c7;color:#6b2c00;border:1px solid #f0a35e}
.fracts{display:flex;gap:8px;margin:12px 0 8px}
.fracts>*{flex:1 1 0;min-width:0;min-height:52px;display:flex;align-items:center;justify-content:center;margin:0;padding:8px 6px;box-sizing:border-box;font-size:16px;font-weight:800;text-align:center;line-height:1.15}
.fracts .frseg{border:0;color:var(--paper,#fff);background:var(--ink)}
.fracts .btn.primary{background:#c3262e;border-color:#c3262e;color:#fff}
.fracts .frsin{border:1.5px dashed var(--edge,#bbb);border-radius:12px;color:var(--muted);font-weight:700;background:transparent}
.fru .frmasb{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin:0 0 10px;box-sizing:border-box;border:1.5px solid var(--edge,#bbb);background:var(--card);color:var(--ink);font-size:16px;font-weight:800}
/* «··· Más opciones»: hoja que sube desde abajo, como en el tablero */
.frvel{position:fixed;inset:0;background:rgba(20,26,23,.5);z-index:3000}
.frmas{position:fixed;left:0;right:0;bottom:0;z-index:3001;background:var(--card,#fff);border-radius:18px 18px 0 0;padding:10px 16px calc(22px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:6px;box-shadow:0 -6px 24px rgba(0,0,0,.25);max-width:640px;margin:0 auto}
.frmas[hidden],.frvel[hidden]{display:none!important}
.frmas .ag{width:44px;height:5px;border-radius:9px;background:var(--edge,#bbb);align-self:center;margin-bottom:6px}
.frmas .frmh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 4px}.frmas h3{margin:0;font-size:20px}
.frmas .frmx{width:44px;height:44px;flex:none;border-radius:999px;border:0;background:var(--mark,#c3262e);color:#fff;font-size:26px;line-height:1;cursor:pointer}
.frmas>.btn{display:flex;align-items:center;justify-content:flex-start;gap:12px;width:100%;min-height:56px;margin:0;padding:8px 14px;box-sizing:border-box;font-size:17px;font-weight:700;text-align:left;border:0;background:var(--paper,#f4f6f2);border-radius:12px;color:var(--ink)}
.frmas>.btn small{display:block;font-weight:400;color:var(--muted);font-size:13px}
.frmas>.btn span{display:flex;flex-direction:column}
/* otras rutas: filas sencillas (nombre · de quién · km · desnivel) */
.frol{display:flex;flex-direction:column;border:1px solid var(--edge,#ddd);border-radius:12px;background:var(--card);overflow:hidden}
.frol button{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:10px 12px;border:0;border-top:1px solid var(--edge,#e4e4e4);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
.frol button:first-child{border-top:0}
.frol b{display:block;font-size:16px;line-height:1.2}.frol small{display:block;color:var(--muted);font-size:13.5px;margin-top:2px}
.frol .ch{margin-left:auto;color:var(--muted);font-size:20px}
.frcum .frc{border:1px solid var(--edge,#ddd);border-radius:12px;padding:10px 12px;margin:0 0 8px;background:var(--card)}
.frcum .frc .n{display:flex;justify-content:space-between;gap:8px;font-weight:700;font-size:16px}
.frcum .frc .n em{font-style:normal;font-weight:600;color:var(--muted);white-space:nowrap}
.frcum .frc .mk{display:flex;gap:8px;margin-top:8px}.frcum .frc .mk button{flex:1;min-height:44px;font-size:15px}
.fru .frtrk[hidden]{display:none!important}
.frwp .frwr{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:6px 8px;border:0;border-top:1px solid var(--edge,#e4e4e4);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
.frwp .frwr:first-of-type{border-top:0}.frwp .frwr>b{flex:none;width:26px;height:26px;border-radius:999px;background:#e8711a;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px}
.frwp .frwr span{display:flex;flex-direction:column;font-weight:600}.frwp .frwr small{font-weight:400;color:var(--muted);font-size:13px}
.frwi{flex:none;display:flex;align-items:center;margin-right:2px}.frwc{width:30px;height:31px;margin:-31px 0 0 -15px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))}.frwc .wpi{width:30px;height:31px;display:block}.frwk{background:#e8711a;color:#fff;border:2px solid #fff;border-radius:999px;width:22px;height:22px;margin:-11px 0 0 -11px;display:flex;align-items:center;justify-content:center;font:700 12px/1 system-ui;box-shadow:0 1px 4px rgba(0,0,0,.35)}
html.pc .fru .frseg{display:none!important}
/* en el ordenador (sin Seguir): el segundo botón grande es «Guardar track», y sale de «Otras opciones» */
.fracts .frgtpc{display:none!important}
html.pc .fracts .frgtpc:not([hidden]){display:flex!important}
html.pc .frmas .frgtm{display:none!important}
</style>`);
const gRL=on=>on?"★ <span>Ruta guardada<small>En Mis cosas · toca para quitarla</small></span>":"☆ <span>Guardar ruta<small>En Mis cosas, para encontrarla luego</small></span>";
const MES=typeof MESES!=="undefined"?MESES:[];
const cap=s=>s?s[0].toUpperCase()+s.slice(1):"";
const mk2=(k,L)=>{const s=MARKS[k]||"";return`<span class="mk" data-key="${esc(k)}"><button data-mk="hecha" aria-pressed="${s==="hecha"}" title="${L[0]}">✓ ${L[0]}</button><button data-mk="quiero" aria-pressed="${s==="quiero"}" title="${L[1]}">★ ${L[1]}</button></span>`};
// años desde la ruta (con el mes si se sabe)
function anos(y,m){if(!y)return 0;const n=new Date();return (n.getFullYear()+n.getMonth()/12)-(y+((m||6)-1)/12)}
function aviso(y,m){const a=anos(y,m);if(a<=5)return"";const o=a>10;
  return`<details class="frav ${o?"o":"y"}"><summary>${o?`⛔ Ruta de ${y}: información antigua, comprueba el estado antes de ir.`:`⚠️ Ruta de ${y}: el camino puede haber cambiado.`}</summary><p>No garantizamos el estado actual de caminos, pasos y señales: pueden haber cambiado desde que se hizo la ruta (argayos, cierres, vegetación…). Infórmate antes de ir.</p></details>`}
/* d = {dib (track dibujado: aviso naranja), grab, foto, quien, y, m, titulo, mk, de, km, dif, blog, seguir, trk, gRuta, gRutaOn, gTrack, gpx (11 dic: «⬇️ Descargar GPX» en Otras opciones, lo pidió Jonathan), share, llegar, perfil, cumbres:[{n,a,k}], otras, close} */
function pinta(d){
  const dat=[["Desnivel",d.de],["Bajada",d.ba],["Distancia",d.km],["Dificultad",d.dif]].filter(x=>x[1]);   // 15 dic 2026: «Bajada» del track (BertoXuan)
  const t=d.trk?"":" hidden";   // lo que depende del track (colaboradores: se enseña al llegar su track)
  return`${d.grab!=null?`<div class="grab"${d.grab}></div>`:""}${d.foto?`<div class="photo"><img src="${esc(d.foto)}" alt="" onerror="this.parentNode.remove()"></div>`:""}
  <div class="fru">
  <div class="frtop">${tipoHTML(d.blog?"ruta":"track",d.quien||"")}</div>   <!-- 20 nov: sin entrada de blog = «🧵 Track» (solo el recorrido, sin reportaje) -->
  <div class="sheet-head"><h2>${esc(d.titulo)}</h2><button class="x" aria-label="Cerrar" data-close${d.close||""}>×</button></div>
  ${d.mk||""}
  ${dat.length?`<div class="ficha" style="grid-template-columns:repeat(${dat.length},1fr)">${dat.map(([l,v])=>`<div><b>${esc(v)}</b><span>${l}</span></div>`).join("")}</div>`:""}
  ${d.dib?`<div class="frdib" role="note"><b>✏️ Track dibujado sobre el mapa · solo orientativo</b><p>No se grabó haciendo la ruta: se trazó después sobre el mapa y puede no coincidir con el camino real. No te fíes de él al 100 %: compáralo con el terreno, las señales y la descripción del blog.</p></div>`:""}${aviso(d.y,d.m)}
  <div class="fracts">${d.blog?`<a class="btn primary" href="${esc(d.blog)}" target="_blank" rel="noopener">📖 Leer en el blog</a>`:""}${d.seguir?`<button class="btn ghost frmapa" title="Guardar el mapa de la zona para ir sin cobertura">📥 Mapa</button>`:""}${d.seguir?`<button class="btn ghost frseg frtrk" ${d.seguir}${t}>▶ Seguir</button>`:`<span class="frsin" title="Esta ruta no tiene track para seguirla">Sin track</span>`}${d.gTrack?`<button class="btn ghost frseg frgtpc frtrk" ${d.gTrack}${t}>〰️ Guardar track</button>`:""}</div><button class="btn ghost frmasb" data-frmas aria-expanded="false">··· Otras opciones</button>
  <div class="frvel" data-frx hidden></div><div class="frmas" hidden><div class="ag"></div><div class="frmh"><h3>Otras opciones</h3><button class="frmx" data-frx aria-label="Cerrar">×</button></div>
    ${d.gRuta?`<button class="btn ghost" ${d.gRuta}>${gRL(d.gRutaOn)}</button>`:""}
    ${d.gTrack?`<button class="btn ghost frtrk frgtm" ${d.gTrack}${t}>〰️ <span>Guardar track<small>Copia en Mis cosas, para usar sin cobertura</small></span></button>`:""}
    ${d.gpx?`<button class="btn ghost frtrk" ${d.gpx}${t}>⬇️ <span>Descargar GPX<small>El archivo del track, para otra app, el GPS o el reloj</small></span></button>`:""}
    ${d.share?`<button class="btn ghost" ${d.share}>📤 Compartir</button>`:""}
    ${d.emb?`<button class="btn ghost frtrk" ${d.emb}${t}>🧩 <span>Incrustar en un blog o web<small>El mapa con el track, para pegarlo en una entrada</small></span></button>`:""}
    <a class="btn ghost frtrk frlleg"${d.llegar?` href="https://www.google.com/maps/dir/?api=1&destination=${d.llegar[0]},${d.llegar[1]}"`:""} target="_blank" rel="noopener"${d.llegar?"":" hidden"}>🚗 Cómo llegar al inicio</a>
  </div>
  <div class="frperf">${d.perfil||""}</div>
  ${d.cumbres&&d.cumbres.length?`<div class="sec frcum"><h3>${d.cumbres.length>1?"Cumbres de la ruta":"Cumbre de la ruta"}</h3>${d.cumbres.map(c=>`<div class="frc"><div class="n"><span>${esc(c.n)}</span>${c.a?`<em>${Number(c.a).toLocaleString("es-ES")} m</em>`:""}</div>${c.k?mk2(c.k,["Subida","Quiero subir"]):""}</div>`).join("")}</div>`:""}
  <div class="frotr">${d.otras?`<div class="sec"><h3>Otras rutas por la zona</h3>${d.otras}</div>`:""}</div>
  </div>`}
// 10 nov 2026: puntos del GPX de la ruta (g.w = [nombre, lat, lon, km, altura]): numerados en el perfil y en una lista; en el mapa mientras se mira la ficha
function conPuntos(g){let sv=profSVG(g);const w=g.w||[];if(!w.length)return sv;
  const W=600,H=190,pl=70,pb=34,pt=12,pr=8,pf=g.pf,X=pf[pf.length-1][0]||1,lo=Math.floor((g.mn-30)/50)*50,hi=Math.ceil((g.mx+30)/50)*50;
  const x=d=>pl+(W-pl-pr)*Math.min(d,X)/X,y=e=>pt+(H-pt-pb)*(1-(e-lo)/(hi-lo));
  const alt=k=>{let b=pf[0];for(const q of pf)if(Math.abs(q[0]-k)<Math.abs(b[0]-k))b=q;return b[1]};
  const c=w.map((q,i)=>{const cx=x(q[3]),cy=y(alt(q[3]));return`<g><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="9" fill="#e8711a" stroke="#fff" stroke-width="2"/><text x="${cx.toFixed(1)}" y="${(cy+4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${i+1}</text></g>`}).join("");
  const k=sv.lastIndexOf("</svg>");return sv.slice(0,k)+c+sv.slice(k)}
const puntosG=(g,id)=>g&&g.w&&g.w.length?`<div class="sec frwp" data-frw="${id}"><h3>Puntos del track (${g.w.length})</h3>${g.w.map((q,i)=>`<button class="frwr" data-frwi="${i}"><b>${i+1}</b>${q[6]&&window.WPI?`<i class="frwi">${WPI.svg(q[6],28)}</i>`:""}<span>${esc(q[0])}<small>km ${String(q[3]).replace(".",",")}${q[4]!=null?" · "+Number(q[4]).toLocaleString("es-ES")+" m":""}</small></span></button>`).join("")}</div>`:"";
const perfilHTML=(g,suyo)=>g&&g.pf&&g.pf.length?`<div class="sec"><h3>Perfil</h3>${conPuntos(g)}${window.PEND?PEND.leyenda():""}<p class="note" style="margin:4px 0 8px">${g.dib?`<span class="frdibn">✏️ Track dibujado, orientativo.</span> `:""}Según ${suyo?"su":"el"} track: ${fmtKm(g.km)} · +${Number(g.up).toLocaleString("es-ES")} m de subida${g.dn!=null?" · −"+Number(g.dn).toLocaleString("es-ES")+" m de bajada":""}${g.mx?" · punto más alto "+Number(g.mx).toLocaleString("es-ES")+" m":""}.</p></div>`:"";
// otras rutas por la zona: del grupo y de los colaboradores, a menos de 25 km de la salida
function otras(lat,lon,sinR,sinCo){const dk=(a,b,c,e)=>Math.hypot((a-c)*111.2,(b-e)*111.2*Math.cos(a*Math.PI/180));
  const ng=(typeof nearestRoutes==="function"?sortNear(nearestRoutes(lat,lon,3,sinR==null?-1:sinR)):[]).filter(x=>x.d<25);
  const RU=window.COLX&&COLX.rut?COLX.rut():[];
  const nc=RU.filter(x=>x!==sinCo&&x.lat!=null).map(x=>({r:x,d:dk(lat,lon,x.lat,x.lon)})).filter(x=>x.d<25).sort((a,b)=>a.d-b.d).slice(0,3);
  const sz=t=>String(t||"").split("|").pop().trim(),vis=new Set(),fila=(at,t,q,km,de,c)=>{const k=nrm(sz(t));if(vis.has(k))return"";vis.add(k);
    return`<button ${at}><span><b>${esc(sz(t))}</b><small><span style="color:${c};font-weight:700">${esc(q)}</span>${[km,de].filter(Boolean).map(x=>" · "+esc(x)).join("")}</small></span><span class="ch" aria-hidden="true">›</span></button>`};
  if(otras.yo)vis.add(nrm(sz(otras.yo)));otras.yo=null;
  const h=ng.map(x=>fila(`data-r="${x.r.id}"`,routeTitle(x.r),"Los de las Claras",x.r.km?fmtKm(x.r.km):"",(x.r.de?"+"+x.r.de.toLocaleString("es-ES")+" m":"")+(x.r.gx&&x.r.gx.dn?" · −"+x.r.gx.dn.toLocaleString("es-ES")+" m":""),"#c3262e")).join("")
    +nc.map(x=>fila(`data-frco="${x.r.ci}"`,x.r.c,x.r.co.n,x.r.km||"",x.r.de?(/^\+/.test(x.r.de)?x.r.de:"+"+x.r.de):"",x.r.co.c)).join("");
  return h?`<div class="frol">${h}</div>`:""}
const nrm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();

/* ---- rutas del grupo: routeBody (lo usa openRoute y la vista a pantalla completa) ---- */
routeBody=function(r){
  const pts=r.p.map(i=>P[i]);const st=r.gx&&r.gx.st?r.gx.st:[r.lat,r.lon];
  return pinta({foto:r.f!=null?`fotos/${r.f}.jpg`:"",quien:"Los de las Claras",y:r.y,m:r.m,titulo:routeTitle(r),
    mk:window.rMk?rMk(r):"",de:r.de?"+"+r.de.toLocaleString("es-ES")+" m":"",ba:r.gx&&r.gx.dn?"−"+r.gx.dn.toLocaleString("es-ES")+" m":"",km:r.km?fmtKm(r.km):"",dif:r.dl?DIFN[r.dl]:(r.dif||""),
    blog:r.u||"",seguir:r.gx?`data-follow="${r.id}"`:"",trk:!!r.gx,dib:!!(r.gx&&r.gx.dib),
    gRuta:r.u?`data-frgr="${r.id}"`:"",gRutaOn:!!(window.MTRUTA&&MTRUTA.es(r)),gTrack:r.gx?`data-frgt="${r.id}"`:"",gpx:r.gx?`data-gpx="${r.id}"`:"",share:r.u?`data-share="${r.id}"`:"",emb:r.gx?`data-fremb="${r.id}"`:"",
    llegar:r.gx&&r.gx.st?r.gx.st:null,perfil:r.gx?perfilHTML(r.gx)+puntosG(r.gx,r.id):"",
    cumbres:pts.filter(p=>p.a&&!p.x).sort((a,b)=>b.a-a.a).map(p=>({n:p.c,a:p.a,k:mkKey(p)})),
    otras:(otras.yo=routeTitle(r),otras(st[0],st[1],r.id,null))})};

/* ---- rutas de colaboradores (colab.js llama aquí) ---- */
window.FRUTA={pinta,perfilHTML,otras,coGuardada:(c,n)=>!!(MPI&&MPI.tracks().some(t=>t.src==="co"&&!t.bl&&t.co===c.id&&t.n===n)),
  blGuardada:(coid,u)=>!!(MPI&&MPI.tracks().some(t=>t.src==="co"&&t.bl&&t.co===coid&&t.u===u)),
  // cuando llega el track de un colaborador: Seguir, Guardar track, Cómo llegar, perfil y las otras rutas medidas desde su salida
  track(c,i,ll,g){const s=document.getElementById("sheet");if(!s||!s._cor||s._cor.c!==c||s._cor.i!==i||!s.querySelector(".fru"))return;
    s.querySelectorAll(".frtrk").forEach(x=>x.hidden=false);
    const a=s.querySelector(".frlleg");if(a&&ll&&ll.length)a.href=`https://www.google.com/maps/dir/?api=1&destination=${ll[0][0]},${ll[0][1]}`;
    const pf=s.querySelector(".frperf");if(pf&&!pf.children.length)pf.innerHTML=perfilHTML(g,true);
    try{const fi=s.querySelector(".fru .ficha");if(fi&&g&&g.dn&&!fi.querySelector("[data-fba]")){const n=fi.children.length,dv=document.createElement("div");dv.dataset.fba="";dv.innerHTML=`<b>−${g.dn.toLocaleString("es-ES")} m</b><span>Bajada</span>`;const de=[...fi.children].find(x=>/Desnivel/.test(x.textContent));de?de.after(dv):fi.prepend(dv);fi.style.gridTemplateColumns=`repeat(${n+1},1fr)`}}catch(e){}
    const o=s.querySelector(".frotr");if(o&&ll&&ll.length){otras.yo=c.r[i][0];const h=otras(ll[0][0],ll[0][1],null,window.COLX&&COLX.rutaItem?COLX.rutaItem(c,i):null);o.innerHTML=h?`<div class="sec"><h3>Otras rutas por la zona</h3>${h}</div>`:""}}};

// el menú se abre en su sitio (dentro de la ficha), para que sus botones funcionen igual que los de la ficha
let MENU=null;
function menu(f,abre){
  if(abre){if(!f)return;menu(null,false);const b=f.querySelector(".frmas"),v=f.querySelector(".frvel"),t=f.querySelector("[data-frmas]");if(!b||!v)return;
    v.hidden=false;b.hidden=false;if(t)t.setAttribute("aria-expanded",true);MENU={f,b,v,t};return}
  if(!MENU)return;const{b,v,t}=MENU;MENU=null;b.hidden=true;v.hidden=true;if(t)t.setAttribute("aria-expanded",false)}
const WPL=L.layerGroup();let WPID=null;
/* 2 ene 2027: los puntos añadidos con icono (q[6]) salen con su cartel; los del GPX, con su número */
const FRWMK=window.FRWMK=(q,i)=>q[6]&&window.WPI?`<div class="frwc">${WPI.svg(q[6])}</div>`:`<div class="frwk">${i+1}</div>`;
function wpMapa(){const s=document.getElementById("sheet"),b=s&&!s.hidden&&s.querySelector(".fru [data-frw]"),id=b?b.dataset.frw:null;
  if(id===WPID)return;WPID=id;WPL.clearLayers();if(id==null){WPL.remove();return}
  const g=(R[+id]||{}).gx;if(!g||!g.w)return;
  g.w.forEach((q,i)=>WPL.addLayer(L.marker([q[1],q[2]],{zIndexOffset:900,icon:L.divIcon({className:"",html:FRWMK(q,i),iconSize:[0,0]})}).bindTooltip(esc(q[0]),{permanent:true,direction:"right",offset:[12,0],className:"lbl mpl",interactive:false})));
  if(!map.hasLayer(WPL))WPL.addTo(map)}
{const s=document.getElementById("sheet");if(s)new MutationObserver(wpMapa).observe(s,{attributes:true,attributeFilter:["hidden"],childList:true})}
document.addEventListener("click",e=>{const b=e.target.closest(".frwp [data-frwi]");if(!b)return;const id=b.closest("[data-frw]").dataset.frw,q=((R[+id]||{}).gx||{}).w[+b.dataset.frwi];
  if(q){map.setView([q[1],q[2]],Math.max(map.getZoom(),15));const s=document.getElementById("sheet");if(s&&s.classList.contains("full"))s.classList.remove("full")}});
/* ---- 10 nov 2026: «🗺 Ver en el mapa» en la ficha a pantalla completa (la que se abre desde las listas de Explorar) ----
   Pasa al mapa con esa ruta, deja la ficha minimizada abajo y pone arriba «← Volver a la lista» (también vale el «atrás» del móvil). */
document.head.insertAdjacentHTML("beforeend",`<style>
#ov .frovm{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;margin:8px 0 4px;font-size:17px;font-weight:800}
#ov .fru~.actions{display:none}
.frvolver{position:absolute;top:68px;left:8px;z-index:40;min-height:46px;padding:0 16px;border-radius:999px;border:0;background:var(--ink);color:var(--paper,#fff);font:700 16px/1 inherit;font-family:inherit;box-shadow:0 2px 10px rgba(0,0,0,.3);cursor:pointer}
</style>`);
{const ov=document.getElementById("ov");if(ov)new MutationObserver(()=>{const f=ov.querySelector(".fru");if(!f||f.querySelector(".frovm"))return;
  const b=f.querySelector("[data-frgr],[data-share],[data-frgt]");if(!b)return;const id=b.dataset.frgr||b.dataset.share||b.dataset.frgt;
  const h=f.querySelector(".sheet-head");if(h)h.insertAdjacentHTML("afterend",`<button class="btn primary frovm" data-frovmap="${id}">🗺 Ver en el mapa</button>`)}).observe(ov,{childList:true,subtree:true})}
let VOLVER=null;
function quitaVolver(){if(VOLVER){VOLVER.btn.remove();VOLVER=null}}
window.FRVOLVER=()=>{if(!VOLVER)return false;const v=VOLVER;quitaVolver();const s=document.getElementById("sheet");
  if(s&&!s.hidden){const x=s.querySelector(".sheet-head [data-close],[data-close]");if(x)x.click();else s.hidden=true}
  if(typeof showView==="function")showView(v.view);setTimeout(()=>{try{const el=document.getElementById("v-"+v.view);if(el)el.scrollTop=v.y;window.scrollTo(0,v.wy)}catch(e){}},60);return true};
{const s=document.getElementById("sheet");if(s)new MutationObserver(()=>{if(!VOLVER)return;
  const g=s.querySelector(".grab[data-route]");if(s.hidden||!g||g.dataset.route!==String(VOLVER.id))quitaVolver()}).observe(s,{attributes:true,attributeFilter:["hidden"],childList:true})}
document.addEventListener("click",e=>{const vm=e.target.closest("[data-frovmap]");if(!vm)return;e.preventDefault();e.stopPropagation();
  const id=+vm.dataset.frovmap,r=R[id];if(!r)return;
  const vv=[...document.querySelectorAll(".view")].find(x=>!x.hidden&&x.id!=="v-mapa"&&x.offsetParent!==null);
  const view=vv?vv.id.replace(/^v-/,""):"rutas",y=vv?vv.scrollTop:0,wy=window.scrollY;
  if(typeof ovCloseAll==="function")ovCloseAll();
  setTimeout(()=>{if(typeof showView==="function")showView("mapa");openRoute(id);
    setTimeout(()=>{try{const ln=r.gx&&r.gx.ln;if(ln&&ln.length>1)map.fitBounds(L.latLngBounds(ln.map(q=>[q[0],q[1]])),{padding:[40,40]});else map.setView([r.lat,r.lon],13)}catch(er){}
      if(window.FICHAMIN)FICHAMIN.min();
      quitaVolver();const btn=document.createElement("button");btn.className="frvolver";btn.textContent="← Volver a la lista";btn.addEventListener("click",()=>FRVOLVER());
      document.getElementById("v-mapa").appendChild(btn);VOLVER={id,view,y,wy,btn}},350)},120)},true);
/* ---- botones ---- */
document.addEventListener("click",e=>{
  const eb=e.target.closest("[data-fremb],[data-fremc]");if(eb&&window.INCRUSTA){menu(null,false);
    if(eb.dataset.fremb!=null){const r=R[+eb.dataset.fremb];if(r)INCRUSTA.ruta(r)}else INCRUSTA.co(eb.dataset.fremc,eb.dataset.n);return}
  const m=e.target.closest("[data-frmas]");if(m){menu(m.closest(".fru"),true);return}
  if(e.target.closest("[data-frx]")){menu(null,false);return}
  // al elegir una opción, el menú se cierra
  if(e.target.closest(".frmas>.btn"))setTimeout(()=>menu(null,false),250);
  const oc=e.target.closest(".fru [data-frco]");if(oc&&window.COLX){e.stopPropagation();const ci=+oc.dataset.frco;
    // 24 nov 2026: las de un punto enlazado a su blog (Caleyando con Cienfuegos) no son rutas con track: se abre la ficha de la entrada, o la del punto
    if(!COLX.abrirRuta(ci)){const it=COLX.todo()[ci];if(!(it&&it.pp&&it.pp[4]&&it.co&&window.ABREBLOG&&ABREBLOG(it.co.id,it.pp[4])))COLX.open(ci)}return}
  // ☆ Guardar ruta (grupo)
  const gr=e.target.closest("[data-frgr]");if(gr){e.preventDefault();const r=R[+gr.dataset.frgr];if(!r||!window.MTRUTA)return;
    const go=()=>{const on=MTRUTA.alterna(r);gr.innerHTML=gRL(on);toast(on?"Ruta guardada en Mis cosas":"Quitada de Mis cosas")};
    if(window.cuentaOk&&!cuentaOk(go,"tracks"))return;go();return}
  // 〰️ Guardar track (grupo): copia como track tuyo
  const gt=e.target.closest("[data-frgt]");if(gt){e.preventDefault();const r=R[+gt.dataset.frgt];if(!r||!MPI)return;
    const go=()=>(window.loadTracks?loadTracks():Promise.resolve(true)).then(()=>{const ln=r.gx&&r.gx.ln;if(!ln||ln.length<2){toast("No tengo el track de esta ruta");return}
      const n=routeTitle(r);if(MPI.tracks().some(t=>t.n===n&&t.src==="gpx")){toast("Ese track ya lo tenías en Mis cosas");return}
      const o={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),n,km:r.gx.km,up:r.gx.up,dn:r.gx.dn,pts:ln.map(q=>q.slice()),src:"gpx",f:new Date().toISOString()};
      if(r.gx.w&&r.gx.w.length)o.w=r.gx.w.map((q,i)=>({id:"w"+i,n:q[0],lat:q[1],lon:q[2],a:q[4],ic:q[6]||"otro"}));
      MPI.saveTracks([...MPI.tracks(),o]);toast("Track guardado en Mis cosas")});
    if(window.cuentaOk&&!cuentaOk(go,"tracks"))return;go();return}
  // ☆ Guardar ruta (colaborador): en Mis cosas como RUTA, con su recorrido dentro
  const gc=e.target.closest("[data-frgrc]");if(gc){e.preventDefault();const s=document.getElementById("sheet"),k=s&&s._cor;if(!k||!MPI||!window.COLX)return;
    const c=k.c,i=k.i,q=c.r[i],n=q[0];
    const go=()=>{const ya=MPI.tracks().find(t=>t.src==="co"&&t.co===c.id&&t.n===n);
      if(ya){MPI.saveTracks(MPI.tracks().filter(t=>t!==ya));gc.innerHTML=gRL(false);toast("Quitada de Mis cosas");return}
      COLX.ln(c,i).then(ll=>{const o={id:"co-"+Date.now().toString(36),src:"co",co:c.id,n,km:parseFloat(String(q[3]||"").replace(",","."))||null,u:q[7]||"",f:new Date().toISOString()};
        if(ll&&ll.length>1){o.pts=ll.map(p=>p.slice());if(MPI.desn)MPI.desn(o)}
        MPI.saveTracks([...MPI.tracks(),o]);gc.innerHTML=gRL(true);toast("Ruta guardada en Mis cosas")})};
    if(window.cuentaOk&&!cuentaOk(go,"tracks"))return;go();return}
  // ☆ Guardar ruta (entrada de blog sin track, 23 nov 2026): en Mis cosas como RUTA; al abrirla sale su ficha
  const gb=e.target.closest("[data-frgrb]");if(gb){e.preventDefault();const s=document.getElementById("sheet"),b=s&&s._blg;if(!b||!b.co||!MPI)return;
    const go=()=>{const ya=MPI.tracks().find(t=>t.src==="co"&&t.bl&&t.co===b.co.id&&t.u===b.u);
      if(ya){MPI.saveTracks(MPI.tracks().filter(t=>t!==ya));gb.innerHTML=gRL(false);toast("Quitada de Mis cosas");return}
      MPI.saveTracks([...MPI.tracks(),{id:"cob-"+Date.now().toString(36),src:"co",bl:1,co:b.co.id,n:b.t,u:b.u,f:new Date().toISOString()}]);gb.innerHTML=gRL(true);toast("Ruta guardada en Mis cosas")};
    if(window.cuentaOk&&!cuentaOk(go,"tracks"))return;go();return}
  // 📤 Compartir una entrada de blog sin track
  const sh=e.target.closest("[data-frshu]");if(sh){e.preventDefault();const u=sh.dataset.frshu,t=sh.dataset.frsht||"";
    (async()=>{try{if(navigator.share){await navigator.share({title:t,text:"🥾 "+t,url:u});return}}catch(er){if(er&&er.name==="AbortError")return}
      try{await navigator.clipboard.writeText(t+"\n"+u);toast("Enlace copiado")}catch(er){window.open("https://wa.me/?text="+encodeURIComponent(t+"\n"+u),"_blank","noopener")}})();return}
},true);
// al abrir una ruta desde una cumbre, openRoute mete las marcas de la cumbre bajo el título: en esta ficha no van
{const s=document.getElementById("sheet");if(s)new MutationObserver(()=>{if(!s.querySelector(".fru"))return;s.querySelectorAll(":scope>.mkblock,.fru>.mkblock:not(.rmk)").forEach(x=>x.remove())}).observe(s,{childList:true,subtree:true});
  new MutationObserver(()=>{if(MENU&&(s.hidden||!MENU.f.isConnected))menu(null,false)}).observe(s,{attributes:true,attributeFilter:["hidden"],childList:true})}
})();

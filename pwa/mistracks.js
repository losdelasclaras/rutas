/* ---------- Mis tracks (pestaña Lugares): tracks cargados (GPX/KML) y tracks de rutas del blog guardados ----------
   Cada uno se puede seguir con el GPS, descargar en GPX, renombrar y quitar. Se sincronizan con «Entrar con Google». */
(function(){
const MPI=window.MISPUNTOS;
const T=()=>MPI.tracks();
document.head.insertAdjacentHTML("beforeend",`<style>
.mtfil,.mpfil{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}.mtfil button{border:1px solid var(--edge);background:var(--card);color:var(--ink);border-radius:999px;padding:7px 12px;font-weight:700;font-size:14px;cursor:pointer}
.mtfil button[aria-pressed=true]{background:var(--ink);color:var(--card);border-color:var(--ink)}.mtfil small{opacity:.7}
.mpq{width:100%;box-sizing:border-box;border:1px solid var(--edge);border-radius:10px;padding:10px 12px;font:inherit;font-size:16px;background:var(--card);color:var(--ink);margin:2px 0 4px}
.est{display:inline-block;margin-top:3px;font-size:12px;font-weight:700;border-radius:999px;padding:2px 8px}.est.h{background:#e3f1e6;color:#1f6b32}.est.p{background:#fdf0d8;color:#8a4b00}
.estbox{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0 10px}.rest{display:flex;gap:6px;flex-wrap:wrap;width:100%}.rest .btn.on{background:var(--ink);color:var(--card);border-color:var(--ink)}
.estbox .mpb.on{background:var(--ink);color:var(--card);border-color:var(--ink)}
.estbox input[type=date]{border:1px solid var(--edge);border-radius:8px;padding:6px;font:inherit;background:var(--card);color:var(--ink)}
</style>`);
const box=document.createElement("div");box.className="mpbox";box.id="mtbox";
document.getElementById("mpbox").after(box);
const routeOf=t=>t&&t.src==="blog"?R.find(r=>r.u===t.u):null;
const blogId=r=>"b-"+String(r.u).replace(/^https?:\/\/[^/]+\//,"").replace(/\.html$/,"").replace(/[^a-z0-9]+/gi,"-").slice(-90);
const savedOf=r=>T().find(t=>t.src==="blog"&&t.u===r.u);
const fmtF=f=>{try{return new Date(f).toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"})}catch(e){return""}};
function datos(t){const r=routeOf(t),g=r&&r.gx;return{km:t.km||(g&&g.km)||0,up:t.up!=null?t.up:g?g.up:null,dn:t.dn!=null?t.dn:g?g.dn:null}}
const kmTxt=v=>v?v.toLocaleString("es-ES",{maximumFractionDigits:1})+" km":"";

// filtro (todos / pendientes / hechos) y búsqueda: la lista se repinta sin tocar el buscador
let FIL=store.get("ldc-mtfil","todos"),QT="";
const nk2=v=>String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const estado=t=>t.est==="hecho"?`<span class="est h">✓ Hecho${t.fh?" "+fmtF(t.fh):""}</span>`:t.est==="pend"?`<span class="est p">★ Pendiente</span>`:"";
function filas(){const all=T().slice().sort((a,b)=>(b.f||"").localeCompare(a.f||""));
  const ts=all.filter(t=>(FIL==="todos"||(FIL==="hecho"?t.est==="hecho":t.est==="pend"))&&(!QT||nk2(t.n).includes(QT)));
  if(!ts.length)return`<p class="note" style="margin:10px 2px">${all.length?"Ningún track con ese filtro o búsqueda.":""}</p>`;
  return ts.map(t=>{const d=datos(t);return`<div class="mprow" data-mtopen="${esc(t.id)}"><span class="e">${t.src==="blog"||t.src==="co"?"📘":t.src==="dib"?"✏️":"〰️"}</span><span><b>${esc(t.n)}</b><small>${[kmTxt(d.km),d.up!=null?"+"+d.up.toLocaleString("es-ES")+" m"+(d.dn!=null?" / −"+d.dn.toLocaleString("es-ES")+" m":""):"",t.src==="blog"?"Del blog":"Cargado",t.c?"📁 "+esc(t.c):""].filter(Boolean).join(" · ")}</small>${estado(t)}</span><span class="rbs"><button class="rb" data-mtred="${esc(t.id)}" aria-label="Cambiar nombre"><svg class="trs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button><button class="rb dan" data-mtrdel="${esc(t.id)}" aria-label="Quitar"><svg class="trs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button></span></div>`}).join("")}
function render(){const all=T(),nh=all.filter(t=>t.est==="hecho").length,np=all.filter(t=>t.est==="pend").length;
  if(!box.querySelector("#mtlist")||box.dataset.n!==String(all.length>0)){
    box.dataset.n=String(all.length>0);
    box.innerHTML=`<h2>🧵 Mis tracks</h2>
    ${all.length?"":`<p class="note">Guarda aquí tracks de otras personas (GPX o KML: de Wikiloc, de un amigo…) y los de las rutas del blog que te interesen, con <b>☆ Guardar en mis tracks</b> en la ficha de la ruta. Desde aquí puedes seguirlos con el GPS.</p>`}
    <div class="mpacts" style="margin:6px 0 8px"><button class="mpb" data-mtx="imp">⬆️ Cargar GPX/KML</button></div>
    ${all.length?`<div class="mtfil" id="mtfil"></div><input class="mpq" id="mtq" type="search" placeholder="Buscar en mis tracks…" autocomplete="off">`:""}
    <div id="mtlist"></div>`;
    const q=box.querySelector("#mtq");if(q){q.value=QT;q.addEventListener("input",()=>{QT=nk2(q.value.trim());box.querySelector("#mtlist").innerHTML=filas()})}}
  const f=box.querySelector("#mtfil");if(f)f.innerHTML=[["todos","Todos",all.length],["pend","★ Pendientes",np],["hecho","✓ Hechos",nh]].map(([k,n,c])=>`<button data-mtf="${k}" aria-pressed="${FIL===k}">${n} <small>${c}</small></button>`).join("");
  box.querySelector("#mtlist").innerHTML=filas()}
box.addEventListener("click",e=>{if(e.target.closest('[data-mtx="imp"]')){MPI.importar();return}
  const fb=e.target.closest("[data-mtf]");if(fb){FIL=fb.dataset.mtf;store.set("ldc-mtfil",FIL);render();return}
  const re=e.target.closest("[data-mtred]");if(re){renombrar(re.dataset.mtred);return}
  const rd=e.target.closest("[data-mtrdel]");if(rd){if(rd.dataset.sure!=="1"){rd.dataset.sure="1";rd.classList.add("sure");rd.innerHTML="¿Seguro?";setTimeout(()=>{if(rd.isConnected){rd.dataset.sure="";rd.classList.remove("sure");rd.innerHTML='<svg class="trs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>'}},4000);return}
    borraFotos(rd.dataset.mtrdel);MPI.saveTracks(T().filter(x=>String(x.id)!==rd.dataset.mtrdel));toast("Quitado de Mis tracks");return}
  const o=e.target.closest("[data-mtopen]");if(o)open(o.dataset.mtopen,true)});

/* perfil a partir de los puntos (para los cargados) */
// 23 nov 2026: si al track grabado le faltan alturas en algunos puntos (el GPS no la dio), el perfil sale ya con las del GPS
// rellenando los huecos con los puntos de al lado; cuando llegan las del mapa del terreno, se repinta con esas
function conAlt(p){if(!p||p.length<2)return null;if(p.every(x=>x[2]!=null))return p;
  const k=[];p.forEach((x,i)=>{if(x[2]!=null&&isFinite(x[2]))k.push(i)});if(k.length<2||k.length<p.length*.5)return null;
  let a=0;return p.map((x,i)=>{if(x[2]!=null)return x;while(a<k.length-2&&k[a+1]<i)a++;const i0=k[a],i1=k[a+1];
    const v=i<=i0?p[i0][2]:i>=i1?p[i1][2]:p[i0][2]+(p[i1][2]-p[i0][2])*(i-i0)/(i1-i0);return[x[0],x[1],Math.round(v)]})}
function perfil(t){const r=routeOf(t);if(r&&r.gx&&r.gx.pf&&r.gx.pf.length)return profSVG(r.gx);
  const p=conAlt(t.pts);if(!p)return"";
  const dm=(a,b)=>{const R0=6371,k=Math.PI/180,dl=(b[0]-a[0])*k,dn=(b[1]-a[1])*k,h=Math.sin(dl/2)**2+Math.cos(a[0]*k)*Math.cos(b[0]*k)*Math.sin(dn/2)**2;return 2*R0*Math.asin(Math.sqrt(h))};
  let c=0;const all=[[0,p[0][2]]];for(let i=1;i<p.length;i++){c+=dm(p[i-1],p[i]);all.push([c,p[i][2]])}
  const f=t.km&&c?t.km/c:1,step=Math.max(1,Math.floor(all.length/120)),pf=[];for(let i=0;i<all.length;i+=step)pf.push([Math.round(all[i][0]*f*100)/100,all[i][1]]);pf.push([Math.round(c*f*100)/100,all[all.length-1][1]]);
  const g={pf,mn:t.mn!=null?t.mn:Math.min(...pf.map(x=>x[1])),mx:t.mx!=null?t.mx:Math.max(...pf.map(x=>x[1])),km:t.km};
  return conPuntos(profSVG(g),t,g)}
/* 8 nov 2026: los puntos de la grabación en el perfil, en su km y a su altura (mismas medidas que profSVG) */
function conPuntos(svg,t,g){if(!(t.w||[]).length||!MPI.kmW)return svg;const W=600,H=190,pl=70,pb=34,pt=12,pr=8,X=g.pf[g.pf.length-1][0]||1,lo=Math.floor((g.mn-30)/50)*50,hi=Math.ceil((g.mx+30)/50)*50;
  const em=k=>k==="cumbre"?"⛰️":MPI.ico(k)[1];
  const m=t.w.map(w=>{const q=MPI.kmW(t,w);if(!q||q.lejos||q.a==null)return"";const x=pl+(W-pl-pr)*Math.min(q.km,X)/X,y=pt+(H-pt-pb)*(1-(q.a-lo)/(hi-lo));
    return`<g class="wpp" data-wp="${esc(w.id)}" style="cursor:pointer"><line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y.toFixed(1)}" y2="${H-pb}" stroke="#e8711a" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="#fff" stroke="#e8711a" stroke-width="2.5"/><text x="${x.toFixed(1)}" y="${(y+5.5).toFixed(1)}" text-anchor="middle" font-size="15">${em(w.ic)}</text><title>${esc(w.n)}</title></g>`}).join("");
  return svg.replace(/<\/svg>$/,m+"</svg>")}
/* ficha de un punto de la grabación */
const kmF=v=>"km "+v.toLocaleString("es-ES",{minimumFractionDigits:1,maximumFractionDigits:1});
/* 7 dic 2026: las fotos de un track, a la vista: tira «📷 Fotos (N)» arriba de la ficha (tocar → la foto en grande en su punto) */
function tiraFotos(t){const ws=(t.w||[]).filter(w=>w.fo);if(!ws.length)return"";
  return`<div class="ftira"><b>📷 Fotos (${ws.length})</b><div>${ws.map(w=>`<button data-wpopen="${esc(w.id)}" data-t="${esc(t.id)}" title="${esc(w.n)}"><span class="wpf" data-wpfoto="${esc(w.id)}"></span></button>`).join("")}</div></div>`}
document.head.insertAdjacentHTML("beforeend",`<style>.ftira{margin:6px 0 10px}.ftira>b{display:block;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
.ftira>div{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.ftira button{flex:none;width:84px;height:84px;padding:0;border:0;border-radius:12px;overflow:hidden;background:var(--edge);cursor:pointer}
.ftira .wpf,.ftira img{display:block;width:100%;height:100%;object-fit:cover}.ftira .wpe{display:grid;place-items:center;width:100%;height:100%;font-size:30px}</style>`);
const ADMV=["losdelasclaras@gmail.com","jcrespopazos@gmail.com"],esAdmV=()=>{try{const u=window.LDCFB&&LDCFB.user&&LDCFB.user();return!!(u&&u.email&&ADMV.includes(u.email.toLowerCase()))}catch(e){return false}};
function puntosHTML(t){const ws=t.w||[];if(!ws.length)return"";
  return`<h3 style="font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:14px 0 4px">📍 Puntos del recorrido (${ws.length})</h3><div class="wplist">${ws.map(w=>{const q=MPI.kmW&&MPI.kmW(t,w);
    return`<button class="wprow" data-wpopen="${esc(w.id)}" data-t="${esc(t.id)}">${w.fo?`<span class="wpf" data-wpfoto="${esc(w.id)}"></span>`:`<span class="wpe">${MPI.emo(w.ic)}</span>`}<span class="wpt"><b>${esc(w.n)}</b><small>${[q?kmF(q.km):"",q&&q.a!=null?Math.round(q.a).toLocaleString("es-ES")+" m":"",w.t?hora(w.t):""].filter(Boolean).join(" · ")}</small></span></button>`}).join("")}</div>`}
async function fotos(el){for(const s of el.querySelectorAll("[data-wpfoto]")){const j=await MPI.fotoGet(s.dataset.wpfoto);if(j&&s.isConnected)s.innerHTML=`<img src="${j}" alt="">`;else if(s.isConnected){s.className="wpe";s.textContent="📷"}}}
/* Añadir un punto al track (16 dic 2026): se queda el zoom; aviso arriba con «Cancelar»; «Atrás» o Cancelar vuelven a
   «Más opciones» del track; si tocas lejos de la línea, sigue esperando (no se sale). */
let ADDW=null;
function addPuntoFin(volver){if(!ADDW)return false;const a=ADDW;ADDW=null;try{map.off("click",a.h)}catch(e){}try{a.bar.remove()}catch(e){}if(volver)open(a.t.id,false,"mas");return true}
window.ADDWCANCEL=()=>addPuntoFin(true);
function addPunto(t,p){addPuntoFin(false);
  sheet.hidden=true;if(typeof showView==="function")showView("mapa");
  const bar=document.createElement("div");bar.className="addwbar";bar.innerHTML=`<span>📍 Toca en el recorrido donde quieres el punto</span><button type="button">✓ Terminar</button>`;   // 2 ene 2027: se pueden añadir varios seguidos
  bar.querySelector("button").onclick=ev=>{ev.stopPropagation();addPuntoFin(true)};document.body.appendChild(bar);
  if(!document.getElementById("addwcss")){const st=document.createElement("style");st.id="addwcss";st.textContent=".addwbar{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 120px);transform:translateX(-50%);z-index:1400;display:flex;align-items:center;gap:10px;background:#091e5c;color:#fff;padding:10px 10px 10px 16px;border-radius:16px;box-shadow:0 6px 20px rgba(0,0,0,.35);font-size:16px;font-weight:600;max-width:calc(100vw - 24px)}.addwbar button{background:#fff;color:#091e5c;border:0;border-radius:12px;padding:9px 12px;font-weight:700;font-size:15px;white-space:nowrap}";document.head.appendChild(st)}
  // al cerrar la ficha se quitaba también la línea del track (y no había dónde tocar): se vuelve a pintar; el zoom se queda como estaba
  setTimeout(()=>{if(MPI.foco)MPI.foco(t);try{const bb=L.latLngBounds(p.map(q=>[q[0],q[1]]));if(!map.getBounds().intersects(bb))map.fitBounds(bb,{padding:[40,40]})}catch(er){}},60);
  const h=async ev=>{if(!ADDW)return;const la=ev.latlng.lat,lo=ev.latlng.lng;let b=1e18,bq=null;for(const q of p){const k=map.distance([q[0],q[1]],[la,lo]);if(k<b){b=k;bq=q}}
    if(!bq||b>300){toast("Eso queda lejos del recorrido. Toca sobre la línea.",4000);return}
    /* 2 ene 2027 (Jonathan): nombre + icono propio en una ventana; el mapa se queda donde está y se sigue en modo «añadir punto» hasta «✓ Terminar» */
    if(ADDW.ocupado)return;ADDW.ocupado=1;
    const rr=window.WPI&&WPI.pide?await WPI.pide({tit:"📍 Punto en «"+t.n+"»"}):(()=>{const n=prompt("Nombre del punto (fuente, collado, mirador…)","");return n&&n.trim()?{n:n.trim(),ic:"otro"}:null})();
    if(ADDW)ADDW.ocupado=0;if(!rr)return;
    const id=MPI.nid();cambiaW(t.id,y=>{y.w=y.w||[];y.w.push({id,n:rr.n.slice(0,80),ic:rr.ic||"otro",nota:"",lat:Math.round(bq[0]*1e5)/1e5,lon:Math.round(bq[1]*1e5)/1e5})});
    if(MPI.foco)MPI.foco(T().find(x=>String(x.id)===String(t.id)));toast("📍 «"+rr.n+"» añadido. Toca otro sitio o «✓ Terminar». La foto se pone tocando el punto.",5000)};
  const nv=document.querySelector("nav.tabs");if(nv)nv.addEventListener("click",()=>addPuntoFin(false),{once:true});   // si te vas a otra pestaña, se cancela sin más
  ADDW={t,h,bar};setTimeout(()=>{if(ADDW&&ADDW.h===h)map.on("click",h)},300)}
/* 17 dic 2026: al tocar justo encima de la línea del track, la línea se quedaba el toque (abría la ficha del track) y no se añadía el punto */
window.ADDWCLICK=e=>{if(!ADDW||!e||!e.latlng)return false;ADDW.h(e);return true};
function punto(tid,pid){const t=T().find(x=>String(x.id)===String(tid)),w=t&&(t.w||[]).find(x=>x.id===pid);if(!t||!w)return;
  if(typeof showView==="function")showView("mapa");const q=MPI.kmW&&MPI.kmW(t,w);
  MPI.show(`${tipoHTML("punto","de «"+t.n+"»")}<div class="sheet-head"><h2>${MPI.emo(w.ic)} ${esc(w.n)}</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
  <div class="meta"><span class="tag">Punto de «${esc(t.n)}»</span>${q?`<span class="tag">${kmF(q.km)}</span>`:""}${q&&q.a!=null?`<span class="tag alt">${Math.round(q.a).toLocaleString("es-ES")} m</span>`:""}${w.t?`<span class="tag">${hora(w.t)}</span>`:""}</div>
  ${w.fo?`<div data-wpbig="${esc(w.id)}" style="min-height:40px"></div>`:""}
  ${w.nota?`<p class="desc" style="white-space:pre-wrap">${esc(w.nota)}</p>`:""}
  <div class="topacts"><button class="btn primary" data-mtback="${esc(t.id)}">← Ver el recorrido</button><a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${w.lat},${w.lon}">🚗 Cómo llegar</a></div>
  <div class="mpacts"><label class="mpb" style="cursor:pointer">📷 ${w.fo?"Cambiar la foto":"Poner una foto"}<input type="file" accept="image/*" data-wpfoto-sube="${esc(w.id)}" data-t="${esc(t.id)}" hidden></label><button class="mpb" data-wpfoto-url="${esc(w.id)}" data-t="${esc(t.id)}">🔗 Foto desde un enlace</button><button class="mpb" data-wpedit="${esc(w.id)}" data-t="${esc(t.id)}">✏️ Cambiar nombre, icono o nota</button><button class="mpb dan" data-wpdel="${esc(w.id)}" data-t="${esc(t.id)}">Quitar este punto</button></div>
  <p class="note">${w.lat.toFixed(5)}, ${w.lon.toFixed(5)}</p>`);
  sheet._mt=t.id;sheet._wp=w.id;
  const b=sheet.querySelector("[data-wpbig]");if(b)MPI.fotoGet(w.id).then(j=>{if(j&&b.isConnected)b.innerHTML=`<img src="${j}" alt="" style="width:100%;max-height:320px;object-fit:cover;border-radius:12px;display:block;margin:4px 0 10px;cursor:zoom-in" data-fotobig>`;else b.remove()});
  map.flyTo([w.lat,w.lon],Math.max(map.getZoom(),15))}
const cambiaW=(tid,f)=>MPI.saveTracks(T().map(x=>{if(String(x.id)!==String(tid))return x;const y={...x,w:(x.w||[]).map(w=>({...w}))};f(y);return y}));

function encuadra(t){const p=MPI.ptsOf(t);if(!p){if(window.loadTracks)loadTracks().then(ok=>{if(ok&&MPI.ptsOf(t))encuadra(t)});return}
  const b=L.latLngBounds(p.map(x=>[x[0],x[1]]));const wide=innerWidth>=860;
  map.fitBounds(b,{paddingTopLeft:[30,90],paddingBottomRight:wide?[480,30]:[30,Math.round(innerHeight*0.5)],maxZoom:15})}
/* 8 nov 2026: «👁 Solo verlo»: se cierra la ficha y el mapa enseña el track entero, con una etiqueta para volver a la ficha */
const quitaPill=()=>{};
function soloVer(t){if(window.SOLOVER)SOLOVER.on({n:t.n,pts:MPI.ptsOf(t)||[],w:t.w},()=>open(t.id,false))}
/* 9 nov 2026: ficha del track más sencilla. Arriba solo distancia y desnivel; botones ▶ Seguir · 👁 Solo ver · 📊 Datos · ··· Más opciones.
   «Datos» enseña los números grandes como el panel de Grabar, y debajo el perfil, los puntos y el tiempo.
   «Más opciones»: compartir (GPX o enlace), cómo llegar al inicio y el resto (ruta del blog, carpeta, nombre, quitar). */
const H3=t=>`<h3 style="font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:14px 0 4px">${t}</h3>`;
const trs=`<svg class="trs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>`;
function grande(t,d){const m=t.tm,mv=m&&window.MISPUNTOS&&MISPUNTOS.movDe?MISPUNTOS.movDe(t):null,tie=m&&m.b>m.a?hm(mv!=null?mv:(m.m||(m.b-m.a)/1000)):d.km?"≈ "+hm((Math.max(d.km/4,(d.up||0)/400)+Math.min(d.km/4,(d.up||0)/400)/2)*3600):"—";
  return`<div class="tgr"><span><b>${tie}</b><small>${m&&m.b>m.a?"en movimiento":"tiempo estimado"}</small></span><span><b>${d.km?d.km.toLocaleString("es-ES",{minimumFractionDigits:2,maximumFractionDigits:2}):"—"}</b><small>km</small></span><span><b>${d.up!=null?"+"+d.up.toLocaleString("es-ES"):"—"}</b><small>m de subida</small></span>${d.dn!=null?`<span><b>−${d.dn.toLocaleString("es-ES")}</b><small>m de bajada</small></span>`:""}</div>`}
function open(id,fit,vista){const t=T().find(x=>String(x.id)===String(id));if(!t)return;quitaPill();
  // 9 nov 2026: una ruta de colaborador guardada abre su ficha de ruta (si no se encuentra, se ve como track)
  if(t.src==="co"&&t.bl&&!vista&&window.ABREBLOG){if(typeof showView==="function")showView("mapa");if(ABREBLOG(t.co,t.u))return;window.open(t.u,"_blank","noopener");return}
  if(t.src==="co"&&window.COLX&&!vista){const x=COLX.todo().find(x=>x.rr!=null&&x.co.id===t.co&&x.co.r[x.rr][0]===t.n);if(x){if(typeof showView==="function")showView("mapa");COLX.abrirRuta(x.ci);return}}
  if(t.src!=="blog"&&t.pts&&t.pts.length>1&&!(t.dv>=2)&&t.pts.every(x=>x[2]!=null)){MPI.desn(t);MPI.saveTracks(T().slice())}
  if(typeof showView==="function")showView("mapa");
  if(MPI.foco)MPI.foco(t);   // 10 nov 2026: solo este track (con sus puntos); la capa «Mis tracks» se queda como esté
  const r=routeOf(t),d=datos(t),p=MPI.ptsOf(t)||(r&&r.gx&&r.gx.st?[r.gx.st]:null),ie=esc(t.id),off=window.OFFLINE&&OFFLINE.has(r?r.u:"mt:"+t.id);
  const cab=`${r?tipoHTML("ruta","Guardada · Los de las Claras"):tipoHTML("track",t.src==="grab"?"Tuyo · grabado":t.src==="dib"?"Tuyo · dibujado":"Tuyo")}<div class="sheet-head"><h2>${esc(t.n)}</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>`,volver=`<button class="btn ghost tvol" data-mtback="${ie}">← Volver</button>`;
  let h;
  if(vista==="datos"){   // 9 nov 2026: solo la cuadrícula de datos, el perfil y los puntos (sin la franja grande ni el tiempo)
    h=cab+volver+`<div class="tdat">`+datosHTML(t,d)+(t.bar&&esAdmV()?`<p class="note">🧪 <b>Barómetro (prueba): +${t.bar.u3} m</b> de subida · con margen 2 m: +${t.bar.u2} · 5 m: +${t.bar.u5}</p>`:"")+perfil(t)+puntosHTML(t)+
      (!r&&t.pts&&t.pts.some(x=>x[2]==null)&&!conAlt(t.pts)?`<p class="note">${navigator.onLine?"Todavía no tiene las alturas del terreno, así que el desnivel es aproximado (del GPS).":"Este track no trae alturas; se calcularán cuando haya conexión."}</p>${navigator.onLine?`<p><button class="mpb" data-mtdem="${esc(String(t.id))}">⛰ Calcular las alturas ahora</button></p>`:""}`:"")+`</div>`}
  else if(vista==="mas"){
    h=cab+volver+`<div class="tmas"><button class="mpb pri" data-mtshare="${ie}">📤 Compartir (GPX o enlace de la app)</button>${window.VIDEO3D&&VIDEO3D.ok()&&t.pts&&t.pts.length>1?`<button class="mpb" data-mtvid="${ie}">🎬 Vídeo 3D para redes</button>`:""}${window.INFORME&&t.pts&&t.pts.length>1?`<button class="mpb" data-mtinf="${ie}">📄 Informe del recorrido</button>`:""}
      ${p?`<a class="mpb" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p[0][0]},${p[0][1]}">🚗 Cómo llegar al inicio</a>`:""}
      ${r?`<button class="mpb" data-mtroute="${ie}">📘 Ver la ruta del blog</button>`:""}
      ${off?`<button class="mpb" data-offt="${ie}">✓ Mapa sin cobertura</button>`:""}
      ${p||r?`<button class="mpb" data-mtemb="${ie}">🧩 Incrustar en un blog o web</button>`:""}
      ${p&&!r?`<button class="mpb" data-mtaddw="${ie}">📍 Añadir un punto al track</button>`:""}
      ${t.pts&&t.pts.length>3?`<button class="mpb dibonly" data-mtedl="${ie}">✏️ Modificar track (quitar tramo, dividir, unir)</button>`:""}
      ${t.orig?`<button class="mpb" data-mtorig="${ie}">↶ Volver al track original (antes de recortar o quitar)</button>`:""}
      <button class="mpb" data-mtren="${ie}">✏️ Cambiar nombre</button>
      ${(t.w||[]).some(w=>w.fo)?`<button class="mpb" data-mtfdel="${ie}">📷 Quitar las fotos de este track</button>`:""}
      <button class="mpb dan" data-mtdel="${ie}">${trs} Quitar de mis tracks</button></div>`}
  else h=cab+`<div class="meta">${d.km?`<span class="tag">${kmTxt(d.km)}</span>`:""}${d.up!=null?`<span class="tag">+${d.up.toLocaleString("es-ES")} m</span>`:""}${d.dn!=null?`<span class="tag">−${d.dn.toLocaleString("es-ES")} m</span>`:""}</div>
    <div class="tbot"><button class="btn primary" data-mtfol="${ie}">▶ Seguir</button><button class="btn ghost" data-mtver="${ie}">👁 Solo ver</button><button class="btn ghost" data-mtdat="${ie}">📊 Datos</button><button class="btn ghost" data-mtmas="${ie}">··· Más opciones</button></div>${(()=>{try{return sessionStorage.getItem("ldc-apk")==="1"}catch(e){return false}})()?`<button class="btn ghost" style="width:100%;margin-top:8px" data-mtmapa="${ie}">⬇ Guardar el mapa de este track, para sin cobertura</button>`:""}
    <div class="estbox"><button class="mpb${t.est==="hecho"?" on":""}" data-mtest="hecho" data-id="${ie}">✓ ${t.est==="hecho"?"Hecho":"Lo he hecho"}</button><button class="mpb${t.est==="pend"?" on":""}" data-mtest="pend" data-id="${ie}">★ Pendiente</button>${t.est==="hecho"?`<label class="note" style="display:flex;align-items:center;gap:6px">el <input type="date" data-mtfh="${ie}" value="${(t.fh||"").slice(0,10)}" max="${new Date().toISOString().slice(0,10)}"></label>`:""}</div>${(()=>{try{const n=window.CIMAS&&CIMAS.pregunta?CIMAS.de(t).length:0;return n?`<button class="mpb" style="width:100%;margin-top:8px" data-mtcim="${ie}">🏔️ Pasa por ${n===1?"una cumbre":n+" cumbres"}: marcarla${n===1?"":"s"} como subida${n===1?"":"s"}</button>`:""}catch(e){return""}})()}${!r&&window.FETRK?FETRK.boton(t):""}`;   /* 16 dic 2026: quitada «Imagen para redes» (la sustituye el informe del recorrido) */
  {const tf=tiraFotos(t);if(tf){const k=h.indexOf("</div>",h.indexOf("sheet-head"));if(k>0)h=h.slice(0,k+6)+tf+h.slice(k+6)}}   // 7 dic 2026
  MPI.show(h);
  sheet._mt=t.id;sheet._wp=null;sheet._mv=vista||"";fotos(sheet);
  if(fit)setTimeout(()=>encuadra(t),60);
  if(!r&&t.pts&&t.pts.some(x=>x[2]==null))MPI.demAlt(t.id)}
document.head.insertAdjacentHTML("beforeend",`<style>
.tbot{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.tbot .btn{min-height:52px;font-size:17px;justify-content:center}
.tgr{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;text-align:center;background:var(--ink);color:var(--card);border-radius:16px;padding:12px 6px;margin:10px 0}
.tgr b{display:block;font-size:22px;font-variant-numeric:tabular-nums}.tgr small{font-size:12.5px;opacity:.85;font-weight:600}
.tjimg{width:100%;min-height:50px;justify-content:center;font-size:16px;margin-top:8px}
.tmas{display:grid;gap:8px;margin:10px 0}.tmas .mpb{min-height:52px;font-size:16px;justify-content:center;text-align:center;width:100%}
.tvol{margin:4px 0 0}</style>`);
/* 📊 Datos del track: distancia, desniveles, alturas y, si es grabado, horas, tiempo en movimiento y velocidad */
document.head.insertAdjacentHTML("beforeend",`<style>.dat{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:12px 0}.dat div{background:var(--paper,#f4f6f2);border:1px solid var(--edge);border-radius:12px;padding:8px 10px}.dat b{display:block;font-size:1.15em}.dat span{font-size:.8em;color:var(--muted);font-weight:700}.dat .w{grid-column:1/-1}</style>`);
const hm=s=>{s=Math.round(s/60);const h=Math.floor(s/60),m=s%60;return h?`${h} h ${String(m).padStart(2,"0")} min`:`${m} min`};
const hora=ms=>new Date(ms).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});
function datosHTML(t,d){const c=[],x=(v,l,w)=>c.push(`<div${w?' class="w"':""}><b>${v}</b><span>${l}</span></div>`);
  if(d.km)x(kmTxt(d.km),"Distancia");
  const r=routeOf(t),g=r&&r.gx,mx=t.mx!=null?t.mx:g&&g.mx,mn=t.mn!=null?t.mn:g&&g.mn;
  if(d.up!=null)x("+"+d.up.toLocaleString("es-ES")+" m","Desnivel de subida");
  if(d.dn!=null)x("−"+d.dn.toLocaleString("es-ES")+" m","Desnivel de bajada");
  {const am=window.ALTMAX?ALTMAX(t,mx):mx;if(am!=null)x(Math.round(am).toLocaleString("es-ES")+" m","Altura máxima")}
  if(mn!=null)x(Math.round(mn).toLocaleString("es-ES")+" m","Altura mínima");
  const m=t.tm;
  if(m&&m.b>m.a){const tot=(m.b-m.a)/1000;
    x(new Date(m.a).toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+` · de ${hora(m.a)} a ${hora(m.b)}`,"Cuándo",1);
    {const mv=window.MISPUNTOS&&MISPUNTOS.movDe?MISPUNTOS.movDe(t):null;if(mv!=null)m.m=mv}   // 28 dic: el mismo cálculo que el informe
    x(hm(tot),"Tiempo total");x(hm(m.m),"En movimiento");x(hm(Math.max(0,tot-m.m)),"Parado");
    if(d.km&&m.m>60){const v=d.km/(m.m/3600);x(v.toLocaleString("es-ES",{maximumFractionDigits:1})+" km/h","Velocidad en movimiento");
      if(d.up&&m.m>600)x(Math.round(d.up/(m.m/3600)).toLocaleString("es-ES")+" m/h","Subida por hora en movimiento")}}
  else if(d.km){const a=d.km/4,b=(d.up||0)/400,h=Math.max(a,b)+Math.min(a,b)/2;x("≈ "+hm(h*3600),"Tiempo estimado andando, sin paradas",1)}
  return c.length?`<h3 style="font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:14px 0 0">📊 Datos</h3><div class="dat">${c.join("")}</div>`:""}
function refresh(id){render();if(!sheet.hidden&&String(sheet._mt)===String(id)&&sheet.querySelector("[data-mtfol],[data-mtdat],.tdat,.tmas"))open(id,false,sheet._mv)}

function gpxDe(t){const x=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  return`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Los de las Claras" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><name>${x(t.n)}</name>${t.src==="dib"?"<desc>Track dibujado sobre el mapa (orientativo)</desc>":""}${(t.tm&&t.tm.a)||t.fh?`<time>${new Date((t.tm&&t.tm.a)||t.fh).toISOString()}</time>`:""}</metadata>\n`+
    (t.w||[]).map(w=>`<wpt lat="${w.lat}" lon="${w.lon}">${w.a!=null?`<ele>${Math.round(w.a)}</ele>`:""}${w.t?`<time>${new Date(w.t).toISOString()}</time>`:""}<name>${x(w.n)}</name>${w.nota?`<desc>${x(w.nota)}</desc>`:""}<type>${x(MPI.ico(w.ic)[2])}</type></wpt>\n`).join("")+
    `<trk><name>${x(t.n)}</name><trkseg>\n`+
    t.pts.map((p,i)=>`<trkpt lat="${p[0]}" lon="${p[1]}">${p[2]!=null?`<ele>${p[2]}</ele>`:""}${MPI.hora?MPI.hora(t,i):""}</trkpt>`).join("\n")+`\n</trkseg></trk>\n</gpx>\n`}
/* 29 dic 2026 (Jonathan: «más herramientas de track: modificar, borrar, mover puntos…»).
   ✂️ RECORTAR el principio o el final (se te olvidó parar la grabación y salió el coche, o empezaste antes de tiempo): dos deslizadores
   «Empieza en» / «Acaba en»; en el mapa, lo que se queda en rojo y lo que se quita en gris. Se guarda una copia del original (t.orig)
   y sale «↶ Volver al track original». Se recalculan km, desnivel, horas y alturas máximas; los puntos 📍 se quedan. */
let CUTL=null;
const dCut=(a,b)=>{const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742000*Math.asin(Math.sqrt(x))};
function quitaCut(){if(CUTL){try{map.removeLayer(CUTL)}catch(e){}CUTL=null}}
function recortar(k){const t=T().find(x=>String(x.id)===String(k));if(!t||!t.pts||t.pts.length<10)return;if(typeof showView==="function")showView("mapa");
  const p=t.pts,n=p.length,D=[0];for(let i=1;i<n;i++)D.push(D[i-1]+dCut(p[i-1],p[i]));
  const T0=t.ti0!=null&&Array.isArray(t.ti)&&t.ti.length===n?t.ti:null;
  const et=i=>(D[i]/1000).toLocaleString("es-ES",{maximumFractionDigits:1})+" km"+(p[i][2]!=null?" · "+Math.round(p[i][2])+" m":"")+(T0?" · "+new Date((t.ti0+T0[i])*1000).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"}):"");
  MPI.show(`<div class="sheet-head"><h2>✂️ Recortar «${esc(t.n)}»</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
  <div class="mpform"><div style="display:flex;gap:8px;margin:0 0 10px"><button class="mpb pri" data-cutmd="d" style="flex:1">✂️ Quitar el principio o el final</button><button class="mpb" data-cutmd="f" style="flex:1">🗑 Quitar un trozo del medio</button></div>
  <p class="note" style="font-size:16px;margin:0 0 10px">Mueve los deslizadores. En el mapa, <b style="color:#c3262e">en rojo lo que se queda</b> y en gris lo que se quita.</p>
  <label for="cuta" style="font-size:17px">Empieza en: <b id="cutat"></b></label><input type="range" id="cuta" min="0" max="${n-1}" value="0" style="width:100%;height:40px">
  <label for="cutb" style="font-size:17px">Acaba en: <b id="cutbt"></b></label><input type="range" id="cutb" min="0" max="${n-1}" value="${n-1}" style="width:100%;height:40px">
  <p class="note" id="cutr" style="font-size:16px"></p>
  <div class="mpacts"><button class="mpb pri" data-mtcutok="${esc(t.id)}">✓ Guardar el recorte</button><button class="mpb" data-mtcutno="${esc(t.id)}">Cancelar</button></div>
  <p class="note">Se guarda una copia del original: si no te gusta, en «··· Más opciones» tienes «↶ Volver al track original».</p></div>`);
  sheet._mt=t.id;quitaCut();CUTL=L.layerGroup().addTo(map);
  const ll=a=>a.map(x=>[x[0],x[1]]),A=document.getElementById("cuta"),B=document.getElementById("cutb");
  /* 29 dic (Jonathan: «borrar puntos»): modo «🗑 Quitar un trozo del medio»: se quita lo que hay entre los dos deslizadores y se une
     lo de antes con lo de después (por ejemplo, un tramo mal grabado o una vuelta que sobra) */
  sheet._cutmd="d";
  const dib=()=>{let a=+A.value,b=+B.value;if(b-a<2){if(document.activeElement===A)a=+(A.value=Math.max(0,b-2));else b=+(B.value=Math.min(n-1,a+2))}
    const md=sheet._cutmd,gris={color:"#888",weight:5,dashArray:"6 8",interactive:false},rojo={color:"#c3262e",weight:6,interactive:false};
    CUTL.clearLayers();
    if(md==="d"){if(a>0)L.polyline(ll(p.slice(0,a+1)),gris).addTo(CUTL);if(b<n-1)L.polyline(ll(p.slice(b)),gris).addTo(CUTL);L.polyline(ll(p.slice(a,b+1)),rojo).addTo(CUTL)}
    else{L.polyline(ll(p.slice(a,b+1)),gris).addTo(CUTL);if(a>0)L.polyline(ll(p.slice(0,a+1)),rojo).addTo(CUTL);if(b<n-1)L.polyline(ll(p.slice(b)),rojo).addTo(CUTL);
      L.polyline([ll([p[a]])[0],ll([p[b]])[0]],{color:"#c3262e",weight:4,dashArray:"2 8",interactive:false}).addTo(CUTL)}
    L.circleMarker([p[a][0],p[a][1]],{radius:9,color:"#fff",weight:3,fillColor:"#2a7a3b",fillOpacity:1,interactive:false}).addTo(CUTL);
    L.circleMarker([p[b][0],p[b][1]],{radius:9,color:"#fff",weight:3,fillColor:"#111",fillOpacity:1,interactive:false}).addTo(CUTL);
    document.getElementById("cutat").textContent=et(a);document.getElementById("cutbt").textContent=et(b);
    const queda=md==="d"?D[b]-D[a]:D[n-1]-(D[b]-D[a])+dCut(p[a],p[b]);
    document.getElementById("cutat").parentNode.firstChild.textContent=md==="d"?"Empieza en: ":"Quitar desde: ";document.getElementById("cutbt").parentNode.firstChild.textContent=md==="d"?"Acaba en: ":"Hasta: ";
    document.getElementById("cutr").innerHTML=`Se queda: <b>${(queda/1000).toLocaleString("es-ES",{maximumFractionDigits:1})} km</b> de ${(D[n-1]/1000).toLocaleString("es-ES",{maximumFractionDigits:1})}`+(md==="f"?" · lo de antes y lo de después se unen":"")};
  A.addEventListener("input",dib);B.addEventListener("input",dib);
  sheet.querySelectorAll("[data-cutmd]").forEach(x=>x.addEventListener("click",()=>{sheet._cutmd=x.dataset.cutmd;sheet.querySelectorAll("[data-cutmd]").forEach(y=>y.classList.toggle("pri",y===x));
    if(x.dataset.cutmd==="f"&&+A.value===0&&+B.value===n-1){A.value=Math.round(n*.4);B.value=Math.round(n*.6)}dib()}));dib();
  try{map.fitBounds(L.latLngBounds(ll(p)),{paddingTopLeft:[20,20],paddingBottomRight:[20,Math.round(innerHeight*.5)]})}catch(e){}}
document.addEventListener("click",e=>{if(CUTL&&e.target.closest("[data-close]"))quitaCut()});
function guardaCut(k){const t=T().find(x=>String(x.id)===String(k));const A=document.getElementById("cuta"),B=document.getElementById("cutb");if(!t||!A||!B)return;
  const a=+A.value,b=+B.value,n=t.pts.length;if(sheet._cutmd!=="f"&&a===0&&b===n-1){toast("No has quitado nada");return}
  const q=JSON.parse(JSON.stringify(t));
  if(!q.orig)q.orig={pts:t.pts,ti:t.ti,ti0:t.ti0,km:t.km,up:t.up,dn:t.dn,mx:t.mx,mn:t.mn,tm:t.tm,igm:t.igm,igv:t.igv,bmx:t.bmx};
  const T0=q.ti0!=null&&Array.isArray(q.ti)&&q.ti.length===n?q.ti:null;
  if(sheet._cutmd==="f"){q.pts=[...q.pts.slice(0,a+1),...q.pts.slice(b)];
    if(T0){q.ti=[...T0.slice(0,a+1),...T0.slice(b)];if(q.tm)delete q.tm.m}else{delete q.ti;delete q.ti0}}
  else{q.pts=q.pts.slice(a,b+1);
    if(T0){const s=T0[a];q.ti=T0.slice(a,b+1).map(x=>x-s);q.ti0=q.ti0+s;if(q.tm){q.tm={...q.tm,a:q.ti0*1000,b:(q.ti0+q.ti[q.ti.length-1])*1000};delete q.tm.m}}
    else{delete q.ti;delete q.ti0}}
  let m=0;for(let i=1;i<q.pts.length;i++)m+=dCut(q.pts[i-1],q.pts[i]);q.km=Math.round(m/100)/10;
  delete q.igm;delete q.igv;delete q.bmx;if(MPI.desn&&q.pts.every(x=>x[2]!=null))MPI.desn(q);
  MPI.saveTracks(T().map(x=>String(x.id)===String(k)?q:x));quitaCut();toast(sheet._cutmd==="f"?"🗑 Trozo quitado":"✂️ Track recortado");open(k,true,"datos")}
function volverOrig(k){const t=T().find(x=>String(x.id)===String(k));if(!t||!t.orig)return;const q={...t,...t.orig};delete q.orig;
  for(const f of["ti","ti0","igm","igv","bmx","tm"])if(t.orig[f]===undefined)delete q[f];
  MPI.saveTracks(T().map(x=>String(x.id)===String(k)?q:x));toast("↶ Vuelve a estar como antes");open(k,true,"datos")}
/* 29 dic 2026 (Jonathan: «unir track»): 🔗 UNIR CON OTRO TRACK. Se elige otro track de Mis cosas y sale uno NUEVO «A + B» (los dos
   originales no se tocan). El segundo se pone en el sentido que queda más cerca del final del primero (si hace falta, al revés).
   Si los dos tienen la hora de cada punto, se conservan; si no, el nuevo va sin horas. Los puntos 📍 de los dos pasan al nuevo. */
function unir(k){const t=T().find(x=>String(x.id)===String(k));if(!t)return;
  const fin=t.pts[t.pts.length-1],otros=T().filter(x=>String(x.id)!==String(k)&&x.pts&&x.pts.length>1)
    .map(x=>({x,d:Math.min(dCut(fin,x.pts[0]),dCut(fin,x.pts[x.pts.length-1]))})).sort((a,b)=>a.d-b.d);
  const km=d=>d<1000?Math.round(d)+" m":(d/1000).toLocaleString("es-ES",{maximumFractionDigits:1})+" km";
  MPI.show(`<div class="sheet-head"><h2>🔗 Unir «${esc(t.n)}» con…</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
  <p class="note" style="font-size:16px">Elige el otro track. Se crea uno <b>nuevo</b> con los dos seguidos; los originales no se tocan. Los más cercanos, primero.</p>
  <div style="display:flex;flex-direction:column;gap:8px">${otros.slice(0,30).map(o=>`<button class="mpb" style="text-align:left;font-size:16px" data-mtjoinok="${esc(t.id)}" data-con="${esc(o.x.id)}">${esc(o.x.n||"Track")}<br><small>${o.x.km?kmTxt(o.x.km)+" · ":""}a ${km(o.d)} del final</small></button>`).join("")}</div>
  <div class="mpacts"><button class="mpb" data-mtback="${esc(t.id)}">Cancelar</button></div>`);sheet._mt=t.id}
function unirOk(k,c){const a=T().find(x=>String(x.id)===String(k)),b0=T().find(x=>String(x.id)===String(c));if(!a||!b0)return;
  const fa=a.pts[a.pts.length-1],rev=dCut(fa,b0.pts[b0.pts.length-1])<dCut(fa,b0.pts[0]);
  const bp=rev?b0.pts.slice().reverse():b0.pts,alt=a.pts.every(x=>x[2]!=null)&&bp.every(x=>x[2]!=null);
  const pts=[...a.pts,...bp].map(x=>alt?[x[0],x[1],x[2]]:[x[0],x[1]]);
  const o={id:MPI.nid(),n:((a.n||"Track")+" + "+(b0.n||"Track")).slice(0,100),pts,src:a.src==="grab"&&b0.src==="grab"?"grab":(a.src||"dib"),f:a.f||new Date().toISOString(),
    w:[...(a.w||[]),...(b0.w||[])].map(w=>({...w,id:MPI.nid()}))};
  const ha=a.ti0!=null&&Array.isArray(a.ti)&&a.ti.length===a.pts.length,hb=b0.ti0!=null&&Array.isArray(b0.ti)&&b0.ti.length===b0.pts.length;
  if(ha&&hb&&!rev&&b0.ti0+b0.ti[0]>=a.ti0+a.ti[a.ti.length-1]){o.ti0=a.ti0;o.ti=[...a.ti,...b0.ti.map(s=>s+b0.ti0-a.ti0)];
    o.tm={a:o.ti0*1000,b:(o.ti0+o.ti[o.ti.length-1])*1000}}
  if(a.gr||b0.gr)o.gr=1;
  let m=0;for(let i=1;i<pts.length;i++)m+=dCut(pts[i-1],pts[i]);o.km=Math.round(m/100)/10;if(alt&&MPI.desn)MPI.desn(o);if(alt)o.ac=2;
  const ok=MPI.saveTracks([...T(),o]);if(ok===false){toast("No cabe en el móvil. Borra algún track antiguo");return}
  if(!alt&&MPI.demAlt)MPI.demAlt(o.id);toast("🔗 Unidos en un track nuevo"+(rev?" (el segundo, al revés)":""));open(o.id,true,"datos")}
function renombrar(k){const t=T().find(x=>String(x.id)===String(k));if(!t)return;if(typeof showView==="function")showView("mapa");
  MPI.show(`<div class="sheet-head"><h2>Cambiar nombre</h2><button class="x" aria-label="Cerrar" data-close>×</button></div><div class="mpform"><label for="mtn">Nombre del track</label><input type="text" id="mtn" maxlength="100" value="${esc(t.n)}">
  <div class="mpacts"><button class="mpb pri" data-mtrensave="${esc(t.id)}">💾 Guardar</button><button class="mpb" data-mtback="${esc(t.id)}">Cancelar</button></div></div>`);
  sheet._mt=t.id;setTimeout(()=>{const i=document.getElementById("mtn");if(i){i.focus();i.select()}},50)}
const comoRuta=t=>({u:"mt:"+t.id,ti:t.n,gx:{ln:t.pts,km:t.km}});

sheet.addEventListener("change",async e=>{const fi=e.target.closest&&e.target.closest("[data-wpfoto-sube]");if(fi){const f=fi.files&&fi.files[0];if(!f)return;
    const tid=fi.dataset.t,wid=fi.dataset.wpfotoSube;try{toast("Preparando la foto…");const j=await MPI.reduce(f,1000,.62);await MPI.fotoPut(wid,j);
      cambiaW(tid,y=>{const z=(y.w||[]).find(x=>x.id===wid);if(z)z.fo=1});if(MPI.foco)MPI.foco(T().find(x=>String(x.id)===String(tid)));toast("📷 Foto puesta");punto(tid,wid)}catch(er){toast("No se ha podido poner la foto")}return}});   // 7 dic 2026
sheet.addEventListener("change",e=>{const d=e.target.closest("[data-mtfh]");if(!d||!d.value)return;const k2=d.dataset.mtfh;
  MPI.saveTracks(T().map(x=>String(x.id)===k2?{...x,fh:d.value}:x));toast("Fecha guardada")});
sheet.addEventListener("click",e=>{
  const id=(s)=>{const b=e.target.closest(s);return b?b.getAttribute(s.slice(1,-1)):null};
  let k;
  if((k=id("[data-mtver]"))!=null){const t=T().find(x=>String(x.id)===k);if(t)soloVer(t);return}
  // 21 nov: abre la pantalla de grabar con este track y la pregunta de guardar su mapa
  if((k=id("[data-mtmapa]"))!=null){const t=T().find(x=>String(x.id)===k);if(!t)return;window.__mapaOff=true;const r=routeOf(t);SEGUIR.start(r||comoRuta(t),false);return}
  if((k=id("[data-mtfol]"))!=null){const t=T().find(x=>String(x.id)===k);if(!t)return;const r=routeOf(t);if(r)SEGUIR.start(r,false);else SEGUIR.start(comoRuta(t),false);return}
  if((k=id("[data-mtgpx]"))!=null){const t=T().find(x=>String(x.id)===k);if(!t)return;const r=routeOf(t);if(r)dlGPX(r);else dCut(t.n.replace(/[\\/:*?"<>|]+/g," ").trim()+".gpx",gpxDe(t),"application/gpx+xml");return}
  const es=e.target.closest("[data-mtest]");if(es){const k2=es.dataset.id,v=es.dataset.mtest;
    MPI.saveTracks(T().map(x=>{if(String(x.id)!==k2)return x;const y={...x};if(y.est===v){delete y.est;delete y.fh}else{y.est=v;if(v==="hecho")y.fh=new Date().toISOString().slice(0,10);else delete y.fh}return y}));
    toast(v==="hecho"?"Marcado como hecho":"Apuntado como pendiente");open(k2,false);return}
  // 6 dic 2026: pedir a mano las alturas del terreno de un track que no las tiene (y ver si funciona)
  if((k=id("[data-mtdem]"))!=null){const b=e.target.closest("[data-mtdem]");if(b){b.disabled=true;b.textContent="⏳ Pidiendo alturas… (hasta 1-2 min)"}
    const t0=T().find(x=>String(x.id)===k),antes=t0&&t0.up;
    (async()=>{try{await MISPUNTOS.demAlt(t0.id)}catch(er){}const t=T().find(x=>String(x.id)===k);
      if(t&&t.ac){toast(`⛰ Listo: desnivel ${antes!=null?Math.round(antes)+" → ":""}${Math.round(t.up)} m`,6000)}
      else{toast("El servicio de alturas no ha respondido. Prueba otra vez en un rato.",6000);if(b){b.disabled=false;b.textContent="⛰ Calcular las alturas ahora"}}})();return}
  if((k=id("[data-mtshare]"))!=null){const t=T().find(x=>String(x.id)===k);if(t&&window.COMPARTIR)COMPARTIR.track(t);return}
  if((k=id("[data-mtroute]"))!=null){const t=T().find(x=>String(x.id)===k);const r=routeOf(t);if(r)openRoute(r.id);return}
  if((k=id("[data-mtemb]"))!=null){const t=T().find(x=>String(x.id)===k);if(t)incrustar(t);return}
  if((k=id("[data-embf]"))!=null&&sheet._emb){const s2=embSrc(sheet._emb.src,k),ta=document.getElementById("embc");if(ta)ta.value=embCode(s2,sheet._emb.n);
    const v=sheet.querySelector("[data-embver]");if(v)v.href=s2;sheet.querySelectorAll("[data-embf]").forEach(b=>{b.classList.toggle("primary",b.dataset.embf===k);b.classList.toggle("ghost",b.dataset.embf!==k)});return}
  if(e.target.closest("[data-embcp]")){const ta=document.getElementById("embc");if(!ta)return;
    (navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject()).then(()=>toast("Código copiado. Pégalo en la Vista HTML de tu entrada"),()=>{ta.focus();ta.select();toast("Mantén pulsado el código y elige Copiar")});return}
  if((k=id("[data-mtjoin]"))!=null){unir(k);return}
  {const jb=e.target.closest("[data-mtjoinok]");if(jb){unirOk(jb.dataset.mtjoinok,jb.dataset.con);return}}
  if((k=id("[data-mtcut]"))!=null){recortar(k);return}
  if((k=id("[data-mtcutok]"))!=null){guardaCut(k);return}
  if((k=id("[data-mtcutno]"))!=null){quitaCut();open(k,false,"mas");return}
  if((k=id("[data-mtorig]"))!=null){const b=e.target.closest("[data-mtorig]");if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent="¿Seguro? Se pierde el recorte · toca otra vez";return}volverOrig(k);return}
  if((k=id("[data-mtedl]"))!=null){const t=T().find(x=>String(x.id)===String(k));if(t&&window.EDITAR)EDITAR.abre(t);return}
  if((k=id("[data-mtren]"))!=null){renombrar(k);return}
  if((k=id("[data-mtrensave]"))!=null){const v=(document.getElementById("mtn").value||"").trim();if(!v)return;
    const ts=T().map(x=>String(x.id)===k?{...x,n:v}:x);MPI.saveTracks(ts);toast("Nombre cambiado");open(k,false);return}
  if((k=id("[data-mtback]"))!=null){open(k,false);return}
  if((k=id("[data-mtdat]"))!=null){open(k,true,"datos");return}
  if((k=id("[data-mtmas]"))!=null){open(k,false,"mas");return}
  if((k=id("[data-mtdel]"))!=null){const b=e.target.closest("[data-mtdel]");if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent="¿Seguro? Toca otra vez";return}
    borraFotos(k);MPI.saveTracks(T().filter(x=>String(x.id)!==k));sheet.hidden=true;toast("Quitado de Mis tracks");return}
  const wo=e.target.closest("[data-wpopen]");if(wo){punto(wo.dataset.t,wo.dataset.wpopen);return}
  // 7 dic 2026 (16:00): añadir un punto a un track ya guardado: tocas en el recorrido (a menos de 300 m), le pones nombre y luego, si quieres, foto
  const aw=e.target.closest("[data-mtaddw]");if(aw){const t=T().find(x=>String(x.id)===aw.dataset.mtaddw);const p=t&&MPI.ptsOf(t);if(!p)return;addPunto(t,p);return}
  // 7 dic 2026: quitar las fotos de un track (el recorrido y los puntos se quedan)
  const fd=e.target.closest("[data-mtfdel]");if(fd){const t=T().find(x=>String(x.id)===fd.dataset.mtfdel);if(!t)return;const ws=(t.w||[]).filter(w=>w.fo);
    if(!ws.length||!confirm(`¿Quitar las ${ws.length} fotos de «${t.n}»?\n\nEl recorrido y los puntos se quedan. Las fotos se borran de la app y de tu cuenta (las que estén en la galería del móvil, en el álbum «Andariega», siguen allí).`))return;
    for(const w of ws)try{MPI.fotoDel&&MPI.fotoDel(w.id)}catch(er){}
    cambiaW(t.id,y=>{for(const w of y.w||[])if(w.fo)delete w.fo});toast("Fotos quitadas");open(t.id,false,"mas");return}
  const wg=e.target.closest(".wpp");if(wg&&sheet._mt!=null){punto(sheet._mt,wg.dataset.wp);return}
  /* 16 dic 2026: foto por enlace (la imagen se queda en su web; se guarda solo la dirección) */
  const wu=e.target.closest("[data-wpfoto-url]");if(wu){const tid=wu.dataset.t,id=wu.dataset.wpfotoUrl;(async()=>{
    let u=prompt("Pega el enlace de la foto.\nTiene que ser la dirección de la propia imagen (en el navegador: mantén el dedo sobre la foto › «Copiar dirección de la imagen»).","");if(u==null)return;u=u.trim();if(!u)return;
    if(!/^https?:\/\//i.test(u))u="https://"+u;if(!/^https:\/\/[^\s/]+\.[^\s]+$/i.test(u)){toast("Ese enlace no parece una dirección web",5000);return}
    toast("Comprobando la foto…",3000);const im=new Image();let ok=false;
    await new Promise(r=>{const to=setTimeout(r,10000);im.onload=()=>{ok=im.naturalWidth>20;clearTimeout(to);r()};im.onerror=()=>{clearTimeout(to);r()};im.src=u});
    if(!ok){toast("Ese enlace no abre una imagen. Copia la dirección de la propia foto (que termine en .jpg, .png…) y vuelve a probar.",7000);return}
    await MPI.fotoPut(id,u.slice(0,1000));cambiaW(tid,y=>{const z=y.w.find(x=>x.id===id);if(z)z.fo=1});toast("Foto puesta ✓");punto(tid,id)})();return}
  const we=e.target.closest("[data-wpedit]");if(we){const t=T().find(x=>String(x.id)===we.dataset.t),w=t&&(t.w||[]).find(x=>x.id===we.dataset.wpedit);if(!w)return;
    (async()=>{const rr=window.WPI&&WPI.pide?await WPI.pide({n:w.n,ic:w.ic,tit:"✏️ Cambiar el punto"}):(()=>{const n=prompt("Nombre del punto",w.n);return n==null?null:{n:n.trim()||w.n,ic:w.ic}})();if(!rr)return;
      const nt=prompt("Nota (puede quedar vacía)",w.nota||"");
      cambiaW(t.id,y=>{const z=y.w.find(x=>x.id===w.id);z.n=(rr.n||z.n).slice(0,80);z.ic=rr.ic||z.ic||"otro";if(nt!=null)z.nota=nt.trim().slice(0,1000)});punto(t.id,w.id)})();return}
  const wd=e.target.closest("[data-wpdel]");if(wd){if(wd.dataset.sure!=="1"){wd.dataset.sure="1";wd.textContent="¿Seguro? Toca otra vez";return}
    const id=wd.dataset.wpdel,tid=wd.dataset.t;cambiaW(tid,y=>{const z=y.w.find(x=>x.id===id);if(z&&z.fo&&MPI.fotoDel)MPI.fotoDel(id);y.w=y.w.filter(x=>x.id!==id)});toast("Punto quitado");open(tid,false);return}});
/* 16 nov 2026: «🧩 Incrustar en un blog o web»: da el código <iframe> del mapa (mapa.html) para pegarlo en Blogger, WordPress…
   Rutas del blog: mapa.html#r-<ruta> (los datos los genera el robot). Tracks propios: el enlace corto de la nube (#c=),
   y si no hay cuenta o cobertura, el track va dentro de la dirección (#t3=, con alturas). */
const MAPA="https://losdelasclaras.github.io/rutas/mapa.html";
const slugR=r=>"r-"+r.u.replace(/^https?:\/\/[^/]+\//,"").replace(/\.html$/,"").replace(/[^A-Za-z0-9]+/g,"-").replace(/-+$/,"").toLowerCase();
function enc3(pts){let o="";const pr=[0,0,0],e=v=>{v=v<0?~(v<<1):v<<1;let s="";while(v>=0x20){s+=String.fromCharCode((0x20|(v&0x1f))+63);v>>=5}return s+String.fromCharCode(v+63)};
  for(const p of pts){const c=[Math.round(p[0]*1e5),Math.round(p[1]*1e5),Math.round(p[2]||0)];for(let k=0;k<3;k++){o+=e(c[k]-pr[k]);pr[k]=c[k]}}return o}
async function incrustar(t){const r=routeOf(t);let src=null,largo=false;
  if(r&&r.gx)src=MAPA+"#"+slugR(r);
  else{const pts=MPI.ptsOf(t)||t.pts;if(!pts||pts.length<2){toast("Este track no tiene recorrido");return}
    if(window.COMPARTIR&&COMPARTIR.corto&&window.LDCFB&&LDCFB.user()&&navigator.onLine){toast("Preparando el mapa…");const u=await COMPARTIR.corto(t);if(u)src=MAPA+u.slice(u.indexOf("#"))}
    if(!src){let q=pts;if(q.every(x=>x[2]!=null)){if(window.COMPARTIR&&COMPARTIR.simple)q=COMPARTIR.simple(q,5);src=MAPA+"#t3="+encodeURIComponent(enc3(q))+"!"+encodeURIComponent(t.n.slice(0,80));largo=true}
      else{toast(navigator.onLine?"Para incrustar este track entra con tu cuenta de Google":"Sin conexión: inténtalo cuando tengas cobertura");return}}}
  hojaEmb(src,t.n,largo,t.id)}
/* 22 dic 2026: mapa de fondo al abrirse (?f=ign / ?f=orto; topográfico sin nada). En el mapa también hay botón para cambiarlo. */
const embSrc=(src,f)=>f&&f!=="topo"?src.replace("mapa.html","mapa.html?f="+f):src;
const embCode=(src,n)=>`<iframe src="${src}" width="100%" height="460" style="border:0;max-width:100%;display:block;margin:0 auto 1em;" loading="lazy" allowfullscreen title="Mapa de ${esc(n).replace(/"/g,"")}"></iframe>`;   // 2 ene 2027: allowfullscreen, para el botón de pantalla completa
function hojaEmb(src,n,largo,back){
  const code=embCode(src,n);sheet._emb={src,n};
  if(typeof showView==="function")showView("mapa");
  MPI.show(`<div class="sheet-head"><h2>🧩 Incrustar «${esc(n)}»</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
    <p>Pega este código en tu entrada y aparecerá el mapa con el track, el perfil de alturas y los botones para seguirlo en la app y descargar el GPX.</p>
    <textarea id="embc" readonly rows="5" style="width:100%;box-sizing:border-box;font:12px/1.35 ui-monospace,monospace;border:1px solid var(--edge);border-radius:10px;padding:8px;background:var(--paper);color:var(--ink)">${esc(code)}</textarea>
    <p style="margin:10px 0 4px;font-weight:700">🗺 Mapa de fondo al abrirse</p><div class="topacts" data-embfs>${[["topo","Topográfico"],["ign","IGN"],["orto","Ortofoto"]].map(([k,t])=>`<button class="btn ${k==="topo"?"primary":"ghost"}" data-embf="${k}">${t}</button>`).join("")}</div>
    <p class="note" style="margin-top:2px">Quien vea tu entrada también puede cambiarlo desde el propio mapa. Fuera de España sale siempre el topográfico.</p>
    <div class="topacts"><button class="btn primary" data-embcp>📋 Copiar código</button><a class="btn ghost" data-embver href="${esc(src)}" target="_blank" rel="noopener">👁 Ver cómo queda</a></div>
    <p class="note"><b>En Blogger:</b> abre la entrada, cambia a «Vista HTML» y pega el código donde quieras el mapa. En WordPress, con un bloque «HTML personalizado».${largo?" El código sale largo porque lleva el track dentro, pero funciona igual.":""}</p>
    ${back!=null?`<div class="mpacts"><button class="mpb" data-mtback="${esc(back)}">← Volver</button></div>`:""}`);
  if(back!=null)sheet._mt=back}
// 16 nov 2026: también desde «··· Otras opciones» de las fichas de ruta (del grupo y de los colaboradores)
window.INCRUSTA={ruta:r=>hojaEmb(MAPA+"#"+slugR(r),routeTitle(r).replace(/\s+/g," ").trim(),false,null),
  co:(slug,n)=>hojaEmb(MAPA+"#"+slug,String(n).split("|").pop().trim(),false,null)};
function borraFotos(k){const t=T().find(x=>String(x.id)===String(k));for(const w of (t&&t.w)||[])if(w.fo&&MPI.fotoDel)MPI.fotoDel(w.id)}

/* en la ficha de una ruta del blog: «☆ Guardar en mis tracks» */
window.MTSAVED=r=>!!savedOf(r);
// 9 nov 2026 (ficha de ruta unificada): «☆ Guardar ruta» del grupo, con o sin track (el recorrido lo pone completar())
window.MTRUTA={es:r=>!!savedOf(r),alterna:r=>{const s=savedOf(r);if(s){MPI.saveTracks(T().filter(x=>x!==s));return false}
  MPI.saveTracks([...T(),{id:blogId(r),src:"blog",u:r.u,n:routeTitle(r),...(r.gx?{km:r.gx.km,up:r.gx.up,dn:r.gx.dn}:{}),f:new Date().toISOString()}]);return true}};
/* en la ficha de una ruta del blog: «✓ La he hecho» / «★ Pendiente» (se guarda en Mis tracks con esa marca) */
window.RESTBTN=r=>{const s=savedOf(r),e=s&&s.est;return`<span class="rest" data-r="${r.id}"><button class="btn ghost${e==="hecho"?" on":""}" data-rest="hecho">✓ ${e==="hecho"?"Hecha"+(s.fh?" ("+fmtF(s.fh)+")":""):"La he hecho"}</button><button class="btn ghost${e==="pend"?" on":""}" data-rest="pend">★ ${e==="pend"?"Pendiente":"La quiero hacer"}</button></span>`};
document.addEventListener("click",e=>{const b=e.target.closest("[data-rest]");if(!b)return;e.preventDefault();e.stopPropagation();
  const box2=b.closest(".rest"),r=R[+box2.dataset.r],v=b.dataset.rest;if(!r||!r.gx)return;
  const go=()=>{const s=savedOf(r);let ts;
    if(!s)ts=[...T(),{id:blogId(r),src:"blog",u:r.u,n:routeTitle(r),km:r.gx.km,up:r.gx.up,dn:r.gx.dn,f:new Date().toISOString(),est:v,...(v==="hecho"?{fh:new Date().toISOString().slice(0,10)}:{})}];
    else ts=T().map(x=>{if(x!==s)return x;const y={...x};if(y.est===v){delete y.est;delete y.fh}else{y.est=v;if(v==="hecho")y.fh=new Date().toISOString().slice(0,10);else delete y.fh}return y});
    MPI.saveTracks(ts);const n=savedOf(r);
    toast(n&&n.est?(n.est==="hecho"?"Marcada como hecha":"Apuntada como pendiente")+" · está en Mis cosas › Guardado":"Marca quitada");
    document.querySelectorAll(`.rest[data-r="${r.id}"]`).forEach(x=>x.outerHTML=RESTBTN(r));
    document.querySelectorAll(`[data-mtsave="${r.id}"]`).forEach(x=>x.textContent=savedOf(r)?"★ En mis tracks":"☆ Guardar en mis tracks")};
  if(window.cuentaOk&&!cuentaOk(go,"tracks"))return;go()},true);
document.addEventListener("click",e=>{const b=e.target.closest("[data-mtsave]");if(!b)return;e.preventDefault();e.stopPropagation();
  const r=R[+b.dataset.mtsave];if(!r||!r.gx)return;if(window.cuentaOk&&!cuentaOk(()=>{const bb=document.querySelector(`[data-mtsave="${r.id}"]`);if(bb&&!savedOf(r))bb.click();else if(!savedOf(r)){MPI.saveTracks([...T(),{id:blogId(r),src:"blog",u:r.u,n:routeTitle(r),km:r.gx.km,up:r.gx.up,dn:r.gx.dn,f:new Date().toISOString()}]);toast("Guardado en Mis cosas › Guardado")}},"tracks"))return;const s=savedOf(r);
  if(s){MPI.saveTracks(T().filter(x=>x!==s));b.textContent="☆ Guardar en mis tracks";toast("Quitado de Mis tracks")}
  else{MPI.saveTracks([...T(),{id:blogId(r),src:"blog",u:r.u,n:routeTitle(r),km:r.gx.km,up:r.gx.up,dn:r.gx.dn,f:new Date().toISOString()}]);
    b.textContent="★ En mis tracks";toast("Guardado en Mis cosas › Guardado");if(window.OFFLINE&&OFFLINE.ofrecer)setTimeout(()=>OFFLINE.ofrecer(r),700)}},true);

document.head.insertAdjacentHTML("beforeend",`<style>.wplist{display:grid;gap:6px;margin:4px 0 10px}.wprow{display:flex;gap:10px;align-items:center;text-align:left;width:100%;padding:6px;border:1px solid var(--edge);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer}
.wpf,.wpe{flex:0 0 52px;width:52px;height:52px;border-radius:9px;overflow:hidden;display:grid;place-items:center;background:var(--paper,#f4f6f2);font-size:24px}.wpf img{width:100%;height:100%;object-fit:cover;display:block}
.wpt{display:flex;flex-direction:column;min-width:0}.wpt b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wpt small{color:var(--muted);font-weight:700}</style>`);
window.MISTRACKS={render,open,refresh,punto,route:id=>{const t=T().find(x=>String(x.id)===String(id));return t&&t.pts?comoRuta(t):null}};
render();

/* 9 nov 2026: todo lo guardado en Mis cosas lleva su recorrido dentro, también las rutas del blog (antes solo una referencia
   a la ruta: si la app se actualizaba por detrás y se abría sin cobertura, salían sin línea). Las ya guardadas se completan solas. */
function completar(){if(!window.loadTracks||!T().some(t=>t.src==="blog"&&!(t.pts&&t.pts.length)))return;
  loadTracks().then(ok=>{if(!ok)return;let ch=false;
    const ts=T().map(t=>{if(t.src!=="blog"||(t.pts&&t.pts.length))return t;const r=R.find(x=>x.u===t.u),ln=r&&r.gx&&r.gx.ln;if(!ln||ln.length<2)return t;ch=true;return{...t,pts:ln.map(q=>q.slice())}});
    if(ch)MPI.saveTracks(ts)})}
{const o=MPI.saveTracks;MPI.saveTracks=function(){const x=o.apply(this,arguments);setTimeout(completar,300);return x}}
setTimeout(completar,4000);addEventListener("online",()=>setTimeout(completar,2000));
})();

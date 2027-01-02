/* ---------- Seguir esta ruta: dónde estás sobre el track, lo que falta y aviso si te sales ----------
   Funciona con la app abierta y la pantalla encendida (se pide que no se apague). */
(function(){
const FK="ldc-siguiendo",MPI=window.MISPUNTOS;
const vm=document.getElementById("v-mapa");
document.head.insertAdjacentHTML("beforeend",`<style>
#map.fol-only .leaflet-marker-pane>*:not(.folme),#map.fol-only .leaflet-tooltip-pane{display:none!important}
#v-mapa.fol-on .fabs,#v-mapa.fol-on .legend,#v-mapa.fol-on .mapbar,#v-mapa.fol-on .rmenu{display:none!important}
.fol{position:absolute;left:8px;right:8px;bottom:8px;z-index:1200;background:var(--card);color:var(--ink);border-radius:16px;box-shadow:0 6px 24px rgba(0,0,0,.28);padding:10px 12px 12px;max-width:460px}
@media(min-width:860px){.fol{left:12px;right:auto;width:420px;bottom:14px}}
.fol .fh{display:flex;align-items:center;gap:8px}.fol .fh b{flex:1;font-size:15.5px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.fol .fst{margin:6px 0 8px;font-weight:700;font-size:15px;border-radius:10px;padding:7px 10px;background:#eef6ef;color:#1f6b32}
.fol .fst.wait{background:#f1f1f1;color:#555}.fol .fst.far{background:#fff4e0;color:#8a4b00}.fol .fst.off{background:#c3262e;color:#fff;animation:folp 1s ease-in-out infinite alternate}.fol .fst.fin{background:#1f6b32;color:#fff}
@keyframes folp{from{opacity:1}to{opacity:.75}}
.fol .fst a{color:inherit}
.fol .fg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center}
.fol .fg small{display:block;font-size:11.5px;color:var(--muted);font-weight:600;line-height:1.15}.fol .fg b{font-size:19px;font-variant-numeric:tabular-nums}
.fol .fb{display:flex;gap:6px;margin-top:10px}
.fol .fav{margin-top:10px}.fol .fav small{font-weight:700;color:var(--muted)}.fol .fav div{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:4px}
.fol .fav button{min-height:48px;border:1px solid var(--edge);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:14px;font-weight:700;padding:2px 4px}
.fol .fav button.on{background:var(--ink);color:var(--card);border-color:var(--ink)}
.fol.min .fav,.fol.min .fblog{display:none}.fol .fav div+div{margin-top:6px}
.fol .fblog{display:block;width:100%;min-height:50px;margin-top:10px;border:1px solid var(--edge);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:16px;font-weight:800}.fol .fb button{flex:1;border:1px solid var(--edge);background:var(--card);color:var(--ink);border-radius:10px;padding:9px 6px;font-weight:700;font-size:14px;cursor:pointer}
.fol .fb button.on{background:#1a73e8;color:#fff;border-color:#1a73e8}.fol .fb button.end{color:#b3261e}
.fol .bar{height:6px;border-radius:3px;background:#e6e6e6;margin:8px 0 2px;overflow:hidden}.fol .bar i{display:block;height:100%;background:#c3262e}
.folme{width:20px;height:20px}
.fol .fprf{margin-bottom:6px}.fol .fprf svg{display:block;width:100%;height:auto;margin:4px 0 0}.fol .fprf text{font:700 21px system-ui,sans-serif;fill:currentColor;opacity:.75}
.fol.min .fprf{display:none}
.fol .fmin{flex:none;width:56px;height:48px;border:2px solid var(--ink);background:var(--card);color:var(--ink);border-radius:12px;font-size:26px;font-weight:800;cursor:pointer;line-height:1}
.fol.min{top:64px;bottom:auto;right:8px;padding:8px 10px}
@media(min-width:860px){.fol.min{right:auto}}
.fol.min .fst,.fol.min .bar,.fol.min .fb,.fol.min .fg>div:nth-child(n+3){display:none}
.fol.min .fg{grid-template-columns:repeat(2,auto);gap:14px;text-align:left;margin-top:4px}.fol.min .fg b{font-size:17px}
.fol.min .fh b{font-size:14px;-webkit-line-clamp:1}
.folme i{position:absolute;inset:0;border-radius:50%;background:#1a73e8;border:3px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25),0 2px 6px rgba(0,0,0,.35)}
</style>`);
let F=null;
const toR=Math.PI/180,ER=6371000;
const dm=(a,b)=>{const dl=(b[0]-a[0])*toR,dn=(b[1]-a[1])*toR;const h=Math.sin(dl/2)**2+Math.cos(a[0]*toR)*Math.cos(b[0]*toR)*Math.sin(dn/2)**2;return 2*ER*Math.asin(Math.min(1,Math.sqrt(h)))};
const fk=m=>m<1000?Math.round(m/10)*10+" m":(m/1000).toLocaleString("es-ES",{minimumFractionDigits:1,maximumFractionDigits:1})+" km";
const fm=m=>Math.round(m).toLocaleString("es-ES")+" m";

// distancias acumuladas y desnivel acumulado (con un margen de 4 m para que el ruido del GPS no sume)
function prep(r,rev){let ln=r.gx.ln.map(p=>[p[0],p[1],p[2]]);if(rev)ln.reverse();
  const n=ln.length,cum=new Float64Array(n),up=new Float64Array(n),dn=new Float64Array(n);let U=0,D=0,ref=ln[0][2];
  for(let i=1;i<n;i++){cum[i]=cum[i-1]+dm(ln[i-1],ln[i]);const e=ln[i][2];
    if(e!=null&&ref!=null){const d=e-ref;if(d>=4){U+=d;ref=e}else if(d<=-4){D-=d;ref=e}}else if(ref==null)ref=e;
    up[i]=U;dn[i]=D}
  // el track del mapa está simplificado y mide algo menos: se ajusta a los km del GPX original
  const k=r.gx.km&&cum[n-1]?r.gx.km*1000/cum[n-1]:1;if(k>1&&k<1.3)for(let i=0;i<n;i++)cum[i]*=k;
  return{ln,cum,up,dn,tot:cum[n-1]}}
const at=(arr,i,t)=>arr[i]+(i+1<arr.length?(arr[i+1]-arr[i])*t:0);

// el punto del track más cercano; si el track pasa dos veces por el mismo sitio (ida y vuelta), el más cercano a donde ibas
function locate(lat,lon){const T=F.T,ln=T.ln,c=Math.cos(lat*toR),X=p=>(p[1]-lon)*toR*ER*c,Y=p=>(p[0]-lat)*toR*ER;
  const cand=[];let best=1e12;
  for(let i=0;i<ln.length-1;i++){const ax=X(ln[i]),ay=Y(ln[i]),bx=X(ln[i+1]),by=Y(ln[i+1]),vx=bx-ax,vy=by-ay,l2=vx*vx+vy*vy;
    let t=l2?-(ax*vx+ay*vy)/l2:0;t=t<0?0:t>1?1:t;const px=ax+vx*t,py=ay+vy*t,d=Math.hypot(px,py);cand.push([d,i,t]);if(d<best)best=d}
  let pick=null,pd=1e12;
  for(const k of cand){if(k[0]>best+20)continue;const s=at(T.cum,k[1],k[2]),dd=Math.abs(s-F.s)+(s<F.s-150?1e6:0);if(dd<pd){pd=dd;pick=k}}
  return{d:pick[0],i:pick[1],t:pick[2],s:at(T.cum,pick[1],pick[2])}}

function panelHTML(){const r=F.r;
  return`<div class="fh"><b>${esc(routeTitle(r))}</b><button data-fmin class="fmin" aria-label="Minimizar">▾</button></div>
  <div class="fst wait" data-fst>📡 Buscando tu posición…</div>
  <div class="bar"><i data-fbar style="width:0"></i></div><div class="fprf" data-fprf>${perfil(0)}</div>
  <div class="fg"><div><small>Hecho</small><b data-fdone>—</b></div><div><small>Falta</small><b data-fleft>${fk(F.T.tot)}</b></div>
   <div><small>Subida que falta</small><b data-fup>+${fm(F.T.up[F.T.up.length-1])}</b></div><div><small>Bajada que falta</small><b data-fdn>−${fm(F.T.dn[F.T.dn.length-1])}</b></div></div>
  <div class="fb"><button data-fc class="on">◎ Centrar</button><button data-fr title="Si haces la ruta desde el otro extremo">⇄ Al revés</button><button data-fx class="end">✕ Terminar</button></div>
  ${F.bu?`<button data-fblog class="fblog">📖 Leer la entrada del blog</button>`:""}
  ${(()=>{const m=modoAv(),D=distAv(),b=(k,t)=>`<button data-fav="${k}" class="${m===k?"on":""}">${t}</button>`,d=k=>`<button data-fad="${k}" class="${D===k?"on":""}">A ${k} m</button>`;return`<div class="fav"><small>Si me salgo del track:</small><div>${d(30)}${d(50)}${d(100)}</div><div>${b("vs","🔊 Vibrar y sonar")}${b("v","📳 Solo vibrar")}${b("no","🔕 Nada")}</div></div>`})()}`}
/* 23 dic 2026 (José Vallina): «A 30 / 50 / 100 m»; antes siempre 100 m. Por defecto 50. Con el GPS poco preciso no avisa.
   📖 Leer la entrada del blog (BLOGTXT): se abre por la parte del texto que toca según lo que llevas de ruta */
/* 9 nov 2026: aviso al salirse del track (a más de 100 m), con ajuste: vibrar y sonar / solo vibrar / nada. Solo con la pantalla encendida */
/* 27 nov 2026 (idea de Rocío): perfil de la ruta en el panel, con lo hecho más oscuro y dónde estás */
function perfil(hasta){const T=F.T,P=[];for(let i=0;i<T.ln.length;i++){const e=T.ln[i][2];if(e!=null&&isFinite(e))P.push([T.cum[i],+e])}
  if(P.length<2||!(P[P.length-1][0]>0))return"";
  const st=Math.ceil(P.length/300),Q=P.filter((p,i)=>i%st===0||i===P.length-1),col="#c3262e";
  const W=600,H=150,pl=58,pr=10,pt=12,pb=28,X=Q[Q.length-1][0];let mn=1e9,mx=-1e9;for(const p of Q){if(p[1]<mn)mn=p[1];if(p[1]>mx)mx=p[1]}
  const lo=Math.floor((mn-20)/50)*50,hi=Math.max(lo+100,Math.ceil((mx+20)/50)*50);
  const x=d=>(pl+(W-pl-pr)*d/X).toFixed(1),y=e=>(pt+(H-pt-pb)*(1-(e-lo)/(hi-lo))).toFixed(1),B=H-pb;
  const pts=Q.map(p=>x(p[0])+","+y(p[1])).join(" ");let hec="",yo="";
  if(hasta>0){const h=Math.min(X,hasta);let j=Q.findIndex(p=>p[0]>=h);if(j<0)j=Q.length-1;
    const a=Q[Math.max(0,j-1)],b=Q[j],eh=b[0]>a[0]?a[1]+(b[1]-a[1])*(h-a[0])/(b[0]-a[0]):b[1];
    const A=Q.slice(0,j).filter(p=>p[0]<h).map(p=>x(p[0])+","+y(p[1]));A.push(x(h)+","+y(eh));
    hec=`<polygon points="${x(0)},${B} ${A.join(" ")} ${x(h)},${B}" fill="${col}" fill-opacity=".42"/>`;
    yo=`<line x1="${x(h)}" x2="${x(h)}" y1="${pt}" y2="${B}" stroke="${col}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${x(h)}" cy="${y(eh)}" r="9" fill="#fff" stroke="${col}" stroke-width="5"/>`}
  return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Perfil de la ruta"><polygon points="${x(0)},${B} ${pts} ${x(X)},${B}" fill="${col}" fill-opacity=".13"/>${hec}
   <polyline points="${pts}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round"/><line x1="${pl}" x2="${W-pr}" y1="${B}" y2="${B}" stroke="currentColor" stroke-opacity=".25"/>
   <text x="${pl-6}" y="${+y(hi)+7}" text-anchor="end">${hi.toLocaleString("es-ES")}</text><text x="${pl-6}" y="${+y(lo)+2}" text-anchor="end">${lo.toLocaleString("es-ES")}</text>
   <text x="${pl}" y="${H-4}">0</text><text x="${W-pr}" y="${H-4}" text-anchor="end">${(X/1000).toLocaleString("es-ES",{maximumFractionDigits:1})} km</text>${yo}</svg>`}
const modoAv=()=>{try{return localStorage.getItem("ldc-avisofuera")||"vs"}catch(e){return"vs"}};
const distAv=()=>{let d=50;try{d=+localStorage.getItem("ldc-avisodist")||50}catch(e){}return[30,50,100].includes(d)?d:50};
function avisoFuera(){const m=modoAv();if(m==="no")return;vib([400,200,400]);if(m==="vs")beep()}
const Q=s=>F&&F.el.querySelector(s);
function status(cls,html){const e=Q("[data-fst]");if(!e)return;e.className="fst "+cls;e.innerHTML=html}

function draw(){const T=F.T,ll=T.ln.map(p=>[p[0],p[1]]);
  if(F.lay)F.lay.remove();
  F.done=L.polyline([],{color:"#7a7a7a",weight:5,opacity:.9,interactive:false});
  F.lay=L.layerGroup([L.polyline(ll,{color:"#fff",weight:8,opacity:.9,interactive:false}),L.polyline(ll,{color:"#c3262e",weight:5,opacity:.95,interactive:false}),F.done,
    L.circleMarker(ll[0],{radius:7,color:"#fff",weight:2,fillColor:"#2a7a3b",fillOpacity:1,interactive:false}).bindTooltip("Inicio",{direction:"top"}),
    L.circleMarker(ll[ll.length-1],{radius:7,color:"#fff",weight:2,fillColor:"#222",fillOpacity:1,interactive:false}).bindTooltip("Final",{direction:"top"})]).addTo(map);
  F.me=L.marker(ll[0],{icon:L.divIcon({className:"folme",html:"<i></i>",iconSize:[20,20]}),interactive:false,zIndexOffset:2000});
  F.acc=L.circle(ll[0],{radius:10,color:"#1a73e8",weight:1,fillColor:"#1a73e8",fillOpacity:.12,interactive:false})}

function beep(){try{const A=new (window.AudioContext||window.webkitAudioContext)();[0,.35].forEach(d=>{const o=A.createOscillator(),g=A.createGain();o.frequency.value=880;o.connect(g);g.connect(A.destination);g.gain.setValueAtTime(.25,A.currentTime+d);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+d+.28);o.start(A.currentTime+d);o.stop(A.currentTime+d+.3)});setTimeout(()=>A.close(),1200)}catch(e){}}
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

function fix(pos){if(!F)return;const c=pos.coords,la=c.latitude,lo=c.longitude,acc=c.accuracy||30;F.fixes++;
  F.me.setLatLng([la,lo]);F.acc.setLatLng([la,lo]).setRadius(acc);if(!map.hasLayer(F.me)){F.acc.addTo(map);F.me.addTo(map)}
  if(F.follow)map.setView([la,lo],Math.max(map.getZoom(),15),{animate:true});
  const T=F.T,p=locate(la,lo),thr=Math.max(100,Math.min(150,acc*1.3));   // para ir marcando lo hecho: generoso (9 nov 2026: 100 m)
  // 23 dic 2026: el aviso de «te has salido», a la distancia elegida (30/50/100 m). Vuelves a estar en la ruta a 7/10 de esa distancia.
  // Con el GPS poco preciso (más de 8/10 de la distancia, mínimo 25 m) no cuenta para salirte
  const D=distAv(),dentro=p.d<=(F.off>=2?D*0.7:D),imp=acc>Math.max(25,D*0.8);
  if(p.d<=thr){F.s=p.s;F.i=p.i;F.t=p.t}   // la posición en el track solo cambia si estás encima
  const s=F.s,left=Math.max(0,T.tot-s),i=F.i||0,t=F.t||0;
  Q("[data-fdone]").textContent=fk(s);Q("[data-fleft]").textContent=fk(left);
  Q("[data-fup]").textContent="+"+fm(T.up[T.up.length-1]-at(T.up,i,t));Q("[data-fdn]").textContent="−"+fm(T.dn[T.dn.length-1]-at(T.dn,i,t));
  Q("[data-fbar]").style.width=(T.tot?s/T.tot*100:0).toFixed(1)+"%";
  if(!F.min&&Math.abs((F.ps||0)-s)>=10){F.ps=s;const pf=Q("[data-fprf]");if(pf)pf.innerHTML=perfil(s)}
  const dl=[];for(let k=0;k<=i;k++)dl.push([T.ln[k][0],T.ln[k][1]]);const lp=T.ln[i+1]?[T.ln[i][0]+(T.ln[i+1][0]-T.ln[i][0])*t,T.ln[i][1]+(T.ln[i+1][1]-T.ln[i][1])*t]:null;if(lp&&F.on)dl.push(lp);F.done.setLatLngs(F.on?dl:[]);
  // altura: en la ruta, la del track en ese punto; fuera, la del GPS corregida. El GPS de Android da la altura sobre el elipsoide
  // (unos 50 m más que sobre el mar en España): se corrige con lo aprendido al ir por la ruta, o con 50 m de partida
  const ta=T.ln[i][2]!=null?(T.ln[i+1]&&T.ln[i+1][2]!=null?T.ln[i][2]+(T.ln[i+1][2]-T.ln[i][2])*t:T.ln[i][2]):null;
  // altura: la del modelo del terreno en tu posición (con cobertura); si no, la del track cuando vas por él; la del GPS no se enseña (no es fiable)
  demPide(c.latitude,c.longitude);const dz=DEM&&dm([DEM.la,DEM.lo],[c.latitude,c.longitude])<60?DEM.v:null;
  const alt=dz!=null?` · ${fm(dz)}`:(p.d<=thr&&ta!=null?` · ${fm(ta)}`:"");
  if(dentro||(imp&&F.on&&F.off<2&&p.d<=thr)){
    if(!F.on){F.on=true;if(F.fixes>1)vib(120)}
    if(F.off){F.off=0;if(modoAv()!=="no")vib(120);toast("De nuevo en la ruta")}
    if(left<60&&s>T.tot*0.5){if(!F.fin){F.fin=true;vib([200,100,200,100,400])}status("fin","🏁 ¡Has llegado al final de la ruta!")}
    else status("ok",`✓ En la ruta${alt}${dentro?"":" · GPS poco preciso"}`)}
  else if(!F.on){ // aún no has llegado al track
    const ds=dm([la,lo],T.ln[0]);
    status("far",ds<=p.d+30?`Estás a ${fk(ds)} del inicio · <a href="https://www.google.com/maps/dir/?api=1&destination=${T.ln[0][0]},${T.ln[0][1]}" target="_blank" rel="noopener">Cómo llegar</a>`:`Estás a ${fk(p.d)} del track`)}
  else if(imp&&F.off<2){if(p.d<=thr)status("ok",`✓ En la ruta${alt} · GPS poco preciso`);else status("wait",`📡 GPS poco preciso (±${Math.round(acc)} m)…`)}
  else{F.off++;
    if(F.off===2)avisoFuera()
    if(F.off>=2)status("off",`⚠️ Te has salido de la ruta: el track está a ${fk(p.d)}`);else status("ok",`✓ En la ruta${alt}`)}
  save()}
function err(e){if(!F)return;status("wait",e&&e.code===1?"⛔ La app no tiene permiso para usar tu ubicación. Actívalo en los ajustes del navegador.":"📡 Sin señal de GPS todavía…")}

let DEM=null,DEMT=0;
async function demPide(la,lo){if(!navigator.onLine||Date.now()-DEMT<15000)return;if(DEM&&dm([DEM.la,DEM.lo],[la,lo])<25)return;DEMT=Date.now();
  try{const j=await(await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${la.toFixed(5)}&longitude=${lo.toFixed(5)}`)).json();const v=j&&j.elevation&&j.elevation[0];if(v!=null&&isFinite(v))DEM={la,lo,v:Math.round(v)}}catch(e){}}
async function wake(){try{if(navigator.wakeLock&&document.visibilityState==="visible")F.wl=await navigator.wakeLock.request("screen")}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(F&&document.visibilityState==="visible")wake()});
const save=()=>{if(F)store.set(FK,{u:F.r.u,rev:F.rev,s:F.s,i:F.i,tt:F.t,on:F.on,t:Date.now()})};

/* 23 dic 2026: la entrada del blog de la ruta (las del grupo: r.u; las de colaboradores: r.bu) */
const blogDe=r=>{const u=r&&(r.bu||r.u);return typeof u==="string"&&/^https?:\/\/[^/]+\/./.test(u)&&!/\.(gpx|kml|kmz|jpe?g|png)(\?|$)/i.test(u)?u:""};
function start(r,rev,resume){if(!r||!r.gx)return;
  if(!resume&&r.gx.dib&&typeof toast==="function")toast("✏️ Ojo: track dibujado sobre el mapa, solo orientativo. No te fíes de él al 100 %");
  if(!resume&&typeof window.SEGUIR_NATIVO==="function")return window.SEGUIR_NATIVO(r,rev);   // en la app del APK: a la pantalla de grabar del móvil
  if(!r.gx.ln){toast("Preparando el track…");loadTracks().then(ok=>{if(ok&&r.gx.ln)start(r,rev,resume);else toast("Sin conexión: no puedo cargar el track ahora")});return}
  if(!navigator.geolocation){toast("Este aparato no da la ubicación");return}
  stop(true);
  if(typeof ovCloseAll==="function")ovCloseAll();if(typeof showView==="function")showView("mapa");if(window.showTrack)showTrack(null);sheet.hidden=true;sheet.classList.remove("full");
  F={r,rev:!!rev,T:prep(r,!!rev),s:0,i:0,t:0,on:false,off:0,fin:false,fixes:0,follow:true,bu:blogDe(r)};
  if(F.bu&&window.BLOGTXT)BLOGTXT.prepara(F.bu).catch(()=>{});   // se guarda ya, para leerla sin cobertura
  if(resume&&resume.rev===F.rev){F.s=resume.s||0;F.on=!!resume.on;F.i=resume.i||0;F.t=resume.tt||0}
  // solo se ve la ruta: fuera puntos, nombres, tracks del blog, mis puntos y mis tracks (vuelven al terminar)
  window.FOLONLY=true;document.getElementById("map").classList.add("fol-only");
  if(probeC){probeC.remove();probeC=null}if(meDot){meDot.remove();meDot=null}if(typeof meAcc!=="undefined"&&meAcc){meAcc.remove();meAcc=null}if(typeof syncAllTracks==="function")syncAllTracks();MPI&&MPI.sync&&MPI.sync();
  // si tiene el mapa descargado, se pone el del IGN (el que funciona sin cobertura)
  if(window.OFFLINE&&OFFLINE.has(r.u)&&BASE!=="ign"){F.prevBase=BASE;setBase("ign")}
  F.el=document.createElement("div");F.el.className="fol";F.el.innerHTML=panelHTML();vm.appendChild(F.el);vm.classList.add("fol-on");
  L.DomEvent.disableClickPropagation(F.el);L.DomEvent.disableScrollPropagation(F.el);
  draw();map.fitBounds(L.polyline(F.T.ln.map(p=>[p[0],p[1]])).getBounds(),{padding:[30,30],paddingBottomRight:[30,F.el.offsetHeight+20]});
  F.watch=navigator.geolocation.watchPosition(fix,err,{enableHighAccuracy:true,maximumAge:2000,timeout:30000});
  wake();save()}
function stop(quiet){if(!F)return;try{navigator.geolocation.clearWatch(F.watch)}catch(e){}
  try{F.wl&&F.wl.release()}catch(e){}
  [F.lay,F.me,F.acc].forEach(l=>l&&l.remove());F.el.remove();vm.classList.remove("fol-on");if(F.prevBase)setBase(F.prevBase);
  window.FOLONLY=false;document.getElementById("map").classList.remove("fol-only");if(typeof cullMarks==="function")cullMarks();if(typeof refreshMarks==="function")refreshMarks();if(typeof syncAllTracks==="function")syncAllTracks();MPI&&MPI.sync&&MPI.sync();F=null;store.set(FK,null);if(!quiet)toast("Has dejado de seguir la ruta")}

// minimizar: el panel se queda en una tira pequeña y vuelve a verse todo el mapa (puntos, botones, capas)
function minimiza(m){if(!F)return;F.min=!!m;F.el.classList.toggle("min",F.min);const b=Q("[data-fmin]");if(b){b.textContent=F.min?"▴":"▾";b.setAttribute("aria-label",F.min?"Abrir":"Minimizar")}
  vm.classList.toggle("fol-on",!F.min);window.FOLONLY=!F.min;document.getElementById("map").classList.toggle("fol-only",!F.min);
  if(typeof cullMarks==="function")cullMarks();if(typeof refreshMarks==="function")refreshMarks();if(typeof syncAllTracks==="function")syncAllTracks();MPI&&MPI.sync&&MPI.sync()}
// si sigues el mapa con el dedo, deja de centrarse solo hasta que pulses «Centrar»
map.on("dragstart",()=>{if(F&&F.follow){F.follow=false;const b=Q("[data-fc]");if(b)b.classList.remove("on")}});
vm.addEventListener("click",e=>{if(!F||!F.el.contains(e.target))return;
  if(e.target.closest("[data-fx]")){stop();return}
  if(e.target.closest("[data-fmin]")){minimiza(!F.min);return}
  if(e.target.closest("[data-fblog]")){if(window.BLOGTXT)BLOGTXT.abre(F.bu,F.T.tot?F.s/F.T.tot:0,F.r.ti||"");return}
  {const ad=e.target.closest("[data-fad]");if(ad){const k=+ad.dataset.fad;try{localStorage.setItem("ldc-avisodist",k)}catch(er){}
    F.el.querySelectorAll("[data-fad]").forEach(x=>x.classList.toggle("on",x===ad));toast(`Te avisará si te separas más de ${k} m del track`);return}}
  {const av=e.target.closest("[data-fav]");if(av){const k=av.dataset.fav;try{localStorage.setItem("ldc-avisofuera",k)}catch(er){}
    F.el.querySelectorAll("[data-fav]").forEach(x=>x.classList.toggle("on",x===av));
    toast(k==="vs"?"🔊 Si te sales del track, vibrará y sonará":k==="v"?"📳 Si te sales del track, solo vibrará":"🔕 Sin aviso al salirte del track");avisoFuera();return}}
  if(e.target.closest("[data-fpt]")){minimiza(true);if(MPI&&MPI.gps)MPI.gps();return}
  if(e.target.closest("[data-fc]")){F.follow=true;Q("[data-fc]").classList.add("on");const ll=F.me.getLatLng();if(map.hasLayer(F.me))map.setView(ll,Math.max(map.getZoom(),15));return}
  if(e.target.closest("[data-fr]")){const r=F.r,rv=!F.rev;start(r,rv);toast(rv?"Ruta al revés: empiezas por el final":"Ruta en el sentido normal");return}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-follow]");if(!b)return;e.preventDefault();e.stopPropagation();start(R[+b.dataset.follow],false)},true);

// si la app se cerró mientras seguías una ruta (hace menos de 12 h), se retoma sola
const prev=store.get(FK,null);
if(prev&&prev.u&&Date.now()-prev.t<12*3600e3){const r=R.find(x=>x.u===prev.u);if((r&&r.gx)||/^(mt|fe):/.test(prev.u))setTimeout(()=>{const rr=r||(String(prev.u).startsWith("fe:")?window.FETRK&&FETRK.ruta(+String(prev.u).slice(3)):null)||(window.MISTRACKS&&MISTRACKS.route(String(prev.u).slice(3)));if(!rr){store.set(FK,null);return}start(rr,prev.rev,prev);toast("Sigues con la ruta donde la dejaste")},900)}
window.SEGUIR={start,stop,get:()=>F,minimiza};
})();

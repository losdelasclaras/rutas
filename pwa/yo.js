/* ---------- «Yo»: ubicación en directo ----------
   1.er toque: el punto azul te sigue y el mapa se mueve contigo.
   Si mueves el mapa con el dedo deja de centrarte (el punto se sigue moviendo); otro toque vuelve a centrarte.
   Tocar con el mapa ya centrado en ti: se apaga. */
(function(){
const old=document.getElementById("b-me");if(!old)return;
const b=old.cloneNode(true);old.replaceWith(b);   // quita el comportamiento antiguo (una sola vez)
document.head.insertAdjacentHTML("beforeend",`<style>
#b-me.vivo{box-shadow:0 0 0 4px rgba(26,115,232,.35),0 2px 8px rgba(0,0,0,.25);animation:yov 1.6s ease-in-out infinite}
#b-me.vivo.suelto{animation:none;background:#fff!important;color:#1a73e8!important;border-color:#1a73e8!important}
@keyframes yov{0%,100%{box-shadow:0 0 0 3px rgba(26,115,232,.35)}50%{box-shadow:0 0 0 9px rgba(26,115,232,.12)}}
</style>`);
let W=null,W2=null,SIGUE=true,PRIMERO=true,UFINO=0;
// dos fuentes a la vez: el GPS (preciso, pero dentro de casa puede no llegar) y la aproximada del móvil (wifi y datos, al momento, como Google Maps).
// La aproximada solo se usa mientras no haya GPS reciente; en cuanto llega el GPS, manda él.
const OPF={enableHighAccuracy:true,maximumAge:3000,timeout:20000},OPA={enableHighAccuracy:false,maximumAge:60000,timeout:20000};
function gpsOk(p){UFINO=Date.now();window.__meLL=[p.coords.latitude,p.coords.longitude];fix(p)}
function aprox(p){if(Date.now()-UFINO<30000)return;window.__meLL=[p.coords.latitude,p.coords.longitude];fix(p,true)}
function mirar(){W=navigator.geolocation.watchPosition(gpsOk,err,OPF);W2=navigator.geolocation.watchPosition(aprox,()=>{},OPA)}
function soltar(){if(W!=null)navigator.geolocation.clearWatch(W);if(W2!=null)navigator.geolocation.clearWatch(W2);W=W2=null}
function apaga(msg){soltar();b.classList.remove("vivo","suelto");if(msg)toast(msg)}
function fix(p,ap){const la=p.coords.latitude,lo=p.coords.longitude;
  if(typeof showMe==="function")showMe(la,lo,p.coords.accuracy);
  if(PRIMERO){PRIMERO=false;try{ensureZone(zoneAt(la,lo))}catch(e){}map.flyTo([la,lo],Math.max(map.getZoom(),13),{duration:.8});   /* 26 dic: 13 (antes 15) para ver las rutas de alrededor */toast(ap?"Estás por aquí (aproximado, con wifi y datos); afinando con el GPS…":"Estás aquí (punto azul)");return}
  if(SIGUE)map.panTo([la,lo],{animate:true,duration:.5})}
function err(e){if(e&&e.code===1)apaga("Sin permiso de ubicación: actívalo en los ajustes del móvil para el navegador");
  else if(PRIMERO){let apk=false;try{apk=sessionStorage.getItem("ldc-apk")==="1"}catch(x){}
    toast(apk?"Todavía no te encuentro. Si sigue así, mira que la app tenga permiso: Ajustes › Aplicaciones › Los de las Claras › Permisos › Ubicación":"Todavía no tengo tu ubicación… sigo buscando")}}

b.addEventListener("click",()=>{
  if(!navigator.geolocation){toast("Este móvil no da la ubicación");return}
  if(W!=null){
    if(!SIGUE){SIGUE=true;b.classList.remove("suelto");const c=window.__meLL;toast("Te sigo otra vez");if(c)map.panTo(c);return}
    apaga("Ubicación en directo apagada");return}
  sheet.hidden=true;sheet.classList.remove("full");try{setNear(false)}catch(e){}
  toast("Buscando dónde estás… (el punto te seguirá)");PRIMERO=true;SIGUE=true;b.classList.add("vivo");b.classList.remove("suelto");
  UFINO=0;mirar()});
map.on("dragstart",()=>{if(W!=null&&SIGUE){SIGUE=false;b.classList.add("suelto")}});
// al irte de la app el móvil corta el GPS; al volver, sigue solo
// 23 nov 2026 (decidido con Jonathan): si has estado fuera más de 5 min, «Yo» se apaga y se quita el punto azul (batería, y que nadie se asuste).
// Para volver a lo de antes: quitar FUERA y la línea «if(FUERA&&…)».
let FUERA=0;const MAXF=5*60*1000;
function quitaPunto(){try{if(meDot){meDot.remove();meDot=null}if(typeof meAcc!=="undefined"&&meAcc){meAcc.remove();meAcc=null}}catch(e){}}
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="hidden"){FUERA=Date.now();return}
  if(W==null)return;
  if(FUERA&&Date.now()-FUERA>MAXF){FUERA=0;apaga("Ubicación apagada para ahorrar batería");quitaPunto();return}
  FUERA=0;soltar();mirar()});
window.YO={apaga,activo:()=>W!=null};
// botón «📍 Punto» en el mapa: guarda un punto donde estás
const fabs=document.querySelector(".fabs");
// 8 nov 2026: quitado (decidido con Jonathan): los puntos se guardan solo grabando, dentro del track. Para volver: quitar «false&&»
if(false&&fabs)fabs.insertAdjacentHTML("afterbegin",`<button class="btn ghost" id="b-pt" data-short="Marcar" title="Marcar un sitio en el mapa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>Marcar un sitio</button>`);
// dentro de la app Android (la del APK): botón «Grabar», que abre la grabadora nativa (graba con la pantalla apagada)
const enApp=(()=>{try{if(document.referrer.startsWith("android-app://es.losdelasclaras.rutas"))sessionStorage.setItem("ldc-apk","1");return sessionStorage.getItem("ldc-apk")==="1"}catch(e){return false}})();
// en el APK los mapas sin cobertura se guardan en la pantalla de grabar (que es donde se usan): fuera los de la web (Mis cosas › Mapas y sus botones)
if(enApp){document.documentElement.classList.add("apk");document.head.insertAdjacentHTML("beforeend",`<style>html.apk [data-offr],html.apk [data-offt],html.apk .offhint{display:none!important}</style>`)}
if(enApp&&fabs){fabs.insertAdjacentHTML("afterbegin",`<button class="btn ghost" id="b-grab" data-short="Grabar" title="Grabar recorrido"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4" fill="#c3262e" stroke="none"/></svg>Grabar</button>`);
  document.getElementById("b-grab").addEventListener("click",()=>{location.href="intent://grabar?b="+buzon()+"#Intent;scheme=ldcgrabar;package=es.losdelasclaras.rutas;end"})}
/* 4 dic 2026: botón «Mapa» al lado de Grabar (idea de un profesor de orientación: el mapa sin cobertura solo se ofrecía al darle a Seguir,
   ya en la salida y quizá sin cobertura). Con la ficha de una ruta abierta: abre la pantalla de grabar con su track y la pregunta de
   guardar el mapa de la zona (lo mismo que Seguir: mismo guardado; al seguirla luego, lo reconoce y no lo baja otra vez).
   Sin ruta abierta: encuadras la zona que quieras y se guarda igual (Capas › Mapa de una zona para grabar sin cobertura). */
if(enApp&&fabs){document.getElementById("b-grab").insertAdjacentHTML("afterend",`<button class="btn ghost" id="b-mapoff" data-short="Mapa" title="Guardar el mapa para ir sin cobertura"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M12 8v7m-3-3l3 3 3-3" stroke="#2a7a3b" stroke-width="2.4"/></svg></button>`);
  document.getElementById("b-mapoff").addEventListener("click",()=>{const sh=document.getElementById("sheet"),s=sh&&!sh.hidden&&sh.querySelector(".fru .fracts .frseg");
    if(s){window.__mapaOff=true;s.click();setTimeout(()=>{window.__mapaOff=false},120000);return}
    if(window.OFFLINE&&OFFLINE.zona){OFFLINE.zona();toast("Encuadra la zona y toca «Descargar esta zona». Para el mapa de una ruta: ábrela y toca «Mapa»",6000)}})}
/* en la app del APK, Chrome no le da la ubicación a la web: se la pide a Android (intent://ubicar) y vuelve con #yo=lat,lon,precisión,hora,para.
   Al volver la página se recarga: la posición se guarda un par de minutos y se repite lo que se había tocado (Yo, Cerca de mí, Punto, Más cerca…). */
if(enApp&&navigator.geolocation){const G=navigator.geolocation,gcp=G.getCurrentPosition.bind(G),wp=G.watchPosition.bind(G),cw=G.clearWatch.bind(G);
  const KF="ldc-yo-fresca",fake=f=>({coords:{latitude:f.lat,longitude:f.lon,accuracy:f.acc,altitude:null,altitudeAccuracy:null,heading:null,speed:null},timestamp:f.t});
  const fresca=()=>{try{const f=JSON.parse(sessionStorage.getItem(KF)||"null");return f&&Date.now()-f.t<120000?f:null}catch(e){return null}};
  let PARA="yo",ULT=0;
  document.addEventListener("click",e=>{const t=e.target;PARA=t.closest("#b-pt")?"punto":t.closest("[data-cme],#b-cerca,.cdq [data-q=\"yo\"]")?"cerca":t.closest("[data-ordgps],[data-ord]")?"orden":t.closest("[data-lnear]")?"listas":t.closest("#b-me")?"yo":PARA},true);
  // 23 nov 2026: «Cerca de mí» de Explorar (botón 🎯 del diálogo «Cerca de…») volvía al mapa: no se reconocía como «cerca». Ahora sí, y se vuelve a la misma pestaña (Rutas, Cumbres o Lugares)
  const vistaE=()=>["rutas","cumbres","lugares"].find(k=>{const v=document.getElementById("v-"+k);return v&&!v.hidden});
  const pide=()=>{if(Date.now()-ULT<10000)return;ULT=Date.now();try{const v=vistaE();if(v)localStorage.setItem("ldc-yo-vista",v);else localStorage.removeItem("ldc-yo-vista")}catch(e){}location.href="intent://ubicar?p="+PARA+"#Intent;scheme=ldcubicar;package=es.losdelasclaras.rutas;end"};
  G.getCurrentPosition=(ok,err,o)=>{const f=fresca();if(f){setTimeout(()=>ok&&ok(fake(f)),0);return}let hecho=false;
    gcp(p=>{if(!hecho){hecho=true;ok&&ok(p)}},()=>{},o);setTimeout(()=>{if(!hecho)pide()},1500)};
  G.watchPosition=(ok,err,o)=>{const f=fresca();let hubo=false;if(f){hubo=true;setTimeout(()=>ok&&ok(fake(f)),0)}
    const w=wp(p=>{hubo=true;ok&&ok(p)},e=>{if(!hubo)pide();err&&err(e)},o);setTimeout(()=>{if(!hubo)pide()},1500);return w};
  G.clearWatch=k=>cw(k);
  const lee=()=>{const h=location.hash||"";let m=/^#yo=(-?[\d.]+),(-?[\d.]+),(\d+),(\d+),?([a-z]*)/.exec(h),nada=/^#yonada=/.test(h);if(!m&&!nada)return;
    try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
    if(nada){toast("No he podido saber dónde estás. Mira que la ubicación del móvil esté encendida.");return}
    const f={lat:+m[1],lon:+m[2],acc:+m[3],t:Date.now()},para=m[5]||"yo";try{sessionStorage.setItem(KF,JSON.stringify(f))}catch(e){}
    store.set("ldc-ultpos",{lat:f.lat,lon:f.lon,t:f.t});
    setTimeout(()=>{if(para==="cerca"&&window.CERCA){let v=null;try{v=localStorage.getItem("ldc-yo-vista")}catch(e){}CERCA.yo(v||"rutas")}
      else if(para==="punto"&&window.MISPUNTOS&&MISPUNTOS.gps)MISPUNTOS.gps();
      else if(para==="orden"){showView("rutas");renderList()}
      else if(para==="listas"){showView("mios");setTimeout(()=>{const b=document.querySelector("[data-lnear]");if(b)b.click()},300)}
      else{showView("mapa");if(typeof showMe==="function")showMe(f.lat,f.lon,f.acc);map.setView([f.lat,f.lon],Math.max(map.getZoom(),13));toast(f.acc>100?"Estás por aquí (aproximado)":"Estás aquí (punto azul)")}},900)};
  addEventListener("hashchange",lee);setTimeout(lee,600)}
/* en la app del APK, «▶ Seguir» abre la pantalla de grabar del móvil con el track (allí el GPS es el de Android y siempre funciona; se puede grabar a la vez) */
if(enApp){
  window.SEGUIR_NATIVO=function(r,rev){
    if(!r.gx.ln){toast("Preparando el track…");loadTracks().then(ok=>{if(ok&&r.gx.ln)SEGUIR_NATIVO(r,rev);else toast("Sin conexión: no puedo cargar el track ahora")});return}
    let ln=r.gx.ln.map(q=>[+(+q[0]).toFixed(6),+(+q[1]).toFixed(6),q[2]!=null&&isFinite(q[2])?Math.round(q[2]):null]);if(rev)ln.reverse();
    if(ln.length>1500&&window.COMPARTIR&&COMPARTIR.simple){let t=2;while(ln.length>1500&&t<40){ln=COMPARTIR.simple(ln,t);t*=1.5}}
    const n=(typeof routeTitle==="function"&&r.p?routeTitle(r):r.ti||r.n)||"Track";
     // 23 dic 2026: la entrada del blog, para leerla en la pantalla de grabar (APK nuevo; el viejo no hace caso de S.u)
     const bu0=r.bu||r.u,bu=typeof bu0==="string"&&/^https:\/\/[^/]+\/./.test(bu0)&&!/\.(gpx|kml|kmz|jpe?g|png)(\?|$)/i.test(bu0)?bu0:"";
    location.href="intent://seguir?b="+buzon()+"#Intent;scheme=ldcgrabar;package=es.losdelasclaras.rutas;S.n="+encodeURIComponent(String(n).slice(0,90))+";S.t="+encodeURIComponent(JSON.stringify(ln))+(bu?";S.u="+encodeURIComponent(bu):"")+(window.__mapaOff?";S.m=1":"")+";end";window.__mapaOff=false}}
/* 19 nov 2026: el APK abre la web con «?pend=N» = grabaciones que siguen en el móvil esperando cobertura para pasar a Mis cosas.
   Mientras haya, Mis cosas › Guardado lo dice (antes no salía nada y asustaba). Se quita al recogerlas. */
/* 21 nov 2026: «?mapas=N» = zonas de mapa sin cobertura guardadas en la pantalla de grabar (para enseñarlo en Mis cosas) */
{const q=new URLSearchParams(location.search).get("mapas");if(q!=null)try{localStorage.setItem("ldc-mapasoff",String(+q||0))}catch(e){}}
window.ABRE_MAPAS=()=>{location.href="intent://mapas?b="+buzon()+"#Intent;scheme=ldcgrabar;package=es.losdelasclaras.rutas;end"};
{const q=new URLSearchParams(location.search).get("pend");if(q!=null)try{if(+q>0)localStorage.setItem("ldc-pendgrab",String(+q));else localStorage.removeItem("ldc-pendgrab")}catch(e){}}
/* buzón: la grabadora del APK deja ahí lo grabado (Firestore buzon/{código}) y aquí se recoge y se guarda en Mis tracks */
function buzon(){let b=null;try{b=localStorage.getItem("ldc-buzon")}catch(e){}
  if(!b||!/^[A-Za-z0-9]{20,40}$/.test(b)){const A="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";b="";for(const x of crypto.getRandomValues(new Uint8Array(24)))b+=A[x%A.length];try{localStorage.setItem("ldc-buzon",b)}catch(e){}}let u=0;try{u=JSON.parse(localStorage.getItem("ldc-uso")||"{}").yo?1:0}catch(e){}   // 21 dic 2026: «u=1» = móvil de administrador: la pantalla de grabar no cuenta en «Qué se usa»
  return b+"&p="+(window.__prob?1:0)+"&u="+u}
/* 12 dic 2026: «p=1» = administrador o editor (probador): en la pantalla de grabar ve lo que está en pruebas (📡 en directo) */
function miraProb(){try{if(window.SELECCIONES&&SELECCIONES.puedo)SELECCIONES.puedo().then(v=>{window.__prob=!!v}).catch(()=>{})}catch(e){}}
setTimeout(miraProb,4000);setInterval(miraProb,60000);
let RECOG=false,ESPERA=0;
/* 24 dic 2026 (Nuberu: «me dijo que ya estaba en Mis cosas y no está»): la grabación tiene que llegar sola y no perderse.
   · Todo lo que pasa con el buzón se apunta en el informe de fallos (antes, si algo fallaba, no quedaba rastro).
   · Si una grabación da error, el buzón NO se vacía: se reintenta (antes, un error lo dejaba sin recoger para siempre y sin aviso).
   · Se reintenta solo: al abrir la app, al volver a ella, al volver la cobertura y cada 45 s durante 10 min (no solo al abrir).
   · Copia de seguridad de lo recibido (3 días): si la grabación desaparece de Mis cosas sin que la borres tú (p. ej. si la copia
     de la cuenta la pisa al juntar), se vuelve a poner sola. */
/* 25 dic 2026: «sin conexión» no es un fallo (se reintenta solo): se apunta en el informe del móvil pero no va al panel 🐞 */
const SINRED=/offline|unavailable|network|Failed to fetch|sin conexi|deadline|timeout|ERR_INTERNET/i;
const dg=(m,err,av)=>{try{if(window.DIAG){DIAG.apunta(err?"ERROR":"buzón",m);if((err||av)&&DIAG.envia&&!SINRED.test(m))DIAG.envia("grabación",m,"buzón","")}}catch(e){}};   // los fallos y las recuperaciones llegan también al panel 🐞 del administrador
const RK="ldc-recib",rl=()=>{try{return JSON.parse(localStorage.getItem(RK)||"{}")}catch(e){return{}}},rs=o=>{try{localStorage.setItem(RK,JSON.stringify(o));return true}catch(e){return false}};
function guardaCopia(os){const r=rl(),ah=Date.now();for(const k in r)if(ah-r[k].t>3*864e5)delete r[k];
  for(const o of os)r[String(o.id)]={t:ah,o};const ks=Object.keys(r).sort((a,b)=>r[b].t-r[a].t);for(const k of ks.slice(5))delete r[k];
  while(!rs(r)&&Object.keys(r).length){const v=Object.keys(r).sort((a,b)=>r[a].t-r[b].t)[0];delete r[v]}}
function vigila(){const MPI=window.MISPUNTOS;if(!MPI)return;const r=rl(),ks=Object.keys(r);if(!ks.length)return;
  let del={};try{del=JSON.parse(localStorage.getItem("ldc-tr-del")||"{}")}catch(e){}
  const ts=MPI.tracks(),falta=ks.filter(k=>!del[k]&&Date.now()-r[k].t<3*864e5&&!ts.some(t=>String(t.id)===k||(t.src==="grab"&&r[k].o.f&&t.f===r[k].o.f)));
  if(!falta.length)return;const nue=ts.slice();for(const k of falta)nue.push(r[k].o);
  if(MPI.saveTracks(nue)!==false){dg("«"+falta.map(k=>r[k].o.n).join("», «")+"» había desaparecido de Mis cosas: vuelta a poner",0,1);toast(falta.length>1?"✅ Tus grabaciones están en Mis cosas":`✅ «${r[falta[0]].o.n}» está en Mis cosas`)}}
function engancha(){const MPI=window.MISPUNTOS;if(!MPI||MPI.__vig)return;MPI.__vig=1;
  const set0=MPI.set,save0=MPI.saveTracks;
  MPI.set=function(){const x=set0.apply(this,arguments);setTimeout(vigila,300);return x};   // lo que llega de la cuenta
  MPI.saveTracks=function(a){   // si la quitas tú (Quitar de mis tracks), la copia se olvida
    try{const r=rl(),ids=new Set((a||[]).map(t=>String(t.id)));let c=false;for(const k in r)if(!ids.has(k)&&MPI.tracks().some(t=>String(t.id)===k)){delete r[k];c=true}if(c)rs(r)}catch(e){}
    return save0.apply(this,arguments)}}
async function recoger(){engancha();let b=null;try{b=localStorage.getItem("ldc-buzon")}catch(e){}if(!b||RECOG||!navigator.onLine||!window.LDCFB||!window.MISPUNTOS)return;
  // 15 nov 2026: si hay cuenta, se espera a que esté conectada y juntada (hasta 30 s), para que su copia no pise la grabación recién llegada
  if(LDCFB.listo&&!LDCFB.listo()&&ESPERA<15){ESPERA++;setTimeout(recoger,2000);return}ESPERA=0;RECOG=true;
  try{const a=await LDCFB.load(),fs=a.fs,ref=fs.doc(a.db,"buzon",b),d=await fs.getDoc(ref);
    if(d.exists()){const l=JSON.parse(d.data().j||"[]"),MPI=window.MISPUNTOS,ts=MPI.tracks().slice();let ult=null,n=0,nw=0,np=0,cambio=false,fallo=0;const nuevos=[];
      dg(`llegan ${l.length} cosa${l.length===1?"":"s"} de la pantalla de grabar (${l.map(it=>(it.n||"sin nombre")+": "+((it.p||[]).length)+" puntos de track, "+((it.w||[]).length)+" puntos").join(" · ")})`);
      const MP0=MPI.get(),nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),r5=v=>Math.round(v*1e5)/1e5;
      const dia=v=>{const t=new Date(v);return isNaN(t)?"":t.toLocaleDateString("es-ES")};
      // 8 nov 2026: los puntos de una grabación van DENTRO de su track (o.w), con su foto aparte (como los de Mis puntos)
      const pto=w=>{const[n,la,lo,al,t,ic,nt,fo]=w;if(!isFinite(la)||!isFinite(lo))return null;
        const p={id:nid(),n:n||"Punto",ic:ic||"otro",nota:nt||"",lat:r5(la),lon:r5(lo),t:t||Date.now()};if(al!=null&&isFinite(al))p.a=Math.round(al);
        if(fo&&/^data:image\//.test(fo)&&MPI.fotoPut){p.fo=1;MPI.fotoPut(p.id,fo)}
        // 13 dic 2026: desde la APK 83 cada foto viaja en su propio documento (buzon/<código>f…) y el punto lleva «@id»: antes, con
        // muchas fotos la grabación pasaba de 0,9 MB y la APK quitaba TODAS las fotos para que el track pudiera pasar (Dani, 13 dic)
        else if(fo&&/^@[A-Za-z0-9]{10,80}$/.test(fo)&&MPI.fotoPut){p.fo=1;const fr=fs.doc(a.db,"buzon",fo.slice(1));
          fs.getDoc(fr).then(fd=>{const j=fd.exists()&&fd.data().j;if(j&&/^data:image\//.test(j)){MPI.fotoPut(p.id,j);fs.deleteDoc(fr).catch(()=>{});try{MPI.guarda&&MPI.saveTracks&&MPI.saveTracks(MPI.tracks().slice())}catch(e){}}}).catch(e=>{try{DIAG.apunta("ERROR","foto del buzón: "+(e.message||e))}catch(_){}})}
        return p};
      const meter=(o,ws)=>{o.w=o.w||[];let k=0;for(const w of ws){if(o.w.some(q=>Math.abs(q.lat-w[1])<1e-5&&Math.abs(q.lon-w[2])<1e-5&&q.n===(w[0]||"Punto")))continue;const p=pto(w);if(p){o.w.push(p);k++}}o.w.sort((x,y)=>x.t-y.t);return k};
      for(const it of l){try{const ws=it.w||[],pts=(it.p||[]).map(q=>[q[0],q[1]]);
        if(pts.length<2){   // puntos sueltos (APK antiguos, guardados sin grabar): como antes, a Mis puntos
          for(const w of ws){const[n0,la,lo]=w;if(!isFinite(la)||!isFinite(lo))continue;if(MP0.some(q=>Math.abs(q.lat-la)<1e-5&&Math.abs(q.lon-lo)<1e-5&&q.n===n0))continue;const p=pto(w);if(!p)continue;p.f=new Date(p.t).toISOString();delete p.t;MPI.addPoint(p);np++}continue}
        const ya=ts.find(t=>t.src==="grab"&&t.f===new Date(it.t0).toISOString());
        // ¿ya está ese recorrido en la app (cargado a mano desde el GPX)? mismo día y salida a menos de 200 m → se le meten los puntos
        const igual=ya||ts.find(t=>{if(t.src==="blog")return false;const q=MPI.ptsOf?MPI.ptsOf(t):t.pts;if(!q||q.length<2)return false;
          const d0=map.distance([q[0][0],q[0][1]],pts[0]);const dd=[t.fh,t.tm&&t.tm.a,t.f].filter(Boolean).map(dia);return d0<200&&dd.includes(dia(it.t0))});
        if(igual){if(igual.src!=="grab"&&!igual.gr){igual.gr=1;if(MPI.desn)MPI.desn(igual);cambio=true;ult=igual}   // es una grabación: desnivel con el filtro de lo grabado
          if(ws.length){const k=meter(igual,ws);if(k){nw+=k;cambio=true;ult=igual}}dg(`«${it.n||"grabación"}» ya estaba en Mis cosas como «${igual.n}»${ya?"":" (mismo día y misma salida)"}: se le añaden sus puntos`);continue}
        let km=0;for(let i=1;i<pts.length;i++)km+=map.distance(pts[i-1],pts[i]);
        const o={id:nid(),n:it.n||"Recorrido grabado",km:Math.round(km/100)/10,pts,src:"grab",f:new Date(it.t0).toISOString(),est:"hecho",fh:new Date(it.t0).toISOString()};
        try{if(MPI.ponHoras)MPI.ponHoras(o,(it.p||[]).map(q=>+q[2]))}catch(e){}   // 8 dic 2026: la hora de cada punto (para el GPX)
        try{if(MPI.quitaSaltos){const n=MPI.quitaSaltos(o);o.sj=1;if(n)dg(`«${o.n}»: ${n} punto(s) del GPS fuera de sitio, quitados`)}}catch(e){}   // 28 dic 2026
        {const g=(it.p||[]).map(q=>q[3]);if(g.length>1&&g.every(v=>v!=null&&isFinite(v))&&MPI.suben)o.ug=(MPI.sube||MPI.suben)((it.p||[]).map(q=>[q[0],q[1],+q[3]]))}
        // tiempos: la grabadora apunta un punto cada pocos metros; si entre dos pasa más de 1 min es que estabas parado (o en pausa)
        {const tt=(it.p||[]).map(q=>+q[2]).filter(v=>v>1e12);if(tt.length>1){let mov=0;for(let i=1;i<tt.length;i++){const d=tt[i]-tt[i-1];if(d>0&&d<=60000)mov+=d}o.tm={a:tt[0],b:tt[tt.length-1],m:Math.round(mov/1000)}}}
        if(ws.length)nw+=meter(o,ws);
        // 6 dic 2026: PRUEBA del barómetro (APK de prueba): subida con 2, 3 y 5 m de margen; se ve en la ficha como «🧪 Barómetro»
        try{const ba=(it.ba||[]).map(x=>+x[1]).filter(isFinite);if(ba.length>=10){const s=m=>{let U=0,ref=ba[0];for(const h of ba){if(h-ref>=m){U+=h-ref;ref=h}else if(ref-h>=m)ref=h}return Math.round(U)};
          o.bar={u2:s(2),u3:s(3),u5:s(5),n:ba.length};/* 27 dic 2026: se guarda resumido (una lectura cada 30 s) para sacar la altura máxima y la de los puntos (MPI.fixAlts), no el desnivel */try{const B=(it.ba||[]).filter(x=>isFinite(+x[0])&&isFinite(+x[1])),t0=+B[0][0],s=[];let ul=-1e9;for(const x of B){const sg=Math.round((+x[0]-t0)/1000);if(sg-ul>=30){s.push([sg,Math.round(+x[1]*10)/10]);ul=sg}}if(s.length>=5)o.bb={t0,s}}catch(e){}if(window.DIAG)DIAG.apunta("barómetro",(o.n||"")+" · +"+o.bar.u3+" m (2 m: "+o.bar.u2+" · 5 m: "+o.bar.u5+") · "+ba.length+" lecturas")}}catch(e){}
        if(MPI.desn)MPI.desn(o);   // desnivel ya (del GPS, filtrado); se afina al llegar las alturas del relieve
        try{if(MPI.nombreGrab&&MPI.esDefecto(o.n))o.n=MPI.nombreGrab(o,it.t0);if(MPI.unico)o.n=MPI.unico(o.n,ts)}catch(e){}   // 7 dic 2026: nombre sin repetir
        ts.push(o);nuevos.push(o);ult=o;n++;cambio=true;dg(`«${o.n}» guardada en Mis cosas (${o.km} km, ${(o.w||[]).length} puntos)`)}
        catch(er){fallo++;dg(`no he podido guardar «${(it&&it.n)||"una grabación"}»: ${er&&er.message||er}`,1)}}
      let ok=true;if(cambio){ok=MPI.saveTracks(ts)!==false;for(const o of ts.slice(-n))if(n)MPI.demAlt(o.id)}
      if(ok&&nuevos.length)guardaCopia(nuevos);
      // 15 nov 2026: el buzón solo se vacía si quedó guardado en el móvil; si no, sigue allí y se vuelve a intentar al abrir la app
      if(!ok){dg("no cabe en el móvil: el buzón se queda como está",1);toast("⚠️ Tu grabación no cabe en el móvil. Sigue a salvo esperando: borra algún track viejo de Mis cosas o entra con Google",9000);RECOG=false;return}
      if(fallo){if(!recoger.av){recoger.av=1;toast("⚠️ Una grabación no ha podido pasar a Mis cosas. Sigue a salvo y se volverá a intentar",9000)}RECOG=false;return}   // el buzón no se vacía
      await fs.deleteDoc(ref);if(n)try{localStorage.removeItem("ldc-pendgrab")}catch(e){}
      const tp=nw?` con ${nw} punto${nw>1?"s":""}`:"";
      if(np&&!ult)toast(np===1?"✅ Punto guardado en Mis cosas › Guardado":`✅ ${np} puntos guardados en Mis cosas › Guardado`);
      if(ult){toast(n>1?`✅ ${n} grabaciones guardadas en Mis cosas › Guardado`:n?`✅ «${ult.n}» guardado en Mis cosas${tp}`:`✅ ${nw} punto${nw>1?"s":""} añadido${nw>1?"s":""} a «${ult.n}»`);if(window.MISTRACKS)setTimeout(()=>MISTRACKS.open(ult.id,true),600)}}
  }catch(e){console.warn("buzón",e);const m=String(e&&e.message||e);dg("al recoger del buzón: "+m,1);
    /* 26 dic 2026: al volver a la app, la conexión con la base de datos tarda un momento en despertar y contesta «offline»
       aunque haya cobertura: se reintenta solo a los 5 y a los 20 s (antes esperaba a la siguiente vez que se abría la app) */
    if(SINRED.test(m)&&(recoger.n||0)<2){recoger.n=(recoger.n||0)+1;if(recoger.n===1)setTimeout(()=>{recoger.n=0},60000);setTimeout(recoger,recoger.n===1?5000:15000)}}RECOG=false}
{let hay=false;try{hay=!!localStorage.getItem("ldc-buzon")}catch(e){}
if(enApp||hay){setTimeout(recoger,2500);setTimeout(recoger,15000);   /* 15 nov: otra vez a los 15 s, por si la grabadora lo sube al abrir la app */
  let hasta=Date.now()+6e5;const tic=()=>{if(document.visibilityState==="visible"&&Date.now()<hasta)recoger()};setInterval(tic,45000);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){hasta=Date.now()+6e5;setTimeout(recoger,800)}});
  addEventListener("online",()=>setTimeout(recoger,1500));
  setTimeout(()=>{engancha();vigila()},5000)}}
const bp=document.getElementById("b-pt");if(bp)bp.addEventListener("click",()=>{if(window.MISPUNTOS&&MISPUNTOS.gps)MISPUNTOS.gps()});
})();

/* ---------- 📅 Salidas de clubes (Explorar › Salidas) ----------
   · Los clubes de montaña (sin ánimo de lucro) anuncian sus próximas salidas: fecha, punto de encuentro, cómo apuntarse y el track (GPX).
   · Un club pide permiso una vez («Soy un club»); el administrador lo aprueba y desde entonces publica solo, sin revisión de cada salida.
   · El administrador puede crear clubes y publicar en nombre de cualquiera (p. ej. si un club le manda la salida por WhatsApp).
   · Firestore: clubes/{id} (estado pend/ok), salidas/{id} (datos, sin el track) y salidasp/{id} (el track, solo al abrir la salida).
   · Las salidas ya pasadas no salen. */
(function(){
const ADM=["losdelasclaras@gmail.com","jcrespopazos@gmail.com"];
const MPI=window.MISPUNTOS;
const usr=()=>window.LDCFB&&LDCFB.user();
const esAdm=()=>{const u=usr();return!!(u&&u.email&&ADM.includes(u.email.toLowerCase()))};
const DIFS=["Fácil","Moderada","Difícil","Muy difícil"];
const DS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"],MS=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const hoy=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const fFecha=f=>{const d=new Date(f);if(isNaN(d))return f;return `${DS[d.getDay()]} ${d.getDate()} de ${MS[d.getMonth()]}${f.length>10?" · "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")+" h":""}`};
const kmF=v=>(+v||0).toLocaleString("es-ES",{maximumFractionDigits:1})+" km";
document.head.insertAdjacentHTML("beforeend",`<style>
.salbox{border:1px solid var(--edge);border-radius:14px;padding:12px;margin:0 0 12px;background:var(--card)}
.salbox.adm{border:2px solid #c3262e}.salbox h2{margin:0 0 8px;font-size:17px}
.salc{display:flex;gap:12px;align-items:stretch;border:1px solid var(--edge);border-radius:14px;padding:10px 12px;margin:0 0 10px;background:var(--card);cursor:pointer}
.salc .fd{flex:none;width:58px;border-radius:10px;background:#1e8e3e;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;padding:6px 0}
.salc .fd b{font-size:24px}.salc .fd small{font-size:12px;font-weight:700;text-transform:uppercase}
.salc .t{flex:1;min-width:0}.salc .t b{display:block;font-size:16.5px;line-height:1.25}
.salc .t small{display:block;color:var(--muted);font-size:13.5px;line-height:1.35;margin-top:2px}
.salc .t .cl{color:#1e8e3e;font-weight:800}
.salform label{display:block;font-weight:700;margin:12px 0 4px}
.salform input,.salform textarea,.salform select{width:100%;box-sizing:border-box;border:1px solid var(--edge);border-radius:10px;padding:10px;font:inherit;font-size:16px;background:var(--paper);color:var(--ink)}
.salform textarea{min-height:80px;resize:vertical}.salform .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.salbtns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.salbtns .btn{display:flex;width:100%;box-sizing:border-box;justify-content:center;align-items:center;text-align:center;margin:0;min-width:0}
.salchips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
.salrow{display:flex;align-items:center;gap:8px;border-top:1px solid var(--edge);padding:8px 0}.salrow:first-of-type{border-top:0}.salrow span{flex:1;min-width:0}
.salaviso{font-size:13px;color:var(--muted);margin:8px 0 0}
/* 10 nov 2026 · lista compacta por semanas y filtros */
#v-salidas h1.salhd{font-size:19px;letter-spacing:0;text-transform:none;margin:2px 0 10px}
#v-salidas .inner>div:empty{display:none}#v-salidas .inner{row-gap:10px}
.salwk{display:flex;gap:6px;overflow-x:auto;margin:0 -2px 8px;padding:2px;scrollbar-width:none}.salwk::-webkit-scrollbar{display:none}
.salwk .chip{flex:none;white-space:nowrap}
.salfil{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}
.salfil select{width:100%;box-sizing:border-box;border:1px solid var(--edge);border-radius:10px;padding:9px 8px;font:inherit;font-size:15px;background:var(--card);color:var(--ink)}
.salg{font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin:14px 2px 6px}
.salr{display:flex;gap:10px;align-items:center;border:1px solid var(--edge);border-radius:12px;padding:8px 10px;margin:0 0 6px;background:var(--card);cursor:pointer}
.salr .fd{flex:none;width:46px;border-radius:9px;background:#1e8e3e;color:#fff;text-align:center;line-height:1.05;padding:5px 0}
.salr .fd small{display:block;font-size:11px;font-weight:800;text-transform:uppercase}.salr .fd b{font-size:20px}
.salr .t{flex:1;min-width:0}.salr .t b{display:block;font-size:16px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.salr .t small{display:block;color:var(--muted);font-size:13.5px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.salr .t .cl{color:#1e8e3e;font-weight:800}
.salr .fd.sab{background:#1e8e3e}.salr .fd.dom{background:#1e6fd9}.salr .fd.lab{background:#6b7280}
.salr .fav{color:#e6a700;font-weight:900}
.salfav{border:none;background:none;font-size:22px;line-height:1;padding:4px 6px;cursor:pointer;color:#e6a700}
.salbus,.salaltf{margin:10px 0 0;padding:10px 12px;border:1px solid var(--edge);border-radius:12px;background:var(--paper)}
.salbus a{display:flex;gap:10px;align-items:baseline;padding:7px 0;color:var(--ink);text-decoration:none;border-top:1px solid var(--edge);font-size:16px}.salbus a:first-of-type{margin-top:6px}
.salbus a span{font-weight:700;min-width:3.4em}.salbus a::after{content:"›";margin-left:auto;opacity:.5}
.salaltf{border-left:5px solid #e8710a}.salaltf p{margin:6px 0 0}.salaltf .d{font-size:14.5px;opacity:.8}
.salalt{margin:12px 0 0;border:1px solid var(--edge);border-radius:12px;padding:8px 12px}.salalt summary{font-weight:700;cursor:pointer;padding:4px 0}
.saltrk .salsub{grid-column:1/-1;margin:4px 0 -2px;font-weight:700;font-size:14.5px}
.saltrk{margin:8px 0 0}.saltrk .opts{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:8px}.saltrk .opts[hidden]{display:none}
.saltrk .opts .btn{padding:10px 4px;font-size:14.5px;white-space:normal;line-height:1.2}
.salmine{margin:10px 0 0}.salmine .salr .t small{white-space:normal}.salmine .salr{cursor:pointer}.salmine .ok{color:#1e8e3e;font-weight:800}.salmine .no{color:var(--muted)}
.salcart{margin:10px 0 4px;border-radius:12px;overflow:hidden;border:1px solid var(--edge);background:var(--paper);min-height:60px;display:flex;align-items:center;justify-content:center}
.salcart span{color:var(--muted);font-size:14px;padding:18px}.salcart img{display:block;width:100%;height:auto;max-height:70vh;object-fit:contain;cursor:zoom-in}
.salcartfull{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center}
.salcartfull img{max-width:100%;max-height:100%;object-fit:contain}.salcartfull button{position:absolute;top:14px;right:14px;width:46px;height:46px;border-radius:50%;border:none;background:#fff;color:#111;font-size:28px;line-height:1}
.salred .btn{padding:9px 4px;font-size:14px}
.salpie{font-size:13px;color:var(--muted);margin:18px 2px 8px;line-height:1.4}
</style>`);

/* --- la pestaña --- */
const main=document.querySelector("main");
const sec=document.createElement("section");sec.className="view pad";sec.id="v-salidas";sec.hidden=true;
sec.innerHTML=`<div class="inner"><h1 class="vt salhd">📅 Salidas de clubes de montaña</h1>
<div id="sal-nov"></div><div id="sal-adm"></div><div id="sal-yo"></div><div id="sal-form"></div><div id="sal-chips"></div><div id="sal-lista"><p class="note">Cargando…</p></div><div id="sal-pie"></div></div>`;
main.appendChild(sec);
const $=id=>document.getElementById(id);

let A=null,CLUBS=[],SALS=[],MIO=null,FIL="todos",CARGADO=0,FSEM="todas",FSD="",FDIF="";
// 10 nov 2026 · «Sale desde»: dónde quedan (para quien va en el autobús del club). El club lo elige de esta lista.
const SDS=["Gijón","Oviedo","Avilés","Langreo","Mieres","Siero","Oriente","Occidente","León","Otro sitio"];
const MAXS=2;   // salidas próximas que puede tener anunciadas cada club a la vez
// semana (lunes) de una fecha, y su etiqueta por el fin de semana
// (el lunes y martes cuentan con el fin de semana de antes: así un puente sale junto)
const lun=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-2);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
function semEt(k){const l=new Date(+k),hoyL=lun(new Date(Date.now()+2*864e5)),s=new Date(l);s.setDate(l.getDate()+5);const dg=new Date(l);dg.setDate(l.getDate()+6);
  const sem=Math.round((l-hoyL)/6048e5);if(sem<=0)return"Este fin de semana";if(sem===1)return"El que viene · "+s.getDate()+"-"+dg.getDate()+" "+MS[dg.getMonth()].slice(0,3);
  return s.getMonth()===dg.getMonth()?`${s.getDate()}-${dg.getDate()} ${MS[dg.getMonth()].slice(0,3)}`:`${s.getDate()} ${MS[s.getMonth()].slice(0,3)} - ${dg.getDate()} ${MS[dg.getMonth()].slice(0,3)}`}
const fs=()=>A.fs,db=()=>A.db;
async function base(){if(A)return A;if(!window.LDCFB)throw new Error("sin cuenta");A=await LDCFB.load();return A}
async function carga(fuerza){if(!fuerza&&Date.now()-CARGADO<60000)return pinta();
  if(!navigator.onLine){$("sal-lista").innerHTML=`<p class="note">Sin conexión: las salidas se ven cuando haya cobertura.</p>`;return}
  try{await base();const F=fs();
    const [qc,qs]=await Promise.all([F.getDocs(F.query(F.collection(db(),"clubes"),F.where("estado","==","ok"))),
      F.getDocs(F.query(F.collection(db(),"salidas"),F.where("fecha",">=",hoy()),F.orderBy("fecha")))]);
    CLUBS=[];qc.forEach(d=>CLUBS.push(Object.assign({id:d.id},d.data())));
    SALS=[];qs.forEach(d=>SALS.push(Object.assign({id:d.id},d.data())));
    // 27 nov 2026: al despertar el móvil a veces llega una carga a medias (de la copia guardada o sin la cuenta lista: 0 clubes).
    // Con una carga así no se calculan novedades (salían todas como «borradas» y luego otra vez como «nuevas»): se reintenta en 20 s.
    FRESCO=!(qc.metadata&&qc.metadata.fromCache)&&!(qs.metadata&&qs.metadata.fromCache)&&CLUBS.length>0;
    // 21 nov 2026: salidas que el robot copia cada noche de la web del club (no hacen trabajo doble); solo de clubes aprobados
    CADM=esAdm();   // 9 dic 2026: con qué cuenta se cargó (ver pintaNov)
    WEBOK=false;try{const W=await (await fetch("salidas-web.json?v="+(window.LDC_VER||Date.now()),{cache:"no-store"})).json(),H=hoy();WEBOK=Array.isArray(W);
      for(const w of W){if(w.adm&&!esAdm())continue;const c=CLUBS.find(x=>x.id===w.club)||(w.adm?{id:"web-"+w.cn,n:w.cn,web:w.cw||"",prueba:true}:null);if(!c||!w.fecha||w.fecha.slice(0,10)<H||SALS.some(x=>x.id===w.k))continue;   // 22 nov: sin repetir si la pestaña se carga dos veces a la vez
        SALS.push(Object.assign({},w,{id:w.k,club:c.id,cn:c.n,cc:c.contacto||"",cw:c.web||"",cig:c.ig||"",cfb:c.fb||"",cbus:c.bus||"",prueba:c.prueba,web:1,
          apo:w.apo||"Toda la información y cómo apuntarse, en la web del club.",apu:w.apu||w.wu}))}
      SALS.sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)))}catch(e){}
    const u=usr();MIO=null;if(u){const d=await F.getDoc(F.doc(db(),"clubes",u.uid));if(d.exists())MIO=Object.assign({id:d.id},d.data())}
    if(esAdm()){const qp=await F.getDocs(F.query(F.collection(db(),"clubes"),F.where("estado","==","pend")));PEND=[];qp.forEach(d=>PEND.push(Object.assign({id:d.id},d.data())))}
    CARGADO=Date.now();pinta()}
  catch(e){console.warn("salidas",e);FRESCO=false;try{pinta()}catch(_){}$("sal-lista").innerHTML=`<p class="note">No se han podido cargar las salidas. ${/permission/i.test(String(e))?"(Faltan los permisos en la base de datos.)":"Prueba dentro de un rato."}</p>`}}
let PEND=[];

function pinta(){
  // administrador: solicitudes y clubes
  if(esAdm()){$("sal-adm").innerHTML=`<div class="salbox adm"><h2>🛡 Clubes (solo lo ves tú)</h2>
    ${PEND.length?`<p style="margin:0 0 4px"><b>Solicitudes pendientes</b></p>`+PEND.map(c=>`<div class="salrow"><span><b>${esc(c.n)}</b><br><small>${esc(c.web||"")} ${esc(c.contacto||"")}${c.msg?"<br>"+esc(c.msg):""}<br>${esc(c.email||"")}</small></span><button class="btn primary" data-scok="${c.id}">✓ Aprobar</button><button class="btn ghost" data-scno="${c.id}">✕</button></div>`).join(""):`<p class="note" style="margin:0 0 6px">No hay solicitudes pendientes.</p>`}
    <p style="margin:10px 0 4px"><b>Clubes aprobados (${CLUBS.length})</b></p>${CLUBS.map(c=>`<div class="salrow"><span>${esc(c.n)}${c.prueba?" <small>(prueba)</small>":""}</span><button class="btn ghost" data-sfijo="${c.id}" title="Enlace fijo">🔗</button><button class="btn ghost" data-scedit="${c.id}">✏️</button><button class="btn ghost" data-scdel="${c.id}">Quitar</button></div>`).join("")||`<p class="note">Ninguno todavía.</p>`}
    <p style="margin:10px 0 4px"><b>Enlace para dar de alta un club</b></p><p class="note" style="margin:0 0 6px">Mándaselo solo al club que te lo pida. Al abrirlo le sale «Dar de alta nuestro club»; luego lo apruebas aquí.</p><div class="salbtns" style="grid-template-columns:1fr;margin-top:0"><button class="btn ghost" data-scalta>📋 Copiar el enlace de alta</button></div>
    <div class="salbtns"><button class="btn ghost" data-scnew>＋ Crear un club</button><button class="btn primary" data-snew>＋ Nueva salida</button></div></div>`}
  else $("sal-adm").innerHTML="";
  // tú: club aprobado, pendiente, o pedir
  const u=usr();
  if(esAdm())$("sal-yo").innerHTML="";
  else if(MIO&&MIO.estado==="ok")$("sal-yo").innerHTML=`<div class="salbox"><h2>🏔 ${esc(MIO.n)}</h2><p class="note" style="margin:0 0 8px">Tu club está dado de alta: lo que publiques sale al momento.</p><div class="salbtns"><button class="btn ghost" data-scedit="${MIO.id}">✏️ Datos del club</button><button class="btn primary" data-snew>＋ Nueva salida</button></div>${misSal(MIO.id)}</div>${fijo(MIO)}`;
  else if(MIO&&MIO.estado==="pend")$("sal-yo").innerHTML=`<div class="salbox"><h2>⏳ Solicitud enviada</h2><p class="note" style="margin:0">«${esc(MIO.n)}» está pendiente de que Los de las Claras lo apruebe. Cuando esté, aquí te saldrá «Nueva salida».</p></div>`;
  else $("sal-yo").innerHTML="";
  $("sal-pie").innerHTML=esAdm()||MIO?"":`<p class="salpie">¿Eres de un club o grupo de montaña y queréis anunciar aquí vuestras salidas? Escribe a <a href="mailto:${CORREO}?subject=${encodeURIComponent("Salidas de nuestro club en la app")}">${CORREO}</a></p>`;
  // 10 nov 2026 · semanas (por su fin de semana), «Sale desde» y dificultad; lista compacta agrupada por semanas
  const fe=s=>new Date(s.fecha),wk=s=>{const d=fe(s);return isNaN(d)?0:+lun(d)};
  const ks=[...new Set(SALS.map(wk))].sort((a,b)=>a-b),pri=ks.slice(0,3),mas=ks.length>3;
  if(FSEM!=="todas"&&FSEM!=="mas"&&!pri.includes(+FSEM))FSEM="todas";
  const sds=[...new Set(SALS.map(s=>s.sd).filter(Boolean))].sort((a,b)=>SDS.indexOf(a)-SDS.indexOf(b)),dfs=DIFS.filter(d=>SALS.some(s=>s.dif===d));
  if(FSD&&!sds.includes(FSD))FSD="";if(FDIF&&!dfs.includes(FDIF))FDIF="";
  const ch=(v,l)=>`<button class="chip" data-ssem="${v}" aria-pressed="${String(FSEM)===String(v)}">${esc(l)}</button>`;
  const hayFav=SALS.some(s=>esFav(s.club));if(!hayFav)SOLOFAV=false;
  const chF=hayFav?`<button class="chip" data-ssolofav aria-pressed="${SOLOFAV}">★ Mis clubes</button>`:"";
  $("sal-chips").innerHTML=SALS.length>1?`${ks.length>1||hayFav?`<div class="salwk">${chF}${ch("todas","Todas")}${pri.map(k=>ch(k,semEt(k).replace(/^El que viene · /,""))).join("")}${mas?ch("mas","Más adelante"):""}</div>`:""}
    ${sds.length>1||dfs.length>1?`<div class="salfil"><select data-ssd aria-label="Sale desde"><option value="">📍 Desde: todos</option>${sds.map(x=>`<option${x===FSD?" selected":""}>${esc(x)}</option>`).join("")}</select>
    <select data-sdif aria-label="Dificultad"><option value="">⛰ Dificultad</option>${dfs.map(x=>`<option${x===FDIF?" selected":""}>${esc(x)}</option>`).join("")}</select></div>`:""}`:"";
  const L0=SALS.filter(s=>(!SOLOFAV||esFav(s.club))&&(FSEM==="todas"||(FSEM==="mas"?!pri.includes(wk(s)):wk(s)===+FSEM))&&(!FSD||s.sd===FSD)&&(!FDIF||s.dif===FDIF));
  const fila=s=>{const d=fe(s),dw=isNaN(d)?-1:d.getDay();return `<div class="salr" data-sopen="${s.id}"><div class="fd ${dw===6?"sab":dw===0?"dom":"lab"}"><small>${isNaN(d)?"":DS[d.getDay()].slice(0,3)}</small><b>${isNaN(d)?"?":d.getDate()}</b><small>${isNaN(d)?"":MS[d.getMonth()].slice(0,3)}</small></div>
    <div class="t"><b>${esc(s.ti)}</b><small>${esFav(s.club)?`<span class="fav">★ </span>`:""}<span class="cl">${esc(s.cn)}</span>${s.sd?" · "+esc(s.sd):""}${s.prueba?" · prueba":""}</small><small>${[isNaN(d)?"":String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")+" h",s.km?kmF(s.km):"",s.up?"+"+Math.round(s.up).toLocaleString("es-ES")+" m":"",s.hr?"⏱ "+s.hr:"",s.dif||""].filter(Boolean).join(" · ")}</small></div></div>`};
  let H="",g=null;for(const s of L0){const k=wk(s);if(k!==g){g=k;H+=`<div class="salg">${esc(semEt(k))}</div>`}H+=fila(s)}
  $("sal-lista").innerHTML=L0.length?H:SALS.length?`<p class="note">No hay salidas con esos filtros.</p>`:`<p class="note">No hay salidas anunciadas todavía.</p>`;
  if(AVC&&Date.now()-AVC.t<120000)$("sal-lista").insertAdjacentHTML("afterbegin",AVC.h);else AVC=null;pintaNov()}

let AVC=null;
/* 10 nov 2026 · ★ clubes favoritos: se guardan en este móvil. Sus salidas salen marcadas con ★ y hay un botón «★ Mis clubes». */
const FK="ldc-salfav";let FAVS=(()=>{try{return JSON.parse(localStorage.getItem(FK)||"[]")}catch(e){return[]}})(),SOLOFAV=false;
const esFav=id=>FAVS.includes(id);
function togFav(id,n){FAVS=esFav(id)?FAVS.filter(x=>x!==id):[...FAVS,id];try{localStorage.setItem(FK,JSON.stringify(FAVS))}catch(e){}
  toast(esFav(id)?`★ ${n} en tus clubes favoritos`:`${n} quitado de tus favoritos`);if(!FAVS.length)SOLOFAV=false}
/* 10 nov 2026 · el alta de clubes NO es pública: solo puede pedirla quien abre el enlace personal que manda Jonathan
   (https://losdelasclaras.github.io/rutas/#altaclub, queda recordado en ese móvil). El resto ve el correo de contacto. */
const CORREO="losdelasclaras@gmail.com",ALTA="https://losdelasclaras.github.io/rutas/#altaclub";
// (10 nov tarde) ya no queda un botón fijo: el enlace abre el formulario de alta en ese momento y nada más
let ALTAV=false;const altaOk=()=>ALTAV;try{localStorage.removeItem("ldc-altaclub")}catch(e){}
function deAlta(){if((location.hash||"")!=="#altaclub")return;ALTAV=true;try{localStorage.setItem("ldc-salinv","1")}catch(e){}
  try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}visTab();showView("salidas");
  carga(true).then(()=>{if(esAdm()||MIO)return;   // el club abre el enlace: va directo a entrar con Google y al formulario
    if(window.cuentaOk&&!cuentaOk(()=>{showView("salidas");carga(true).then(()=>{if(!MIO)formClub(false)})},"club"))return;formClub(false)})}
addEventListener("hashchange",deAlta);setTimeout(deAlta,0);   // aviso «este club no tiene salidas próximas» (al entrar con su enlace fijo), se queda 2 minutos
sec.addEventListener("change",e=>{const el=e.target;if(el.matches("[data-ssd]")){FSD=el.value;pinta()}else if(el.matches("[data-sdif]")){FDIF=el.value;pinta()}});
// 10 nov 2026 · el club ve sus salidas con lo que tiene cada una (para no confundir cuál es la buena)
function misSal(cid){const L=SALS.filter(s=>s.club===cid);if(!L.length)return`<p class="note" style="margin:10px 0 0">Todavía no tenéis ninguna salida publicada.</p>`;
  const it=(ok,l)=>`<span class="${ok?"ok":"no"}">${ok?"✓":"✗"} ${l}</span>`;
  return`<div class="salmine"><p style="margin:0 0 6px"><b>Vuestras salidas (${L.length} de ${MAXS})</b></p>${L.map(s=>`<div class="salr" data-sopen="${s.id}"><div class="t"><b>${esc(s.ti)}</b><small>${esc(fFecha(s.fecha))}</small>
    <small>${it(s.km,"Track")} · ${it(s.cart||s.cartu,"Cartel")} · ${it(s.pdf||s.pdfu,"Hoja de ruta")} · ${it(s.mide||s.mideu,"MIDE")}</small></div></div>`).join("")}<p class="note" style="margin:4px 0 0">Toca una para verla, editarla o borrarla.</p></div>`}
/* --- 🔗 enlace fijo de un club (10 nov 2026): …/rutas/#club=<id> abre siempre su próxima salida publicada --- */
const URLF=id=>"https://losdelasclaras.github.io/rutas/#club="+encodeURIComponent(id);
const BOTON=id=>`<a href="${URLF(id)}" target="_blank" rel="noopener" style="display:inline-block;padding:12px 18px;background:#1e8e3e;color:#fff;border-radius:10px;font-family:sans-serif;font-weight:bold;text-decoration:none">📅 Próxima salida · Ver en la app</a>`;
function fijo(c,adm){return `<div class="salbox salfijo" id="sf-${esc(c.id)}"><h2>🔗 Enlace fijo para vuestra web${adm?" · "+esc(c.n):""}</h2>
  <p class="note" style="margin:0 0 8px">Ponedlo una vez en vuestra página (por ejemplo en «Próximas salidas») y no hay que volver a tocarlo: siempre abre la próxima salida que tengáis publicada aquí, con el track para seguirla. Cuando pasa, lleva a la siguiente.</p>
  <input readonly value="${esc(URLF(c.id))}" onclick="this.select()" style="width:100%;box-sizing:border-box;border:1px solid var(--edge);border-radius:10px;padding:10px;font-size:14px;background:var(--paper);color:var(--ink)">
  <div class="salbtns"><button class="btn primary" data-scopia="${esc(c.id)}">📋 Copiar el enlace</button><button class="btn ghost" data-scopib="${esc(c.id)}">📋 Copiar un botón</button></div>
  <p class="salaviso">«Copiar un botón» es un trocito de código para pegar en la web (en modo HTML) y que salga un botón verde «📅 Próxima salida · Ver en la app».</p></div>`}
async function copia(txt,ok){try{await navigator.clipboard.writeText(txt);toast(ok)}catch(e){toast("Mantén pulsado el enlace para copiarlo")}}

/* --- formularios --- */
let EDIT=null;
function formClub(adm,ed){EDIT=ed||null;$("sal-form").innerHTML=`<div class="salbox salform"><h2>${ed?"✏️ Datos del club":adm?"＋ Crear un club":"🏔 Soy un club"}</h2>
  ${adm||ed?"":`<p class="note" style="margin:0">Solo para clubes y grupos de montaña sin ánimo de lucro (no empresas de turismo activo ni guías de pago). Los de las Claras lo aprueba una vez y luego publicáis solos.</p>`}
  <label>Nombre del club</label><input id="sc-n" maxlength="80">
  <label>Web del club (opcional)</label><input id="sc-w" maxlength="200" placeholder="https://…">
  <label>Instagram (opcional)</label><input id="sc-ig" maxlength="200" placeholder="@vuestroclub o https://instagram.com/…">
  <label>Facebook (opcional)</label><input id="sc-fb" maxlength="200" placeholder="https://facebook.com/…">
  <label>Contacto (lo que verá la gente)</label><input id="sc-c" maxlength="120" placeholder="Teléfono, correo o WhatsApp del club">
  <label>Paradas del autobús (opcional)</label><textarea id="sc-bus" maxlength="600" rows="3" placeholder="Una por línea, con la hora si es fija:&#10;7:00 Gijón, El Humedal&#10;7:30 Oviedo, calle Uría"></textarea><p class="note" style="margin:4px 0 0">Salen en todas vuestras salidas.</p>
  ${ed?`<p class="note" style="margin:6px 0 0">Los cambios salen también en las salidas que ya tenéis publicadas.</p>`:adm?`<label><input type="checkbox" id="sc-p" style="width:auto"> Es un club de prueba</label>`:`<label>Algo más (opcional)</label><textarea id="sc-m" maxlength="400"></textarea>`}
  <div class="salbtns"><button class="btn ghost" data-sfx>Cancelar</button><button class="btn primary" data-scsave="${adm?1:0}">${ed?"Guardar cambios":adm?"Crear":"Enviar solicitud"}</button></div></div>`;
  if(ed){$("sc-n").value=ed.n||"";$("sc-w").value=ed.web||"";$("sc-c").value=ed.contacto||"";$("sc-ig").value=ed.ig||"";$("sc-fb").value=ed.fb||"";$("sc-bus").value=ed.bus||""}
  $("sal-form").scrollIntoView({block:"start",behavior:"smooth"})}
let GPX=null,GPXA=null;
let SED=null;   // la salida que se está editando
function formSalida(ed){const adm=esAdm(),cl=adm?CLUBS:[MIO];GPX=null;GPXA=null;SED=ed||null;
  if(!cl.length){toast("Primero crea un club");return}
  $("sal-form").innerHTML=`<div class="salbox salform"><h2>${ed?"✏️ Editar salida":"＋ Nueva salida"}</h2>
  ${adm?`<label>Club</label><select id="ss-c">${cl.map(c=>`<option value="${c.id}">${esc(c.n)}</option>`).join("")}</select>`:`<p class="note" style="margin:0">Club: <b>${esc(MIO.n)}</b></p>`}
  <label>Título</label><input id="ss-t" maxlength="100" placeholder="Por ejemplo: Peña Ubiña desde Tuíza">
  <div class="two"><div><label>Día</label><input id="ss-d" type="date" min="${hoy()}"></div><div><label>Hora</label><input id="ss-h" type="time" value="08:00"></div></div>
  <label>Sale desde</label><select id="ss-sd"><option value="">— Elige —</option>${SDS.map(x=>`<option>${x}</option>`).join("")}</select>
  <label>Punto de encuentro</label><input id="ss-e" maxlength="120" placeholder="Por ejemplo: aparcamiento de Tuíza de Arriba">
  <label>Duración del recorrido (opcional)</label><input id="ss-hr" maxlength="30" placeholder="Por ejemplo: 7 h  ·  5 h 30 min">
  <label>Dificultad</label><select id="ss-f">${DIFS.map(d=>`<option>${d}</option>`).join("")}</select>
  <label>Enlace para apuntarse (opcional)</label><input id="ss-u" type="url" maxlength="400" placeholder="https://… (formulario de Google, web del club…)">
  <label>Teléfono o WhatsApp para apuntarse (opcional)</label><input id="ss-a" maxlength="60" placeholder="Por ejemplo: 600 123 456">
  <label>Otras indicaciones para apuntarse (opcional)</label><input id="ss-o" maxlength="200" placeholder="Plazas, precio del autobús, fecha límite…">
  <label>Descripción (opcional)</label><textarea id="ss-x" maxlength="1500"></textarea>
  <label>Hoja de ruta en PDF (opcional)</label><input id="ss-pdf" type="file" accept="application/pdf,.pdf"><p class="note" style="margin:4px 0 0">Hasta 8 MB. También vale un enlace:</p><input id="ss-pdfu" type="url" maxlength="400" placeholder="https://… (Google Drive, web del club…)" style="margin-top:6px">
  ${ed&&ed.pdf?`<label style="font-weight:600"><input type="checkbox" id="ss-pdfx" style="width:auto"> Quitar la hoja de ruta que hay (${esc(ed.pdf.nm||"PDF")})</label>`:""}
  <label>Cartel (opcional · imagen)</label><input id="ss-cart" type="file" accept="image/*"><p class="note" style="margin:4px 0 0">Una foto o captura del cartel: sale grande en la ficha, sin descargar nada. Si solo lo tenéis en PDF, haced una captura de pantalla.</p><p class="note" style="margin:4px 0 0">🔗 O pega el enlace de la imagen del cartel (la dirección de la propia foto):</p><input id="ss-cartu" type="url" maxlength="1000" placeholder="https://…/cartel.jpg" style="margin-top:6px">
  ${ed&&(ed.cart||ed.cartu)?`<label style="font-weight:600"><input type="checkbox" id="ss-cartx" style="width:auto"> Quitar el cartel que hay</label>`:""}
  <label>Ficha MIDE (opcional)</label><input id="ss-mide" type="file" accept="application/pdf,.pdf,image/*"><p class="note" style="margin:4px 0 0">PDF hasta 8 MB, o una foto o captura (se reduce sola). También vale un enlace:</p><input id="ss-mideu" type="url" maxlength="400" placeholder="https://… (web del club…)" style="margin-top:6px">
  ${ed&&ed.mide?`<label style="font-weight:600"><input type="checkbox" id="ss-midex" style="width:auto"> Quitar la ficha MIDE que hay (${esc(ed.mide.nm||"MIDE")})</label>`:""}
  <label>Track (GPX o KML) · opcional${ed?" — solo si quieres cambiarlo":""}</label><input id="ss-g" type="file" accept=".gpx,.kml,application/gpx+xml,application/vnd.google-earth.kml+xml">
  <p class="note" id="ss-gi" style="margin:4px 0 0">${ed?(ed.km?`Ahora: ${kmF(ed.km)} · +${Math.round(ed.up||0).toLocaleString("es-ES")} m. Si no subes otro, se queda ese.`:"Ahora no tiene track."):"Del track salen solos los km, el desnivel y el mapa."}</p>
  <details class="salalt"${ed&&ed.alt?" open":""}><summary>🔀 Ruta alternativa (opcional)</summary>
   <label>Cómo es</label><textarea id="ss-ad" maxlength="300" placeholder="Por ejemplo: sin subir a la cumbre, para quien quiera menos"></textarea>
   <label>Duración del recorrido (opcional)</label><input id="ss-ahr" maxlength="30" placeholder="Por ejemplo: 4 h">
   <label>Track de la alternativa (GPX o KML) · opcional</label><input id="ss-ag" type="file" accept=".gpx,.kml,application/gpx+xml,application/vnd.google-earth.kml+xml">
   <p class="note" id="ss-agi" style="margin:4px 0 0">${ed&&ed.alt&&ed.alt.km?`Ahora: ${kmF(ed.alt.km)} · +${Math.round(ed.alt.up||0).toLocaleString("es-ES")} m. Si no subes otro, se queda ese.`:"Del track salen solos los km y el desnivel."}</p>
   ${ed&&ed.alt?`<label style="font-weight:600"><input type="checkbox" id="ss-ax" style="width:auto"> Quitar la ruta alternativa</label>`:""}
  </details>
  <div class="salbtns"><button class="btn ghost" data-sfx>Cancelar</button><button class="btn primary" data-sssave>${ed?"Guardar cambios":"Publicar"}</button></div></div>`;
  if(ed){const v=(i,x)=>{const el=$(i);if(el&&x!=null)el.value=x};
    v("ss-c",ed.club);v("ss-t",ed.ti);v("ss-d",(ed.fecha||"").slice(0,10));v("ss-h",(ed.fecha||"").slice(11,16)||"08:00");v("ss-e",ed.enc);v("ss-f",ed.dif);
    v("ss-u",ed.apu||(/^https?:\/\//i.test(ed.ap||"")?ed.ap:""));v("ss-a",/^https?:\/\//i.test(ed.ap||"")?"":ed.ap);v("ss-o",ed.apo);v("ss-x",ed.txt);v("ss-pdfu",ed.pdfu);v("ss-sd",ed.sd);v("ss-mideu",ed.mideu);v("ss-cartu",ed.cartu);v("ss-hr",ed.hr);if(ed.alt){v("ss-ad",ed.alt.d);v("ss-ahr",ed.alt.hr)}
    if($("ss-c"))$("ss-c").disabled=true}
  if(!ed){const ult=()=>{const c=$("ss-c")?$("ss-c").value:MIO.id;const p=SALS.find(x=>x.club===c&&x.sd)||{};$("ss-sd").value=p.sd||(CLUBS.find(x=>x.id===c)||MIO||{}).sd||""};ult();if($("ss-c"))$("ss-c").addEventListener("change",ult)}
  $("ss-g").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;const t=await f.text();GPX=leeTrack(t);
    $("ss-gi").textContent=GPX?`✓ ${kmF(GPX.km)} · +${Math.round(GPX.up).toLocaleString("es-ES")} m${GPX.dn?" · −"+GPX.dn.toLocaleString("es-ES")+" m":""}`:"No he encontrado ningún recorrido en ese archivo";
    if(GPX&&!$("ss-t").value&&GPX.n)$("ss-t").value=GPX.n});
  $("ss-ag").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;GPXA=leeTrack(await f.text());
    $("ss-agi").textContent=GPXA?`✓ ${kmF(GPXA.km)} · +${Math.round(GPXA.up).toLocaleString("es-ES")} m${GPXA.dn?" · −"+GPXA.dn.toLocaleString("es-ES")+" m":""}`:"No he encontrado ningún recorrido en ese archivo"});
  $("sal-form").scrollIntoView({block:"start",behavior:"smooth"})}

/* --- leer el GPX/KML: puntos, km, subida, altura máxima --- */
const dmt=(a,b)=>{const r=Math.PI/180,dl=(b[0]-a[0])*r,dn=(b[1]-a[1])*r,h=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dn/2)**2;return 12742000*Math.asin(Math.min(1,Math.sqrt(h)))};
function bajaDe(pts){let dn=0,ref=null;for(const p of pts||[]){const e=p[2];if(e==null)continue;if(ref==null){ref=e;continue}if(e-ref>=4)ref=e;else if(ref-e>=4){dn+=ref-e;ref=e}}return dn?Math.round(dn/10)*10:null}   // 15 dic 2026: bajada (BertoXuan), sin guardar campos nuevos
function leeTrack(t){try{const x=new DOMParser().parseFromString(t,"application/xml");let P0=[];
    x.querySelectorAll("trkpt,rtept").forEach(p=>{const e=p.querySelector("ele");P0.push([+p.getAttribute("lat"),+p.getAttribute("lon"),e?+e.textContent:null])});
    if(P0.length<2)x.querySelectorAll("LineString coordinates, coordinates").forEach(c=>{for(const s of c.textContent.trim().split(/\s+/)){const v=s.split(",");if(v.length>=2)P0.push([+v[1],+v[0],v[2]!=null&&v[2]!==""?+v[2]:null])}});
    P0=P0.filter(p=>isFinite(p[0])&&isFinite(p[1]));if(P0.length<2)return null;
    let km=0;for(let i=1;i<P0.length;i++)km+=dmt(P0[i-1],P0[i]);
    let up=0,ref=P0[0][2],mx=null;for(const p of P0){if(p[2]==null)continue;if(mx==null||p[2]>mx)mx=p[2];if(ref==null){ref=p[2];continue}if(p[2]-ref>=4){up+=p[2]-ref;ref=p[2]}else if(ref-p[2]>=4)ref=p[2]}
    let pts=P0;if(pts.length>1200&&window.COMPARTIR&&COMPARTIR.simple)pts=COMPARTIR.simple(pts,4);if(pts.length>1500)pts=pts.filter((_,i)=>i%Math.ceil(pts.length/1500)===0||i===pts.length-1);
    pts=pts.map(p=>[+p[0].toFixed(5),+p[1].toFixed(5)].concat(p[2]!=null?[Math.round(p[2])]:[]));
    const n=(x.querySelector("trk>name,Document>name,Placemark>name,metadata>name")||{}).textContent||"";
    return{pts,km:Math.round(km/100)/10,up:Math.round(up/10)*10,dn:bajaDe(P0),mx:mx!=null?Math.round(mx):null,n:n.trim().slice(0,100)}}catch(e){return null}}

/* --- guardar --- */
async function guardaClub(adm){const n=$("sc-n").value.trim();if(n.length<3){toast("Pon el nombre del club");return}
  const d={n,web:urlRed($("sc-w").value),ig:urlRed($("sc-ig").value,"instagram.com"),fb:urlRed($("sc-fb").value,"facebook.com"),contacto:$("sc-c").value.trim(),bus:limpiaBus($("sc-bus").value),t:Date.now()};if(!d.bus&&!(EDIT&&EDIT.bus))delete d.bus;
  for(const[k,l]of[["web","La web"],["ig","El Instagram"],["fb","El Facebook"]])if(d[k]&&!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(d[k])){toast(l+" no parece un enlace válido");return}
  try{await base();const F=fs(),u=usr();
    if(EDIT){// 15 nov 2026 · si la base de datos aún no admite las paradas, se guarda lo demás y se avisa
      try{await F.updateDoc(F.doc(db(),"clubes",EDIT.id),d)}catch(er){if(!/permission/i.test(String(er)))throw er;const d2=Object.assign({},d);delete d2.bus;await F.updateDoc(F.doc(db(),"clubes",EDIT.id),d2);toast("Guardado, salvo las paradas del autobús (falta un permiso en la base de datos)",7000)}
      // sus salidas ya publicadas llevan el nombre, la web, el contacto y las paradas del club: se ponen al día
      for(const x of SALS.filter(x=>x.club===EDIT.id))await F.updateDoc(F.doc(db(),"salidas",x.id),{cn:d.n,cc:d.contacto,cw:d.web,cig:d.ig,cfb:d.fb,cbus:d.bus}).catch(()=>{});
      toast("Datos del club guardados");EDIT=null}
    else{const sinBus=async f=>{try{await f(d)}catch(er){if(!d.bus||!/permission/i.test(String(er)))throw er;const d2=Object.assign({},d);delete d2.bus;await f(d2)}};
      if(adm){d.estado="ok";d.prueba=!!($("sc-p")&&$("sc-p").checked);d.por=u.uid;await sinBus(x=>F.addDoc(F.collection(db(),"clubes"),x));toast("Club creado")}
      else{d.estado="pend";d.msg=($("sc-m")||{}).value||"";d.email=u.email||"";await sinBus(x=>F.setDoc(F.doc(db(),"clubes",u.uid),x));toast("Solicitud enviada")}}
    $("sal-form").innerHTML="";carga(true)}catch(e){console.warn(e);toast(/permission/i.test(String(e))?"Faltan los permisos en la base de datos":"No se ha podido guardar")}}
async function guardaSalida(){const adm=esAdm(),cid=adm?$("ss-c").value:MIO.id,club=(adm?CLUBS.find(c=>c.id===cid):MIO);
  const ti=$("ss-t").value.trim(),dia=$("ss-d").value,h=$("ss-h").value||"08:00";
  if(ti.length<4){toast("Pon un título");return}if(!dia){toast("Pon el día");return}if(dia<hoy()){toast("El día ya ha pasado");return}
  const sd=$("ss-sd").value;if(!sd){toast("Elige desde dónde sale");return}
  if(!SED&&SALS.filter(x=>x.club===cid).length>=MAXS){toast(`Ya tenéis ${MAXS} salidas anunciadas: podréis publicar la siguiente cuando pase la primera`);return}
  const s={sd,hr:$("ss-hr").value.trim(),club:cid,cn:club.n,cc:club.contacto||"",cw:club.web||"",cig:club.ig||"",cfb:club.fb||"",cbus:club.bus||"",ti,fecha:dia+"T"+h,enc:$("ss-e").value.trim(),dif:$("ss-f").value,ap:$("ss-a").value.trim(),apu:$("ss-u").value.trim(),apo:$("ss-o").value.trim(),pdfu:$("ss-pdfu").value.trim(),txt:$("ss-x").value.trim(),t:Date.now()};
  if(GPX)Object.assign(s,{km:GPX.km,up:GPX.up,mx:GPX.mx,lat:GPX.pts[0][0],lon:GPX.pts[0][1]});
  // 15 nov 2026 · ruta alternativa: descripción, duración y (si lo hay) su track, en salidasp/<id>_alt
  const quitaA=$("ss-ax")&&$("ss-ax").checked,ad=$("ss-ad").value.trim(),ahr=$("ss-ahr").value.trim(),altPrev=SED&&SED.alt||null;
  if(quitaA)s.alt=null;
  else if(ad||ahr||GPXA||altPrev){if(!ad&&!GPXA&&!(altPrev&&altPrev.t)){toast("Cuenta en una línea cómo es la ruta alternativa");return}
    s.alt={d:ad,hr:ahr};if(GPXA)Object.assign(s.alt,{km:GPXA.km,up:GPXA.up,t:1});else if(altPrev&&altPrev.t)Object.assign(s.alt,{km:altPrev.km||0,up:altPrev.up||0,t:1})}
  else s.alt=null;
  if(!SED)s.uid=usr().uid;
  if(club.prueba)s.prueba=true;
  if(s.apu&&!/^https?:\/\//i.test(s.apu)){toast("El enlace para apuntarse tiene que empezar por https://");return}
  if(s.pdfu&&!/^https?:\/\//i.test(s.pdfu)){toast("El enlace de la hoja de ruta tiene que empezar por https://");return}
  /* 17 dic 2026: cartel por enlace (se guarda la dirección y se comprueba que se ve) */
  {const cu=$("ss-cartu")?$("ss-cartu").value.trim():"";if(cu){const u=window.FOTOURL?FOTOURL.limpia(cu):cu;if(!u){toast("El enlace del cartel no parece una dirección web",6000);return}
    toast("Comprobando el cartel…",3000);if(window.FOTOURL&&!(await FOTOURL.prueba(u))){toast("El enlace del cartel no abre una imagen. Copia la dirección de la propia foto (que termine en .jpg, .png…).",7000);return}s.cartu=u}
   else s.cartu="";if($("ss-cartx")&&$("ss-cartx").checked)s.cartu=""}
  s.mideu=$("ss-mideu").value.trim();if(s.mideu&&!/^https?:\/\//i.test(s.mideu)){toast("El enlace de la MIDE tiene que empezar por https://");return}
  // 10 nov 2026 · los documentos (hoja de ruta y MIDE) se comprueban, se guardan en trozos en la base de datos
  // (sin servicio de archivos aparte: así sigue siendo gratis) y se suben ANTES que la salida, con nombre nuevo cada vez:
  // así una salida nunca apunta a un documento a medio subir. Los anteriores se borran al final.
  let docs;try{const fc=$("ss-cart").files[0];if(fc&&!/^image\//.test(fc.type||""))throw new Error("El cartel tiene que ser una imagen (foto o captura). Si es un PDF, haced una captura de pantalla.");
    docs=[await leeDoc($("ss-pdf").files[0],"Hoja de ruta",false),await leeDoc($("ss-mide").files[0],"MIDE",true),await leeDoc(fc,"imagen del cartel",true,1400)]}catch(er){toast(String(er.message||er),6000);return}
  const [dp,dm,dc]=docs;
  try{await base();const F=fs();const ref=SED?F.doc(db(),"salidas",SED.id):F.doc(F.collection(db(),"salidas")),id=ref.id,v=Date.now().toString(36);
    const sube=async(d,tag,msg)=>{if(!d)return null;toast(msg,20000);const k=id+"_"+tag+v;for(let i=0;i<d.tr.length;i++)await F.setDoc(F.doc(db(),"salidasf",k+"_"+i),{club:cid,d:d.tr[i]});return{n:d.tr.length,nm:d.nm,ty:d.ty,k}};
    const nc=await sube(dc,"c","Subiendo el cartel…"),np=await sube(dp,"p","Subiendo la hoja de ruta…"),nm=await sube(dm,"m","Subiendo la ficha MIDE…");
    const quitaP=np||($("ss-pdfx")&&$("ss-pdfx").checked),quitaM=nm||($("ss-midex")&&$("ss-midex").checked),quitaC=nc||($("ss-cartx")&&$("ss-cartx").checked);
    s.pdf=np||(SED&&!quitaP?SED.pdf||null:null);s.mide=nm||(SED&&!quitaM?SED.mide||null:null);s.cart=nc||(SED&&!quitaC?SED.cart||null:null);
    if(SED)await F.updateDoc(ref,s);else await F.setDoc(ref,s);
    YO.add(id);if(GPX)await F.setDoc(F.doc(db(),"salidasp",id),{club:cid,p:JSON.stringify(GPX.pts)});
    if(GPXA)await F.setDoc(F.doc(db(),"salidasp",id+"_alt"),{club:cid,p:JSON.stringify(GPXA.pts)}).catch(er=>{console.warn(er);toast("La salida está publicada, pero el track de la alternativa no se ha podido subir",7000)});
    if(SED&&altPrev&&altPrev.t&&!(s.alt&&s.alt.t))await F.deleteDoc(F.doc(db(),"salidasp",id+"_alt")).catch(()=>{});
    if(SED){if(quitaP&&SED.pdf)await borraDoc(SED.id,SED.pdf);if(quitaM&&SED.mide)await borraDoc(SED.id,SED.mide);if(quitaC&&SED.cart)await borraDoc(SED.id,SED.cart)}
    toast(SED?"Salida actualizada":"Salida publicada");$("sal-form").innerHTML="";GPX=null;GPXA=null;SED=null;carga(true)}catch(e){console.warn(e);toast(/permission/i.test(String(e))?"Faltan los permisos en la base de datos":/size|exceed|large/i.test(String(e))?"El archivo es demasiado grande: pon mejor un enlace":"No se ha podido publicar. Mira la cobertura y prueba otra vez")}}
// lee un documento: PDF (comprobando que de verdad es un PDF y que no pasa de 8 MB) o imagen (se reduce a JPEG)
async function leeDoc(f,que,img,px){if(!f)return null;const MB=8;
  const esImg=img&&/^image\//.test(f.type||"");
  if(esImg){const url=URL.createObjectURL(f);try{const im=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ko(new Error(`La imagen de la ${que} no se puede abrir`));i.src=url});
      const sc=Math.min(1,(px||2000)/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);
      const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
      const b64=c.toDataURL("image/jpeg",.85).split(",")[1];return{tr:trocea(b64),nm:(f.name.replace(/\.[^.]+$/,"")||"mide").slice(0,70)+".jpg",ty:"image/jpeg"}}finally{URL.revokeObjectURL(url)}}
  if(f.size>MB*1024*1024)throw new Error(`La ${que} ocupa ${(f.size/1048576).toLocaleString("es-ES",{maximumFractionDigits:1})} MB y el máximo son ${MB} MB: pon mejor un enlace`);
  const b64=await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]||"");r.onerror=()=>ko(new Error(`No se ha podido leer la ${que}`));r.readAsDataURL(f)});
  if(!b64.startsWith("JVBER"))throw new Error(`El archivo de la ${que} no es un PDF válido (puede estar dañado). Prueba a guardarlo otra vez como PDF${img?" o sube una foto de la ficha":""}.`);
  return{tr:trocea(b64),nm:f.name.slice(0,80),ty:"application/pdf"}}
const trocea=b=>{const r=[];for(let i=0;i<b.length;i+=700000)r.push(b.slice(i,i+700000));return r};
const trozoId=(sid,d,i)=>d.k?d.k+"_"+i:sid+"_"+i;   // las hojas de ruta de antes del 10 nov no llevan «k»
async function borraDoc(sid,d){const F=fs();for(let i=0;i<d.n;i++)await F.deleteDoc(F.doc(db(),"salidasf",trozoId(sid,d,i))).catch(()=>{})}
// 11 nov 2026 · el cartel se trae de la base de datos y se enseña como imagen (se guarda un rato para no bajarlo dos veces)
const CART={};
async function verCartel(s){const box=sheet.querySelector("[data-salcart]");if(!box)return;
  try{let u=CART[s.cart.k];if(!u){await base();const F=fs();let b="";for(let i=0;i<s.cart.n;i++){const x=await F.getDoc(F.doc(db(),"salidasf",trozoId(s.id,s.cart,i)));if(!x.exists())throw 0;b+=x.data().d}
      u=CART[s.cart.k]="data:"+(s.cart.ty||"image/jpeg")+";base64,"+b}
    const bx=sheet.querySelector("[data-salcart]");if(bx)bx.innerHTML=`<img src="${u}" alt="Cartel de la salida">`}
  catch(e){const bx=sheet.querySelector("[data-salcart]");if(bx)bx.remove()}}
function cartelGrande(src){const o=document.createElement("div");o.className="salcartfull";o.innerHTML=`<img src="${src}" alt="Cartel"><button aria-label="Cerrar">×</button>`;
  o.addEventListener("click",()=>o.remove());document.body.appendChild(o)}
// bajar un documento: siempre se DESCARGA (a Descargas), en el móvil y en el ordenador
async function bajaDoc(s,d,que){toast(`Bajando la ${que}…`,20000);
  try{await base();const F=fs();let b="";for(let i=0;i<d.n;i++){const x=await F.getDoc(F.doc(db(),"salidasf",trozoId(s.id,d,i)));if(!x.exists())throw new Error("falta");b+=x.data().d}
    const bin=atob(b),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
    descarga(new Blob([u8],{type:d.ty||"application/pdf"}),d.nm||(que==="MIDE"?"mide.pdf":"hoja-de-ruta.pdf"))}
  catch(er){toast(er&&er.message==="falta"?`La ${que} no se subió entera: el club tiene que volver a subirla`:`No se ha podido bajar la ${que}. Mira la cobertura`,6000)}}
function descarga(blob,nm){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nm;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},8000);setTimeout(()=>toast("Guardado en "+(/\.(gpx|kml)$/i.test(nm)?(window.GPX_CARPETA&&GPX_CARPETA()?"Descargas › Andariega":"Descargas"):"Descargas")+": "+nm,5000),900)}

// 15 nov 2026 · paradas del autobús: texto, una por línea
const limpiaBus=v=>String(v||"").split(/\n/).map(l=>l.trim()).filter(Boolean).slice(0,10).join("\n").slice(0,600);
const busDe=s=>String(s.cbus||((CLUBS||[]).find(c=>c.id===s.club)||{}).bus||"").split(/\n/).map(l=>l.trim()).filter(Boolean);
/* --- la ficha de una salida (en el mapa, con su track) --- */
let LAY=null;
// 11 nov 2026 · enlaces del club: «@club» o «instagram.com/club» → https://instagram.com/club
function urlRed(v,dom){v=String(v||"").trim();if(!v)return"";if(/^https?:\/\//i.test(v))return v;
  if(dom&&/^@?[\w.]+$/.test(v)&&!v.includes(".")||dom&&/^@[\w.]+$/.test(v))return"https://"+dom+"/"+v.replace(/^@/,"");return"https://"+v.replace(/^\/+/,"")}
// 10 nov 2026 · un enlace a un PDF de la web del club se abre en el visor de Google (se ve en pantalla, no se descarga:
// en el móvil Chrome descarga los PDF y algunas webs de clubes lo entregan mal → «archivo dañado»). Las páginas normales y Drive, tal cual.
const verUrl=u=>/\.pdf(\?|#|$)/i.test(String(u||""))&&!/(^|\.)google\.com\//i.test(u)?"https://docs.google.com/viewer?url="+encodeURIComponent(u):u;
const xe=x=>String(x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const gpxDe=(n,pts)=>`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Los de las Claras" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><name>${xe(n)}</name></metadata>\n<trk><name>${xe(n)}</name><trkseg>\n`+
  pts.map(p=>`<trkpt lat="${(+p[0]).toFixed(6)}" lon="${(+p[1]).toFixed(6)}">${p[2]!=null?`<ele>${Math.round(p[2])}</ele>`:""}</trkpt>`).join("\n")+`\n</trkseg></trk>\n</gpx>\n`;
const nomGpx=n=>(String(n).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\w\s-]/g,"").trim().replace(/\s+/g,"-").slice(0,60)||"track")+".gpx";
async function abre(id){const s=SALS.find(x=>x.id===id);if(!s)return;
  showView("mapa");if(window.showTrack)showTrack(null);
  let pts=null,apts=null;try{await base();const d=await fs().getDoc(fs().doc(db(),"salidasp",id));if(d.exists())pts=JSON.parse(d.data().p)}catch(e){}
  if(s.alt&&s.alt.t)try{const d=await fs().getDoc(fs().doc(db(),"salidasp",id+"_alt"));if(d.exists())apts=JSON.parse(d.data().p)}catch(e){}
  if(LAY){LAY.remove();LAY=null}
  if(pts&&pts.length>1){LAY=L.layerGroup([L.polyline(pts.map(p=>[p[0],p[1]]),{color:"#fff",weight:8,opacity:.95,interactive:false}),L.polyline(pts.map(p=>[p[0],p[1]]),{color:"#1e8e3e",weight:5,interactive:false}),
    L.circleMarker([pts[0][0],pts[0][1]],{radius:7,color:"#fff",weight:2,fillColor:"#2a7a3b",fillOpacity:1,interactive:false}).bindTooltip("Salida",{direction:"top"})]).addTo(map);
    if(apts&&apts.length>1){L.polyline(apts.map(p=>[p[0],p[1]]),{color:"#fff",weight:7,opacity:.9,interactive:false}).addTo(LAY);L.polyline(apts.map(p=>[p[0],p[1]]),{color:"#e8710a",weight:4,dashArray:"8 7",interactive:false}).bindTooltip("Alternativa").addTo(LAY)}
    const el=document.getElementById("map").getBoundingClientRect(),wide=el.width>=860;map.fitBounds(L.latLngBounds(pts.concat(apts||[]).map(p=>[p[0],p[1]])),{paddingTopLeft:[wide?60:24,110],paddingBottomRight:[wide?640:24,wide?24:el.height*.55],maxZoom:15})}
  // cómo apuntarse: el enlace (formulario…) es el botón grande; el teléfono, para llamar o escribir por WhatsApp
  const ap=s.ap||"",apu=s.apu||(/^https?:\/\//i.test(ap)?ap:""),tel=apu===ap?"":ap,num=tel.replace(/[^\d+]/g,"");
  const telH=num.length>=9?"tel:"+num:"",waH=num.length>=9?"https://wa.me/"+(num.startsWith("+")?num.slice(1):num.length===9?"34"+num:num):"";
  const apH=apu||telH;
  const puede=!s.web&&(esAdm()||(MIO&&MIO.estado==="ok"&&MIO.id===s.club));
  sheet.classList.remove("full");
  if(s.cart)setTimeout(()=>verCartel(s),0);
  sheet.innerHTML=`<div class="grab"></div>${tipoHTML("salida",s.cn||"")}<div class="sheet-head"><h2>${esc(s.ti)}</h2><button class="x" aria-label="Cerrar" data-close data-salx>×</button></div>
  <div class="meta"><span class="tag" style="background:#1e8e3e;color:#fff;border-color:#1e8e3e">📅 ${esc(fFecha(s.fecha))}</span><span class="tag">${esc(s.cn)}</span>${s.prueba?`<span class="tag">Prueba</span>`:""}</div>
  ${s.cart?`<div class="salcart" data-salcart><span>Cargando el cartel…</span></div>`:s.cartu?`<div class="salcart" data-salcart><img src="${esc(s.cartu)}" alt="Cartel de la salida"></div>`:""}${s.web&&s.foto?`<img src="${esc(s.foto)}" alt="" loading="lazy" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin:6px 0">`:""}
  <div class="ficha"${[s.km,s.up,s.up&&pts&&bajaDe(pts),s.hr,s.dif].filter(Boolean).length>=4?' style="grid-template-columns:1fr 1fr"':""}>${s.km?`<div><b>${kmF(s.km)}</b><span>Distancia</span></div>`:""}${s.up?`<div><b>+${Math.round(s.up).toLocaleString("es-ES")} m</b><span>Desnivel</span></div>`:""}${s.up&&pts&&bajaDe(pts)?`<div><b>−${bajaDe(pts).toLocaleString("es-ES")} m</b><span>Bajada</span></div>`:""}${s.hr?`<div><b>${esc(s.hr)}</b><span>Duración</span></div>`:""}${s.dif?`<div><b>${esc(s.dif)}</b><span>Dificultad</span></div>`:""}</div>
  ${s.enc?`<p class="salida">📍 Punto de encuentro: <b>${esc(s.enc)}</b></p>`:""}
  ${(()=>{const b=busDe(s);if(!b.length)return"";   // 15 nov 2026 · paradas del autobús (datos del club); al tocar, Google Maps
    return`<div class="salbus"><b>🚌 Paradas del autobús</b>${b.map(l=>{const m=l.match(/^(\d{1,2}[:.h]\d{2}\s*h?)\s*[-·,]?\s*(.*)$/i),h=m?m[1]:"",lu=m?m[2]:l;
      return`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lu)}" target="_blank" rel="noopener">${h?`<span>${esc(h)}</span>`:""}${esc(lu)}</a>`}).join("")}</div>`})()}
  ${s.alt?`<div class="salaltf"><b>🔀 Ruta alternativa</b>${s.alt.d?`<p>${esc(s.alt.d)}</p>`:""}${[s.alt.km?kmF(s.alt.km):"",s.alt.up?"+"+Math.round(s.alt.up).toLocaleString("es-ES")+" m":"",s.alt.hr?"⏱ "+s.alt.hr:""].filter(Boolean).length?`<p class="d">${[s.alt.km?kmF(s.alt.km):"",s.alt.up?"+"+Math.round(s.alt.up).toLocaleString("es-ES")+" m":"",s.alt.hr?"⏱ "+esc(s.alt.hr):""].filter(Boolean).join(" · ")}</p>`:""}${apts&&apts.length>1?`<p class="d">En el mapa, la línea naranja discontinua.</p>`:""}</div>`:""}
  ${s.txt?`<p class="desc">${esc(s.txt).replace(/\n/g,"<br>")}</p>`:""}
  ${apu||tel||s.apo?`<div class="salbox" style="margin-top:10px"><b>✍️ Cómo apuntarse</b>${tel?`<p style="margin:6px 0 0">📞 ${esc(tel)}</p>`:""}${s.apo?`<p style="margin:6px 0 0">${esc(s.apo)}</p>`:""}
   <div class="salbtns">${apu?`<a class="btn primary" href="${esc(apu)}" target="_blank" rel="noopener" style="grid-column:1/-1">✍️ Apuntarse</a>`:""}${telH?`<a class="btn ghost" href="${esc(telH)}">📞 Llamar</a><a class="btn ghost" href="${esc(waH)}" target="_blank" rel="noopener">💬 WhatsApp</a>`:""}</div></div>`:""}
  ${(()=>{const b=[];   // 10 nov 2026 · hoja de ruta y MIDE, cada una con su botón (archivo subido o enlace)
    if(s.web&&s.wu)b.push(`<a class="btn ghost" href="${esc(s.wu)}" target="_blank" rel="noopener">🌐 Ver en la web del club</a>`);   // 21 nov: salida copiada de su web
    if(s.pdf)b.push(`<button class="btn ghost" data-saldoc="pdf">📄 Hoja de ruta</button>`);else if(s.pdfu)b.push(`<a class="btn ghost" href="${esc(verUrl(s.pdfu))}" target="_blank" rel="noopener">📄 Hoja de ruta</a>`);
    if(s.mide)b.push(`<button class="btn ghost" data-saldoc="mide">📊 Ficha MIDE</button>`);else if(s.mideu)b.push(`<a class="btn ghost" href="${esc(verUrl(s.mideu))}" target="_blank" rel="noopener">📊 Ficha MIDE</a>`);
    if(s.pdf&&s.pdfu)b.push(`<a class="btn ghost" href="${esc(verUrl(s.pdfu))}" target="_blank" rel="noopener">🔗 Hoja de ruta (web)</a>`);
    return b.length?`<div class="salbtns" style="grid-template-columns:${b.length>1?"1fr 1fr":"1fr"}">${b.join("")}</div>`:""})()}
  ${pts&&pts.length>1?`<div class="saltrk"><button class="btn primary" data-saltrk style="width:100%">🧭 Track de la ruta ▾</button><div class="opts" hidden>
    ${apts&&apts.length>1?`<p class="salsub">Ruta principal</p>`:""}<button class="btn ghost" data-salfol>▶ Seguir</button><button class="btn ghost" data-salgpx>⬇ Descargar GPX</button><button class="btn ghost" data-salsave>💾 Guardar en mis tracks</button>
    ${apts&&apts.length>1?`<p class="salsub">🔀 Alternativa</p><button class="btn ghost" data-salfol data-alt>▶ Seguir</button><button class="btn ghost" data-salgpx data-alt>⬇ Descargar GPX</button><button class="btn ghost" data-salsave data-alt>💾 Guardar en mis tracks</button>`:""}</div></div>`:""}
  <div class="acts2"><div class="agrid">
   <button class="btn ghost" data-salshare>📤 Compartir</button><button class="btn ghost" data-salfav>${esFav(s.club)?"★ Club favorito":"☆ Club favorito"}</button>
   
   ${puede?`<button class="btn ghost" data-saledit>✏️ Editar salida</button><button class="btn ghost" style="color:#b3261e" data-saldel>🗑 Borrar salida</button>`:""}</div></div>
  ${(()=>{const r=[s.cw?`<a class="btn ghost" href="${esc(s.cw)}" target="_blank" rel="noopener">🌐 Web</a>`:"",s.cig?`<a class="btn ghost" href="${esc(s.cig)}" target="_blank" rel="noopener">📷 Instagram</a>`:"",s.cfb?`<a class="btn ghost" href="${esc(s.cfb)}" target="_blank" rel="noopener">👍 Facebook</a>`:""].filter(Boolean);
    return r.length?`<div class="salbtns salred" style="grid-template-columns:repeat(${r.length},1fr)">${r.join("")}</div>`:""})()}
  <p class="salaviso">Organiza <b>${esc(s.cn)}</b>${s.cc?" ("+esc(s.cc)+")":""}. La inscripción, el seguro y las condiciones son cosa del club: Los de las Claras solo la anuncia.</p>`;
  sheet._sal={s,pts,apts};sheet.hidden=false;sheet.scrollTop=0}
sheet.addEventListener("click",async e=>{const k=sheet._sal;if(!k)return;
  if(e.target.closest("[data-salx]")){return}   // el track se queda en el mapa hasta abrir otra cosa
  const {s}=k;const alt=!!e.target.closest("[data-alt]"),pts=alt?k.apts:k.pts,tit=alt?s.ti+" (alternativa)":s.ti,kmx=alt?(s.alt&&s.alt.km):s.km;const sinT=()=>{if(!pts||pts.length<2){toast("Esta salida no tiene track");return true}return false};
  if(e.target.closest("[data-salfol]")){if(sinT())return;if(LAY){LAY.remove();LAY=null}if(window.SEGUIR)SEGUIR.start({u:"tmp",ti:tit,gx:{ln:pts,km:kmx}},false);return}
  const ci=e.target.closest("[data-salcart] img");if(ci){cartelGrande(ci.src);return}
  if(e.target.closest("[data-saltrk]")){const o=sheet.querySelector(".saltrk .opts");if(o)o.hidden=!o.hidden;return}
  // ⬇ Descargar GPX: siempre a Descargas (antes en el móvil abría el menú de compartir)
  if(e.target.closest("[data-salgpx]")){if(sinT())return;descarga(new Blob([gpxDe(tit,pts)],{type:"application/gpx+xml"}),nomGpx(tit));return}
  if(e.target.closest("[data-salsave]")){if(sinT())return;if(!MPI){toast("No se ha podido guardar");return}
    const go=()=>{const sid=alt?s.id+"_alt":s.id,ya=MPI.tracks().find(x=>x.sal===sid);if(ya){toast("Ya la tienes en Mis cosas › Mis tracks");if(window.MISTRACKS)MISTRACKS.open(ya.id,false);return}
      const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),o={id,n:tit,km:kmx,pts:pts.map(p=>p.slice(0,3)),src:"gpx",sal:sid,f:new Date().toISOString()};
      MPI.desn(o);MPI.saveTracks([...MPI.tracks(),o]);if(pts.some(p=>p[2]==null))MPI.demAlt(id);toast("Guardado en Mis cosas › Mis tracks")};
    if(window.cuentaOk&&!cuentaOk(go,"tracks"))return;go();return}
  if(e.target.closest("[data-salfav]")){togFav(s.club,s.cn);const b=e.target.closest("[data-salfav]");b.textContent=esFav(s.club)?"★ Club favorito":"☆ Club favorito";pinta();return}
  const dc=e.target.closest("[data-saldoc]");if(dc){const d=dc.dataset.saldoc==="mide"?s.mide:s.pdf;if(d)bajaDoc(s,d,dc.dataset.saldoc==="mide"?"MIDE":"hoja de ruta");return}
  if(e.target.closest("[data-salshare]")){const url=APPURL+"#sal="+s.id,text=`📅 ${s.ti}\n${fFecha(s.fecha)} · ${s.cn}${s.enc?"\n📍 "+s.enc:""}\nMira la salida en la app de Los de las Claras:`;
    try{if(navigator.share){await navigator.share({title:s.ti,text,url});return}}catch(er){if(er&&er.name==="AbortError")return}
    try{await navigator.clipboard.writeText(text+"\n"+url);toast("Enlace copiado")}catch(er){window.open("https://wa.me/?text="+encodeURIComponent(text+"\n"+url),"_blank","noopener")}return}
  if(e.target.closest("[data-saledit]")){sheet.hidden=true;showView("salidas");setTimeout(()=>formSalida(s),150);return}
  if(e.target.closest("[data-saldel]")){if(!confirm("¿Borrar esta salida?"))return;try{await base();const F=fs();if(s.pdf)await borraDoc(s.id,s.pdf);if(s.mide)await borraDoc(s.id,s.mide);if(s.cart)await borraDoc(s.id,s.cart);await F.deleteDoc(F.doc(db(),"salidasp",s.id)).catch(()=>{});await F.deleteDoc(F.doc(db(),"salidasp",s.id+"_alt")).catch(()=>{});YO.add(s.id);await F.deleteDoc(F.doc(db(),"salidas",s.id));
    sheet.hidden=true;if(LAY){LAY.remove();LAY=null}toast("Salida borrada");carga(true)}catch(er){toast("No se ha podido borrar")}}});
// al abrir otra cosa en el mapa, se quita el track de la salida
{const st=window.showTrack;if(st)window.showTrack=function(){if(LAY&&!(sheet._sal&&!sheet.hidden)){LAY.remove();LAY=null}return st.apply(this,arguments)}}
new MutationObserver(()=>{if(sheet._sal&&!sheet.querySelector("[data-salx]"))sheet._sal=null}).observe(sheet,{childList:true});

/* --- clics en la pestaña --- */
sec.addEventListener("click",async e=>{const t=e.target;
  const o=t.closest("[data-sopen]");if(o){abre(o.dataset.sopen);return}
  const fl=t.closest("[data-sfil]");if(fl){FIL=fl.dataset.sfil;pinta();return}
  const sm=t.closest("[data-ssem]");if(sm){FSEM=sm.dataset.ssem;pinta();return}
  if(t.closest("[data-ssolofav]")){SOLOFAV=!SOLOFAV;pinta();return}
  if(t.closest("[data-sfx]")){$("sal-form").innerHTML="";SED=null;return}
  if(t.closest("[data-sclub]")&&!altaOk()&&!esAdm()){toast("Escribe a "+CORREO+" para dar de alta tu club");return}
  if(t.closest("[data-sclub]")){if(window.cuentaOk&&!cuentaOk(()=>{showView("salidas");carga(true).then(()=>formClub(false))},"club"))return;formClub(false);return}
  if(t.closest("[data-scnew]")){formClub(true);return}
  const ce=t.closest("[data-scedit]");if(ce){const c=CLUBS.find(x=>x.id===ce.dataset.scedit)||(MIO&&MIO.id===ce.dataset.scedit?MIO:null);if(c)formClub(esAdm(),c);return}
  const sv=t.closest("[data-scsave]");if(sv){guardaClub(sv.dataset.scsave==="1");return}
  if(t.closest("[data-snew]")){if(!esAdm()&&MIO&&SALS.filter(x=>x.club===MIO.id).length>=MAXS){toast(`Ya tenéis ${MAXS} salidas anunciadas: podréis publicar la siguiente cuando pase la primera`);return}formSalida();return}
  const fj=t.closest("[data-sfijo]");if(fj){const c=CLUBS.find(x=>x.id===fj.dataset.sfijo);if(!c)return;const v=$("sf-"+c.id);if(v){v.remove();return}fj.closest(".salrow").insertAdjacentHTML("afterend",fijo(c,true));return}
  if(t.closest("[data-scalta]")){copia(ALTA,"Enlace de alta copiado: mándaselo al club");return}
  const cp=t.closest("[data-scopia]");if(cp){copia(URLF(cp.dataset.scopia),"Enlace copiado");return}
  const cb=t.closest("[data-scopib]");if(cb){copia(BOTON(cb.dataset.scopib),"Botón copiado: pégalo en tu web en modo HTML");return}
  if(t.closest("[data-sssave]")){guardaSalida();return}
  const ok=t.closest("[data-scok]"),no=t.closest("[data-scno]"),dl=t.closest("[data-scdel]");
  if(ok||no||dl){try{await base();const F=fs(),id=(ok||no||dl).dataset[ok?"scok":no?"scno":"scdel"];
    if(ok)await F.updateDoc(F.doc(db(),"clubes",id),{estado:"ok"});
    else{if(dl&&!confirm("¿Quitar este club? Sus salidas dejarán de verse cuando pasen o si las borras."))return;await F.deleteDoc(F.doc(db(),"clubes",id))}
    toast(ok?"Club aprobado":"Hecho");carga(true)}catch(er){console.warn(er);toast("No se ha podido")}}});
/* 12 nov 2026 · 🔔 Novedades de clubes (solo administrador)
   · Globo rojo en la pestaña Salidas con lo nuevo desde la última vez que la abriste: clubes que piden el alta y
     salidas nuevas, cambiadas o borradas por los clubes. Lo que haces tú no cuenta.
   · Recuadro «🔔 Novedades de clubes» arriba de Salidas; al abrir la pestaña se da por visto (el globo se va) y el
     recuadro se queda hasta salir de la pestaña.
   · Se compara con una foto guardada en este móvil (localStorage ldc-salnov): no hace falta nada en Firestore.
   · Con la app abierta en otra pestaña, mira en segundo plano al entrar y al volver a la app (como mucho cada 5 min).
   · Para quitarlo: borrar este bloque, «pintaNov()» al final de pinta() y los dos «YO.add(…)». */
const NK="ldc-salnov",YO=new Set();
let VISTO=(()=>{try{return JSON.parse(localStorage.getItem(NK)||"null")}catch(e){return null}})(),NOVS=[];
/* 26 nov 2026: la foto ya no se sustituye entera, se JUNTA con la anterior. Antes, si un día la carga venía incompleta
   (p. ej. no llegaba salidas-web.json al despertar el móvil), esas salidas desaparecían de la foto y al día siguiente
   volvían a salir como «nuevas». Ahora solo se quitan de la foto las pasadas y las que ya se enseñaron como borradas. */
let WEBOK=true,FRESCO=false,REINT=0,RTIM=0,CADM=null;   // FRESCO: solo tras una carga completa del servidor
const foto=(quita)=>{const h=hoy(),old=(VISTO&&VISTO.m)||{},m={};
  for(const id in old){const v=old[id];if(String(v.f||"").slice(0,10)>=h&&!(quita&&quita.has(id)))m[id]=v}
  SALS.forEach(s=>m[s.id]={t:s.t||0,ti:s.ti,cn:s.cn,f:s.fecha,w:s.web?1:0});
  const p=new Set(((VISTO&&VISTO.p)||[]).concat(PEND.map(c=>c.id)));return{m,p:[...p].slice(-300)}};
const guardaVisto=(quita)=>{VISTO=foto(quita);try{localStorage.setItem(NK,JSON.stringify(VISTO))}catch(e){}};
function difs(){const m=(VISTO&&VISTO.m)||{},L=[];
  for(const s of SALS){if(YO.has(s.id))continue;const v=m[s.id];
    if(!v)L.push({k:"nueva",id:s.id,ti:s.ti,cn:s.cn,f:s.fecha,t:s.t});else if((s.t||0)!==(v.t||0))L.push({k:"cambiada",id:s.id,ti:s.ti,cn:s.cn,f:s.fecha,t:s.t})}
  const ids=new Set(SALS.map(s=>s.id)),h=hoy();
  for(const id in m){const v=m[id];if(!WEBOK&&v.w)continue;   // sin la lista de la web no se sabe si se borró
    if(!ids.has(id)&&!YO.has(id)&&String(v.f||"").slice(0,10)>=h)L.push({k:"borrada",id,ti:v.ti,cn:v.cn,f:v.f})}
  return L}
const pendNuevos=()=>{const vp=new Set((VISTO&&VISTO.p)||[]);return PEND.filter(c=>!vp.has(c.id))};
function globo(n){const tb=document.querySelector('nav.tabs [data-v="salidas"]');if(!tb)return;let b=tb.querySelector(".salnb");
  if(!n){if(b)b.remove();return}if(!b){b=document.createElement("span");b.className="salnb";tb.appendChild(b)}b.textContent=n>9?"9+":n}
const cuando=t=>{if(!t)return"";const d=new Date(t),a=new Date(),hh=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
  const dd=Math.round((new Date(a.getFullYear(),a.getMonth(),a.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
  return dd<=0?"hoy "+hh:dd===1?"ayer "+hh:d.getDate()+" "+MS[d.getMonth()].slice(0,3)};
const fCorta=f=>{const d=new Date(f);return isNaN(d)?"":DS[d.getDay()].slice(0,3)+" "+d.getDate()+" "+MS[d.getMonth()].slice(0,3)};
function pintaNov(){const box=$("sal-nov");if(!box)return;
  if(!esAdm()){box.innerHTML="";globo(0);NOVS=[];return}
  /* 9 dic 2026 (Jonathan: «sale como nueva, luego se borra y vuelve a salir como nueva»): si la carga se hizo antes de que la app
     supiera que eres el administrador, las salidas de prueba que solo ves tú (p. ej. «Belén de Cumbres» de la FEMPA) no venían,
     salían como «borradas» y se quitaban de la foto; en la carga siguiente, otra vez «nuevas». Ahora esa carga no cuenta y se repite ya. */
  if(FRESCO&&CADM!==esAdm()){box.innerHTML="";FRESCO=false;if(!RTIM){RTIM=setTimeout(()=>{RTIM=0;carga(true)},500)}return}
  if(!FRESCO){box.innerHTML="";if(CARGADO&&!RTIM&&REINT<6){REINT++;RTIM=setTimeout(()=>{RTIM=0;carga(true)},20000)}return}   // carga a medias: ni se enseña ni se guarda nada
  REINT=0;
  if(!VISTO){guardaVisto();box.innerHTML="";globo(0);return}   // primera vez en este móvil: lo que ya hay no es novedad
  if(sec.hidden){box.innerHTML="";NOVS=[];globo(difs().length+pendNuevos().length);return}
  // pestaña abierta: se junta con lo que ya se estaba enseñando y se da por visto
  const d=difs(),ya=new Set(NOVS.map(x=>x.k+x.id));NOVS=d.filter(x=>!ya.has(x.k+x.id)).concat(NOVS);NOVS=NOVS.filter(x=>!YO.has(x.id));
  guardaVisto(new Set(d.filter(x=>x.k==="borrada").map(x=>x.id)));globo(0);
  if(!NOVS.length&&!PEND.length){box.innerHTML="";return}
  const et={nueva:["🆕","Nueva","#1e8e3e"],cambiada:["✏️","Cambiada","#b26a00"],borrada:["🗑","Borrada","#c3262e"]};
  box.innerHTML=`<div class="salbox salnov"><h2>🔔 Novedades de clubes</h2>
    ${PEND.map(c=>`<div class="salrow"><span><b>⏳ ${esc(c.n)}</b><br><small>Pide el alta${c.email?" · "+esc(c.email):""}</small></span><button class="btn primary" data-scok="${c.id}">✓ Aprobar</button></div>`).join("")}
    ${NOVS.map(x=>{const e=et[x.k];return`<div class="salnv${x.k==="borrada"?" bo":""}"${x.k!=="borrada"?` data-sopen="${esc(x.id)}"`:""}><i style="background:${e[2]}">${e[0]} ${e[1]}</i><span><b>${esc(x.ti||"")}</b><small>${esc(x.cn||"")}${x.f?" · "+fCorta(x.f):""}${x.t?" · "+cuando(x.t):""}</small></span></div>`}).join("")}
    ${NOVS.length?`<p class="note" style="margin:6px 0 0;font-size:12.5px">Desde la última vez que abriste Salidas en este móvil.</p>`:""}</div>`}
document.head.insertAdjacentHTML("beforeend",`<style>
nav.tabs button{position:relative}
nav.tabs .salnb{position:absolute;top:4px;left:calc(50% + 6px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#c3262e;color:#fff;font:800 11.5px/18px system-ui;letter-spacing:0;box-shadow:0 0 0 2px var(--paper);box-sizing:border-box;text-align:center}
.salnov{border:2px solid #c3262e}
.salnv{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--edge);cursor:pointer}
.salnv i{flex:none;min-width:98px;box-sizing:border-box;text-align:center;font-style:normal;color:#fff;border-radius:7px;padding:2px 7px;font-size:12px;font-weight:800;white-space:nowrap}
.salnv span{min-width:0}.salnv b{display:block;font-size:15px;line-height:1.25}.salnv small{display:block;color:var(--muted);font-size:13px}
.salnv.bo{cursor:default}.salnv.bo b{text-decoration:line-through;color:var(--muted)}
</style>`);
// en segundo plano (solo administrador): al entrar con la cuenta y al volver a la app
let FONDO=0;
function fondo(){if(!esAdm()||!sec.hidden||!navigator.onLine||Date.now()-FONDO<300000)return;FONDO=Date.now();carga(true)}
addEventListener("ldc-user",()=>setTimeout(fondo,3000));
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")fondo()});
setTimeout(fondo,8000);
// al salir de la pestaña, el recuadro se vacía (lo ya visto no vuelve a salir)
new MutationObserver(()=>{if(sec.hidden){NOVS=[];const b=$("sal-nov");if(b)b.innerHTML=""}}).observe(sec,{attributes:true,attributeFilter:["hidden"]});
/* EN PRUEBAS (3 nov): la pestaña Salidas solo la ven los administradores hasta que él decida abrirla a todos.
   Para abrirla a todos: PUBLICO=true. */
const PUBLICO=true;   // 11 nov 2026: Salidas visible para todos
// mientras está en pruebas, los clubes invitados la ven entrando una vez con el enlace …/rutas/#salidas (se queda recordado en ese móvil)
const invitado=()=>{try{return localStorage.getItem("ldc-salinv")==="1"}catch(e){return false}};
const visTab=()=>{const t=document.querySelector('nav.tabs [data-v="salidas"]');if(t)t.hidden=!(PUBLICO||esAdm()||invitado())};
function deInvitacion(){if((location.hash||"")!=="#salidas")return;try{localStorage.setItem("ldc-salinv","1")}catch(e){}
  try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}visTab();showView("salidas")}
addEventListener("hashchange",deInvitacion);setTimeout(()=>{deInvitacion();visTab()},0);
addEventListener("ldc-user",()=>{visTab();if(!sec.hidden)carga(true);else CARGADO=0});
// cargar al entrar en la pestaña
new MutationObserver(()=>{if(!sec.hidden)carga(false)}).observe(sec,{attributes:true,attributeFilter:["hidden"]});
// enlace compartido: #sal=<id>
async function deHash(){const m=/^#sal=([\w-]+)/.exec(location.hash||"");if(!m)return;try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
  await carga(true);if(SALS.find(s=>s.id===m[1]))abre(m[1]);else toast("Esa salida ya no está (puede que haya pasado)")}
addEventListener("hashchange",deHash);setTimeout(deHash,900);
async function deClub(){const m=/^#club=([\w-]+)/.exec(location.hash||"");if(!m)return;const id=m[1];try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
  await carga(true);const ahora=new Date();
  const s=SALS.filter(x=>x.club===id).find(x=>{const d=new Date(x.fecha.length>10?x.fecha:x.fecha+"T23:59");return isNaN(d)||d>=new Date(ahora-6*3600e3)});
  if(s){abre(s.id);return}
  const c=CLUBS.find(x=>x.id===id);showView("salidas");
  AVC={t:Date.now(),h:`<div class="salbox"><h2>📅 ${c?esc(c.n):"Este club"}</h2><p class="note" style="margin:0">No tiene ninguna salida próxima publicada todavía.${c&&c.web?` Mira su web: <a href="${esc(c.web)}" target="_blank" rel="noopener">${esc(c.web)}</a>`:""}</p></div>`};pinta()}
addEventListener("hashchange",deClub);setTimeout(deClub,900);
window.SALIDAS={carga,leeTrack};
})();

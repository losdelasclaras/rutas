/* ---------- Entrar con Google: marcas, mis puntos y mis tracks guardados en tu cuenta (Firebase) ----------
   Sin entrar, la app funciona igual (todo se queda en este móvil). Al entrar, lo de aquí y lo de la nube se juntan
   y a partir de ahí cualquier cambio se copia solo a los demás aparatos donde hayas entrado.
   La librería de Firebase solo se descarga si has entrado alguna vez o al pulsar «Entrar con Google». */
(function(){
setTimeout(()=>{try{window.LDCCFG={projectId:CFG.projectId,apiKey:CFG.apiKey}}catch(e){}},0);   // 24 nov 2026: para el aviso de fallos (diag.js)
const CFG={apiKey:"AIzaSyBzYlxsZhJVPJpCk0_EgxaplD7zWMOOg1I",authDomain:"losdelasclaras-rutas.firebaseapp.com",projectId:"losdelasclaras-rutas",
  storageBucket:"losdelasclaras-rutas.firebasestorage.app",messagingSenderId:"115151504481",appId:"1:115151504481:web:9338dae56b04b4d2989620"};
/* 16 dic 2026: Firebase 13.4.0 (arreglos del inicio de sesión con ventana emergente: «Pending promise was never set» en Android 10).
   Si no cargara, se usa la de antes (10.14.1) y se apunta en el informe de fallos. */
const GV="13.4.0",GV0="10.14.1",gU=v=>`https://www.gstatic.com/firebasejs/${v}/`;
const impFB=v=>Promise.all([import(gU(v)+"firebase-app.js"),import(gU(v)+"firebase-auth.js"),import(gU(v)+"firebase-firestore.js")]);
const SK="ldc-sesion",PK="ldc-sync-pend",UK="ldc-sync-uid",TK="ldc-sync-hora",LK="ldc-sync-loc";   // LK (18 nov): lo cambiado SIN cuenta, para juntarlo al entrar
const MPI=window.MISPUNTOS;
let FB=null,A=null,USER=null,READY=false,BUSY=false,ERR="",unsub=[];
/* 8 dic 2026 (Jonathan): si la conexión con la cuenta fallaba (o se colgaba), se quedaba para siempre en «Hay cambios sin subir».
   Ahora se avisa, se apunta en el informe de fallos, hay botón de Reintentar y se reintenta solo al volver a la app o recuperar conexión. */
let FALLO="",TKO=null;
/* 10 dic 2026 (Jonathan: «me saca de la cuenta en el PC y en el móvil»): si la sesión se pierde SIN pulsar Salir, se avisa
   y se apunta en el informe de fallos (con lo que se sepa), en vez de quedarse fuera sin decir nada. */
let SALIENDO=false;
function sesionPerdida(){try{window.DIAG&&DIAG.apunta("cuenta",`sesión perdida sin pulsar Salir · ${navigator.onLine?"con":"sin"} conexión · ${document.visibilityState}`)}catch(_){}
  setTimeout(()=>{try{toast("Se ha cerrado tu sesión de Google en la app. Vuelve a entrar desde el botón de tu cuenta (arriba a la derecha). Lo tuyo sigue guardado.",9000)}catch(_){}},1500)}
function falloCuenta(e){FALLO=String((e&&(e.code||e.message))||e||"?").slice(0,120);try{window.DIAG&&DIAG.apunta("cuenta","no conecta: "+FALLO)}catch(_){}BUSY=false;repaint()}
function reconectar(){if(!A||!FALLO)return;const u=A.auth.currentUser;FALLO="";if(!u){USER=null;repaint();return}onUser(u).catch(falloCuenta)}
addEventListener("online",()=>{if(FALLO)reconectar()});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&FALLO)setTimeout(reconectar,800)});
const T={};                       // esperas para no escribir en cada toque
let CLOUDT=new Map();             // tracks que hay en la nube
const pend=()=>store.get(PK,{}),setPend=(k,v)=>{const p=pend();if(v)p[k]=1;else delete p[k];store.set(PK,p)};

/* --- botón de la cabecera --- */
const btn=document.getElementById("userbtn");
document.head.insertAdjacentHTML("beforeend",`<style>
.userbtn{position:relative;border:1px solid var(--edge);background:var(--card);border-radius:50%;width:36px;height:36px;padding:0;display:grid;place-items:center;cursor:pointer;color:var(--ink);flex:none;margin-left:6px;overflow:visible}
.userbtn img{width:100%;height:100%;border-radius:50%;object-fit:cover}
.userbtn .ini{font-weight:800;font-size:16px}
.userbtn.on::after{content:"";position:absolute;right:-1px;bottom:-1px;width:10px;height:10px;border-radius:50%;background:#2a9d48;border:2px solid var(--card)}
.userbtn.pend::after{background:#e8a317}
.acc{display:flex;gap:12px;align-items:center;margin:4px 0 10px}.acc img,.acc .ini{width:48px;height:48px;border-radius:50%;flex:none}
.acc .ini{display:grid;place-items:center;background:var(--mark);color:#fff;font-weight:800;font-size:20px}
.acc b{display:block;font-size:17px}.acc small{color:var(--muted)}
.gbtn{display:inline-flex;align-items:center;gap:10px;border:1px solid #c9ccd1;background:#fff;color:#1f1f1f;border-radius:24px;padding:10px 18px;font-weight:700;font-size:16px;cursor:pointer}
.gbtn svg{width:20px;height:20px}
.accbg{position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,.35);display:flex;align-items:flex-start;justify-content:center;padding:70px 12px 12px}
.accbg[hidden]{display:none}
.accdlg{background:var(--card);color:var(--ink);border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);width:100%;max-width:420px;max-height:calc(100% - 20px);overflow:auto;padding:14px 18px 18px}
.syncst{margin:6px 0 12px;font-weight:600}.syncst.ok{color:#2a7a3b}.syncst.pe{color:#8a4b00}.syncst.er{color:#b3261e}
</style>`);
const GLOGO=`<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>`;
const ICON=btn.innerHTML;
const bg=document.createElement("div");bg.className="accbg";bg.hidden=true;bg.innerHTML=`<div class="accdlg" role="dialog" aria-label="Tu cuenta"></div>`;document.body.appendChild(bg);
const dlg=bg.firstChild;
function show(html){dlg.innerHTML=html;bg.hidden=false}
const cerrar=()=>{bg.hidden=true;OPEN=false;PEND=null;MOT=null};
bg.addEventListener("click",e=>{if(e.target===bg||e.target.closest("[data-close]"))cerrar()});
addEventListener("keydown",e=>{if(e.key==="Escape"&&!bg.hidden)cerrar()});
const ini=u=>esc(((u.displayName||u.email||"?").trim()[0]||"?").toUpperCase());
const face=u=>u.photoURL?`<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`:`<span class="ini">${ini(u)}</span>`;
function paintBtn(){
  if(USER){btn.innerHTML=face(USER);btn.classList.add("on");btn.classList.toggle("pend",!READY||Object.keys(pend()).length>0)}
  else{btn.innerHTML=ICON;btn.classList.remove("on","pend")}}
const hora=()=>{const h=store.get(TK,null);if(!h)return"";const d=new Date(h),hoy=new Date().toDateString()===d.toDateString();
  return(hoy?"hoy":d.toLocaleDateString("es-ES",{day:"numeric",month:"short"}))+" a las "+d.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})};
const cuenta=()=>{const nm=Object.keys(MARKS).length,np=MPI.get().length,nt=MPI.tracks().length;
  return`${nm} marca${nm===1?"":"s"} de cumbres y lugares · ${np} punto${np===1?"":"s"}${nt?` · ${nt} track${nt===1?"":"s"}`:""}`};
let OPEN=false,PEND=null,MOT=null;
const MOTS={marcas:"Entra para no perder tus marcas",puntos:"Entra para guardar tus puntos",tracks:"Entra para guardar tus tracks",proponer:"Entra para proponer al grupo",club:"Entra con la cuenta de Google del club"};
// guardar algo tuyo pide haber entrado con Google; lo que pulsaste se hace solo después de entrar
// nov 2026: guardar ya no pide cuenta. Sin entrar, todo se guarda en este móvil y sale un aviso pequeño para entrar con Google
// (al entrar, lo del móvil y lo de la cuenta se juntan). Solo «club» y «proponer» siguen necesitando la cuenta.
const NECESITA=new Set(["club","proponer"]);
window.cuentaOk=(fn,motivo)=>{if(store.get(SK,"0")==="1")return true;if(!NECESITA.has(motivo)){avisoLocal();return true}PEND=fn;MOT=motivo||"marcas";panel();return false};
window.cuentaPanel=()=>{MOT=null;PEND=null;panel()};
document.head.insertAdjacentHTML("beforeend",`<style>#avloc{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:2500;display:flex;gap:10px;align-items:center;background:#20302a;color:#fff;border-radius:14px;padding:10px 10px 10px 14px;box-shadow:0 4px 16px rgba(0,0,0,.35);font-size:15px;max-width:520px;margin:0 auto}
#avloc[hidden]{display:none}#avloc span{flex:1}#avloc button{border:0;border-radius:10px;padding:9px 12px;font:inherit;font-weight:800;cursor:pointer}#avloc .si{background:#fff;color:#20302a}#avloc .no{background:transparent;color:#fff;opacity:.8;padding:9px 6px}</style>`);
let AVT=0;
function avisoLocal(){if(store.get(SK,"0")==="1")return;
  // como mucho una vez cada 3 días, para no agobiar
  const ult=+store.get("ldc-avloc",0);if(Date.now()-ult<3*864e5)return;store.set("ldc-avloc",Date.now());
  let el=document.getElementById("avloc");if(!el){el=document.createElement("div");el.id="avloc";document.body.appendChild(el);
    el.addEventListener("click",e=>{if(e.target.closest(".si")){el.hidden=true;cuentaPanel()}else if(e.target.closest(".no"))el.hidden=true})}
  el.innerHTML=`<span>Guardado en este móvil. Entra con Google para no perderlo si cambias de móvil.</span><button class="si">Entrar</button><button class="no" aria-label="Cerrar">✕</button>`;
  el.hidden=false;clearTimeout(AVT);AVT=setTimeout(()=>{el.hidden=true},9000)}
// al marcar ✓ ★ sin cuenta: se guarda en el móvil y sale el aviso
document.addEventListener("click",e=>{if(store.get(SK,"0")==="1")return;if(e.target.closest("[data-m],[data-mk],[data-gdpe],[data-mtest]"))setTimeout(avisoLocal,300)});
document.addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(true||!b||!b.parentElement||!b.parentElement.dataset.key||store.get(SK,"0")==="1")return;   // nov 2026: ya no se pide cuenta para marcar
  e.preventDefault();e.stopPropagation();const k=b.parentElement.dataset.key,v=b.dataset.m;
  cuentaOk(()=>{if(MARKS[k]!==v){MARKS[k]=v;saveMarks();renderCols();if(typeof refreshMarks==="function")refreshMarks()}toast(v==="hecha"?"Marcado ✓":"Apuntado en tu lista ★")},"marcas")},true);
// lo mismo con los botones ✓/★ de las fichas (mapa, rutas, colaboradores) y de Mis listas: sin cuenta, primero entrar
document.addEventListener("click",e=>{const b=e.target.closest("[data-mk]");if(true||!b||!b.parentElement||!b.parentElement.dataset.key||store.get(SK,"0")==="1")return;   // nov 2026: ya no se pide cuenta para marcar
  e.preventDefault();e.stopPropagation();const k=b.parentElement.dataset.key,v=b.dataset.mk;
  cuentaOk(()=>{if(MARKS[k]!==v){MARKS[k]=v;saveMarks()}
    document.querySelectorAll(`.mk[data-key="${CSS.escape(k)}"]`).forEach(g=>g.querySelectorAll("[data-mk]").forEach(x=>x.setAttribute("aria-pressed",MARKS[k]===x.dataset.mk)));
    renderCols();if(typeof refreshMarks==="function")refreshMarks();if(window.LISTAS)LISTAS.render();toast(v==="hecha"?"Marcado ✓":"Apuntado en tu lista ★")},"marcas")},true);
function panel(){OPEN=true;
  if(!USER){load().catch(()=>{});
    show(`<div class="sheet-head"><h2>${MOT?esc(MOTS[MOT]||"Entra con tu cuenta"):"Tu cuenta"}</h2><button class="x" data-close aria-label="Cerrar">×</button></div>
    <p>${MOT?"Para esto hay que entrar con tu cuenta de Google. Tus ":"Ahora lo tuyo se guarda solo en este móvil. Si entras con tu cuenta de Google, tus "}<b>marcas de cumbres, lugares y rutas, tus puntos y tus tracks</b> se guardan en tu cuenta: los tendrás en el móvil y en el ordenador, y no se pierden si cambias de móvil.</p>
    <p class="note">Solo hace falta una vez: después la app entra sola. Para ver rutas y mapas no hace falta. Solo se guarda lo tuyo y nadie más puede verlo.</p>
    ${ERR?`<p class="syncst er">${esc(ERR)}</p>`:""}
    <p style="margin:14px 0 6px;display:flex;gap:10px;flex-wrap:wrap;align-items:center"><button class="gbtn" data-gin>${GLOGO}Entrar con Google</button>${MOT?`<button class="mpb" data-close>Ahora no</button>`:""}</p>
    <p class="note" style="margin-top:12px"><a href="privacidad.html" target="_blank" rel="noopener">🔒 Qué datos se guardan (privacidad)</a></p>`);return}
  const np=Object.keys(pend()).length;
  const st=!READY&&FALLO?`<p class="syncst pe">⚠️ No se ha podido conectar con tu cuenta. <button class="mpb" data-reconn>Reintentar</button><br><small>Si sigue igual, cierra la app del todo o reinicia el móvil. Lo tuyo sigue guardado en este aparato.</small></p>`
    :BUSY?`<p class="syncst pe">Sincronizando…</p>`:!READY||np?`<p class="syncst pe">⏳ Hay cambios sin subir todavía${navigator.onLine?"":" (sin cobertura)"}. Se suben solos cuando haya conexión.</p>`
    :`<p class="syncst ok">✓ Todo guardado en tu cuenta${hora()?` · ${hora()}`:""}</p>`;
  show(`<div class="sheet-head"><h2>Tu cuenta</h2><button class="x" data-close aria-label="Cerrar">×</button></div>
    <div class="acc">${USER.photoURL?`<img src="${esc(USER.photoURL)}" alt="" referrerpolicy="no-referrer">`:`<span class="ini">${ini(USER)}</span>`}<span><b>${esc(USER.displayName||"")}</b><small>${esc(USER.email||"")}</small></span></div>
    ${st}<p class="note">${cuenta()}</p>
    <p class="note">Lo que marques o guardes aquí aparece solo en los demás aparatos donde hayas entrado con esta cuenta.</p>
    <div class="mpacts"><button class="mpb" data-gout>Salir</button></div>
    <p class="note">Al salir, lo tuyo se queda en este aparato y en tu cuenta.</p>
    <p class="note"><a href="privacidad.html" target="_blank" rel="noopener">🔒 Privacidad</a> · para borrar tu cuenta y todos tus datos, escribe a <a href="mailto:losdelasclaras@gmail.com?subject=Borrar%20mi%20cuenta%20de%20LdC%20Rutas">losdelasclaras@gmail.com</a></p>`)}
const repaint=()=>{paintBtn();if(OPEN&&!bg.hidden)panel()};
btn.addEventListener("click",panel);
document.addEventListener("click",e=>{
  if(e.target.closest("[data-gin]")){entrar();return}
  if(e.target.closest("[data-gout]")){salir();return}
  if(e.target.closest("[data-reconn]")){reconectar();return}});

/* --- Firebase --- */
function load(){if(FB)return FB;
  FB=impFB(GV).catch(e=>{try{window.DIAG&&DIAG.apunta&&DIAG.apunta("firebase","no carga "+GV+": "+(e&&e.message||e))}catch(_){}return impFB(GV0)}).then(([ap,au,fs])=>{
    const app=ap.initializeApp(CFG);const auth=au.getAuth(app);auth.languageCode="es";
    A={au,fs,auth,db:fs.getFirestore(app)};
    au.onAuthStateChanged(auth,u=>{FALLO="";onUser(u).catch(e=>{console.warn("sync",e);falloCuenta(e)})});
    return A}).catch(e=>{FB=null;throw e});
  return FB}
async function entrar(){ERR="";
  try{const a=await load();const pr=new a.au.GoogleAuthProvider();pr.setCustomParameters({prompt:"select_account"});
    try{await a.au.signInWithPopup(a.auth,pr)}
    catch(e){if(e&&(e.code==="auth/popup-blocked"||e.code==="auth/operation-not-supported-in-this-environment")){store.set(SK,"1");store.set("ldc-redir",Date.now());await a.au.signInWithRedirect(a.auth,pr);return}
      if(e&&(e.code==="auth/popup-closed-by-user"||e.code==="auth/cancelled-popup-request"))return;throw e}}
  catch(e){console.warn("entrar",e);ERR=navigator.onLine?"No se ha podido entrar. Prueba otra vez dentro de un rato.":"Sin conexión: hace falta internet para entrar.";repaint()}}
async function salir(){if(!A)return;SALIENDO=true;for(const f of unsub)f();unsub=[];store.set(SK,"0");store.set(PK,{});await A.au.signOut(A.auth).catch(()=>{});cerrar();toast("Has salido de tu cuenta. Lo tuyo sigue en este aparato.")}

const ref=k=>A.fs.doc(A.db,"usuarios",USER.uid,"datos",k);
const tref=id=>A.fs.doc(A.db,"usuarios",USER.uid,"tracks",String(id));
const tcol=()=>A.fs.collection(A.db,"usuarios",USER.uid,"tracks");
const J=s=>{try{return JSON.parse(s)}catch(e){return null}};
// la nube no admite listas dentro de listas: cada track va entero como texto (los antiguos solo llevaban los puntos)
const tOut=t=>({n:t.n||"",km:t.km||0,j:JSON.stringify(t)});
const tIn=(id,d)=>{const o=J(d.j);if(o&&!Array.isArray(o))return o;return{id:isNaN(+id)?id:+id,n:d.n,km:d.km,pts:o||[]}};
const tKey=ts=>JSON.stringify(ts.slice().sort((a,b)=>String(a.id)<String(b.id)?-1:1));
/* 27 nov 2026: tracks BORRADOS. Antes, si un aparato tenía cambios sin subir (o volvía a entrar en la cuenta), juntaba lo suyo con
   la nube y los tracks borrados en otro aparato volvían a aparecer (y se subían otra vez). Ahora cada track borrado deja una
   «lápida» (su id) en este aparato (ldc-tr-del) y en la cuenta (usuarios/<uid>/datos/borrados): al juntar, lo que tiene lápida
   no vuelve. Si un track borrado se vuelve a guardar con el mismo id (raro), se le quita la lápida. */
const DK="ldc-tr-del",IK="ldc-tr-ids";
let DEL=store.get(DK,{});
const idsDe=ts=>(ts||[]).map(t=>String(t.id));
const vivo=t=>!DEL[String(t.id)];
function anotaIds(){store.set(IK,idsDe(MPI.tracks()))}
function lapidas(){const antes=store.get(IK,null),ahora=new Set(idsDe(MPI.tracks()));let cambio=false;
  if(Array.isArray(antes))for(const id of antes)if(!ahora.has(id)&&!DEL[id]){DEL[id]=Date.now();cambio=true}
  for(const id of ahora)if(DEL[id]){delete DEL[id];cambio=true}
  if(cambio){const L=Object.entries(DEL).sort((a,b)=>b[1]-a[1]).slice(0,2000);DEL=Object.fromEntries(L);store.set(DK,DEL)}
  anotaIds();return cambio}
if(!Array.isArray(store.get(IK,null)))setTimeout(anotaIds,0);   // primera vez: lo que hay ahora es el punto de partida

// juntar: una cumbre «subida» manda sobre «quiero»; puntos y tracks se suman (sin repetir)
function joinMarks(a,b){const r=Object.assign({},b);for(const k in a){if(a[k]==="hecha"||!r[k])r[k]=a[k]}return r}
const sameP=(a,b)=>a.id===b.id||(a.n===b.n&&Math.abs(a.lat-b.lat)<1e-4&&Math.abs(a.lon-b.lon)<1e-4);
function joinList(loc,cl,same){const r=cl.slice();for(const p of loc)if(!r.some(q=>same(p,q)))r.push(p);return r}

function applyMarks(m){MARKS=m;store.set("ldc-marcas",MARKS);renderCols();if(typeof refreshMarks==="function")refreshMarks()}
async function onUser(u){
  for(const f of unsub)f();unsub=[];READY=false;
  setTimeout(()=>dispatchEvent(new Event("ldc-user")),0);
  if(!u){const r0=+store.get("ldc-redir",0)||0;if(store.get(SK,"0")==="1"&&!SALIENDO&&Date.now()-r0>300000)sesionPerdida();SALIENDO=false;USER=null;store.set(SK,"0");repaint();return}
  USER=u;store.set(SK,"1");BUSY=true;repaint();
  clearTimeout(TKO);TKO=setTimeout(()=>{if(!READY&&USER===u&&!FALLO)falloCuenta("tarda más de 40 s")},40000);
  const fs=A.fs,first=store.get(UK,null)!==u.uid;
  const [dm,dp,dt,dz,db]=await Promise.all([fs.getDoc(ref("marcas")),fs.getDoc(ref("puntos")),fs.getDocs(tcol()),fs.getDoc(ref("mapas")),fs.getDoc(ref("borrados")).catch(()=>null)]);
  lapidas();const cdel=db&&db.exists()?(J(db.data().j)||{}):{};const delAntes=JSON.stringify(cdel);
  for(const k in cdel)if(!DEL[k]||cdel[k]>DEL[k])DEL[k]=cdel[k];store.set(DK,DEL);
  // 8 nov 2026: lo pendiente se mira DESPUÉS de leer la nube: si mientras tanto llegó algo al móvil (p. ej. una grabación), no se pisa
  // 18 nov 2026: también lo que se cambió en el móvil sin haber entrado (p. ej. tras salir de la cuenta): se junta, no se pisa
  const p=Object.assign({},store.get(LK,{}),pend());
  const OFF=window.OFFLINE,lw=OFF?OFF.wanted():[],cz=dz.exists()?J(dz.data().j):null;
  const cm=dm.exists()?J(dm.data().j):null,cp=dp.exists()?J(dp.data().j):null;
  const ct=[];CLOUDT=new Map();dt.forEach(d=>{ct.push(tIn(d.id,d.data()));CLOUDT.set(d.id,d.data().j)});
  // la primera vez en este aparato, o si quedaron cambios sin subir, se junta todo; si no, manda lo de la nube
  const m=cm==null?MARKS:(first||p.marcas)?joinMarks(MARKS,cm):cm;
  // con cambios sin subir manda lo del móvil (y se añade lo que solo esté en la nube); la primera vez, como antes
  const sameT=(a,b)=>String(a.id)===String(b.id);
  const pts=cp==null?MPI.get():p.puntos?joinList(cp,MPI.get(),sameP):first?joinList(MPI.get(),cp,sameP):cp;
  const trs=(!dt.size?MPI.tracks():p.tracks?joinList(ct,MPI.tracks(),sameT):first?joinList(MPI.tracks(),ct,sameT):ct).filter(vivo);
  const nm=Object.keys(m).length-Object.keys(MARKS).length,np=pts.length-MPI.get().length,nt=trs.length-MPI.tracks().length;
  const zs=cz==null?lw:(first||p.mapas)?joinList(lw,cz,(a,b)=>a.id===b.id):cz;
  applyMarks(m);MPI.set(pts,trs);anotaIds();if(OFF)OFF.setWanted(zs);
  const w=[];
  if(JSON.stringify(DEL)!==delAntes)w.push(fs.setDoc(ref("borrados"),{j:JSON.stringify(DEL),t:Date.now()}).catch(e=>console.warn("lápidas",e)));
  if(cm==null||JSON.stringify(m)!==JSON.stringify(cm))w.push(fs.setDoc(ref("marcas"),{j:JSON.stringify(m),t:Date.now()}));
  if(cp==null||JSON.stringify(pts)!==JSON.stringify(cp))w.push(fs.setDoc(ref("puntos"),{j:JSON.stringify(pts),t:Date.now()}));
  if(cz==null?zs.length:JSON.stringify(zs)!==JSON.stringify(cz))w.push(fs.setDoc(ref("mapas"),{j:JSON.stringify(zs),t:Date.now()}));
  w.push(pushTracks());
  await Promise.all(w);
  // lo que haya cambiado en el móvil mientras se escribía sigue pendiente y se sube ahora (antes se borraba la lista entera)
  const pn=pend(),keep={};
  if(pn.marcas&&JSON.stringify(MARKS)!==JSON.stringify(m))keep.marcas=1;
  if(pn.puntos&&JSON.stringify(MPI.get())!==JSON.stringify(pts))keep.puntos=1;
  if(pn.tracks&&tKey(MPI.tracks())!==tKey(trs))keep.tracks=1;
  if(pn.mapas&&OFF&&JSON.stringify(OFF.wanted())!==JSON.stringify(zs))keep.mapas=1;
  store.set(UK,u.uid);store.set(PK,keep);store.set(LK,{});store.set(TK,new Date().toISOString());READY=true;BUSY=false;clearTimeout(TKO);if(FALLO){FALLO="";repaint()}
  for(const k in keep)push(k);
  if(PEND){const f=PEND;PEND=null;MOT=null;setTimeout(()=>{try{f()}catch(e){}},300)}
  if(OPEN){bg.hidden=true;OPEN=false}
  if(first){const tot=Object.keys(m).length+pts.length+trs.length;toast(tot?`Conectado: ${cuenta()} guardados en tu cuenta`:"Conectado con tu cuenta")}
  else if(nm>0||np>0||nt>0)toast("Recibidos los cambios de tu cuenta");
  // a partir de aquí, lo que cambie en otro aparato llega solo
  if(window.CONTADOR)try{CONTADOR.conecta(ref,fs,unsub)}catch(e){}   // 1 dic 2026: cuentakilómetros de lo grabado (Mis números del año)
  unsub.push(fs.onSnapshot(ref("marcas"),s=>{if(s.metadata.hasPendingWrites||!s.exists()||pend().marcas)return;const v=J(s.data().j);if(v&&JSON.stringify(v)!==JSON.stringify(MARKS)){applyMarks(v);done()}}));
  unsub.push(fs.onSnapshot(ref("puntos"),s=>{if(s.metadata.hasPendingWrites||!s.exists()||pend().puntos)return;const v=J(s.data().j);if(v&&JSON.stringify(v)!==JSON.stringify(MPI.get())){MPI.set(v,null);done()}}));
  unsub.push(fs.onSnapshot(ref("mapas"),s=>{if(s.metadata.hasPendingWrites||!s.exists()||!window.OFFLINE||pend().mapas)return;const v=J(s.data().j);if(v&&JSON.stringify(v)!==JSON.stringify(OFFLINE.wanted())){OFFLINE.setWanted(v);done()}}));
  // 27 nov 2026: con cambios sin subir en este aparato ya no se ignora lo que llega de la nube: se añaden los tracks nuevos
  // de otros aparatos (p. ej. uno dibujado en el ordenador) sin quitar lo de aquí; los borrados llegan por las lápidas
  unsub.push(fs.onSnapshot(tcol(),s=>{if(s.metadata.hasPendingWrites)return;const v=[];s.forEach(d=>{v.push(tIn(d.id,d.data()));CLOUDT.set(d.id,d.data().j)});for(const k of [...CLOUDT.keys()])if(!v.some(t=>String(t.id)===k))CLOUDT.delete(k);
    const vv=v.filter(vivo);
    if(pend().tracks){const loc=MPI.tracks(),nue=vv.filter(t=>!loc.some(q=>String(q.id)===String(t.id)));if(nue.length){MPI.set(null,loc.concat(nue));anotaIds();done()}return}
    if(tKey(vv)!==tKey(MPI.tracks())){MPI.set(null,vv);anotaIds();done()}}));
  unsub.push(fs.onSnapshot(ref("borrados"),s=>{if(s.metadata.hasPendingWrites||!s.exists())return;const v=J(s.data().j)||{};let n=0;
    for(const k in v)if(!DEL[k]||v[k]>DEL[k]){DEL[k]=v[k];n++}if(!n)return;store.set(DK,DEL);
    const loc=MPI.tracks(),q=loc.filter(vivo);if(q.length!==loc.length){MPI.set(null,q);anotaIds();done()}},()=>{}));
  repaint()}
function done(){store.set(TK,new Date().toISOString());repaint()}
// 27 nov 2026: un track que no se puede subir (p. ej. demasiado grande para la nube, 1 MB) ya no deja todo «pendiente» para
// siempre: se intenta con menos puntos y, si aun así falla, se apunta el fallo y el resto sigue subiendo.
const reducir=t=>{const o=Object.assign({},t),k=(q,i,a)=>i%2===0||i===a.length-1;if(t.ti&&t.pts&&t.ti.length===t.pts.length)o.ti=t.ti.filter(k);else delete o.ti;o.pts=(t.pts||[]).filter(k);return o};
async function pushTracks(){const fs=A.fs,loc=MPI.tracks(),ids=new Set(loc.map(t=>String(t.id))),w=[];let mal=0;
  for(const t of loc){let o=tOut(t);const id=String(t.id);if(CLOUDT.get(id)===o.j)continue;   // nuevos o cambiados (p. ej. de nombre)
    let q=t;while(o.j.length>950000&&q.pts&&q.pts.length>50){q=reducir(q);o=tOut(q)}
    const ant=CLOUDT.get(id);CLOUDT.set(id,o.j);
    w.push(fs.setDoc(tref(t.id),o).catch(e=>{console.warn("track",t.n,e);mal++;if(ant==null)CLOUDT.delete(id);else CLOUDT.set(id,ant);try{DIAG&&DIAG.apunta("SYNC","track no subido: "+(t.n||id)+" · "+o.j.length+" bytes · "+(e&&e.code||e))}catch(_){}}))}
  for(const id of [...CLOUDT.keys()])if(!ids.has(id)){w.push(fs.deleteDoc(tref(id)).catch(e=>console.warn("borrar track",e)));CLOUDT.delete(id)}
  await Promise.all(w);if(mal&&!pushTracks.avisado){pushTracks.avisado=1;toast(`⚠ ${mal===1?"Un track no se ha podido":mal+" tracks no se han podido"} subir a tu cuenta`)}}
async function push(k){if(!USER||!READY){return}
  try{if(k==="marcas")await A.fs.setDoc(ref("marcas"),{j:JSON.stringify(MARKS),t:Date.now()});
    else if(k==="puntos")await A.fs.setDoc(ref("puntos"),{j:JSON.stringify(MPI.get()),t:Date.now()});
    else if(k==="mapas"){if(window.OFFLINE)await A.fs.setDoc(ref("mapas"),{j:JSON.stringify(OFFLINE.wanted()),t:Date.now()})}
    else{await pushTracks();await A.fs.setDoc(ref("borrados"),{j:JSON.stringify(DEL),t:Date.now()}).catch(e=>console.warn("lápidas",e))}
    setPend(k,0);done()}catch(e){console.warn("sync",k,e);repaint()}}
// para otros módulos (Seguidores): Firebase y quién ha entrado
window.LDCFB={load,user:()=>USER,listo:()=>store.get(SK,"0")!=="1"||READY};   // 15 nov 2026: listo = sin cuenta, o la cuenta ya conectada y juntada
// lo llaman saveMarks, saveMP y saveMT cada vez que cambias algo
window.ldcSync=k=>{if(k==="tracks")try{lapidas()}catch(e){}if(store.get(SK,"0")!=="1"){const l=store.get(LK,{});if(!l[k]){l[k]=1;store.set(LK,l)}return}setPend(k,1);paintBtn();clearTimeout(T[k]);T[k]=setTimeout(()=>push(k),800)};

// 18 nov 2026: si en este móvil se entró alguna vez y ahora estás fuera de la cuenta, lo de aquí se junta al volver a entrar
if(store.get(SK,"0")!=="1"&&store.get(UK,null)&&!Object.keys(store.get(LK,{})).length)store.set(LK,{marcas:1,puntos:1,tracks:1,mapas:1});
// si ya habías entrado, se conecta solo (un poco después de abrir, para no frenar la carga)
if(store.get(SK,"0")==="1"){btn.classList.add("on","pend");setTimeout(()=>load().catch(()=>{}),1200)}
addEventListener("online",()=>{if(store.get(SK,"0")==="1"&&!FB)load().catch(()=>{})});
})();

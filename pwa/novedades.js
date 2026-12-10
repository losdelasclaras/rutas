/* ---------- 🆕 Novedades: rutas nuevas (del blog y de los colaboradores) desde la última vez que abriste la app ----------
   Se guarda qué rutas has visto (en este aparato). La primera vez no hay novedades. */
(function(){
const K="ldc-vistas";let vistas=null;try{vistas=JSON.parse(localStorage.getItem(K)||"null")}catch(e){}
const todas=R.map(r=>r.u).filter(Boolean);
if(!Array.isArray(vistas)){try{localStorage.setItem(K,JSON.stringify(todas))}catch(e){}return}
/* 10 dic 2026 (Jonathan, para la presentación): solo es novedad lo RECIENTE. Alex, Berto y los demás aún van a meter muchas
   rutas antiguas, y esas no deben salir como nuevas. Cuenta la fecha de la ruta (la de Wikiloc o la de la entrada del blog):
   tiene que ser de este mes o de los dos anteriores (Berto: las entradas se escriben un mes o dos después). Sin fecha (o solo con el año), no es novedad. */
const _h=new Date(),_mm=_h.getFullYear()*12+_h.getMonth(),MINM=_mm-2;   // (Berto) margen de 3 meses: este y los 2 anteriores, que las entradas se escriben tarde
const reciente=(y,m)=>!!(y&&m)&&(y*12+m-1)>=MINM;
const recienteD=d=>{const x=/^(\d{4})-(\d{2})/.exec(d||"");return!!x&&reciente(+x[1],+x[2])};
const vs=new Set(vistas),NUEVAS=R.filter(r=>r.u&&!vs.has(r.u)&&recienteD(r.d)).sort((a,b)=>(b.d||"").localeCompare(a.d||""));
// 10 nov 2026: también las rutas nuevas de los colaboradores (sus datos llegan un poco después de arrancar)
const KC="ldc-vistas-co";let CN=[],todasCo=null;
// 26 nov 2026: se espera a que TODOS los colaboradores hayan cargado (antes bastaba con el primero: se guardaba
// una lista a medias como «vista» y los demás volvían a salir como nuevos al abrir la app otra vez)
function colabListo(fin){let n=0,ant=-1,quieto=0;const t=setInterval(()=>{n++;const L=window.COLX&&COLX.rut?COLX.rut().length:0;
  if(L&&L===ant)quieto++;else quieto=0;ant=L;if((L&&quieto>=6)||n>60){clearInterval(t);fin(!!L)}},250)}
// lo visto se JUNTA con lo que ya había (si una ruta desaparece un día y vuelve, no sale otra vez como nueva)
const junta=(k,nuevas)=>{let v=[];try{v=JSON.parse(localStorage.getItem(k)||"[]")||[]}catch(e){}const S=new Set(v);nuevas.forEach(x=>{S.delete(x);S.add(x)});
  try{localStorage.setItem(k,JSON.stringify([...S].slice(-20000)))}catch(e){}};
colabListo(ok=>{
  if(ok){const RU=COLX.rut();todasCo=RU.map(x=>COLX.rKey(x));let vc=null;try{vc=JSON.parse(localStorage.getItem(KC)||"null")}catch(e){}
    if(!Array.isArray(vc)){try{localStorage.setItem(KC,JSON.stringify(todasCo))}catch(e){}}   // primera vez: lo que hay ya no es novedad
    else{const s=new Set(vc);const hoy=new Date(),mm=hoy.getFullYear()*12+hoy.getMonth();CN=RU.filter(x=>!s.has(COLX.rKey(x))&&reciente(x.y,x.m)).sort((a,b)=>((b.y||0)*100+(b.m||0))-((a.y||0)*100+(a.m||0)))}}
  pinta()});
function pinta(){const tot=NUEVAS.length+CN.length;if(!tot)return;
document.head.insertAdjacentHTML("beforeend",`<style>
  nav.tabs .nbadge{position:absolute;top:4px;left:calc(50% + 6px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#c3262e;color:#fff;font:800 11.5px/18px system-ui;letter-spacing:0;box-shadow:0 0 0 2px var(--paper)}
  nav.tabs button{position:relative}
  .novbox{border:2px solid #c3262e;border-radius:14px;padding:10px 12px 4px;margin:0 0 14px;background:var(--card)}
  .novbox h2{margin:0 0 4px;font-size:17px;display:flex;align-items:center;gap:8px}.novbox h2 button{margin-left:auto;border:0;background:none;color:var(--muted);font-size:14px;cursor:pointer;text-decoration:underline}
  .row .t .tagnew,.tagnew{display:inline-block;font-style:normal;background:#c3262e;color:#fff;border-radius:6px;padding:0 6px;font-size:11px;font-weight:800;margin-right:6px;vertical-align:1px}
  </style>`);
  // globo con el número en la pestaña «Del grupo»
  const tab=document.querySelector('nav.tabs [data-v="grupo"]');let badge=null;
  if(tab){badge=document.createElement("span");badge.className="nbadge";badge.textContent=tot;tab.appendChild(badge)}
  // recuadro arriba de la lista de rutas: primero las del blog, luego las de los colaboradores (con su nombre)
  const inner=document.querySelector("#v-rutas .inner"),h1=inner&&inner.querySelector("h1");
  const box=document.createElement("div");box.className="novbox";
  const tit=!CN.length?(tot===1?"Ruta nueva en el blog":tot+" rutas nuevas en el blog"):(tot===1?"Ruta nueva":tot+" rutas nuevas");
  box.innerHTML=`<h2>🆕 ${tit}<button data-novx>Ya las he visto</button></h2>
    <div class="rows">${NUEVAS.slice(0,10).map(r=>rowHTML(r,"",false).replace('<b>','<b><i class="tagnew">NUEVA</i>')).join("")}${CN.slice(0,10).map(x=>COLX.rrow(x).replace('<b>','<b><i class="tagnew">NUEVA</i>')).join("")}</div>`;
  if(h1)h1.after(box);
  box.addEventListener("click",e=>{if(e.target.closest("[data-novx]")){box.remove();return}
    const row=e.target.closest("[data-r]");if(row){ovShow({t:"route",id:+row.dataset.r});return}
    const co=e.target.closest("[data-cor]");if(co){e.stopPropagation();const ci=+co.dataset.cor;if(typeof showView==="function")showView("mapa");if(!(COLX.abrirRuta&&COLX.abrirRuta(ci)))COLX.open(ci)}});
  // al ver la lista de rutas se dan por vistas (el recuadro sigue hasta cerrar la app o pulsar «Ya las he visto»)
  function vistasYa(){junta(K,todas);if(todasCo)junta(KC,todasCo);if(badge){badge.remove();badge=null}}
  const vr=document.getElementById("v-rutas");
  const mo=new MutationObserver(()=>{if(!vr.hidden){vistasYa();mo.disconnect()}});mo.observe(vr,{attributes:true,attributeFilter:["hidden"]});
  if(!vr.hidden)vistasYa();
  // aviso al abrir la app
  setTimeout(()=>{if(badge&&typeof toast==="function")toast(`🆕 ${tot===1?"Hay una ruta nueva":"Hay "+tot+" rutas nuevas"} · míralas en Explorar › Rutas`)},1500);
  window.NOVEDADES=NUEVAS.concat(CN)}

})();

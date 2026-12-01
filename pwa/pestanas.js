/* ---------- pestañas de abajo: Mapa · Del grupo (Rutas, Cumbres, Lugares) · Mis cosas (Mis puntos, Mis tracks, Mapas) ----------
   Más adelante se añadirá «Seguidores» (rutas y puntos que publiquen otras personas). */
(function(){
const main=document.querySelector("main"),nav=document.querySelector("nav.tabs");if(!main||!nav)return;
document.head.insertAdjacentHTML("beforeend",`<style>
nav.tabs{grid-template-columns:none!important;grid-auto-flow:column;grid-auto-columns:1fr;zoom:1!important}
nav.tabs button[hidden]{display:none!important}
/* tamaño mínimo como Wikiloc (texto 12-13 px, iconos 24 px); en minúsculas para que quepan 5 aunque el móvil tenga la letra grande */
nav.tabs button{font-size:13px!important;letter-spacing:0!important;text-transform:none!important;padding:9px 0 11px!important;min-width:0;white-space:nowrap}
nav.tabs button svg{width:26px!important;height:26px!important}
@media(max-width:340px){nav.tabs button{font-size:12px!important}}
@media(max-width:310px){nav.tabs button{white-space:normal;hyphens:auto;-webkit-hyphens:auto;overflow-wrap:anywhere;line-height:1.1;text-align:center}}
.subtabs{position:sticky;top:0;z-index:5;background:var(--paper);display:grid;gap:6px;padding:8px 0 10px;margin:0 0 4px}
.subtabs button{border:1px solid var(--edge);background:var(--card);color:var(--ink);border-radius:12px;padding:7px 2px 6px;font-weight:700;font-size:13px;line-height:1.15;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;white-space:nowrap}
.subtabs button .i{font-size:19px;line-height:1}
.subtabs button small{font-weight:700;font-size:11.5px;color:var(--muted)}
.subtabs button[aria-selected=true]{background:var(--ink);color:var(--card);border-color:var(--ink)}
.subtabs button[aria-selected=true] small{color:inherit;opacity:.8}
@media(min-width:700px){.subtabs button{flex-direction:row;justify-content:center;gap:6px;font-size:14.5px;padding:9px 6px}}
#v-mios .mpbox>h2:first-child{display:none}
#v-mios [data-msec][hidden]{display:none!important}
</style>`);
const ICO={mapa:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
  grupo:'<path d="M2 20l7-12 4 6 3-4 6 10z"/><circle cx="17.5" cy="5.5" r="2"/>',
  mios:'<path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
  salidas:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6"/>',
  retos:'<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5v1a3 3 0 003 3M16 6h3v1a3 3 0 01-3 3M12 13v4M9 20h6M10 17h4"/>',
  seg:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2c3.2-.4 5.5 1.8 5.5 5.3"/>'};
const tab=(v,t)=>`<button role="tab" data-v="${v}" aria-selected="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${ICO[v]}</svg>${t}</button>`;
nav.innerHTML=tab("mapa","Mapa")+tab("grupo","Explorar")+tab("salidas","Salidas").replace("<button","<button hidden")+tab("mios","Mis cosas")+tab("retos","Retos");   /* 15 nov 2026: Seguidores fuera; en su sitio, Retos */   /* Salidas abajo (3 nov): antes era la 4.ª pestaña de Explorar */

/* «Mis cosas»: una vista nueva con mis puntos, mis tracks y los mapas descargados */
const sec=document.createElement("section");sec.className="view pad";sec.id="v-mios";sec.hidden=true;
// nov 2026: sin título grande; una línea con el estado de la cuenta; dos pestañas: ✓★ Marcadas y 📁 Guardado (puntos y tracks juntos)
sec.innerHTML=`<div class="inner"><div class="mcta" id="mcta"></div>
<div class="subtabs" id="st-mios" role="tablist" style="grid-template-columns:repeat(3,1fr)"></div></div>`;
main.appendChild(sec);const inner=sec.firstElementChild;
const MS={ml:document.getElementById("mlbox"),gd:document.getElementById("gdbox"),res:document.getElementById("resbox"),mp:document.getElementById("mpbox"),mt:document.getElementById("mtbox"),off:document.getElementById("offbox")};
for(const k in MS)if(MS[k]){MS[k].dataset.msec=k;inner.appendChild(MS[k])}
// 1 dic 2026: tres pestañas claras: 📁 Guardado (tracks, puntos, mapas) · ★ Mis listas (lo marcado ✓/★) · 📊 Mis números (el año y el resumen)
const MN={gd:["📁","Guardado"],ml:["★","Mis listas"],res:["📊","Mis números"]};
if(document.documentElement.classList.contains("apk")){delete MN.off;if(MS.off)MS.off.hidden=true;delete MS.off}   // en el APK, los mapas sin cobertura van en la pantalla de grabar
const cuenta=k=>k==="ml"?(window.LISTAS?LISTAS.pend()+" ★":""):k==="res"?(typeof PEAKS!=="undefined"?(l=>window.UNICAS?UNICAS(l,p=>p).length:l.length)(PEAKS.filter(p=>MARKS["c:"+norm(p.c)+(p.co?"@"+p.co.id:"")]==="hecha"))+" ⛰️":""):k==="gd"?(window.GUARDADO?GUARDADO.n():""):k==="mp"?MISPUNTOS.get().length:k==="mt"?MISPUNTOS.tracks().length:(window.OFFLINE?OFFLINE.list().length:0);
let curM=store.get("ldc-mios","ml");if(curM==="mp"||curM==="mt")curM="gd";if(!MN[curM])curM="ml";
const barM=document.getElementById("st-mios");
function pintaM(){barM.innerHTML=Object.keys(MN).map(k=>`<button role="tab" data-ms="${k}" aria-selected="${k===curM}"><span class="i">${MN[k][0]}</span><span>${MN[k][1]}</span><small>${cuenta(k)}</small></button>`).join("");
  for(const k in MS)if(MS[k])MS[k].hidden=k!==curM;if(curM==="ml"&&window.LISTAS)LISTAS.render();if(curM==="res"&&window.RESUMEN)RESUMEN.render()}
window.LISTAS_CNT=()=>barM.querySelectorAll("[data-ms]").forEach(b=>{const s=b.querySelector("small");if(s)s.textContent=cuenta(b.dataset.ms)});
barM.addEventListener("click",e=>{const b=e.target.closest("[data-ms]");if(!b)return;curM=b.dataset.ms;store.set("ldc-mios",curM);pintaM();if(sec.scrollTop>barM.offsetTop)sec.scrollTop=barM.offsetTop});
const mo=new MutationObserver(()=>barM.querySelectorAll("[data-ms]").forEach(b=>{const s=b.querySelector("small");if(s)s.textContent=cuenta(b.dataset.ms)}));
for(const k in MS)if(MS[k])mo.observe(MS[k],{childList:true});
pintaM();
// la línea de la cuenta: si has entrado, dónde se guarda; si no, el botón para entrar
{const el=document.getElementById("mcta");const pinta=()=>{if(!el)return;const u=window.LDCFB&&LDCFB.user&&LDCFB.user();
   el.innerHTML=u?`<p class="mcok">✅ Guardado en tu cuenta${u.displayName?` (${esc(u.displayName.split(" ")[0])})`:""}: lo tienes en el móvil y en el ordenador.</p>`:`<p class="mcok" style="margin:0 0 6px">📱 Tus cosas se guardan en este móvil.</p><button class="mcin" data-mcent>Entra con Google para no perderlas si cambias de móvil</button>`};
 document.head.insertAdjacentHTML("beforeend",`<style>.mcta{margin:4px 0 12px}.mcta .mcok{margin:0;color:var(--muted);font-size:14.5px}.mcta .mcin{width:100%;min-height:48px;border-radius:12px;border:1px solid var(--edge);background:var(--card);color:var(--ink);font:inherit;font-weight:800;cursor:pointer}
 #mlbox{display:flex;flex-direction:column}#mlbox details.mlres{order:9;margin-top:14px}#mlbox .mlacts{display:grid!important;grid-template-columns:1fr 1fr;gap:8px}#mlbox .mlacts .btn{margin:0;font-size:14.5px;padding:10px 6px}</style>`);
 el&&el.addEventListener("click",e=>{if(e.target.closest("[data-mcent]")&&window.cuentaPanel)cuentaPanel()});
 addEventListener("ldc-user",pinta);setTimeout(pinta,800);pinta()}

/* «Del grupo»: Rutas, Cumbres y Lugares del blog con su barra arriba */
const GN={rutas:["📘","Rutas"],cumbres:["⛰️","Cumbres"],lugares:["🏞️","Lugares"]};
let curG=store.get("ldc-grupo","rutas");if(!GN[curG])curG="rutas";
for(const g in GN){const v=document.querySelector("#v-"+g+" .inner");if(!v)continue;const b=document.createElement("div");b.className="subtabs";b.dataset.grp=g;b.style.gridTemplateColumns="repeat(3,1fr)";
  b.innerHTML=Object.keys(GN).map(k=>`<button role="tab" data-gs="${k}" aria-selected="${k===g}"><span class="i">${GN[k][0]}</span><span>${GN[k][1]}</span></button>`).join("");
  v.insertBefore(b,v.firstChild)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-gs]");if(b)showView(b.dataset.gs)});

/* showView entiende las vistas nuevas; la pestaña «Del grupo» vuelve a la última que viste */
const VIEWS=["mapa","rutas","cumbres","lugares","salidas","mios","seg","retos"];
window.showView=showView=function(v){
  if(v==="grupo")v=curG;
  if(!VIEWS.includes(v))v="mapa";
  if(v!=="mapa"&&window.showTrack){showTrack(null);const tp=document.getElementById("trkpill");if(tp)tp.hidden=true}
  if(v==="mapa")setTimeout(()=>map.invalidateSize(),0);
  if(GN[v]){curG=v;store.set("ldc-grupo",v)}
  const top=GN[v]?"grupo":v;
  nav.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-selected",x.dataset.v===top));
  VIEWS.forEach(n=>{const el=document.getElementById("v-"+n);if(el)el.hidden=n!==v});
  if(v==="mios"&&curM==="res"&&window.RESUMEN)RESUMEN.render();if(v==="mios"&&window.LISTAS){LISTAS.render();if(window.LISTAS_CNT)LISTAS_CNT()}
  store.set("ldc-tab",v)};
window.LUGTAB=k=>{showView("mios");if(k==="mp"||k==="mt")k="gd";if(MN[k]){curM=k;store.set("ldc-mios",k);pintaM()}};
const vis=VIEWS.find(n=>{const el=document.getElementById("v-"+n);return el&&!el.hidden})||"mapa";
showView(vis);
})();

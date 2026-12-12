/* ---------- ✓ Marcar como hechas las cumbres de mi blog (12 dic 2026, idea de los colaboradores) ----------
   Para los autores de los blogs (administradores → Los de las Claras; editores → su blog, Firestore › editores/<correo>):
   en el panel de la cuenta, un botón marca de golpe como «hecha» cada cumbre de su mapa (si estaba sin marcar o en «quiero»).
   Se puede deshacer: se guarda en el móvil qué marcas cambió (ldc-masivo). No toca «Mis números» (solo cuenta lo grabado). */
(function(){
const UK="ldc-masivo";
const S=()=>window.SELECCIONES;
// Los de las Claras: el mapa del grupo tiene más de 2.000 cumbres (también las de techos y catálogos), así que solo las que están en alguna ruta del blog
function cumbres(co){if(co==="g"){const o=new Set();for(const r of R)for(const i of(r.p||[]))if(P[i]&&P[i].t==="cumbre")o.add("c:"+norm(P[i].c));return[...o]}
  if(!window.COLX||!COLX.todo)return[];const out=new Set();for(const x of COLX.todo())if(x.co&&x.co.id===co&&x.k==="cumbre"&&x.c)out.add(COLX.coKey(x.co,x.c));return[...out]}
const nomBlog=co=>co==="g"?"Los de las Claras":((window.COLX&&COLX.todo&&(COLX.todo().find(x=>x.co&&x.co.id===co)||{}).co)||{n:"tu blog"}).n;
function refresca(){try{saveMarks()}catch(e){}try{renderCols()}catch(e){}try{if(typeof refreshMarks==="function")refreshMarks()}catch(e){}}
async function marca(){const co=S().coMio(),ks=cumbres(co),nuevas=ks.filter(k=>MARKS[k]!=="hecha");
  if(!ks.length){toast("No encuentro cumbres de tu blog");return}
  if(!nuevas.length){toast(`Ya tienes las ${ks.length} cumbres de ${nomBlog(co)} como hechas ✓`);return}
  if(!confirm(`Se van a marcar como hechas ${nuevas.length} cumbres de ${nomBlog(co)} (de ${ks.length}; las demás ya lo estaban).\n\nSe puede deshacer desde aquí mismo. ¿Seguir?`))return;
  const antes={};for(const k of nuevas){antes[k]=MARKS[k]||null;MARKS[k]="hecha"}
  try{store.set(UK,{t:Date.now(),co,antes})}catch(e){}
  refresca();pinta();toast(`✓ ${nuevas.length} cumbres marcadas como hechas`)}
function deshaz(){const u=store.get(UK,null);if(!u||!u.antes)return;const n=Object.keys(u.antes).length;
  if(!confirm(`¿Deshacer el marcado de ${n} cumbres? Vuelven a como estaban antes.`))return;
  for(const k in u.antes){if(MARKS[k]!=="hecha")continue;if(u.antes[k])MARKS[k]=u.antes[k];else delete MARKS[k]}
  try{localStorage.removeItem(UK)}catch(e){}refresca();pinta();toast("Deshecho")}
document.head.insertAdjacentHTML("beforeend",`<style>.misblog{margin:14px 0 2px;padding:12px;border:1.5px solid var(--edge,#d6dbe4);border-radius:14px}.misblog b{display:block;font-size:15.5px;margin-bottom:6px}
.misblog button{display:block;width:100%;min-height:46px;margin-top:6px;border-radius:12px;border:0;font:inherit;font-weight:800;font-size:15.5px;cursor:pointer;background:#1e8e3e;color:#fff}.misblog button.des{background:#f1f3f7;color:#3a4357}</style>`);
let OK=false;
function pinta(){const d=document.querySelector(".accdlg");if(!d)return;let b=d.querySelector(".misblog");if(!OK||!S()){if(b)b.remove();return}
  const co=S().coMio(),ks=cumbres(co),hechas=ks.filter(k=>MARKS[k]==="hecha").length,u=store.get(UK,null);
  const h=`<b>⛰️ Autores del blog</b><span style="font-size:14px;color:var(--muted)">${esc(nomBlog(co))}: ${hechas} de ${ks.length} cumbres marcadas como hechas.</span>
    ${hechas<ks.length?`<button type="button" data-mbmarca>✓ Marcar como hechas todas las cumbres de mi blog</button>`:""}${u&&u.antes?`<button type="button" class="des" data-mbdesh>↩ Deshacer el último marcado</button>`:""}`;
  if(!b){const p=d.querySelector(".pasala");(p||d.lastElementChild||d).insertAdjacentHTML(p?"beforebegin":"beforeend",`<div class="misblog">${h}</div>`)}else if(b.innerHTML!==h)b.innerHTML=h}
async function mira(){try{OK=!!(S()&&await S().puedo())}catch(e){OK=false}pinta()}
{const d=document.querySelector(".accdlg");if(d)new MutationObserver(()=>{if(!d.querySelector(".misblog")&&OK)pinta()}).observe(d,{childList:true})}
document.addEventListener("click",e=>{if(e.target.closest("[data-mbmarca]")){e.preventDefault();e.stopPropagation();marca()}
  else if(e.target.closest("[data-mbdesh]")){e.preventDefault();e.stopPropagation();deshaz()}
  else if(e.target.closest("#userbtn"))setTimeout(mira,50)},true);
setTimeout(mira,6000);
})();

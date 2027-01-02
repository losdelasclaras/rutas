/* ---------- ficha única de cumbre y de lugar (nov 2026) ----------
   · El título es lo que has tocado («Peña Ubiña · 2411 m»), no una ruta.
   · Una sola fila de marcas (✓ ★). Si la cumbre la tienen también colaboradores, la marca vale para todos.
   · «Rutas que suben aquí» (o «… que pasan por aquí»), agrupadas por quién las hizo:
     primero el que más rutas tenga; si empatan, Los de las Claras si su ruta es reciente (últimos 2 años); si no, el de la ruta más reciente.
   · 9 nov 2026: sin botones (ni Compartir, ni Google Maps, ni «Más opciones»): las opciones van en la ficha de cada ruta.
   Para quitarlo: borrar 'fichas2' de la lista del build (vuelven las fichas de antes). */
(function(){
if(typeof pickRoute!=="function")return;
document.head.insertAdjacentHTML("beforeend",`<style>
/* 10 nov 2026: las rutas de la ficha de una cumbre o un lugar se ven como botones (antes no parecía que se pudieran tocar) */
.fpt-rutas .rows>.row{position:relative;border:1.5px solid var(--edge,#ccc)!important;border-radius:12px;background:var(--card);margin:0 0 8px;padding:10px 10px 40px 10px!important;box-shadow:0 1px 3px rgba(0,0,0,.08);transition:background .15s,transform .1s}
.fpt-rutas .rows>.row::before{content:"";position:absolute;left:0;right:0;bottom:0;height:34px;border-top:1px solid var(--edge,#ddd);border-radius:0 0 11px 11px;background:rgba(195,38,46,.05)}
.fpt-rutas .rows>.row::after{content:"Ver ruta ›";position:absolute;right:12px;bottom:10px;color:#c3262e;font-weight:800;font-size:15px;white-space:nowrap}
.fpt-rutas .rows>.row:active{background:rgba(195,38,46,.12);transform:scale(.99)}
.fpt-rutas .rows>.row .fpth{position:absolute;left:10px;bottom:11px;font-size:12.5px;font-weight:700;color:#c3262e;font-style:normal}
.fpt-rutas .fpttoca{margin:-2px 0 10px;font-size:14px;color:var(--muted)}
@media (prefers-color-scheme:dark){.fpt-rutas .rows>.row::after,.fpt-rutas .rows>.row .fpth{color:#ff7a7f}}
.fpt-src{margin:14px 0 4px;font-size:14px;font-weight:800;display:flex;align-items:center;gap:8px}
.fpt-src i{display:inline-block;width:12px;height:12px;border-radius:50%;flex:none}
.fpt-alias{margin:-2px 0 8px;color:var(--muted);font-size:14px}
.fpt-none{color:var(--muted)}
.fpt-blog{display:flex;align-items:center;text-decoration:none;color:var(--ink)}
.fpt-ruta{margin:12px 0 2px;padding:10px 12px;border:1px solid var(--edge);border-radius:12px;background:var(--card)}
.fpt-ruta small{display:block;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);font-weight:700}
.fpt-ruta b{display:block;font-size:16px;line-height:1.25;margin:2px 0}.fpt-ruta span{font-size:13.5px;color:var(--muted)}
</style>`);
const GRP={n:"Los de las Claras",c:"#c3262e"};
const RECIENTE=new Date().getFullYear()-1;
const meteo=(la,lo,a)=>`https://www.meteoblue.com/es/tiempo/semana/${la.toFixed(3)}N${lo.toFixed(3)}E${a?Math.round(a):""}_Europe%2FMadrid`;
const nk=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().trim();
const mkCo=(k,cum)=>{const s=MARKS[k]||"",L=cum?["Subida","Quiero subir"]:["He estado","Quiero ir"];
  return `<span class="mk" data-key="${esc(k)}"><button data-mk="hecha" aria-pressed="${s==="hecha"}" title="${L[0]}">✓ ${L[0]}</button><button data-mk="quiero" aria-pressed="${s==="quiero"}" title="${L[1]}">★ ${L[1]}</button></span>`};

// 9 nov 2026: una entrada de blog sin track (p. ej. Camudando'l camín) es una ruta más: fila con su nombre y su ficha sencilla
const boB=b=>window.COLX&&COLX.bo?COLX.bo(b.co,b.u):null;
const anoB=b=>{const f=window.COLX&&COLX.feBo&&COLX.feBo(b.co,b.u);if(f)return[f[1],f[2]];const m=/\/(20\d\d)\/(\d\d)\//.exec(b.u);if(m)return[m[1],m[2]];const y=b.co&&b.co.fy&&b.co.fy[b.u];return[y||"",""]};
const difB=b=>{const o=boB(b);if(o&&o.di)return o.di;const F=b.p&&window.COLX&&COLX.ficha?COLX.ficha(b.p[3])[0]:{};return F.dif||""};
const tituloBlog=b=>(boB(b)||{}).n||((b.co&&b.co.bt)||{})[b.u]||decodeURIComponent((/\/([^\/]+?)(?:\.html?)?\/?$/.exec(b.u)||[,""])[1]).replace(/[-_]+/g," ").replace(/^./,m=>m.toUpperCase())||b.n;
// 27 nov 2026: la dificultad de las entradas sin track (Caleyando con Cienfuegos…) con su punto de color, como en Explorar
const difCo=t=>{const k=window.COLX&&COLX.nivel?COLX.nivel(t):"",D={b:"🟢",m:"🟡",a:"🔴",x:"⚫"};return(k?`<i class="dft" style="font-style:normal;font-weight:700;white-space:nowrap">${D[k]} ${esc(t)}</i>`:esc(t))};
const difCoTxt=t=>{const k=window.COLX&&COLX.nivel?COLX.nivel(t):"";return k?({b:"🟢",m:"🟡",a:"🔴",x:"⚫"})[k]+" "+t:t};
function rowBlog(b,i,y){const fo=b.p&&b.p[5];
  return `<button class="row src-co" style="--cc:${b.c}" data-fbl="${i}">${fo?`<img class="thumb" src="${esc(fo)}" alt="" loading="lazy">`:""}<div class="t"><b>${esc(tituloBlog(b))}</b><span><em class="cosrc" style="color:${b.c}">${esc(b.n)}</em>${y?" · "+y:""}${difB(b)?" · "+difCo(difB(b)):""} · Sin track</span></div></button>`}
function fichaBlog(i){const F=sheet._fbl;if(!F)return;const b=F.bl[i],o=F.o;if(!b)return;const[y,ymes]=anoB(b),fo=b.p&&b.p[5];
  // las cumbres de esta entrada: los puntos (de cualquier blog) que enlazan a ella
  const cums=[];if(window.COLX)for(const x of COLX.todo())if(x.pp&&x.pp[4]===b.u&&!cums.some(z=>z.pp===x.pp))cums.push(x);
  sheet.classList.remove("full");sheet._cor=null;sheet._fblBack=o;
  // 9 nov 2026: ficha de ruta unificada (ficharuta.js)
  // 23 nov 2026: también «Guardar ruta» y «Corregir esta ruta» (como las del grupo); sheet._blg lo leen ficharuta.js y corregir.js
  const bo=boB(b);sheet._blg={co:b.co,u:b.u,t:tituloBlog(b),fe:y?y+(ymes?"-"+ymes:""):"",dif:difB(b),ko:(bo&&bo.o)||b.u};
  if(window.FRUTA){const ym=ymes?[0,y,ymes]:null;
    // 22 nov 2026: distancia, desnivel y dificultad si vienen en la descripción del punto (Caleyando con Cienfuegos: los lee el robot de su entrada)
    const DF=b.p&&window.COLX&&COLX.ficha?COLX.ficha(b.p[3])[0]:{},dkm=(/(\d+(?:[.,]\d+)?)\s*km/i.exec(DF.km||"")||[])[1],dde=(/(\d[\d.]*)\s*m/i.exec(DF.de||"")||[])[1];
    sheet.innerHTML=FRUTA.pinta({grab:"",foto:fo,quien:b.n||"",y:y?+y:null,m:ym?+ym[2]:null,titulo:tituloBlog(b),blog:b.u,
      km:dkm?dkm.replace(".",",")+" km":"",de:dde?"+"+dde+" m":"",dif:difCoTxt(difB(b)),
      gRuta:b.co?"data-frgrb":"",gRutaOn:!!(b.co&&FRUTA.blGuardada&&FRUTA.blGuardada(b.co.id,b.u)),
      share:`data-frshu="${esc(b.u)}" data-frsht="${esc(tituloBlog(b))}"`,
      cumbres:cums.map(x=>({n:x.c,a:x.a||null,k:x.co&&COLX.coKey?COLX.coKey(x.co,x.c):null})),close:" data-trcox"});
    sheet.hidden=false;sheet.scrollTop=0;if(window.showTrack)showTrack(null);return}
  sheet.innerHTML=`<div class="grab"></div>${fo?`<div class="photo"><img src="${esc(fo)}" alt="" onerror="this.parentNode.remove()"></div>`:""}
  ${tipoHTML("ruta",b.n||"")}<div class="sheet-head"><h2>${esc(tituloBlog(b))}</h2><button class="x" aria-label="Cerrar" data-close data-trcox>×</button></div>
  ${y?`<div class="meta"><span class="tag">${y}</span></div>`:""}
  <div class="acts2 fbl"><div class="aprim"><a class="btn primary" href="${esc(b.u)}" target="_blank" rel="noopener">📖 Leer en ${esc(b.n)}</a></div></div>
  <p class="note">Esta ruta no tiene track en la app: está contada en el blog.</p>
  <div class="sec"><h3>${cums.length>1?"Cumbres de esta ruta":"Cumbre de esta ruta"}</h3><div class="rows">${(cums.length?cums:[null]).map((x,k)=>`<button class="row" data-fblc="${x?x.ci:""}"><div class="t"><b>${esc(x?x.c:o.n)}</b><span>${o.cum?"Cumbre":"Lugar"}</span></div></button>`).join("")}</div></div>`;
  sheet.hidden=false;sheet.scrollTop=0;if(window.showTrack)showTrack(null)}
// 23 nov 2026: abrir directamente la ficha de una entrada de blog sin track (rutas guardadas en Mis cosas)
window.ABREBLOG=(coid,u)=>{if(!window.COLX)return false;const L=COLX.todo(),ri=L.findIndex(x=>x.rr!=null&&x.co&&x.co.id===coid&&x.co.r[x.rr][7]===u);if(ri>=0&&COLX.abrirRuta(ri))return true;const ci=L.findIndex(x=>x.pp&&x.co&&x.co.id===coid&&x.pp[4]===u);if(ci<0)return false;
  COLX.open(ci);const va=k=>{const F=sheet._fbl,i=F?F.bl.findIndex(b=>b.u===u):-1;if(i>=0)fichaBlog(i);else if(k<10)setTimeout(()=>va(k+1),80)};va(0);return true};
sheet.addEventListener("click",e=>{if(e.target.closest(".fpt-rutas .rows>.row"))try{localStorage.setItem("ldc-fpttoca","1")}catch(er){}},true);
sheet.addEventListener("click",e=>{const f=e.target.closest(".fpt-rutas [data-fbl]");if(f){e.stopPropagation();fichaBlog(+f.dataset.fbl);return}
  const c=e.target.closest("[data-fblc]");if(c){e.stopPropagation();const ci=c.dataset.fblc;if(ci!==""&&window.COLX)COLX.open(+ci);else if(sheet._fblBack)pinta(sheet._fblBack)}});
function pinta(o){
  try{if(window.RESALTA&&o&&o.lat!=null)RESALTA.pon(o.lat,o.lon,o.n,o.cum)}catch(e){}
  // 9 nov 2026: la ficha de cumbre o lugar es solo para elegir ruta: foto, nombre, altitud, ✓ ★ y las rutas de todos los blogs
  // (cada una abre su ficha, que es donde están Seguir, Compartir, Cómo llegar…). Sin «Más opciones», sin Google Maps ni el tiempo.
  // Si un blog tiene la cumbre pero sin ruta con track, sale el enlace a su entrada.
  // las entradas de blog sin track también son rutas: con su nombre, en el grupo de su blog
  o=Object.assign({},o,{src:o.src.map(x=>Object.assign({},x,{rows:x.rows.slice()}))});   // copia: se puede volver a pintar (← desde la ficha de una entrada)
  const bl=(o.blogs||[]).filter(b=>!/instagram\.com/i.test(b.u));
  for(const[i,b]of bl.entries()){let x=o.src.find(y=>y.n===b.n);if(!x)o.src.push(x={n:b.n,c:b.c,cnt:0,y:0,rows:[],its:[]});
    const y=(/\/(20\d\d)\//.exec(b.u)||[])[1];x.rows.push(rowBlog(b,i,y));x.cnt++;x.y=Math.max(x.y||0,+y||0)}
  const ord=o.src.filter(x=>x.cnt).sort((A,B)=>B.cnt-A.cnt||((B.grp&&B.y>=RECIENTE)?1:0)-((A.grp&&A.y>=RECIENTE)?1:0)||(B.y||0)-(A.y||0));
  const tot=ord.reduce((t,x)=>t+x.cnt,0);
  const tit=o.cum?"Rutas que suben aquí":"Rutas que pasan por aquí";
  sheet._fbl={o,bl};
  sheet.classList.remove("full");sheet._cor=null;
  sheet.innerHTML=`<div class="grab"></div>${o.foto?`<div class="photo"><img src="${esc(o.foto)}" alt="" onerror="this.parentNode.remove()"></div>`:""}
  ${tipoHTML(o.cum||o.a?"cumbre":"lugar","")}<div class="sheet-head"><h2>${esc(o.n)}</h2><button class="x" aria-label="Cerrar" data-close data-trcox>×</button></div>
  ${o.a||esDe(o)?`<div class="meta">${o.a?`<span class="tag alt">${fmtA(o.a)}</span>`:""}${esDe(o)?`<span class="tag dsttag">⭐ Cumbre destacada</span>`:""}</div>`:""}${retosF(o)}
  ${o.alias.length?`<p class="fpt-alias">También llamada ${o.alias.map(esc).join(", ")}</p>`:""}
  <div class="mkblock fpt" data-ll="${o.lat},${o.lon}"><span>${o.cum?"¿La has subido?":"¿Has estado?"}</span>${o.mk}</div>
  <div class="sec fpt-rutas"><h3>${tit}${tot>1?` (${tot})`:""}</h3>
   ${ord.map(x=>`<div class="fpt-src"><i style="background:${x.c}"></i>${esc(x.n)}${x.cnt>1?` · ${x.cnt}`:""}</div><div class="rows">${x.rows.join("")}</div>`).join("")}
   ${!ord.length?`<p class="note fpt-none">Este punto todavía no tiene enlazada ninguna ruta.</p>`:""}
  </div>`;
  sheet._pt={n:o.n,lat:o.lat,lon:o.lon,alt:o.a||null,cum:o.cum,co:""};
  sheet._fptKeys=o.keys;
  // qué hay detrás de cada ruta (en letra pequeña) y, hasta que se toque una, cómo usar la lista
  sheet.querySelectorAll(".fpt-rutas .rows>.row").forEach(b=>{const t=b.querySelector(".t")||b;if(t.querySelector(".fpth"))return;
    let trk=!!b.dataset.cor;if(b.dataset.r!=null){const r=R[+b.dataset.r];trk=!!(r&&r.gx)}
    t.insertAdjacentHTML("beforeend",`<em class="fpth">${trk?"Track · Perfil · Seguir":"Entrada del blog"}</em>`)});
  {let vis=false;try{vis=localStorage.getItem("ldc-fpttoca")==="1"}catch(e){}
    const h=sheet.querySelector(".fpt-rutas>h3");if(h&&!vis&&sheet.querySelector(".fpt-rutas .rows>.row"))h.insertAdjacentHTML("afterend",`<p class="fpttoca">👆 Toca una ruta para ver su track, perfil y cómo seguirla.</p>`)}
  if(o.gi!=null)nodes.classed("sel",i=>i===o.gi);else nodes.classed("sel",false);
  if(window.showTrack)showTrack(o.solo||null);{const tp=document.getElementById("trkpill");if(tp)tp.hidden=true}
  if(typeof ensureZone==="function")ensureZone(zoneAt(o.lat,o.lon));
  sheet.hidden=false;sheet.scrollTop=0;
  if(o.cum&&!o.fk&&window.EDITOR)EDITOR.destBtn(o,sheet)}
// 24 nov 2026: 🏆 retos en los que está (tocar = abrir el reto) y botón para apuntarse si aún no
function retosF(o){try{if(!window.RETOSDE2)return"";const v=new Map();
  for(const x of o.own||[])for(const r of RETOSDE2({c:x.n,co:x.co==="g"?null:{id:x.co},lat:o.lat,lon:o.lon},o.cum?"cumbres":"lugares"))v.set(r.id,r);
  if(!v.size)return"";
  return`<div class="rtenf" style="margin:10px 0 4px">${[...v.values()].map(r=>`<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><button class="rttag" data-rtag="${esc(r.id)}" style="flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">🏆 ${esc(r.n)}</button>${r.ap?`<span style="flex:none;font-size:14px;color:var(--muted)">✅ Apuntado</span>`:`<button class="rtb sm" data-rtap="${esc(r.id)}" style="flex:none;padding:4px 10px">🙋 Apuntarme</button>`}</div>`).join("")}</div>`}catch(e){return""}}
// 24 nov 2026: ⭐ cumbre destacada si cualquiera de los blogs que la tienen la destacó
function esDe(o){return !!(o.cum&&typeof esDest==="function"&&(o.own||[]).some(x=>esDest(x.co,x.n)))}

// datos de una cumbre o lugar del grupo (y de los colaboradores que la tengan)
function deGrupo(gi){const p=P[gi];const cum=p.t==="cumbre";
  const rs=(p.rs||[]).filter(ri=>R[ri]&&R[ri].u).map(ri=>R[ri]).sort(byDate);
  const src=[{n:GRP.n,c:GRP.c,grp:true,cnt:rs.length,y:Math.max(0,...rs.map(r=>r.y||0)),rows:rs.map(r=>rowHTML(r)),its:rs.map(r=>({g:r}))}];
  const ms=cum&&window.COLX&&COLX.cumDe?COLX.cumDe(gi):[];
  return junta({n:p.c,a:p.a,lat:p.lat,lon:p.lon,fo:p.fo,cum,gi,mk:mkBtns(p)||"",main:mkKey(p),src,rs},ms)}
function junta(o,ms){const by={},alias=new Set(),keys=[];let foto=o.rs&&o.rs.find(r=>r.f!=null);foto=o.fo||(foto?`fotos/${foto.f}.jpg`:null);   // 11 nov 2026: primero la foto propia del punto en My Maps
  o.blogs=o.blogs||[];
  for(const{c,p}of ms){if(nk(p[0])!==nk(o.n))alias.add(p[0]);
    if(p[4]&&/^https?:/.test(p[4])&&!(p[9]||[]).length&&!o.blogs.some(b=>b.u===p[4])&&!((c.bo||{})[p[4]]||{}).oc)o.blogs.push({n:c.n,c:c.c,u:p[4],co:c,p});
    if(!foto&&p[5]&&/^https?:|\.(jpe?g|png|webp)/i.test(p[5]))foto=p[5];if(o.cum&&window.COLX&&COLX.coKey)keys.push(COLX.coKey(c,p[0]));
    const b=by[c.id]||(by[c.id]={n:c.n,c:c.c,cnt:0,y:0,rows:[],its:[],vis:new Set()});
    for(const i of (p[9]||[])){if(b.vis.has(i))continue;b.vis.add(i);const it=COLX.rutaItem(c,i);if(!it)continue;b.rows.push(COLX.rrow(it));b.its.push({c,i});b.cnt++;b.y=Math.max(b.y,it.y||0);
      if(!foto&&c.r&&c.r[i]&&c.r[i][9])foto=c.r[i][9]}}
  // 10 nov 2026: y las rutas de cualquier colaborador cuyo track pasa por la cumbre, aunque no tenga el punto en su mapa
  if(o.cum&&window.COLX&&COLX.pasan){   // 29 nov: window.COLX (si se toca una ruta antes de que carguen los colaboradores, fallaba)
const ks=o.fk?[o.fk]:[];if(o.gi!=null)ks.push("g"+o.gi);for(const{c,p}of ms){const j=c.p.indexOf(p);if(j>=0)ks.push(c.id+":"+j)}
    for(const k of ks)for(const{c,i}of COLX.pasan(k)){const b=by[c.id]||(by[c.id]={n:c.n,c:c.c,cnt:0,y:0,rows:[],its:[],vis:new Set()});if(b.vis.has(i))continue;b.vis.add(i);
      const it=COLX.rutaItem(c,i);if(!it)continue;b.rows.push(COLX.rrow(it));b.its.push({c,i});b.cnt++;b.y=Math.max(b.y,it.y||0);if(!foto&&c.r&&c.r[i]&&c.r[i][9])foto=c.r[i][9]}}
  // y las rutas del grupo (con track) que pasan por ella, aunque la cumbre no esté en su punto de My Maps
  if(o.cum&&typeof DATA!=="undefined"&&DATA.pz){const ks=o.fk?[o.fk]:[];if(o.gi!=null)ks.push("g"+o.gi);for(const{c,p}of ms){const j=c.p.indexOf(p);if(j>=0)ks.push(c.id+":"+j)}
    for(const k of ks)for(const ri of (DATA.pz[k]||[])){const r=R[ri];if(!r||!r.u)continue;
      let g=o.src.find(x=>x.grp);if(!g){g={n:GRP.n,c:GRP.c,grp:true,cnt:0,y:0,rows:[],its:[]};o.src.unshift(g)}
      if(g.its.some(x=>x.g===r))continue;g.rows.push(rowHTML(r));g.its.push({g:r});g.cnt++;g.y=Math.max(g.y||0,r.y||0);if(!foto&&r.f!=null)foto=`fotos/${r.f}.jpg`}}
  o.own=(o.gi!=null?[{co:"g",n:P[o.gi].c}]:[]).concat(o.fk?[{co:"fempa",n:o.n}]:[],ms.map(({c,p})=>({co:c.id,n:p[0]})));   // 24 nov 2026: de qué blogs es (⭐ destacar)
  o.src=o.src.concat(Object.values(by));o.alias=[...alias];o.keys=keys.filter(k=>k!==o.main);o.foto=foto;
  const g=o.rs||[];o.solo=g.length===1&&o.src.every(x=>x.grp||!x.cnt)?g[0]:null;
  return o}

window.pickRoute=pickRoute=function(pi){pinta(deGrupo(pi))};
// las rutas de los colaboradores de la ficha se abren al tocarlas (como las del grupo)
sheet.addEventListener("click",e=>{const cr=e.target.closest(".fpt-rutas [data-cor]");if(cr&&window.COLX){e.stopPropagation();if(!(COLX.abrirRuta&&COLX.abrirRuta(+cr.dataset.cor)))COLX.open(+cr.dataset.cor)}});
window.FICHAPT={
  // 2 ene 2027 (Jonathan): cumbre del Trofeo FEMPA sin punto en la app, pero con rutas cuyo track pasa por la cima (las calcula build_pwa.py)
  fempa(it){pinta(junta({n:it.n,a:it.a||null,lat:it.lat,lon:it.lon,cum:true,gi:null,fk:it.fk,mk:mkCo(it.keys[0],true),main:it.keys[0],src:[],rs:[]},[]));return true},
  co(c,p,kd){const cum=!kd||kd==="cumbre";   // 9 nov 2026: también los lugares de los colaboradores
    const x=cum&&COLX.cumCo?COLX.cumCo(p):{gi:null,ms:[{c,p}]};
    if(x.gi!=null){pinta(deGrupo(x.gi));return true}
    const k=cum?COLX.coKey(c,p[0]):(COLX.coKeyK?COLX.coKeyK(c,p[0],kd):COLX.coKey(c,p[0]));
    const o=junta({n:p[0],a:cum&&COLX.alt?COLX.alt(p):null,lat:p[1],lon:p[2],cum,gi:null,mk:mkCo(k,cum),main:k,src:[],rs:[]},x.ms.length?x.ms:[{c,p}]);
    pinta(o);return true}};
// una sola marca para todos: cuando se guarda una marca desde esta ficha (con o sin pasar por «entrar con tu cuenta»),
// se copia a la misma cumbre de los colaboradores
{const orig=saveMarks;let dentro=false;
 window.saveMarks=saveMarks=function(){if(!dentro&&!sheet.hidden&&sheet._fptKeys&&sheet._fptKeys.length){const mk=sheet.querySelector(".mkblock.fpt .mk[data-key]");
   if(mk){const v=MARKS[mk.dataset.key]||"";dentro=true;for(const k of sheet._fptKeys){if(v)MARKS[k]=v;else delete MARKS[k]}dentro=false;setTimeout(()=>{if(window.refreshMarks)refreshMarks()},0)}}
   return orig.apply(this,arguments)}}
})();

/* ---------- ✨ Selecciones de rutas (3 dic 2026, idea de Javi y Jonathan) ----------
   Listas de rutas elegidas por los creadores («Con niños», «Bosques de otoño», «Raquetas»…), de todos los blogs.
   · Se ven en Explorar › Rutas, en la fila «✨ Selecciones» (solo las que están en su temporada; sin fechas = siempre).
   · Con «ventana emergente», la primera vez que se abre la app dentro de su temporada sale una ventana con la foto,
     3 rutas de muestra y «Ver las N rutas». Sale una vez por temporada y aparato.
   · Las crean y editan los administradores y los editores de cada blog (Firestore › editores/<correo>) con «➕ Nueva».
   Se guardan en Firestore › correcciones/sel_<id> = {k:"<co>|sel:<id>" (las reglas piden que k empiece por el co de quien guarda), typ:"sel", co, n, s:<JSON>, fo:<foto en dataURL>, t, por}.
   (correcciones se puede leer sin cuenta; el robot no toca las claves «sel|…»).
   s = {tit, ico, txt, desde:"MM-DD", hasta:"MM-DD", aviso, pop:bool, rutas:["g|<entrada>" | "<co>|<clave>"]}. */
(function(){
const PRJ="losdelasclaras-rutas",KEY="AIzaSyBzYlxsZhJVPJpCk0_EgxaplD7zWMOOg1I";
const ADM=["losdelasclaras@gmail.com","jcrespopazos@gmail.com"];
const CK="ldc-sel",VK="ldc-selvis";
const ICOS=["✨","👨‍👩‍👧","🍂","❄️","💧","🌊","🏞️","🌸","⛰️","🐄","🏖️","🍄","🌅","☀️","🌲","🦌"];
let SEL=store.get(CK,[]);   // [{id,s,fo,t}]
const usr=()=>window.LDCFB&&LDCFB.user&&LDCFB.user();
const em=()=>{const u=usr();return u&&u.email?u.email.toLowerCase():""};
let EDCO=null,EDOK="";
async function puedo(){const e=em();if(!e)return false;if(ADM.includes(e))return true;if(EDOK===e)return!!EDCO;
  try{const a=await LDCFB.load(),d=await a.fs.getDoc(a.fs.doc(a.db,"editores",e));EDCO=d.exists()?(d.data().co||null):null}catch(_){EDCO=null}EDOK=e;return!!EDCO}
const coMio=()=>ADM.includes(em())?"g":(EDCO||"g");

/* ---------- datos ---------- */
const fsv=v=>v==null?null:"stringValue"in v?v.stringValue:"integerValue"in v?+v.integerValue:"doubleValue"in v?v.doubleValue:"booleanValue"in v?v.booleanValue:null;
async function carga(){if(!navigator.onLine)return;
  try{const r=await fetch(`https://firestore.googleapis.com/v1/projects/${PRJ}/databases/(default)/documents:runQuery?key=${KEY}`,{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({structuredQuery:{from:[{collectionId:"correcciones"}],where:{fieldFilter:{field:{fieldPath:"typ"},op:"EQUAL",value:{stringValue:"sel"}}}}})});
    if(!r.ok)return;const j=await r.json(),out=[];
    for(const x of j){const d=x.document;if(!d)continue;const f=d.fields||{};let s=null;try{s=JSON.parse(fsv(f.s)||"null")}catch(e){}
      if(s)out.push({id:d.name.split("/").pop().replace(/^sel_/,""),s,fo:fsv(f.fo)||"",t:fsv(f.t)||0})}
    out.sort((a,b)=>(a.s.ord||0)-(b.s.ord||0)||a.t-b.t);
    if(JSON.stringify(out)!==JSON.stringify(SEL)){SEL=out;try{store.set(CK,SEL)}catch(e){try{store.set(CK,SEL.map(x=>Object.assign({},x,{fo:""})))}catch(_){}}pintaFila()}
    emergente()}catch(e){}}
const md=d=>String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function activa(s,hoy){if(s.oculta)return false;if(!s.desde&&!s.hasta)return true;const h=md(hoy||new Date()),a=s.desde||"01-01",b=s.hasta||"12-31";return a<=b?(h>=a&&h<=b):(h>=a||h<=b)}
// 3 dic 2026: los borradores solo los ven los administradores y editores (en la fila); nunca en el «Top» ni en la ventana
const activas=bor=>SEL.filter(x=>activa(x.s)&&(!x.s.borr||(bor&&FILA_ADM)));
// claves de ruta (las mismas para guardar y para buscar)
const kG=r=>"g|"+r.u;
const kC=x=>x.co.id+"|"+norm(String(x.c||"")).replace(/[^a-z0-9]+/g,"-");
let IDX=null;
function indice(){if(IDX&&IDX.n===R.length+(window.COLX&&COLX.rut?COLX.rut().length:0))return IDX;
  const m=new Map();for(const r of R)if(r.u)m.set(kG(r),{r,g:1});
  if(window.COLX&&COLX.rut)for(const x of COLX.rut())if(!m.has(kC(x)))m.set(kC(x),{r:x,g:0});
  IDX={m,n:R.length+(window.COLX&&COLX.rut?COLX.rut().length:0)};return IDX}
const rutasDe=s=>(s.rutas||[]).map(k=>indice().m.get(k)).filter(Boolean);
const fotoR=o=>o.g?(o.r.f!=null?"fotos/"+o.r.f+".jpg":""):(o.r.pp?o.r.pp[5]:(o.r.rr!=null?o.r.co.r[o.r.rr][9]:""))||"";
const titR=o=>o.g?routeTitle(o.r):(o.r.c||"");
const blogR=o=>o.g?["Los de las Claras","#c3262e"]:[o.r.co.n,o.r.co.c];
const zonaR=o=>o.r.r||"";
const rowR=o=>o.g?rowHTML(o.r,""):COLX.rrow(o.r,"");
const portada=x=>x.fo||(rutasDe(x.s).map(fotoR).find(Boolean))||"";

/* ---------- la fila en Explorar › Rutas ---------- */
document.head.insertAdjacentHTML("beforeend",`<style>
.selrow{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 10px;margin:0 0 4px;scrollbar-width:none}.selrow::-webkit-scrollbar{display:none}
.selrow .selh{flex:none;align-self:center;font-weight:800;font-size:14px;color:var(--muted);margin-right:2px}
.selchip{flex:none;display:flex;align-items:center;gap:8px;border:1.5px solid var(--edge,#ccd);background:var(--card,#fff);color:var(--ink);border-radius:999px;padding:5px 14px 5px 5px;font:inherit;font-weight:800;font-size:14.5px;cursor:pointer;white-space:nowrap}
.selchip i{width:30px;height:30px;border-radius:50%;background:#f1e7d8 center/cover;display:grid;place-items:center;font-style:normal;font-size:16px;flex:none}
.selchip.nueva{border-style:dashed;padding:8px 14px;color:var(--muted)}
.selov{position:fixed;inset:0;z-index:6200;background:rgba(10,18,40,.55);display:grid;place-items:end center}
.selov>div{background:var(--card,#fff);color:var(--ink);width:min(560px,100%);max-height:94vh;overflow:auto;border-radius:24px 24px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.3)}
@media(min-width:700px){.selov{place-items:center}.selov>div{border-radius:24px}}
.selcab{height:190px;background:#5a4a3a center 40%/cover;position:relative;border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0}
.selcab::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.78));border-radius:inherit}
.selcab .x{position:absolute;top:12px;right:12px;z-index:2;width:38px;height:38px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:19px;cursor:pointer}
.selcab .et{position:absolute;top:14px;left:14px;z-index:2;background:#fff;color:#1d2433;font-weight:800;font-size:13px;padding:5px 11px;border-radius:999px}
.selcab h2{position:absolute;left:18px;right:18px;bottom:14px;margin:0;color:#fff;z-index:2;font-size:28px;line-height:1.05;text-shadow:0 2px 10px rgba(0,0,0,.4)}
.selcu{padding:14px 16px 18px}.selcu>p{margin:0 0 12px;color:var(--muted);font-size:15.5px}
.selav{margin:0 0 12px!important;font-size:14px!important;color:#8a4b00!important;background:#fff4e0;border-radius:10px;padding:8px 11px}
.selmin{display:flex;gap:12px;align-items:center;padding:8px 0;border-top:1px solid var(--edge,#edf0f5)}
.selmin img,.selmin span.nf{width:66px;height:50px;border-radius:10px;object-fit:cover;flex:none;background:#e9edf3}
.selmin b{display:block;font-size:15px;line-height:1.2}.selmin small{font-size:12.5px;color:var(--muted)}
.selbt{display:flex;gap:8px;margin-top:14px}.selbt button{flex:1;padding:14px 10px;border-radius:14px;border:0;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.selbt .si{background:var(--sc,#1f5fae);color:#fff}.selbt .no{background:#f1f3f7;color:#3a4357;flex:.6}
.seled label{display:block;font-weight:800;margin:12px 0 4px}.seled input[type=text],.seled textarea,.seled input[type=date],.seled input[type=search]{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:12px;border:1.5px solid var(--edge,#ccd);font:inherit;background:var(--card,#fff);color:var(--ink)}
.seled textarea{min-height:70px}.seled .ics{display:flex;flex-wrap:wrap;gap:6px}.seled .ics button{font-size:22px;width:44px;height:44px;border-radius:12px;border:1.5px solid var(--edge,#ccd);background:var(--card,#fff);cursor:pointer}
.seled .ics button[aria-pressed=true]{border-color:#c3262e;background:#fdecec}
.seled .dos{display:grid;grid-template-columns:1fr 1fr;gap:10px}.seled .chk{display:flex;gap:10px;align-items:center;font-weight:700;margin-top:12px}.seled .chk input{width:22px;height:22px}
.seled .res,.seled .eleg{display:grid;gap:6px;margin-top:8px}.seled .it{display:flex;align-items:center;gap:8px;border:1px solid var(--edge,#e3e6ee);border-radius:12px;padding:6px 8px}
.seled .it img,.seled .it .nf{width:48px;height:36px;border-radius:8px;object-fit:cover;flex:none;background:#e9edf3}.seled .it div{flex:1;min-width:0}.seled .it b{display:block;font-size:14px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.seled .it small{font-size:12px;color:var(--muted)}.seled .it button{border:0;background:#f1f3f7;border-radius:9px;min-width:34px;height:34px;font-size:16px;cursor:pointer}.seled .it button.mas{background:#e5f4e8;color:#1e7a34;font-weight:800}
.seled .foto{display:flex;gap:10px;align-items:center}.seled .foto span{width:110px;height:70px;border-radius:12px;background:#e9edf3 center/cover;flex:none}
.seled .acc{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}.seled .acc button{flex:1 1 140px;padding:13px;border-radius:13px;border:1.5px solid var(--edge,#ccd);background:var(--card,#fff);font:inherit;font-weight:800;cursor:pointer;color:var(--ink)}
.seled .acc .pri{background:#c3262e;color:#fff;border-color:transparent}.seled .acc .del{color:#b00020}
.sellist .rows{margin-top:6px}
.seltop{flex:none;display:flex;align-items:center;gap:4px;border:0;border-radius:999px;padding:0 12px;height:36px;background:#fff4e6;color:#7a3e00;box-shadow:0 1px 5px rgba(0,0,0,.2);font:inherit;font-weight:800;font-size:14px;white-space:nowrap;cursor:pointer}
.seltop span{font-size:17px}.seltop+.ayubtn{margin-left:6px!important}
header.top:has(.seltop){gap:6px}header.top:has(.seltop) #fsbtn{margin-left:6px}
.seltop{margin-left:auto!important;padding:0 11px;font-size:13.5px}
@media(max-width:404px){header.top:has(.seltop){gap:4px}.seltop{padding:0 8px;font-size:12.5px;gap:3px}.seltop span{font-size:15px}}@media(max-width:374px){.seltop{padding:0 9px}.seltop b{display:none}}
</style>`);
// 3 dic 2026: botón «Top» arriba, entre el SOS y la ayuda, con la selección de temporada más reciente (las de todo el año solo si no hay ninguna de temporada)
function pintaTop(){let b=document.querySelector(".seltop");const L=activas().filter(x=>rutasDe(x.s).length);
  const x=L.filter(y=>y.s.desde||y.s.hasta).sort((a,b)=>b.t-a.t)[0]||L.sort((a,b)=>b.t-a.t)[0];
  if(!x){if(b)b.remove();return}
  if(!b){const a=document.querySelector("header.top .ayubtn");if(!a)return;a.insertAdjacentHTML("beforebegin",`<button type="button" class="seltop"></button>`);b=document.querySelector(".seltop");b.onclick=()=>ver(b.dataset.sel)}
  b.dataset.sel=x.id;b.title=x.s.tit;b.setAttribute("aria-label","Top rutas: "+x.s.tit);b.innerHTML=`<span>${esc(x.s.ico||"✨")}</span><b>Rutas top</b>`}
function pintaFila(){try{pintaTop()}catch(e){}const box=document.getElementById("list");if(!box)return;const v=document.getElementById("v-rutas");if(v&&v.hidden)return;
  const old=box.querySelector(".selrow");if(old)old.remove();
  if(window.NEAR||F.wz)return;
  const L=activas(true);const ad=FILA_ADM;if(!L.length&&!ad)return;
  const h=`<div class="selrow" role="list" aria-label="Selecciones"><span class="selh">✨ Selecciones</span>${ad?`<button type="button" class="selchip nueva" data-selnew>➕ Nueva</button>`:""}${L.map(x=>{const f=portada(x);return`<button type="button" class="selchip" data-sel="${esc(x.id)}" role="listitem"><i style="${f?`background-image:url('${String(f).replace(/'/g,"%27")}')`:""}">${f?"":esc(x.s.ico||"✨")}</i>${esc(x.s.ico||"")} ${esc(x.s.tit)}${x.s.borr?` <small style="font-weight:700;color:#8a4b00">📝 borrador</small>`:""}</button>`}).join("")}</div>`;   // 4 dic 2026: «➕ Nueva» al principio (al final quedaba fuera de la pantalla y no se veía)
  const ord=box.querySelector(".ordsel"),cnt=box.querySelector(".count");(ord||cnt)?(ord||cnt).insertAdjacentHTML("beforebegin",h):box.insertAdjacentHTML("afterbegin",h)}
let FILA_ADM=false;
async function miraAdm(){FILA_ADM=await puedo();pintaFila()}
{const RL=window.renderList;window.renderList=function(){const r=RL.apply(this,arguments);try{pintaFila()}catch(e){}return r}}
document.getElementById("list").addEventListener("click",(e)=>{const c=e.target.closest("[data-sel]");if(c){e.stopPropagation();ver(c.dataset.sel);return}
  if(e.target.closest("[data-selnew]")){e.stopPropagation();editor(null)}},true);

/* ---------- ver una selección ---------- */
function cabecera(x,et){const f=portada(x);return`<div class="selcab" style="${f?`background-image:url('${String(f).replace(/'/g,"%27")}')`:""}"><span class="et">✨ ${esc(et||"Selección")}</span><button class="x" data-selx aria-label="Cerrar">✕</button><h2>${esc((x.s.ico?x.s.ico+" ":"")+x.s.tit)}</h2></div>`}
function abre(html,cls){const d=document.createElement("div");d.className="selov "+(cls||"");d.innerHTML=`<div role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(d);
  d.addEventListener("click",ev=>{if(ev.target===d||ev.target.closest("[data-selx]")){d.remove();return}
    const row=ev.target.closest("[data-r]");if(row){d.remove();ovShow({t:"route",id:+row.dataset.r});return}
    const co=ev.target.closest("[data-cor]");if(co){ev.stopPropagation();d.remove();const ci=+co.dataset.cor;if(typeof showView==="function")showView("mapa");if(!(COLX.abrirRuta&&COLX.abrirRuta(ci)))COLX.open(ci)}});
  return d}
async function ver(id){const x=SEL.find(y=>y.id===id);if(!x)return;const L=rutasDe(x.s),ad=await puedo();
  const d=abre(cabecera(x,"Selección de los creadores")+`<div class="selcu sellist">${x.s.borr?`<p class="selav" style="color:#5a4a00!important">📝 Borrador: solo la veis los administradores.</p>`:""}${x.s.txt?`<p>${esc(x.s.txt)}</p>`:""}${x.s.aviso?`<p class="selav">⚠️ ${esc(x.s.aviso)}</p>`:""}
    <p style="margin:0;font-weight:800;color:var(--ink)">${L.length} ${L.length===1?"ruta":"rutas"}</p><div class="rows fpt-rutas">${L.map(rowR).join("")}</div>
    ${ad?`<div class="selbt"><button class="no" data-seled style="flex:1">✏️ Editar esta selección</button><button class="no" data-selnew2 style="flex:1">➕ Nueva selección</button></div>`:""}</div>`);
  const b=d.querySelector("[data-seled]");if(b)b.onclick=()=>{d.remove();editor(x)};const b2=d.querySelector("[data-selnew2]");if(b2)b2.onclick=()=>{d.remove();editor(null)}}

/* ---------- la ventana emergente de temporada ---------- */
function ventana(x,prev){const L=rutasDe(x.s),m=L.slice(0,3),col=x.s.col||"#1f5fae";
  const d=abre(cabecera(x,"Selección de temporada")+`<div class="selcu">${x.s.txt?`<p>${esc(x.s.txt)}</p>`:""}
    ${m.map(o=>{const f=fotoR(o),[bn,bc]=blogR(o);return`<div class="selmin">${f?`<img src="${esc(f)}" alt="" loading="lazy">`:`<span class="nf"></span>`}<div><b>${esc(titR(o))}</b><small><b style="display:inline;color:${bc}">${esc(bn)}</b>${zonaR(o)?" · "+esc(zonaR(o)):""}</small></div></div>`}).join("")}
    ${x.s.aviso?`<p class="selav" style="margin-top:10px!important">⚠️ ${esc(x.s.aviso)}</p>`:""}
    <div class="selbt" style="--sc:${col}"><button class="si" data-selver>Ver ${L.length===1?"la ruta":"las "+L.length+" rutas"}</button><button class="no" data-selx>${prev?"Cerrar":"Ahora no"}</button></div></div>`,"emerg");
  d.querySelector("[data-selver]").onclick=()=>{d.remove();if(!prev)ver(x.id)}}
function emergente(){if(document.querySelector(".selov"))return;const y=new Date().getFullYear(),vis=store.get(VK,{});
  const x=activas().find(x=>x.s.pop&&(x.s.desde||x.s.hasta)&&!vis[x.id+"@"+temporada(x.s)]&&rutasDe(x.s).length);if(!x)return;
  // que no tape la bienvenida, las condiciones ni otra ventana: se espera a que la app esté tranquila
  if(document.querySelector(".sgbg:not([hidden]),.bienv,.ovl:not([hidden]),.cimpreg,.tjov:not([hidden])")){setTimeout(emergente,4000);return}
  /* 10 dic 2026 (Jonathan): a quien instala la app le salía antes que la bienvenida y las condiciones (la bienvenida es .bvbg,
     no .bienv). Ahora: nunca con una ventana abierta ni sin haber aceptado las condiciones, y a quien la abre por primera vez
     no le sale en esa sesión, sino la próxima vez que abra la app. */
  if(document.documentElement.classList.contains("bienvon")||document.querySelector(".cdbg:not([hidden])")){setTimeout(emergente,4000);return}
  try{if(!localStorage.getItem("ldc-cond")){setTimeout(emergente,4000);return}if(sessionStorage.getItem("ldc-novato"))return}catch(e){}
  vis[x.id+"@"+temporada(x.s)]=Date.now();store.set(VK,vis);ventana(x)}
// la temporada en curso (para que salga otra vez el año que viene): el año en que empezó
function temporada(s){const h=new Date(),a=s.desde||"01-01";return md(h)>=a?h.getFullYear():h.getFullYear()-1}

/* ---------- crear / editar ---------- */
function reduce(file,max,q){return new Promise((ok,no)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);ok(c.toDataURL("image/jpeg",q))};img.onerror=e=>{URL.revokeObjectURL(url);no(e)};img.src=url})}
const DK="ldc-seldraft";
async function sube(nid,S,FO){const a=await LDCFB.load();await a.fs.setDoc(a.fs.doc(a.db,"correcciones","sel_"+nid),{k:coMio()+"|sel:"+nid,typ:"sel",co:coMio(),n:S.tit.slice(0,80),s:JSON.stringify(S),fo:FO||"",t:Date.now(),por:em()});
  const nx={id:nid,s:JSON.parse(JSON.stringify(S)),fo:FO||"",t:Date.now()};SEL=SEL.filter(y=>y.id!==nid).concat(nx);try{store.set(CK,SEL)}catch(e){}pintaFila()}
const aFecha=m=>m?`${new Date().getFullYear()}-${m}`:"";
const deFecha=v=>v?v.slice(5,10):"";
async function editor(x0){if(!await puedo()){toast("Solo los administradores y editores pueden crear selecciones");return}
  const nueva=!x0;let id=x0?x0.id:(Date.now().toString(36)+Math.random().toString(36).slice(2,6));
  let S=Object.assign({tit:"",ico:"✨",txt:"",desde:"",hasta:"",aviso:"",pop:true,borr:true,rutas:[],col:"#1f5fae"},x0?JSON.parse(JSON.stringify(x0.s)):{});let FO=x0?x0.fo:"";
  // 3 dic 2026: lo que dejaste a medias (se guarda en el móvil mientras escribes) vuelve al abrir otra vez
  const dr=store.get(DK,null);
  if(dr&&dr.S&&((nueva&&dr.nueva)||(!nueva&&x0.id&&dr.id===x0.id))){id=dr.id;S=dr.S;FO=dr.FO!=null?dr.FO:FO;setTimeout(()=>toast("📝 Sigues con lo que dejaste a medias"),300)}
  let HECHO=false;
  const d=abre(`<div class="selcu seled"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0;flex:1;font-size:22px">${nueva?"➕ Nueva selección":"✏️ Editar selección"}</h2><button class="x" data-selx style="border:0;background:#f1f3f7;border-radius:50%;width:38px;height:38px;font-size:18px;cursor:pointer" aria-label="Cerrar">✕</button></div>
    <label for="se-t">Título</label><input id="se-t" type="text" maxlength="70" placeholder="Las mejores rutas para este otoño" value="${esc(S.tit)}">
    <label>Icono</label><div class="ics">${ICOS.map(i=>`<button type="button" data-ico="${i}" aria-pressed="${i===S.ico}">${i}</button>`).join("")}</div>
    <label>Foto de portada</label><div class="foto"><span id="se-fv"></span><div><input id="se-f" type="file" accept="image/*"><button type="button" class="lnk" data-sefurl style="border:0;background:none;color:#c3262e;font-weight:700;cursor:pointer;padding:6px 0;font-size:16px;display:block">🔗 Foto desde un enlace</button><p class="note" style="margin:4px 0 0;font-size:13px">Si no pones ninguna, se usa la de la primera ruta.</p>${FO?`<button type="button" class="lnk" data-sefq style="border:0;background:none;color:#c3262e;font-weight:700;cursor:pointer;padding:4px 0">Quitar la foto</button>`:""}</div></div>
    <label for="se-x">Texto corto</label><textarea id="se-x" maxlength="240" placeholder="Hayedos, robledales y castañares en su mejor momento…">${esc(S.txt)}</textarea>
    <label>Temporada <small style="font-weight:500;color:var(--muted)">(vacío = todo el año; el año no cuenta, se repite cada año)</small></label>
    <div class="dos"><input id="se-d" type="date" value="${aFecha(S.desde)}" aria-label="Desde"><input id="se-h" type="date" value="${aFecha(S.hasta)}" aria-label="Hasta"></div>
    <label class="chk" style="background:#fff4e0;border-radius:12px;padding:10px 12px"><input id="se-bo" type="checkbox"${S.borr?" checked":""}> <span>📝 Borrador <small style="display:block;font-weight:500;color:var(--muted)">Solo la veis los administradores. Desmárcalo cuando esté lista para que la vea todo el mundo.</small></span></label>
    <label class="chk"><input id="se-p" type="checkbox"${S.pop?" checked":""}> Ventana emergente al empezar la temporada</label>
    <label for="se-a">Aviso de seguridad <small style="font-weight:500;color:var(--muted)">(opcional)</small></label><input id="se-a" type="text" maxlength="140" placeholder="Antes de salir, mira el parte de aludes y lleva el material adecuado." value="${esc(S.aviso||"")}">
    <label for="se-b">Rutas <small style="font-weight:500;color:var(--muted)">(de todos los blogs · las 3 primeras salen en la ventana)</small></label>
    <input id="se-b" type="search" placeholder="Busca por nombre, pueblo o cumbre…" autocomplete="off"><div class="res" id="se-r"></div>
    <div class="eleg" id="se-e"></div>
    <div class="acc"><button type="button" data-seprev>👁 Ver cómo queda</button><button type="button" class="pri" data-sesave>💾 Guardar</button>
      ${nueva?"":`<button type="button" data-sedup>⧉ Duplicar</button><button type="button" class="del" data-sedel>🗑 Borrar</button>`}</div></div>`,"edt");
  const $=q=>d.querySelector(q);
  const pintaFoto=()=>{const f=FO||(S.rutas.map(k=>indice().m.get(k)).filter(Boolean).map(fotoR).find(Boolean))||"";$("#se-fv").style.backgroundImage=f?`url('${String(f).replace(/'/g,"%27")}')`:""};
  const it=(o,k,i,n)=>{const f=fotoR(o),[bn,bc]=blogR(o);return`<div class="it">${f?`<img src="${esc(f)}" alt="" loading="lazy">`:`<span class="nf"></span>`}<div><b>${esc(titR(o))}</b><small style="color:${bc};font-weight:700">${esc(bn)}</small><small>${zonaR(o)?" · "+esc(zonaR(o)):""}</small></div>${i==null?`<button type="button" class="mas" data-seadd="${esc(k)}" aria-label="Añadir">➕</button>`:`<button type="button" data-seup="${i}" aria-label="Subir"${i?"":" disabled"}>↑</button><button type="button" data-sedown="${i}" aria-label="Bajar"${i<n-1?"":" disabled"}>↓</button><button type="button" data-serm="${i}" aria-label="Quitar">✕</button>`}</div>`};
  const pintaEleg=()=>{const n=S.rutas.length;$("#se-e").innerHTML=n?`<p style="margin:8px 0 0;font-weight:800">Elegidas (${n})</p>`+S.rutas.map((k,i)=>{const o=indice().m.get(k);return o?it(o,k,i,n):`<div class="it"><div><b>Ruta que ya no está</b><small>${esc(k)}</small></div><button type="button" data-serm="${i}">✕</button></div>`}).join(""):`<p class="note" style="margin:8px 0 0">Aún no has elegido rutas: búscalas arriba y toca ➕.</p>`;pintaFoto()};
  /* 10 dic 2026 (Jonathan: «laguna las verdes» no sacaba «Laguna de Las Verdes (Invernal)» de Dani): se busca por palabras sueltas
     (sin de/la/las/del…), en cualquier orden, y salen hasta 40 en vez de cortar en las 12 primeras que aparecían. */
  const busca=()=>{const q=norm($("#se-b").value.trim());if(q.length<2){$("#se-r").innerHTML="";return}const out=[];
    const pal=q.split(/[^a-z0-9]+/).filter(w=>w&&!/^(de|del|la|las|el|los|y|a|al|en|por|desde)$/.test(w));if(!pal.length)pal.push(q);
    for(const [k,o] of indice().m){if(S.rutas.includes(k))continue;const t=o.g?norm(routeTitle(o.r)+" "+o.r.p.map(i=>P[i].n||"").join(" ")+" "+(o.r.r||"")):o.r.txt||norm(o.r.c);if(pal.every(w=>t.includes(w))){out.push([k,o]);if(out.length>=40)break}}
    $("#se-r").innerHTML=out.length?out.map(([k,o])=>it(o,k)).join(""):`<p class="note" style="margin:0">Ninguna ruta con «${esc($("#se-b").value.trim())}».</p>`};
  let tb=0;$("#se-b").addEventListener("input",()=>{clearTimeout(tb);tb=setTimeout(busca,200)});
  $("#se-f").addEventListener("change",async ev=>{const f=ev.target.files&&ev.target.files[0];if(!f)return;try{let j=await reduce(f,1000,.72);if(j.length>600000)j=await reduce(f,800,.62);FO=j;pintaFoto()}catch(e){toast("No he podido leer esa foto")}});
  const lee=()=>{S.tit=$("#se-t").value.trim();S.txt=$("#se-x").value.trim();S.desde=deFecha($("#se-d").value);S.hasta=deFecha($("#se-h").value);S.pop=$("#se-p").checked;S.borr=$("#se-bo").checked;S.aviso=$("#se-a").value.trim()};
  const snap=()=>{if(HECHO||(x0&&x0._dup))return;lee();try{store.set(DK,{id,nueva,S,FO})}catch(e){}if(localStorage.getItem(DK)==null)store.set(DK,{id,nueva,S,FO:null})};
  d.addEventListener("input",snap);d.addEventListener("change",snap);d.addEventListener("click",()=>setTimeout(snap,0));
  // al cerrar sin guardar: una selección nueva con algo dentro se guarda sola como borrador (en la nube; si no se puede, queda en el móvil)
  d.addEventListener("click",ev=>{if(!(ev.target===d||ev.target.closest("[data-selx]")))return;snap();HECHO=true;
    if(!nueva||(!S.tit&&!S.rutas.length))return;const S2=Object.assign({},S,{borr:true,tit:S.tit||"Sin título"});
    sube(id,S2,FO).then(()=>{store.set(DK,null);toast("📝 Guardada como borrador: la sigues cuando quieras desde Explorar › Rutas")},
      ()=>toast("📝 Guardada en este móvil: al tocar «Nueva selección» sigues donde lo dejaste"))},true);
  d.addEventListener("click",async ev=>{const t=ev.target;
    const ic=t.closest("[data-ico]");if(ic){S.ico=ic.dataset.ico;d.querySelectorAll("[data-ico]").forEach(b=>b.setAttribute("aria-pressed",b===ic));return}
    const ad=t.closest("[data-seadd]");if(ad){S.rutas.push(ad.dataset.seadd);pintaEleg();busca();return}
    const up=t.closest("[data-seup]");if(up){const i=+up.dataset.seup;[S.rutas[i-1],S.rutas[i]]=[S.rutas[i],S.rutas[i-1]];pintaEleg();return}
    const dn=t.closest("[data-sedown]");if(dn){const i=+dn.dataset.sedown;[S.rutas[i+1],S.rutas[i]]=[S.rutas[i],S.rutas[i+1]];pintaEleg();return}
    const rm=t.closest("[data-serm]");if(rm){S.rutas.splice(+rm.dataset.serm,1);pintaEleg();busca();return}
    if(t.closest("[data-sefurl]")&&window.FOTOURL){FOTOURL.pide().then(u=>{if(u){FO=u;pintaFoto();snap();toast("Foto puesta ✓")}});return}   /* 17 dic 2026: portada por enlace */
    if(t.closest("[data-sefq]")){FO="";pintaFoto();t.closest("[data-sefq]").remove();return}
    if(t.closest("[data-seprev]")){lee();if(!S.tit){toast("Ponle un título");return}if(!S.rutas.length){toast("Añade alguna ruta");return}ventana({id,s:S,fo:FO},true);return}
    if(t.closest("[data-sedup]")){lee();d.remove();editor({id:"",s:Object.assign({},S,{tit:S.tit+" (copia)"}),fo:FO,_dup:1});return}
    if(t.closest("[data-sedel]")){if(!confirm("¿Borrar esta selección? Se quita para todos."))return;
      try{const a=await LDCFB.load();await a.fs.deleteDoc(a.fs.doc(a.db,"correcciones","sel_"+id));HECHO=true;{const q=store.get(DK,null);if(q&&q.id===id)store.set(DK,null)}SEL=SEL.filter(y=>y.id!==id);store.set(CK,SEL);d.remove();pintaFila();toast("Selección borrada")}catch(e){toast("No se ha podido borrar: "+((e&&e.code)||"sin conexión"))}return}
    if(t.closest("[data-sesave]")){lee();if(!S.tit){toast("Ponle un título");return}if(!S.rutas.length){toast("Añade alguna ruta");return}
      const b=t.closest("[data-sesave]");b.disabled=true;b.textContent="Guardando…";
      const nid=x0&&x0._dup?(Date.now().toString(36)+Math.random().toString(36).slice(2,6)):id;
      try{await sube(nid,S,FO);HECHO=true;store.set(DK,null);
        d.remove();pintaFila();toast(S.borr?"📝 Guardada como borrador: solo la veis los administradores":"✅ Selección publicada para todos");ver(nid)}
      catch(e){b.disabled=false;b.textContent="💾 Guardar";toast("No se ha podido guardar: "+((e&&e.code)||"sin conexión"))}}});
  pintaEleg()}

/* ---------- arranque ---------- */
try{if(!localStorage.getItem("ldc-bienv")&&!localStorage.getItem("ldc-cond"))sessionStorage.setItem("ldc-novato","1")}catch(e){}   // primera vez que abre la app
setTimeout(carga,3500);setTimeout(emergente,6000);
setTimeout(miraAdm,5000);
let ultU="";setInterval(()=>{const e=em();if(e!==ultU){ultU=e;miraAdm()}},4000);
window.SELECCIONES={carga,ver,editor,puedo,coMio,lista:()=>SEL};
})();

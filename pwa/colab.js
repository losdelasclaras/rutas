/* ---------- capas de colaboradores: sus puntos (My Maps) y sus tracks (My Maps o Drive), cada uno con su color ---------- */
(function(){
// los datos van en un archivo aparte que se carga después de abrir la app (no alargan el arranque)
const CO0=__COLAB__;if(!CO0.f||typeof map==="undefined")return;
fetch(CO0.f).then(r=>r.json()).then(async CO=>{let __listo=false;const __pausa=()=>new Promise(r=>setTimeout(r,0));   /* 19 dic 2026: se trocea en partes para que el móvil no se quede congelado al arrancar; los puntos salen en el mapa al final (sync) */if(!CO.length)return;
document.head.insertAdjacentHTML("beforeend",`<style>
#map .cpt svg{position:absolute;width:calc(var(--ms,24px)*.92);height:calc(var(--ms,24px)*.92);transform:translate(-50%,-50%);cursor:pointer;border-radius:50%;box-shadow:0 0 0 2.5px var(--cc),0 1px 4px rgba(0,0,0,.45)}
#map .cpt.cum svg{width:calc(var(--ms,24px)*1.02);height:calc(var(--ms,24px)*1.02)}
#map .leaflet-tooltip.lbl.co{font-weight:700;text-decoration:underline;text-decoration-color:var(--cc);text-decoration-thickness:2px;text-underline-offset:2px}
.cpop{max-width:250px;font-size:15px;line-height:1.35}.cpop b{font-size:16.5px;display:block}.cpop .q{font-size:13px;color:#666;margin:2px 0 4px}
.cpop .dd{white-space:pre-line;max-height:38vh;overflow:auto}
.cpop img{width:100%;max-height:170px;object-fit:cover;border-radius:8px;margin:6px 0 4px;display:block}
.cpop a.vm{display:inline-block;margin-top:6px;font-weight:700}
#map .cpt.mk-h::after,#map .cpt.mk-q::after{position:absolute;left:calc(var(--ms,24px)*.28);top:calc(var(--ms,24px)*-.78);width:15px;height:15px;border-radius:50%;font-size:10px;line-height:15px;text-align:center;font-weight:900;color:#fff;border:1.5px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,.4);pointer-events:none;z-index:2}
#map .cpt.mk-h::after{content:"✓";background:#2e7d4f}#map .cpt.mk-q::after{content:"★";background:#d9a400}
#map .cpt.co-off{display:none}
.lico.co{width:16px;height:16px;border-radius:50%;border:3px solid;box-sizing:border-box;display:inline-block;background:#fff}
</style>`);
const SYM={aloja:["#b5532f",'<path d="M-7.5-5h2v4.2H6a1.8 1.8 0 0 1 1.8 1.8V5.5h-2V3.4H-5.5v2.1h-2Z" fill="#fff"/><circle cx="-2.7" cy="-2.6" r="1.8" fill="#fff"/><path d="M0.2-4.2H4.4a2 2 0 0 1 2 2v.6H0.2Z" fill="#fff"/>'],
  pueblo:["#a8663a",'<path d="M-8.2 5.5V-.6L-4.6-4-1-.6V5.5Z M-.2 5.5V-2.8L3.9-6.8 8 -2.8V5.5Z" fill="#fff"/><path d="M2.8 5.5V2.6H5V5.5Z M-5.6 5.5V3H-3.6V5.5Z" fill="#a8663a"/>'],
  activo:["#c2417e",'<path d="M-4.6-7.6h1.7V7.2h-1.7Z" fill="#fff"/><path d="M-2.9-7.6H6.6L3.9-4.1 6.6-.6H-2.9Z" fill="#fff"/>'],
  area:["#4b8a3a",'<path d="M-7.4-3.4H7.4V-1.6H-7.4Z M-5.4-1.4h2l-2.4 6.8h-2Z M3.4-1.4h2l2.4 6.8h-2Z M-6.6 1.6H6.6v1.6H-6.6Z" fill="#fff"/>']};
{const sv=document.querySelector("symbol#ic-cumbre");if(sv)sv.parentNode.insertAdjacentHTML("beforeend",Object.entries(SYM).map(([k,[c,d]])=>`<symbol id="ic-${k}" viewBox="-12 -12 24 24"><circle r="10.6" fill="${c}" stroke="#fff" stroke-width="1.8"/>${d}</symbol>`).join(""))}
// nombres en MAYÚSCULAS → como los del grupo («Braña de las Cadenas»)
const MIN=new Set(["de","del","la","las","el","los","y","a","al","por","en","e","o","u","con","sobre","desde"]);
const capi=n=>n&&n===n.toUpperCase()&&/[A-ZÁÉÍÓÚÑ]{3}/.test(n)?n.toLowerCase().replace(/[^\s(/-]+/g,(w,i)=>i&&MIN.has(w)?w:/^(pr|gr|sl)\b|^as-?\d/i.test(w)?w.toUpperCase():w[0].toUpperCase()+w.slice(1)).replace(/\b(PR|GR|SL)([-. ]?)As\b/g,"$1$2AS"):n;
for(const c of CO)for(const p of c.p)p[0]=capi(p[0]);
// 3 dic 2026: rutas con track sin dificultad (Pelescaleyes casi todas): se coge la «Dificultad: …» que el robot pone en el punto de la misma entrada del blog
{const lc=u=>String(u||"").replace(/^https?:\/\//,"").replace(/\.blogspot\.com\.es\//,".blogspot.com/").replace(/[?#].*$/,"").toLowerCase();
 for(const c of CO){if(!c.r||!c.p)continue;const D=new Map();for(const p of c.p){const m=/(?:^|\n)\W*Dificultad\s*:\s*([^\n]+)/i.exec(p[3]||"");if(m&&p[4])D.set(lc(p[4]),m[1].trim())}
   if(D.size)for(const r of c.r)if(!String(r[5]||"").trim()&&r[7]){const d=D.get(lc(r[7]));if(d)r[5]=d}}}
// 23 nov 2026: colaboradores que distinguen cumbres y lugares por el ICONO de su My Maps (Caleyando con Cienfuegos): «iconos_cat» en
// colaboradores.json = {icono: categoría}. Va por delante de la capa (su única capa, «Rutas de montaña», hacía todo cumbre).
for(const c of CO)if(c.ic)for(const p of c.p)if(c.ic[p[6]])p.icat=c.ic[p[6]];
// el icono sale de la capa de su My Maps, del icono que puso y del nombre (como en los puntos del grupo)
function catCo(p){const n=p[0]||"",ic=p[6]||"",f=(p[7]||"").toUpperCase(),c=catOf(n);
  if(p.icat){if(p.icat==="cumbre")return c==="collado"?"collado":"cumbre";   // cumbre por su icono; un paso o portillín, collado
    return c!=="otros"&&c!=="cumbre"?c:p.icat}                               // si no, lo que diga el nombre (cueva, braña…) o el icono
  if(c==="escalada"||/ESCALADA|BOULDER/.test(f)||/escuela\s+d(e\s+|['’]\s*)escalada/i.test(p[3]||""))return "escalada";   // Camudando lo pone en el comentario: «Escuela d'Escalada»   // 23 nov 2026: escuelas de escalada (por el nombre o por la capa)
  if(/MONTA/.test(f))return /^(ruta|senda|camino|circular)\b/i.test(n)?(c==="otros"?"senda":c):"cumbre";
  if(/SENDERISMO/.test(f))return c==="otros"?"senda":c;
  if(/CASCADA|LAGO/.test(f))return ["agua","cascada","cueva"].includes(c)?c:"cascada";
  if(/MIRADOR/.test(f))return "collado";
  if(/ALOJAMIENTO|REFUGIO/.test(f))return /refugio/i.test(n)?"refugio":"aloja";
  if(/TURISMO ACTIVO/.test(f))return "activo";
  if(/BOSQUE|CUEVA/.test(f))return /cueva|covona|covarones|\bcova\b/i.test(n)?"cueva":"bosque";
  if(/PLAYA|CABO|COSTA/.test(f))return "costa";
  if(/PUEBLO/.test(f))return "pueblo";
  if(/OTROS/.test(f)&&/rea recreativa|parque/i.test(n))return "area";
  if(ic==="1634")return "cumbre";
  return c}
// en Capas: un apartado por colaborador (apagados de entrada; cada uno enciende lo que quiera)
const pn=document.querySelector(".laypanel");
// cada colaborador, su propio apartado en Capas con «Cumbres» y «Lugares» (como «Ver» del grupo)
const KS=[["c","Cumbres","cumbre"],["l","Lugares","otros"]];
const KR=[["r","Rutas","senda"],["t","Tracks","senda"]];
const KC=c=>KS.concat(KR).filter(([k])=>c.k?c.k.includes(k):k==="c"||k==="l"?c.p.length:(c.r&&c.r.length));
if(pn&&!pn.querySelector('[data-lay^="co_"]')){const ml=[...pn.querySelectorAll("p.laygh")].find(p=>/mis lugares/i.test(p.textContent));
  const h=CO.map(c=>`<p class="laygh">${esc(c.n)}</p>`+KS.map(([k,t,ic])=>`<button class="lay" data-lay="co_${c.id}_${k}" aria-pressed="true"><svg class="ico" viewBox="-12 -12 24 24" style="border-radius:50%;box-shadow:0 0 0 2.5px ${c.c}"><use href="#ic-${ic}" x="-12" y="-12" width="24" height="24"/></svg>${t}</button>`).join("")).join("");
  if(ml)ml.insertAdjacentHTML("beforebegin",h);else pn.insertAdjacentHTML("beforeend",h)}
const G={},LBL=[],MKG={};
// al tocar un punto suyo se abre la misma ficha grande que en las rutas del grupo
const CATN={cumbre:"Cumbre",aloja:"Alojamiento",pueblo:"Pueblo con encanto",activo:"Turismo activo",area:"Área recreativa",otros:"Lugar"};for(const[k,l]of CATS)CATN[k]=CATN[k]||l;
const limpia=t=>(t||"").normalize("NFKC").replace(/[\u0332\u0333]/g,"");
function ficha(d){const F={},resto=[];
  for(let l of limpia(d).split("\n")){l=l.trim();if(!l||/^[.·•_\-–—\s]+$/.test(l)||/^(m[aá]s (info|datos)|datos t[eé]cnicos)/i.test(l.replace(/^\W+/u,"")))continue;
    const m=/^\W*\s*(punto de (?:inicio|partida)|inicio|salida|distancia|desnivel|dificultad|duraci[oó]n|tiempo)\s*:\s*(.+)$/iu.exec(l);
    if(m){const k=m[1].toLowerCase();F[/inicio|partida|salida/.test(k)?"sal":/dist/.test(k)?"km":/desn/.test(k)?"de":/dific/.test(k)?"dif":"tm"]=m[2].trim()}else resto.push(l)}
  return [F,resto]}
const rKeyCo=(c,n)=>"r:"+norm(n)+"@"+c.id;
const icoR=r=>/raqueta|nieve|invern/i.test(r[2]+" "+r[0])?"invernal":"senda";
const coKey=(c,n,k)=>(k==="cumbre"?"c:":"l:")+norm(n)+"@"+c.id;
const altCo=(n,d)=>{let m=/\(?\s*(\d[\d.]{2,4})\s*m(?:ts|etros)?\s*\)?/i.exec(n||"");if(m){const v=+m[1].replace(/\./g,"");if(v>=300&&v<=4900)return v}
  for(const l of limpia(d).split("\n")){if(/desnivel|distancia|dificultad|km/i.test(l))continue;
    m=/\(\s*(\d[\d.]{2,4})\s*m(?:ts|etros)?\s*\)/i.exec(l)||/(?:altitud|altit[uú]|altura|altor|cota)\D{0,15}(\d[\d.]{2,4})\s*m/i.exec(l);
    if(m){const v=+m[1].replace(/\./g,"");if(v>=300&&v<=4900)return v}}return null};
const cap1=s=>s?s[0].toUpperCase()+s.slice(1).toLowerCase():s;
// como en las cumbres del grupo: si la cumbre está en una sola ruta, se abre directamente la ficha de esa ruta (con la marca de la cumbre)
function abrirCum(c,p,k){if(window.FICHAPT){try{if(FICHAPT.co(c,p,k))return}catch(e){console.error(e)}}if(k==="cumbre"&&p[9]&&p[9].length===1&&c.r&&c.r[p[9][0]]){abrirR(c,p[9][0]);return}abrir(c,p,k)}
function abrir(c,p,k){const[n,la,lo,d,u,f]=p,[F,resto]=ficha(d);const deR=k==="cumbre"&&p[9]&&p[9].length;
  const a=altCo(n,d);
  const desc=resto.filter(l=>!/^\W*\w[\w ]{1,20}:\s/u.test(l)),otros=resto.filter(l=>/^\W*\w[\w ]{1,20}:\s/u.test(l));
  sheet.classList.remove("full");
  sheet.innerHTML=`<div class="grab"></div>`+(f?`<div class="photo"><img src="${esc(f)}" alt="" onerror="this.parentNode.remove()"></div>`:"")+
  `${tipoHTML(k==="cumbre"?"cumbre":"lugar",c.n)}<div class="sheet-head"><h2>${esc(n)}</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
  <div class="meta">${k!=="cumbre"&&CATN[k]&&CATN[k]!=="Lugar"?`<span class="tag">${esc(CATN[k])}</span>`:""}${a&&k==="cumbre"?`<span class="tag alt">${a.toLocaleString("es-ES")} m</span>`:""}</div>
  ${(()=>{const key=coKey(c,n,k),st=MARKS[key]||"",L=k==="cumbre"?["Subida","Quiero subir"]:["He estado","Quiero ir"];return `<div class="mkblock"><span>${esc(n)}${a&&k==="cumbre"?" · "+a.toLocaleString("es-ES")+" m":""}</span><span class="mk" data-key="${esc(key)}"><button data-mk="hecha" aria-pressed="${st==="hecha"}" title="${L[0]}">✓ ${L[0]}</button><button data-mk="quiero" aria-pressed="${st==="quiero"}" title="${L[1]}">★ ${L[1]}</button></span></div>`})()}
  ${desc.length?`<p class="desc">${desc.map(esc).join("<br>")}</p>`:""}
  ${(F.km||F.de||F.tm||F.dif)?`<div class="ficha">${F.km?`<div><b>${esc(F.km)}</b><span>Distancia</span></div>`:""}${F.de?`<div><b>${esc(F.de)}</b><span>Desnivel</span></div>`:""}${F.tm?`<div><b>${esc(F.tm)}</b><span>Duración</span></div>`:""}${F.dif?`<div><b>${esc(cap1(F.dif))}</b><span>Dificultad</span></div>`:""}</div>`:""}
  ${F.sal?`<p class="salida">Salida: ${esc(F.sal)}</p>`:""}
  ${otros.length?`<p class="desc" style="font-size:.92em;opacity:.85">${otros.map(esc).join("<br>")}</p>`:""}
  <div class="actions">${u?`<a class="btn primary" href="${esc(u)}" target="_blank" rel="noopener">${/instagram\.com/i.test(u)?"Ver en Instagram":"Leer en "+esc(c.n)}</a>`:""}${deR?"":`<a class="btn ghost" href="https://www.google.com/maps/search/?api=1&query=${la},${lo}" target="_blank" rel="noopener">Google Maps</a>`}</div><span data-ll="${la},${lo}" hidden></span>`;
  if(p[9]&&p[9].length&&window.COLX&&COLX.rutaItem)sheet.insertAdjacentHTML("beforeend",`<p class="note">${p[9].length===1?"Está en esta ruta:":"Está en "+p[9].length+" rutas. Elige cuál ver:"}</p><div class="rows">${p[9].map(i=>COLX.rrow(COLX.rutaItem(c,i))).join("")}</div>`);
  {const it=window.COLX&&COLX.byP(p);const rs=it&&it.par?(P[it.par.i].rs||[]).filter(ri=>R[ri].u):[];
   if(rs.length)sheet.insertAdjacentHTML("beforeend",`<div class="sec"><h3>También del grupo</h3><div class="rows">${rs.map(ri=>rowHTML(R[ri],"")).join("")}</div></div>`)}
  if(window.showTrack)showTrack(null);nodes.classed("sel",false);
  sheet.hidden=false;sheet.scrollTop=0;
  // como en las cumbres del grupo: al tocarla se dibuja el track de su ruta (o rutas) y se queda al cerrar la ficha
  if(TRCO){TRCO.remove();TRCO=null}
  if(p[9]&&p[9].length)Promise.all(p[9].map(i=>lin1(c,i))).then(A=>{const ls=A.filter(ll=>ll&&ll.length>1);if(!ls.length){flyTo(la,lo,64);return}   // 25 nov 2026: más cerca (zoom 14; antes 11)
    if(sheet.hidden||!sheet.querySelector("h2")||sheet.querySelector("h2").textContent!==p[0])return;
    pintaCo(c,ls,p[9].filter(i=>((J[c.id]||[])[i]||[]).length>1).map(i=>c.r[i][0]),[la,lo])});
  else flyTo(la,lo,64)}
// 24 nov 2026: ⭐ cumbres destacadas (ver template: esDest)
const icoC=(c,k,cum,dst)=>L.divIcon({className:"cpt"+(cum?" cum":"")+(dst?" dest":""),html:`<svg viewBox="-12 -12 24 24" style="--cc:${c.c}"><use href="#ic-${k}" x="-12" y="-12" width="24" height="24"/></svg>${dst?'<i class="dst">★</i>':""}`,iconSize:[0,0]});
const setDestM=m=>{if(m.__dest)return;m.__dest=1;m.setIcon(icoC(m.__co,m.__kc,m.__cum,1));m.setZIndexOffset(6000);try{coMarks(m)}catch(e){}};
const nuevo2=store.get("ldc-capas2co","0")!=="1";store.set("ldc-capas2co","1");
// nov 2026 (4): colaboradores visibles: cumbres, lugares y rutas encendidos, tracks apagados (una vez a todos; después, lo que deje cada uno)
const nuevo3=store.get("ldc-capas3co","0")!=="1";store.set("ldc-capas3co","1");
await __pausa();for(const c of CO){for(const[k]of KC(c))if(LAY[`co_${c.id}_${k}`]===undefined||nuevo2||nuevo3)LAY[`co_${c.id}_${k}`]=k!=="t";delete LAY["co_"+c.id];
  const g=L.layerGroup(),gc=L.layerGroup();
  for(const ln of c.l){const ll=ln[1];
    g.addLayer(L.polyline(ll,{color:"#fff",weight:6,opacity:.85,interactive:false,renderer:TRC}));
    g.addLayer(L.polyline(ll,{color:c.c,weight:3.5,opacity:.95,renderer:TRC}).bindTooltip(esc(ln[0])+" · "+esc(c.n),{sticky:true}))}
  for(const p of c.p){const k=catCo(p),cum=k==="cumbre",dst=cum&&typeof esDest==="function"&&esDest(c.id,p[0]);
    const m=L.marker([p[1],p[2]],{icon:icoC(c,k,cum,dst),title:p[0]+" · "+c.n,riseOnHover:true,zIndexOffset:dst?6000:cum?-20:-50});m.__dest=dst;m.__kc=k;
    m.on("click",e=>{L.DomEvent.stopPropagation(e);if(typeof nearMode!=="undefined"&&nearMode){nearAt(p[1],p[2]);return}abrirCum(c,p,k);setTimeout(()=>tambien(m),0)});
    m.__p=p;m.__co=c;m.__cum=cum;m.__n=p[0];m.__blog=p[0];m.__c=c.c;m.__g=c.id+(cum?"_c":"_l");m.__k=coKey(c,p[0],k);m.on("add",()=>setTimeout(()=>coMarks(m),0));LBL.push(m);(MKG[c.id+(cum?"_c":"_l")] ||= []).push(m)}
  G[c.id+"_l"]=g;G[c.id+"_c"]=gc;
  if(c.r&&c.r.length){G[c.id+"_r"]=L.layerGroup();G[c.id+"_t"]=L.layerGroup();
    c.r.forEach((r,i)=>{const k=icoR(r);const m=L.marker(r[8],{icon:L.divIcon({className:"cpt",html:`<svg viewBox="-12 -12 24 24" style="--cc:${c.c}"><use href="#ic-${k}" x="-12" y="-12" width="24" height="24"/></svg>`,iconSize:[0,0]}),title:r[0]+" · "+c.n,riseOnHover:true,zIndexOffset:-60});
      m.on("click",e=>{L.DomEvent.stopPropagation(e);if(typeof nearMode!=="undefined"&&nearMode){nearAt(r[8][0],r[8][1]);return}abrirR(c,i)});
      m.__n=r[0];m.__c=c.c;m.__g=c.id+"_r";m.__ri=i;m.__k=rKeyCo(c,r[0]);m.on("add",()=>{if(m.__oc&&m._icon)m._icon.classList.add("rsoc");setTimeout(()=>coMarks(m),0)});LBL.push(m);(MKG[c.id+"_r"] ||= []).push(m)})}
  // 16 nov 2026: tracks de su carpeta de Drive (p. ej. Camudando'l camín) → en su capa «Tracks»
  if(c.dt&&c.dt.length){const gt=G[c.id+"_t"]||(G[c.id+"_t"]=L.layerGroup());if(!(c.r&&c.r.length))gt.__ok=1;
    for(const[n,ll]of c.dt){if(!ll||ll.length<2)continue;gt.addLayer(L.polyline(ll,{color:"#fff",weight:5.5,opacity:.8,interactive:false,renderer:TRC}));
      gt.addLayer(L.polyline(ll,{color:c.c,weight:3,opacity:.9,renderer:TRC}).bindTooltip(esc(n)+" · "+esc(c.n),{sticky:true}))}}}
/* ---------- cumbres repetidas: un solo icono en el mapa (3 nov) ----------
   Si la misma cumbre la tienen el grupo y uno o varios colaboradores, en el mapa sale UN icono: el del grupo si su capa
   Cumbres está encendida; si no, el del primer colaborador encendido. Al tocarlo, la ficha dice «También en …» con los demás. */
// 12 nov 2026: «Peña Ubiña Pequeña» no es «Peña Ubiña»: si una lleva Pequeña/Grande/Norte/Sur… y la otra no, son distintas
const DIST=/^(pequena|pequeno|grande|norte|sur|este|oeste|oriental|occidental|mayor|menor|chica|chico|alta|alto|baja|bajo|primera|segunda|central|vieja|nueva)$/;
const DWM=new Map(),distW=n=>{let v=DWM.get(n);if(v===undefined){v=nk(n).split(" ").filter(w=>DIST.test(w)).sort().join(" ");DWM.set(n,v)}return v};
const distintas=(a,b)=>distW(a)!==distW(b);
// 23 nov 2026: para no comparar cada punto con todos: casillas de 0,05° (más de 3 km) y solo las de alrededor; se recorren en el mismo orden que antes
const VEC=l=>{const m=new Map();l.forEach((q,i)=>{const k=Math.floor(q.lat*20)*8192+Math.floor(q.lon*20);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(i)});
  return(la,lo,hasta)=>{const o=[],y0=Math.floor(la*20),x0=Math.floor(lo*20);for(let y=y0-1;y<=y0+1;y++)for(let x=x0-2;x<=x0+2;x++){const a=m.get(y*8192+x);if(a)for(const i of a)if(hasta==null||i<hasta)o.push(i)}return o.sort((a,b)=>a-b)}};
/* 8 dic 2026 (Jonathan): pares que SON la misma cumbre aunque las reglas no lo vean (nombre en asturiano, «Alta», «de Breza»…).
   Se juntan si están a menos de 1 km. Para añadir más: otra pareja de nombres tal cual salen en cada blog. */
const MISMAS_N=[["Picu Cabeza Alta de Obeson","Cabecinón (Obesón)"],["Tchan de Cabatchos","L.lan de Cabal.los"],["Los Caspios","Los Caspios de Breza"],
  ["Pico los Raxos","Los Raxos"],["Palero","El Palero"],["Peña Curavacas","Curavacas"]];
let MSET=null;
const MISMA=(a,b)=>{if(!MSET){MSET=new Set();for(const[x,y]of MISMAS_N)MSET.add([nk(x),nk(y)].sort().join("|"))}return MSET.has([nk(a),nk(b)].sort().join("|"))};
const CUMM=[];for(const c of CO)for(const m of (MKG[c.id+"_c"]||[]))CUMM.push(m);
await __pausa();{const pal=n=>new Set(norm(n).replace(/[^a-z0-9 ]+/g," ").split(" ").filter(w=>w.length>=4&&!/^(pico|pena|picu|monte|alto|cueto|torre|desde)$/.test(w)));
 const igual=(a,b)=>{const x=a.getLatLng(),y=b.getLatLng(),d=Math.hypot(x.lat-y.lat,(x.lng-y.lng)*.73)*111;
   if(d>=3)return false;   // 23 nov 2026: lejos no hace falta mirar los nombres (todas las reglas piden menos de 3 km)
   if(d<1&&MISMA(a.__n,b.__n))return true;if(distintas(a.__n,b.__n))return false;
   if(d<.15)return true;if(norm(a.__n)===norm(b.__n)&&d<3)return true;if(d<.35){const pa=pal(a.__n);return[...pal(b.__n)].some(w=>pa.has(w))}return false};
 // 17 nov 2026: también la misma cumbre en dos capas del mismo blog (Camudando: Techos y Montes Cimeros) → un icono
 const mismaCo=(a,b)=>{const x=a.getLatLng(),y=b.getLatLng();return norm(a.__n)===norm(b.__n)&&Math.hypot(x.lat-y.lat,(x.lng-y.lng)*.73)*111<.3};
 const VM=VEC(CUMM.map(m=>{const x=m.getLatLng();return{lat:x.lat,lon:x.lng}}));
 CUMM.forEach((m,i)=>{const x=m.getLatLng();for(const j of VM(x.lat,x.lng,i)){const n=CUMM[j];if(n.__co!==m.__co?igual(m,n):mismaCo(m,n)){m.__sup=n.__sup||n;break}}})}
const grpDe=m=>{if(m.__grp===undefined){const it=window.COLX&&COLX.byP&&COLX.byP(m.__p);if(!it)return null;m.__grp=it.par||null}return m.__grp};
// 23 nov 2026: también los LUGARES (Braña de Mumián salía dos veces en el mapa: la del grupo y la de Cienfuegos)
const itDe=m=>{if(m.__it===undefined){const it=window.COLX&&COLX.byP&&COLX.byP(m.__p);if(!it)return null;m.__it=it}return m.__it};
/* 8 dic 2026 (Jonathan: Canellín, Torre de los Traviesos, Canto Cabronero salían dos veces): con «solo los míos» o con las Cumbres
   del grupo apagadas, el punto del grupo SÍ se ve si lo tienes marcado (✓/★), pero el del colaborador ya no se tapaba. Ahora se mira
   si el del grupo se ve de verdad: capa encendida, o marcado por ti. */
const grpVe=(g,cum)=>{if(!g)return false;let mio=false;try{const k=typeof mkKey==="function"?mkKey(g.i!=null&&P[g.i]?P[g.i]:g):null,v=k?MARKS[k]:"";mio=(v==="hecha"&&LAY.mh)||(v==="quiero"&&LAY.mq)}catch(e){}
  return mio||(!LAY.solo&&(cum?LAY.peaks:LAY.spots))};
const tapado=m=>{if(!m.__cum){const it=itDe(m);if(!it)return false;
    if(it.par&&grpVe(it.par,false))return true;   // ya lo enseña el grupo
    const d=it.dup;return !!(d&&d.co&&G[d.co.id+"_l"]&&map.hasLayer(G[d.co.id+"_l"])&&!LAY.solo&&!LOFF[d.co.id+"_l"])}
  const r=m.__sup;
  if(grpVe(grpDe(m),true)||(r&&grpVe(grpDe(r),true)))return true;     // ya la enseña el grupo
  return !!(r&&G[r.__co.id+"_c"]&&map.hasLayer(G[r.__co.id+"_c"])&&seVe(r))};   // ya la enseña otro colaborador
// 3 dic 2026: la capa del otro blog puede estar en el mapa pero apagada (solo enseña tus ✓/★): entonces su icono no se ve
// y esta cumbre no se debe tapar (el Nevadín y el Catoute de Pelescaleyes desaparecían con las Cumbres de Rutinas apagadas)
function seVe(r){const v=MARKS[r.__k],on=(v==="hecha"&&LAY.mh)||(v==="quiero"&&LAY.mq);return !((!!LAY.solo||!!LOFF[r.__g])&&!on)}
const grupoDe=m=>CUMM.filter(x=>x!==m&&(x.__sup||x)===(m.__sup||m));
function tambien(m){if(sheet.hidden||!sheet.querySelector("h2"))return;
  // 27 nov 2026: también los LUGARES (Braña de Mumián de Cienfuegos con la capa del grupo apagada no enseñaba vuestra ruta)
  if(!m.__cum){const it=itDe(m),g=it&&(it.par||(it.dup&&it.dup.par));if(!g||g.i==null||/También en Los de las Claras/.test(sheet.innerHTML))return;
    const rs=(P[g.i].rs||[]).filter(ri=>R[ri].u);if(rs.length)sheet.insertAdjacentHTML("beforeend",`<div class="sec"><h3>También en Los de las Claras</h3><div class="rows">${rs.map(ri=>rowHTML(R[ri],"")).join("")}</div></div>`);return}
  const otros=grupoDe(m),rows=[];
  for(const x of otros){const it=window.COLX&&COLX.byP(x.__p);if(it)rows.push([x.__co.n,COLX.rrow(it)])}
  const g=grpDe(m)||otros.map(grpDe).find(Boolean);
  if(g&&!/También del grupo|También en Los de las Claras/.test(sheet.innerHTML)){const rs=(P[g.i].rs||[]).filter(ri=>R[ri].u);if(rs.length)sheet.insertAdjacentHTML("beforeend",`<div class="sec"><h3>También en Los de las Claras</h3><div class="rows">${rs.map(ri=>rowHTML(R[ri],"")).join("")}</div></div>`)}
  const by={};for(const[n,h]of rows)(by[n] ||= []).push(h);
  for(const[n,hs]of Object.entries(by))sheet.insertAdjacentHTML("beforeend",`<div class="sec"><h3>También en ${esc(n)}</h3><div class="rows">${hs.join("")}</div></div>`)}
/* ---------- rutas de colaboradores que solo traen el track (p. ej. Rutinas Varias, de Wikiloc) ---------- */
let LNP=null;const lineas=()=>LNP||(LNP=CO0.ln?fetch(CO0.ln).then(r=>r.json()).catch(()=>{LNP=null;return{}}):Promise.resolve({}));
/* 31 dic 2026 (Jonathan): el archivo con TODOS los tracks de colaboradores pesa ~16 MB y en su PC no llegaba (la ficha se abría sin track).
   Para UNA ruta se baja solo su archivo pequeño (mapa/co-….json, el del mapa para incrustar, ~20 KB); si falla, el grande como antes. */
const L1={};const lin1=(c,i)=>{const k=c.id+":"+i;if(L1[k])return L1[k];
  const big=()=>lineas().then(J=>(J[c.id]||[])[i]);
  return L1[k]=fetch("mapa/"+slugCo(c,i)+".json").then(r=>r.ok?r.json():null).then(d=>d&&d.trk&&d.trk.length>1?d.trk:big()).catch(big).then(ll=>{if(!ll)delete L1[k];return ll})};
function pintaTracks(c){const g=G[c.id+"_t"];if(!g||g.__ok)return;g.__ok=1;lineas().then(J=>{const ls=J[c.id]||[];
  ls.forEach((ll,i)=>{if(!ll||ll.length<2)return;g.addLayer(L.polyline(ll,{color:"#fff",weight:5.5,opacity:.8,interactive:false,renderer:TRC}));
    g.addLayer(L.polyline(ll,{color:c.c,weight:3,opacity:.9,renderer:TRC}).bindTooltip(esc(c.r[i][0]),{sticky:true}).on("click",e=>{L.DomEvent.stopPropagation(e);abrirR(c,i)}))})})}
let TRCO=null;
let PCO=null;
function pintaCo(c,ls,noms,extra,nofit){if(TRCO){TRCO.remove();TRCO=null}const L0=[];
  PCO=[c,ls,noms,extra];   // 30 nov: colores por pendiente (PEND, map_leaflet.js) cuando es una sola ruta con alturas
  ls.forEach((ll,j)=>{const pc=ls.length===1&&window.PEND?PEND.lineas(ll,5):null;L0.push(L.polyline(ll,{color:"#fff",weight:8,opacity:.95,interactive:false}),...(pc||[]),L.polyline(ll,{color:c.c,weight:5,opacity:pc?0:1}).bindTooltip(esc(noms[j]||""),{sticky:true}),
    L.circleMarker(ll[0],{radius:7,color:"#fff",weight:2,fillColor:"#2a7a3b",fillOpacity:1,interactive:false}).bindTooltip("Salida",{direction:"top"}))});
  TRCO=L.layerGroup(L0).addTo(map);if(nofit)return;
  const b=L.latLngBounds(ls.flat().map(q=>[q[0],q[1]]));if(extra)b.extend(extra);
  const el=mapEl.getBoundingClientRect(),wide=el.width>=860,pb=!wide?Math.min(el.height*.62,sheet.offsetHeight)+16:24;
  map.fitBounds(b,{paddingTopLeft:[wide?60:24,110],paddingBottomRight:[wide?640:24,pb],maxZoom:15})}
// si se abre una ruta o cumbre del grupo, se quita el track del colaborador
{const st=window.showTrack;if(st)window.showTrack=function(r){if(TRCO&&!showTrack._co){TRCO.remove();TRCO=null;coPill(null)}return st.apply(this,arguments)}}
// 16 nov 2026: nombre del mapa para incrustar (mapa/co-<colaborador>-<ruta>.json, lo genera build_pwa.py con la misma regla)
const slugBase=(c,n)=>"co-"+c.id+"-"+String(n).split("|").pop().trim().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,70);
function slugCo(c,i){const b=slugBase(c,c.r[i][0]);let k=0;for(let j=0;j<=i;j++)if(slugBase(c,c.r[j][0])===b)k++;return k>1?b+"-"+k:b}
function abrirR(c,i,nofit){coPill(null);const keep=!!(nofit&&TRCO&&TRCO.__i===c.id+":"+i);const r=c.r[i],[n,z,act,km,de,dif,wl,blog,ini,fo]=r;
  const key=rKeyCo(c,n),st=MARKS[key]||"",deN=(/(\d[\d.]*)/.exec(de)||[])[1];
  sheet.classList.remove("full");
  const rmkH=`<div class="mkblock rmk"><span>Esta ruta</span><span class="mk" data-key="${esc(key)}"><button data-mk="hecha" aria-pressed="${st==="hecha"}" title="Hecha">✓ Hecha</button><button data-mk="quiero" aria-pressed="${st==="quiero"}" title="Quiero hacerla">★ Quiero hacerla</button></span></div>`;
  // 9 nov 2026: ficha de ruta unificada (ficharuta.js); lo que depende del track se enseña cuando llega (extraR)
  if(window.FRUTA){const fe=/^(\d{4})(?:-(\d{2}))?/.exec(r[10]||"");
    sheet.innerHTML=FRUTA.pinta({grab:"",foto:fo,quien:c.n,y:fe?+fe[1]:null,m:fe&&fe[2]?+fe[2]:null,titulo:String(n).split("|").pop().trim(),mk:rmkH,
      de:deN?"+"+deN+" m":"",km:km||"",dif:dif?cap1(dif):"",blog:blog||"",seguir:r[12]===0?"":"data-cofol",trk:r[12]!==0,
      gRuta:"data-frgrc",gRutaOn:FRUTA.coGuardada(c,n),gTrack:"data-cosave",gpx:"data-cogpx",share:"data-coshare",emb:`data-fremc="${esc(slugCo(c,i))}" data-n="${esc(n)}"`,llegar:ini||null,
      cumbres:(c.p||[]).filter(q=>q[9]&&q[9].includes(i)&&catCo(q)==="cumbre").map(q=>({n:q[0],a:altCo(q[0],q[3]),k:coKey(c,q[0],"cumbre")})),
      otras:ini?(FRUTA.otras.yo=n,FRUTA.otras(ini[0],ini[1],null,COLX.rutaItem?COLX.rutaItem(c,i):null)):"",close:" data-trcox"})}
  else sheet.innerHTML=`<div class="grab"></div>${fo?`<div class="photo"><img src="${esc(fo)}" alt="" onerror="this.parentNode.remove()"></div>`:""}${tipoHTML("ruta",c.n)}<div class="sheet-head"><h2>${esc(n)}</h2><button class="x" aria-label="Cerrar" data-close data-trcox>×</button></div>
  <div class="meta">${act?`<span class="tag">${esc(act)}</span>`:""}<span class="tag">${esc(z)}</span>${(()=>{const fe=/^(\d{4})(?:-(\d{2}))?/.exec(r[10]||"");return fe?`<span class="tag">📅 ${fe[2]&&MESES[+fe[2]]?MESES[+fe[2]]+" ":""}${fe[1]}</span>`:""})()}</div>
  ${(c.p||[]).filter(q=>q[9]&&q[9].includes(i)&&catCo(q)==="cumbre").map(q=>{const kq=coKey(c,q[0],"cumbre"),sq=MARKS[kq]||"";return `<div class="mkblock"><span>${esc(q[0])}</span><span class="mk" data-key="${esc(kq)}"><button data-mk="hecha" aria-pressed="${sq==="hecha"}" title="Subida">✓ Subida</button><button data-mk="quiero" aria-pressed="${sq==="quiero"}" title="Quiero subir">★ Quiero subir</button></span></div>`}).join("")}
  <div class="mkblock rmk"><span>Esta ruta</span><span class="mk" data-key="${esc(key)}"><button data-mk="hecha" aria-pressed="${st==="hecha"}" title="Hecha">✓ Hecha</button><button data-mk="quiero" aria-pressed="${st==="quiero"}" title="Quiero hacerla">★ Quiero hacerla</button></span></div>
  ${(km||de||dif)?`<div class="ficha">${km?`<div><b>${esc(km)}</b><span>Distancia</span></div>`:""}${deN?`<div><b>+${esc(deN)} m</b><span>Desnivel</span></div>`:""}${dif?`<div><b>${esc(cap1(dif))}</b><span>Dificultad</span></div>`:""}</div>`:""}
  <div class="topacts"><button class="btn primary" data-cofol>▶ Seguir</button><button class="btn ghost" data-cosave>☆ Guardar en Mis tracks</button><button class="btn ghost" data-coshare>📤 Compartir</button></div>
  <div class="actions">${blog?`<a class="btn primary" href="${esc(blog)}" target="_blank" rel="noopener">Leer en ${c.id==="c2"?"el blog":esc(c.n)}</a>`:""}${wl?`<a class="btn ${blog?"ghost":"primary"}" href="${esc(wl)}" target="_blank" rel="noopener">Ver en Wikiloc</a>`:""}<a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&destination=${ini[0]},${ini[1]}" target="_blank" rel="noopener">Cómo llegar a la salida</a></div>`;
  sheet._cor={c,i};if(window.showTrack)showTrack(null);nodes.classed("sel",false);sheet.hidden=false;sheet.scrollTop=0;
  if(TRCO){TRCO.remove();TRCO=null}
  lin1(c,i).then(ll=>{if(!ll||ll.length<2){flyTo(ini[0],ini[1]);return}
    pintaCo(c,[ll],[n],null,keep);if(TRCO)TRCO.__i=c.id+":"+i;
    if(sheet._cor&&sheet._cor.c===c&&sheet._cor.i===i)extraR(c,i,ll)})}
/* desde las listas: al mapa con el track entero a la vista y una pastilla abajo para abrir la ficha (como «Ver en el mapa» de las del grupo) */
function coPill(c,i){let el=document.getElementById("copill");if(!c){if(el)el.hidden=true;return}
  if(!el){el=document.createElement("div");el.id="copill";el.className="trkpill";document.getElementById("v-mapa").appendChild(el);
    el.addEventListener("click",e=>{const k=el._k;if(!k)return;if(e.target.closest("[data-px]")){el.hidden=true;if(TRCO){TRCO.remove();TRCO=null}return}abrirR(k.c,k.i,true)})}
  const r=c.r[i],deN=(/(\d[\d.]*)/.exec(r[4])||[])[1];el._k={c,i};el.style.borderColor=c.c;
  el.innerHTML=`<button class="pn"><b>${esc(r[0])}</b><span style="color:${c.c}">${[r[3],deN?"+"+deN+" m":""].filter(Boolean).map(esc).join(" · ")}${r[3]||deN?" · ":""}ver la ficha</span></button><button class="x" data-px aria-label="Quitar el recorrido">×</button>`;el.hidden=false}
function verR(c,i){const r=c.r[i];sheet.hidden=true;sheet.classList.remove("full");sheet._cor=null;if(window.showTrack)showTrack(null);{const tp=document.getElementById("trkpill");if(tp)tp.hidden=true}
  if(TRCO){TRCO.remove();TRCO=null}coPill(c,i);map.invalidateSize();
  lin1(c,i).then(ll=>{if(!ll||ll.length<2){flyTo(r[8][0],r[8][1]);return}
    pintaCo(c,[ll],[r[0]],null,true);TRCO.__i=c.id+":"+i;
    map.fitBounds(L.latLngBounds(ll.map(q=>[q[0],q[1]])),{paddingTopLeft:[24,110],paddingBottomRight:[24,90],maxZoom:15,animate:false})})}
/* lo mismo que la ficha de una ruta del grupo: tiempo, perfil y GPX, sus cumbres y otras rutas por la zona */
function gxDe(ll){const cum=[0];for(let j=1;j<ll.length;j++)cum.push(cum[j-1]+map.distance([ll[j-1][0],ll[j-1][1]],[ll[j][0],ll[j][1]]));
  const E=ll.map(q=>q[2]),has=E.filter(e=>e!=null).length>=.8*E.length;const g={km:Math.round(cum[cum.length-1]/100)/10,up:0,pf:[],mx:null,mn:null,st:[ll[0][0],ll[0][1]],ln:ll};
  if(!has)return g;let last=E.find(e=>e!=null);for(let j=0;j<E.length;j++){if(E[j]==null)E[j]=last;else last=E[j]}
  const sm=E.map((e,j)=>{const w=E.slice(Math.max(0,j-2),j+3);return w.reduce((a,b)=>a+b,0)/w.length});let ref=sm[0],up=0,dn=0;
  for(const e of sm){if(e-ref>=4){up+=e-ref;ref=e}else if(ref-e>=4){dn+=ref-e;ref=e}}
  g.up=Math.round(up/10)*10;g.dn=Math.round(dn/10)*10;   // 15 dic 2026: también la bajada (BertoXuan)
g.mx=Math.round(Math.max(...E));g.mn=Math.round(Math.min(...E));
  const T=cum[cum.length-1];let j=0;for(let k=0;k<=100;k++){const t=T*k/100;while(j<cum.length-1&&Math.abs(cum[j+1]-t)<=Math.abs(cum[j]-t))j++;g.pf.push([Math.round(cum[j]/10)/100,Math.round(E[j])])}
  return g}
let GXR=null;   // 4 dic 2026: antes GXC, que chocaba con la lista GXC de más abajo: el perfil de las rutas de colaboradores no movía el punto en el mapa
function extraR(c,i,ll){const r=c.r[i],g=gxDe(ll);GXR={c,i,g};
  if(window.FRUTA&&sheet.querySelector(".fru")){FRUTA.track(c,i,ll,g);return}
  let hi=ll[0];if(g.mx!=null)for(const q of ll)if(q[2]!=null&&q[2]>(hi[2]??-1e9))hi=q;
  const az=typeof aemetZone==="function"?aemetZone(hi[0],hi[1]):null,alt=g.mx!=null?Math.round(hi[2]):"";
  const fmt=n=>Number(n).toLocaleString("es-ES");
  const cum=(c.p||[]).filter(p=>p[9]&&p[9].includes(i)).map(p=>COLX.byP(p)).filter(Boolean);
  const RU=COLX.rut?COLX.rut():[],me=COLX.rutaItem(c,i);
  const ng=(typeof nearestRoutes==="function"?nearestRoutes(r[8][0],r[8][1],3,-1):[]).filter(x=>x.d<25);
  const nc=RU.filter(x=>x!==me&&x.lat!=null).map(x=>({r:x,d:km({lat:r[8][0],lon:r[8][1]},x)})).filter(x=>x.d<25).sort((a,b)=>a.d-b.d).slice(0,3);
  sheet.insertAdjacentHTML("beforeend",`
  <div class="sec"><h3>El tiempo</h3><p class="note" style="margin-bottom:6px">Previsión para el punto más alto del track${alt?" ("+fmt(alt)+" m)":""}.</p>
  <div class="actions" style="margin-top:0"><a class="btn ghost" href="https://www.meteoblue.com/es/tiempo/semana/${hi[0].toFixed(3)}N${hi[1].toFixed(3)}E${alt}_Europe%2FMadrid" target="_blank" rel="noopener">☁ Previsión en el punto (Meteoblue)</a>${az?`<a class="btn ghost" href="https://www.aemet.es/es/eltiempo/prediccion/montana?w=&p=${az[0]}" target="_blank" rel="noopener">AEMET montaña · ${az[1]}</a>`:""}</div></div>
  <div class="sec"><h3>Perfil del recorrido</h3>${g.pf.length&&typeof profSVG==="function"?profSVG(g):""}<p class="note" style="margin:4px 0 8px">Según su track: ${fmtKm(g.km)}${g.pf.length?" · +"+fmt(g.up)+" m de subida"+(g.dn!=null?" · −"+fmt(g.dn)+" m de bajada":"")+" · punto más alto "+fmt(g.mx)+" m":""}.</p>
  <div class="actions" style="margin-top:0"><button class="btn primary" data-cogpx>⬇ Descargar GPX</button><a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&destination=${ll[0][0]},${ll[0][1]}" target="_blank" rel="noopener">🚗 Cómo llegar al inicio</a></div></div>
  ${cum.length?`<div class="sec"><h3>${cum.length===1?"Cumbre":"Cumbres"} de esta ruta</h3><div class="rows">${cum.map(x=>COLX.rrow(x)).join("")}</div></div>`:""}
  ${(ng.length||nc.length)?`<div class="near"><h3>Otras rutas por la zona</h3><div class="rows">${ng.map(x=>rowHTML(x.r,x.d.toFixed(0)+" km")).join("")}${nc.map(x=>COLX.rrow(x.r,x.d.toFixed(0)+" km")).join("")}</div></div>`:""}`)}
/* 11 dic 2026: también desde «Otras opciones» de la ficha nueva (ahí no siempre hay GXR: se coge la ruta abierta, sheet._cor) */
sheet.addEventListener("click",e=>{if(!e.target.closest("[data-cogpx]"))return;const k=GXR||sheet._cor;if(!k)return;const{c,i}=k;
  COLX.ln(c,i).then(ll=>{if(!ll||ll.length<2){toast("No tengo el track de esta ruta");return}dlCo(c,i,ll)})});
function dlCo(c,i,ll){const n=c.r[i][0],x=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const gpx=`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="${x(c.n)}" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>${x(n)}</name></metadata><trk><name>${x(n)}</name><trkseg>\n${ll.map(p=>`<trkpt lat="${p[0]}" lon="${p[1]}">${p[2]!=null?`<ele>${p[2]}</ele>`:""}</trkpt>`).join("\n")}\n</trkseg></trk></gpx>`;
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([gpx],{type:"application/gpx+xml"}));a.download=(String(n).replace(/^[^|]*\|\s*/,"").replace(/[\\/:*?"<>|]+/g," ").replace(/\s+/g," ").trim().slice(0,80)||"track")+".gpx";document.body.appendChild(a);a.click();
  if(!(window.GPX_CARPETA&&GPX_CARPETA()))toast("Descargado «"+a.download+"» en la carpeta Descargas del móvil");setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000)}
sheet.addEventListener("click",e=>{if(e.target.closest("[data-trcox]"))sheet._cor=null});   // el track se queda en el mapa hasta tocar otro punto, como en las del grupo
// ▶ Seguir y ☆ Guardar en Mis tracks, como con las rutas del grupo
sheet.addEventListener("click",e=>{const k=sheet._cor;if(!k)return;
  const fol=e.target.closest("[data-cofol]"),sav=e.target.closest("[data-cosave]");if(!fol&&!sav)return;
  const r=k.c.r[k.i],kmN=parseFloat(String(r[3]).replace(",","."))||null;
  lin1(k.c,k.i).then(ll=>{if(!ll||ll.length<2){toast("No tengo el track de esta ruta");return}
    if(fol){if(TRCO){TRCO.remove();TRCO=null}if(window.SEGUIR)SEGUIR.start({u:"tmp",ti:r[0],bu:r[7]||"",gx:{ln:ll,km:kmN}},false);return}
    const go=()=>{const M=window.MISPUNTOS;if(!M||!M.saveTracks){toast("No se ha podido guardar");return}
      if(M.tracks().some(t=>t.n===r[0]&&t.src!=="co")){toast("Ese track ya lo tenías en Mis cosas");return}
      const o={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),n:r[0],km:kmN,pts:ll.map(q=>q.slice()),src:"gpx",f:new Date().toISOString()};
      if(M.desn)M.desn(o);M.saveTracks([...M.tracks(),o]);toast("Track guardado en Mis cosas")};
    if(window.cuentaOk&&!cuentaOk(go,"tracks"))return;go()})});
map.on("click",()=>{});
function coMarks(m){const el=m.getElement();if(!el)return;const v=MARKS[m.__k],on=(v==="hecha"&&LAY.mh)||(v==="quiero"&&LAY.mq);el.classList.toggle("mk-h",v==="hecha"&&LAY.mh);el.classList.toggle("mk-q",v==="quiero"&&LAY.mq);const off=(!!LAY.solo||!!LOFF[m.__g])&&!on;el.classList.toggle("co-off",off);const tt=m.getTooltip();if(tt)tt.setOpacity(off?0:1)}
// capa apagada: solo se ven sus puntos marcados (✓/★), como en las del grupo
const LOFF={};const marcados=gid=>(LAY.mh||LAY.mq)&&(MKG[gid]||[]).some(m=>{const v=MARKS[m.__k];return(v==="hecha"&&LAY.mh)||(v==="quiero"&&LAY.mq)});
const quiere=(c,k)=>{const key=`co_${c.id}_${k}`;LOFF[c.id+"_"+k]=!LAY[key]&&k!=="t";return!window.FOLONLY&&(!!LAY[key]||(k!=="t"&&marcados(c.id+"_"+k)))};
{const orig=window.refreshMarks;if(orig)window.refreshMarks=function(){orig.apply(this,arguments);if(CO.some(c=>KC(c).some(([k])=>{const g=G[c.id+"_"+k];return g&&quiere(c,k)!==map.hasLayer(g)})))sync();for(const m of LBL)coMarks(m)}}
// los nombres, como los del grupo: solo con el mapa cerca
const enRetoC=m=>{try{if(!window.RETOSDE||!window.COLX)return false;const x=COLX.byP(m.__p);return !!(x&&RETOSDE(x,x.k==="cumbre"?"cumbres":"lugares").length)}catch(e){return false}};   // 24 nov 2026: 🏆
function lbls(){const z=map.getZoom();for(const m of LBL){if(m.__oc){if(m.getTooltip())m.unbindTooltip();continue}const on=z>=(m.__cum?13:14)||(m.__dest&&z>=10); // nov 2026: antes 12 para todo
  if(!m._map){if(m.getTooltip())m.unbindTooltip();continue}if(on&&!m.getTooltip())m.bindTooltip((enRetoC(m)?'<span class="lrt" title="En un reto">🏆</span>':"")+esc(m.__n),{permanent:true,direction:"right",offset:[10,0],className:"lbl co"+(m.__cum?" cum":"")+(m.__dest?" dst":""),interactive:false});const te=on&&m.getTooltip()&&m.getTooltip().getElement();if(te)te.style.setProperty("--cc",m.__c);else if(!on&&m.getTooltip())m.unbindTooltip()}}
function sync(){if(!__listo)return;for(const c of CO)for(const[k]of KC(c)){const key=`co_${c.id}_${k}`,on=quiere(c,k),g=G[c.id+"_"+k];
    if(on&&k==="t")pintaTracks(c);
    if(on&&!map.hasLayer(g))g.addTo(map);else if(!on&&map.hasLayer(g))g.remove();
    const b=document.querySelector(`[data-lay="${key}"]`);if(b)b.setAttribute("aria-pressed",!!LAY[key])}
  cull();if(window.capasSum)capasSum();salidas()}
// como los puntos del grupo: solo se dibujan los que caen en pantalla (y un margen); el mapa va igual de fluido con más colaboradores
function cull(){if(window.AGRUPAR&&AGRUPAR.activo&&AGRUPAR.activo()){lbls();AGRUPAR.luego();return}if(!window.AGRUPAR&&map.getZoom()<12)return;   /* 18 dic 2026: igual que cullMarks */const b=map.getBounds().pad(.35);for(const gid in MKG){const g=G[gid];if(!map.hasLayer(g))continue;
  for(const m of MKG[gid]){const inb=b.contains(m.getLatLng())&&!tapado(m);if(inb&&!g.hasLayer(m))g.addLayer(m);else if(!inb&&g.hasLayer(m))g.removeLayer(m)}}lbls()}
map.on("moveend",cull);
// 24 nov 2026: para agrupar.js (mapa lejos): sus puntos, si se verían (como coMarks/co-off y tapado) y cómo ponerlos/quitarlos
window.COAGR={cull};COAGR.agr=()=>{const o=[];if(window.FOLONLY)return o;for(const gid in MKG){const g=G[gid];if(!map.hasLayer(g))continue;
  for(const m of MKG[gid])o.push({m,col:1,vis:()=>{if(tapado(m))return false;const v=MARKS[m.__k],on=(v==="hecha"&&LAY.mh)||(v==="quiero"&&LAY.mq);return !((!!LAY.solo||!!LOFF[m.__g])&&!on)},
    add:()=>{if(!g.hasLayer(m))g.addLayer(m)},del:()=>{if(g.hasLayer(m))g.removeLayer(m)}})}return o};
map.on("zoomend",lbls);
document.querySelector(".legend").addEventListener("click",()=>setTimeout(()=>{sync();for(const m of LBL)coMarks(m)},0));
/* 19 dic: setTimeout(sync,0) va ahora al final */

/* ---------- también en las pestañas Cumbres y Lugares (y en sus buscadores) ---------- */
await __pausa();if(typeof PEAKS!=="undefined"&&typeof SPOTS!=="undefined"){
document.head.insertAdjacentHTML("beforeend",`<style>
.crow.src-g{background:rgba(195,38,46,.09);box-shadow:inset 5px 0 0 #c3262e}
.crow.src-co{background:color-mix(in srgb,var(--cc) 20%,transparent);box-shadow:inset 5px 0 0 var(--cc)}
.crow.both{background:rgba(123,94,167,.2)}
.crow .cosrc{font-style:normal;font-weight:800}
.crow .cosrc.dos{color:#7b5ea7}
.chip .dot{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:5px;vertical-align:-1px}
</style>`);
const EXTRA=[["aloja","Alojamientos"],["pueblo","Pueblos con encanto"],["activo","Turismo activo"],["area","Áreas recreativas"]];
const ALL=[],PAR={};
// zona de un punto: la del punto del grupo o la ruta de colaborador más cercana (9 nov 2026: antes, lejos de lo vuestro salía «Asturias», p. ej. el Monte Pindo)
const RREG=[];for(const c of CO)for(const r of c.r||[])if(r[8]&&r[1])RREG.push({lat:r[8][0],lon:r[8][1],r:r[1]});
// 23 nov 2026: puntos del grupo que no están en PEAKS/SPOTS porque otro del grupo se llama igual (dos «Peña Blanca»): también se comparan
const GXC=[],GXS=[];{const ya=new Set(PEAKS.concat(SPOTS).filter(x=>!x.co).map(x=>x.i));P.forEach((p,i)=>{if(p.x||ya.has(i))return;(p.t==="cumbre"?GXC:GXS).push(Object.assign({},p,{i}))})}
// 23 nov 2026: búsqueda por casillas de 0,25° (antes recorría todos los puntos para cada uno); solo cuenta lo que hay a menos de 0,2° / 0,5°
const REJ=l=>{const m=new Map();l.forEach((q,i)=>{const k=Math.floor(q.lat*4)*4096+Math.floor(q.lon*4);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(i)});return m};
const RJP=REJ(P),RJR=REJ(RREG);
const cerca=(l,m,la,lo,R)=>{let b=null,bd=1e9,bi=1e9;const ry=Math.ceil(R*4),rx=Math.ceil(R*4/.73),y0=Math.floor(la*4),x0=Math.floor(lo*4);
  for(let y=y0-ry;y<=y0+ry;y++)for(let x=x0-rx;x<=x0+rx;x++){const a=m.get(y*4096+x);if(!a)continue;
    for(const i of a){const q=l[i],d=(q.lat-la)**2+((q.lon-lo)*.73)**2;if(d<bd||(d===bd&&i<bi)){bd=d;b=q;bi=i}}}return[b,bd]};
// 2 dic 2026: la zona (concejo/comarca) de cada punto se calcula la primera vez que se pide (listas, búsqueda), no al arrancar
const zonaPerezosa=it=>Object.defineProperty(it,"r",{configurable:true,enumerable:true,
  get(){const v=regAt(this.lat,this.lon);Object.defineProperty(this,"r",{value:v,writable:true,enumerable:true,configurable:true});return v},
  set(v){Object.defineProperty(this,"r",{value:v,writable:true,enumerable:true,configurable:true})}});
const RGC=new Map();   // 2 dic 2026: zona ya calculada para ese sitio (a ~100 m)
const regAt=(la,lo)=>{const ck=la.toFixed(3)+","+lo.toFixed(3);if(RGC.has(ck))return RGC.get(ck);const v=regAt0(la,lo);RGC.set(ck,v);return v};
const regAt0=(la,lo)=>{let[b,bd]=cerca(P,RJP,la,lo,.2);
  let[c,cd]=cerca(RREG,RJR,la,lo,.5);
  if(b&&bd<.04&&bd<=cd)return String(b.r).split(" / ")[0];if(c&&cd<.25)return String(c.r).split(" / ")[0];if(b&&bd<.04)return String(b.r).split(" / ")[0];return ""};
const kmd=(a,b)=>Math.hypot(a.lat-b.lat,(a.lon-b.lon)*.73)*111;
// 23 nov 2026: nombres que son el mismo sitio escritos distinto (asturiano/castellano, una palabra genérica de más, una letra):
// Cantu Limpou = Canto Limpou, Saltu del Caleyu = Salto del caleyo, Peña Mayor = Pico Peñamayor, Séu Cananda = Sedo Cananda,
// Peña Reonda = Peña Redonda, Peña Llabres (Cabeza Brañueta) = Cabeza Brañueta. Solo entre puntos a menos de 600 m y del mismo tipo.
const GENW=/^(pico|picu|picos|pena|penas|penes|cantu|canto|alto|altu|cuetu|cueto|torre|torres|sedo|seu|cueva|cova|lago|lagos|lagu|laguna|lagunas|llaguna|brana|branas|majada|mayada|hayedo|fayeu|fayedo|faedo|foz|cascada|cascadas|salto|saltu|senda|ruta|camin|camino|sierra|collado|collau|pasada|pasa|texedal|tejeda|tejedal|bosque|pozo|ibon|ibones|mirador|canal|monte|puerto|ermita|fuente|fonte|de|del|la|las|el|los|l|d|y|a|al|por|desde|circular|en)$/,ARTW=/^(de|del|la|las|el|los|l|d|y|a|al|en)$/;
const nucW=(n,re)=>nk(n).replace(/[^a-z0-9 ]+/g," ").split(/\s+/).filter(w=>w&&!re.test(w)).map(w=>w.replace(/ll/g,"y").replace(/x/g,"j").replace(/u$/,"o")).join("");
const NUCM=new Map(),nucs=n=>NUCM.get(n)||(NUCM.set(n,nucs0(n)),NUCM.get(n)),nucs0=n=>{const o=new Set();for(const a of [n,...n.split(/[()\/]|\s[-–]\s/)])for(const re of [GENW,ARTW]){const x=nucW(a,re);if(x.length>=3)o.add(x)}return[...o]};
const levN=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
const mismoN=(a,b)=>{const B=nucs(b);return nucs(a).some(x=>B.includes(x))};
const pareN=(a,b)=>{const A=nucs(a),B=nucs(b);for(const x of A)for(const y of B){if(x===y)return true;const L=Math.max(x.length,y.length);if(L>=6&&1-levN(x,y)/L>=.8)return true}return false};
const sig=n=>new Set(nk(n).split(" ").filter(w=>w.length>=4&&!/^(pico|pena|picu|ruta|senda|desde|circular|braña|brana|playa|mirador|cascada|bosque|cueva)$/.test(w)));
const GRC=PEAKS.filter(x=>!x.co).concat(GXC),GRS=SPOTS.filter(x=>!x.co).concat(GXS),VGC=VEC(GRC),VGS=VEC(GRS);
await __pausa();for(const c of CO)for(const p of c.p){const k=catCo(p),cum=k==="cumbre";
  const it={c:p[0],a:cum?altCo(p[0],p[3]):null,lat:p[1],lon:p[2],co:c,ci:ALL.length,pp:p,k};zonaPerezosa(it);
  if(!cum)it.cat=k;
  // ¿lo tenéis también en el grupo? mismo nombre, o muy cerca y con una palabra del nombre en común
  // 29 nov 2026: o el mismo nombre quitando lo genérico hasta 1,5 km (Cerru l'Tombu = Cerro Tombu a 660 m; Bosque = Hayedo de Purupintu a 1 km)
  const lista=cum?PEAKS:SPOTS,sw=sig(it.c);
  const GR=cum?GRC:GRS;for(const gi of (cum?VGC:VGS)(it.lat,it.lon)){const g=GR[gi];const d=kmd(g,it);if(d>=3)continue;   // 23 nov 2026: solo los del grupo de alrededor (mismo orden y resultado)
    // (dos cimas a menos de 150 m son la misma aunque el nombre vaya en asturiano: Penubina = Peña Ubiña)
    const mm=d<1&&MISMA(g.c,it.c);
    if(!mm&&distintas(g.c,it.c)&&!(d<.6&&mismoN(g.c,it.c)))continue;
    if(mm||(nk(g.c)===nk(it.c)&&d<3)||(d<(cum?.35:.25)&&[...sig(g.c)].some(w=>sw.has(w)))||(cum&&d<.15)||(d<.6&&pareN(g.c,it.c))||(d<1.5&&mismoN(g.c,it.c)&&(cum||(catOf(g.c)===catOf(it.c)&&!/senda|ruta/.test(catOf(it.c)+" "+nk(it.c).split(" ")[0]))))){it.both="grupo";it.par=g;g.both=g.both||c.n;(PAR[g.i]=PAR[g.i]||[]).push(it);if(!it.a&&g.a)it.a=g.a;break}}
  ALL.push(it);lista.push(it)}
for(const c of CO)(c.r||[]).forEach((r,i)=>{ALL.push({c:r[0],r:r[1],lat:r[8][0],lon:r[8][1],co:c,ci:ALL.length,rr:i,k:icoR(r),a:null})});
// 12 nov 2026: en Explorar, UNA fila por cumbre o lugar aunque esté en varios blogs (la del grupo si la tenéis; si no, la del primer colaborador)
// 17 nov 2026: la misma cumbre o lugar en dos capas del MISMO blog (Camudando: Techos y Montes Cimeros) → una sola fila (la primera)
{const by={};for(const x of ALL){if(!x.co||!x.pp)continue;const k=x.co.id+"|"+x.k+"|"+nk(x.c);const L=by[k]||(by[k]=[]);
   const g=L.find(y=>kmd(y,x)<.3);if(g){x.dup=g;x.mismo=1;if(!g.a&&x.a)g.a=x.a;if(!g.par&&x.par)g.par=x.par}else L.push(x)}}
{const cos=ALL.filter(x=>x.co&&x.pp&&!x.par&&!x.mismo),VC=VEC(cos);
 for(let i=0;i<cos.length;i++){const it=cos[i],cum=it.k==="cumbre",sw=sig(it.c);
   for(const j of VC(it.lat,it.lon,i)){const g=cos[j];if(g.dup||(g.k==="cumbre")!==cum)continue;const d=kmd(g,it);if(d>=3||g.co===it.co)continue;const mm=d<1&&MISMA(g.c,it.c);if(!mm&&distintas(g.c,it.c)&&!(d<.6&&mismoN(g.c,it.c)))continue;
     if(mm||(nk(g.c)===nk(it.c)&&d<3)||(d<(cum?.35:.25)&&[...sig(g.c)].some(w=>sw.has(w)))||(cum&&d<.15)||(d<.6&&pareN(g.c,it.c))){it.dup=g;(g.mates=g.mates||[]).push(it);g.both=g.both||it.co.n;if(!g.a&&it.a)g.a=it.a;break}}}}
// ⭐ destacadas: la estrella vale para la cumbre aunque se vea con el icono de otro blog (la del grupo o la del primer colaborador)
if(typeof esDest==="function")for(const x of ALL){if(!x.pp||x.k!=="cumbre"||!esDest(x.co.id,x.c))continue;x.dest=1;
  if(x.par){const gi=x.par.i;x.par.dest=1;if(!P[gi].dest){P[gi].dest=1;if(window.MKdest)MKdest(gi)}}
  if(x.dup){x.dup.dest=1;const m=(MKG[x.dup.co.id+"_c"]||[]).find(m=>m.__p===x.dup.pp);if(m)setDestM(m)}}
// y al revés: si el grupo la tiene destacada, también la fila del colaborador que la tiene
for(const x of ALL)if(x.par&&P[x.par.i]&&P[x.par.i].dest)x.dest=1;
const GRPO={n:"Los de las Claras",c:"#c3262e",id:"grupo"};
// 18 nov 2026: en la lista salen también los blogs que no tienen el punto pero sí una ruta que sube a esa cumbre (como en su ficha)
const pzKeys=p=>{const ks=[],ck=x=>{if(x&&x.co&&x.pp){const j=x.co.p.indexOf(x.pp);if(j>=0)ks.push(x.co.id+":"+j)}};
  if(p.co){ck(p);for(const m of p.mates||[])ck(m)}else{ks.push("g"+p.i);for(const m of PAR[p.i]||[]){ck(m);for(const n of m.mates||[])ck(n)}}return ks};
const conRuta=(p,v)=>{if(p.k&&p.k!=="cumbre")return v;const ks=pzKeys(p);
  const GZ=(typeof DATA!=="undefined"&&DATA.pz)||{};if(!v.some(x=>x.id==="grupo")&&ks.some(k=>(GZ[k]||[]).length))v.push(GRPO);
  for(const c of CO)if(!v.some(x=>x.id===c.id)&&ks.some(k=>((c.pz||{})[k]||[]).length))v.push(c);return v};
const duenos=p=>{if(p.co){const v=[p.co];for(const m of p.mates||[])if(!v.includes(m.co))v.push(m.co);return conRuta(p,v)}
  const v=[GRPO];for(const m of PAR[p.i]||[])if(!v.some(x=>x.id===m.co.id))v.push(m.co);return conRuta(p,v)};
PEAKS.sort((a,b)=>(b.a||0)-(a.a||0));SPOTS.sort((a,b)=>a.c.localeCompare(b.c,"es"));
// los que coinciden, juntos: el del colaborador justo debajo del vuestro
await __pausa();for(const L of [PEAKS,SPOTS]){const pares=L.filter(x=>x.par);for(const x of pares)L.splice(L.indexOf(x),1);for(const x of pares){const j=L.indexOf(x.par);L.splice(j<0?L.length:j+1,0,x)}}
window.COLX={
  cos:()=>CO,   // 18 nov: lista de colaboradores (corregir.js)
  cats:()=>CATS.concat(EXTRA),
  ok(p,C){const o=C.o||"todas";
    if(o==="grupo")return !p.co;
    if(o.startsWith("co_")){const id=o.slice(3);if(p.co)return p.co.id===id&&!p.par&&!p.mismo;return (PAR[p.i]||[]).some(m=>m.co.id===id)}
    if(p.par||p.dup)return false;   // ya sale en la fila de la otra
    return o==="todas"||(o==="dos"&&duenos(p).length>1)},
  oculto:p=>!!(p.par||p.dup),
  chips(kind,C){const o=C.o||"todas";const ops=[["todas","Todos",""],["grupo","Los de las Claras","#c3262e"],...CO.map(c=>["co_"+c.id,c.n,c.c]),["dos","En varios blogs","#7b5ea7"]];
    return `<div class="chips" data-k="${kind}" data-grp="o">${ops.map(([v,l,col])=>`<button class="chip" data-v="${v}" aria-pressed="${o===v}">${col?`<span class="dot" style="background:${col}"></span>`:""}${esc(l)}</button>`).join("")}</div>`},
  cls:p=>(p.co?` src-co${p.both?" both":""}" style="--cc:${p.co.c}`:` src-g${p.both?" both":""}`),
  ico:(p,kind)=>`<svg class="ico2" viewBox="-12 -12 24 24" aria-hidden="true" style="border-radius:50%;box-shadow:0 0 0 2.5px ${p.co.c}"><use href="#ic-${p.k}" x="-12" y="-12" width="24" height="24"/></svg>`,
  // 9 nov 2026: cada fila dice solo de quién es (sin «También en…»)
  src:p=>duenos(p).map(c=>`<em class="cosrc" style="color:${c.c}">${esc(c.n)}</em>`).join(" · ")+" · ",   // 12 nov 2026: todos los blogs que la tienen
  open(ci){const it=ALL[ci];if(!it)return;if(it.rr!=null){if(typeof ovCloseAll==="function")ovCloseAll();if(typeof showView==="function")showView("mapa");setTimeout(()=>verR(it.co,it.rr),80);return}if(typeof ovCloseAll==="function")ovCloseAll();if(typeof showView==="function")showView("mapa");setTimeout(()=>{abrirCum(it.co,it.pp,it.k);try{flyTo(it.lat,it.lon,64)}catch(e){}},80)}};   // 25 nov 2026: y lleva el mapa al punto (zoom 14)
/* ---------- también en la pestaña Rutas: sus puntos que son rutas (capas de rutas o con «Distancia:») ---------- */
document.head.insertAdjacentHTML("beforeend",`<style>
#list .row.src-co{background:color-mix(in srgb,var(--cc) 16%,transparent);box-shadow:inset 5px 0 0 var(--cc)}
#list .row .cosrc{font-style:normal;font-weight:800}
.rsrc{margin:4px 0 10px}
</style>`);
// 16 nov 2026: dificultad de los colaboradores al mismo nivel que la del blog (b baja, m moderada, a alta) para el filtro
//  Wikiloc: Fácil / Moderado / Difícil, Muy difícil · MIDE a-b-c-d: d = esfuerzo (1-2 baja, 3 moderada, 4-5 alta)
function nivelCo(s){s=String(s||"");const m=/MIDE\s*\d\s*-\s*\d\s*-\s*\d\s*-\s*(\d)/i.exec(s);if(m){const e=+m[1];return e<=2?"b":e===3?"m":e===4?"a":"x"}
  const n=norm(s);if(/muy dificil|muy alta/.test(n))return"x";if(/dificil|^alta/.test(n))return"a";if(/moder/.test(n))return"m";if(/facil|^baja/.test(n))return"b";return""}   // 18 nov: «Muy alta» aparte; también Baja/Moderada/Alta/Muy alta (correcciones a mano)
// 23 nov 2026: blogs sin la fecha en la dirección (WordPress de Al filo de lo improbable): el año viene aparte (c.fy = {enlace: año}), sin mes
const fyCo=(c,u)=>{const y=u&&c&&c.fy&&c.fy[u];return y?[0,y,""]:null};
// 23 nov 2026: correcciones a mano de una entrada de blog sin track (c.bo = {enlace: {n, f, di, oc, o}}; lo pone el robot)
const boCo=(c,u)=>(u&&c&&c.bo&&c.bo[u])||null;COLX.bo=boCo;COLX.nivel=nivelCo;COLX.repinta=()=>{if(TRCO&&PCO&&PCO[1].length===1){const k=TRCO.__i;pintaCo(PCO[0],PCO[1],PCO[2],PCO[3],true);TRCO.__i=k}};   // 27 nov: para el punto de color de la dificultad en las entradas sin track (fichas2.js)
const feBo=(c,u)=>{const b=boCo(c,u),m=b&&b.f&&/^(\d{4})-(\d{2})/.exec(b.f);return m?[0,m[1],m[2]]:null};COLX.feBo=feBo;
const RUT=[];
for(const it of ALL){if(it.rr!=null){const r=it.co.r[it.rr],dm=(/(\d[\d.]*)/.exec(r[4])||[])[1];const fe=/^(\d{4})(?:-(\d{2}))?/.exec(r[10]||"");RUT.push(Object.assign(Object.create(it),{cox:1,p:[],y:fe?+fe[1]:null,m:fe&&fe[2]?+fe[2]:null,gx:1,iv:/raqueta|nieve|invern/i.test(r[2]+" "+r[0])?1:0,nivd:nivelCo(r[5]),km:r[3]?r[3].replace(/\s*km/i," km"):"",de:dm?"+"+dm+" m":"",txt:norm(r[0]+" "+r[1]+" "+r[2])}));continue}
  const p=it.pp;if(!(/RUTA/i.test(p[7]||"")||/distancia\s*:/i.test(limpia(p[3]))))continue;
  if((p[9]||[]).some(i=>/^b:/.test(String(((it.co.r||[])[i]||[])[11]||""))))continue;   // 23 nov 2026: esa entrada ya es ruta con track (subido al corregirla)
  const[F]=ficha(p[3]),dm=/\/(20\d\d)\/(\d\d)\//.exec(p[4]||"")||fyCo(it.co,p[4]);
  RUT.push(Object.assign(Object.create(it),{cox:1,p:[],y:dm?+dm[1]:null,m:dm&&dm[2]?+dm[2]:null,nivd:nivelCo(F.dif),dl:F.dif||"",km:(/(\d+(?:[.,]\d+)?)\s*km/i.exec(F.km||"")||[])[1]?(/(\d+(?:[.,]\d+)?)\s*km/i.exec(F.km)[1].replace(".",",")+" km"):"",de:(/(\d[\d.]*)\s*m/i.exec(F.de||"")||[])[1]?"+"+(/(\d[\d.]*)\s*m/i.exec(F.de)[1])+" m":"",txt:norm(p[0]+" "+it.r+" "+limpia(p[3]))}))}
// 17 nov 2026: colaboradores sin capa de rutas (Camudando'l camín): cada entrada de su blog enlazada en sus cumbres sale también en Rutas (sin track;
//  al tocarla se abre la ficha de esa cumbre, que ya enseña la entrada como ruta). Una sola fila por entrada; las que ya son ruta suya no se repiten.
{const vistos=new Set(RUT.map(x=>x.pp&&x.pp[4]).concat(ALL.filter(x=>x.rr!=null).map(x=>x.co.r[x.rr][7])).filter(Boolean));
 for(const it of ALL){if(it.rr!=null||!it.pp||!it.co||((it.co.k||[]).includes("r")&&!it.co.kb))continue;const p=it.pp,u=p[4]||"",bo=boCo(it.co,u),dm=feBo(it.co,u)||/\/(20\d\d)\/(\d\d)\//.exec(u)||fyCo(it.co,u);if(!dm||vistos.has(u)||(bo&&bo.oc))continue;vistos.add(u);
   const t=(bo&&bo.n)||((it.co.bt||{})[u]||"").replace(/^[^:]{3,60}:\s*/,m=>norm(m).includes(norm(it.co.n).slice(0,6))?"":m).trim()||it.c;
   RUT.push(Object.assign(Object.create(it),{cox:1,blogco:1,c:t,p:[],y:+dm[1],m:dm[2]?+dm[2]:null,km:"",de:"",...(bo&&bo.di?{dl:bo.di,nivd:nivelCo(bo.di)}:{}),txt:norm(t+" "+it.c+" "+(it.r||""))}))}}
COLX.rsrc="todas";
COLX.isRuta=ci=>RUT.some(x=>x.ci===ci);
COLX.rutasCo=()=>ALL.filter(x=>x.rr!=null);
/* 📤 Compartir una ruta de un colaborador: texto con nombre, km, desnivel y de quién es + enlace que la abre en la app */
sheet.addEventListener("click",async e=>{if(!e.target.closest("[data-coshare]")||!sheet._cor)return;const{c,i}=sheet._cor,r=c.r[i];
  const deN=(/(\d[\d.]*)/.exec(r[4])||[])[1],nums=[r[3],deN?"+"+deN+" m":""].filter(Boolean).join(" · ");
  // 5 dic 2026: el nombre va solo con letras, números y guiones (sin %20, %7C…): algunos móviles y WhatsApp estropeaban el enlace
  const url=APPURL+"#co="+c.id+"!"+slugEnl(r[0]).slice(0,80),title=r[0];
  const text="🏔️ "+r[0]+(nums?" · "+nums:"")+"\nRuta de "+c.n+(r[7]?"\n📖 "+r[7]:"")+"\n🗺 Ábrela en Andariega:";
  try{if(navigator.share){await navigator.share({title,text,url});return}}catch(er){if(er&&er.name==="AbortError")return}
  try{await navigator.clipboard.writeText(text+"\n"+url);toast("Enlace copiado. Pégalo en WhatsApp.")}catch(er){window.open("https://wa.me/?text="+encodeURIComponent(text+"\n"+url),"_blank","noopener")}});
/* abrir un enlace compartido #co=<colaborador>!<nombre de la ruta> */
function slugEnl(t){return norm(String(t||"")).replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")}
// 5 dic 2026: se compara sin espacios ni signos (vale para los enlaces viejos con %20 y los nuevos con guiones), deshaciendo la
// codificación aunque venga doble, y si el nombre llega cortado se busca la ruta que empieza igual. Si aun así no aparece, se avisa al administrador (🐞 Fallos)
function abrirEnlaceCo(){const h=location.hash||"";if(!/^#co=/i.test(h))return;let raw=h.slice(4);
  for(let n=0;n<3&&/%[0-9a-f]{2}/i.test(raw);n++)try{raw=decodeURIComponent(raw)}catch(er){break}
  const k=raw.search(/[!|]/);if(k<0)return;
  const id=raw.slice(0,k).trim().toLowerCase(),q=slugEnl(raw.slice(k+1)).replace(/-/g,"");try{history.replaceState(null,"",location.pathname+location.search)}catch(er){}
  const c=CO.find(x=>x.id===id);let i=-1;
  if(c&&c.r&&q){const S=c.r.map(r=>slugEnl(r[0]).replace(/-/g,""));i=S.findIndex(x=>x===q||x.slice(0,q.length)===q&&q.length>=70);
    if(i<0&&q.length>=10){let best=-1,bl=0;S.forEach((x,j)=>{if(x.startsWith(q)||q.startsWith(x)){const l=Math.min(x.length,q.length);if(l>bl){bl=l;best=j}}});i=best}}
  if(i<0){toast("No encuentro esa ruta en la app");if(window.DIAG&&DIAG.envia)DIAG.envia("enlace","no encuentro la ruta del enlace","#co="+h.slice(4,160),"colaboradores: "+CO.map(x=>x.id+":"+(x.r?x.r.length:"-")).join(" "));return}
  if(typeof ovCloseAll==="function")ovCloseAll();if(typeof showView==="function")showView("mapa");setTimeout(()=>verR(c,i),300)}
addEventListener("hashchange",abrirEnlaceCo);setTimeout(abrirEnlaceCo,400);
COLX.rut=()=>RUT;
/* 30 nov 2026 (Jonathan): SALIDAS JUNTAS. Las rutas (del grupo con «Rutas (salida)» y de los colaboradores) que empiezan a menos
   de 150 m se juntan en un solo icono con el número («3»); al acercar, «3 rutas · Pueblo»; al tocarlo, la lista abajo. Desde zoom 10
   (por debajo ya agrupa agrupar.js). Los iconos sueltos de esas rutas se esconden (clase rsoc) y no llevan nombre. */
document.head.insertAdjacentHTML("beforeend",`<style>.rsoc{display:none!important}
.salj{position:relative}.salj svg{position:absolute;left:-15px;top:-15px;width:30px;height:30px;border-radius:50%;box-shadow:0 0 0 3px #1f2a24,0 2px 6px rgba(0,0,0,.35);background:#fff}
.salj b{position:absolute;left:8px;top:-22px;min-width:22px;height:22px;padding:0 5px;border-radius:11px;background:#1f2a24;color:#fff;font:800 13px/22px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff}</style>`);
let SGL=null;const SALOC=[],SALG=[],SMK=[];
// 30 nov 2026 (2): los grupos se calculan una vez por combinación de capas encendidas y se guardan (en el ordenador iba lento al acercar)
const SCACHE={};
function salidas(){try{
  if(SGL){SGL.remove();SGL=null}SMK.length=0;for(const m of SALOC){m.__oc=false;if(m._icon)m._icon.classList.remove("rsoc")}SALOC.length=0;SALG.length=0;
  if(map.getZoom()<10)return
  const rg=window.RSALG&&RSALG(),act=CO.filter(c=>{const g=G[c.id+"_r"];return g&&map.hasLayer(g)}).map(c=>c.id),conG=!!(rg&&map.hasLayer(rg)),key=act.join(",")+"|"+conG;
  let C=SCACHE[key];
  if(!C){const ms=[];for(const c of CO)if(act.includes(c.id))for(const m of MKG[c.id+"_r"]||[])ms.push({m,co:c,i:m.__ri});
    if(conG)rg.eachLayer(m=>ms.push({m,g:m.__r}));
    const cel={},K=(la,lo)=>Math.floor(la/.002)+"|"+Math.floor(lo/.0027),gr=[];
    for(const x of ms){const ll=x.m.getLatLng();let dest=null;const a=Math.floor(ll.lat/.002),b=Math.floor(ll.lng/.0027);
      for(let i=-1;i<=1&&!dest;i++)for(let j=-1;j<=1&&!dest;j++)for(const g of cel[(a+i)+"|"+(b+j)]||[])if(map.distance(g.c,ll)<150){dest=g;break}
      if(dest)dest.l.push(x);else{const g={c:ll,l:[x]};gr.push(g);(cel[K(ll.lat,ll.lng)] ||= []).push(g)}}
    C={gs:[],mks:[]};
    for(const g of gr){if(g.l.length<2)continue;C.gs.push(g);
      const n=g.l.length,pu=typeof nearestTown==="function"?nearestTown(g.c.lat,g.c.lng):null;g.t=n+" rutas"+(pu?" · "+pu:"");
      const mk=L.marker(g.c,{icon:L.divIcon({className:"salj",html:`<svg viewBox="-12 -12 24 24"><use href="#ic-senda" x="-12" y="-12" width="24" height="24"/></svg><b>${n}</b>`,iconSize:[0,0]}),title:g.t,riseOnHover:true,zIndexOffset:-40});
      mk.on("click",e=>{L.DomEvent.stopPropagation(e);if(typeof nearMode!=="undefined"&&nearMode){nearAt(g.c.lat,g.c.lng);return}listaSal(g)});mk.__sg=g;C.mks.push(mk)}
    SCACHE[key]=C}
  for(const g of C.gs){SALG.push(g);for(const x of g.l){x.m.__oc=true;SALOC.push(x.m);if(x.m._icon)x.m._icon.classList.add("rsoc");if(x.m.getTooltip())x.m.unbindTooltip()}}
  SMK.push(...C.mks);SGL=L.layerGroup().addTo(map);salLbl()}catch(e){console.warn("salidas",e)}}
function salLbl(){if(!SGL)return;const on=map.getZoom()>=14,b=map.getBounds().pad(.2),bc=map.getBounds().pad(.35);
  for(const m of SMK){const d=bc.contains(m.getLatLng());if(d&&!SGL.hasLayer(m))SGL.addLayer(m);else if(!d&&SGL.hasLayer(m))SGL.removeLayer(m)}   // solo los de la pantalla
  SGL.eachLayer(m=>{const ve=on&&b.contains(m.getLatLng());if(ve&&!m.getTooltip())m.bindTooltip(esc(m.__sg.t),{permanent:true,direction:"right",offset:[16,0],className:"lbl",interactive:false});else if(!ve&&m.getTooltip())m.unbindTooltip()})}
function listaSal(g){const fil=g.l.map(x=>{if(x.g!=null){const r=R[x.g];return{y:r.y||0,h:rowHTML(r,"")}}const it=COLX.rutaItem(x.co,x.i);return it?{y:it.y||0,h:COLX.rrow(it)}:null}).filter(Boolean).sort((a,b)=>b.y-a.y);
  sheet.classList.remove("full");sheet._cor=null;
  sheet.innerHTML=`<div class="grab"></div><div class="sheet-head"><h2>${g.l.length} rutas salen de aquí</h2><button class="x" aria-label="Cerrar" data-close>×</button></div>
   <p class="note">${g.t.includes(" · ")?"Cerca de "+esc(g.t.split(" · ")[1])+". ":""}Toca la que quieras ver.</p><div class="rows fpt-rutas">${fil.map(x=>x.h).join("")}</div>`;
  sheet.hidden=false;sheet.scrollTop=0}
map.on("zoomend",()=>{const z=map.getZoom(),was=salidas.z;salidas.z=z;if(was==null||(was<10)!==(z<10))salidas();else salLbl()});
map.on("moveend",salLbl);
window.SALJ=salidas;
COLX.rutaItem=(c,i)=>RUT.find(x=>x.rr===i&&x.co===c);
// nov 2026 · cumbres compartidas: todos los que tienen la misma cumbre (grupo y colaboradores), para la ficha única
COLX.coKey=(c,n)=>coKey(c,n,"cumbre");COLX.coKeyK=coKey;COLX.abrirRuta=ci=>{const it=ALL[ci];if(!it)return false;if(it.rr==null)return false;abrirR(it.co,it.rr);return true};COLX.alt=p=>altCo(p[0],p[3]);
COLX.ficha=d=>ficha(d);   // datos (km, desnivel, duración, dificultad) que vienen en la descripción de su punto
COLX.cumDe=gi=>{const ms=CUMM.filter(m=>{const g=grpDe(m)||(m.__sup&&grpDe(m.__sup));return g&&g.i===gi});const out=new Set(ms);for(const m of ms)grupoDe(m).forEach(x=>out.add(x));return[...out].map(m=>({c:m.__co,p:m.__p}))};
COLX.cumCo=p=>{const m=CUMM.find(x=>x.__p===p);if(!m)return{gi:null,ms:[]};const set=[m,...grupoDe(m)];const g=set.map(grpDe).find(Boolean);return{gi:g?g.i:null,ms:set.map(x=>({c:x.__co,p:x.__p}))}};
COLX.rKey=x=>rKeyCo(x.co,x.c);
const BYP=new Map();COLX.byP=p=>{if(!BYP.size)for(const x of ALL)if(x.pp&&!BYP.has(x.pp))BYP.set(x.pp,x);return BYP.get(p)};   // 23 nov 2026: antes recorría todos los puntos cada vez
COLX.todo=()=>ALL;
// 18 nov 2026: nombres de todos los blogs que tienen esa cumbre o lugar (para el buscador del mapa); deG = punto del grupo por su índice en P
COLX.de=p=>duenos(p).map(c=>c.n);COLX.deG=i=>duenos({i}).map(c=>c.n);
COLX.pasan=k=>{const v=[];for(const c of CO)for(const i of ((c.pz||{})[k]||[]))v.push({c,i});return v};   // 10 nov 2026: rutas que pasan por una cumbre (las calcula build_pwa.py)
COLX.ln=(c,i)=>lin1(c,i);
COLX.findPt=(n,lat,lon)=>{const k=norm(n);let b=-1,bd=.4;for(const x of ALL){if(!x.pp||norm(x.c)!==k)continue;const d=km({lat,lon},x);if(d<bd){bd=d;b=x.ci}}return b};
COLX.trkOf=k=>GXR&&GXR.c===k.c&&GXR.i===k.i?{ln:GXR.g.ln,km:GXR.g.km}:null;
// en la ficha de una ruta del grupo: «También en <colaborador>» con su tarjeta
COLX.also=r=>{const v=[];for(const i of r.p||[])for(const it of PAR[i]||[])if(!v.includes(it))v.push(it);if(!v.length)return "";
  const by={};for(const it of v)(by[it.co.n] ||= []).push(it);
  return Object.entries(by).map(([n,l])=>`<div class="sec"><h3>También en ${esc(n)}</h3><div class="rows">${l.map(it=>COLX.rrow(RUT.find(x=>Object.getPrototypeOf(x)===it)||Object.assign(Object.create(it),{y:null,km:"",de:""}))).join("")}</div></div>`).join("")};
COLX.rchips=()=>{const o=COLX.rsrc;const ops=[["todas","Todas",""],["grupo","Los de las Claras","#c3262e"],...CO.map(c=>["co_"+c.id,c.n,c.c])];
  return `<div class="chips rsrc">${ops.map(([v,l,col])=>`<button class="chip" data-rsrc="${v}" aria-pressed="${o===v}">${col?`<span class="dot" style="background:${col}"></span>`:""}${esc(l)}</button>`).join("")}</div>`};
COLX.routes=(q,limpio)=>{const o=COLX.rsrc;
  const c=(o==="grupo"||!limpio)?[]:RUT.filter(x=>(o==="todas"||o==="co_"+x.co.id)&&(!q||x.txt.includes(q))&&(!window.RFOK||RFOK(x)));
  return {c,hideG:o!=="todas"&&o!=="grupo"}};
COLX.near=(lat,lon)=>F.reg==="todas"&&!nExtra()&&!F.wz?RUT.filter(x=>!window.RFOK||RFOK(x)).map(x=>({r:x,d:km({lat,lon},x)})):[];
// 20 nov 2026: «🧵 Track» en la fila si la ruta no tiene entrada de blog (como en su ficha)
COLX.rrow=(x,extra)=>{const de=x.de?(/^\+/.test(x.de)?x.de:"+"+x.de):"",dn=x.rr!=null&&x.co.dn&&x.co.dn[x.rr]?"−"+x.co.dn[x.rr]+" m":"",nums=[x.km,de,dn].filter(Boolean).join(" · ");   /* 18 dic 2026: bajada (la calcula build_pwa.py) */
  const fo=x.pp?x.pp[5]:(x.rr!=null?x.co.r[x.rr][9]:"");
  return `<button class="row src-co" style="--cc:${x.co.c}" data-cor="${x.ci}">${fo?`<img class="thumb" src="${esc(fo)}" alt="" loading="lazy">`:`<span style="display:grid;place-items:center;width:56px;flex:none">${COLX.ico(x)}</span>`}<div class="t"><b>${esc(x.c)}</b><span>${x.rr!=null&&!x.co.r[x.rr][7]?`<em class="trktag" style="font-style:normal;font-weight:800;font-size:.85em;color:#7b2cbf;background:#f1e8fb;border-radius:6px;padding:0 5px;margin-right:4px" title="Solo el recorrido, sin reportaje en el blog">🧵 Track</em>`:""}<em class="cosrc" style="color:${x.co.c}">${esc(x.co.n)}</em> · ${typeof difTag==="function"?difTag(x):""}${x.y?(x.m?MESES[x.m]+" ":"")+x.y:"Sin fecha"} · ${esc(x.r)}${extra?" · "+esc(extra):""}</span></div><span class="alt">${String(nums).split(" · ").map(x=>`<i>${esc(x)}</i>`).join("")}</span></button>`};
// 2 dic 2026: las listas se repintan en otro turno, para no alargar el atasco al llegar los datos de los colaboradores
setTimeout(()=>{if(typeof renderList==="function")renderList();renderCols()},0)}
if(window.LISTAS)LISTAS.render();__listo=true;setTimeout(sync,0);   /* 19 dic: sync() al final, cuando ya está todo montado */
}).catch(e=>console.error("colaboradores",e))})();

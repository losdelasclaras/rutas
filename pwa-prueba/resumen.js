/* ---------- Mis cosas › Resumen: cumbres subidas, por zonas y alturas, techos de concejo, lugares, mis puntos y tracks ---------- */
(function(){
const box=document.createElement("div");box.className="mpbox";box.id="resbox";box.hidden=true;document.body.appendChild(box);
document.head.insertAdjacentHTML("beforeend",`<style>
#resbox .big{display:flex;align-items:baseline;gap:8px;margin:2px 0 4px}#resbox .big b{font-size:40px;line-height:1;font-family:var(--f-display)}#resbox .big span{color:var(--muted);font-weight:600}
#resbox .bar{height:9px;border-radius:5px;background:#e9ece6;overflow:hidden;margin:4px 0 2px}#resbox .bar i{display:block;height:100%;background:var(--moss,#2a7a3b)}
#resbox h3{font-size:15px;margin:16px 0 6px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
#resbox .rw{margin:8px 0}#resbox .rw .t{display:flex;justify-content:space-between;font-weight:600;font-size:14.5px}#resbox .rw .t small{color:var(--muted);font-weight:600}
#resbox .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px}#resbox .cards div{border:1px solid var(--edge);border-radius:12px;padding:10px 6px;text-align:center}
#resbox .cards b{display:block;font-size:22px}#resbox .cards small{color:var(--muted);font-weight:600;font-size:12.5px}
#resbox .chips2{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#resbox .chips2 span{border:1px solid var(--edge);border-radius:999px;padding:4px 10px;font-size:13px;background:var(--card)}
</style>`);
const ck=p=>p.co?"@"+p.co.id:"",key=p=>"c:"+norm(p.c)+ck(p),lkey=p=>"l:"+norm(p.c)+ck(p);
const fila=(t,a,b)=>`<div class="rw"><div class="t"><span>${t}</span><small>${a} de ${b}</small></div><div class="bar"><i style="width:${b?(a/b*100).toFixed(1):0}%"></i></div></div>`;
// 1 dic 2026 (Jonathan): Mis números = solo lo HECHO. Nada de «quiero», nada de zonas, techos ni tracks guardados.
function render(){if(box.hidden)return;
  const C=PEAKS,hechas=UNICAS(C.filter(p=>MARKS[key(p)]==="hecha"),p=>p).map(g=>g.x);
  const B=[["Más de 2.000 m",p=>p.a>=2000],["De 1.500 a 2.000 m",p=>p.a>=1500&&p.a<2000],["Menos de 1.500 m",p=>!(p.a>=1500)]].map(([n,f])=>[n,hechas.filter(f).length]);
  const alta=hechas.slice().sort((a,b)=>(b.a||0)-(a.a||0))[0];
  const lv=UNICAS(SPOTS.filter(p=>MARKS[lkey(p)]==="hecha"),p=>p,1).length;
  box.innerHTML=`<h2>📊 Mis números</h2>${anio()}
  <h3>Desde siempre</h3>
  <p class="note" style="margin-top:0">Lo que tienes marcado ✓ en las cumbres y lugares de los blogs (en el mapa o en Explorar).</p>
  <div class="big"><b>${hechas.length}</b><span>${hechas.length===1?"cumbre subida":"cumbres subidas"}</span></div>
  ${alta?`<p class="note">⛰️ La más alta: <b>${esc(alta.c)}</b> (${(alta.a||0).toLocaleString("es-ES")} m)</p>`:""}
  ${hechas.length?`<div class="cards">${B.map(([n,v])=>`<div><b>${v}</b><small>${n}</small></div>`).join("")}</div>`:""}
  <div class="big" style="margin-top:16px"><b>${lv}</b><span>${lv===1?"lugar visitado":"lugares visitados"}</span></div>`}
/* 1 dic 2026 · «Mis números del año» = un cuentakilómetros de lo GRABADO con la app (la única fecha fiable).
   Cada grabación nueva suma una entrada (km, desnivel, techo y las cumbres que el usuario confirma); si luego borra el track,
   la entrada se queda: lo andado, andado está. Va con la cuenta (doc «contador»).
   Al guardar una grabación: «Has pasado por… ¿las marco como subidas?» (cimas a menos de 100 m del recorrido). */
let AN=new Date().getFullYear();
const M_=window.MISPUNTOS,ptsDe=t=>{try{return(M_&&M_.ptsOf?M_.ptsOf(t):t.pts)||null}catch(e){return t.pts||null}};
const RC=120;   // a cuántos metros de la cima cuenta como pisada
const TC=new Map();   // cumbres que pisa cada track (caché por track)
function pisa(t,cs,rad){const p=ptsDe(t);if(!p||p.length<2)return[];const ck=t.id+"|"+p.length+"|"+rad;if(TC.has(ck))return TC.get(ck);
  let a=90,b=-90,c=180,d=-180;for(const q of p){if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<c)c=q[1];if(q[1]>d)d=q[1]}
  const r2=rad*rad,out=[];for(const s of cs){if(s.lat==null||s.lat<a-.003||s.lat>b+.003||s.lon<c-.004||s.lon>d+.004)continue;const kx=Math.cos(s.lat*Math.PI/180);
    for(const q of p){const dy=(q[0]-s.lat)*111320,dx=(q[1]-s.lon)*111320*kx;if(dx*dx+dy*dy<r2){out.push(s);break}}}
  // la misma cima en dos blogs (a menos de 150 m) cuenta una vez; gana el nombre del grupo
  const o=[];for(const s of out.sort((x,y)=>(!!x.co-!!y.co)||((y.a||0)-(x.a||0))))if(!o.some(q=>{const dy=(q.lat-s.lat)*111320,dx=(q.lon-s.lon)*111320*Math.cos(s.lat*Math.PI/180);return dx*dx+dy*dy<22500}))o.push(s);
  TC.set(ck,o);return o}
window.CIMAS={pts:t=>ptsDe(t),de:t=>pisa(t,PEAKS,RC),pregunta:t=>pregunta(t,true)};
/* 27 dic 2026 (BertoXuan: el Fuentes, 2021 m, salía con 1970 m de máxima): el relieve redondea las cimas afiladas hacia abajo.
   Altura máxima = la del barómetro calibrado si la hay (t.bmx), si no la del relieve; y si la cumbre más alta que has pisado
   llega a menos de 40 m de eso (o lo pasa), la de la cumbre, que es la buena. El desnivel no se toca. */
/* 27 dic 2026 · PRUEBA (solo en rutas/prueba/): altura del IGN (MDT05, LiDAR, un punto cada 5 m) en los puntos más altos del track.
   Se piden cuadraditos de ~250 m alrededor de las 3 cimas del recorrido; se prueban dos servicios del IGN y se apunta en el informe
   de fallos cuál contesta (o por qué no), cuánto tarda y qué altura da. Si da algo, «Altura máxima» usa esa (t.igm), salvo cumbre pisada. */
const IGNP={};
function cimas3(P){const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+dd(P[i-1],P[i]));const id=P.map((_,i)=>i).filter(i=>P[i][2]!=null).sort((a,b)=>P[b][2]-P[a][2]),out=[];
  for(const i of id){if(out.every(j=>Math.abs(D[j]-D[i])>400))out.push(i);if(out.length>=3)break}return out.map(i=>P[i])}
function dd(a,b){const k=Math.cos(a[0]*Math.PI/180)*111320,x=(b[1]-a[1])*k,y=(b[0]-a[0])*110540;return Math.sqrt(x*x+y*y)}
function asc(txt){const L=txt.trim().split(/\r?\n/),H={};let i=0;for(;i<L.length;i++){const m=L[i].trim().match(/^([a-zA-Z_]+)\s+(-?[\d.eE+-]+)$/);if(!m)break;H[m[1].toLowerCase()]=+m[2]}
  const nc=H.ncols,nr=H.nrows,cs=H.cellsize||H.dx,x0=H.xllcorner??H.xllcenter,y0=H.yllcorner??H.yllcenter,nd=H.nodata_value;if(!nc||!nr||!cs)throw new Error("asc sin cabecera: "+txt.slice(0,80));
  const v=L.slice(i).join(" ").trim().split(/\s+/).map(Number);return{nc,nr,at:(r,c)=>{const x=v[r*nc+c];return x===nd?null:x},lon:c=>x0+(c+.5)*cs,lat:r=>y0+(nr-r-.5)*(H.dy||cs)}}
function cjson(j){const ax=j.domain.axes,X=ax.x||ax.Long||ax.lon,Y=ax.y||ax.Lat||ax.lat,k=Object.keys(j.ranges)[0],R=j.ranges[k],v=R.values,an=R.axisNames||["y","x"];
  const nx=X.num,ny=Y.num,xs=c=>X.start+(X.stop-X.start)*(nx>1?c/(nx-1):0),ys=r=>Y.start+(Y.stop-Y.start)*(ny>1?r/(ny-1):0);
  return{nc:nx,nr:ny,at:(r,c)=>{const x=an[0]==="y"||an[0]==="Lat"?v[r*nx+c]:v[c*ny+r];return x==null?null:x},lon:xs,lat:ys}}
async function pideIGN(la,lo){const dla=.0011,dlo=.0015,b=[lo-dlo,la-dla,lo+dlo,la+dla];
  const U=[["wcs1",`https://servicios.idee.es/wcs-inspire/mdt?service=WCS&version=1.0.0&request=GetCoverage&coverage=Elevacion4258_5&crs=EPSG:4258&bbox=${b.join(",")}&resx=0.00005&resy=0.00005&format=application/asc`,"asc"],
           ["wcs1b",`https://servicios.idee.es/wcs-inspire/mdt?service=WCS&version=1.0.0&request=GetCoverage&coverage=Elevacion4258_5&crs=EPSG:4326&bbox=${b.join(",")}&width=60&height=50&format=application/asc`,"asc"],
           ["api",`https://api-coverages.idee.es/collections/EL.ElevationGridCoverage_4258_5_PB/coverage?f=json&bbox=${b.join(",")}`,"json"]];
  const err=[];for(const[k,u,f]of U){if(IGNP.mal&&IGNP.mal[k])continue;const t0=performance.now();
    try{const r=await fetch(u,{mode:"cors"});if(!r.ok)throw new Error("HTTP "+r.status);const g=f==="asc"?asc(await r.text()):cjson(await r.json());
      let mx=null;for(let r2=0;r2<g.nr;r2++)for(let c=0;c<g.nc;c++){const z=g.at(r2,c);if(z==null||!isFinite(z))continue;if(dd([la,lo],[g.lat(r2),g.lon(c)])>45)continue;if(mx==null||z>mx)mx=z}
      if(mx==null)throw new Error("sin datos cerca");return{k,mx,ms:Math.round(performance.now()-t0)}}
    catch(e){err.push(k+": "+((e&&e.message)||e).slice(0,90));(IGNP.mal=IGNP.mal||{})[k]=1}}
  throw new Error(err.join(" | "))}
async function ign(t){if(!t||IGNP[t.id])return;IGNP[t.id]=1;try{const P=(window.CIMAS.pts(t)||[]).filter(p=>p&&p[2]!=null);if(P.length<5)return;
    const C=cimas3(P),res=[];for(const p of C){try{res.push([p,await pideIGN(p[0],p[1])])}catch(e){window.DIAG&&DIAG.apunta("IGN","no contesta · "+e.message);return}}
    const top=res.reduce((a,b)=>b[1].mx>a[1].mx?b:a,res[0]);if(!top)return;
    t.igm=Math.round(top[1].mx);window.DIAG&&DIAG.apunta("IGN",`${t.n||""} · ${res.map(([p,r])=>`relieve ${Math.round(p[2])} → IGN ${Math.round(r.mx)} (${r.k}, ${r.ms} ms)`).join(" · ")}`);
    try{window.MISTRACKS&&MISTRACKS.refresh(t.id)}catch(e){}}catch(e){window.DIAG&&DIAG.apunta("IGN","falla · "+(e&&e.message))}}
window.ALTMAX=(t,base)=>{if(t&&t.id&&t.igm==null&&!IGNP[t.id]&&navigator.onLine)setTimeout(()=>ign(t),50);
  let a=t&&t.igm!=null?+t.igm:t&&t.bmx!=null?+t.bmx:(base!=null&&isFinite(base)?+base:null);
  try{let top=null;for(const c of(window.CIMAS.de(t)||[]))if(c&&c.a!=null&&(top==null||c.a>top))top=+c.a;if(top!=null&&(a==null||top>=a-40))a=top}catch(e){}
  return a==null?null:Math.round(a)};   // para la imagen de la salida (tarjeta.js)
let LASTA=null;
const CK="ldc-cont";let CT=store.get(CK,null),CSY=null;   // {e:{id:{y,km,up,mx,c:[claves],v}}}
const esG=t=>t&&t.src==="grab"&&(t.fh||t.f);
function techo(t,c){if(t.mx!=null)return Math.round(t.mx);const p=ptsDe(t);if(p&&p.length){const z=p.map(q=>q[2]).filter(v=>v!=null&&isFinite(v));if(z.length>p.length*.8)return Math.round(Math.max(...z))}
  const PK=new Map(PEAKS.map(q=>[key(q),q]));const a=(c||[]).map(k=>(PK.get(k)||{}).a).filter(Boolean);return a.length?Math.max(...a):null}
function entrada(t,c){const old=CT.e[t.id]||{},fd=new Date(t.fh||t.f),tm=t.tm&&t.tm.b>t.tm.a?Math.round((t.tm.b-t.tm.a)/1000):null;return{y:+(t.fh||t.f).slice(0,4),m:isNaN(fd)?null:fd.getMonth(),n:t.n||old.n||"",d:tm!=null?tm:old.d!=null?old.d:null,km:+t.km||0,up:t.up!=null?Math.round(t.up):old.up!=null?old.up:null,mx:(m=>m!=null?m:old.mx!=null?old.mx:null)(techo(t,c||old.c)),c:c||old.c||[],v:Date.now()}}
function guardaC(){store.set(CK,CT);if(CSY)CSY()}
// sembrar una vez con las grabaciones que ya hay (las cumbres: las que pisa y ya tenía marcadas ✓)
// (1 dic: las grabaciones de antes de estrenarlo suman todas las cumbres que pisan; no hubo ocasión de preguntar)
function siembra(){CT={e:{},s:2};for(const t of MISPUNTOS.tracks())if(esG(t))CT.e[t.id]=entrada(t,pisa(t,PEAKS,RC).map(key));guardaC()}
function migra(){if(!CT||CT.s>=2)return;for(const t of MISPUNTOS.tracks()){const e=esG(t)&&CT.e[t.id];if(e)e.c=[...new Set([...(e.c||[]),...pisa(t,PEAKS,RC).map(key)])]}CT.s=2;guardaC()}
// mantener al día: grabaciones nuevas (llegadas de otro aparato: sin preguntar) y desnivel/techo que se afinan después
function repasa(nuevas){if(!CT)return;let c=0;const preg=[];
  for(const t of MISPUNTOS.tracks()){if(!esG(t))continue;const e=CT.e[t.id];
    if(!e){CT.e[t.id]=entrada(t,[]);c++;if(nuevas&&Date.now()-new Date(t.fh||t.f)<2*864e5)preg.push(t);continue}
    const m=techo(t,e.c);if((t.up!=null&&Math.round(t.up)!==e.up)||(m!=null&&m!==e.mx)||(+t.km||0)!==e.km||e.m==null||(t.n&&t.n!==e.n)){CT.e[t.id]=entrada(t);c++}}
  if(c){guardaC();if(!box.hidden)render()}
  if(preg.length)setTimeout(()=>pregunta(preg[preg.length-1]),900)}
/* 13 dic 2026: la fecha en que se hizo el track (para los retos con fechas): la hora del GPX, la de «Lo he hecho» o la de la grabación */
function fechaDe(t){try{if(t.tm&&t.tm.a)return new Date(t.tm.a).toISOString().slice(0,10);if(t.fh)return String(t.fh).slice(0,10);if(t.src==="grab"&&t.f)return new Date(t.f).toISOString().slice(0,10)}catch(e){}return""}
function pregunta(t,aMano){const cs=pisa(t,PEAKS,RC);if(!cs.length){if(aMano)toast("Este track no pasa por ninguna cumbre de la app");return}
  const d=document.createElement("div");d.className="cimpreg";
  d.innerHTML=`<div role="dialog" aria-label="Cumbres de tu grabación"><h3>🏔️ Has pasado por ${cs.length===1?"una cumbre":cs.length+" cumbres"}</h3><p>¿La${cs.length===1?"":"s"} marco como subida${cs.length===1?"":"s"}? Quita la que no pisaste.</p>
  ${cs.map((p,i)=>`<label><input type="checkbox" data-ci="${i}" checked> <span><b>${esc(p.c)}</b>${p.a?` · ${nf(p.a)} m`:""}${MARKS[key(p)]==="hecha"?` <small>(ya la tenías ✓)</small>`:""}</span></label>`).join("")}
  <div class="bt"><button class="pri" data-cok>✓ Marcar</button><button data-cno>Ahora no</button></div>
  ${window.TARJETA?`<button class="cish" data-cok data-csh>📤 Marcar y compartir la salida</button>`:""}</div>`;
  document.body.appendChild(d);
  d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-cno]")){d.remove();return}
    if(!e.target.closest("[data-cok]"))return;const ok=[...d.querySelectorAll("[data-ci]")].filter(x=>x.checked).map(x=>cs[+x.dataset.ci]);
    let m=0;for(const p of ok){const k=key(p);if(MARKS[k]!=="hecha"){MARKS[k]="hecha";m++}}if(m){saveMarks();try{renderCols()}catch(e){}if(typeof refreshMarks==="function")refreshMarks()}
    let nr=0;try{if(ok.length&&window.RETOS&&RETOS.deTrack)nr=RETOS.deTrack(ok.map(key),fechaDe(t))}catch(e){}
    if(CT&&CT.e[t.id]){CT.e[t.id].c=ok.map(key);CT.e[t.id].v=Date.now();guardaC()}
    d.remove();if(e.target.closest("[data-csh]")&&(window.INFORME||window.TARJETA)){if(window.INFORME)INFORME.hacer(t);else TARJETA.salida(t,ok);   /* 16 dic 2026: comparte el informe */if(!box.hidden)render();return}toast(ok.length?`${ok.length===1?"Cumbre marcada":ok.length+" cumbres marcadas"} ✓${nr&&nr.length?" · cuenta"+(nr.length===1?" en el reto «"+nr[0]+"»":" en "+nr.length+" retos"):""}`:"Sin marcar");if(!box.hidden)render()})}
// 13 dic 2026: botón «🏔️ Pasa por N cumbres» en la ficha de cualquier track de Mis cosas
document.addEventListener("click",e=>{const b=e.target.closest("[data-mtcim]");if(!b)return;const t=MISPUNTOS.tracks().find(x=>String(x.id)===b.dataset.mtcim);if(t)pregunta(t,true)});
setTimeout(()=>{try{if(!CT)siembra();else{migra();repasa(false)}}catch(e){}},1500);
{const st=M_.saveTracks;M_.saveTracks=function(){const r=st.apply(this,arguments);try{if(!CT)siembra();else repasa(true)}catch(e){}return r}
 const se=M_.set;if(se)M_.set=function(){const r=se.apply(this,arguments);try{if(CT)repasa(false)}catch(e){}return r}}
// con cuenta: se juntan los contadores de todos los aparatos (por grabación, gana la entrada más reciente)
window.CONTADOR={conecta(ref,fs,unsub){const junta=v=>{if(!CT)CT={e:{}};let c=0;for(const id in (v&&v.e)||{}){const a=CT.e[id],b=v.e[id];const n=!a||(b.v||0)>(a.v||0)?Object.assign({},b):a,u=[...new Set([...(a&&a.c)||[],...b.c||[]])];if(n!==a||u.length!==(a.c||[]).length){n.c=u;CT.e[id]=n;c++}}if(v&&v.s>=2&&CT.s!==2){CT.s=2;c++}if(c){store.set(CK,CT);if(!box.hidden)render()}return c};
  const sube=()=>fs.setDoc(ref("contador"),{j:JSON.stringify(CT),t:Date.now()}).catch(()=>{});
  fs.getDoc(ref("contador")).then(d=>{const v=d&&d.exists()?JSON.parse(d.data().j||"{}"):{e:{}};junta(v);if(!CT)siembra();else migra();if(JSON.stringify(v)!==JSON.stringify(CT))sube()}).catch(()=>{});
  unsub.push(fs.onSnapshot(ref("contador"),s=>{if(s.metadata.hasPendingWrites||!s.exists())return;try{junta(JSON.parse(s.data().j||"{}"))}catch(e){}}));
  let tm=0;CSY=()=>{clearTimeout(tm);tm=setTimeout(sube,1000)};unsub.push(()=>{CSY=null})}};
const nf=n=>Math.round(n).toLocaleString("es-ES");
// 1 dic 2026 (ideas de los colaboradores): Total · por años · por meses, con gráfico de barras (km) y récords.
let MESX=null;   // mes elegido (0-11) dentro del año; null = todo el año
const MESES_=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"],MESL=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const hmT=sg=>`${Math.floor(sg/3600)} h ${String(Math.round(sg%3600/60)).padStart(2,"0")} min`;
function barras(items,sel,attr){const mx=Math.max(1,...items.map(i=>i.v));
  return`<div class="barras" role="group" aria-label="Kilómetros">${items.map(i=>`<button type="button" ${attr}="${i.k}" aria-pressed="${sel===i.k}" title="${esc(i.t)}: ${nf(i.v)} km"><span class="bv">${i.v?nf(i.v):""}</span><i style="height:${Math.round(i.v/mx*100)}%"></i><small>${i.l}</small></button>`).join("")}</div>`}
function anio(){if(!CT)return"";const E=Object.values(CT.e),ys=[...new Set([new Date().getFullYear(),...E.map(e=>e.y)])].filter(y=>y>1990).sort((a,b)=>b-a);
  if(AN!=="T"&&!ys.includes(AN))AN=ys[0];if(AN==="T")MESX=null;
  const T=E.filter(e=>AN==="T"||(e.y===AN&&(MESX==null||e.m===MESX)));let km=0,up=0,hayUp=false,mx=null;const CS=new Set();
  for(const e of T){km+=e.km||0;if(e.up!=null){up+=e.up;hayUp=true}if(e.mx!=null&&(mx==null||e.mx>mx))mx=e.mx;for(const k of e.c||[])CS.add(k)}
  const PK=new Map();for(const p of PEAKS)PK.set(key(p),p);const cs=UNICAS([...CS].map(k=>PK.get(k)).filter(Boolean),p=>p).map(g=>g.x).sort((a,b)=>(b.a||0)-(a.a||0));
  const alta=cs.find(p=>p.a),ev=up/8848;if(alta&&(mx==null||alta.a>mx))mx=alta.a;
  const tit=AN==="T"?"total":MESX!=null?`${MESL[MESX]} de ${AN}`:String(AN);
  LASTA={y:AN==="T"?"Total":MESX!=null?`${MESL[MESX]} ${AN}`:AN,desde:Math.min(...ys),tit,n:T.length,km,up:hayUp?up:null,cs:cs.length,alta,ev};
  const sel=`<div class="chips2 anios"><button type="button" data-resan="T" aria-pressed="${AN==="T"}">Total</button>${ys.map(a=>`<button type="button" data-resan="${a}" aria-pressed="${a===AN}">${a}</button>`).join("")}</div>`;
  // 1 dic: los meses también como botones (tocar la barra no lo descubría nadie); solo los meses con salidas
  let selM="";if(AN!=="T"){const ms=[...new Set(E.filter(e=>e.y===AN&&e.m!=null).map(e=>e.m))].sort((a,b)=>a-b);
    if(ms.length)selM=`<div class="chips2 anios meses"><button type="button" data-resmes="-1" aria-pressed="${MESX==null}">Todo ${AN}</button>${ms.map(m=>`<button type="button" data-resmes="${m}" aria-pressed="${MESX===m}">${MESL[m].charAt(0).toUpperCase()+MESL[m].slice(1)}</button>`).join("")}</div>`}
  // gráfico: en Total, km por año; en un año, km por mes (toca un mes para ver solo ese)
  let graf="";
  if(AN==="T"){const ya=[...ys].sort((a,b)=>a-b);if(ya.length>1||E.length)graf=barras(ya.map(y=>({k:y,l:String(y),t:String(y),v:E.filter(e=>e.y===y).reduce((s,e)=>s+(e.km||0),0)})),null,"data-resan")}
  else{const EY=E.filter(e=>e.y===AN);if(EY.length)graf=barras(MESES_.map((l,i)=>({k:i,l,t:MESL[i],v:EY.filter(e=>e.m===i).reduce((s,e)=>s+(e.km||0),0)})),MESX,"data-resmes")+`<p class="note" style="font-size:12.5px;margin:2px 0 0">${MESX!=null?`Viendo solo ${MESL[MESX]}.`:"Km por mes."}</p>`}
  // récords del periodo
  const rec=[];const top=(f,ok)=>T.filter(e=>e.n&&ok(e)).sort((a,b)=>f(b)-f(a))[0];
  if(T.length>1){const l=top(e=>e.km||0,e=>e.km>0),d=top(e=>e.d||0,e=>e.d>0),u=top(e=>e.up||0,e=>e.up>0);
    if(l)rec.push(["📏","La más larga",l.n,String(Math.round(l.km*10)/10).replace(".",",")+" km"]);if(d)rec.push(["⏱️","La de más horas",d.n,hmT(d.d)]);if(u)rec.push(["📈","La de más desnivel",u.n,"+"+nf(u.up)+" m"])}
  LASTA.rec=rec;
  // 23 dic 2026: para la tarjeta nueva, km por mes (año), por año (total) o las salidas del mes
  if(AN==="T"){const ya=[...ys].sort((a,b)=>a-b).slice(-12);LASTA.pm=ya.map(y=>({l:"’"+String(y).slice(2),v:E.filter(e=>e.y===y).reduce((s,e)=>s+(e.km||0),0)}))}
  else if(MESX==null){const EY=E.filter(e=>e.y===AN);LASTA.pm=MESES_.map((l,i)=>({l:l.charAt(0).toUpperCase(),v:EY.filter(e=>e.m===i).reduce((s,e)=>s+(e.km||0),0)}))}
  else LASTA.sal=[...T].sort((a,b)=>(b.km||0)-(a.km||0)).map(e=>({n:e.n,km:e.km||0,up:e.up}));
  return`<div class="anio"><div class="anh"><b>📅 Tus números · ${esc(tit)}</b></div>${sel}${selM}${graf}
  ${!T.length?`<p class="note">Aún no has grabado ninguna salida ${AN==="T"?"":MESX!=null?"en "+MESL[MESX]+" de "+AN:"en "+AN}.</p>`:`
  <div class="cards"><div><b>${T.length}</b><small>salida${T.length===1?"":"s"}</small></div><div><b>${nf(km)}</b><small>km</small></div><div><b>${hayUp?nf(up):"—"}</b><small>m de desnivel +</small></div></div>
  <div class="cards c2"><div><b>${cs.length}</b><small>cumbre${cs.length===1?"":"s"}</small></div><div><b>${mx!=null?nf(mx):"—"}</b><small>m, tu punto más alto</small></div></div>
  ${alta?`<p class="note">⛰️ Tu cumbre más alta: <b>${esc(alta.c)}</b> (${nf(alta.a)} m)</p>`:""}
  ${ev>=.5?`<p class="note">🏔️ Has subido el equivalente a <b>${String(Math.round(ev*10)/10).replace(".",",")} Everest</b> desde el nivel del mar</p>`:""}
  ${rec.length?`<div class="recs">${rec.map(r=>`<div><span>${r[0]}</span><div><small>${r[1]}</small><b>${esc(r[2])}</b></div><em>${r[3]}</em></div>`).join("")}</div>`:""}
  ${cs.length?`<details class="cimas"><summary>⛰️ Ver ${cs.length===1?"la cumbre":"las "+cs.length+" cumbres"}</summary><div class="chips2">${cs.map(p=>`<span>⛰️ ${esc(p.c)}${p.a?` · ${nf(p.a)} m`:""}</span>`).join("")}</div></details>`:""}`}
  ${T.length&&window.TARJETA?`<button type="button" class="mpb pri resshare" data-resshare>📤 Compartir ${AN==="T"?"el total":MESX!=null?MESL[MESX]+" como imagen":"mi "+AN+" como imagen"}</button>`:""}
  <p class="note" style="font-size:12.5px">Cuenta lo que grabas con la app, como un cuentakilómetros: aunque borres el track, lo andado se queda. Las cumbres son las que confirmas al guardar la grabación.</p></div>`}
box.addEventListener("click",e=>{if(e.target.closest("[data-resshare]")){if(LASTA&&window.TARJETA)TARJETA.anio(LASTA);return}const m=e.target.closest("[data-resmes]");if(m){const v=+m.dataset.resmes;MESX=v<0||(MESX===v&&m.closest(".barras"))?null:v;render();return}const b=e.target.closest("[data-resan]");if(!b)return;AN=b.dataset.resan==="T"?"T":+b.dataset.resan;MESX=null;render()});
document.head.insertAdjacentHTML("beforeend",`<style>#resbox .anio{border:1px solid var(--edge);border-radius:14px;padding:12px;margin:6px 0 4px;background:var(--card)}#resbox .anh b{font-size:17px}
#resbox .cards.c2{grid-template-columns:repeat(2,1fr)}#resbox details.cimas{margin-top:8px}
#resbox .barras{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;align-items:end;height:150px;margin:12px 0 4px}#resbox .barras button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}
#resbox .barras i{display:block;width:100%;max-width:34px;min-height:3px;background:var(--moss,#2a7a3b);border-radius:6px 6px 2px 2px;opacity:.75}#resbox .barras button[aria-pressed=true] i{opacity:1;background:#c3262e}
#resbox .barras small{font-size:11.5px;font-weight:700;color:var(--muted);margin-top:3px}#resbox .barras .bv{font-size:10.5px;font-weight:700;color:var(--ink);white-space:nowrap}
#resbox .anios.meses{margin-top:6px}#resbox .anios.meses button{font-size:13px;padding:4px 10px}#resbox .lnk{all:unset;cursor:pointer;color:var(--moss,#2a7a3b);font-weight:700;text-decoration:underline}
#resbox .recs{display:grid;gap:6px;margin:10px 0}#resbox .recs>div{display:flex;align-items:center;gap:10px;border:1px solid var(--edge);border-radius:12px;padding:8px 10px}#resbox .recs>div>span{font-size:22px}#resbox .recs>div>div{flex:1;min-width:0}
#resbox .recs small{display:block;color:var(--muted);font-weight:600;font-size:12.5px}#resbox .recs b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#resbox .recs em{font-style:normal;font-weight:800;white-space:nowrap}#resbox details.cimas summary{font-weight:700;cursor:pointer;padding:8px 0;font-size:15px}
.cimpreg{position:fixed;inset:0;z-index:6000;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:16px}.cimpreg>div{background:var(--card,#fff);color:var(--ink);border-radius:16px;padding:18px;max-width:420px;width:100%;max-height:85vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.3)}.cimpreg h3{margin:0 0 6px;font-size:19px}.cimpreg p{margin:0 0 10px;color:var(--muted)}.cimpreg label{display:flex;gap:10px;align-items:center;padding:10px 4px;border-top:1px solid var(--edge);font-size:16px}.cimpreg input{width:22px;height:22px}.cimpreg .bt{display:flex;gap:8px;margin-top:12px}.cimpreg .bt button{flex:1;padding:12px;border-radius:12px;border:1px solid var(--edge);font:inherit;font-weight:700;font-size:16px;background:var(--card,#fff);color:var(--ink);cursor:pointer}.cimpreg .cish{width:100%;margin-top:8px;padding:12px;border-radius:12px;border:1px dashed var(--edge);background:none;font:inherit;font-weight:700;font-size:15.5px;color:var(--ink);cursor:pointer}#resbox .resshare{width:100%;margin:10px 0 2px;padding:12px;font-size:16px}.cimpreg .bt .pri{background:var(--moss,#2a7a3b);color:#fff;border-color:transparent}
#resbox .anios button{border:1px solid var(--edge);border-radius:999px;padding:5px 12px;font:inherit;font-weight:700;font-size:13.5px;background:var(--card);color:var(--ink);cursor:pointer}#resbox .anios button[aria-pressed=true]{background:var(--moss,#2a7a3b);color:#fff;border-color:transparent}</style>`);
/* 1 dic 2026 · la misma cumbre o lugar en dos blogs (a menos de 150 m; los lugares, además, con nombre o tipo parecido) cuenta una vez.
   UNICAS(lista, x=>punto, esLugar) → [{x, also:[duplicados]}], en el orden de la lista; se queda con el del grupo (sin co) si lo hay. */
const d2=(a,b)=>{const dy=(a.lat-b.lat)*111320,dx=(a.lon-b.lon)*111320*Math.cos(a.lat*Math.PI/180);return dx*dx+dy*dy};
const pare=(a,b)=>{const x=norm(a.c),y=norm(b.c);return x===y||x.includes(y)||y.includes(x)||(typeof catOf==="function"&&catOf(a.c)===catOf(b.c))};
window.UNICAS=(arr,get,lug)=>{const idx=new Map(arr.map((x,i)=>[x,i])),o=[];
  for(const x of arr.slice().sort((a,b)=>(!!get(a).co-!!get(b).co)||(idx.get(a)-idx.get(b)))){const p=get(x);
    const g=p.lat!=null&&o.find(y=>{const q=get(y.x);return q.lat!=null&&d2(p,q)<22500&&(!lug||pare(p,q))});if(g)g.also.push(x);else o.push({x,also:[]})}
  return o.sort((a,b)=>idx.get(a.x)-idx.get(b.x))};
window.RESUMEN={box,render};
})();

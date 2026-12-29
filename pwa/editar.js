/* 29 dic 2026 · ✏️ MODIFICAR UN TRACK (solo en el ordenador). Jonathan, tras probar el editor de puntos: «eliminar puntos no lo hace bien,
   es un lío; en cuanto tocas la pantalla se va. Solo tres cosas, bien hechas: QUITAR TRAMO (marcar dónde empieza y dónde acaba), DIVIDIR
   y UNIR». Aquí el track se ve tal cual (sin puntos para arrastrar) y tocar el mapa no añade nada: solo cuenta tocar SOBRE la línea.
   · 🗑 Quitar tramo: tocas el principio y el final en la línea; lo de entre medias sale en gris; «✓ Quitar» lo quita y une lo de antes con
     lo de después. Sirve también para quitar el principio o el final (marcando desde la salida o hasta la llegada).
   · ✂️ Dividir: tocas el punto y «✓ Dividir aquí» → dos tracks nuevos.
   · 🔗 Unir: eliges otro track de Mis cosas y va a continuación (dado la vuelta si queda más cerca así).
   · ↶ Deshacer y 💾 Guardar como copia («… (editado)»): EL ORIGINAL NO SE TOCA. Se conserva la hora de cada punto (Strava) cuando se puede. */
(function(){
const MPI=window.MISPUNTOS;if(!MPI)return;
const tst=m=>{if(typeof toast==="function")toast(m)};
const es=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const dist=(a,b)=>{const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742000*Math.asin(Math.sqrt(x))};
const fkm=m=>(m/1000).toLocaleString("es-ES",{maximumFractionDigits:1})+" km";
document.head.insertAdjacentHTML("beforeend",`<style>
.edp{position:absolute;left:12px;top:64px;z-index:1200;width:330px;max-width:calc(100% - 24px);max-height:calc(100% - 140px);overflow:auto;box-sizing:border-box;background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--edge,#ccc);border-radius:14px;box-shadow:0 6px 22px rgba(0,0,0,.2);padding:12px;font-size:15px}
.edp h3{margin:0 0 4px;font-size:18px;display:flex;gap:6px;align-items:flex-start}.edp h3 span{flex:1}.edp h3 button{border:0;background:none;font-size:24px;cursor:pointer;color:#666;line-height:1}
.edp .edk{color:var(--muted,#666);margin:0 0 10px}
.edp .edh{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:0 0 8px}
.edp button.b{min-height:44px;border:1px solid var(--edge,#ccc);border-radius:10px;background:var(--card,#fff);color:var(--ink,#222);font:inherit;font-weight:700;cursor:pointer;padding:4px 6px}
.edp button.b[aria-pressed=true]{background:#7b2cbf;color:#fff;border-color:#7b2cbf}.edp button.b:disabled{opacity:.4;cursor:default}
.edp .eds{background:#f4effa;border-radius:10px;padding:8px 10px;margin:0 0 8px;line-height:1.35}.edp .eds:empty{display:none}
.edp .edok{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 8px}.edp .edok[hidden],.edp .edl[hidden]{display:none}
.edp .edok .si{background:#c3262e;color:#fff;border-color:#c3262e}
.edp .edl{display:flex;flex-direction:column;gap:6px;max-height:230px;overflow:auto;margin:0 0 8px}.edp .edl button{text-align:left;font-weight:600}
.edp .edf{display:grid;grid-template-columns:1fr 1.6fr;gap:6px}.edp .edf .g{background:#c3262e;color:#fff;border-color:#c3262e}
.leaflet-container.editando{cursor:default}.leaflet-container.editando path.edhit{cursor:crosshair}
</style>`);
let ON=false,T=null,P=null,TI=null,TI0=null,NOM="",W=[],HIST=[],lay=null,panel=null,her=null,sel=[],cambios=0;
const conTi=()=>TI&&TI.length===P.length&&TI0!=null;
function abre(t){if(!t||!t.pts||t.pts.length<2)return;if(ON)cierra(true);if(window.DIBUJAR&&DIBUJAR.on&&DIBUJAR.on())DIBUJAR.cierra(true);
  ON=true;T=t;P=t.pts.filter(x=>x&&isFinite(x[0])&&isFinite(x[1])).map(x=>x.slice());
  TI=t.ti0!=null&&Array.isArray(t.ti)&&t.ti.length===t.pts.length&&P.length===t.pts.length?t.ti.slice():null;TI0=TI?t.ti0:null;NOM=t.n||"Track";W=(t.w||[]).map(w=>({...w}));HIST=[];her=null;sel=[];cambios=0;
  if(typeof showView==="function")showView("mapa");const sh=document.getElementById("sheet");if(sh){sh.hidden=true;sh.classList.remove("full")}
  map.getContainer().classList.add("editando");lay=L.layerGroup().addTo(map);
  panel=document.createElement("div");panel.className="edp";map.getContainer().parentNode.appendChild(panel);
  L.DomEvent.disableClickPropagation(panel);L.DomEvent.disableScrollPropagation(panel);panel.addEventListener("click",clic);
  document.addEventListener("keydown",tecla);pintaPanel();dibuja();
  try{map.fitBounds(L.latLngBounds(P.map(x=>[x[0],x[1]])),{paddingTopLeft:[panel.offsetWidth+40,30],paddingBottomRight:[40,40]})}catch(e){}}
function cierra(forz){if(!ON)return;if(!forz&&cambios&&!confirm("¿Salir sin guardar los cambios? El track original no se toca."))return;
  ON=false;try{map.removeLayer(lay)}catch(e){}lay=null;if(panel)panel.remove();panel=null;map.getContainer().classList.remove("editando");document.removeEventListener("keydown",tecla)}
function tecla(e){if(e.key==="Escape"){if(her)herr(null);else cierra()}if((e.ctrlKey||e.metaKey)&&e.key==="z"){e.preventDefault();deshaz()}}
function largo(){let m=0;for(let i=1;i<P.length;i++)m+=dist(P[i-1],P[i]);return m}
function cerca(ll){let bi=0,bd=1e18;for(let i=0;i<P.length;i++){const d=dist([ll.lat,ll.lng],P[i]);if(d<bd){bd=d;bi=i}}return bi}
function dibuja(){if(!lay)return;lay.clearLayers();const ll=a=>a.map(x=>[x[0],x[1]]);
  const a=sel.length===2?Math.min(sel[0],sel[1]):-1,b=sel.length===2?Math.max(sel[0],sel[1]):-1;
  if(a>=0){if(a>0)L.polyline(ll(P.slice(0,a+1)),{color:"#7b2cbf",weight:6,interactive:false}).addTo(lay);
    L.polyline(ll(P.slice(a,b+1)),{color:"#888",weight:6,dashArray:"6 8",interactive:false}).addTo(lay);
    if(b<P.length-1)L.polyline(ll(P.slice(b)),{color:"#7b2cbf",weight:6,interactive:false}).addTo(lay)}
  else L.polyline(ll(P),{color:"#7b2cbf",weight:6,interactive:false}).addTo(lay);
  // línea ancha invisible: lo único que se puede tocar
  L.polyline(ll(P),{color:"#000",opacity:0.001,weight:28,className:"edhit"}).on("click",e=>{L.DomEvent.stop(e);toca(e.latlng)}).addTo(lay);
  L.circleMarker(P[0],{radius:8,color:"#fff",weight:3,fillColor:"#2a7a3b",fillOpacity:1,interactive:false}).addTo(lay);
  L.circleMarker(P[P.length-1],{radius:8,color:"#fff",weight:3,fillColor:"#111",fillOpacity:1,interactive:false}).addTo(lay);
  for(const i of sel)L.circleMarker(P[i],{radius:10,color:"#fff",weight:3,fillColor:"#c3262e",fillOpacity:1,interactive:false}).addTo(lay);
  pintaPanel()}
function toca(ll){if(!her){tst("Elige primero qué quieres hacer: Quitar tramo, Dividir o Unir");return}
  const i=cerca(ll);if(her==="div"){if(i<=0||i>=P.length-1){tst("Toca un punto del medio, no la salida ni la llegada");return}sel=[i]}
  else if(her==="bor"){if(sel.length>=2)sel=[];sel.push(i);if(sel.length===2&&sel[0]===sel[1])sel=[i]}
  dibuja()}
function herr(h){her=her===h?null:h;sel=[];const l=panel&&panel.querySelector(".edl");if(l)l.hidden=true;if(her==="uni")lista();dibuja()}
function pintaPanel(){if(!panel)return;
  const st=!her?"":her==="bor"?(sel.length===0?"👆 Toca en la línea <b>dónde empieza</b> el tramo que quieres quitar (o la salida, para quitar el principio).":sel.length===1?"👆 Ahora toca <b>dónde acaba</b> el tramo (o la llegada, para quitar el final).":`Se quitará lo gris: <b>${fkm(trozo())}</b>. Lo de antes y lo de después se unen.`)
    :her==="div"?(sel.length?`Se partirá aquí: <b>${fkm(hasta(sel[0]))}</b> + <b>${fkm(largo()-hasta(sel[0]))}</b>`:"👆 Toca en la línea <b>por dónde</b> quieres partir el track."):"Elige el track que va <b>a continuación</b>:";
  const listo=(her==="bor"&&sel.length===2)||(her==="div"&&sel.length===1);
  const l=panel.querySelector(".edl"),lh=l?l.innerHTML:"",lv=l?l.hidden:true;
  panel.innerHTML=`<h3><span>✏️ Modificar «${es(NOM).slice(0,45)}»</span><button data-e="x" title="Salir (Esc)" aria-label="Salir">×</button></h3>
  <p class="edk">${fkm(largo())}${conTi()?" · con la hora de cada punto":""} · el original no se toca</p>
  <div class="edh"><button class="b" data-e="bor" aria-pressed="${her==="bor"}">🗑 Quitar tramo</button><button class="b" data-e="div" aria-pressed="${her==="div"}">✂️ Dividir</button><button class="b" data-e="uni" aria-pressed="${her==="uni"}">🔗 Unir</button></div>
  <div class="eds">${st}</div>
  <div class="edok" ${listo?"":"hidden"}><button class="b si" data-e="ok">${her==="div"?"✓ Dividir aquí":"✓ Quitar este tramo"}</button><button class="b" data-e="no">Cancelar</button></div>
  <div class="edl" ${lv?"hidden":""}>${lh}</div>
  <div class="edf"><button class="b" data-e="undo" ${HIST.length?"":"disabled"}>↶ Deshacer</button><button class="b g" data-e="save" ${cambios?"":"disabled"}>💾 Guardar como copia</button></div>`}
function hasta(i){let m=0;for(let k=1;k<=i;k++)m+=dist(P[k-1],P[k]);return m}
function trozo(){const a=Math.min(...sel),b=Math.max(...sel);let m=0;for(let k=a+1;k<=b;k++)m+=dist(P[k-1],P[k]);return m}
function guardaHist(){HIST.push({P:P.map(x=>x.slice()),TI:TI&&TI.slice(),TI0,NOM});if(HIST.length>30)HIST.shift()}
function deshaz(){const h=HIST.pop();if(!h)return;P=h.P;TI=h.TI;TI0=h.TI0;NOM=h.NOM;cambios=Math.max(0,cambios-1);sel=[];dibuja();tst("↶ Deshecho")}
function quita(){const a=Math.min(...sel),b=Math.max(...sel);if(b-a<1)return;guardaHist();
  if(a===0){P=P.slice(b);if(conTi()){const s=TI[b];TI=TI.slice(b).map(x=>x-s);TI0=TI0+s}}
  else if(b===P.length-1){P=P.slice(0,a+1);if(TI)TI=TI.slice(0,a+1)}
  else{P=[...P.slice(0,a+1),...P.slice(b)];if(TI)TI=[...TI.slice(0,a+1),...TI.slice(b)]}
  cambios++;sel=[];her=null;dibuja();tst("🗑 Tramo quitado · si no te gusta, ↶ Deshacer")}
function nuevo(n,pts,ti,ti0){if(pts.length<2)return null;let m=0;for(let i=1;i<pts.length;i++)m+=dist(pts[i-1],pts[i]);const conE=pts.every(x=>x[2]!=null);
  const o={id:MPI.nid(),n:n.slice(0,100),km:Math.round(m/100)/10,pts:pts.map(x=>conE?[x[0],x[1],Math.round(x[2])]:[x[0],x[1]]),src:"dib",f:(T&&T.f)||new Date().toISOString()};
  if(ti&&ti.length===pts.length&&ti0!=null){o.ti0=ti0;o.ti=ti;o.tm={a:ti0*1000,b:(ti0+ti[ti.length-1])*1000}}
  // los puntos 📍 que quedan cerca de este trozo
  const ws=W.filter(w=>isFinite(w.lat)&&pts.some(p=>dist(p,[w.lat,w.lon])<120)).map(w=>({...w,id:MPI.nid()}));if(ws.length)o.w=ws;
  if(conE){o.ac=2;if(MPI.desn)MPI.desn(o)}return o}
function guarda(lst){const ok=MPI.saveTracks([...MPI.tracks(),...lst]);if(ok===false){tst("No cabe en este navegador: borra algún track antiguo");return false}
  for(const o of lst)if(!o.pts.every(x=>x[2]!=null)&&MPI.demAlt)MPI.demAlt(o.id);return true}
function divide(){const i=sel[0];if(!(i>0&&i<P.length-1))return;
  const a=nuevo(NOM+" (1)",P.slice(0,i+1),conTi()?TI.slice(0,i+1):null,TI0),b=nuevo(NOM+" (2)",P.slice(i),conTi()?TI.slice(i).map(x=>x-TI[i]):null,conTi()?TI0+TI[i]:null);
  if(!a||!b||!guarda([a,b]))return;cierra(true);if(window.MISTRACKS)setTimeout(()=>MISTRACKS.open(a.id,true),60);tst(`✂️ Partido en dos tracks nuevos: «${a.n}» y «${b.n}». El original no se toca`)}
function lista(){const l=panel.querySelector(".edl");if(!l)return;const fin=P[P.length-1];
  const o=MPI.tracks().filter(t=>t.pts&&t.pts.length>1&&String(t.id)!==String(T.id)).map(t=>({t,d:Math.min(dist(fin,t.pts[0]),dist(fin,t.pts[t.pts.length-1]))})).sort((a,b)=>a.d-b.d).slice(0,30);
  l.innerHTML=o.length?o.map(x=>`<button class="b" data-e="con" data-id="${es(x.t.id)}">${es(x.t.n||"Track")}<br><small>${x.t.km?String(x.t.km).replace(".",",")+" km · ":""}a ${x.d<1000?Math.round(x.d)+" m":fkm(x.d)} del final</small></button>`).join(""):"<small>No tienes otros tracks en Mis cosas.</small>";l.hidden=false}
function une(id){const t=MPI.tracks().find(x=>String(x.id)===String(id));if(!t)return;guardaHist();
  const fin=P[P.length-1],rev=dist(fin,t.pts[t.pts.length-1])<dist(fin,t.pts[0]);let q=t.pts.filter(x=>x&&isFinite(x[0])).map(x=>x.slice());if(rev)q.reverse();
  const tb=t.ti0!=null&&Array.isArray(t.ti)&&t.ti.length===t.pts.length;
  if(conTi()&&tb&&!rev&&t.ti0+t.ti[0]>=TI0+TI[TI.length-1])TI=[...TI,...t.ti.map(s=>s+t.ti0-TI0)];else{TI=null;TI0=null}
  P=[...P,...q];W=[...W,...(t.w||[]).map(w=>({...w}))];NOM=(NOM+" + "+(t.n||"Track")).slice(0,90);cambios++;her=null;sel=[];
  const l=panel.querySelector(".edl");if(l)l.hidden=true;dibuja();try{map.fitBounds(L.latLngBounds(P.map(x=>[x[0],x[1]])),{paddingTopLeft:[panel.offsetWidth+40,30],paddingBottomRight:[40,40]})}catch(e){}
  tst(`🔗 «${t.n||"Track"}» añadido a continuación${rev?" (dado la vuelta)":""}`)}
function salva(){const o=nuevo(NOM+" (editado)",P,conTi()?TI:null,TI0);if(!o||!guarda([o]))return;cierra(true);if(window.MISTRACKS)setTimeout(()=>MISTRACKS.open(o.id,true),60);tst("💾 Guardado como copia en Mis cosas · el original sigue igual")}
function clic(e){const b=e.target.closest("[data-e]");if(!b)return;const k=b.dataset.e;
  if(k==="x")cierra();else if(k==="bor"||k==="div"||k==="uni")herr(k);else if(k==="no"){sel=[];dibuja()}
  else if(k==="ok"){if(her==="bor")quita();else if(her==="div")divide()}
  else if(k==="con")une(b.dataset.id);else if(k==="undo")deshaz();else if(k==="save")salva()}
window.EDITAR={abre,cierra,on:()=>ON};
})();

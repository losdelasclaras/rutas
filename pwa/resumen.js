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
function render(){if(box.hidden)return;
  const C=PEAKS,hechas=C.filter(p=>MARKS[key(p)]==="hecha"),quiero=C.filter(p=>MARKS[key(p)]==="quiero");
  const zona=p=>{const z=zoneOf(p.r);return z==="dol"?"alp":z};
  const Z=[["cant","Norte"],["pir","Pirineos"]].map(([z,n])=>{const all=C.filter(p=>zona(p)===z);return[n,all.filter(p=>MARKS[key(p)]==="hecha").length,all.length]}).filter(x=>x[2]);
  const B=[["Más de 2.000 m",p=>p.a>=2000],["De 1.500 a 2.000 m",p=>p.a>=1500&&p.a<2000],["Menos de 1.500 m",p=>!(p.a>=1500)]].map(([n,f])=>{const all=C.filter(f);return[n,all.filter(p=>MARKS[key(p)]==="hecha").length,all.length]});
  const techos=C.filter(p=>p.techo),th=techos.filter(p=>MARKS[key(p)]==="hecha");
  const alta=hechas.slice().sort((a,b)=>(b.a||0)-(a.a||0))[0];
  const L=SPOTS,lv=L.filter(p=>MARKS[lkey(p)]==="hecha").length,lq=L.filter(p=>MARKS[lkey(p)]==="quiero").length;
  const MT=MISPUNTOS.tracks(),kmT=MT.reduce((s,t)=>s+(+t.km||0),0);
  box.innerHTML=`<h2>🏆 Resumen</h2>${anio()}
  <h3>Desde siempre</h3>
  <p class="note" style="margin-top:0">Cuenta las cumbres y lugares del grupo y de los colaboradores. Ve marcándolos en Explorar › Cumbres y Lugares (o en el mapa).</p>
  <div class="big"><b>${hechas.length}</b><span>cumbres subidas de ${C.length}</span></div><div class="bar"><i style="width:${(hechas.length/C.length*100).toFixed(1)}%"></i></div>
  <p class="note">${quiero.length?`★ ${quiero.length} en tu lista de «quiero subir»`:"Aún no tienes cumbres en «quiero subir»"}${alta?` · La más alta: <b>${esc(alta.c)}</b> (${(alta.a||0).toLocaleString("es-ES")} m)`:""}</p>
  <h3>Por zonas</h3>${Z.map(z=>fila(...z)).join("")}
  <h3>Por altura</h3>${B.map(b=>fila(...b)).join("")}
  ${window.TECHOS&&TECHOS.ok()?(n=>`<h3>Techos de Asturias</h3>${fila("Concejos con su techo subido",n.h,n.t)}`)(TECHOS.cuenta()):techos.length?`<h3>Techos de concejo</h3>${fila("Techos subidos",th.length,techos.length)}${th.length?`<div class="chips2">${th.map(p=>`<span>⛰️ ${esc(p.techo)}</span>`).join("")}</div>`:""}`:""}
  <h3>Lugares</h3>${fila("Lugares visitados",lv,L.length)}${lq?`<p class="note">★ ${lq} en «quiero ir»</p>`:""}
  <h3>Lo tuyo</h3><div class="cards"><div><b>${MISPUNTOS.get().length}</b><small>puntos</small></div><div><b>${MT.length}</b><small>tracks${kmT?` · ${Math.round(kmT).toLocaleString("es-ES")} km`:""}</small></div><div><b>${window.OFFLINE?OFFLINE.list().length:0}</b><small>mapas</small></div></div>`}
/* 1 dic 2026 · «Mis números del año»: todo sale de los tracks marcados ✓ Hecho (las grabaciones ya lo están), que tienen fecha real.
   Las cumbres y lugares del año son los que pisan esos tracks (cumbre a menos de 120 m, lugar a menos de 200 m).
   Las marcas ✓ no sirven para el año: quien instala la app marca de golpe todo lo que ya hizo. */
let AN=new Date().getFullYear();
const M_=window.MISPUNTOS,ptsDe=t=>{try{return(M_&&M_.ptsOf?M_.ptsOf(t):t.pts&&t.pts.length?t.pts:(((rutaDe(t)||{}).gx)||{}).ln)||null}catch(e){return t.pts||null}};
const rutaDe=t=>t.src==="blog"&&typeof R!=="undefined"?R.find(r=>r.u===t.u):null;
const fechaT=t=>t.fh||t.f||"";
const TC=new Map();   // cumbres/lugares que pisa cada track (caché por track)
function pisa(t,cs,rad,tipo){const p=ptsDe(t);if(!p||p.length<2)return[];const ck=tipo+"|"+t.id+"|"+p.length;if(TC.has(ck))return TC.get(ck);
  let a=90,b=-90,c=180,d=-180;for(const q of p){if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<c)c=q[1];if(q[1]>d)d=q[1]}
  const r2=rad*rad,out=[];for(const s of cs){if(s.lat==null||s.lat<a-.003||s.lat>b+.003||s.lon<c-.004||s.lon>d+.004)continue;const kx=Math.cos(s.lat*Math.PI/180);
    for(const q of p){const dy=(q[0]-s.lat)*111320,dx=(q[1]-s.lon)*111320*kx;if(dx*dx+dy*dy<r2){out.push(s);break}}}
  TC.set(ck,out);return out}
function numeros(){const tr=MISPUNTOS.tracks().filter(t=>t.est==="hecho"&&fechaT(t));
  const ys=new Set([new Date().getFullYear()]);for(const t of tr)ys.add(+fechaT(t).slice(0,4));
  return{tr,ys:[...ys].filter(y=>y>1990).sort((a,b)=>b-a)}}
const nf=n=>Math.round(n).toLocaleString("es-ES");
function anio(){let N;try{N=numeros()}catch(e){return""}if(!N.ys.includes(AN))AN=N.ys[0];
  const y=String(AN),T=N.tr.filter(t=>fechaT(t).startsWith(y)),CS=new Set(),LS=new Set();
  for(const t of T){for(const p of pisa(t,PEAKS,120,"c"))CS.add(p);for(const p of pisa(t,SPOTS,200,"l"))LS.add(p)}
  const uno=(arr,rad)=>{const o=[];for(const p of arr.sort((a,b)=>(!!a.co-!!b.co)||((b.a||0)-(a.a||0))))if(!o.some(q=>{const dy=(q.lat-p.lat)*111320,dx=(q.lon-p.lon)*111320*Math.cos(p.lat*Math.PI/180);return dx*dx+dy*dy<rad*rad}))o.push(p);return o};   // la misma cima en dos blogs cuenta una vez (gana el nombre del grupo)
  const cs=uno([...CS],150).sort((a,b)=>(b.a||0)-(a.a||0)),ls=uno([...LS],150);
  let km=0,up=0,hayUp=false,mx=null;for(const t of T){const r=rutaDe(t),g=r&&r.gx;km+=+t.km||(g&&g.km)||0;const u=t.up!=null?t.up:g?g.up:null;if(u!=null){up+=+u;hayUp=true}
    let m=t.mx!=null?t.mx:g&&g.mx!=null?g.mx:null;if(m==null){const p=ptsDe(t);if(p&&p.length&&p.every(q=>q[2]!=null))m=Math.max(...p.map(q=>q[2]))}if(m!=null&&(mx==null||m>mx.m))mx={m,n:t.n}}
  const alta=cs.find(p=>p.a);const ev=up/8848;
  const sel=N.ys.length>1?`<div class="chips2 anios">${N.ys.map(a=>`<button type="button" data-resan="${a}" aria-pressed="${a===AN}">${a}</button>`).join("")}</div>`:"";
  const nada=!T.length&&!cs.length&&!ls.length;
  return`<div class="anio"><div class="anh"><b>📅 Tus números de ${y}</b></div>${sel}
  ${nada?`<p class="note">Aún no hay tracks hechos en ${y}.</p>`:`
  <div class="cards"><div><b>${T.length}</b><small>salida${T.length===1?"":"s"}</small></div><div><b>${nf(km)}</b><small>km</small></div><div><b>${hayUp?nf(up):"—"}</b><small>m de desnivel +</small></div>
  <div><b>${cs.length}</b><small>cumbre${cs.length===1?"":"s"}</small></div><div><b>${ls.length}</b><small>lugar${ls.length===1?"":"es"}</small></div><div><b>${mx?nf(mx.m):"—"}</b><small>m, techo de tus tracks</small></div></div>
  ${alta?`<p class="note">⛰️ Tu cumbre más alta del año: <b>${esc(alta.c)}</b> (${nf(alta.a)} m)</p>`:""}
  ${ev>=.5?`<p class="note">🏔️ Has subido el equivalente a <b>${String(Math.round(ev*10)/10).replace(".",",")} Everest</b> desde el nivel del mar</p>`:""}
  ${cs.length?`<div class="chips2">${cs.slice(0,40).map(p=>`<span>⛰️ ${esc(p.c)}</span>`).join("")}${cs.length>40?`<span>y ${cs.length-40} más</span>`:""}</div>`:""}`}
  <p class="note" style="font-size:12.5px">Salen de tus tracks marcados <b>✓ Hecho</b> (las grabaciones ya lo están), con su fecha. Las cumbres y lugares son los que pisa el track; lo que marques ✓ sin track cuenta en «Desde siempre».</p></div>`}
box.addEventListener("click",e=>{const b=e.target.closest("[data-resan]");if(!b)return;AN=+b.dataset.resan;render()});
document.head.insertAdjacentHTML("beforeend",`<style>#resbox .anio{border:1px solid var(--edge);border-radius:14px;padding:12px;margin:6px 0 4px;background:var(--card)}#resbox .anh b{font-size:17px}
#resbox .anios button{border:1px solid var(--edge);border-radius:999px;padding:5px 12px;font:inherit;font-weight:700;font-size:13.5px;background:var(--card);color:var(--ink);cursor:pointer}#resbox .anios button[aria-pressed=true]{background:var(--moss,#2a7a3b);color:#fff;border-color:transparent}</style>`);
window.RESUMEN={box,render};
})();

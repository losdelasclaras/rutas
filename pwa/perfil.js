/* ---------- perfil interactivo: al pasar el dedo (o el ratón) por el perfil se ve el km y la altitud, y un punto en el mapa ---------- */
(function(){
document.head.insertAdjacentHTML("beforeend",`<style>svg.prof{touch-action:pan-y;cursor:crosshair}svg.prof .pg text.pt{font-weight:800;fill:var(--ink)}</style>`);
const W=600,H=190,pl=70,pr=8,pt=12,pb=34;
let MK=null,HT=null;
function rutaDe(svg){const c=svg.closest("#sheet,#ov");if(!c)return null;
  if(c.id==="sheet"&&sheet._cor&&window.COLX&&COLX.trkOf){const t=COLX.trkOf(sheet._cor);if(t)return t}
  const g=c.querySelector("[data-gpx],[data-frgt]");if(g){const r=R[+(g.dataset.gpx||g.dataset.frgt)];return r&&r.gx&&r.gx.ln?{ln:r.gx.ln,km:r.gx.km}:null}
  const m=c.querySelector("[data-mtfol]");if(m&&window.MISPUNTOS){const t=MISPUNTOS.tracks().find(x=>String(x.id)===m.dataset.mtfol);const ln=t&&MISPUNTOS.ptsOf(t);return ln?{ln,km:t.km}:null}
  // 9 nov 2026: «📊 Datos» de un track de Mis cosas (ahí no está el botón ▶ Seguir)
  if(c.id==="sheet"&&c.querySelector(".tdat")&&sheet._mt!=null&&window.MISPUNTOS){const t=MISPUNTOS.tracks().find(x=>String(x.id)===String(sheet._mt));const ln=t&&MISPUNTOS.ptsOf(t);return ln?{ln,km:t.km}:null}
  return null}
function puntoEn(rt,km){const ln=rt.ln;let tot=0;const cum=[0];for(let i=1;i<ln.length;i++){tot+=map.distance([ln[i-1][0],ln[i-1][1]],[ln[i][0],ln[i][1]]);cum.push(tot)}
  const d=Math.min(tot,km*1000*(tot/((rt.km||tot/1000)*1000)));let i=1;while(i<cum.length-1&&cum[i]<d)i++;const f=cum[i]>cum[i-1]?(d-cum[i-1])/(cum[i]-cum[i-1]):0;
  return[ln[i-1][0]+(ln[i][0]-ln[i-1][0])*f,ln[i-1][1]+(ln[i][1]-ln[i-1][1])*f]}
function mover(svg,cx){const pl0=svg.querySelector("polyline");if(!pl0)return;const r=svg.getBoundingClientRect();if(!r.width)return;
  const X=+svg.dataset.x||0,lo=+svg.dataset.lo,hi=+svg.dataset.hi;if(!X||!(hi>lo))return;
  const vx=Math.max(pl,Math.min(W-pr,(cx-r.left)/r.width*W));const km=(vx-pl)/(W-pl-pr)*X;
  const P=pl0.getAttribute("points").trim().split(/\s+/).map(s=>s.split(",").map(Number));let j=1;while(j<P.length-1&&P[j][0]<vx)j++;
  const a=P[j-1],b=P[j],f=b[0]>a[0]?(vx-a[0])/(b[0]-a[0]):0,vy=a[1]+(b[1]-a[1])*f,ele=lo+(hi-lo)*(1-(vy-pt)/(H-pt-pb));
  let g=svg.querySelector(".pg");if(!g){g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("class","pg");
    g.innerHTML=`<line y1="${pt}" y2="${H-pb}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 3"/><circle r="6" fill="var(--mark)" stroke="#fff" stroke-width="2"/><rect rx="6" height="26" fill="var(--card)" stroke="var(--edge)"/><text class="pt" font-size="15"></text>`;svg.appendChild(g)}
  const tx=`${km.toLocaleString("es-ES",{minimumFractionDigits:1,maximumFractionDigits:1})} km · ${Math.round(ele).toLocaleString("es-ES")} m`;
  const line=g.querySelector("line"),c=g.querySelector("circle"),rc=g.querySelector("rect"),t=g.querySelector("text");
  line.setAttribute("x1",vx);line.setAttribute("x2",vx);c.setAttribute("cx",vx);c.setAttribute("cy",vy);t.textContent=tx;
  const w=tx.length*8.2+14,lx=Math.max(pl,Math.min(W-pr-w,vx-w/2));rc.setAttribute("x",lx);rc.setAttribute("y",0);rc.setAttribute("width",w);t.setAttribute("x",lx+7);t.setAttribute("y",18);
  g.style.display="";
  // punto en el mapa (si se ve el mapa)
  const rt=rutaDe(svg);if(rt&&!document.getElementById("v-mapa").hidden&&document.getElementById("ov").hidden){const ll=puntoEn(rt,km);
    if(!MK)MK=L.circleMarker(ll,{radius:9,color:"#fff",weight:3,fillColor:"#c3262e",fillOpacity:1,interactive:false});MK.setLatLng(ll);if(!map.hasLayer(MK))MK.addTo(map)
    /* 27 dic 2026 (un probador: en una ruta larga, el punto se iba por debajo de la ficha y, al bajarla para verlo, la ficha desaparecía):
       si el punto queda tapado por la ficha (o fuera), el mapa se mueve solo para que se vea en el trozo de mapa que queda libre */
    try{const sh=document.getElementById("sheet"),mr=map.getContainer().getBoundingClientRect(),sr=sh&&!sh.hidden?sh.getBoundingClientRect():null;
      let x0=mr.left,x1=mr.right,y0=mr.top,y1=mr.bottom;
      if(sr&&sr.height>0){if(sr.top>mr.top+innerHeight*.15&&sr.left<=mr.left+20)y1=Math.min(y1,sr.top);else if(sr.left>mr.left+60)x1=Math.min(x1,sr.left)}
      const M=36;if(y1-y0>2*M+20&&x1-x0>2*M+20){const pp=map.latLngToContainerPoint(ll),px=pp.x+mr.left,py=pp.y+mr.top;
        if(px<x0+M||px>x1-M||py<y0+M||py>y1-M)map.panBy([px-(x0+x1)/2,py-(y0+y1)/2],{animate:false})}}catch(e){}}
  clearTimeout(HT);HT=setTimeout(()=>{g.style.display="none";if(MK)MK.remove()},4000)}
document.addEventListener("pointermove",e=>{const s=e.target.closest&&e.target.closest("svg.prof");if(s)mover(s,e.clientX)});
/* 27 dic 2026 (mismo probador): con la ficha subida, al llegar al perfil ya no se ve el mapa. Al tocar el perfil, la ficha BAJA SOLA lo justo
   para que el perfil quede abajo del todo y se vea el mapa encima, con el punto; a los 4 s de soltar, vuelve a su sitio. No se cierra. */
let BAJ=null;
function subeFicha(){if(BAJ){BAJ.style.transform="";const b=BAJ;setTimeout(()=>{b.style.transition=""},300);BAJ=null}}
document.addEventListener("pointerdown",e=>{const s=e.target.closest&&e.target.closest("svg.prof");if(!s)return;
  const sh=s.closest("#sheet");if(sh&&innerWidth<=820&&!BAJ){const r=s.getBoundingClientRect(),nv=document.querySelector("nav.tabs"),fondo=Math.min(innerHeight,sh.getBoundingClientRect().bottom,nv&&nv.offsetHeight?nv.getBoundingClientRect().top:1e9),d=fondo-12-r.bottom;
    if(d>40&&!BAJ){sh.style.transition="transform .25s";sh.style.transform=`translateY(${Math.round(d)}px)`;BAJ=sh;BAJ._d=d;
      // al moverse la ficha a veces se recoloca por dentro: se corrige para que el perfil quede justo encima de la barra de abajo
      setTimeout(()=>{if(BAJ!==sh)return;const r2=s.getBoundingClientRect(),c=fondo-12-r2.bottom;if(Math.abs(c)>4){sh.style.transition="none";sh._d=(BAJ._d+=c);sh.style.transform=`translateY(${Math.round(BAJ._d)}px)`}},280)}}
  try{s.setPointerCapture(e.pointerId)}catch(er){}setTimeout(()=>mover(s,e.clientX),BAJ?260:0)});
document.addEventListener("pointerup",()=>{clearTimeout(subeFicha.t);subeFicha.t=setTimeout(subeFicha,4000)});
})();

/* 1 dic 2026 · Imagen para redes (idea de Rocío y Javi: que compartir los números dé a conocer la app).
   TARJETA.anio(d)   → «Mi año en el monte» con salidas, km, desnivel, cumbres y la más alta.
   TARJETA.salida(t, cumbres) → una salida grabada: el recorrido dibujado, sus datos y las cumbres pisadas.
   Se dibuja en un canvas 1080×1350 (formato vertical de Instagram), se enseña antes y se comparte con el menú del móvil
   (WhatsApp, Instagram, Facebook…). Sin menú de compartir (ordenador): se descarga la imagen. */
(function(){
const W=1080,H=1350,URL_APP="losdelasclaras.github.io/rutas",URL_FULL="https://losdelasclaras.github.io/rutas/";
const FD='"Barlow Condensed","Arial Narrow",system-ui,sans-serif',FB='"Barlow",system-ui,sans-serif';
const nf=n=>Math.round(n).toLocaleString("es-ES");
const MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
let ICON=null;const icono=()=>ICON||(ICON=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src="icons/icon-192.png"}));
function rr(x,c,y,w,h,r){x.beginPath();x.moveTo(c+r,y);x.arcTo(c+w,y,c+w,y+h,r);x.arcTo(c+w,y+h,c,y+h,r);x.arcTo(c,y+h,c,y,r);x.arcTo(c,y,c+w,y,r);x.closePath()}
function ajusta(x,t,max,px,font){let s=px;do{x.font=`${font.w||700} ${s}px ${font.f}`;if(x.measureText(t).width<=max)break;s-=2}while(s>24);return s}
function lineas(x,t,max){const ws=String(t).split(/\s+/),o=[];let l="";for(const w of ws){const p=l?l+" "+w:w;if(x.measureText(p).width>max&&l){o.push(l);l=w}else l=p}if(l)o.push(l);return o}
function fondo(x){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#10301b");g.addColorStop(.6,"#1d5a31");g.addColorStop(1,"#2a7a3b");x.fillStyle=g;x.fillRect(0,0,W,H);
  // sierra de fondo
  x.fillStyle="rgba(255,255,255,.06)";x.beginPath();x.moveTo(0,1180);[[90,1060],[200,1120],[330,980],[450,1080],[560,1010],[690,1110],[820,960],[950,1070],[1080,1000]].forEach(p=>x.lineTo(p[0],p[1]));x.lineTo(W,1180);x.closePath();x.fill();
  x.fillStyle="rgba(255,255,255,.1)";x.beginPath();x.moveTo(0,1180);[[140,1110],[260,1150],[400,1070],[520,1140],[640,1090],[780,1150],[900,1100],[1080,1140]].forEach(p=>x.lineTo(p[0],p[1]));x.lineTo(W,1180);x.closePath();x.fill()}
async function pie(x){x.fillStyle="#f7fcf6";x.fillRect(0,1180,W,H-1180);x.fillStyle="#c3262e";x.fillRect(0,1180,W,8);
  const i=await icono();if(i){x.save();rr(x,60,1212,110,110,24);x.clip();x.drawImage(i,60,1212,110,110);x.restore()}
  x.fillStyle="#14361f";x.textAlign="left";x.textBaseline="alphabetic";x.font=`800 60px ${FD}`;x.fillText("Andariega",196,1268);
  x.fillStyle="#3d5a45";x.font=`500 31px ${FB}`;x.fillText("Rutas de montaña · "+URL_APP,198,1312)}
function caja(x,cx,y,w,h,num,lab){x.fillStyle="rgba(255,255,255,.12)";rr(x,cx,y,w,h,28);x.fill();x.fillStyle="#fff";x.textAlign="center";
  ajusta(x,num,w-40,96,{f:FD,w:800});x.fillText(num,cx+w/2,y+h*.58);x.fillStyle="#cfe8d4";x.font=`600 ${w<260?28:34}px ${FB}`;x.fillText(lab,cx+w/2,y+h*.84,w-20)}
function cabecera(x,a,b){x.textAlign="left";x.fillStyle="#9fd6ab";x.font=`700 38px ${FB}`;x.fillText(a.toUpperCase().split("").join(String.fromCharCode(8202)),70,118);
  if(b){x.fillStyle="#fff";ajusta(x,b,W-140,150,{f:FD,w:800});x.fillText(b,62,262)}}
/* 23 dic 2026 · Tarjeta del año / del mes en formato historia (1080×1920), más visual: paisaje dibujado,
   los km en grande, salidas · desnivel · cumbres, y los km por mes (año), por año (total) o las salidas del mes. */
const HS=1920,nf3=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,".");   // 2.450 (toLocaleString no pone el punto en 4 cifras)
function abeto(x,cx,base,h,col){const w=h*.42;x.fillStyle=col;for(let i=0;i<3;i++){const t=base-h*(i*.28),hh=h*(.5-i*.08),ww=w*(1-i*.24);x.beginPath();x.moveTo(cx,t-hh);x.lineTo(cx-ww/2,t);x.lineTo(cx+ww/2,t);x.closePath();x.fill()}x.fillRect(cx-h*.03,base-2,h*.06,h*.07)}
function sierra(x,pts,y0,col){x.fillStyle=col;x.beginPath();x.moveTo(0,y0);pts.forEach(p=>x.lineTo(p[0],p[1]));x.lineTo(W,y0);x.closePath();x.fill()}
function paisaje(x){x.save();x.translate(0,-50);const g=x.createLinearGradient(0,0,0,1100);g.addColorStop(0,"#f7efd7");g.addColorStop(1,"#f3e6c2");x.fillStyle=g;x.fillRect(0,0,W,1100);
  // sol y nubes
  x.fillStyle="#f4a024";x.beginPath();x.arc(800,700,150,0,7);x.fill();
  x.fillStyle="#fbf6e3";const nube=(cx,cy,s)=>{x.beginPath();x.ellipse(cx,cy,110*s,16*s,0,0,7);x.ellipse(cx+30*s,cy-14*s,48*s,22*s,0,0,7);x.fill()};nube(790,676,1);nube(200,640,.9);
  x.strokeStyle="#173d2a";x.lineWidth=7;x.lineCap="round";const ave=(cx,cy,s)=>{x.beginPath();x.moveTo(cx-34*s,cy-8*s);x.quadraticCurveTo(cx-12*s,cy-6*s,cx,cy+8*s);x.quadraticCurveTo(cx+12*s,cy-12*s,cx+40*s,cy-14*s);x.stroke()};ave(150,560,1);ave(240,600,.75);
  // montañas, de lejos a cerca
  sierra(x,[[0,820],[120,760],[230,800],[330,730],[470,790],[600,700],[720,760],[860,690],[980,740],[1080,700]],1100,"#a9cfb2");
  sierra(x,[[0,880],[150,820],[260,850],[430,600],[560,760],[700,800],[860,760],[1000,800],[1080,780]],1100,"#5f957a");
  // nieve del pico principal
  x.fillStyle="#fbf6e3";x.beginPath();x.moveTo(430,600);x.lineTo(375,664);x.lineTo(405,655);x.lineTo(425,690);x.lineTo(448,650);x.lineTo(478,676);x.lineTo(493,668);x.closePath();x.fill();
  sierra(x,[[0,930],[170,880],[330,940],[520,900],[700,860],[880,900],[1080,850]],1100,"#3c7a57");
  sierra(x,[[0,990],[200,950],[420,985],[640,955],[860,975],[1080,940]],1100,"#2b6243");
  // camino que sube serpenteando
  x.fillStyle="#f2d68a";x.beginPath();x.moveTo(470,1100);x.bezierCurveTo(470,1030,640,1030,600,985);x.bezierCurveTo(570,955,500,960,520,935);x.lineTo(532,935);x.bezierCurveTo(520,955,600,958,625,985);x.bezierCurveTo(670,1040,560,1050,640,1100);x.closePath();x.fill();
  // bosque
  [[60,1080,200,"#1d4d35"],[180,1050,150,"#245a3e"],[300,1090,240,"#16402c"],[390,1040,120,"#245a3e"],[720,1060,170,"#1d4d35"],[830,1085,230,"#16402c"],[950,1050,160,"#245a3e"],[1040,1090,210,"#1d4d35"],[660,1030,100,"#2b6243"],[250,1020,90,"#2b6243"]].forEach(a=>abeto(x,a[0],a[1],a[2],a[3]));
  x.restore();x.fillStyle="#0e3525";x.fillRect(0,1040,W,HS-1040)}
async function hazAnio(d){const c=document.createElement("canvas");c.width=W;c.height=HS;const x=c.getContext("2d");paisaje(x);
  const esA=typeof d.y==="number",esT=d.y==="Total",per=esA?["Mi año en el monte",String(d.y)]:esT?["Todo lo andado","Desde "+d.desde]:["Mi mes en el monte",String(d.y).charAt(0).toUpperCase()+String(d.y).slice(1)];
  // marca arriba
  const i=await icono();x.textBaseline="alphabetic";x.font=`800 46px ${FD}`;const tw=x.measureText("Andariega").width,bx=(W-(64+18+tw))/2;
  if(i){x.save();rr(x,bx,92,64,64,16);x.clip();x.drawImage(i,bx,92,64,64);x.restore()}x.fillStyle="#173d2a";x.textAlign="left";x.fillText("Andariega",bx+82,141);
  x.textAlign="center";x.fillStyle="#2f5e44";x.font=`600 50px ${FB}`;x.fillText(per[0],W/2,268);
  x.fillStyle="#0e3525";ajusta(x,per[1],W-120,esA?250:150,{f:FD,w:800});x.fillText(per[1],W/2,esA?480:430);
  // km en grande
  const km=nf3(d.km);x.font=`800 230px ${FD}`;const kw=x.measureText(km).width;x.font=`800 90px ${FD}`;const uw=x.measureText("km").width,kx=(W-kw-uw-24)/2;
  x.textAlign="left";x.fillStyle="#fbf6e3";x.font=`800 230px ${FD}`;x.fillText(km,kx,1250);x.fillStyle="#f4a024";x.font=`800 90px ${FD}`;x.fillText("km",kx+kw+24,1250);
  x.fillStyle="rgba(251,246,227,.25)";x.fillRect(100,1300,W-200,3);
  // tres datos
  const D=[[nf3(d.n),d.n===1?"salida":"salidas"],[d.up!=null?nf3(d.up):"—","m de desnivel +"],[nf3(d.cs),d.cs===1?"cumbre":"cumbres"]];
  D.forEach((q,k)=>{const cx=W/6*(1+2*k);x.textAlign="center";x.fillStyle="#fbf6e3";ajusta(x,q[0],320,92,{f:FD,w:800});x.fillText(q[0],cx,1405);x.fillStyle="#9fd6ab";x.font=`500 32px ${FB}`;x.fillText(q[1],cx,1455)});
  // gráfico o lista
  const B=d.pm&&d.pm.length?d.pm:null;
  if(B){const mx=Math.max(1,...B.map(b=>b.v)),n=B.length,x0=110,bw=(W-220)/n,y0=1560,hh=150,top=B.reduce((a,b)=>b.v>a.v?b:a,B[0]);
    x.textAlign="left";x.fillStyle="#9fd6ab";x.font=`700 28px ${FB}`;x.fillText(esT?"KM POR AÑO":"KM POR MES",x0,y0-14);
    B.forEach((b,k)=>{const h=b.v?Math.max(8,b.v/mx*hh):4,bx2=x0+k*bw+bw*.17,w=bw*.66;x.fillStyle=b===top&&b.v?"#f4a024":b.v?"#4f9a6e":"rgba(251,246,227,.15)";rr(x,bx2,y0+hh-h+20,w,h,Math.min(10,w/2));x.fill();
      x.fillStyle="#cfe8d4";x.textAlign="center";x.font=`600 ${n>12?22:28}px ${FB}`;x.fillText(b.l,bx2+w/2,y0+hh+58)})}
  else if(d.sal&&d.sal.length){let y=1545;x.textAlign="left";x.fillStyle="#9fd6ab";x.font=`700 28px ${FB}`;x.fillText(d.sal.length===1?"MI SALIDA":"MIS SALIDAS",110,y);y+=58;
    for(const s of d.sal.slice(0,4)){const r=String(Math.round(s.km*10)/10).replace(".",",")+" km"+(s.up?" · +"+nf3(s.up)+" m":"");x.font=`600 32px ${FB}`;const rw=x.measureText(r).width;
      x.fillStyle="#f4a024";x.textAlign="right";x.fillText(r,W-110,y);x.fillStyle="#fbf6e3";x.textAlign="left";let t=s.n||"Salida";x.font=`700 34px ${FB}`;while(x.measureText(t).width>W-260-rw&&t.length>4)t=t.slice(0,-2);if(t!==(s.n||"Salida"))t=t.trim()+"…";x.fillText(t,110,y);y+=54}}
  // cumbre más alta y pie
  let yb=1842;if(d.alta){x.textAlign="center";x.fillStyle="#fbf6e3";const t="⛰️ Cumbre más alta: "+d.alta.c+(d.alta.a?" · "+nf3(d.alta.a)+" m":"");ajusta(x,t,W-160,36,{f:FB,w:600});x.fillText(t,W/2,yb)}
  x.textAlign="center";x.fillStyle="#9fd6ab";x.font=`500 28px ${FB}`;x.fillText(URL_APP,W/2,1894);
  return c}
function proyecta(p,bx,by,bw,bh){let a=90,b=-90,c=180,d=-180;for(const q of p){if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<c)c=q[1];if(q[1]>d)d=q[1]}
  const k=Math.cos((a+b)/2*Math.PI/180),sw=Math.max((d-c)*k,1e-6),sh=Math.max(b-a,1e-6),s=Math.min(bw/sw,bh/sh),ox=bx+(bw-sw*s)/2,oy=by+(bh-sh*s)/2;
  return q=>[ox+(q[1]-c)*k*s,oy+(b-q[0])*s]}
async function hazSalida(t,cs){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");fondo(x);
  const f=new Date(t.fh||t.f),fe=isNaN(f)?"":`${f.getDate()} de ${MES[f.getMonth()]} de ${f.getFullYear()}`;
  cabecera(x,"Mi salida"+(fe?" · "+fe:""),"");
  x.fillStyle="#fff";x.textAlign="left";const tn=t.n||"Mi ruta";let ft=84,ls;do{x.font=`800 ${ft}px ${FD}`;ls=lineas(x,tn,W-140);if(ls.length<=2)break;ft-=4}while(ft>44);
  if(ls.length>2)ls=[ls[0],ls.slice(1).join(" ")];ls.forEach((l,i)=>x.fillText(l,70,200+i*ft*1.02));
  // recorrido
  const P=window.CIMAS?CIMAS.pts(t):t.pts,by=ls.length>1?200+ft*1.02+60:270,bh=ls.length>1?460:480;
  x.fillStyle="rgba(0,0,0,.18)";rr(x,60,by,W-120,bh,30);x.fill();
  if(P&&P.length>1){const pr=proyecta(P,110,by+50,W-220,bh-100);
    x.lineJoin=x.lineCap="round";x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=16;x.beginPath();P.forEach((q,i)=>{const [u,v]=pr(q);i?x.lineTo(u,v):x.moveTo(u,v)});x.stroke();
    x.strokeStyle="#ffd34d";x.lineWidth=9;x.stroke();
    const dot=(q,col)=>{const [u,v]=pr(q);x.fillStyle=col;x.beginPath();x.arc(u,v,15,0,7);x.fill();x.strokeStyle="#fff";x.lineWidth=5;x.stroke()};
    x.font=`700 30px ${FB}`;for(const s of (cs||[]).slice(0,4)){const [u,v]=pr([s.lat,s.lon]);x.fillStyle="#fff";x.beginPath();x.moveTo(u,v-26);x.lineTo(u-17,v+4);x.lineTo(u+17,v+4);x.closePath();x.fill();
      const tx=s.c,tw=x.measureText(tx).width+24,lx=Math.min(Math.max(u-tw/2,70),W-70-tw);x.fillStyle="rgba(16,48,27,.85)";rr(x,lx,v-78,tw,44,12);x.fill();x.fillStyle="#fff";x.textAlign="left";x.fillText(tx,lx+12,v-45)}
    dot(P[P.length-1],"#c3262e");dot(P[0],"#2e9e44")}
  // datos
  const tm=t.tm&&t.tm.b>t.tm.a?t.tm.b-t.tm.a:null,hm=tm?`${Math.floor(tm/36e5)} h ${String(Math.round(tm%36e5/6e4)).padStart(2,"0")}`:null;
  const mx=t.mx!=null?(window.ALTMAX?ALTMAX(t,t.mx):Math.round(t.mx)):(cs&&cs.length?Math.max(...cs.map(s=>s.a||0)):null);
  const D=[[String(t.km!=null?String(Math.round(t.km*10)/10).replace(".",","):"—"),"km"],[t.up!=null?nf(t.up):"—","m de desnivel +"]];
  if(t.dn!=null)D.push([nf(t.dn),"m de desnivel −"]);   // 15 dic 2026: también la bajada
  if(hm)D.push([hm,"de ruta"]);else if(mx)D.push([nf(mx),"m de altura máx."]);
  const y0=by+bh+30,n=D.length,g=24,w=(W-140-g*(n-1))/n;D.forEach((q,i)=>caja(x,70+i*(w+g),y0,w,190,q[0],q[1]));
  let y=y0+190+70;
  if(cs&&cs.length){x.textAlign="left";x.fillStyle="#9fd6ab";x.font=`700 32px ${FB}`;x.fillText(cs.length===1?"⛰️  CUMBRE":`⛰️  ${cs.length} CUMBRES`,70,y);y+=56;
    x.fillStyle="#fff";const tx=cs.map(s=>s.c).join(" · ");ajusta(x,tx,W-140,48,{f:FD,w:700});const l2=lineas(x,tx,W-140);x.fillText(l2[0]+(l2.length>1?"…":""),70,y)}
  await pie(x);return c}
// vista previa y compartir
const ov=document.createElement("div");ov.className="tjov";ov.hidden=true;document.body.appendChild(ov);
document.head.insertAdjacentHTML("beforeend",`<style>.tjov{position:fixed;inset:0;z-index:6500;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:14px}.tjov[hidden]{display:none}
.tjov>div{background:var(--card,#fff);border-radius:18px;padding:14px;max-width:440px;width:100%;max-height:94vh;display:flex;flex-direction:column;gap:10px}.tjov img{width:100%;height:auto;border-radius:12px;min-height:0;object-fit:contain;flex:1 1 auto;max-height:68vh}
.tjov.largo{padding:0}.tjov.largo>div{max-width:none;height:100vh;height:100dvh;max-height:none;border-radius:0;padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px))}
.tjov.largo .tjsc{flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;border-radius:10px;background:#eef1f4}
.tjov.largo img{max-height:none;width:100%;max-width:900px;margin:0 auto;display:block;border-radius:0;cursor:zoom-in}.tjov.largo.zoom img{width:220%;max-width:none;cursor:zoom-out}
.tjov .bt{display:flex;gap:8px}.tjov .bt button{flex:1;padding:13px;border-radius:12px;border:1px solid var(--edge);font:inherit;font-weight:700;font-size:16.5px;background:var(--card,#fff);color:var(--ink);cursor:pointer}.tjov .bt .pri{background:#c3262e;color:#fff;border-color:transparent}.tjov .tjx{padding:10px;border:0;background:none;font:inherit;font-weight:700;color:var(--muted);cursor:pointer}.tjov p{margin:0;font-size:14px;color:var(--muted)}</style>`);
let CUR=null;
/* 24 dic 2026 (un probador): el informe del recorrido es una imagen muy alta y, encajada entera en la pantalla, la letra
   salía diminuta. Las imágenes altas se ven ahora a todo el ancho, bajando con el dedo, y tocándola se ve el doble de grande */
async function enseña(canvas,nombre,texto){const blob=await new Promise(r=>canvas.toBlob(r,"image/jpeg",.92));if(!blob){toast("No se ha podido crear la imagen");return}
  if(CUR&&CUR.u)URL.revokeObjectURL(CUR.u);CUR={blob,nombre,texto,u:URL.createObjectURL(blob)};
  const largo=canvas.height>canvas.width*1.6;ov.classList.toggle("largo",largo);ov.classList.remove("zoom");
  ov.innerHTML=largo?`<div role="dialog" aria-label="Informe del recorrido"><div class="tjsc"><img src="${CUR.u}" alt="Informe del recorrido" data-tjzo></div><p>Baja con el dedo para verlo entero · toca la imagen para verla más grande.</p>
  <div class="bt"><button class="pri" data-tjsh>📤 Compartir</button><button data-tjdl>⬇️ Guardar JPG</button></div><button data-tjx class="tjx">Cerrar</button></div>`:`<div role="dialog" aria-label="Imagen para compartir"><img src="${CUR.u}" alt="Imagen para compartir"><p>Compártela en WhatsApp, Instagram, Facebook… Así más gente conoce la app.</p>
  <div class="bt"><button class="pri" data-tjsh>📤 Compartir</button><button data-tjdl>⬇️ Guardar JPG</button></div><button data-tjx class="tjx">Cerrar</button></div>`;ov.hidden=false}
ov.addEventListener("click",async e=>{if(e.target===ov||e.target.closest("[data-tjx]")){ov.hidden=true;return}
  {const im=e.target.closest("[data-tjzo]");if(im){const sc=im.parentElement,r=im.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height;
    ov.classList.toggle("zoom");requestAnimationFrame(()=>{sc.scrollLeft=Math.max(0,fx*im.offsetWidth-sc.clientWidth/2);sc.scrollTop=Math.max(0,fy*im.offsetHeight-sc.clientHeight/2)});return}}
  if(e.target.closest("[data-tjdl]")&&CUR){baja();return}
  if(!e.target.closest("[data-tjsh]")||!CUR)return;const f=new File([CUR.blob],CUR.nombre,{type:"image/jpeg"});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:CUR.texto+"\n"+URL_FULL});return}}catch(er){if(er&&er.name==="AbortError")return}
  baja()});
function baja(){const a=document.createElement("a");a.href=CUR.u;a.download=CUR.nombre;document.body.appendChild(a);a.click();a.remove();toast("Imagen guardada (JPG): súbela donde quieras")}
window.TARJETA={
  ensena:(c,n,t)=>enseña(c,n,t),   // 15 dic 2026: lo usa el informe del recorrido (informe.js)
  async anio(d){try{toast("Preparando la imagen…");const nm=String(d.y).toLowerCase().replace(/\s+/g,"-");await enseña(await hazAnio(d),`andariega-${nm}.jpg`,d.y==="Total"?"🏔️ Todo lo andado con Andariega":`🏔️ Mi ${d.y} en el monte con Andariega`)}catch(e){toast("No se ha podido crear la imagen")}},
  async salida(t,cs){try{if(!cs&&window.CIMAS)cs=CIMAS.de(t);toast("Preparando la imagen…");const nm=String(t.n||"salida").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w]+/g,"-").toLowerCase().slice(0,40);
    await enseña(await hazSalida(t,cs),`andariega-${nm}.jpg`,`🏔️ ${t.n||"Mi salida"}, grabada con Andariega`)}catch(e){toast("No se ha podido crear la imagen")}}};
// en el detalle de un track grabado (Mis cosas › Guardado)
document.addEventListener("click",e=>{const b=e.target.closest("[data-mtimg]");if(!b)return;const t=MISPUNTOS.tracks().find(x=>String(x.id)===b.dataset.mtimg);if(t)TARJETA.salida(t)});
})();

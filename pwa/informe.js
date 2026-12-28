/* 📄 Informe del recorrido (15 dic 2026, idea de Cienfuegos)
   En Mis cosas › un track › «📄 Informe del recorrido»: una imagen vertical (1080 px) como la de la app del IGN:
   cabecera · 3 datos grandes · tabla (horas, tiempos, velocidades, subida/bajada, ritmos) · perfil por pendiente con horas
   · mapa del IGN (WMTS mapa-raster; fuera de España, OpenTopoMap) con el track, salida, llegada y cumbres · lista de cumbres · pie.
   Horas y velocidades solo si el track tiene la hora de cada punto (t.ti0 + t.ti, grabaciones desde el 8 dic) o, en parte, t.tm.
   Se enseña y comparte con la vista previa de TARJETA (Compartir / Guardar JPG).
   Para quitarlo: borrar 'informe' de _mods en pwa/build_pwa.py. */
(function(){
const W=1080,NAVY="#091e5c",VERDE="#8dc63f",INK="#1e2228",GRIS="#6e7480",RAYA="#e2e6ec",SUBE="#2e7d32",BAJA="#1565c0";
const FD='"Barlow Condensed","Arial Narrow",system-ui,sans-serif',FB='"Barlow",system-ui,sans-serif';
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const nf=(v,d=0)=>Number(v).toLocaleString("es-ES",{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:true});
const nfm=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,".");   // 1.830 (también con 4 cifras)
const hm=s=>`${Math.floor(s/3600)} h ${String(Math.floor(s%3600/60)).padStart(2,"0")} min`;
const hora=d=>`${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
const dist=(a,b)=>{const r=Math.PI/180,dl=(b[0]-a[0])*r,dn=(b[1]-a[1])*r,h=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dn/2)**2;return 12742000*Math.asin(Math.min(1,Math.sqrt(h)))};
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
function lineas(x,t,w){const out=[];let l="";for(const p of String(t).split(/\s+/)){const s=l?l+" "+p:p;if(x.measureText(s).width>w&&l){out.push(l);l=p}else l=s}if(l)out.push(l);return out}
function pend(s){s=Math.abs(s);return s<10?"#4caf50":s<20?"#cdbe28":s<30?"#f58c1e":s<40?"#dc3228":"#82141e"}

/* --- cálculos --- */
function datos(t){
  const P0=(window.CIMAS&&CIMAS.pts?CIMAS.pts(t):t.pts)||[];const P=P0.filter(p=>p&&isFinite(p[0])&&isFinite(p[1]));
  const T=(t.ti0&&Array.isArray(t.ti)&&t.ti.length===P.length)?t.ti.map(s=>(t.ti0+s)*1000):null;
  const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+dist(P[i-1],P[i]));
  const L=D[D.length-1]||1,KM=+t.km>0?+t.km:L/1000,k=KM*1000/L;for(let i=0;i<D.length;i++)D[i]*=k;
  const conE=P.every(p=>p[2]!=null&&isFinite(p[2]));
  // altura suavizada (60 m), como el resto de la app
  const E=[];if(conE){let j=0,s=0;for(let i=0;i<P.length;i++){s+=P[i][2];while(D[i]-D[j]>60){s-=P[j][2];j++}E.push(s/(i-j+1))}}
  let up=0,dn=0,tup=0,tdn=0;if(conE){let ref=E[0];for(let i=1;i<E.length;i++){const e=E[i];if(e-ref>=4){up+=e-ref;ref=e}else if(ref-e>=4){dn+=ref-e;ref=e}
    if(T){const dt=(T[i]-T[i-1])/1000;if(dt>0&&dt<600){if(E[i]>E[i-1]+.05)tup+=dt;else if(E[i]<E[i-1]-.05)tdn+=dt}}}}
  if(t.up!=null)up=+t.up;if(t.dn!=null)dn=+t.dn;
  const r={P,D,E,T,KM,conE,up:Math.round(up/10)*10,dn:Math.round(dn/10)*10,mx:conE?Math.max(...E):null,mn:conE?Math.min(...E):null};
  let a=T?T[0]:t.tm&&t.tm.a,b=T?T[T.length-1]:t.tm&&t.tm.b;if(a&&b&&b>a){r.a=new Date(a);r.b=new Date(b);r.tot=(b-a)/1000}
  if(T){let mov=0;for(let i=1;i<P.length;i++){const dt=(T[i]-T[i-1])/1000,dd=D[i]-D[i-1];if(dt>0&&dt<120&&dd/dt>.3)mov+=dt}r.mov=mov;
    {const mv=window.MISPUNTOS&&MISPUNTOS.movDe?MISPUNTOS.movDe(t):null;if(mv!=null)r.mov=mv}   // 28 dic: el mismo cálculo que la ficha
    // velocidad máxima: tramos de 2 min, sin los saltos raros del GPS (más de 15 km/h entre dos puntos)
    const C=[0];for(let i=1;i<P.length;i++){const dt=Math.max((T[i]-T[i-1])/1000,1),dd=D[i]-D[i-1];C.push(C[i-1]+(dd/dt*3.6<=15?dd:0))}
    let vmax=0,j=0;for(let i=0;i<P.length;i++){while((T[i]-T[j])/1000>120)j++;const dt=(T[i]-T[j])/1000;if(dt>=90)vmax=Math.max(vmax,(C[i]-C[j])/dt*3.6)}r.vmax=vmax;
    r.tup=Math.min(tup,r.tot||tup);r.tdn=Math.min(tdn,r.tot||tdn)}
  else if(t.tm&&t.tm.m)r.mov=t.tm.m>1e5?t.tm.m/1000:t.tm.m;
  return r}

/* --- mapa: teselas del IGN (o OpenTopoMap fuera de España), compuestas en un canvas --- */
const ESP=[35.2,-9.6,43.95,4.6];
const enEsp=P=>P.every(p=>p[0]>ESP[0]&&p[0]<ESP[2]&&p[1]>ESP[1]&&p[1]<ESP[3]);
const urlT=(ign,z,x,y)=>ign?`https://www.ign.es/wmts/mapa-raster?service=WMTS&request=GetTile&version=1.0.0&Format=image/jpeg&layer=MTN&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix=${z}&TileRow=${y}&TileCol=${x}`
  :`https://${"abc"[(x+y)%3]}.tile.opentopomap.org/${z}/${x}/${y}.png`;
const tesela=u=>new Promise(res=>{const im=new Image();im.crossOrigin="anonymous";const to=setTimeout(()=>res(null),9000);im.onload=()=>{clearTimeout(to);res(im)};im.onerror=()=>{clearTimeout(to);res(null)};im.src=u});
const mx_=(lon,z)=>(lon+180)/360*256*2**z,my_=(lat,z)=>{const s=Math.sin(lat*Math.PI/180);return(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*256*2**z};
async function mapa(P,w,hmax){
  let la0=90,la1=-90,lo0=180,lo1=-180;for(const p of P){la0=Math.min(la0,p[0]);la1=Math.max(la1,p[0]);lo0=Math.min(lo0,p[1]);lo1=Math.max(lo1,p[1])}
  let z=16;for(;z>8;z--){const bw=mx_(lo1,z)-mx_(lo0,z),bh=my_(la0,z)-my_(la1,z);if(bw<=w*.84&&bh<=hmax*.84)break}
  const bw=mx_(lo1,z)-mx_(lo0,z),bh=my_(la0,z)-my_(la1,z),h=Math.round(Math.min(hmax,Math.max(w*.62,bh/.84)));
  const cx=(mx_(lo0,z)+mx_(lo1,z))/2,cy=(my_(la0,z)+my_(la1,z))/2,ox=cx-w/2,oy=cy-h/2;
  const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle="#e6ebe2";x.fillRect(0,0,w,h);
  let ok=0;const ign=enEsp(P),tx0=Math.floor(ox/256),tx1=Math.floor((ox+w)/256),ty0=Math.floor(oy/256),ty1=Math.floor((oy+h)/256),pend=[];
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++)pend.push(tesela(urlT(ign,z,tx,ty)).then(im=>{if(im)try{x.drawImage(im,tx*256-ox,ty*256-oy);ok++}catch(e){}}));
  await Promise.all(pend);
  let limpio=true;try{x.getImageData(0,0,1,1)}catch(e){limpio=false}
  if(!limpio){x.fillStyle="#e6ebe2";x.fillRect(0,0,w,h)}   // si el mapa no deja copiarse, sin fondo (la imagen se puede guardar igual)
  return{c,x,h,pr:(la,lo)=>[mx_(lo,z)-ox,my_(la,z)-oy],mpk:1000/(156543.03*Math.cos((la0+la1)/2*Math.PI/180)/2**z),ign,limpio:limpio&&ok>0}}

/* --- dibujo --- */
async function haz(t){
  const r=datos(t);if(r.P.length<2)throw new Error("sin puntos");if(window.ALTMAX&&r.mx!=null)r.mx=ALTMAX(t,r.mx);
  const cs=(window.CIMAS&&CIMAS.de?CIMAS.de(t):[])||[];
  const c=document.createElement("canvas");c.width=W;c.height=4400;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,W,c.height);
  // cabecera
  const f=new Date(r.a||t.fh||t.f),fe=isNaN(f)?"":`${f.getDate()} ${MES[f.getMonth()]} ${f.getFullYear()}`;
  x.font=`800 54px ${FD}`;const tl=lineas(x,t.n||"Mi recorrido",W-250).slice(0,3);const hh=Math.max(250,150+tl.length*58+60);
  x.fillStyle=NAVY;x.fillRect(0,0,W,hh);
  const logo=document.querySelector(".ayulogo img");if(logo&&logo.complete)try{x.save();rr(x,50,46,120,120,26);x.clip();x.drawImage(logo,50,46,120,120);x.restore()}catch(e){}
  x.textAlign="left";x.fillStyle=VERDE;x.font=`700 30px ${FB}`;x.fillText("INFORME DE MI RECORRIDO",196,78);
  x.fillStyle="#fff";x.font=`800 54px ${FD}`;tl.forEach((l,i)=>x.fillText(l,196,140+i*58));
  x.fillStyle="#c8d2eb";x.font=`500 28px ${FB}`;x.fillText(`● ${fe}${r.a?` · ${hora(r.a)}–${hora(r.b)}`:""}`,196,140+tl.length*58+12);
  let y=hh+30;
  // 3 grandes
  const G=[[nf(r.KM,1),"km"],[r.tot?hm(r.tot).replace(" min",""):"—",r.tot?"total":"sin horas"],[`+${nfm(r.up)} / −${nfm(r.dn)}`,"m subida / bajada"]];
  const gw=(W-100-32)/3;G.forEach((g,i)=>{const gx=50+i*(gw+16);x.fillStyle=NAVY;rr(x,gx,y,gw,130,20);x.fill();x.textAlign="center";x.fillStyle="#fff";
    let fs=58;x.font=`800 ${fs}px ${FD}`;while(x.measureText(g[0]).width>gw-24&&fs>30){fs-=2;x.font=`800 ${fs}px ${FD}`}x.fillText(g[0],gx+gw/2,y+72);
    x.fillStyle="#c8d2eb";x.font=`500 24px ${FB}`;x.fillText(g[1],gx+gw/2,y+110)});
  y+=160;
  // tabla (solo lo que hay)
  const S=[];if(r.a)S.push(["Hora de inicio",hora(r.a)],["Hora de fin",hora(r.b)]);
  if(r.mov)S.push(["Tiempo en movimiento",hm(r.mov)]);if(r.mov&&r.tot)S.push(["Tiempo parado",hm(Math.max(0,r.tot-r.mov))]);
  if(r.tot)S.push(["Velocidad media",nf(r.KM/(r.tot/3600),1)+" km/h"]);if(r.mov)S.push(["Velocidad en movimiento",nf(r.KM/(r.mov/3600),1)+" km/h"]);
  if(r.mov){const v=r.KM/(r.mov/3600),mpk=60/v;S.push(["Ritmo en movimiento",`${Math.floor(mpk)}:${String(Math.round(mpk%1*60)).padStart(2,"0")} min/km`])}
  if(r.vmax)S.push(["Velocidad máxima",nf(r.vmax,1)+" km/h"]);
  S.push(["Subida","↗ +"+nfm(r.up)+" m"],["Bajada","↘ −"+nfm(r.dn)+" m"]);
  if(r.mx!=null)S.push(["Altura máxima",nfm(r.mx)+" m"],["Altura mínima",nfm(r.mn)+" m"]);
  if(r.tup&&r.tdn)S.push(["Tiempo subiendo",hm(r.tup)],["Tiempo bajando",hm(r.tdn)],["Ritmo de subida",nfm(r.up/(r.tup/3600))+" m/h"],["Ritmo de bajada",nfm(r.dn/(r.tdn/3600))+" m/h"]);
  if(S.length%2)S.push(["",""]);
  const cw=(W-100-24)/2;S.forEach((s,i)=>{const sx=50+(i%2)*(cw+24),sy=y+Math.floor(i/2)*84;
    if(i%4===0){x.fillStyle="#f6f8fb";x.fillRect(50,sy-6,W-100,84)}
    x.textAlign="left";x.fillStyle=GRIS;x.font=`500 24px ${FB}`;x.fillText(s[0],sx+18,sy+26);
    x.fillStyle=s[0]==="Subida"?SUBE:s[0]==="Bajada"?BAJA:INK;x.font=`700 36px ${FB}`;x.fillText(s[1],sx+18,sy+66)});
  y+=Math.ceil(S.length/2)*84+34;
  if(!r.T&&!r.a){x.fillStyle=GRIS;x.font=`italic 500 23px ${FB}`;x.textAlign="left";x.fillText("Este track no tiene la hora de cada punto: sin horas ni velocidades.",50,y);y+=46}
  // perfil
  if(r.conE){x.textAlign="left";x.fillStyle=NAVY;x.font=`800 34px ${FD}`;x.fillText("PERFIL",50,y+28);y+=56;
    const p0=110,p1=W-50,ph=330,py0=y+20,py1=py0+ph,Lm=r.D[r.D.length-1]||1;
    const st=r.mx-r.mn>900?200:100,mn=Math.floor((r.mn-40)/st)*st,mx=Math.ceil((r.mx+60)/st)*st;
    const X=d=>p0+d/Lm*(p1-p0),Y=e=>py1-(e-mn)/(mx-mn)*ph;
    x.font=`500 22px ${FB}`;x.strokeStyle=RAYA;x.lineWidth=2;
    for(let e=mn+st;e<mx;e+=st){x.beginPath();x.moveTo(p0,Y(e));x.lineTo(p1,Y(e));x.stroke();x.fillStyle=GRIS;x.textAlign="right";x.fillText(nfm(e),p0-12,Y(e)+8)}
    const kst=r.KM>30?10:r.KM>12?4:r.KM>5?2:1;x.textAlign="center";for(let k=0;k<=r.KM-kst*.4;k+=kst)x.fillText(String(k),X(k*1000),py1+34);x.textAlign="right";x.fillText("km",p1,py1+34);
    const el=d=>{let lo=0,hi=r.D.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(r.D[m]<d)lo=m;else hi=m}const u=r.D[hi]>r.D[lo]?(d-r.D[lo])/(r.D[hi]-r.D[lo]):0;return r.E[lo]+(r.E[hi]-r.E[lo])*u};
    for(let d=0;d<Lm;d+=100){const d2=Math.min(d+100,Lm),e1=el(d),e2=el(d2);x.fillStyle=pend((e2-e1)/(d2-d||1)*100);x.beginPath();x.moveTo(X(d),py1);x.lineTo(X(d),Y(e1));x.lineTo(X(d2),Y(e2));x.lineTo(X(d2),py1);x.closePath();x.fill()}
    x.strokeStyle=INK;x.lineWidth=4;x.lineJoin="round";x.beginPath();for(let d=0;d<=Lm;d+=25){const yy=Y(el(d));d?x.lineTo(X(d),yy):x.moveTo(X(d),yy)}x.stroke();
    if(r.T){const t0=new Date(r.T[0]);const h0=new Date(t0);h0.setMinutes(0,0,0);h0.setHours(h0.getHours()+1);const paso=(r.tot||0)>6*3600?2:1;
      for(let h=+h0;h<r.T[r.T.length-1];h+=paso*36e5){let i=0;while(i<r.T.length-1&&r.T[i]<h)i++;const hx=X(r.D[i]);x.strokeStyle="rgba(110,116,128,.55)";x.lineWidth=1.5;x.beginPath();x.moveTo(hx,py0);x.lineTo(hx,py1);x.stroke();
        x.fillStyle=GRIS;x.textAlign="left";x.font=`500 20px ${FB}`;x.fillText(hora(new Date(h)),hx+4,py0+2)}}
    cs.slice(0,9).forEach((s,n)=>{let bi=0,bd=1e18;r.P.forEach((p,i)=>{const dd=dist(p,[s.lat,s.lon]);if(dd<bd){bd=dd;bi=i}});const cx=X(r.D[bi]),cy=Y(r.E[bi])-14;
      x.fillStyle=NAVY;x.beginPath();x.arc(cx,cy-12,17,0,7);x.fill();x.fillStyle="#fff";x.font=`700 22px ${FB}`;x.textAlign="center";x.fillText(String(n+1),cx,cy-4)});
    y=py1+60;let lx=110;x.font=`500 22px ${FB}`;x.textAlign="left";
    [["#4caf50","<10 %"],["#cdbe28","10-20"],["#f58c1e","20-30"],["#dc3228","30-40"],["#82141e",">40 %"]].forEach(([c2,tt])=>{x.fillStyle=c2;rr(x,lx,y,26,26,6);x.fill();x.fillStyle=GRIS;x.fillText(tt,lx+34,y+20);lx+=150});
    y+=64}
  // mapa
  x.textAlign="left";x.fillStyle=NAVY;x.font=`800 34px ${FD}`;x.fillText("MAPA",50,y+28);y+=56;
  const mw=W-100,M=await mapa(r.P,mw,1000),m=M.x;
  m.lineJoin=m.lineCap="round";m.beginPath();r.P.forEach((p,i)=>{const [u,v]=M.pr(p[0],p[1]);i?m.lineTo(u,v):m.moveTo(u,v)});
  m.strokeStyle="#fff";m.lineWidth=11;m.stroke();m.strokeStyle="#ff1aa8";m.lineWidth=6;m.stroke();
  const pun=(p,col)=>{const [u,v]=M.pr(p[0],p[1]);m.fillStyle="#fff";m.beginPath();m.arc(u,v,17,0,7);m.fill();m.fillStyle=col;m.beginPath();m.arc(u,v,12,0,7);m.fill()};
  pun(r.P[r.P.length-1],"#c3262e");pun(r.P[0],"#2e9e44");
  cs.slice(0,9).forEach((s,n)=>{const [u,v]=M.pr(s.lat,s.lon);m.fillStyle=NAVY;m.strokeStyle="#fff";m.lineWidth=4;m.beginPath();m.arc(u,v,20,0,7);m.fill();m.stroke();m.fillStyle="#fff";m.font=`700 24px ${FB}`;m.textAlign="center";m.fillText(String(n+1),u,v+8)});
  const kp=M.mpk;m.fillStyle="rgba(255,255,255,.9)";m.fillRect(20,M.h-46,kp+30,34);m.strokeStyle=INK;m.lineWidth=5;m.beginPath();m.moveTo(30,M.h-20);m.lineTo(30+kp,M.h-20);m.stroke();
  m.fillStyle=INK;m.font=`600 20px ${FB}`;m.textAlign="center";m.fillText("1 km",30+kp/2,M.h-26);
  if(M.limpio){const at=M.ign?"© Instituto Geográfico Nacional":"© OpenTopoMap · © OpenStreetMap";m.font=`500 18px ${FB}`;const aw=m.measureText(at).width+20;m.fillStyle="rgba(255,255,255,.9)";m.fillRect(mw-aw,M.h-30,aw,30);m.fillStyle=GRIS;m.textAlign="right";m.fillText(at,mw-10,M.h-9)}
  x.save();rr(x,50,y,mw,M.h,18);x.clip();x.drawImage(M.c,50,y);x.restore();y+=M.h+22;
  x.font=`500 24px ${FB}`;x.textAlign="left";[["#2e9e44","Salida"],["#c3262e","Llegada"]].forEach(([c2,tt],i)=>{x.fillStyle=c2;x.beginPath();x.arc(72+i*220,y+12,12,0,7);x.fill();x.fillStyle=INK;x.fillText(tt,94+i*220,y+21)});
  y+=58;
  // cumbres
  if(cs.length){x.fillStyle=NAVY;x.font=`800 34px ${FD}`;x.fillText(cs.length===1?"CUMBRE":"CUMBRES",50,y+28);y+=60;
    cs.slice(0,9).forEach((s,n)=>{x.fillStyle=NAVY;x.beginPath();x.arc(70,y+18,20,0,7);x.fill();x.fillStyle="#fff";x.font=`700 22px ${FB}`;x.textAlign="center";x.fillText(String(n+1),70,y+26);
      x.textAlign="left";x.fillStyle=INK;x.font=`600 32px ${FB}`;const nm=String(s.c||s.n||"").replace(/\s*\([\d.,]+\s*m\.?\)\s*$/,"");x.fillText(nm,106,y+30,W-320);
      if(s.a){x.textAlign="right";x.font=`700 32px ${FB}`;x.fillText(nfm(s.a)+" m",W-50,y+30)}y+=58});y+=14}
  // pie
  x.fillStyle=NAVY;x.fillRect(0,y,W,90);x.fillStyle="#c8d2eb";x.font=`500 26px ${FB}`;x.textAlign="center";x.fillText("Grabado con Andariega · losdelasclaras.github.io/rutas",W/2,y+54);y+=90;
  const o=document.createElement("canvas");o.width=W;o.height=y;o.getContext("2d").drawImage(c,0,0);return o}

async function hacer(t){
  if(!window.TARJETA||!TARJETA.ensena){toast("No se puede crear el informe en este móvil");return}
  toast("Preparando el informe… (unos segundos, el mapa tarda un poco)",5000);
  try{if(document.fonts&&document.fonts.load)await Promise.all([document.fonts.load(`800 54px ${FD}`),document.fonts.load(`500 24px ${FB}`),document.fonts.load(`700 36px ${FB}`)]).catch(()=>{});
    const cv=await haz(t);const nm=String(t.n||"recorrido").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w]+/g,"-").toLowerCase().slice(0,40);
    await TARJETA.ensena(cv,`andariega-informe-${nm}.jpg`,`📄 ${t.n||"Mi recorrido"} · informe de mi salida con Andariega`)}
  catch(e){console.warn(e);toast("No se ha podido crear el informe");if(window.DIAG)DIAG.apunta("informe",String(e&&e.message||e))}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-mtinf]");if(!b||!window.MISPUNTOS)return;const t=MISPUNTOS.tracks().find(x=>String(x.id)===b.dataset.mtinf);if(t)hacer(t)});
window.INFORME={hacer,haz};
})();

/* 23 dic 2026 (idea de José Vallina): leer la entrada del blog mientras sigues la ruta.
   BLOGTXT.prepara(url): baja el texto y las fotos (enlaces) de la entrada y lo guarda en el móvil, para leerlo sin cobertura.
   BLOGTXT.abre(url, fraccion, titulo): pantalla de lectura que se abre por la parte del texto que toca según lo que llevas
   de ruta (aproximado: las entradas cuentan la ruta en orden).
   Blogs de Blogger (losdelasclaras, Camudando, Cienfuegos): feed del mes de la entrada, con JSONP (no dejan fetch).
   Blogs de WordPress (Rutinas Varias, Gata con botas, Al filo): /wp-json/wp/v2/posts?slug=…
   El mismo código va copiado en la pantalla de grabar del APK (grabar.html). */
(function(){
const K="ldc-bt:",IX="ldc-bt-idx",MAX=15;
const lg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},ld=k=>{try{localStorage.removeItem(k)}catch(e){}};
const ls=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const clave=u=>String(u||"").replace(/^https?:\/\/(www\.)?/,"").replace(/\.blogspot\.[a-z.]+\//,".blogspot.com/").replace(/[?#].*$/,"").replace(/\/$/,"");
function lee(u){try{return JSON.parse(lg(K+clave(u))||"null")}catch(e){return null}}
function guarda(u,o){const c=clave(u);let ix=[];try{ix=JSON.parse(lg(IX)||"[]")}catch(e){}
  ix=ix.filter(x=>x!==c);ix.push(c);while(ix.length>MAX)ld(K+ix.shift());
  const j=JSON.stringify(o);while(!ls(K+c,j)&&ix.length>1)ld(K+ix.shift());ls(IX,JSON.stringify(ix))}
const jp=(src,ms)=>new Promise((ok,ko)=>{const cb="__bt"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),s=document.createElement("script");
  const fin=()=>{clearTimeout(t);try{delete window[cb]}catch(e){window[cb]=undefined}s.remove()};
  const t=setTimeout(()=>{fin();ko(new Error("tiempo"))},ms||20000);window[cb]=d=>{fin();ok(d)};s.onerror=()=>{fin();ko(new Error("red"))};
  s.src=src+(src.includes("?")?"&":"?")+"alt=json-in-script&callback="+cb;document.head.appendChild(s)});
async function baja(u){const U=new URL(u),ruta=U.pathname.replace(/\/$/,"");
  const m=ruta.match(/^\/(\d{4})\/(\d{2})\/[^/]+\.html$/);
  if(m){/* Blogger: las entradas de ese mes (con dos días de margen por la hora) */
    const y=+m[1],mo=+m[2],f=d=>d.toISOString().slice(0,19);
    const host=U.host.replace(/\.blogspot\.[a-z.]+$/i,".blogspot.com");
    const d=await jp(`https://${host}/feeds/posts/default?max-results=150&published-min=${f(new Date(Date.UTC(y,mo-1,1)-2*864e5))}&published-max=${f(new Date(Date.UTC(y,mo,1)+2*864e5))}`);
    const e=((d.feed&&d.feed.entry)||[]).find(x=>(x.link||[]).some(l=>l.rel==="alternate"&&clave(l.href)===clave(u)));
    if(!e)throw new Error("no está");
    return{ti:e.title&&e.title.$t||"",h:(e.content&&e.content.$t)||(e.summary&&e.summary.$t)||""}}
  /* WordPress */
  const sl=ruta.split("/").filter(Boolean).pop();if(!sl)throw new Error("no está");
  for(const ty of["posts","pages"]){const r=await fetch(`${U.origin}/wp-json/wp/v2/${ty}?slug=${encodeURIComponent(sl)}&_fields=title,content`);
    if(!r.ok)continue;const j=await r.json();if(j&&j[0])return{ti:j[0].title&&j[0].title.rendered||"",h:j[0].content&&j[0].content.rendered||""}}
  throw new Error("no está")}
/* HTML → bloques: ["p",texto] · ["h",título] · ["i",foto]. Sin mapas, vídeos ni scripts */
function bloques(h){const doc=new DOMParser().parseFromString("<div>"+h+"</div>","text/html"),out=[];let buf="";
  const BL=/^(P|DIV|LI|UL|OL|BLOCKQUOTE|TR|TABLE|TBODY|SECTION|ARTICLE|FIGURE|FIGCAPTION|PRE|DL|DT|DD|CENTER|HR)$/;
  const flush=()=>{const t=buf.replace(/\s+/g," ").trim();buf="";if(t&&t.length>1&&!/^[\s\u00a0·•.\-–—_*]+$/.test(t))out.push(["p",t])};
  const foto=e=>{let s=e.getAttribute("data-src")||e.getAttribute("data-lazy-src")||e.getAttribute("src")||"";if(!s||/^data:/.test(s))return;
    const w=+e.getAttribute("width")||0;if(w&&w<80)return;
    if(/googleusercontent|bp\.blogspot|blogger\.com\/img/.test(s))s=s.replace(/\/[swh]\d+(-[a-z0-9-]+)?\//,"/s1000/").replace(/=[swh]\d+(-[a-z0-9-]+)?$/,"=s1000");
    s=s.replace(/^\/\//,"https://").replace(/^http:/,"https:");if(!/^https:/.test(s))return;
    if(out.length&&out[out.length-1][0]==="i"&&out[out.length-1][1]===s)return;flush();out.push(["i",s])};
  const anda=n=>{for(const c of n.childNodes){
    if(c.nodeType===3){buf+=c.nodeValue;continue}if(c.nodeType!==1)continue;const t=c.tagName;
    if(/^(SCRIPT|STYLE|IFRAME|NOSCRIPT|OBJECT|EMBED|VIDEO|AUDIO|FORM|BUTTON|SVG|CANVAS)$/.test(t))continue;
    if(t==="IMG"){foto(c);continue}if(t==="BR"){flush();continue}
    if(/^H[1-6]$/.test(t)){flush();const x=c.textContent.replace(/\s+/g," ").trim();if(x)out.push(["h",x]);c.querySelectorAll("img").forEach(foto);continue}
    if(BL.test(t)){flush();anda(c);flush();continue}
    anda(c)}};
  anda(doc.body);flush();
  let n=0;const r=[];for(const b of out){n+=b[0]==="i"?0:b[1].length;if(n>90000)break;r.push(b)}return r}
const tit=t=>{const d=document.createElement("textarea");d.innerHTML=t||"";return d.value.trim()};
const pend=new Map();
function prepara(u){if(!u||!/^https?:\/\//.test(u))return Promise.resolve(null);const ya=lee(u);if(ya)return Promise.resolve(ya);
  if(pend.has(u))return pend.get(u);
  const p=baja(u).then(x=>{const o={u,ti:tit(x.ti),b:bloques(x.h),t:Date.now()};if(o.b.length)guarda(u,o);return o.b.length?o:null}).finally(()=>pend.delete(u));
  pend.set(u,p);return p}
/* ---------- pantalla de lectura ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let V=null;
function css(){if(document.getElementById("bt-css"))return;const s=document.createElement("style");s.id="bt-css";s.textContent=`
#bt{position:fixed;inset:0;z-index:100000;background:#fff;color:#1b1b1b;display:flex;flex-direction:column;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#bt .bth{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 8px 14px;border-bottom:1px solid #e3e3e3;background:#fff}
#bt .bth b{flex:1;font-size:17px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#bt .btx{flex:0 0 auto;width:48px;height:48px;border:0;border-radius:24px;background:#f0f0f0;color:#1b1b1b;font-size:22px;font-weight:700}
#bt .btb{display:flex;gap:8px;padding:8px 10px;border-bottom:1px solid #eee;background:#fafafa;flex-wrap:wrap}
#bt .btb button,#bt .btb a{flex:1 1 30%;min-height:44px;display:flex;align-items:center;justify-content:center;border:1px solid #d6d6d6;border-radius:10px;background:#fff;color:#1b1b1b;font:inherit;font-size:14.5px;font-weight:700;text-decoration:none;padding:4px 6px;text-align:center}
#bt .btc{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:6px max(18px,calc(50% - 380px)) calc(env(safe-area-inset-bottom,0px) + 60px)}
#bt .btc p{font-size:19px;line-height:1.6;margin:0 0 14px}
#bt .btc h3{font-size:21px;line-height:1.3;margin:22px 0 10px}
#bt .btc img{display:block;width:100%;height:auto;border-radius:8px;margin:6px 0 14px;background:#eee;min-height:60px}
#bt .btaqui{margin:10px 0 14px;padding:10px 14px;border-radius:10px;background:#c3262e;color:#fff;font-size:16px;font-weight:800;line-height:1.35}
#bt .btaqui small{display:block;font-weight:600;opacity:.9;font-size:13.5px}
#bt .btmsg{padding:30px 6px;font-size:18px;line-height:1.5;text-align:center;color:#444}`;document.head.appendChild(s)}
function cierra(){if(!V)return;V.remove();V=null}
function pinta(o,u,fr){const c=V.querySelector(".btc");
  if(!o){c.innerHTML=`<div class="btmsg">${navigator.onLine===false?"📵 Sin cobertura y la entrada no estaba guardada en el móvil.<br><br>La próxima vez ábrela antes de salir, con datos o wifi: se queda guardada.":"No he podido traer el texto de la entrada."}<br><br><a href="${esc(u)}" target="_blank" rel="noopener">🔗 Abrir la entrada en el blog</a></div>`;return}
  const ti=V.querySelector(".bth b");if(o.ti)ti.textContent=o.ti;
  let tot=0;for(const b of o.b)tot+=b[0]==="i"?120:b[1].length;
  const f=0/* 29 dic 2026 (Jonathan): sin la franja «Vas más o menos por aquí»; se abre por el principio */,meta=tot*f;let acc=0,iq=-1;
  if(f>0.02)for(let i=0;i<o.b.length;i++){if(acc>=meta){iq=i;break}acc+=o.b[i][0]==="i"?120:o.b[i][1].length}
  if(f>0.02&&iq<0)iq=o.b.length;
  const pct=Math.round(f*100),aq=`<div class="btaqui" id="bt-aqui">📍 Vas más o menos por aquí (${pct} % de la ruta)<small>Aproximado: según lo que llevas recorrido</small></div>`;
  let h="";o.b.forEach((b,i)=>{if(i===iq)h+=aq;h+=b[0]==="p"?`<p>${esc(b[1])}</p>`:b[0]==="h"?`<h3>${esc(b[1])}</h3>`:`<img loading="lazy" alt="" src="${esc(b[1])}" onerror="this.remove()">`});
  if(iq===o.b.length)h+=aq;c.innerHTML=h;
  /* las fotos de antes de la franja cambian de alto al cargar: se vuelve a la franja hasta que toques o muevas el texto */
  const a=c.querySelector("#bt-aqui");if(!a)return;const ir=()=>{c.scrollTop=Math.max(0,a.offsetTop-c.offsetTop-40)};let fijo=true;
  for(const ev of["touchstart","wheel","pointerdown","keydown"])c.addEventListener(ev,()=>{fijo=false},{once:true,passive:true});
  c.querySelectorAll("img").forEach(im=>{if(!im.complete)im.addEventListener("load",()=>{if(fijo&&V)ir()})});
  requestAnimationFrame(ir);setTimeout(()=>{if(fijo&&V)ir()},1500)}
function abre(u,fr,ti){if(!u)return;css();cierra();
  V=document.createElement("div");V.id="bt";V.setAttribute("role","dialog");
  V.innerHTML=`<div class="bth"><b>${esc(ti||"La entrada del blog")}</b><button class="btx" aria-label="Cerrar" data-btx>✕</button></div>
  <div class="btb"><button data-btini>⬆ Al principio</button><a href="${esc(u)}" target="_blank" rel="noopener">🔗 Abrir en el blog</a></div>
  <div class="btc"><div class="btmsg">Cargando la entrada…</div></div>`;
  document.body.appendChild(V);
  V.addEventListener("click",e=>{if(e.target.closest("[data-btx]")){cierra();return}
    const c=V.querySelector(".btc");if(e.target.closest("[data-btini]")){c.scrollTop=0;return}
    if(e.target.closest("[data-btaqui]")){const a=c.querySelector("#bt-aqui");if(a)c.scrollTop=Math.max(0,a.offsetTop-c.offsetTop-40)}});
  const ya=lee(u);if(ya){pinta(ya,u,fr);return}
  prepara(u).then(o=>{if(V)pinta(o,u,fr)}).catch(()=>{if(V)pinta(null,u,fr)})}
document.addEventListener("keydown",e=>{if(V&&e.key==="Escape")cierra()});
window.BLOGTXT={prepara,abre,cierra,abierto:()=>!!V,lee,bloques,baja};
})();

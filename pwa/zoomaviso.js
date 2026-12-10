/* ---------- 🔍 Aviso de «todo se ve pequeñito» (10 dic 2026) ----------
   Cienfuegos: la app de Android salía a la mitad de tamaño y no dejaba ampliar. No era la app: Chrome tenía el zoom
   bajado (Ajustes › Accesibilidad › Zoom) o el «Sitio de escritorio» activado, y la app Android se abre con Chrome.
   La app no puede cambiar ese ajuste de Chrome, pero sí darse cuenta: en un móvil, el ancho de la página (innerWidth)
   coincide con el de la pantalla (screen); si es bastante mayor, Chrome está mostrando la página en pequeño.
   Entonces sale un aviso grande (escalado para que se lea) con los pasos para arreglarlo. Una vez por sesión.
   Solo avisa si se ve PEQUEÑO: el zoom alto (letra grande a propósito) no se toca.
   Para quitarlo: borrar 'zoomaviso' de _mods en build_pwa.py. */
(function(){
const movil=(navigator.maxTouchPoints||0)>0&&/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||"");
if(!movil)return;
let hecho=false;
try{if(sessionStorage.getItem("ldc-zoomx"))return}catch(e){}
function mide(){
  const sw=screen.width||0,sh=screen.height||0;if(!sw||!sh)return 0;
  const ancho=innerWidth>innerHeight?Math.max(sw,sh):Math.min(sw,sh);   // ancho de pantalla en la orientación actual
  return innerWidth/ancho;
}
function mira(){
  if(hecho)return;const r=mide();if(r<1.25)return;            // pantalla partida o normal: r ≤ 1
  if(document.querySelector(".bvbg")){setTimeout(mira,4000);return}   // espera a que se cierre la bienvenida
  hecho=true;
  const pct=Math.round(100/r/5)*5,escritorio=innerWidth>=960;
  try{window.DIAG&&DIAG.apunta("pantalla",`se ve pequeño: innerWidth ${innerWidth} · screen ${screen.width}×${screen.height} · dpr ${devicePixelRatio} · ~${pct}%${escritorio?" · ¿sitio de escritorio?":""}`)}catch(e){}
  const bg=document.createElement("div");
  bg.style.cssText="position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center";
  const c=document.createElement("div");
  c.style.cssText=`zoom:${r.toFixed(3)};width:min(340px,calc(${100/r}vw - 24px));background:#fff;color:#1d2433;border-radius:16px;padding:18px 18px 14px;font:16px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.35)`;
  c.innerHTML=`<div style="font-weight:800;font-size:19px;margin-bottom:6px">🔍 La app se ve muy pequeña</div>
  <p style="margin:0 0 10px">No es la app: es un ajuste de <b>Chrome</b>, que es con lo que se abre Andariega${escritorio?"":` (ahora está al ${pct} %)`}. Se arregla en un momento:</p>
  <ol style="margin:0 0 10px;padding-left:20px">
   <li>Abre <b>Chrome</b> › <b>⋮</b> › <b>Ajustes</b> › <b>Accesibilidad</b>.</li>
   <li>Pon el <b>Zoom</b> al <b>100 %</b>. Si debajo sale <i>losdelasclaras.github.io</i>, bórrala de la lista.</li>
   <li>En <b>Ajustes</b>, mira también que <b>Sitio de escritorio</b> esté desactivado.</li>
   <li>Cierra Andariega del todo y vuelve a abrirla.</li>
  </ol>
  <button type="button" style="width:100%;border:0;border-radius:12px;background:#c4222b;color:#fff;font:700 17px system-ui,sans-serif;padding:12px">Entendido</button>`;
  c.querySelector("button").onclick=()=>{bg.remove();try{sessionStorage.setItem("ldc-zoomx","1")}catch(e){}};
  bg.appendChild(c);document.body.appendChild(bg);
}
addEventListener("load",()=>setTimeout(mira,2500));
let t=null;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(mira,1500)});
})();

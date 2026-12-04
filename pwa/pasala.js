/* ---------- 📲 Pasar la app a un amigo (4 dic 2026, idea de Rocío) ----------
   En el panel de tu cuenta (el muñequito de arriba a la derecha), al final: abre lo de compartir del móvil (WhatsApp, Telegram…)
   con un mensaje corto y el enlace de la página de presentación, que explica cómo instalarla paso a paso según el móvil. */
(function(){
const URL_APP="https://losdelasclaras.github.io/rutas/app/";
const TXT="🥾 Mira esta app de rutas de montaña: Andariega. Junta las rutas de varios blogs de montaña, con mapas, tracks y cumbres, y se puede usar sin cobertura. Abre el enlace desde el móvil y sigue los pasos para instalarla:";
document.head.insertAdjacentHTML("beforeend",`<style>.pasala{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:50px;margin:14px 0 2px;border-radius:14px;border:0;background:#1f6b33;color:#fff;font:inherit;font-weight:800;font-size:16.5px;cursor:pointer}</style>`);
async function pasa(){try{if(navigator.share){await navigator.share({title:"Andariega",text:TXT,url:URL_APP});return}}catch(e){if(e&&e.name==="AbortError")return}
  const t=TXT+" "+URL_APP;try{await navigator.clipboard.writeText(t);toast("Mensaje copiado: pégalo en WhatsApp o donde quieras")}catch(e){location.href="https://wa.me/?text="+encodeURIComponent(t)}}
window.PASALA=pasa;
const pon=()=>{const d=document.querySelector(".accdlg");if(!d||d.querySelector(".pasala")||!d.innerHTML.trim())return;
  d.insertAdjacentHTML("beforeend",`<button type="button" class="pasala" data-pasala>📲 Pasar la app a un amigo</button>`)};
{const d=document.querySelector(".accdlg");if(d)new MutationObserver(pon).observe(d,{childList:true})}
document.addEventListener("click",e=>{if(e.target.closest("[data-pasala]")){e.preventDefault();e.stopPropagation();pasa()}},true);
})();

/* ---------- 🔗 foto desde un enlace (17 dic 2026, Jonathan) ----------
   Para todos los sitios donde se pone una foto: en vez de subirla del móvil, se pega la dirección de la imagen.
   La imagen se queda en su web; solo se guarda la dirección. Antes de guardarla se comprueba que se ve. */
(function(){
const tst=(m,t)=>{try{toast(m,t)}catch(e){}};
async function prueba(u){const im=new Image();let ok=false;
  await new Promise(r=>{const to=setTimeout(r,10000);im.onload=()=>{ok=im.naturalWidth>20;clearTimeout(to);r()};im.onerror=()=>{clearTimeout(to);r()};im.src=u});return ok}
function limpia(u){u=String(u||"").trim();if(!u)return"";if(!/^https?:\/\//i.test(u))u="https://"+u;u=u.replace(/^http:\/\//i,"https://");return /^https:\/\/[^\s/]+\.[^\s]+$/i.test(u)?u.slice(0,1000):null}
/* pide(): pregunta el enlace, lo comprueba y devuelve la dirección (o null si se cancela o no vale) */
async function pide(){let u=prompt("Pega el enlace de la foto.\n\nTiene que ser la dirección de la propia imagen: en el navegador, mantén el dedo sobre la foto › «Copiar dirección de la imagen».\nLos enlaces de compartir de Google Fotos o Drive normalmente no valen.","");
  if(u==null)return null;u=limpia(u);if(u==="")return null;if(!u){tst("Ese enlace no parece una dirección web",5000);return null}
  tst("Comprobando la foto…",3000);
  if(!(await prueba(u))){tst("Ese enlace no abre una imagen. Copia la dirección de la propia foto (que termine en .jpg, .png…) y vuelve a probar.",7000);return null}
  return u}
window.FOTOURL={pide,prueba,limpia,BTN:"🔗 Foto desde un enlace"};
})();

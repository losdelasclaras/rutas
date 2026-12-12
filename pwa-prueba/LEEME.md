# Versión de prueba (solo creadores)

Aquí van **solo** los archivos de `pwa/` que cambian en la prueba, enteros y ya retocados. El robot (paso «Versión de prueba»)
compila la app con ellos encima y la publica en https://losdelasclaras.github.io/rutas/prueba/ — la app normal no cambia.

Para rehacer solo la prueba: Actions › «Robot de la app» › Run workflow › marcar «Solo rehacer la versión de prueba».

Para pasarla a todos: copiar estos archivos a `pwa/` (¡ojo si `pwa/` ha cambiado mientras tanto!), dejar esta carpeta solo con
este LEEME y lanzar el robot (mejor de noche).

En prueba ahora (12 dic 2026):
- `resumen.js` · `mistracks.js`: cumbres subidas automáticas (idea de Alex). Al guardar un track traído de otra app con horas
  (Wikiloc, Strava, reloj…) pregunta «¿Las subiste tú?»; botón «🏔️ Buscar cumbres subidas» en cada track; al marcar
  «Lo he hecho» también pregunta; las cumbres marcadas quedan como puntos ⛰️ dentro del track.

En prueba en el APK (12 dic 2026), publicado como LdC-Rutas-prueba.apk (commit con «[prueba]» en la rama android):
- «📡 Compartir en directo» al grabar (idea de Rocío): Grabar.kt (objeto Directo) + assets/grabar.html (botón 📡).
  Se ve en https://losdelasclaras.github.io/rutas/directo.html#<código>. ⚠ Ya está en la rama android: el próximo APK
  normal (commit sin «[prueba]») lo llevará a todos. Si aún no está probado, no publicar APK normal o quitarlo antes.

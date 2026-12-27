# Versión de prueba (solo creadores)

Aquí van **solo** los archivos de `pwa/` que cambian en la prueba, enteros y ya retocados. El robot (paso «Versión de prueba»)
compila la app con ellos encima y la publica en https://losdelasclaras.github.io/rutas/prueba/ — la app normal no cambia.

Para rehacer solo la prueba: Actions › «Robot de la app» › Run workflow › marcar «Solo rehacer la versión de prueba».

Para pasarla a todos: copiar estos archivos a `pwa/` (¡ojo si `pwa/` ha cambiado mientras tanto!), dejar esta carpeta solo con
este LEEME y lanzar el robot (mejor de noche).

En prueba ahora (26 dic 2026):
- (27 dic) Los nombres de alrededor del vídeo 3D ya se pasaron a todos (pwa/video3d.js).
- (27 dic) La prueba de la altura del IGN ya se pasó a todos (pwa/mispuntos.js, ignAlt).
- Quitados de aquí `resumen.js` y `mistracks.js` (cumbres subidas automáticas, 12 dic): ya estaban pasados a todos y las copias
  de aquí se habían quedado viejas.

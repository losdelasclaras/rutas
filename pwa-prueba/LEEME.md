# Versión de prueba (solo creadores)

Aquí van **solo** los archivos de `pwa/` que cambian en la prueba, enteros y ya retocados. El robot (paso «Versión de prueba»)
compila la app con ellos encima y la publica en https://losdelasclaras.github.io/rutas/prueba/ — la app normal no cambia.

Para rehacer solo la prueba: Actions › «Robot de la app» › Run workflow › marcar «Solo rehacer la versión de prueba».

Para pasarla a todos: copiar estos archivos a `pwa/` (¡ojo si `pwa/` ha cambiado mientras tanto!), dejar esta carpeta solo con
este LEEME y lanzar el robot (mejor de noche).

En prueba ahora (26 dic 2026):
- `video3d.js`: **nombres de alrededor en el vídeo 3D** (decidido el 23 dic): cumbres de todos los blogs y lugares a menos de
  700 m del recorrido, pueblos del buscador a menos de 1,5 km (aldeas 700 m); sin parar el vuelo, más pequeños, como mucho 3 a
  la vez y sin taparse. Lo que se pisa sigue como antes.
- (27 dic) La prueba de la altura del IGN ya se pasó a todos (pwa/mispuntos.js, ignAlt).
- Quitados de aquí `resumen.js` y `mistracks.js` (cumbres subidas automáticas, 12 dic): ya estaban pasados a todos y las copias
  de aquí se habían quedado viejas.

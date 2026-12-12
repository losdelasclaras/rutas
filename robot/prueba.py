#!/usr/bin/env python3
"""VERSIÓN DE PRUEBA (12 dic 2026): una copia de la app solo para los creadores, en losdelasclaras.github.io/rutas/prueba/

Cómo funciona:
  · pwa-prueba/ (en la rama datos) guarda SOLO los archivos de pwa/ que cambian en la prueba (copias enteras, ya retocadas).
  · Este script copia pwa/ a /tmp/pp, pone encima lo de pwa-prueba/, compila igual que la app normal (mismos datos, así que
    los archivos de datos con huella —tracks-*.json, colab-*.json— salen iguales que los publicados) y deja el index.html
    en prueba/ de la web, con <base href="../"> para que use todo lo de la app normal (datos, fotos, iconos, sw.js).
  · Lo que mira si hay versión nueva (build.txt) y la recarga apuntan a prueba/, para que la prueba no se «actualice» a la normal.
  · La app normal no cambia: a la gente no le sale nada.
  · Si pwa-prueba/ está vacío o no existe, se borra prueba/ de la web.
Para pasar la prueba a todos: copiar los archivos de pwa-prueba/ a pwa/ y vaciar pwa-prueba/ (lo hace Claude a mano)."""
import os, shutil, subprocess, sys

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # raíz de la rama datos
OV = os.path.join(D, 'pwa-prueba')
SITE = '/home/claude/pwa/site'                                    # la web (rama main), igual que la app normal
DEST = os.path.join(SITE, 'prueba')
T = '/tmp/pp'

def marca_cambios():
    os.makedirs('/home/claude/robot', exist_ok=True)
    open('/home/claude/robot/hay-cambios', 'w').write('1')

fs = [f for f in (os.listdir(OV) if os.path.isdir(OV) else []) if not f.startswith('.') and f != 'LEEME.md']
if not fs:
    if os.path.isdir(DEST):
        shutil.rmtree(DEST); marca_cambios(); print('🧪 Prueba: pwa-prueba/ vacío → se quita prueba/ de la web')
    else:
        print('🧪 Prueba: no hay nada en prueba')
    sys.exit(0)

shutil.rmtree(T, ignore_errors=True)
shutil.copytree(os.path.join(D, 'pwa'), T, ignore=shutil.ignore_patterns('site', '__pycache__'), symlinks=False)
for f in fs: shutil.copy(os.path.join(OV, f), os.path.join(T, f))
b = open(os.path.join(T, 'build_pwa.py')).read().replace('/home/claude/pwa/', T + '/')
open(os.path.join(T, 'build_pwa.py'), 'w').write(b)
os.makedirs(os.path.join(T, 'site'), exist_ok=True)
r = subprocess.run([sys.executable, 'build_pwa.py'], cwd=T, capture_output=True, text=True)
idx = os.path.join(T, 'site', 'index.html')
if not os.path.exists(idx):
    print('⚠ Prueba: no se ha podido compilar', r.stdout[-800:], r.stderr[-1500:]); sys.exit(0)

h = open(idx).read()
assert h.count('<head>') == 1
h = h.replace('<head>', '<head>\n<base href="../">', 1)
for a, z in (('fetch("build.txt?', 'fetch("prueba/build.txt?'), ('fetch("./?v=', 'fetch("prueba/?v=')):
    h = h.replace(a, z)
h = h.replace('</body>', '<div style="position:fixed;left:8px;top:112px;z-index:99999;background:#7a3cc8;color:#fff;'
              'font:700 11px system-ui,sans-serif;padding:3px 8px;border-radius:9px;pointer-events:none;opacity:.9">🧪 PRUEBA</div>\n</body>', 1)
h = h.replace('<title>', '<title>🧪 PRUEBA · ', 1)

os.makedirs(DEST, exist_ok=True)
viejo = open(os.path.join(DEST, 'index.html')).read() if os.path.exists(os.path.join(DEST, 'index.html')) else ''
if viejo != h:
    open(os.path.join(DEST, 'index.html'), 'w').write(h); marca_cambios()
for f in ('build.txt', 'version.txt'):
    if os.path.exists(os.path.join(T, 'site', f)): shutil.copy(os.path.join(T, 'site', f), os.path.join(DEST, f))
# archivos de datos con huella: si la prueba pide alguno que la web no tiene, se copia (normalmente son los mismos)
import glob
for p in glob.glob(os.path.join(T, 'site', '*-*.json')):
    n = os.path.basename(p)
    if n in h and not os.path.exists(os.path.join(SITE, n)):
        shutil.copy(p, os.path.join(SITE, n)); marca_cambios(); print('🧪 Prueba: copio', n)
print('🧪 Prueba publicada en prueba/ con:', ', '.join(fs))

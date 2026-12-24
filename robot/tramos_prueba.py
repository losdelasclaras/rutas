#!/usr/bin/env python3
"""PRUEBA (24 dic 2026): ¿qué parte de la entrada del blog toca en cada sitio del track?
Para unas pocas rutas: baja la entrada, la parte en bloques (igual que el lector de la app, pwa/blogtxt.js),
busca en cada título y párrafo nombres de lugar que estén a menos de 400 m del track (OpenStreetMap + puntos de la app)
y los ancla al punto del track más cercano. Escribe robot/tramos-prueba.json. No toca la app."""
import json, math, os, re, sys, unicodedata, urllib.request, urllib.parse, datetime, html
from bs4 import BeautifulSoup, NavigableString, Tag

RUTAS = sys.argv[1:] or [
    'https://losdelasclaras.blogspot.com/2026/12/travesia-otonal-entre-tarna-y-pendones.html',
    'https://losdelasclaras.blogspot.com/2026/12/fontun-y-machamedio-desde-villamanin.html',
    'https://losdelasclaras.blogspot.com/2026/11/ruta-al-pico-cicueta-o-castiecho-desde.html']
APP = 'datos/app/'
TR = json.load(open(next(f for f in (os.path.join('site', x) for x in os.listdir('site')) if re.search(r'/tracks-[0-9a-f]+\.json$', f))))

def get(u):
    r = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (robot de Andariega)'})
    return urllib.request.urlopen(r, timeout=60).read().decode('utf-8')

def entrada(u):
    m = re.search(r'blogspot\.com/(\d{4})/(\d{2})/', u); y, mo = int(m.group(1)), int(m.group(2))
    a = datetime.date(y, mo, 1) - datetime.timedelta(days=2); b = datetime.date(y + (mo == 12), mo % 12 + 1, 1) + datetime.timedelta(days=2)
    d = json.loads(get(f'https://losdelasclaras.blogspot.com/feeds/posts/default?alt=json&max-results=150&published-min={a}T00:00:00&published-max={b}T00:00:00'))
    for e in d['feed'].get('entry', []):
        if any(l['rel'] == 'alternate' and l['href'].split('?')[0] == u for l in e['link']):
            return e['title']['$t'], e['content']['$t']
    raise SystemExit('no encuentro ' + u)

BL = re.compile(r'^(p|div|li|ul|ol|blockquote|tr|table|tbody|section|article|figure|figcaption|pre|dl|dt|dd|center|hr)$')
def bloques(h):
    """Igual que bloques() de pwa/blogtxt.js: ['p',texto] · ['h',título] · ['i',foto]"""
    out, buf = [], ['']
    def flush():
        t = re.sub(r'\s+', ' ', buf[0]).strip(); buf[0] = ''
        if t and len(t) > 1 and not re.fullmatch(r'[\s\u00a0·•.\-–—_*]+', t): out.append(['p', t])
    def anda(n):
        for c in n.children:
            if isinstance(c, NavigableString):
                if c.__class__.__name__ in ('Comment', 'Doctype'): continue
                buf[0] += str(c); continue
            if not isinstance(c, Tag): continue
            t = c.name.lower()
            if t in ('script', 'style', 'iframe', 'noscript', 'object', 'embed', 'video', 'audio', 'form', 'button', 'svg', 'canvas'): continue
            if t == 'img': flush(); out.append(['i', c.get('src', '')]); continue
            if t == 'br': flush(); continue
            if re.fullmatch(r'h[1-6]', t):
                flush(); x = re.sub(r'\s+', ' ', c.get_text()).strip()
                if x: out.append(['h', x])
                continue
            if BL.match(t): flush(); anda(c); flush(); continue
            anda(c)
    anda(BeautifulSoup('<div>' + h + '</div>', 'html.parser').div); flush()
    return out

def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9ñ]+', ' ', s.replace("'", ' ').replace('’', ' ')).strip()

GEN = r'(pico|picu|picos|alto|altu|collado|collada|collau|coll|majada|mayada|mayau|braña|brana|vega|llano|sierra|cordal|cueto|cuetu|fuente|fuentona|fonte|puerto|portilla|pena|peña|canal|valle|reguero|regueru|riega|rio|río|arroyo|lago|laguna|refugio|cabana|cabaña|ermita|torre|alto de|monte|camino|senda|pista|puente|cueva|mirador|foz|foces)'
ART = r'(de|del|la|el|los|las|l|les|d)'
def variantes(n):
    v = {norm(n)}
    x = re.sub(rf'^{GEN}( {ART})* ', '', norm(n))
    if x != norm(n) and len(x) >= 5: v.add(x)
    return {a for a in v if len(a) >= 4}

def dist(a, b):
    dx = (a[1] - b[1]) * math.cos(math.radians(a[0])) * 111320; dy = (a[0] - b[0]) * 111320
    return math.hypot(dx, dy)

osm = json.load(open(APP + 'osm.json'))
pts = json.load(open(APP + 'data.json'))['pts']
GAZ = [(o[0], o[1], o[2], 'osm:' + o[3]) for o in osm] + [(p['c'], p['lat'], p['lon'], 'app') for p in pts if p.get('c')]

res = {}
for u in RUTAS:
    ln = TR.get(u)
    if not ln: print('sin track', u); continue
    km = [0.0]
    for i in range(1, len(ln)): km.append(km[-1] + dist(ln[i - 1], ln[i]) / 1000)
    lat0, lat1 = min(p[0] for p in ln) - .006, max(p[0] for p in ln) + .006
    lo0, lo1 = min(p[1] for p in ln) - .008, max(p[1] for p in ln) + .008
    cerca = []
    gaz = list(GAZ)
    # todos los nombres de OpenStreetMap de la zona (cumbres, collados, majadas, fuentes, ríos, pueblos, caminos…)
    q = f'[out:json][timeout:60];nwr["name"]({lat0},{lo0},{lat1},{lo1});out center tags;'
    for srv in ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'):
        try:
            r = urllib.request.Request(srv, data=('data=' + urllib.parse.quote(q)).encode(), headers={'User-Agent': 'Andariega robot'})
            el = json.loads(urllib.request.urlopen(r, timeout=90).read())['elements']
            for e in el:
                c = e.get('center') or e; t = e.get('tags', {})
                if 'lat' in c and t.get('name'): gaz.append((t['name'], c['lat'], c['lon'], 'osm:' + next((t[k] for k in ('natural', 'place', 'waterway', 'highway', 'amenity', 'tourism', 'mountain_pass') if k in t), '?')))
            print(f'  OpenStreetMap ({srv.split("/")[2]}): {len(el)} elementos con nombre'); break
        except Exception as e: print('  ⚠ OpenStreetMap', srv.split('/')[2], e)
    for n, la, lo, ty in gaz:
        if not (lat0 < la < lat1 and lo0 < lo < lo1): continue
        best = min(range(0, len(ln)), key=lambda i: dist((la, lo), ln[i]))
        d = dist((la, lo), ln[best])
        if d <= 400 and not any(x['n'] == n and abs(x['km'] - km[best]) < 0.3 for x in cerca): cerca.append({'n': n, 'lat': la, 'lon': lo, 'ty': ty, 'km': round(km[best], 2), 'd': round(d), 'i': best})
    ti, h = entrada(u); B = bloques(h)
    marcas = []
    for bi, b in enumerate(B):
        if b[0] == 'i': continue
        t = ' ' + norm(b[1]) + ' '
        hits = []
        for c in cerca:
            for v in variantes(c['n']):
                if ' ' + v + ' ' in t: hits.append(dict(c, v=v)); break
        if hits: marcas.append({'b': bi, 'tipo': b[0], 'hits': hits})
    # elegir un ancla por bloque: avanzar por el track (lo normal es contar la ruta en orden)
    prev = 0.0; anc = []
    for m in marcas:
        hs = sorted(m['hits'], key=lambda c: (c['km'] < prev - 0.3, abs(c['km'] - prev)))
        c = hs[0]; anc.append({'b': m['b'], 'n': c['n'], 'v': c['v'], 'km': c['km'], 'd': c['d'], 'lat': c['lat'], 'lon': c['lon'], 'otros': [x['n'] for x in hs[1:]][:4]})
        if c['km'] >= prev - 0.3: prev = max(prev, c['km'])
    res[u] = {'ti': ti, 'km': round(km[-1], 2), 'ln': [[round(p[0], 5), round(p[1], 5)] for p in ln[::3]],
              'bloques': [[b[0], b[1] if b[0] != 'i' else ''] for b in B], 'cerca': len(cerca),
              'nombres_cerca': sorted({c['n'] for c in cerca}), 'anclas': anc}
    print(f'{ti}: {len(B)} bloques, {len(cerca)} lugares a <400 m, {len(anc)} bloques anclados')
json.dump(res, open('datos/robot/tramos-prueba.json', 'w'), ensure_ascii=False, indent=0)

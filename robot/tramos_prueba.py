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
    s = re.sub(r'(\d)([a-zñ])', r'\1 \2', s)   # «9Vega Baxu» (número de etapa pegado al título)
    return re.sub(r'[^a-z0-9ñ]+', ' ', s.replace("'", ' ').replace('’', ' ')).strip()

GEN = r'(pico|picu|picos|alto|altu|collado|collada|collau|colla|collao|coll|majada|mayada|mayau|braña|brana|vega|llano|sierra|cordal|cueto|cuetu|fuente|fuentona|fonte|puerto|portilla|pena|peña|canal|valle|reguero|regueru|riega|rio|río|arroyo|lago|laguna|refugio|cabana|cabaña|ermita|torre|alto de|monte|camino|senda|pista|puente|cueva|mirador|foz|foces)'
ART = r'(de|del|la|el|los|las|l|les|d)'
def variantes(n, peso=False):
    v = {norm(n): 1.0}
    x = re.sub(rf'^{GEN}( {ART})* ', '', norm(n))
    if x != norm(n) and len(x) >= 5: v.setdefault(x, 0.5)
    v = {a: w for a, w in v.items() if len(a) >= 4}
    return v if peso else set(v)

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
    for srv in ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'):
        try:
            r = urllib.request.Request(srv, data=('data=' + urllib.parse.quote(q)).encode(), headers={'User-Agent': 'Andariega robot'})
            el = json.loads(urllib.request.urlopen(r, timeout=90).read())['elements']
            for e in el:
                c = e.get('center') or e; t = e.get('tags', {})
                if 'lat' in c and t.get('name'): gaz.append((t['name'], c['lat'], c['lon'], 'osm:' + next((t[k] for k in ('natural', 'place', 'waterway', 'highway', 'amenity', 'tourism', 'mountain_pass') if k in t), '?')))
            print(f'  OpenStreetMap ({srv.split("/")[2]}): {len(el)} elementos con nombre'); break
        except Exception as e: print('  ⚠ OpenStreetMap', srv.split('/')[2], e); __import__('time').sleep(15)
    LARGO = re.compile(r'^(cordal|sierra|valle|rio|riega|reguero|regueru|arroyo|cordillera|parque|carretera|ruta|camino|senda|gr |pr |canal)\b')
    for n, la, lo, ty in gaz:
        if LARGO.match(norm(n)) or ty in ('osm:river', 'osm:stream', 'osm:track', 'osm:path', 'osm:unclassified', 'osm:residential'): continue
        if not (lat0 < la < lat1 and lo0 < lo < lo1): continue
        ds = [dist((la, lo), q) for q in ln]
        if min(ds) > 400: continue
        pas = []   # cada vez que el track pasa cerca: el punto más cercano de esa pasada
        i = 0
        while i < len(ds):
            if ds[i] <= 400:
                j = i
                while j + 1 < len(ds) and ds[j + 1] <= 400: j += 1
                k = min(range(i, j + 1), key=lambda x: ds[x]); pas.append((round(km[k], 2), round(ds[k])))
                i = j + 1
            else: i += 1
        if not any(x['n'] == n for x in cerca): cerca.append({'n': n, 'lat': la, 'lon': lo, 'ty': ty, 'pas': pas, 'km': pas[0][0], 'd': min(p[1] for p in pas)})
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
    # ---- ETAPAS: los títulos de la descripción (numerados o con «↑ Recorrido»), como escriben Jonathan y Dani
    hs = [i for i, b in enumerate(B) if b[0] == 'h']
    et = [i for i in hs if re.match(r'^\s*\d+', B[i][1]) or 'Recorrido' in B[i][1]]
    etapas = []
    if len(et) >= 2:
        for n_, i in enumerate(et):
            fin = next((h for h in hs if h > i), len(B))
            if n_ + 1 < len(et): fin = min(fin, et[n_ + 1])
            tit = re.sub(r'\s*↑\s*Recorrido\s*$', '', B[i][1]).strip()
            cands = []   # (km, peso, nombre, distancia)
            nt = ' ' + norm(tit) + ' '
            pos = {c['n']: min((nt.find(' ' + v + ' ') for v in variantes(c['n']) if ' ' + v + ' ' in nt), default=-1) for c in cerca}
            def wv(n_, t_):   # cuánto vale que el texto nombre el sitio: 1 entero, 0,5 recortado
                return max((w for v, w in variantes(n_, True).items() if ' ' + v + ' ' in t_), default=0)
            pri = min((x for x in pos.values() if x >= 0), default=-1)   # «De X a Y»: la etapa empieza en X
            def es_fin(n_):   # el nombre va detrás de «a», «al», «hasta»: es donde termina la etapa
                x = pos.get(n_, -1); return x > 0 and re.search(r'\b(a|al|hasta|hacia)( (la|el|los|las|l))? $', nt[:x + 1]) is not None
            # la altitud del título («La majada de La Bolera (1.535 m)»): el track pasa por esa altura
            alt = re.findall(r'(\d\.?\d{3})\s*m\b', tit)
            if not alt:   # si el título no la dice, la del primer párrafo («…hacia la Collada de Gete (1.599 m)»)
                p1 = next((B[k][1] for k in range(i + 1, fin) if B[k][0] == 'p'), '')
                alt = re.findall(r'\((\d\.?\d{3})\s*m\)', p1)[:1]
            A = int(alt[-1].replace('.', '')) if alt else None
            def ele_en(kx):
                k = min(range(len(ln)), key=lambda q: abs(km[q] - kx)); return ln[k][2] if len(ln[k]) > 2 else None
            for c in cerca:
                vs = variantes(c['n'])
                peso = 0
                if pos[c['n']] >= 0: peso += (4 if pos[c['n']] == pri else 1) * wv(c['n'], nt)
                peso += min(2, sum(wv(c['n'], ' ' + norm(B[k][1]) + ' ') for k in range(i + 1, fin) if B[k][0] != 'i'))
                if peso:
                    for p in c['pas']:
                        w = peso * (1 if p[1] <= 120 else 0.6 if p[1] <= 250 else 0.3)
                        e_ = ele_en(p[0])
                        if A and e_ is not None and abs(e_ - A) <= 40: w += 3   # el sitio y la altura coinciden
                        cands.append((p[0], round(w, 2), c['n'], p[1], c['lat'], c['lon'], es_fin(c['n'])))
            if A and len(ln[0]) > 2:
                E = [q[2] for q in ln]; mx = max(E)
                if A >= mx - 30:
                    k = E.index(mx); cands.append((round(km[k], 2), 4, f'punto más alto ({mx} m)', 0, ln[k][0], ln[k][1], False))
                else:
                    q = 0
                    while q < len(E):
                        if abs(E[q] - A) <= 25:
                            r_ = q
                            while r_ + 1 < len(E) and abs(E[r_ + 1] - A) <= 25: r_ += 1
                            k = min(range(q, r_ + 1), key=lambda x: abs(E[x] - A))
                            cands.append((round(km[k], 2), 2.5, f'altura {A} m', 0, ln[k][0], ln[k][1], False)); q = r_ + 1
                        else: q += 1
            etapas.append({'b0': i, 'b1': fin, 'tit': tit, 'cands': cands})
        # elegir un sitio por etapa, en orden por el track, sumando el máximo de peso (programación dinámica)
        S = len(etapas); opts = [[None] + e['cands'] for e in etapas]; opts[0] = [None]   # la primera empieza en la salida
        best = [{} for _ in range(S)]
        for s_ in range(S):
            for j, o in enumerate(opts[s_]):
                w = o[1] if o else 0; k0 = o[0] if o else None
                if s_ == 0: best[s_][j] = (w, None, k0 if k0 is not None else 0.0); continue
                mejor = None
                for pj, (pw, _, pk) in best[s_ - 1].items():
                    if k0 is not None and k0 < pk - 0.3: continue
                    cand = (pw + w, pj, max(pk, k0) if k0 is not None else pk)
                    if not mejor or cand[0] > mejor[0]: mejor = cand
                if mejor: best[s_][j] = mejor
        j = max(best[-1], key=lambda x: best[-1][x][0]); el = []
        for s_ in range(S - 1, -1, -1):
            el.append(j); j = best[s_][j][1]
        el.reverse()
        for s_, j in enumerate(el):
            o = opts[s_][j]; etapas[s_]['ancla'] = {'n': o[2], 'km': o[0], 'd': o[3], 'lat': o[4], 'lon': o[5], 'peso': o[1], 'fin': o[6]} if o else None
            del etapas[s_]['cands']
        # dónde empieza cada etapa: la primera, en el km 0; las que no tienen sitio, entre sus vecinas
        kms = [e['ancla']['km'] if e['ancla'] and not e['ancla']['fin'] and e['ancla']['km'] < km[-1] - 0.4 else None for e in etapas]; kms[0] = 0.0   # la primera etapa empieza en la salida
        # si el sitio es donde termina la etapa, la etapa empieza donde acabó la anterior
        for s_ in range(1, S):
            e = etapas[s_]
            if e['ancla'] and (e['ancla']['fin'] or e['ancla']['km'] >= km[-1] - 0.4):   # o es la llegada
                prev = max([etapas[k]['ancla']['km'] for k in range(s_) if etapas[k]['ancla']] + [0.0])
                kms[s_] = round(min(e['ancla']['km'], prev + 0.1), 2)
        for s_ in range(S):
            if kms[s_] is None:
                a_ = max(k for k in range(s_) if kms[k] is not None); b_ = next((k for k in range(s_ + 1, S) if kms[k] is not None), None)
                kb = kms[b_] if b_ is not None else km[-1]; nb = (b_ if b_ is not None else S)
                kms[s_] = round(kms[a_] + (kb - kms[a_]) * (s_ - a_) / (nb - a_), 2)
        for s_ in range(S): etapas[s_]['km'] = kms[s_]
    # elegir un ancla por bloque: avanzar por el track (lo normal es contar la ruta en orden)
    prev = 0.0; anc = []
    for m in marcas:
        hs = sorted(m['hits'], key=lambda c: (c['km'] < prev - 0.3, abs(c['km'] - prev)))
        c = hs[0]; anc.append({'b': m['b'], 'n': c['n'], 'v': c['v'], 'km': c['km'], 'd': c['d'], 'lat': c['lat'], 'lon': c['lon'], 'otros': [x['n'] for x in hs[1:]][:4]})
        if c['km'] >= prev - 0.3: prev = max(prev, c['km'])
    res[u] = {'ti': ti, 'km': round(km[-1], 2), 'ln': [[round(p[0], 5), round(p[1], 5)] for p in ln[::3]],
              'bloques': [[b[0], b[1] if b[0] != 'i' else ''] for b in B], 'cerca': len(cerca),
              'nombres_cerca': sorted({c['n'] for c in cerca}), 'cerca': cerca, 'anclas': anc, 'etapas': etapas}
    print(f'{ti}: {len(B)} bloques, {len(cerca)} lugares a <400 m, {len(anc)} bloques anclados, {len(etapas)} etapas')
    for e in etapas: print(f"   km {e['km']:>5} · {e['tit'][:60]} · " + (f"{e['ancla']['n']} ({e['ancla']['d']} m)" if e['ancla'] else '(sin sitio, entre las vecinas)'))
json.dump(res, open('datos/robot/tramos-prueba.json', 'w'), ensure_ascii=False, indent=0)

import json,re,os,shutil
A='/home/claude/app/'; O='/home/claude/pwa/site/'
os.makedirs(O,exist_ok=True)
t=open(A+'template.html').read()
def rep(x,y,cnt=1):
    global t
    assert t.count(x)==cnt,(t.count(x),x[:80]); t=t.replace(x,y)
# cabecera: página completa con manifest y leaflet
rep('<title>Los de las Claras · Rutas</title>\n<meta name="claude:viewport-fit-sides" content="cover">','''<!doctype html>
<html lang="es" style="touch-action:pan-x pan-y"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<title>Andariega · Rutas de montaña</title>
<meta name="description" content="Andariega: más de 1.500 rutas de montaña de 6 blogs de Asturias, la Cordillera Cantábrica y los Pirineos. Mapas sin cobertura, graba y sigue tracks, cumbres, retos y salidas de clubes. Gratis.">
<link rel="canonical" href="https://losdelasclaras.github.io/rutas/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Andariega">
<meta property="og:title" content="Andariega · Rutas de montaña">
<meta property="og:description" content="Andariega: más de 1.500 rutas de montaña de 6 blogs de Asturias, la Cordillera Cantábrica y los Pirineos. Mapas sin cobertura, graba y sigue tracks, cumbres, retos y salidas de clubes. Gratis.">
<meta property="og:url" content="https://losdelasclaras.github.io/rutas/">
<meta property="og:image" content="https://losdelasclaras.github.io/rutas/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="es_ES">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#c3262e">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Andariega">
<link rel="stylesheet" href="vendor/leaflet.css">''')
rep('<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js"></script>','<script src="vendor/leaflet.js"></script>')
rep('</style>','''html,body{height:100%;margin:0}
#map{background:#e8e4da;isolation:isolate;z-index:0}
.sheet{z-index:20}.sheet.full{z-index:30}
#map path:focus,#map .leaflet-interactive:focus{outline:none}
#b-me{background:#1a73e8;border-color:#1a73e8;color:#fff}#b-me:hover{background:#1765cc}
#map .pt.mk-h::after,#map .pt.mk-q::after{position:absolute;left:calc(var(--ms,24px)*.28);top:calc(var(--ms,24px)*-.78);width:15px;height:15px;border-radius:50%;font-size:10px;line-height:15px;text-align:center;font-weight:900;color:#fff;border:1.5px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,.4);pointer-events:none}
#map .pt.mk-h::after{content:"✓";background:#2e7d4f}#map .pt.mk-q::after{content:"★";background:#d9a400}
#map.solo-mios .pt:not(.mio){display:none}#map.solo-mios .leaflet-tooltip:not(.mio-t){}
.lico{display:inline-flex;width:18px;height:18px;border-radius:50%;align-items:center;justify-content:center;font-size:11px;font-weight:900;color:#fff;background:#888}.lico.lh{background:#2e7d4f}.lico.lq{background:#d9a400}
#map .pt svg{position:absolute;width:var(--ms,24px);height:var(--ms,24px);transform:translate(-50%,-50%);cursor:pointer}
#map .pt use{filter:none}
#map .pt.cumbre svg{width:calc(var(--ms,24px)*1.12);height:calc(var(--ms,24px)*1.12)}
#map .pt.sel svg{outline:3px solid var(--ink);outline-offset:1px;border-radius:50%}
#map .pt.dim{opacity:.3;filter:grayscale(1);pointer-events:none}
#map.hide-peaks .pt.cumbre:not(.mio),#map.hide-spots .pt.spot:not(.ini):not(.mio){display:none}
#map .leaflet-tooltip.lbl{background:#fff;border:1px solid rgba(0,0,0,.18);border-radius:5px;box-shadow:0 1px 3px rgba(0,0,0,.3);padding:1px 6px;font-family:var(--f-body);font-weight:700;font-size:calc(13.5px*var(--fs));line-height:1.3;color:#a3141c;white-space:nowrap}
#map .leaflet-tooltip.lbl::before{display:none}
#map .leaflet-tooltip.lbl .la{color:#3a3a3a;font-weight:600;font-family:var(--f-num);font-size:.9em;margin-left:2px}
#map .leaflet-tooltip.lbl.sp,#map .leaflet-tooltip.lbl.ini{color:#000;font-weight:800;text-decoration:underline;text-decoration-color:#3d6b4f;text-decoration-thickness:2px;text-underline-offset:2px}
#map:not(.lbl-peaks) .leaflet-tooltip.pk,#map:not(.lbl-spots) .leaflet-tooltip.sp,#map:not(.lbl-spots) .leaflet-tooltip.ini,#map.hide-peaks .leaflet-tooltip.pk,#map.hide-spots .leaflet-tooltip.sp{display:none}
#map .probe{fill:var(--mark);fill-opacity:.05;stroke:var(--mark);stroke-dasharray:6 4;stroke-width:2}
.leaflet-control-attribution{font-size:10px}
.instbtn{border:1px solid var(--edge);background:var(--mark);color:#fff;border-radius:8px;padding:5px 10px;font-weight:700;font-size:14px;cursor:pointer;flex:none}
@media (min-width:860px){#v-mapa:has(.sheet:not([hidden])) .fabs{right:412px}}
.sync{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 0}
</style>
</head><body>''')
# cada módulo va protegido: si uno falla en un móvil concreto, los demás y la app siguen funcionando
_mods=['diag','fotourl','wpicos','mispuntos','colab','capas','sync','pasala','blogtxt','seguir','mistracks','offline','senderos','yo','sos','tarjeta','video3d','informe','resumen','listas','salidas','guardado','pestanas','novedades','instalar','compartir','enlaces','perfil','cerca','buscar','agrupar','inicio','capas2','orden','selecciones','misblog','explorar2','fichas2','resalta','ficharuta','puntostrack','corregir','seguridad','techos','trofeo','trofeotrk','retos','botones','dibujar','editar','atras','uso','usoev','actualiza','visita','ayuda','bienvenida','apkaviso','zoomaviso','perezoso']
_w=lambda n:'try{\n'+open(f'/home/claude/pwa/{n}.js').read()+'\n}catch(e){console.error("módulo '+n+'",e);(window.__ERRS=window.__ERRS||[]).push("'+n+': "+(e&&e.message))}'
i=t.rindex('</script>'); t=t[:i]+'\n'+'\n'.join(_w(n) for n in _mods)+'\n'+t[i:]
# colaboradores (app/colaboradores.json + app/colab/<id>.json, los rellena el robot): van dentro de la página, así se ven también sin cobertura
# 24 nov 2026: fuera Alpes y Dolomitas (Jonathan): nada al este de 4,5° E (los Pirineos acaban hacia 3,3° E)
ESTE=4.5
def _lon(q):
    try:return float(q)
    except Exception:return 0.0
def _fd_sin_alpes(fd):
    pts=fd['pts'];quita={i for i,p in enumerate(pts) if _lon(p.get('lon'))>ESTE or p.get('r') in ('Alpes','Dolomitas')}
    nuevo={};np=[]
    for i,p in enumerate(pts):
        if i in quita:continue
        nuevo[i]=len(np);np.append(p)
    nr=[]
    for r in fd['routes']:
        if r.get('r') in ('Alpes','Dolomitas') or _lon(r.get('lon'))>ESTE:continue
        r['p']=[nuevo[i] for i in r.get('p',[]) if i in nuevo];nr.append(r)
    fd['pts']=np;fd['routes']=nr;return fd
# 25 nov 2026: fuera los puntos de colaboradores sin nada que enseñar (sin enlace, sin ruta y sin descripción aparte de la altitud):
# eran 28 cumbres de Rutinas Varias en el Sistema Central (sus rutas de allí no están en la app) y salían con la ficha vacía.
# Si un día tienen ruta o enlace, vuelven a salir solas.
def _vacio(p):
    import re as _re
    link=p[4] if len(p)>4 else '';rt=p[9] if len(p)>9 else None;desc=(p[3] if len(p)>3 else '') or ''
    resto=_re.sub(r'(?im)^\s*(altitud|altura|cota)\s*:?\s*[\d.,]+\s*m?\.?\s*$','',desc).strip()
    return not link and not rt and not resto
def _co_sin_alpes(d):
    d['p']=[p for p in d.get('p',[]) if not(len(p)>2 and _lon(p[2])>ESTE) and not _vacio(p)]
    def tr_este(t):
        try:return isinstance(t,list) and t and _lon(t[0][1])>ESTE
        except Exception:return False
    # 9 dic 2026: al quitar rutas, los números de ruta de los puntos (p[9]) se recolocan (antes quedaban apuntando a otra o a ninguna)
    rs=d.get('r',[]);m={};k=0
    for i,r in enumerate(rs):
        if len(r)>8 and tr_este(r[8]):continue
        m[i]=k;k+=1
    d['r']=[r for i,r in enumerate(rs) if i in m]
    for p in d['p']:
        if len(p)>9 and p[9]:p[9]=[m[i] for i in p[9] if i in m] or None
    d['d']=[x for x in d.get('d',[]) if not(len(x)>2 and tr_este(x[2]))]
    d['l']=[x for x in d.get('l',[]) if not(isinstance(x,list) and any(tr_este(v) for v in x if isinstance(v,list)))]
    return d
_CO=[]
for _c in (json.load(open(A+'colaboradores.json')) if os.path.exists(A+'colaboradores.json') else []):
    _f=A+f"colab/{_c['id']}.json"
    if _c.get('activo') is False: continue   # apartado: sus datos se guardan en la rama datos, pero no salen en la app
    if not os.path.exists(_f): continue
    _d=_co_sin_alpes(json.load(open(_f)))
    _CO.append({'id':_c['id'],'n':_c.get('nombre') or _d.get('t') or 'Colaborador','c':_c.get('color') or '#e8710a','p':_d.get('p',[]),'l':_d.get('l',[]),'dt':[[x[1],x[2]] for x in _d.get('d',[]) if 'drive:'+x[0] not in {str(r[11]) for r in _d.get('r',[]) if len(r)>11}],   # 16 nov: los de Drive que ya son rutas suyas, no se repiten
      
      'r':[r[:8]+[r[8][0]]+[r[9] if len(r)>9 else '']+[r[10] if len(r)>10 else '']+[r[12] if len(r)>12 and r[12] else (str(r[11]) if len(r)>11 and r[11] else (r[6] or r[7] or r[0]))]+([0] if len(r[8])<2 else []) for r in _d.get('r',[])],'_rl':[r[8] for r in _d.get('r',[])],
      'bt':_d.get('bt',{}),'fy':_d.get('fy') or None,'bo':_d.get('bo') or None,'kb':_d.get('kb') or None,'bw':_c.get('blog_web',''),'ic':_c.get('iconos_cat') or None,   # 23 nov: categoría por icono
         # 18 nov: r[11] = id estable de la ruta (correcciones a mano)
      'k':(_c.get('capas') or ((['c','l'] if _d.get('p') else [])+(['r','t'] if _d.get('r') else [])))+(['t'] if _d.get('d') and 't' not in (_c.get('capas') or (['r','t'] if _d.get('r') else [])) else [])})   # 16 nov: los tracks de su carpeta de Drive van en su capa Tracks
# 16 nov 2026: mapas para incrustar de las rutas de los colaboradores (mapa.html#co-<colaborador>-<ruta>)
import unicodedata as _ud0
os.makedirs(O+'mapa',exist_ok=True)
def _slugco(cid,n):
    n=_ud0.normalize('NFD',str(n).split('|')[-1].strip()); n=''.join(ch for ch in n if _ud0.category(ch)!='Mn').lower()
    return 'co-'+cid+'-'+re.sub(r'[^a-z0-9]+','-',n).strip('-')[:70]
def _normjs(n): return ''.join(ch for ch in _ud0.normalize('NFD',n) if not 0x300<=ord(ch)<=0x36f).lower()
def _num(x):
    m=re.search(r'\d[\d.,]*',str(x or ''));
    if not m: return None
    v=m.group(0).replace('.','').replace(',','.') if ',' in m.group(0) or re.match(r'^\d{1,3}\.\d{3}$',m.group(0)) else m.group(0)
    try: return float(v)
    except: return None
for _c in _CO:
    _vis={}
    for _i,_r in enumerate(_c['r']):
        _sl=_slugco(_c['id'],_r[0]); _vis[_sl]=_vis.get(_sl,0)+1
        if _vis[_sl]>1: _sl+='-'+str(_vis[_sl])   # rutas con el mismo nombre (variantes): -2, -3… por orden (igual que en colab.js)
        _tr=_c['_rl'][_i]
        if not _tr or len(_tr)<2: continue
        _n=str(_r[0]).split('|')[-1].strip()
        _km=_num(_r[3]); _de=_num(_r[4])
        _m={'t':_n,'ti':_n,'u':_r[7] or None,'km':round(_km,1) if _km else None,'de':int(_de) if _de else None,'dif':_r[5] or None,'quien':_c['n'],
            'slug':_sl,'trk':_tr,'app':'https://losdelasclaras.github.io/rutas/#co='+_c['id']+'!'+__import__('urllib.parse').parse.quote(_normjs(_r[0])[:90],safe="-_.!~*'()")}
        _j=json.dumps(_m,ensure_ascii=False,separators=(',',':')); _f=O+'mapa/'+_sl+'.json'
        if not os.path.exists(_f) or open(_f).read()!=_j: open(_f,'w').write(_j)
# sus fotos (bajadas por el robot) se publican en colab/
os.makedirs(O+'colab',exist_ok=True)
_cf={x[5][6:] for _c in _CO for x in _c['p'] if x[5].startswith('colab/')}|{r[9][6:] for _c in _CO for r in _c['r'] if len(r)>9 and str(r[9]).startswith('colab/')}
for _f in os.listdir(O+'colab'):
    if _f not in _cf: os.remove(O+'colab/'+_f)
for _f in _cf:
    if os.path.exists(A+'colab/fotos/'+_f) and not os.path.exists(O+'colab/'+_f): shutil.copy(A+'colab/fotos/'+_f,O+'colab/'+_f)
assert t.count('__COLAB__')==1
# sus datos en un archivo aparte (colab-<huella>.json), que la app pide después de arrancar
import hashlib as _hl,glob as _gl
for _old in _gl.glob(O+'colab-*.json'):os.remove(_old)
# 10 nov 2026: rutas de los colaboradores que pasan por cada cumbre (a menos de 250 m de su track), aunque ese colaborador
# no tenga la cumbre en su mapa (p. ej. Rutinas Varias sube al Tiatordos pero no tiene ese punto). Claves: "g<índice>" (cumbres del grupo)
# y "<colaborador>:<índice>" (cumbres de los colaboradores). Cada colaborador lleva 'pz': {clave: [sus rutas]}.
import math as _m,unicodedata as _ud
_GPZ={}
def _pasan(lim=0.25,lim_n=0.5):
    # 250 m en general; hasta 500 m si el nombre de la ruta nombra esa cumbre (p. ej. «Miravalles desde Puerto de Ancares»: el track
    # simplificado o el punto de la cumbre pueden quedar algo desviados)
    _fd=_fd_sin_alpes(json.load(open(A+'final_data.json')))
    cums=[('g%d'%i,q['lat'],q['lon'],q['c']) for i,q in enumerate(_fd['pts']) if q.get('t')=='cumbre']
    # 9 dic 2026 (Rocío): cumbre con el mismo criterio que la app (pwa/colab.js, catCo): icono que el colaborador marcó como cumbre,
    # capa CUMBRES, capa de MONTAña (si el nombre no es «Ruta…/Senda…») o el icono 1634. Antes solo CUMBRES o 1634, y las cumbres de
    # Al filo de lo improbable (capa «Montaña») no recogían las rutas de los demás: en San Millán no salía la de Gata con Botas.
    def _es_cumbre(_c,q):
        if len(q)<8:return False
        ic=(_c.get('ic') or {}).get(q[6]) if len(q)>6 else None
        if ic:return ic=='cumbre'
        f=(q[7] or '').upper()
        return f=='CUMBRES' or ('MONTA' in f and not re.match(r'(ruta|senda|camino|circular)\b',q[0] or '',re.I)) or (len(q)>6 and q[6]=='1634')
    for _c in _CO:
        for i,q in enumerate(_c['p']):
            if _es_cumbre(_c,q):cums.append(('%s:%d'%(_c['id'],i),q[1],q[2],q[0]))
    # 2 ene 2027 (Jonathan): las cumbres del Trofeo FEMPA que no tienen ficha en la app recogen las rutas cuyo track pasa claramente
    # por la cima (a menos de 100 m). Claves «fempa:<nº>».
    _tf=open('/home/claude/pwa/trofeo.js').read();_i=_tf.index('window.FEMPA27=[')+len('window.FEMPA27=')
    cums+=[('fempa:%d'%q[0],q[4],q[5],q[1]) for q in json.JSONDecoder().raw_decode(_tf[_i:])[0] if len(q)==6]
    nk=lambda x:re.sub(r'[^a-z0-9 ]',' ',_ud.normalize('NFD',x or '').encode('ascii','ignore').decode().lower())
    GEN=set('pico pena picu cueto torre alto sierra de del la el los las monte cima techo collado mayor pequena grande'.split())
    cl={k:[w for w in nk(n).split() if len(w)>3 and w not in GEN] for k,_,_,n in cums}
    def nombra(rn,k):
        ks=cl[k];rn=nk(rn.split('|')[-1])   # «Zona | Nombre»: solo el nombre
        return bool(ks) and all(re.search(r'\b'+w+r'\b',rn) for w in ks)
    def dseg(la,lo,a,b):
        k=_m.cos(_m.radians(la));ax,ay=(a[1]-lo)*111.2*k,(a[0]-la)*111.2;bx,by=(b[1]-lo)*111.2*k,(b[0]-la)*111.2
        dx,dy=bx-ax,by-ay;L2=dx*dx+dy*dy;t=0 if L2==0 else max(0,min(1,-(ax*dx+ay*dy)/L2));return _m.hypot(ax+t*dx,ay+t*dy)
    def junto(t,rn):
        if not isinstance(t,list) or len(t)<2 or not isinstance(t[0],(list,tuple)):return []
        la0=min(x[0] for x in t)-.005;la1=max(x[0] for x in t)+.005;lo0=min(x[1] for x in t)-.007;lo1=max(x[1] for x in t)+.007;out=[]
        for k,la,lo,_ in cums:
            if not(la0<=la<=la1 and lo0<=lo<=lo1):continue
            d=min(dseg(la,lo,t[j],t[j+1]) for j in range(len(t)-1))
            if d<=.1 if k.startswith('fempa:') else d<=lim or (d<=lim_n and nombra(rn,k)):out.append(k)
        return out
    tot=0
    for _c in _CO:
        pz={}
        for ri,t in enumerate(_c['_rl']):
            for k in junto(t,_c['r'][ri][0]):pz.setdefault(k,[]).append(ri);tot+=1
        _c['pz']=pz
    # 10 nov 2026: y las rutas del grupo con track (las del blog): salen en la cumbre aunque no tengan el punto en My Maps
    for ri,r in enumerate(_fd['routes']):
        g=r.get('gx') or {}
        for k in junto(g.get('ln'),r.get('ti') or r.get('t') or ''):_GPZ.setdefault(k,[]).append(ri);tot+=1
    print('rutas que pasan por cumbres:',tot)
if _CO:_pasan()
if _CO:
    # los tracks de sus rutas, en otro archivo que solo se pide al ver sus tracks o abrir una de sus rutas
    # 18 dic 2026: la bajada de cada ruta suya, calculada de su track como en la app (colab.js: media de 5 puntos, escalones de 4 m), para las listas
    def _dnde(t):
        try:
            E=[q[2] if len(q)>2 else None for q in t]
            if len(E)<2 or sum(e is not None for e in E)<.8*len(E):return 0
            last=next(e for e in E if e is not None);F=[]
            for e in E:
                if e is None:e=last
                else:last=e
                F.append(e)
            sm=[sum(F[max(0,j-2):j+3])/len(F[max(0,j-2):j+3]) for j in range(len(F))];ref=sm[0];dn=0
            for e in sm:
                if e-ref>=4:ref=e
                elif ref-e>=4:dn+=ref-e;ref=e
            return int(round(dn/10)*10)
        except Exception:return 0
    for _c in _CO:_c['dn']=[_dnde(t) if isinstance(t,list) else 0 for t in _c['_rl']]
    _RL={_c['id']:_c.pop('_rl') for _c in _CO}
    _lj=json.dumps(_RL,separators=(',',':'));_ln=f"colab-ln-{_hl.md5(_lj.encode()).hexdigest()[:8]}.json"
    _cj=json.dumps(_CO,ensure_ascii=False,separators=(',',':'));_cn=f"colab-{_hl.md5(_cj.encode()).hexdigest()[:8]}.json"
    open(O+_cn,'w').write(_cj);open(O+_ln,'w').write(_lj);t=t.replace('__COLAB__',json.dumps({'f':_cn,'ln':_ln}))
else: t=t.replace('__COLAB__','{}')
i=t.rindex('</script>'); t=t[:i]+'</script>\n<script>if("serviceWorker" in navigator){const had=!!navigator.serviceWorker.controller;let rl=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&!rl){rl=true;location.reload()}});addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(reg=>{const up=()=>{try{reg.update().catch(()=>{})}catch(e){}};up();document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")up()})}).catch(()=>{}))}</script>\n</body></html>\n'
# pestañas Cumbres y Lugares: también los puntos de los colaboradores (pwa/colab.js rellena window.COLX)
rep('C.items=qs?ZI.filter(p=>nk(p.c).includes(qs)):ZI;const key=p=>C.pre+norm(p.c);','C.items=qs?ZI.filter(p=>nk(p.c).includes(qs)):ZI;const key=p=>C.pre+norm(p.c)+(p.co?"@"+p.co.id:"");')
rep('...CATS.map(([k,l])=>[k,l]).filter(([k])=>C.items.some(p=>p.cat===k))','...(window.COLX?COLX.cats():CATS).map(([k,l])=>[k,l]).filter(([k])=>C.items.some(p=>p.cat===k))')
rep('const list=C.items.filter(p=>(kind==="cumbres"?','const list=C.items.filter(p=>(!window.COLX||COLX.ok(p,C))&&(kind==="cumbres"?')
# 12 nov 2026: los contadores «N de M subidas» sin contar dos veces la misma cumbre de varios blogs
rep('const nd=ZI.filter(p=>st(p)==="hecha").length,nq=ZI.filter(p=>st(p)==="quiero").length;','const ZU=window.COLX&&COLX.oculto?ZI.filter(p=>!COLX.oculto(p)):ZI;const nd=ZU.filter(p=>st(p)==="hecha").length,nq=ZU.filter(p=>st(p)==="quiero").length;')
rep('${(ZI.length?nd/ZI.length*100:0).toFixed(1)}%','${(ZU.length?nd/ZU.length*100:0).toFixed(1)}%')
rep('<div class="chips" data-k="${kind}" data-grp="g">','${window.COLX?COLX.chips(kind,C):""}<div class="chips" data-k="${kind}" data-grp="g">')
rep('const rsx=(P[p.i].rs||[]).filter(x=>R[x].u),ri=rsx[0];','const rsx=p.co?[]:(P[p.i].rs||[]).filter(x=>R[x].u),ri=rsx[0];')
rep('<div class="row crow${s?" is-"+s:""}">${ICO(kind==="cumbres"?"cumbre":p.cat)}<div class="t"><b>${esc(p.c)}</b><span>','<div class="row crow${s?" is-"+s:""}${window.COLX?COLX.cls(p):""}">${p.co?COLX.ico(p,kind):ICO(kind==="cumbres"?"cumbre":p.cat)}<div class="t"><b>${esc(p.c)}</b><span>${window.COLX?COLX.src(p):""}')
# nov 2026: cada fila sabe qué abrir al tocarla (la ficha de la cumbre o del lugar)
rep('<div class="row crow${s?" is-"+s:""}${window.COLX?COLX.cls(p):""}">','<div class="row crow${s?" is-"+s:""}${window.COLX?COLX.cls(p):""}" data-ci="${p.co?p.ci:""}" data-pi="${p.co?"":p.i}">')
rep('esc((CATS.find(c=>c[0]===p.cat)||[,"Otros"])[1])','esc(((window.COLX?COLX.cats():CATS).find(c=>c[0]===p.cat)||[,"Otros"])[1])')
rep('${ri!=null?`<button data-go="${ri}"','${p.co?`<button data-cov="${p.ci}" title="Ver">${p.pp&&p.pp[9]&&p.pp[9].length?(p.pp[9].length>1?p.pp[9].length+" rutas":"Ruta"):"Ver"}</button>`:""}${ri!=null?`<button data-go="${ri}"')
rep('const go=e.target.closest("[data-go]");if(go){','const cv=e.target.closest("[data-cov]");if(cv&&window.COLX){COLX.open(+cv.dataset.cov);return}\n  const go=e.target.closest("[data-go]");if(go){')
# buscadores de Cumbres y Lugares arriba del todo (antes quedaban debajo de los botones y no se veían)
for _k,_ph in (("cumbres","Busca una cumbre…"),("lugares","Busca un lugar: braña, lago, refugio…")):
    rep(f'<div id="colh-{_k}"></div>\n      <input class="search" id="qs-{_k}" type="search" placeholder="{_ph}" autocomplete="off" style="margin:4px 0 6px">',
        f'<input class="search" id="qs-{_k}" type="search" placeholder="🔍 {_ph}" autocomplete="off" style="margin:2px 0 12px;font-size:1.08em;padding:12px 14px">\n      <div id="colh-{_k}"></div>')
# pestaña Rutas: también las rutas de los colaboradores (sin blog: su web o su Instagram). Solo con los filtros sin tocar
rep('  rs.sort(byDate);const by={};rs.forEach(r=>{(by[r.y||"Sin fecha"] ||= []).push(r)});',
    '  const CO_=window.COLX&&!F.wz?COLX.routes(s,F.reg==="todas"&&!nExtra()):{c:[],hideG:false};if(CO_.hideG)rs.length=0;\n  rs.sort(byDate);const by={};rs.forEach(r=>{(by[r.y||"Sin fecha"] ||= []).push(r)});\n  for(const it of CO_.c)(by[it.y||"Sin fecha"] ||= []).push(it);if(CO_.c.length)for(const y in by)by[y].sort((a,b)=>((b.m||0)-(a.m||0)));')
rep('  const cnt=ban+`<p class="count">${rs.length} ${rs.length===1?"ruta":"rutas"}','  const cnt=ban+(window.COLX?COLX.rchips():"")+`<p class="count">${rs.length+CO_.c.length} ${rs.length+CO_.c.length===1?"ruta":"rutas"}')
rep('<div class="rows">${by[y].map(r=>rowHTML(r)).join("")}</div>','<div class="rows">${by[y].map(r=>r.cox?COLX.rrow(r):rowHTML(r)).join("")}</div>')
rep('document.getElementById("list").addEventListener("click",e=>{','document.getElementById("list").addEventListener("click",e=>{const cr=e.target.closest("[data-cor]");if(cr&&window.COLX){COLX.open(+cr.dataset.cor);return}const rc=e.target.closest("[data-rsrc]");if(rc&&window.COLX){COLX.rsrc=rc.dataset.rsrc;renderList();return}')
# rutas cerca de un sitio: también las de los colaboradores
rep('function nearSplit(lat,lon){RAD=radAt(lat,lon);const all=nearestRoutes(lat,lon,999);','function nearSplit(lat,lon){RAD=radAt(lat,lon);const all=nearestRoutes(lat,lon,999).concat(window.COLX?COLX.near(lat,lon):[]).sort((a,b)=>a.d-b.d);')
rep('function nearListHTML(ns){const row=o=>rowHTML(o.r,(o.d<10?o.d.toFixed(1).replace(".",","):o.d.toFixed(0))+" km",true);','function nearListHTML(ns){const row=o=>{const dd=(o.d<10?o.d.toFixed(1).replace(".",","):o.d.toFixed(0))+" km";return o.r.cox?COLX.rrow(o.r,dd):rowHTML(o.r,dd,true)};')
rep('  const row=e.target.closest("[data-r]"); if(row){const r=R[+row.dataset.r];openRoute(r.id);','  const cor=e.target.closest("[data-cor]"); if(cor&&window.COLX){if(cor.closest(".fpt-rutas")&&COLX.abrirRuta&&COLX.abrirRuta(+cor.dataset.cor))return;COLX.open(+cor.dataset.cor);return}\n  const row=e.target.closest("[data-r]"); if(row){const r=R[+row.dataset.r];openRoute(r.id);')
rep('  const row=e.target.closest("[data-r]");if(row){ovShow({t:"route",id:+row.dataset.r});return}});','  const cor=e.target.closest("[data-cor]");if(cor&&window.COLX){COLX.open(+cor.dataset.cor);return}\n  const row=e.target.closest("[data-r]");if(row){ovShow({t:"route",id:+row.dataset.r});return}});')
# ficha de una ruta del grupo: si alguno de sus puntos también lo tiene un colaborador, se ve su ficha debajo
rep('target="_blank" rel="noopener">Google Maps</a></div>\n  <div class="sec"><h3>El tiempo</h3>','target="_blank" rel="noopener">Google Maps</a></div>\n  ${window.COLX?COLX.also(r):""}\n  <div class="sec"><h3>El tiempo</h3>')
# Cumbres y Lugares: cerca de un lugar / de mí (pwa/cerca.js)
rep('const ZI=C.all.filter(p=>zoneOf(p.r)===C.z);','const ZI=C.near?C.all.filter(p=>(p._d=km(C.near,p))<=C.near.rad).sort((a,b)=>a._d-b._d):(kind==="cumbres"?C.all:C.all.filter(p=>zoneOf(p.r)===C.z));   // 3 dic 2026: en Cumbres ya no hay filtro Norte · Pirineos: salen todas')
rep('const HTML=`','const HTML=`${window.cercaBar?cercaBar(kind,C):""}')
rep('${zc.filter(x=>x[1]).length>1?','${!C.near&&kind!=="cumbres"&&zc.filter(x=>x[1]).length>1?')
rep('<b>${esc(p.c)}</b><span>${window.COLX?COLX.src(p):""}','<b>${esc(p.c)}</b><span>${C.near?`<b class="dkm">${p._d<10?p._d.toFixed(1).replace(".",","):p._d.toFixed(0)} km</b> · `:""}${window.COLX?COLX.src(p):""}')
rep('<b>${esc(p.c)}</b><span>${C.near?','<b>${p.dest&&kind==="cumbres"?"⭐ ":""}${esc(p.c)}</b><span>${C.near?')   # 24 nov 2026: cumbres destacadas
rep('if(st.t==="search"){h=`<h2 class="ovh">Rutas cerca de…</h2>','if(st.t==="search"){h=`<h2 class="ovh">${window.cercaTit?cercaTit():"Rutas cerca de…"}</h2>')
rep('p=>ovShow({t:"near",lat:p.coords.latitude,lon:p.coords.longitude,label:"tu ubicación"})','p=>{if(window.nearPick&&nearPick(p.coords.latitude,p.coords.longitude,"tu ubicación"))return;ovShow({t:"near",lat:p.coords.latitude,lon:p.coords.longitude,label:"tu ubicación"})}')
rep('const st=e.target.closest("[data-ovsite]");if(st){const s=ovFound[+st.dataset.ovsite];ovShow(','const st=e.target.closest("[data-ovsite]");if(st){const s=ovFound[+st.dataset.ovsite];if(window.nearPick&&nearPick(s.lat,s.lon,s.alt?s.alt.split(";")[0]:s.n))return;ovShow(')
# filtros: un botón «⚙ Filtros» que abre un panel desde abajo (pwa/cerca.js); en Cumbres y Lugares las filas de botones van dentro del panel
rep('  ${!C.near&&kind!=="cumbres"&&zc.filter(x=>x[1]).length>1?','  ${window.fpOpen?fpOpen(kind,C):""}${!C.near&&kind!=="cumbres"&&zc.filter(x=>x[1]).length>1?')
rep('.join("")}</div>\n  <div class="rows">${list.length?','.join("")}</div>${window.fpClose?fpClose(kind,C,list.length):""}\n  <div class="rows">${list.length?')
rep('function routeOk(r){return','function routeOk(r){return (!window.RFOK||RFOK(r))&&')
rep('function renderList(){','function renderList(){if(window.rfSync)setTimeout(rfSync,0);')
# ficha de cada ruta: ✓ Hecha / ★ Quiero hacerla (pwa/listas.js)
rep('${r.ds?`<p class="desc">','${window.rMk?rMk(r):""}\n  ${r.ds?`<p class="desc">')
# franjas de altura: «Menos de 1.500» solo con altura conocida (las que no la tienen salen en «Todas»)
rep('(g==="0"&&p.a<1500)','(g==="0"&&!!p.a&&p.a<1500)')
# 9 nov 2026 · 🏔 Techos de Asturias (pwa/techos.js): la lista del filtro «techo» sale de Camudando'l camín, con botón y cabecera
rep(',["techo","Techos de concejo"]]',']')   # 16 nov 2026: Techos de Asturias fuera de Explorar (ahora es un reto: pestaña Retos)
rep('const list=C.items.filter(p=>(!window.COLX','let list=C.items.filter(p=>(!window.COLX')
rep('const HTML=`${window.cercaBar?cercaBar(kind,C):""}','if(kind==="cumbres"&&C.g==="techo"&&window.TECHOS){const tl=TECHOS.lista(C.items,C);if(tl)list=tl}\n  const HTML=`${window.cercaBar?cercaBar(kind,C):""}${kind==="cumbres"&&window.TECHOS?TECHOS.boton(C):""}')
rep('<div class="rows">${list.length?','<div class="rows">${kind==="cumbres"&&C.g==="techo"&&window.TECHOS?TECHOS.cab():""}${list.length?')
# 16 nov 2026 · etiqueta «🏆 <reto>» en las cumbres y lugares que están en algún reto (pwa/retos.js)
rep('${window.COLX?COLX.src(p):""}','${window.COLX?COLX.src(p):""}${window.RETOTAG?RETOTAG(p,kind):""}')
# leyenda: sin relieve ni pueblos (ya vienen en el mapa topográfico)
t=re.sub(r'\s*<button class="lay" data-lay="relief".*?</button>','',t,count=1,flags=re.S)
t=re.sub(r'\s*<button class="lay" data-lay="towns".*?</button>','',t,count=1,flags=re.S)
t=t.replace('<div class="legend"','<div class="legend"',1)
_i=t.index('<div class="legend"');_j=t.index('</div>',_i)
_i=t.index('<div class="legend"');_j=t.index('</div>',_i);_lg=t[_i:_j];_pk=_lg[_lg.index('<button class="lay" data-lay="peaks"'):];_tg=_lg[_lg.index('<button class="laytog"'):_lg.index('</button>',_lg.index('<button class="laytog"'))+9]
t=t[:_i]+'<div class="legend" role="group" aria-label="Capas del mapa">'+_tg+'<div class="laypanel"><p class="laygh">Mapa</p><button class="lay" data-base="topo" aria-pressed="true"><svg class="ico" viewBox="-5 -5 10 10"><rect x="-4" y="-4" width="8" height="8" rx="1.5" fill="#cfe0b8" stroke="#6b8a4a" stroke-width=".8"/></svg>Topográfico</button><button class="lay" data-base="ign" aria-pressed="false"><svg class="ico" viewBox="-5 -5 10 10"><rect x="-4" y="-4" width="8" height="8" rx="1.5" fill="#e8d9a8" stroke="#8a6d2b" stroke-width=".8"/></svg>IGN</button><button class="lay" data-base="orto" aria-pressed="false"><svg class="ico" viewBox="-5 -5 10 10"><rect x="-4" y="-4" width="8" height="8" rx="1.5" fill="#5f7a4a" stroke="#2f4224" stroke-width=".8"/></svg>Ortofoto (IGN)</button><p class="laygh">Los de las Claras</p>'+_pk+'<button class="lay" data-lay="tracks" aria-pressed="false"><svg class="ico" viewBox="-5 -5 10 10"><path d="M-4 3C-2 -3 0 3 1 -1S3 -3 4 -4" fill="none" stroke="#6a2bd1" stroke-width="1.6" stroke-linecap="round"/></svg>Tracks</button><button class="lay" data-lay="rsal" aria-pressed="false"><svg class="ico" viewBox="-12 -12 24 24" style="border-radius:50%;box-shadow:0 0 0 2.5px #c3262e"><use href="#ic-senda" x="-12" y="-12" width="24" height="24"/></svg>Rutas (salida)</button><p class="laygh">Mis lugares</p><button class="lay" data-lay="mh" aria-pressed="true"><span class="lico lh">✓</span>Visitados</button><button class="lay" data-lay="mq" aria-pressed="true"><span class="lico lq">★</span>Quiero ir</button><button class="lay" data-lay="solo" aria-pressed="false"><span class="lico">◎</span>Ver solo los míos</button></div>'+t[_j:]
# Capas: un apartado por colaborador (Cumbres y Lugares), puesto ya en la página para que capas.js lo agrupe aunque sus datos lleguen después
if _CO:
    _lh=''.join(f'<p class="laygh">{_c["n"]}</p>'+''.join(f'<button class="lay" data-lay="co_{_c["id"]}_{_k}" aria-pressed="false"><svg class="ico" viewBox="-12 -12 24 24" style="border-radius:50%;box-shadow:0 0 0 2.5px {_c["c"]}"><use href="#ic-{_ic}" x="-12" y="-12" width="24" height="24"/></svg>{_t}</button>' for _k,_t,_ic in (("c","Cumbres","cumbre"),("l","Lugares","otros"),("r","Rutas","senda"),("t","Tracks","senda")) if _k in _c['k']) for _c in _CO)
    rep('<p class="laygh">Mis lugares</p>',_lh+'<p class="laygh">Mis lugares</p>')
rep('<div class="attrib">Relieve: Terrain Tiles (Mapzen/AWS) · Pueblos: © OpenStreetMap</div>','')
rep('<button class="btn primary" id="b-near" data-short="Cerca" title="Rutas cerca de…">','<button class="btn ghost" id="b-me" data-short="Yo" title="Dónde estoy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l7 19-7-4-7 4z"/></svg>Dónde estoy</button>\n        <button class="btn primary" id="b-near" data-short="Cerca" title="Rutas cerca de…">')
rep('<button class="fsbtn" id="fsbtn"','<button class="instbtn" id="instbtn" hidden>Instalar</button>\n    <button class="fsbtn" id="fsbtn"')
# bloque del mapa
a=t.index('/* ---------- map ---------- */'); b=t.index('/* ---------- sheet ---------- */')
t=t[:a]+open('/home/claude/pwa/map_leaflet.js').read()+'\n'+t[b:]
# círculo de 15 km
rep('const [x,y]=px(lon,lat); probe.attr("cx",x).attr("cy",y).attr("r",radAt(lat,lon)*1000/(156543.03*Math.cos(lat*Math.PI/180)/2048));','if(probeC)probeC.remove(); probeC=L.circle([lat,lon],{radius:radAt(lat,lon)*1000,className:"probe",interactive:false}).addTo(map);')
# leyenda
rep('''  base.attr("display",LAY.relief?null:"none");provfill.attr("display",LAY.relief?"none":null);sizeMarks()});''','''  sizeMarks()});''')
rep('#map svg{width:100%;height:100%;display:block}','')
# ubicación real
rep('''<p class="note" id="geomsg" style="margin-top:10px">¿Prefieres señalarlo tú? <button class="linkbtn" data-pickmap>Elegir un sitio en el mapa</button>. La búsqueda por tu ubicación llegará con la app instalable.</p>`;''','''<p class="note" id="geomsg" style="margin-top:10px"><button class="btn primary" data-geo style="margin-bottom:8px">Usar mi ubicación</button><br>¿Prefieres señalarlo tú? <button class="linkbtn" data-pickmap>Elegir un sitio en el mapa</button>.</p>`;''')
rep('''  const fail=()=>{if(msg)msg.textContent="Este navegador no deja usar tu ubicación en esta versión de prueba. En la app instalada sí funcionará. Mientras tanto, escribe tu pueblo o toca el mapa."};''','''  const fail=()=>{if(msg)msg.textContent="No he podido saber dónde estás. Revisa que el móvil tenga la ubicación activada y que hayas dado permiso a la app; mientras tanto, escribe tu pueblo o toca el mapa."};''')
rep('''navigator.geolocation.getCurrentPosition(p=>nearAt(p.coords.latitude,p.coords.longitude,"tu ubicación"),fail,{timeout:8000,maximumAge:600000})''','''navigator.geolocation.getCurrentPosition(p=>{showMe(p.coords.latitude,p.coords.longitude);nearAt(p.coords.latitude,p.coords.longitude,"tu ubicación")},fail,{enableHighAccuracy:true,timeout:12000,maximumAge:300000})''')
# el mapa necesita recalcular tamaño al volver a la pestaña
rep('''function showView(v){''','''function showView(v){if(v==="mapa")setTimeout(()=>map.invalidateSize(),0);''')
# panel de capas: que nunca se salga por arriba en pantallas bajas (se desplaza dentro)
rep('const o=lg.classList.toggle("open");tg.setAttribute("aria-expanded",o);return}','const o=lg.classList.toggle("open");tg.setAttribute("aria-expanded",o);if(o){const pn=lg.querySelector(".laypanel"),mr=document.getElementById("map").getBoundingClientRect();pn.style.maxHeight="none";let mh=Math.max(160,pn.getBoundingClientRect().bottom-mr.top-10);pn.style.maxHeight=mh+"px";const ov=mr.top+10-pn.getBoundingClientRect().top;if(ov>0)pn.style.maxHeight=Math.max(140,mh-ov)+"px"}return}')
t=t.replace('</style>','.laypanel{overflow-y:auto;overscroll-behavior:contain}\n</style>',1)
# init
rep('''drawZone(ZONES[store.get("ldc-zona","cant")]?store.get("ldc-zona","cant"):"cant"); applyFilter(); renderCols();''','''__mk("antes del filtro"); applyFilter(); __mk("filtro"); renderCols(); __mk("listas"); fitHome(false); sizeMarks(); __mk("mapa colocado");''')
# medidas de arranque (se ven con ?diag) y formateadores reutilizados (Firefox crea uno nuevo en cada llamada)
i=t.index('<script>\n'); t=t[:i]+'''<script>
const __M=[];const __mk=n=>__M.push([n,Math.round(performance.now())]);__mk("inicio del programa");
window.__ERRS=[];addEventListener("error",e=>{__ERRS.push((e.message||"error")+" @"+String(e.filename||"").split("/").pop()+":"+e.lineno)});addEventListener("unhandledrejection",e=>{__ERRS.push("promesa: "+(e.reason&&e.reason.message||e.reason))});
// ?reset: quita la app guardada (no tus datos ni los mapas descargados) y la vuelve a cargar limpia
if(/[?&]reset/.test(location.search)){try{window.stop()}catch(e){}document.documentElement.innerHTML="<body style='font:18px system-ui;padding:30px'>Limpiando la app guardada…";(async()=>{try{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const k of await caches.keys())if(k!=="ldc-offline")await caches.delete(k)}catch(e){}location.replace(location.pathname+"?diag")})()}
// ?diag: si la app no termina de arrancar, el informe sale igual a los 8 s
if(/[?&]diag/.test(location.search))setTimeout(()=>{if(!document.getElementById("__diag")){const d=document.createElement("pre");d.id="__diag";d.style.cssText="position:fixed;z-index:999999;left:6px;top:6px;right:6px;max-height:90vh;overflow:auto;background:#fff;color:#000;border:2px solid #c00;padding:10px;font:12px/1.4 monospace;white-space:pre-wrap";
  let ls=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);ls.push(k+": "+(localStorage.getItem(k)||"").length)}}catch(e){ls.push("localStorage: "+e.message)}
  d.textContent="ARRANQUE (ms)\\n"+__M.map(x=>x[0]+": "+x[1]).join("\\n")+"\\n\\nERRORES\\n"+(__ERRS.join("\\n")||"ninguno")+"\\n\\nGUARDADO\\n"+ls.join("\\n")+"\\n\\nSW: "+(navigator.serviceWorker&&navigator.serviceWorker.controller?"sí":"no")+"\\n"+navigator.userAgent;
  (document.body||document.documentElement).appendChild(d)}},8000);
(function(){const C={},N={},lc=String.prototype.localeCompare;
String.prototype.localeCompare=function(b,loc,opt){if(opt)return lc.call(this,b,loc,opt);const k=loc||"";return (C[k]||(C[k]=new Intl.Collator(loc||undefined))).compare(String(this),String(b))};
Number.prototype.toLocaleString=function(loc,opt){const k=(loc||"")+"|"+JSON.stringify(opt||{});return (N[k]||(N[k]=new Intl.NumberFormat(loc||undefined,opt))).format(Number(this))}})();
</script>
'''+t[i:]
t=t.replace('</body>','''<script>
addEventListener("DOMContentLoaded",()=>__mk("página leída"));
function __extra(){const mk=document.querySelectorAll("#map .leaflet-marker-icon");const f=mk[0];let fi="ninguno";if(f){const cs=getComputedStyle(f),sv=f.querySelector("svg"),r=sv?sv.getBoundingClientRect():null,u=f.querySelector("use");fi="display "+cs.display+", opacidad "+cs.opacity+", visible "+cs.visibility+", svg "+(r?Math.round(r.width)+"x"+Math.round(r.height)+" en "+Math.round(r.left)+","+Math.round(r.top):"no")+", use "+(u?(u.getAttribute("href")+" existe "+!!document.getElementById((u.getAttribute("href")||"").slice(1))):"no")+", clases "+f.className}
 const tl=Object.entries(window.__TL||{}).map(([h,o])=>h+": "+o.ok+" bien, "+o.err+" con error").join("<br>")||"ninguna";
 let top="?";if(f){const sv=f.querySelector("svg"),r=sv.getBoundingClientRect();const el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);top=el?(el.tagName+"."+(el.className&&el.className.baseVal!==undefined?el.className.baseVal:el.className)).slice(0,90):"nada"}
 const tp=document.querySelector(".leaflet-tile-pane"),mp=document.querySelector(".leaflet-marker-pane");const z=e=>e?getComputedStyle(e).zIndex+"/"+getComputedStyle(e).position:"-";
 const tiles=[...document.querySelectorAll(".leaflet-tile")];const tv=tiles.slice(0,1).map(t=>{const c=getComputedStyle(t);return t.src.split("/")[2]+" op "+c.opacity+" vis "+c.visibility+" disp "+c.display+" "+t.naturalWidth+"px"}).join("");
 const loadedOTM=tiles.filter(t=>/opentopomap/.test(t.src));const otmInfo=loadedOTM.length+" img, cargadas "+loadedOTM.filter(t=>t.complete&&t.naturalWidth).length+", clase capa "+(loadedOTM[0]?loadedOTM[0].parentNode.className+" op "+getComputedStyle(loadedOTM[0].parentNode).opacity:"-");
 const prueba='<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><svg width="26" height="26" viewBox="-12 -12 24 24"><use href="#ic-cumbre" x="-12" y="-12" width="24" height="24"/></svg><svg width="26" height="26" viewBox="-12 -12 24 24"><use href="#ic-costa" x="-12" y="-12" width="24" height="24"/></svg><img width="48" height="48" crossorigin="anonymous" src="https://a.tile.opentopomap.org/9/247/187.png"><img width="48" height="48" src="https://b.tile.opentopomap.org/9/248/187.png"><img width="48" height="48" crossorigin="anonymous" src="https://www.ign.es/wmts/mapa-raster?service=WMTS&request=GetTile&version=1.0.0&Format=image/jpeg&layer=MTN&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix=9&TileRow=187&TileCol=247"></div>';
 return "<br><b>Prueba (2 iconos, 2 mapa topo, 1 IGN)</b>"+prueba+"<b>Encima del primer punto</b>: "+top+"<br>capas z: teselas "+z(tp)+", puntos "+z(mp)+"<br>tesela: "+tv+"<br>topo: "+otmInfo+"<br><b>Puntos</b><br>en pantalla: "+mk.length+"<br>primero: "+fi+"<br>clases del mapa: "+document.getElementById("map").className+"<br>capas: "+localStorage.getItem("ldc-capas")+" · fondo "+localStorage.getItem("ldc-base")+"<br><b>Cuadritos del mapa</b><br>"+tl}
addEventListener("load",()=>{__mk("todo cargado");requestAnimationFrame(()=>requestAnimationFrame(()=>__mk("primer dibujo")));
 if(/[?&]diag/.test(location.search))setTimeout(()=>{const n=performance.getEntriesByType("navigation")[0]||{};const fp=(performance.getEntriesByType("paint").find(e=>e.name==="first-contentful-paint")||{}).startTime;
  const rows=[["respuesta del servidor",Math.round(n.responseStart||0)],["descarga terminada",Math.round(n.responseEnd||0)],...__M,["primer contenido",Math.round(fp||0)]];
  const d=document.createElement("div");d.style.cssText="position:fixed;z-index:99999;left:8px;top:8px;background:#fff;color:#000;padding:12px 14px;border:2px solid #c00;border-radius:10px;font:14px/1.45 system-ui;max-width:92vw;box-shadow:0 4px 18px rgba(0,0,0,.3)";
  const res=performance.getEntriesByType("resource");const H={};res.forEach(e=>{let h;try{h=new URL(e.name).hostname.replace(/^[abc]\\./,"")}catch(x){h="?"}const o=H[h]||(H[h]={n:0,fin:0,max:0});o.n++;o.fin=Math.max(o.fin,e.responseEnd);o.max=Math.max(o.max,e.duration)});
  const hs=Object.entries(H).sort((a,b)=>b[1].fin-a[1].fin).map(([h,o])=>h+": "+o.n+" archivos, el último a los <b>"+Math.round(o.fin)+"</b>, el más lento "+Math.round(o.max));
  const slow=res.slice().sort((a,b)=>b.duration-a.duration).slice(0,4).map(e=>e.name.split("?")[0].split("/").slice(-3).join("/").slice(-45)+" · "+Math.round(e.duration));
  d.innerHTML="<b>Tiempos de arranque (ms)</b><br>"+rows.map(r=>r[0]+": <b>"+r[1]+"</b>").join("<br>")+"<br><b>Por servidor</b><br>"+hs.join("<br>")+"<br><b>Lo más lento</b><br>"+slow.join("<br>")+"<br>Service worker: "+(navigator.serviceWorker&&navigator.serviceWorker.controller?"sí":"no")+__extra()+"<br><small>"+navigator.userAgent+"</small><br><button onclick='this.parentNode.remove()'>Cerrar</button>";d.style.maxHeight="88vh";d.style.overflow="auto";d.style.fontSize="13px";document.body.appendChild(d)},4000)});
</script>
</body>''')
rep('''requestAnimationFrame(()=>{fitHome(false);sizeMarks()});
addEventListener("resize",()=>{sizeMarks()});''','''addEventListener("resize",()=>{map.invalidateSize()});
document.getElementById("b-me").addEventListener("click",()=>{if(!navigator.geolocation){toast("Este móvil no da la ubicación");return}toast("Buscando dónde estás…");sheet.hidden=true;sheet.classList.remove("full");setNear(false);navigator.geolocation.getCurrentPosition(p=>{const la=p.coords.latitude,lo=p.coords.longitude;showMe(la,lo);ensureZone(zoneAt(la,lo));map.flyTo([la,lo],Math.max(map.getZoom(),14),{duration:reduce()?0:.8})},()=>toast("No he podido saber dónde estás. Revisa que la ubicación esté activada y con permiso."),{enableHighAccuracy:true,timeout:12000,maximumAge:60000})});
let deferredInstall=null;const ib=document.getElementById("instbtn");
addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;ib.hidden=false});
ib.addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice.catch(()=>{});deferredInstall=null;ib.hidden=true});
addEventListener("appinstalled",()=>{ib.hidden=true});''')
rep('function saveMarks(){store.set("ldc-marcas",MARKS);','function saveMarks(){store.set("ldc-marcas",MARKS);if(window.ldcSync)ldcSync("marcas");')
rep('<button class="fsbtn" id="fsbtn" aria-label="Cambiar tamaño del texto">Aa</button>','<button class="fsbtn" id="fsbtn" aria-label="Cambiar tamaño del texto">Aa</button>\n    <button class="userbtn" id="userbtn" aria-label="Tu cuenta" title="Tu cuenta"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>')
rep('<div class="actions">${r.u?`<a class="btn primary" href="${esc(r.u)}" target="_blank" rel="noopener">Leer la ruta en el blog</a><button class="btn ghost" data-share="${r.id}">↗ Compartir</button>`:""}','<div class="actions">')
# descargar GPX: nombre legible, la descarga no se corta (antes se anulaba al 1,5 s) y aviso de dónde queda
rep('a.download=slug(r).replace(/^r-/,"")+".gpx";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}','a.download=(nm.replace(/[\\\\/:*?"<>|]+/g," ").replace(/\\s+/g," ").trim().slice(0,80)||"track")+".gpx";document.body.appendChild(a);a.click();toast("Descargado «"+a.download+"» en la carpeta Descargas del móvil");setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000)}')
# en la ficha a pantalla completa (desde Rutas/Cumbres): «Ver en mapa» en lugar de «Compartir», que baja al final
rep('h=routeBody(r)+`<div class="actions"><button class="btn ghost" data-ovmap="${r.id}">🗺 Ver en el mapa</button></div>`','h=routeBody(r)+`<div class="actions"><button class="btn ghost" data-share="${r.id}">↗ Compartir esta ruta</button></div>`')
rep('.fsbtn{','.topacts .ovonly{display:none}#ov .topacts .ovonly{display:flex}#ov .topacts [data-share]{display:none}\n.fsbtn{')
# perfil interactivo: el svg lleva sus escalas
rep('<svg class="prof" viewBox="0 0 ${W} ${H}"','<svg class="prof" data-x="${X}" data-lo="${lo}" data-hi="${hi}" viewBox="0 0 ${W} ${H}"')
# el tiempo: previsión de 5 días dentro de la ficha
rep('<div class="sec"><h3>El tiempo</h3><p class="note" style="margin-bottom:6px">Previsión para ${esc(hi.c)}${hi.a?" ("+fmtA(hi.a)+")":""}.</p>','<div class="sec"><h3>El tiempo</h3><p class="note" style="margin-bottom:6px">Previsión para ${esc(hi.c)}${hi.a?" ("+fmtA(hi.a)+")":""}.</p><div class="wx" data-lat="${hi.lat}" data-lon="${hi.lon}" data-alt="${hi.a||""}"></div>')
# botón de cerrar de las fichas más grande y rojo
rep('.fsbtn{','#sheet .sheet-head .x,#ov .sheet-head .x{width:42px;height:42px;font-size:26px;font-weight:700;background:#c3262e;color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25)}\n.fsbtn{')
# el botón de Meteoblue sobra: el recuadro ya lleva a Meteoblue al tocarlo
rep('<a class="btn ghost" href="https://www.meteoblue.com/es/tiempo/semana/${hi.lat.toFixed(3)}N${hi.lon.toFixed(3)}E${hi.a?Math.round(hi.a):""}_${encodeURIComponent((r.r==="Dolomitas"?"Europe/Rome":zoneOf(r.r)==="alp"?"Europe/Zurich":"Europe/Madrid"))}" target="_blank" rel="noopener">☁ Previsión en el punto (Meteoblue)</a>','')
# lista de rutas en el móvil: los km y el desnivel en dos líneas para que el título tenga sitio
rep('.fsbtn{','@media(max-width:560px){.row .alt{white-space:normal;text-align:right;width:74px;flex:none;font-size:12.5px;line-height:1.35}}\n.fsbtn{')
# seguir esta ruta (botón en la ficha) y «rutas cerca» medido desde el inicio del track
rep('<button class="btn primary" data-gpx="${r.id}">⬇ Descargar GPX</button>','${window.RESTBTN?RESTBTN(r):""}<button class="btn ghost" data-offr="${r.id}">${window.OFFLBL?OFFLBL(r.u):"📥 Mapa sin cobertura"}</button><button class="btn ghost" data-mtsave="${r.id}">${window.MTSAVED&&MTSAVED(r)?"★ En mis tracks":"☆ Guardar en mis tracks"}</button><button class="btn ghost" data-gpx="${r.id}">⬇ Descargar GPX</button>')
rep('<button class="x" aria-label="Cerrar" data-close>×</button></div>\n  <div class="meta">${r.iv?','<button class="x" aria-label="Cerrar" data-close>×</button></div>\n  <div class="topacts">${r.gx?`<button class="btn primary" data-follow="${r.id}">▶ Seguir track</button>`:""}${r.u?`<a class="btn ${r.gx?"ghost":"primary"}" href="${esc(r.u)}" target="_blank" rel="noopener">Leer en el blog</a><button class="btn ghost" data-share="${r.id}">↗ Compartir</button>`:""}<button class="btn ghost ovonly" data-ovmap="${r.id}">🗺 Ver en mapa</button></div>\n  <div class="meta">${r.iv?')
rep('.fsbtn{','.topacts{display:flex;gap:6px;margin:2px 0 10px}.topacts .btn{flex:1 1 0;min-width:0;justify-content:center;text-align:center;padding:11px 4px;font-size:14.5px;line-height:1.15;white-space:nowrap;gap:4px;overflow:hidden;text-overflow:ellipsis}@media(max-width:420px){.topacts .btn{font-size:13.5px}}\n.fsbtn{')
rep('.map(r=>({r,d:km({lat,lon},r)}))','.map(r=>({r,d:km({lat,lon},r.gx&&r.gx.st?{lat:r.gx.st[0],lon:r.gx.st[1]}:r)}))')
# marcas: copiar a otro móvil
rep('''   <p class="note"><b>${nd}</b> de ${ZI.length}''','''      <p class="note"><b>${nd}</b> de ${ZI.length}''')
rep('<b>${nd}</b> de ${ZI.length}','<b>${nd}</b> de ${ZU.length}')   # 12 nov 2026
rep('''  const m=e.target.closest("[data-m]");if(m){''','''  if(e.target.closest("[data-exp]")){const code="LDC1:"+btoa(unescape(encodeURIComponent(JSON.stringify(MARKS))));(navigator.clipboard?navigator.clipboard.writeText(code):Promise.reject()).then(()=>alert("Copiado. En el otro móvil, abre la app y pulsa «Pegar marcas de otro móvil»."),()=>prompt("Copia este código:",code));return}
  if(e.target.closest("[data-imp]")){const code=prompt("Pega aquí el código de tus marcas:");if(!code)return;try{const v=JSON.parse(decodeURIComponent(escape(atob(code.trim().replace(/^LDC1:/,"")))));Object.assign(MARKS,v);saveMarks();renderCols();alert("Marcas añadidas.")}catch(err){alert("Ese código no es válido.")}return}
  const m=e.target.closest("[data-m]");if(m){''')
d=_fd_sin_alpes(json.load(open(A+'final_data.json')))
# los recorridos de los tracks van en un archivo aparte que se carga después (la app abre antes)
import hashlib,glob as _g
TL={r['u']:r['gx'].pop('ln') for r in d['routes'] if r.get('gx') and r['gx'].get('ln')}
_tj=json.dumps(TL,separators=(',',':'));_th=hashlib.md5(_tj.encode()).hexdigest()[:8]
for _old in _g.glob(O+'tracks-*.json'):os.remove(_old)
open(O+f'tracks-{_th}.json','w').write(_tj)
# 16 nov 2026: mapa para incrustar en blogs (mapa.html#r-<ruta>): un archivo pequeño por ruta en mapa/. No se borran los viejos (los blogs que ya los usan seguirían viendo su mapa)
os.makedirs(O+'mapa',exist_ok=True)
def _slugr(u): return 'r-'+re.sub(r'-+$','',re.sub(r'[^A-Za-z0-9]+','-',re.sub(r'\.html$','',re.sub(r'^https?://[^/]+/','',u)))).lower()
for _r in d['routes']:
    if _r['u'] not in TL: continue
    _m={k:_r.get(k) for k in ('u','t','a','ti','km','de','dif','tm','sal')}
    _m.update(slug=_slugr(_r['u']),trk=TL[_r['u']],up=_r['gx'].get('up'),mx=_r['gx'].get('mx'))
    _j=json.dumps(_m,ensure_ascii=False,separators=(',',':')); _f=O+'mapa/'+_m['slug']+'.json'
    if not os.path.exists(_f) or open(_f).read()!=_j: open(_f,'w').write(_j)
t=t.replace('__TRACKS__',f'tracks-{_th}.json')
PL=[[p['n'].split(' / ')[0],p['t'],p['lat'],p['lon']] for p in json.load(open(A+'places.json'))]; o={'c':0,'t':1,'v':2}; PL.sort(key=lambda p:o[p[1]])
d['dest']=json.load(open(A+'destacadas.json')) if os.path.exists(A+'destacadas.json') else {}   # 24 nov 2026: cumbres destacadas (robot › correcciones)
d['pz']=_GPZ   # rutas del grupo que pasan por cada cumbre (ver _pasan)
t=t.replace('__DATA__',json.dumps(d,ensure_ascii=False,separators=(',',':'))).replace('__GEO__',open(A+'geo.json').read()).replace('__TOWNS__',open(A+'towns.json').read()).replace('__PLACES__',json.dumps(PL,ensure_ascii=False,separators=(',',':')))
# aviso de versión nueva: QUITADO a petición suya (26 oct). version.txt se deja vacío para que las copias antiguas de la app dejen de avisar
# 13 dic 2026: número de cada entrada de Blogger (robot › anclas) para abrirla desde el título (visita.js)
open(O+'anclas.json','w').write(open(A+'anclas.json').read() if os.path.exists(A+'anclas.json') else '{}')
# 21 nov 2026: salidas leídas de la web de algunos clubes (robot › salidas_web) → salidas-web.json (la pestaña Salidas las junta)
_sw=A+'salidas_web.json'
open(O+'salidas-web.json','w').write(open(_sw).read() if os.path.exists(_sw) else '[]')
# 10 dic 2026 (Jonathan: el reto de Javi no le cargaba): copia de los retos de Firestore en retos-web.json, para que la app
# los enseñe aunque falle la conexión con la base de datos (como mucho, con el retraso de la última pasada del robot)
def _retos_web():
    import urllib.request
    def val(v):
        if 'stringValue' in v: return v['stringValue']
        if 'booleanValue' in v: return v['booleanValue']
        if 'integerValue' in v: return int(v['integerValue'])
        if 'doubleValue' in v: return v['doubleValue']
        if 'arrayValue' in v: return [val(x) for x in v['arrayValue'].get('values',[])]
        if 'mapValue' in v: return {k:val(x) for k,x in v['mapValue'].get('fields',{}).items()}
        if 'timestampValue' in v: return v['timestampValue']
        return None
    u="https://firestore.googleapis.com/v1/projects/losdelasclaras-rutas/databases/(default)/documents/retos?pageSize=300&key=AIzaSyBzYlxsZhJVPJpCk0_EgxaplD7zWMOOg1I"
    try:
        j=json.load(urllib.request.urlopen(u,timeout=30))
        out=[dict({k:val(x) for k,x in d.get('fields',{}).items()},id=d['name'].split('/')[-1]) for d in j.get('documents',[])]
        out=[r for r in out if r.get('activo') is not False]
        open(O+'retos-web.json','w').write(json.dumps(out,ensure_ascii=False,separators=(',',':')))
        print('retos-web.json:',len(out),'retos')
    except Exception as e:
        print('retos-web.json: no se pudo leer Firestore',e)
_retos_web()
open(O+'version.txt','w').write("")
# actualización silenciosa: si vuelves a la app tras un rato y hay versión nueva, se recarga sola (sin avisos)
import hashlib
_bh=hashlib.md5(t.encode()).hexdigest()[:10]
# 11 nov 2026: huella del CÓDIGO (plantilla + módulos + este programa), sin los datos. build.txt = «huella_total huella_código»:
# el aviso «Hay una versión nueva» solo sale si cambia el código; los datos nuevos de cada noche se actualizan en silencio.
_fh=hashlib.md5((open(A+'template.html').read()+''.join(open(f'/home/claude/pwa/{n}.js').read() for n in _mods)+open(os.path.abspath(__file__)).read()).encode()).hexdigest()[:10]
open(O+'build.txt','w').write(_bh+'\n'+_fh)
import datetime as _dt
_ver=_dt.datetime.now(_dt.timezone(_dt.timedelta(hours=1))).strftime('%d/%m %H:%M')   # 11 nov 2026: versión visible en «Tu cuenta» (hora de España, invierno)
t=t.replace('</body></html>','<script>window.LDC_VER="'+_ver+' · '+_bh[:6]+'";window.LDC_BUILD="'+_bh+'";window.LDC_FUNC="'+_fh+'";(function(){const B="'+_bh+'";let oc=Date.now();const T0=Date.now();if(navigator.serviceWorker)navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.t==="ldc-nueva"&&Date.now()-T0<20000&&!(window.GRABAR&&GRABAR.get())&&!(window.SEGUIR&&SEGUIR.get&&SEGUIR.get())){let u=0;try{u=+localStorage.getItem("ldc-autorl")||0}catch(_){}if(Date.now()-u<300000)return;try{localStorage.setItem("ldc-autorl",Date.now())}catch(_){}location.reload()}});document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){oc=Date.now();return}if(Date.now()-oc<18e5||!navigator.onLine)return;const cn=navigator.connection;if(cn&&(cn.saveData||/2g|3g/.test(cn.effectiveType||"")))return;if(window.YO&&YO.activo&&YO.activo())return;if(window.SEGUIR&&SEGUIR.get&&SEGUIR.get())return;if(window.GRABAR&&GRABAR.get())return;const sh=document.getElementById("sheet");if(sh&&!sh.hidden&&sh.querySelector("input,textarea"))return;fetch("build.txt?"+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.text():"").then(v=>{v=v.trim().split(/\s+/)[0];if(v&&v!==B){let u=0;try{u=+localStorage.getItem("ldc-autorl")||0}catch(_){}if(Date.now()-u<300000)return;try{localStorage.setItem("ldc-autorl",Date.now())}catch(_){}location.reload()}}).catch(()=>{})})})()</script>\n</body></html>',1)
open(O+'index.html','w').write(t)
s=re.findall(r'<script>(.*?)</script>',t,re.S); open('/tmp/claude-0/app.js','w').write(s[0])
# ficheros
os.makedirs(O+'vendor',exist_ok=True); [shutil.copy('/home/claude/pwa/vendor/'+f,O+'vendor/') for f in ('leaflet.js','leaflet.css')]
shutil.copy('/home/claude/pwa/vendor/parte-fempa.pdf',O+'parte-fempa.pdf')   # 2 ene 2027: parte oficial del Trofeo FEMPA en PDF (retos.js › Hacer el parte)
os.makedirs(O+'fotos',exist_ok=True)
used={r['f'] for r in d['routes'] if r.get('f') is not None}
for f in used: shutil.copy(A+f'fotos/{f}.jpg',O+f'fotos/{f}.jpg')
# 11 nov 2026: fotos propias de los puntos de tu My Maps (fp/)
os.makedirs(O+'fp',exist_ok=True)
_fp={p['fo'][3:] for p in d['pts'] if p.get('fo')}
for _f in os.listdir(O+'fp'):
    if _f not in _fp: os.remove(O+'fp/'+_f)
for _f in _fp:
    if os.path.exists(A+'fotos_mapa/'+_f) and not os.path.exists(O+'fp/'+_f): shutil.copy(A+'fotos_mapa/'+_f,O+'fp/'+_f)
print('fotos',len(used),'html',len(t)//1024,'KB')

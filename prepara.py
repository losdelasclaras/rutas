# Saca el track del Cerro Alto (enlace corto) y le pone alturas de las teselas terrarium (igual que la app: 60 m / 4 m)
import json,math,urllib.request,io
from PIL import Image
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"andariega-video"}),timeout=60).read()
d=json.loads(get("https://firestore.googleapis.com/v1/projects/losdelasclaras-rutas/databases/(default)/documents/enlaces/WM9HPgDV"))
p=json.loads(d["fields"]["d"]["stringValue"]);nombre=d["fields"]["n"]["stringValue"]
C={}
def alt(la,lo,z=13):
  n=2**z;x=(lo+180)/360*n;y=(1-math.log(math.tan(math.radians(la))+1/math.cos(math.radians(la)))/math.pi)/2*n
  tx,ty=int(x),int(y)
  if (tx,ty) not in C:C[(tx,ty)]=Image.open(io.BytesIO(get(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{tx}/{ty}.png"))).convert("RGB")
  r,g,b=C[(tx,ty)].getpixel((min(255,int((x-tx)*256)),min(255,int((y-ty)*256))));return r*256+g+b/256-32768
def dist(a,b):
  R=6371000;x=math.radians(b[0]-a[0]);y=math.radians(b[1]-a[1]);s=math.sin(x/2)**2+math.cos(math.radians(a[0]))*math.cos(math.radians(b[0]))*math.sin(y/2)**2;return 2*R*math.asin(math.sqrt(s))
h=[[q[0],q[1],alt(q[0],q[1])] for q in p]
c=[0]
for i in range(1,len(h)):c.append(c[-1]+dist(h[i-1],h[i]))
def suben(p,W,TH):
  n=len(p);E=[];j0=j1=0
  for i in range(n):
    while j1<n-1 and c[j1+1]-c[i]<=W:j1+=1
    while c[i]-c[j0]>W:j0+=1
    E.append(sum(q[2] for q in p[j0:j1+1])/(j1-j0+1))
  U=0;ref=E[0]
  for x in E:
    d=x-ref
    if d>=TH:U+=d;ref=x
    elif d<=-TH:ref=x
  return round(U)
json.dump({"n":nombre,"km":round(c[-1]/1000,2),"up":suben(h,60,4),"max":round(max(q[2] for q in h)),"pts":[[q[1],q[0],round(q[2]),round(c[i])] for i,q in enumerate(h)]},open("ruta.json","w"))
print(nombre,round(c[-1]/1000,2),"km",suben(h,60,4),"m")

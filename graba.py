import asyncio,json,os,subprocess
from playwright.async_api import async_playwright
R=json.load(open("ruta.json"));FPS=int(os.environ.get("FPS","25"))
async def main():
  os.makedirs("fr",exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    pg=await b.new_page(viewport={"width":720,"height":1280},device_scale_factor=1)
    await pg.add_init_script(f"window.RUTA={json.dumps(R)};window.FPS={FPS};")
    pg.on("console",lambda m:print("consola:",m.text) if m.type in("error","warning") else None)
    await pg.goto("file://"+os.path.abspath("video.html"));await pg.evaluate("window.listo");N=await pg.evaluate("TOTAL")
    for f in range(N):
      await pg.evaluate(f"frame({f})");await pg.screenshot(path=f"fr/{f:05d}.jpg",type="jpeg",quality=88)
      if f%50==0:print("fotograma",f,"de",N,flush=True)
    await b.close()
  subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i","fr/%05d.jpg","-c:v","libx264","-preset","veryfast","-crf","22","-pix_fmt","yuv420p","-movflags","+faststart","andariega-cerro-alto-3d.mp4"],check=True)
asyncio.run(main())

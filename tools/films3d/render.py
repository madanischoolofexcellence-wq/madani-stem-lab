"""Render a 3D film frame by frame in headless Chromium, then encode with ffmpeg.
usage: python3 render.py <key> [--preview t1,t2,...] [--step N]"""
import asyncio,subprocess,sys,os,base64,json,shutil
from playwright.async_api import async_playwright
ROOT='/home/claude/stemlab';OUT=f'{ROOT}/web/films/v'
key=sys.argv[1];prev=None;step=1
if '--preview' in sys.argv: prev=[float(x) for x in sys.argv[sys.argv.index('--preview')+1].split(',')]
if '--step' in sys.argv: step=int(sys.argv[sys.argv.index('--step')+1])
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8791'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':1280,'height':720});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    await pg.goto(f'http://127.0.0.1:8791/tools/films3d/index.html?film={key}')
    try: await pg.wait_for_function('window.READY===true',timeout=120000)
    except Exception: print('ERR',errs[:5]);raise
    if errs: print('ERR',errs[:3])
    meta=await pg.evaluate('({frames:FILM.frames,total:FILM.total,cues:FILM.cues,sfx:FILM.sfx})');print(json.dumps(meta))
    d=f'/tmp/frames/{key}';shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
    idx=[int(t*30) for t in prev] if prev else list(range(0,meta['frames'],step))
    for n,i in enumerate(idx):
      u=await pg.evaluate(f'FILM.frame({i})')
      open(f'{d}/{(i if prev else n):05d}.jpg','wb').write(base64.b64decode(u.split(',',1)[1]))
      if not prev and n%150==0: print(key,n,'/',len(idx),flush=True)
    if errs: print('ERR',errs[:3])
    json.dump(meta,open(f'{d}/meta.json','w'))
    await b.close()
  srv.kill()
  if not prev:
    subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(30//step),'-i',f'{d}/%05d.jpg','-c:v','libx264','-preset','medium','-crf','23','-pix_fmt','yuv420p','-r','30','-movflags','+faststart',f'{OUT}/{key}-720p.mp4'],check=True)
    if meta.get('sfx'):
      import sfx;wav=f'{d}/sfx.wav';sfx.make(meta['sfx'],meta['total'],wav)
      subprocess.run(['ffmpeg','-v','error','-y','-i',f'{OUT}/{key}-720p.mp4','-i',wav,'-c:v','copy','-c:a','aac','-b:a','96k','-shortest','-movflags','+faststart',f'{d}/mux.mp4'],check=True);shutil.move(f'{d}/mux.mp4',f'{OUT}/{key}-720p.mp4')
    pf=sorted(x for x in os.listdir(d) if x.endswith('.jpg'))[int(len(os.listdir(d))*0.25)]
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{d}/{pf}','-q:v','4',f'{OUT}/{key}-720p.jpg'],check=True)
    print('DONE',key,meta)
asyncio.run(main())

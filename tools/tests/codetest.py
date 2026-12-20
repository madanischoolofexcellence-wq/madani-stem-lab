import asyncio,subprocess,json
from playwright.async_api import async_playwright
T=[(1,1,['F','F','R','F','L','F','R','F','L','F'][:0]+['F','R','F','L','F','R','F','L','F']),
   (1,2,['F','F','P','F','R','F','F','R','F']),(1,3,['F','L','F','F','R','F']),
   (2,1,['F','J','J','F']),(2,2,['F','J','F','P','R','J']),(2,3,['F','J','F','J','R','F','F','R','F','F','F','F']),
   (3,1,[{'k':'S','n':7},'F','E']),(3,2,[{'k':'S','n':4},'F','P','E','F']),(3,3,[{'k':'S','n':3},'F','R','F','L','E','F']),
   (0,2,['F','F','P','F','F']),(0,3,['F','F','R','F','F'])]
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8767'],cwd=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','web'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':900,'height':600});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8767/apps/code.html');await pg.wait_for_timeout(6000)
    for les,step,prog in T:
      await pg.evaluate(f"__k3.openLesson({les});__k3.goStep({step})");await pg.wait_for_timeout(800)
      await pg.evaluate(f"__code.set({json.dumps(prog)});__code.run()")
      for i in range(60):
        await pg.wait_for_timeout(500);st=await pg.evaluate("__code.state()")
        if not st['running']:break
      print(les,step,st['got'],'/',st['need'],(st['cap'] or '')[:40])
    print('errors',errs[:3]);await b.close()
  srv.kill()
asyncio.run(main())

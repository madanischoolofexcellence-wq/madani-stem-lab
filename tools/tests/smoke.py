import asyncio,subprocess
from playwright.async_api import async_playwright
APPS=['geo','cosmos','stars','force','code','life','body','water','light','scientists','daily']
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8767'],cwd=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','web'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for app in APPS+['sky']:
      pg=await b.new_page(viewport={'width':800,'height':560});errs=[]
      pg.on('pageerror',lambda e,errs=errs:errs.append(str(e)[:120]))
      await pg.goto(f'http://127.0.0.1:8767/apps/{app}.html');await pg.wait_for_timeout(5000)
      g='__sky' if app=='sky' else '__k3'
      n=await pg.evaluate(f"{g}.LESSONS?{g}.LESSONS.length:({g}.lessons||[]).length") if app=='sky' else await pg.evaluate("document.querySelectorAll('#rail .lsn').length")
      total=0
      for i in range(n):
        await pg.evaluate(f"{g}.openLesson({i})");await pg.wait_for_timeout(300)
        ns=await pg.evaluate(f"({g}.LESSONS?{g}.LESSONS[{i}].steps.length:12)") if app=='sky' else 12
        for s in range(ns):
          await pg.evaluate(f"{g}.goStep({s})");await pg.wait_for_timeout(250);total+=1
      if app=='sky':
        for m in ['size','dist','easy']: await pg.evaluate(f"__sky.openLesson(0);__ss({{scale:'{m}'}})");await pg.wait_for_timeout(400)
      for k in ['earth','sun','c_dhaka','sz_core','p_leaf','fc_tiger']:
        await pg.evaluate(f"showInfo('{k}')")
      print(app,'lessons',n,'steps tried',total,'errors',errs[:4]);await pg.close()
    await b.close()
  srv.kill()
asyncio.run(main())

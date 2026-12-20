"""Builds the whole site into web/.

  python3 tools/build.py

1. app/  (Vite + TypeScript): checks the code, then builds the 3D apps into web/apps and web/assets.
2. site/: copies the home page, films page and older pages (Little Makers, the 2D coder).
3. Writes sw.js (offline list). Films in web/films/v are kept as they are.
"""
import os,shutil,json,hashlib,subprocess,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));W=R+'/web';S=R+'/site';A=R+'/app'
# 1. clean what the app build writes (hashed files change every build)
for p in glob.glob(W+'/apps/*.html'):os.remove(p)
shutil.rmtree(W+'/assets',ignore_errors=True);shutil.rmtree(W+'/vendor',ignore_errors=True)
os.makedirs(W+'/films/v',exist_ok=True)
if not os.path.isdir(A+'/node_modules'):subprocess.run(['npm','ci'],cwd=A,check=True)
subprocess.run(['npm','run','build'],cwd=A,check=True)
# 2. home page, films, older pages
HOME_HEAD='<link rel="manifest" href="../manifest.webmanifest"><link rel="icon" href="../icons/icon-192.png"><meta name="theme-color" content="#2b2a8c">'
HOMEBTN='<a href="../" aria-label="Home" style="position:fixed;left:12px;bottom:12px;z-index:99999;width:52px;height:52px;border-radius:50%;background:#ffc531;box-shadow:0 4px 0 #0005;display:grid;place-items:center;color:#1d1a4a"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z" fill="currentColor"/></svg></a>'
shutil.copy(S+'/index.html',W+'/index.html');shutil.copy(S+'/films.html',W+'/films/index.html');shutil.copy(S+'/favicon.ico',W+'/favicon.ico')
os.makedirs(W+'/.well-known',exist_ok=True);shutil.copy(S+'/.well-known/assetlinks.json',W+'/.well-known/assetlinks.json')
for name in ['makers','coders']:
    s=open(f'{S}/legacy/{name}.html').read()
    s=s.replace('</body>',HOMEBTN+'\n</body>',1) if '</body>' in s else s+HOMEBTN
    s=s.replace('<head>','<head>'+HOME_HEAD,1);open(f'{W}/apps/{name}.html','w').write(s)
# 3. service worker: everything except films and the APK is kept for offline use
files=[]
for dp,dn,fn in os.walk(W):
    for f in fn:
        p=os.path.relpath(os.path.join(dp,f),W)
        if p.endswith(('.mp4','.apk','sw.js','favicon.ico')) or p.startswith('.well-known'):continue
        files.append(p)
files.sort();h=hashlib.sha256(''.join(files).encode()+b''.join(open(W+'/'+f,'rb').read() for f in files)).hexdigest()[:10]
sw=open(S+'/sw.js').read().replace('%%VER%%',h).replace('%%FILES%%',json.dumps(['./']+[f for f in files if f!='index.html'],indent=0))
open(W+'/sw.js','w').write(sw);print('files',len(files),'version',h)

"""Checks the web app before it goes live: every page, script, picture and font it links to exists,
the offline list matches the files, and no 3D app loads code from the internet (works offline)."""
import os,re,sys,json
W=os.path.join(os.path.dirname(__file__),'..','web');bad=[]
for dp,_,fs in os.walk(W):
    for f in fs:
        if not f.endswith('.html'):continue
        p=os.path.join(dp,f);s=open(p,encoding='utf-8').read()
        for ref in re.findall(r'(?:src|href)="([^"#?:]+)"',s):
            if "${" in ref or ref.startswith(("//","data")) or ref.endswith('/') and os.path.exists(os.path.normpath(os.path.join(dp,ref,'index.html'))):continue
            t=os.path.normpath(os.path.join(dp,ref))
            if ref.endswith('/'):t=os.path.join(t,'index.html')
            if not os.path.exists(t) and not ref.endswith('.apk') and not ref.startswith('v/'):bad.append(f'{os.path.relpath(p,W)} → {ref}')
        if '/apps/' in p and ('cdn.jsdelivr' in s or 'unpkg.com' in s):bad.append(f'{f}: loads three.js from the internet')
sw=open(os.path.join(W,'sw.js')).read();files=json.loads(re.search(r'const FILES = (\[.*?\]);',sw,re.S).group(1))
for f in files:
    if f!='./' and not os.path.exists(os.path.join(W,f)):bad.append('sw.js lists a missing file: '+f)
for k in['seed-to-plant','day-and-night','sink-or-float','moon-phases','magnets','shadows','sound','states-of-matter','colours']:
    for e in['mp4','jpg']:
        if not os.path.exists(os.path.join(W,'films','v',f'{k}-720p.{e}')):bad.append(f'film missing: {k}.{e}')
print('\n'.join(bad) or f'OK — {len(files)} files ready for offline use');sys.exit(1 if bad else 0)

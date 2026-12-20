"""Natural sound effects synthesized in code (no music): ruler twang, lightning crackle, thunder rumble."""
import numpy as np,wave
SR=44100
def twang(d=2.2):
    t=np.arange(int(SR*d))/SR;f=118*(1+.05*np.exp(-t*3))
    s=sum(a*np.sin(2*np.pi*f*k*t) for k,a in [(1,1),(2.7,.35),(5.4,.12)])*np.exp(-t*2.2)
    s+=np.random.randn(len(t))*np.exp(-t*60)*.4;return s*.5
def crackle(d=.6):
    t=np.arange(int(SR*d))/SR;n=np.random.randn(len(t));n=np.convolve(n,np.ones(3)/3,'same');return n*np.exp(-t*7)*.6
def thunder(d=5.5):
    t=np.arange(int(SR*d))/SR;n=np.random.randn(len(t))
    for _ in range(4):n=np.convolve(n,np.ones(40)/40,'same')   # low rumble
    env=(1-np.exp(-t*6))*np.exp(-t*.7)*(1+.5*np.sin(2*np.pi*.9*t)**2);s=n*env;return s/np.abs(s).max()*.8
GEN={'twang':twang,'crackle':crackle,'thunder':thunder}
def make(events,total,path):
    out=np.zeros(int(SR*(total+1)))
    for t,k in events:
        s=GEN[k]();i=int(t*SR);out[i:i+len(s)]+=s[:len(out)-i]
    out=np.clip(out,-1,1);pcm=(out*32000).astype(np.int16)
    with wave.open(path,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm.tobytes())

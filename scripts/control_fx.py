import json,sys,wave,subprocess,numpy as np
from pathlib import Path
p=json.load(open('plan.json'))
if p.get('soloVoz') is True:sys.exit()
def check(ok,msg):
 if not ok:sys.exit('FX: '+msg)
ev=list(p.get('fx',[]))
for i,s in enumerate(p['escenas']):
 start=s['inicio'];end=p['escenas'][i+1]['inicio'] if i+1<len(p['escenas']) else float('inf')
 check(s.get('fx') or any(start<=e['tiempo']<end for e in p.get('fx',[])),f"escena {i+1} sin diseño sonoro")
 ev.extend(dict(e,tiempo=start+e['desde']) for e in s.get('fx',[]))
check(all(e.get('intencion','').strip() for e in ev),'falta intención')
ev=[e for e in ev if e['tipo']!='silencio']
check(ev,'sin efectos')
if len(sys.argv)==1:sys.exit()
def read(name):
 with wave.open('sonido/'+name+'.wav') as w:return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,w.getnchannels())/32768.
def rms(x):return np.sqrt(np.mean(x*x))
def corr(x,y):return np.mean(x*y)/(rms(x)*rms(y)+1e-12)
def audio(path):
 return np.frombuffer(subprocess.check_output([sys.argv[1],'-v','error','-i',path,'-vn','-ac','2','-ar','44100','-f','f32le','-']),'<f4').reshape(-1,2)
x=audio(sys.argv[2]);m=read('Mezcla');f=read('Efectos');v=read('Voz')
check(abs(len(x)-len(m))<2048 and corr(x[:len(m)],m[:len(x)])>.97,'MP4 distinto de mezcla')
base=Path('sonido/base.wav').exists() and p.get('baseIncluyeFX',True)
if base:f=read('FX-base')
check(len(f)==len(m),'duración de FX')
report=[]
for e in ev:
 a=round(e['tiempo']*44100);b=min(len(x),a+round(e.get('duracion',.32)*44100))
 y=f[a:b]; r=rms(y)
 check(r>0.0005 and r>rms(v[a:b])*.045,'efecto débil '+str(e))
 check(corr(x[a:b],y)>.015,'sin evidencia del efecto en MP4 '+str(e))
 report.append([round(a/44100,3),e['intencion'],round(20*np.log10(r),1)])
Path('sonido/Control-FX.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(len(report),'eventos verificados')

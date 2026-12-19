import wave,numpy as np,math,json,sys
R=44100; N=wave.open('sonido/Voz.wav').getnframes()
rand=np.random.default_rng(425)
def write(f,data):
 with wave.open('sonido/'+f+'.wav','wb') as w:
  w.setparams((2,2,R,0,'NONE',''));w.writeframes((np.clip(data,-1,1)*32766).astype('<i2').tobytes())
def stereo():return np.zeros((N,2),float)
voice=stereo();fx=stereo();music=stereo()
def add(bus,at,x,pan=0):
 if at>=N/R:return
 a=round(R*at);b=min(N,a+len(x)); x=x[:b-a]
 pan=np.asarray(pan)
 if pan.ndim>0:pan=pan[:b-a]
 bus[a:b,0]+=x*np.sqrt(1-pan);bus[a:b,1]+=x*np.sqrt(1+pan)
with wave.open('sonido/Voz.wav','rb') as w:
 a=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2')/32768
voice[:,:]=a[:,None]
pi=np.pi;sin=np.sin
def time(dt):return np.arange(int(dt*R))/R
def noise(t,n):
 x=rand.normal(size=len(t));return np.convolve(x,np.ones(n)/np.sqrt(n),mode='same')
def note(b,at,f,amp,dt=.5,pan=0):
 t=time(dt);a=2*pi*t*f
 x=(sin(a)+.26*sin(a*2.006)+.08*sin(a*4.004)*np.exp(-t*19))*np.exp(-5*t/dt)*np.minimum(t/.006,1)
 add(b,at,x*amp,pan)
def paper(at,amp=.09,dt=.21,pan=.3):
 t=time(dt);a=noise(t,11)-.5*noise(t,62);v=sin(pi*t/dt)**2
 add(fx,at,amp*a*v*(.64+.27*sin(t*135)+.13*sin(t*352)),np.linspace(-pan,pan,len(t)))
def knock(at,f=240,amp=.16):
 t=time(.22);x=(.27*noise(t,7)*np.exp(-65*t)+sin(2*pi*(f*t+.66*(1-np.exp(-110*t))))*np.exp(-32*t))*amp
 add(fx,at,x)
def buzz(at,dt,direction):
 t=time(dt);v=np.sin(pi*t/dt)**1.7
 f=496+21*sin(23*t)+9*sin(t*63)-82*t/dt
 phase=np.cumsum(f)*2*pi/R
 x=.034*(sin(phase)+.51*sin(2*phase)+.27*sin(3*phase)+.17*sin(4*phase))*v*(.76+.24*sin(42*t))
 add(fx,at,x,direction*np.linspace(.89,-.88,len(t)))
def passby(a,d,vol,pan):
 t=time(d);x=noise(t,190);x=.75*np.convolve(x,np.ones(48)/48,mode='same')+.13*noise(t,12)
 add(fx,a,x*vol*sin(pi*t/d)**3,np.linspace(-pan,pan,len(t)))
plan=json.load(open('plan.json'))
def textura(kind,t,d,pan):
 n=len(t);u=t/d
 def banda(lo,hi):
  f=np.fft.rfftfreq(n,1/R)
  return np.fft.irfft(np.fft.rfft(rand.normal(size=n))/(1+(lo/(f+1))**6)/(1+(f/hi)**4),n)
 if kind=='aire':
  v=u-.59
  y=(banda(95,420)*np.exp(-26*v*v)+.19*banda(520,2450)*np.exp(-96*(v+.075)**2)+1.4*banda(65,155)*np.exp(-52*(v-.115)**2))*sin(pi*u)**.6
  return y,pan*np.tanh(5*v)
 if kind in ('follaje','roce'):
  y=np.zeros(n)
  for _ in range(max(8,int(80*d))):
   m=min(n,int(R*rand.uniform(.012,.085)))
   j=rand.integers(0,n-m+1)
   y[j:j+m]+=np.hanning(m)*np.diff(rand.normal(size=m+1))*rand.random()**2
  f=np.fft.rfftfreq(n,1/R)
  y=np.fft.irfft(np.fft.rfft(y)/(1+(f/(5500 if kind=='follaje' else 3200))**6),n)
  return y*np.hanning(n),np.linspace(-pan,pan,n)
 y=banda(92,410)*np.exp(-t*23)
 if kind=='cable':
  for j in range(1,10):
   hz=86*j*(1+.0014*j*j)*rand.uniform(.97,1.03)
   y+=.038*sin(2*pi*hz*t)*np.exp(-t*(17+2*j))/j**.45
 else:y+=banda(65,142)*1.7*np.exp(-t*12)
 return y*np.minimum(t*340,1)*(1-u),pan

def effect(e):
 kind=e['tipo']; a=float(e['tiempo']); d=float(e.get('duracion',.32))
 pan=float(e.get('pan',0));gain=float(e.get('nivel',1))
 if not(0<=a<N/R and .02<=d<=60 and -1<=pan<=1 and 0<=gain<=3):
  raise ValueError(f"Revisa los parámetros de {e}")
 t=time(d);env=sin(pi*t/d)**1.4
 def play(samples):add(fx,a,samples*gain,pan)
 if kind=='silencio':return
 if kind in ('aire','cable','follaje','roce','cuerpo'):
  y,position=textura(kind,t,d,pan)
  level=float(e.get('db',-34))
  if not -60<=level<=-18:raise ValueError('Revisar db de textura')
  e['fuente']='Viral RPP · diseño procedural V3.3'
  add(fx,a,y*gain*10**(level/20)/max(1e-9,np.sqrt(np.mean(y*y))),position)
  return
 if kind!='archivo' and not plan.get('maqueta'):
  sys.exit('FX de maqueta: usar archivo WAV de foley editado para el máster o marcar maqueta=true en la prueba.')
 if kind in ('pisada','agarre','hojas'):
  if kind=='hojas':play(.062*(noise(t,6)-noise(t,31))*env*(.65+.35*sin(69*t)))
  else:
   freq=310 if kind=='pisada' else 175
   play((.13*sin(2*pi*freq*t)+.075*noise(t,8))*np.exp(-6*t/d)*np.minimum(1,t*1700)+.035*noise(t,4)*env)
 elif kind=='papel':paper(a,.057*gain,d,pan)
 elif kind=='paso':passby(a,d,.086*gain,pan)
 elif kind=='zumbido':buzz(a,d,pan)
 elif kind in ('gota','agua'):
  if kind=='agua':play(.045*noise(t,25)*env)
  for j in range(1 if kind=='gota' else max(1,int(d*32))):
   offset=0 if kind=='gota' else rand.uniform(0,d*.89)
   u=time(min(.145,d-offset));f=rand.uniform(540,1190)
   pulse=sin(2*pi*f*(u+3*u*u))*np.exp(-38*u)*np.minimum(1,u*900)
   add(fx,a+offset,pulse*gain*(.155 if kind=='gota' else .049),pan)
 elif kind in ('cepillo','tela','spray'):
  if kind=='spray':
   raw=noise(t,2)-noise(t,10)*.18
   play(.048*raw*np.minimum(1,t*120)*np.exp(-3*t/d))
  else:
   rate=2.65 if kind=='cepillo' else 1.35
   play(noise(t,7 if kind=='cepillo' else 25)*env*(.25+.75*sin(2*pi*rate*t)**2)*.069)
 elif kind in ('tapa','apoyo','tic','clic','acento'):
  f={'tapa':191,'apoyo':103,'tic':1430,'clic':805,'acento':659}[kind]
  decay=5 if kind=='acento' else 9
  play((.145*sin(2*pi*f*t)+.052*noise(t,5))*np.exp(-decay*t/d)*np.minimum(1,t*1600))
 elif kind=='archivo':
  with wave.open(e['archivo']) as w:
   if (w.getframerate(),w.getsampwidth())!=(R,2):raise ValueError('FX requiere WAV PCM 16 bit 44100 Hz')
   clip=np.frombuffer(w.readframes(len(t)),dtype='<i2').reshape(-1,w.getnchannels()).mean(axis=1)/32768
   play(clip*np.minimum(1,np.arange(len(clip))[::-1]/220))
 else:raise ValueError('FX desconocido: '+kind)
events=[]
for scene in plan['escenas']:
 if 'fx' in scene:
  for e in scene['fx']:
   event=dict(e,tiempo=scene['inicio']+e['desde'])
   effect(event);events.append(event)
 elif 'fx' not in plan and plan.get('maqueta'):
  a=scene['inicio']
  if a>.5:passby(a-.45,.88,.042,-.73)
  paper(a,.028);knock(a+.12,274,.095)
for event in plan.get('fx',[]):effect(event);events.append(event)
if plan.get('maqueta') and 'fx' not in plan and not any('fx' in q for q in plan['escenas']):paper(N/R-4.95,.029)
with open('sonido/Cues.json','w') as f:json.dump(sorted(events,key=lambda e:e['tiempo']),f,ensure_ascii=False,indent=2)
# Pulso de madera, bajo pizzicato y acordes de láminas
def hz(n):return 440*2**((n-69)/12)
chords=[[50,57,62,65,69,76],[46,53,62,65,69,72],[53,60,64,69,72,79],[48,55,62,64,67,72]]
for k in range(int(N/R*2)-1):
 a=k*.5+.045;ch=chords[(k//4)%4]
 if k%2==0 or k%8==7:
  note(music,a,hz(ch[0]-12+(7 if k%4==2 else 0)),.075,.63)
  t=time(.25);add(music,a,.071*sin(2*pi*(52*t+1.3*(1-np.exp(-55*t))))*np.exp(-18*t))
 if k%4 in (0,3):
  for j,n in enumerate(ch[2:5]):note(music,a+.025*j,hz(n),.017,.88,-.35+j*.35)

 if k%8 in (1,4,6,7):note(music,a+.24,hz(ch[[4,3,5,4,4,3,5,4][k%8]]),.022,.52,.44)
for j,n in enumerate([62,69,74]):note(music,N/R-1.12+.149*j,hz(n),.084,.72,-.24+.24*j)
for y in (music,fx):
 for d,amp in [(.061,.099),(.127,.073),(.186,.045)]:
  m=int(R*d);y[m:]+=y[:-m,::-1]*amp
 y[-7000:]*=np.linspace(1,0,7000)[:,None]
music*=.46 if plan.get("maqueta") else 0
fx*=plan.get("gananciaFX",.95)
write('Musica',music)
write('Efectos',fx)
from pathlib import Path
if Path('sonido/base.wav').exists():
 with wave.open('sonido/base.wav') as w:
  if (w.getnchannels(),w.getframerate(),w.getsampwidth())!=(2,R,2):sys.exit('Base requerida en PCM estéreo 44100 Hz 16 bit')
  base=np.frombuffer(w.readframes(N),dtype='<i2').reshape(-1,2)/32768
 mix=voice.copy()
 mix[:len(base)]+=base
 if not plan.get("baseIncluyeFX",True):mix+=fx
else:mix=voice+music+fx
write('Mezcla',mix/max(1,abs(mix).max()/.97))

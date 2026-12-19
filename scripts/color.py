"""Lectura de dominantes por tiempo en cualquier estilo, con láminas de control."""
import argparse, os, json, subprocess, shutil
from pathlib import Path
import numpy as np

cli=argparse.ArgumentParser()
cli.add_argument("video",type=Path)
cli.add_argument("--dir",type=Path,default=Path("control-color"))
args=cli.parse_args()
out=args.dir
out.mkdir(parents=True,exist_ok=True)
ff=os.getenv("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
cmd=[ff,"-v","error","-i",str(args.video),"-an","-vf","fps=2,scale=160:160","-f","rawvideo","-pix_fmt","rgb24","-"]
raw=subprocess.check_output(cmd)
im=np.frombuffer(raw,np.uint8).reshape(-1,160,160,3).astype(np.float32)/255
if not len(im):raise SystemExit("Sin imágenes para evaluar")
r,g,b=im.transpose(3,0,1,2)
v=im.max(axis=3)
d=v-im.min(axis=3)
delta=np.maximum(d,1.e-5)
h=(np.where(v==r,(g-b)/delta,np.where(v==g,2+(b-r)/delta,4+(r-g)/delta))*60)%360
mask=(d>.12)&(d/np.maximum(v,1.e-5)>.31)
groups=[('rojo',345,375),('naranja',15,43),('amarillo',43,68),('verde',68,165),('turquesa',165,192),('azul',192,256),('violeta',256,297),('magenta',297,345)]
report={}
for name,lo,hi in groups:
 fraction=(mask & ((h-lo)%360<hi-lo)).mean(axis=(1,2))
 seconds=np.flatnonzero(fraction>=.05)
 report[name]={'area_media_pct':round(100*float(fraction.mean()),2),'tiempo_visible_pct':round(100*len(seconds)/len(im),1),
 'pico_en_segundos':round(float(fraction.argmax())/2,2) if len(seconds) else None,
 'revisar_repeticion':bool(name!='amarillo' and len(seconds)>=.3*len(im))}
(out/'dominantes.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
for suffix,color in [('color',''),('grises','hue=s=0,')]:
 vf=f"fps={min(2,20*2/len(im)):.7f},"+color+"scale=288:336:force_original_aspect_ratio=decrease,pad=288:336:(ow-iw)/2:(oh-ih)/2:color=0x222222,tile=5x4"
 subprocess.run([ff,'-v','error','-i',str(args.video),'-vf',vf,'-frames:v','1','-q:v','2','-y',str(out/(suffix+'.jpg'))],check=True)

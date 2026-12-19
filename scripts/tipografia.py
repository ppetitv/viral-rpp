from pathlib import Path
from PIL import Image,ImageFont as F,ImageDraw
import os,struct,sys,json
work=Path(os.environ['TEMP_RPP'])
folder=Path(__file__).resolve().parent
fonts=folder/'fonts' if (folder/'fonts').exists() else folder.parent/'assets/fonts'
def variable(file,size,weight):
 f=F.truetype(str(fonts/file),size)
 f.set_variation_by_axes([weight])
 return f
def headline():
 if not os.getenv('RPP_FORCE_FALLBACK'):
  paths=[os.getenv('RPP_HELVETICA',''),'/System/Library/Fonts/HelveticaNeue.ttc']
  for base in [Path.home()/'Library/Fonts',Path('/Library/Fonts'),Path(os.getenv('WINDIR','C:/Windows'))/'Fonts',Path.home()/'.local/share/fonts',Path('/usr/local/share/fonts'),Path('/usr/share/fonts')]:
   if base.is_dir():paths.extend(str(x) for x in base.rglob('*') if 'helv' in x.name.lower() and x.suffix.lower() in ['.ttf','.ttc','.otf'])
  for path in paths:
   if not path: continue
   for idx in range(64):
    try:f=F.truetype(path,230,index=idx)
    except (OSError,ValueError):break
    name=''.join(f.getname()).lower().replace(' ','').replace('-','')
    if ('helveticaneue' in name or 'neuehelvetica' in name) and 'cond' in name and ('black' in name or '97' in name) and 'italic' not in name:return f
 return variable('RobotoCondensed.ttf',230,900)
head=headline()
fallback='roboto' in head.getname()[0].lower()
family='Roboto Condensed Black (alternativa)' if fallback else 'Helvetica Neue Condensed Black'
print('Titulares:',family,'/ Subtítulos: Inter Tight 650',file=sys.stderr)
Path('tipografia.json').write_text(json.dumps(dict(titulares=family,alternativa=fallback,subtitulos='Inter Tight 650'),ensure_ascii=False,indent=2))
body=variable('InterTight.ttf',160,650)
ratios={}
def draw(name,t,role,bg,fg):
 title=role==0
 sub=role==4
 font=head if title else body
 size=font.size
 track=(-.025 if title else -.015)*size
 positions=[]
 for i,c in enumerate(t):
  positions.append(font.getlength(t[:i+1])-font.getlength(c)+track*i)
 box=[font.getbbox(c,anchor='ls') for c in t]
 left=min(p+b[0] for p,b in zip(positions,box));right=max(p+b[2] for p,b in zip(positions,box))
 top=min(b[1] for b in box);bottom=max(b[3] for b in box)
 px,py=(47,35) if title and bg else (20,19)
 w=round(right-left)+2*px
 h=(bottom-top+2*py) if not sub else 224
 bg=bg or (0,0,0,0)
 im=Image.new('RGBA',(w,h),bg);g=ImageDraw.Draw(im)
 y=(h-top-bottom)/2
 for stroke,color,offset in ([(0,fg,0)] if not sub else [(11,'#171611',4),(8,'#171611',0),(0,'#fffbee',0)]):
  for x,c in zip(positions,t):g.text((x+px-left,y+offset),c,font=font,fill=color,anchor='ls',stroke_width=stroke,stroke_fill=color)
 (work/(name+'.bin')).write_bytes(struct.pack('<ii',w,h)+im.tobytes());ratios[name]=h/w

for item in json.load(sys.stdin):draw(*item)
print(json.dumps(ratios))

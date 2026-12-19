import sys,json
from pathlib import Path
length=float(sys.argv[1])
subs=json.loads(Path('sub.json').read_text())
def tc(t):
 m=round(t*1000)
 return f'{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}'
out=[]
for i,(a,*lines) in enumerate(subs):
 b=subs[i+1][0] if i+1<len(subs) else length
 if not 0<=a<b<=length or len(lines)>2:sys.exit('Revisa subtítulo '+str(i+1))
 if lines:out.append(f'{len(out)+1}\n{tc(a)} --> {tc(b)}\n'+'\n'.join(lines)+'\n\n')
Path('subtitulos.srt').write_text(''.join(out))

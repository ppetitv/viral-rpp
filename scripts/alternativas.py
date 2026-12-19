"""Preferencias locales y muestras de voz sin llamadas a servicios externos."""
import argparse, os, platform, re, shutil, subprocess, tempfile
from pathlib import Path

p=argparse.ArgumentParser()
p.add_argument('accion',choices=['preferencia','guardar','olvidar','muestra','local'])
p.add_argument('valor',nargs='?')
p.add_argument('--voz')
a=p.parse_args()
cfg=Path.home()/'.config'/'viral-rpp'/'preferencia-voz.txt'
methods=('navegador','local','api','archivo','sin-voz')
if a.accion=='preferencia':
    saved=cfg.read_text().strip() if cfg.is_file() else ''
    print(saved if saved in methods else 'predeterminada')
elif a.accion=='guardar':
    if a.valor not in methods:p.error('Usa '+', '.join(methods))
    cfg.parent.mkdir(parents=True,exist_ok=True,mode=0o700)
    cfg.write_text(a.valor+'\n')
    print('Preferencia guardada:',a.valor)
elif a.accion=='olvidar':
    cfg.unlink(missing_ok=True)
else:
    if not a.valor:p.error('Indica guion.txt')
    text=Path(a.valor).read_text(encoding='utf-8').strip()
    if not text:p.error('Guion vacío')
    demo=a.accion=='muestra'
    if demo:text=' '.join(text.split()[:17])
    ff=os.getenv('FFMPEG','ffmpeg')
    with tempfile.TemporaryDirectory() as tmp:
        raw=Path(tmp)/'local.wav'
        if platform.system()=='Darwin' and shutil.which('say'):
            raw=raw.with_suffix('.aiff')
            voices=re.findall(r'^(.+?)\s+es_[A-Z]+\s+#',subprocess.check_output(['say','-v','?'],text=True),re.M)
            if not voices:p.error('Instala una voz en español o elige otra ruta.')
            name=a.voz or next((v for v in ('Paulina','Mónica') if v in voices),voices[0])
            if name not in voices:p.error('Voz en español no disponible')
            cmd=['say','-v',name,'-o',str(raw)]
        elif shutil.which('espeak-ng'):
            cmd=['espeak-ng','-v',a.voz or 'es-419','-w',str(raw),'--stdin']
        else:p.error('No hay motor local disponible. Ofrece otra ruta o instalar espeak-ng.')
        subprocess.run(cmd,input=text+'\n',text=True,check=True)
        out=Path(a.valor).parent/('muestra-local.wav' if demo else 'voz-local.wav')
        subprocess.run([ff,'-v','error','-n','-i',str(raw)]+(['-t','5','-af','afade=t=out:st=4.87:d=0.13'] if demo else [])+['-ar','44100','-ac','1',str(out)],check=True)
        print(out)

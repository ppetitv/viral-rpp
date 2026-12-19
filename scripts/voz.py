"""Terry con tiempos por carácter. La clave nunca viaja como argumento."""
import os,sys,json,hashlib,base64,getpass,urllib.request,urllib.error,argparse
from pathlib import Path
cfg=Path.home()/'.config'/'viral-rpp'/'elevenlabs.key'
p=argparse.ArgumentParser()
p.add_argument('accion',choices=['configurar','estado','generar'])
p.add_argument('guion',nargs='?',type=Path)
p.add_argument('--tono',choices=['normal','dinamico','periodistico','conversacional'],default='normal')
p.add_argument('--toma',type=int,default=1)
p.add_argument('--modelo',default='eleven_multilingual_v2')
p.add_argument('--simular',action='store_true')
args=p.parse_args()
if args.accion=='configurar':
    if not sys.stdin.isatty(): sys.exit('Ejecuta configurar en Terminal.')
    key=getpass.getpass('Pega tu clave de ElevenLabs y pulsa Enter (entrada oculta) ').strip()
    if not key or any(c.isspace() for c in key): sys.exit('Clave vacía o con espacios.')
    cfg.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
    os.umask(0o077)
    tmp=cfg.with_suffix('.tmp-'+str(os.getpid()))
    with tmp.open('x') as f: f.write(key)
    tmp.replace(cfg)
    print('Clave guardada para tu usuario. No se consumieron créditos.')
    sys.exit()
key=os.getenv('ELEVENLABS_API_KEY') or (cfg.read_text().strip() if cfg.is_file() else '')
if args.accion=='estado':
    print('Clave presente, sin consultar la API.' if key else 'Falta configurar ElevenLabs.')
    sys.exit()
if not args.guion: p.error('Falta el archivo de texto aprobado.')
voice='ulJB4yAMefhHYn0FWgGy'
stability,speed={'normal':(.53,1),'dinamico':(.38,1.06),'periodistico':(.68,1),'conversacional':(.41,.97)}[args.tono]
body={'text':args.guion.read_text().strip(),'model_id':args.modelo,'language_code':'es',
      'voice_settings':{'stability':stability,'speed':speed,'similarity_boost':.8}}
if not body['text']: sys.exit('Guion vacío.')
raw=json.dumps(body,ensure_ascii=False).encode()
name=hashlib.sha256(voice.encode()+raw).hexdigest()[:16]
out=args.guion.parent/f'Terry-{name}-{args.toma}.mp3'
times=out.with_suffix('.json')
if out.is_file() and times.is_file():
    print('Toma reutilizada',out)
    sys.exit()
if args.simular:
    print('Sin llamada API',voice,args.modelo,len(body['text']),out)
    sys.exit()
if not key: sys.exit('Falta configurar la clave de ElevenLabs.')
url='https://api.elevenlabs.io/v1/text-to-speech/'+voice+'/with-timestamps?output_format=mp3_44100_128'
req=urllib.request.Request(url,raw,{'xi-api-key':key,'Content-Type':'application/json'})
try:
    with urllib.request.urlopen(req,timeout=120) as res: data=json.load(res)
except urllib.error.HTTPError as err:
    try:
        detail=json.loads(err.read()).get('detail',{})
        reason=detail.get('status','') if isinstance(detail,dict) else ''
    except (ValueError,AttributeError,OSError):reason=''
    if reason in ('quota_exceeded','insufficient_credits'):msg='Saldo o cuota insuficiente. Ofrece B, D o E.'
    elif reason in ('voice_not_found','voice_access_denied'):msg='Terry no está disponible para esta cuenta.'
    elif reason=='missing_permissions' or err.code==403:msg='Revisa permisos TTS, plan y acceso a la voz.'
    elif reason=='invalid_api_key' or err.code==401:msg='Comprueba la autenticación de la API.'
    elif err.code==429:msg='Límite temporal de solicitudes. Comprueba el historial.'
    else:msg='Causa sin confirmar. Comprueba el historial antes de repetir.'
    sys.exit(f'ElevenLabs HTTP {err.code}. {msg} No se reintentó.')
except (OSError,ValueError):
    sys.exit('Sin respuesta válida. Comprueba el historial antes de repetir para evitar cargos dobles.')
audio=base64.b64decode(data.pop('audio_base64'),validate=True)
if not audio: sys.exit('Audio vacío.')
times.write_text(json.dumps(data,ensure_ascii=False))
out.write_bytes(audio)
print(out)

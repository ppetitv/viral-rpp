"""Alinear la duración al audio, sin alterar muestras ni recodificar la voz."""
import struct,sys,wave
from pathlib import Path

with wave.open('sonido/Voz.wav') as source:
    duration=source.getnframes()
    rate=source.getframerate()

def read32(b,i):
    return struct.unpack_from('>I',b,i)[0]
def set32(b,i,n):
    struct.pack_into('>I',b,i,n)
def boxes(b):
    offset=0
    while offset<len(b):
        size=read32(b,offset)
        if size<8 or offset+size>len(b): raise ValueError('Caja MP4 incorrecta')
        yield b[offset+4:offset+8],b[offset+8:offset+size]
        offset+=size
def pack(tag,b):
    return struct.pack('>I',len(b)+8)+tag+b
def transform(buf,shift=0,start=0):
    result=[]
    for tag,content in boxes(buf):
        b=bytearray(content)
        if tag==b'trak':
            # La lista de edición de AAC compensa las muestras iniciales del codificador.
            entry=next((v for k,v in boxes(content) if k==b'edts'),None)
            skip=read32(dict(boxes(entry))[b'elst'],12) if entry else 0
            b=transform(content,shift,skip)
        elif tag in (b'mdia',b'minf',b'stbl',b'edts'):
            b=transform(content,shift,start)
        elif tag in (b'mvhd',b'mdhd',b'tkhd',b'elst'):
            if b[0]!=0: raise ValueError('Se requiere encabezado de 32 bits')
            if tag==b'mvhd':
                set32(b,12,rate)
                set32(b,16,duration)
            if tag==b'tkhd': set32(b,20,duration)
            if tag==b'mdhd':
                if read32(b,12)!=rate: raise ValueError('Escala de tiempo incorrecta')
                set32(b,16,duration+start)
            if tag==b'elst':
                if read32(b,4)!=1: raise ValueError('Lista de edición inesperada')
                set32(b,8,duration)
        elif tag==b'stts':
            # Conservar el intervalo entre fotogramas y acortar solo la última imagen.
            entries=list(struct.iter_unpack('>II',b[8:]))
            diff=sum(n*d for n,d in entries)-duration-start
            n,d=entries.pop()
            if not 0<d-diff<=d: raise ValueError((start,diff,n,d))
            if n>1: entries.append((n-1,d))
            entries.append((1,d-diff))
            b=struct.pack('>II',0,len(entries))+b''.join(struct.pack('>II',*e) for e in entries)
        elif tag==b'stco':
            for pos in range(8,len(b),4):set32(b,pos,read32(b,pos)+shift)
        result.append(pack(tag,b))
    return b''.join(result)
movie=Path(sys.argv[1]).read_bytes()
parts=list(boxes(movie))
if parts[0][0]!=b'ftyp' or parts[-1][0]!=b'moov':raise ValueError('Orden de cajas inesperado')
old=parts[-1][1]
length=8+len(transform(old))
with open(sys.argv[2],'wb') as out:
    out.write(pack(*parts[0]))
    out.write(pack(b'moov',transform(old,length)))
    for item in parts[1:-1]:out.write(pack(*item))

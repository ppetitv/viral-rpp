const {createCanvas,loadImage,GlobalFonts,Path2D}=require('@napi-rs/canvas'),fs=require('fs'),os=require('os')
const dir=process.env.TEMP_RPP||'/tmp/rppdengue'
const fontPath=fs.existsSync(__dirname+'/fonts/InterTight.ttf')?__dirname+'/fonts/InterTight.ttf':__dirname+'/../assets/fonts/InterTight.ttf'
GlobalFonts.registerFromPath(fontPath,'F3')
const types=[]
const white='#fcf4e2',black='#191815',teal='#48494c',yellow='#ffdf00',dark='#25262a',pi=Math.PI
let seed=987;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
let sizes={}
function art(n,w,h,func,noise=0){
 w=Math.ceil(w);h=Math.ceil(h);let c=createCanvas(w,h),g=c.getContext('2d')
 g.lineJoin='round';g.lineCap='round';func(g,w,h)
 let {data}=g.getImageData(0,0,w,h)
 if(noise)for(let i=0;i<data.length;i+=4){let s=(rand()+rand()-1)*noise;for(let j=0;j<3;j++)data[i+j]+=s}
 let b=Buffer.alloc(8);b.writeInt32LE(w);b.writeInt32LE(h,4);fs.writeFileSync(dir+'/'+n+'.bin',Buffer.concat([b,Buffer.from(data.buffer)]));sizes[n]=h/w
}
function path(g,d,c,s,l=4){let p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke(p)}}
function el(g,x,y,w,h,c,s,l=4){g.beginPath();g.ellipse(x,y,w,h,0,0,2*pi);if(c){g.fillStyle=c;g.fill()}if(s){g.lineWidth=l;g.strokeStyle=s;g.stroke()}}
function strip(g,w,h,color,k=3){
 g.beginPath();g.moveTo(6,6);for(let x=9;x<w-8;x+=5)g.lineTo(x,6+k*(rand()-.5));for(let y=6;y<h-6;y+=4)g.lineTo(w-7+k*(rand()-.5),y);for(let x=w-8;x>8;x-=4)g.lineTo(x,h-6+k*(rand()-.5));for(let y=h-6;y>5;y-=4)g.lineTo(7+k*(rand()-.5),y);g.closePath();g.fillStyle=color;g.fill()
}
function txt(n,t,size=120,font=0,bg=null,fg=black,pad=26){
 types.push([n,t,font,bg,fg])
}
async function main(){
 let svg=fs.readFileSync(__dirname+'/../assets/rpp.svg','utf8').replace('width="40" height="40"','width="640" height="640"')
 let logo=await loadImage(Buffer.from(svg));art('logo',640,640,g=>g.drawImage(logo,0,0))
 art('paper',2400,3000,(g,w,h)=>{g.fillStyle='#eee4ce';g.fillRect(0,0,w,h)
 for(let i=0;i<6400;i++){let x=rand()*w,y=rand()*h,r=rand()*30+4;el(g,x,y,r,r,rand()<.5?'#fffbeb0b':'#96774606')}
 for(let i=0;i<11000;i++){let x=rand()*w,y=rand()*h,r=rand()**4*23+1,a=rand()*7;g.strokeStyle=['#7e46192e','#65462428','#fffcf3ad','#988d6d55'][i%4];g.lineWidth=rand()*2.3+.26;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+r*Math.cos(a-.22),y+r*Math.sin(a-.22),x+r*1.65*Math.cos(a),y+r*1.65*Math.sin(a));g.stroke()}
 },20)
 for(let [n,c] of [['silver','#c8c9cb'],['graphite','#36373b'],['sun',yellow],['base','#d5c4a3'],['disc',teal],['wh',white],['dot',black],['water','#9ea6b0']])art(n,1200,1200,(g)=>{el(g,600,600,596,595,c)},22)
 art('tape',440,140,(g,w,h)=>{strip(g,w,h,'#d1b883bc',8);for(let i=0;i<600;i++){g.fillStyle='#fffdce35';g.fillRect(rand()*410+7,rand()*122+6,rand()*18,.8)}},23)
 art('dots',1000,1000,g=>{for(let j=0;j<65;j++)for(let i=0;i<65;i++){let x=i*16+(j%2)*8,y=j*16;el(g,x,y,6*(1-j/67),6*(1-j/67),dark)}})
 art('floor',1850,360,(g,w,h)=>{strip(g,w,h,white,8);g.fillStyle=black;g.fillRect(7,17,w-14,9);g.fillRect(7,35,w-14,3)},18)
 art('line',1200,64,g=>{path(g,'M7 38 Q 450 0 1187 29 Q1200 36 1170 43 Q490 34 22 56 Z',teal)},20)
 art('arrow',440,330,g=>{path(g,'M15 27 Q 298 -13 398 290 M 283 246 L400 298 L421 174',null,teal,19)},21)
 art('ring',1000,800,g=>{path(g,'M718 60 C370 -61 -67 191 44 529 C154 875 832 833 952 473 C1032 178 697 -66 245 117',null,teal,19)},15)
 art('rays',260,224,g=>{path(g,'M23 187 L39 32 M86 192 L175 60 M146 211 L242 155',null,black,18)},12)
 art('saucer',1000,275,g=>{path(g,'M16 88 L91 206 Q122 262 492 263 Q903 260 920 205 L984 87 Z',teal,white,17);el(g,500,98,480,87,white,white,13);el(g,500,98,449,70,'#b3a488',black,5);path(g,'M82 178 Q410 263 898 184',null,dark,7)},21)
 art('lid',940,340,g=>{path(g,'M18 147 L24 214 C68 372 866 367 919 216 L922 148',dark,white,16);el(g,470,147,452,131,teal,white,15);el(g,470,144,395,102,null,dark,10);el(g,470,142,380,94,null,'#cbcbca',4);path(g,'M375 155 L383 98 Q475 68 547 99 L564 151 L521 157 L507 126 L417 124 L417 158 Z',dark,white,5)},21)
 art('drop',100,172,g=>path(g,'M50 5 Q42 40 17 88 C-26 190 126 191 86 91 Z','#68717e',white,6),15)
 art('brush',600,288,g=>{for(let i=0;i<39;i++){let x=i*13+47;path(g,'M'+x+' 143 l-12 '+(116+rand()*20),null,white,19);path(g,'M'+x+' 143 l-12 '+(116+rand()*17),null,i%3?dark:teal,9)}
 path(g,'M22 157 L24 109 L140 99 Q159 22 266 22 L346 22 Q452 26 466 98 L573 102 L577 161 Z',yellow,white,18);path(g,'M26 150 L574 151 M211 92 Q247 50 383 85',null,black,12)},27)
 art('tube',395,752,g=>{path(g,'M18 20 L375 20 L319 626 L279 640 L274 731 L109 731 L106 642 L73 625 Z',white,white,19);path(g,'M22 25 L369 25 L314 616 L76 616 Z','#e4dcca',black,7);path(g,'M35 69 L353 69 M95 535 L300 535 M100 560 L292 560',null,black,7);path(g,'M98 629 L294 629 L283 724 L104 724 Z',dark);el(g,196,298,76,76,yellow,black,7);for(let i=0;i<12;i++){let x=Math.cos(i*pi/6),y=Math.sin(i*pi/6);path(g,'M'+(196+x*94)+' '+(298+y*94)+' l'+(x*27)+' '+(y*27),null,black,10)}},23)
 art('clock',800,800,g=>{el(g,400,400,386,386,white,white,18);el(g,400,400,365,365,null,black,16);for(let i=0;i<60;i++){g.save();g.translate(400,400);g.rotate(i*pi/30);g.fillStyle=black;g.fillRect(i%5?-2:-5,-343,i%5?4:10,i%5?17:40);g.restore()}g.fillStyle=yellow;g.beginPath();g.moveTo(400,400);g.arc(400,400,292,-pi/2,-pi/6);g.closePath();g.fill();el(g,400,400,19,19,black)},17)
 art('hand',32,640,g=>path(g,'M16 320 L16 35',null,black,14))
 txt('a','DENGUE',176,0,yellow);txt('b','¿PICADURAS?',142,0,yellow);txt('c','BRAZOS Y PIERNAS',110,0,white);txt('d','REPELENTE',125,0,yellow);txt('e','¿LOS DOS?',129,0,white);txt('f','BLOQUEADOR',94,0,white);txt('g','REPELENTE',94,0,yellow);txt('h','10 MINUTOS',165,0,yellow);txt('i','CADA SEMANA',110,0,white)
 txt('j','Aedes aegypti',58,1,white,black,23);txt('k','AGUA ACUMULADA',85,0,yellow);txt('l','VACÍA',148,0,yellow);txt('m','LAVA Y ESCOBILLA',103,0,yellow);txt('n','TAPA BIEN',129,0,yellow)
 txt('num1','1',124,0,null,white);txt('num2','2',124,0,null,white)
 txt('fuente','Fuentes  /  Minsa y CDC',49,1,null,black,10)
 txt('port1','¿Dónde se cría',110,3,black,white,33);txt('port2','el zancudo?',110,3,black,white,33)
 txt('cta','COMPARTE',188,0,yellow,black,39)
 txt('ctb','este video con tu',91,2,null,black,15)
 txt('ctc','familia y amigos',91,2,null,black,15)
 art('soft',720,720,(g,w,h)=>{let grad=g.createRadialGradient(360,360,0,360,360,360);grad.addColorStop(0,'#20130ccf');grad.addColorStop(.45,'#2e1b0f73');grad.addColorStop(1,'#31180900');g.fillStyle=grad;g.fillRect(0,0,720,720)})
 art('shade',900,1400,(g,w,h)=>{let grad=g.createLinearGradient(0,0,0,h);for(let [k,v] of [[0,.36],[.1,.14],[.26,0],[.58,0],[1,.24]])grad.addColorStop(k,'rgba(64,35,16,'+v+')');g.fillStyle=grad;g.fillRect(0,0,w,h)})
 art('light',1280,1800,(g,w,h)=>{let grad=g.createLinearGradient(0,0,1290,570);for(let [k,v] of [[0,.22],[.16,.18],[.22,.01],[.41,0],[.47,.12],[.51,.12],[.56,0],[.82,0],[.88,.16],[1,.21]])grad.addColorStop(k,'rgba(72,40,18,'+v+')');g.fillStyle=grad;g.fillRect(0,0,w,h)})
 art('ink',970,970,g=>el(g,485,485,482,482,dark),14)
 art('swirl',800,800,g=>{el(g,400,400,375,375,null,white,11)})
 art('crest',920,470,g=>{path(g,'M16 397 Q178 438 429 329 C637 236 512 21 406 110 C296 198 593 372 883 52 M782 50 L888 44 L876 145',null,teal,15)},15)
 art('grid',1450,1400,(g,w,h)=>{strip(g,w,h,white,7);g.strokeStyle='#47484a39';g.lineWidth=2;for(let i=20;i<1440;i+=43){g.beginPath();g.moveTo(16,i);g.lineTo(w-16,i);g.stroke();g.beginPath();g.moveTo(i,16);g.lineTo(i,h-16);g.stroke()}},19)
 art('cord',1800,170,g=>path(g,'M1 10 Q900 180 1798 4',null,black,7))
 require('./detalles.cjs')({txt,art,path,el,black,dark,teal,white,yellow,pi})
 const plan=JSON.parse(fs.readFileSync('plan.json'))
 const checks=[],{measure,choose}=require('./contraste.cjs')
 for (let [i,row] of plan.escenas.entries()){
 txt('tit'+i,row.titulo.toUpperCase(),120,0,yellow)
 const layers=[]
 if(row.arte){
  let im=await loadImage(row.arte),aspect=plan.formato==='horizontal'?16/9:9/16
  if(Math.abs(im.width/im.height/aspect-1)>.025)throw Error('Reencuadra '+row.arte)
  art('foto'+i,im.width,im.height,g=>g.drawImage(im,0,0))
 }
 for(let l of row.capas||[]){
  let img=await loadImage(l[0]),probe=createCanvas(180,180).getContext('2d')
  probe.drawImage(img,0,0,180,180)
  layers.push({img,...measure(probe,180,180)})
 }
 if(!layers.length&&(!row.arte||plan.espacial))throw Error('Faltan capas en '+row.titulo)
 const report=(row.arte||plan.espacial)?{name:"foto"+i,score:null,fractions:[],revision:"Inspeccionar contraste local en movimiento"}:choose(layers,row.fondo||(i%2?'silver':'sun'))
 checks.push({...report,escena:i+1,revisar:!!row.arte||report.score<.8})
 for(let [j,{img}] of layers.entries()){
  let w=img.width,h=img.height,pad=report.fractions[j]<.8?Math.ceil(Math.min(w,h)*.016):0
  art('c'+i+'_'+j,w+2*pad,h+2*pad,(g,W,H)=>{
   if(pad){
    for(let k=0;k<16;k++)g.drawImage(img,pad+pad*Math.cos(k*pi/8),pad+pad*Math.sin(k*pi/8))
    g.globalCompositeOperation='source-in'
    g.fillStyle=report.name==='graphite'?'#fffcf3':'#191919'
    g.fillRect(0,0,W,H)
    g.globalCompositeOperation='source-over'
   }
   g.drawImage(img,pad,pad)
  })
 }
 }
 fs.writeFileSync('contraste.json',JSON.stringify(checks,null,2))
 let subs=JSON.parse(fs.readFileSync('sub.json'))
 subs.forEach(([start,...lines],i)=>lines.forEach((t,k)=>{
 types.push(['s'+i+'_'+k,t,4,null,white])}))
 const raw=require('child_process').execFileSync(process.env.PYTHON||'python3',[__dirname+'/tipografia.py'],{input:JSON.stringify(types),encoding:'utf8'})
 Object.assign(sizes,JSON.parse(raw))
 fs.writeFileSync(dir+'/datos.json',JSON.stringify(sizes))
}
main().catch(e=>{console.error(e);process.exit(1)})

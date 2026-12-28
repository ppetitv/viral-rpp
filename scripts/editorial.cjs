const fs=require('fs'),dir=process.env.TEMP_RPP||'/tmp/rppdengue'
const clamp=x=>Math.min(Math.max(x,0),1),smooth=x=>clamp(x)**2*(3-2*clamp(x)),{sin,cos,PI}=Math
let seq=[],out=[],t,qt,cam
function piece(n,x,y,z,w,r=0,sh=0,opts={}){
 if(['a','c','active','h','i'].includes(n))w=Math.min(w,({a:193,c:101,active:112,h:155,i:110})[n]/ratio[n])
 if(n==='logo')sh=0
 let {h=w*ratio[n],ax=0,ay=0,o=1,cut=1,flat=0,blur=0}=opts
 if(!ratio[n]||!Number.isFinite(w+x+y+z+h+r+ax+ay+sh+o+cut))throw Error(n)
 if(w>0&&o>0&&cut>0)seq.push([n,x,y,z,w,h,ax,ay,r,o,sh,Math.min(cut,1),blur,flat].join(' '))
}
function curve(table,t){
 if(t<=table[0][0])return table[0].slice(1)
 if(t>=table.at(-1)[0])return table.at(-1).slice(1)
 let k=table.findIndex(x=>x[0]>t)-1,a=table[k],b=table[k+1],d=b[0]-a[0],p=(t-a[0])/d
 function vel(i,j){if(i<=0||i>=table.length-1)return 0
 let l=table[i-1],c=table[i],r=table[i+1],u=(c[j]-l[j])/(c[0]-l[0]),v=(r[j]-c[j])/(r[0]-c[0]);return u*v>0?2*u*v/(u+v):0}
 return a.map((v,j)=>v+(b[j]-v)*smooth(p)+d*p*(1-p)*((1-p)*vel(k,j)-p*vel(k+1,j))).slice(1)
}
function floor(n,x,z,w,h,Y=284,o=1,r=0){piece(n,x,Y,z,w,0,0,{h,ax:90,ay:r,o})}
function shadow(x,z,w,h,o=1){floor('soft',x+31,z-20,w,h,282,o)}
let s
function camFrom(k){let [x,y,z,zoom,ax,ay,r]=curve(k,s);cam=[x,y,z,ax,ay,r,zoom]}
function gate(a,b){return smooth((s-a)/(b-a))}
function share(){
 if(s<45.95)piece('logo',wide?-806:-410,wide?-403:-753,0,wide?100:113,0,0,{flat:1,o:1-gate(45.54,45.93)})
 if(s<45.53)return
 if(wide){
 piece('logo',9800,-1922,-580,173)
 piece('cta',9800,-1700,-581,644,-4,16)
 piece('video',9800,-1555,-580,340,-1,0,{o:gate(46.15,46.54)})
 piece('line',9800,-1500,-586,369,0,0,{cut:gate(46.51,46.99)})
 piece('follow',9500,-1398,-586,254,0,0,{o:gate(46.92,47.26)})
 piece('net',9960,-1398,-586,507,0,0,{o:gate(47.09,47.43)})
 piece('social',9800,-1262,-586,765,0,0,{o:gate(47.42,47.84)})
 return
 }
 piece('logo',9800,-2104,-580,252)
 piece('cta',9800,-1785,-581,780,-4,16)
 piece('video',9800,-1593,-580,429,-1,0,{o:gate(46.15,46.54)})
 piece('line',9800,-1510,-586,438,0,0,{cut:gate(46.51,46.99)})
 piece('follow',9800,-1389,-586,332,0,0,{o:gate(46.92,47.26)})
 piece('net',9800,-1283,-586,594,0,0,{o:gate(47.09,47.43)})
 piece('social',9800,-1109,-586,783,0,0,{o:gate(47.42,47.84)})
}

const plan=JSON.parse(fs.readFileSync('plan.json')),rows=plan.escenas,D=+process.argv[2],end=D-4.913
const spatial=plan.espacial===true,photo=spatial||rows.every(q=>q.arte)
if(!photo&&rows.some(q=>q.arte))throw Error('Completa el arte V7 de todas las escenas')
const wide=plan.formato==="horizontal"
const X=i=>9800+(spatial?(wide?2360:1500):(wide?2650:1330))*(i+1-rows.length)
if(!(Number.isFinite(D)&&end>0&&rows.length&&rows[0].inicio===0&&rows.at(-1).inicio<end))throw Error('Reservar 4,913 s para cierre')
const keys=[],keyLabels=[]
// El primer punto de la transición es inamovible: la placa conserva 4,913 s.
const transitionStart=end-.38
const seconds=t=>`${t.toFixed(6).replace(/\.?0+$/,'')} s`
for(let [i,q] of rows.entries()){
 let a=q.inicio,b=rows[i+1]?.inicio??end,d=b-a,x=X(i),sign=i%2?1:-1
 if(d<.8)throw Error('Plano demasiado corto')
 const first=keys.length
 if(spatial&&q.camara!=null){
  if(!Array.isArray(q.camara)||!q.camara.length)throw Error(`Plano ${i+1}: camara debe contener al menos una clave`)
  for(const [j,k] of q.camara.entries()){
   const label=`Plano ${i+1}, clave de cámara ${j+1}`
   if(!Array.isArray(k)||k.length!==8||!k.every(Number.isFinite)||k[0]<0||k[0]>1||k[4]<=0)
    throw Error(`${label}: usa 8 números finitos, fracción entre 0 y 1 y zoom positivo`)
   if(j>0&&k[0]<=q.camara[j-1][0])throw Error(`${label}: las fracciones deben ser estrictamente crecientes`)
   const at=a+d*k[0]
   if(at>=transitionStart)throw Error(`${label}: ${seconds(at)} invade la transición al cierre. Adelanta la clave a antes de ${seconds(transitionStart)} (el plano inicia en ${seconds(a)}). Se conserva la placa de 4,913 s.`)
  }
 }
 if(q.camara)for(let [u,dx,...rest] of q.camara)keys.push([a+d*u,x+dx,...rest])
 else if(spatial)keys.push([a+(i?Math.min(.38,d*.27):0),x-48,-38,140,1,0,0,0],
 [b-Math.min(.56,d*.33),x+58,45,-165,1,0,0,0])
 else keys.push([a+(i?Math.min(.46,d*.25):0),x-35,-32,36,.91,-12,sign*9,sign*3],
 [b-Math.min(.51,d*.31),x+35,12,84,1.13,-7,-sign*7,-sign*3])
 for(let j=first;j<keys.length;j++)keyLabels.push(`Plano ${i+1}, clave ${q.camara?'explícita':'automática'} ${j-first+1}`)
}
// Conservar el recorte histórico de claves automáticas en planos breves, nunca el de una instrucción explícita.
if(spatial&&keys.at(-1)[0]>=transitionStart){keys.pop();keyLabels.pop()}
keys.push([transitionStart,9800,-131,27,.95,-4,4,1],[end+.36,9800,-1510,-551,.94,-1,-2,2],[end+.96,9800,-1602,-592,1,0,0,0],[D,9800,-1602,-592,1.037,0,0,0])
keyLabels.push('Inicio de transición al cierre','Transición al cierre','Placa de cierre','Fin del video')
for(let i=1;i<keys.length;i++)if(keys[i][0]<=keys[i-1][0])throw Error(`Revisar tiempos de cámara: ${keyLabels[i]} (${seconds(keys[i][0])}) debe ir después de ${keyLabels[i-1]} (${seconds(keys[i-1][0])})`)
if(process.argv.includes('--validar-camara')){
 console.log(`Cámara validada. Transición al cierre: ${seconds(transitionStart)}; placa: 4,913 s.`)
 process.exit(0)
}
const ratio=require(dir+'/datos.json'),subs=JSON.parse(fs.readFileSync('sub.json'))
const checks=JSON.parse(fs.readFileSync('contraste.json'))
if(photo)for(const q of rows)for(const layer of q.capas||[]){
 const {claves,sombra=15}=layer[9]??{}
 if(!Number.isFinite(sombra)||sombra<0)throw Error('Sombra inválida en '+layer[0])
 if(claves!==undefined&&(!Array.isArray(claves)||claves.length<2||claves.some((k,j)=>
 !Array.isArray(k)||k.length!==6||!k.every(Number.isFinite)||k[0]<0||k[0]>1||
 (j>0&&k[0]<=claves[j-1][0])||k[4]<=0||k[5]<0||k[5]>1)))
 throw Error('Claves inválidas en '+layer[0])
}
function stageAt(time){
 seq=[];s=time;camFrom(keys)
 if(spatial&&time<end-.43){
 const active=Math.max(0,rows.findLastIndex(q=>q.inicio<=time))
 const [cx,cy,cz,ax,ay,roll,zoom]=cam
 if(!(zoom>0))throw Error('Zoom inválido')
 piece('paper',cx,cy,-1950,11500,0,0,{h:10500})
 piece('paper',cx,2600,-530,10800,0,0,{h:4500})
 const layers=[]
 for(const [i,q] of rows.entries()){
  const origin=X(i),u=clamp((time-q.inicio)/((rows[i+1]?.inicio??end)-q.inicio)),p=smooth(u)
  if(q.arte)layers.push({id:'foto'+i,x:origin,y:0,z:-1150,w:wide?2364:1504,r:0,shadow:0,opts:{blur:1}})
  for(const [j,[file,x,y,z,w,r=0,dx=0,dy=0,spin=0,m={}]] of (q.capas||[]).entries()){
   const [mx,my,turn,size,o]=m.claves?curve(m.claves,u):[0,0,0,1,1]
   const local=m.pantalla===true
   if(local&&i!==active)continue
   const px=(local?0:origin)+(wide&&!local&&!q.rotulo&&z>=-200&&z<450?275:0)+x+dx*p+mx,py=y+dy*p+my
   const depth=1510/zoom+cz-z
   if(!local&&Math.abs(px-cx)>w*size*2+Math.max(1,depth)*2.5)continue
   if(!local&&depth<150&&o>0)throw Error('La cámara atraviesa '+file+' en '+time)
   layers.push({id:'c'+i+'_'+j,x:px,y:py,z:local?0:z,w:w*size,r:r+spin*p,shadow:m.sombra??0,
    opts:{flat:local?1:0,o,blur:m.desenfoque??(z>500?10:0)}})
  }
 }
 layers.sort((a,b)=>(a.opts.flat||0)-(b.opts.flat||0)||a.z-b.z)
 for(const l of layers)piece(l.id,l.x,l.y,l.z,l.w,l.r,l.shadow,l.opts)
 const q=rows[active],id='tit'+active,stop=rows[active+1]?.inicio??end-.43
 const [tx,ty,tw,angle]=q.rotulo||(wide?[-510,-215,586,-4]:[-48,-566,710,-5])
 const o=gate(q.inicio,q.inicio+.16)*(1-gate(stop-.16,stop))
 piece(id,tx,ty+26*(1-o),0,Math.min(tw,180/ratio[id]),angle,12,{flat:1,o})
 }else if(photo&&time<end-.43){
 let i=Math.max(0,rows.findLastIndex(q=>q.inicio<=time)),q=rows[i]
 let u=clamp((time-q.inicio)/((rows[i+1]?.inicio??end)-q.inicio)),p=smooth(u)
 let [from,to,fx,fy]=q.foco||[1.02,1.2,.5,.5],zoom=from+(to-from)*p
 if(Math.min(from,to)<1||fx<0||fx>1||fy<0||fy>1)throw Error('Revisa foco')
 let W=wide?1920:1080,H=wide?1080:1920,w=Math.max(W,H/ratio['foto'+i])+4
 piece('foto'+i,(.5-fx)*W*(zoom-1),(.5-fy)*H*(zoom-1),0,w*zoom,0,0,{flat:1})
 for(let [j,[file,x,y,z,width,r=0,dx=0,dy=0,spin=0,motion={}]] of (q.capas||[]).entries()){
 let scale=zoom+(zoom-1)*z/1600
 const [mx,my,turn,size,alpha]=motion.claves?curve(motion.claves,u):[0,0,0,1,1]
 piece('c'+i+'_'+j,(x+dx*p+mx)*scale+(.5-fx)*W*(scale-1),(y+dy*p+my)*scale+(.5-fy)*H*(scale-1),0,width*scale*size,r+spin*p+turn,motion.sombra??15,{flat:1,o:alpha,blur:z>500?8:0})}
 let [tx,ty,tw,angle]=q.rotulo||(wide?[-340,-210,745,-4]:[-50,-562,737,-4])
 piece('tit'+i,tx+40*(1-gate(q.inicio,q.inicio+.28)),ty,0,Math.min(tw,180/ratio['tit'+i]),angle,12,{flat:1})
 }else{
 let [x,y,z,ax,ay]=cam
 piece('paper',x,y,-1480,6500,0,0,{h:7300,ax:-ax,ay:-ay})
 piece('paper',x,-1540,-780,10300,0,0,{h:5000,blur:2})
 piece('light',x,-1390,-777,3840,0,0,{h:4850,o:.78})
 for(let [i,q] of rows.entries()){
 if(photo)continue
 let cx=X(i)
 if(Math.abs(cx-x)>2050)continue
 piece(checks[i].name,cx,-125,-628,1080,0,56,{blur:3})
 piece('tape',cx-399,-492,-619,238,-41,1)
 }
 floor('paper',x,1360,11500,4300,291)
 floor('shade',x,1360,11500,4290,289,.88)
 for(let [i,q] of rows.entries()){
 if(photo)continue
 let cx=X(i)
 if(Math.abs(cx-x)>1810)continue
 floor('grid',cx,140,1120,1070,285,.66,i%2?6:-6)
 shadow(cx,0,822,350)
 let u=clamp((time-q.inicio)/((rows[i+1]?.inicio??end)-q.inicio))
 for(let [j,[file,dx,dy,depth,w,r=0,move=0,rise=0,spin=0]] of q.capas.entries()){
 piece('c'+i+'_'+j,cx+(wide?340:0)+dx+move*u,dy+rise*u-(wide?65:0),depth,wide?w*.83:w,r+spin*u,18,{blur:depth>500?10:0})}
 let id='tit'+i
 piece(id,cx-(wide?402:0),wide?-65:-450,16,Math.min(686,175/ratio[id]),-4,12)
 }
 }
 if(photo)for(let cut of (spatial?[end-.43]:[...rows.slice(1).map(q=>q.inicio),end-.43])){
 if(Math.abs(time-cut)<.18)piece('paper',0,(gate(cut-.18,cut+.18)-.5)*5100,0,2500,-6,20,{flat:1,h:2300})}
 s=time-end+46;share()
 let i=subs.findLastIndex(a=>a[0]<=time)
 if(i>=0&&time<end){
 let lines=subs[i].slice(1)
 lines.forEach((_,k)=>{let n='s'+i+'_'+k
 piece(n,wide?0:-19,(wide?386:549)+((1-lines.length)/2+k)*72,0,Math.min(wide?1450:865,(wide?86:93)/ratio[n]),0,0,{flat:1})})}
}
let cover=process.env.PORTADA
for(let frame=0;frame<(cover?1:Math.ceil(D*30));frame++){
 let at=cover?(plan.portada??.35):frame/30
 let samples=!cover&&[...rows.slice(1).map(q=>q.inicio),end].some(x=>Math.abs(x-at)<.54)?4:1
 for(let k=0;k<samples;k++){
 stageAt(at+((k+.5)/samples-.5)*.48/30)
 out.push([k===samples-1?frame:-1,...cam,seq.length].join(' '),...seq)}
}
fs.writeFileSync(dir+'/plan',out.join('\n')+'\n')

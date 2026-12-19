const fs=require('fs'),dir=process.env.TEMP_RPP||'/tmp/rppdengue',ratio=require(dir+'/datos.json'),subs=require('./sub.json')
const clamp=x=>Math.min(Math.max(x,0),1),smooth=x=>clamp(x)**2*(3-2*clamp(x)),{sin,cos,PI}=Math
let seq=[],out=[],t,qt,cam
function piece(n,x,y,z,w,r=0,sh=0,opts={}){
 let {h=w*ratio[n],ax=0,ay=0,o=1,cut=1,flat=0,blur=0}=opts
 if(!ratio[n]||!Number.isFinite(w+x+y+z+h+r+ax+ay+sh+o+cut))throw Error(n)
 if(w>0&&o>0&&cut>0)seq.push([n,x,y,z,w,h,ax,ay,r,o,sh,Math.min(cut,1),blur,flat].join(' '))
}
function e(a,b){return smooth((t-a)/(b-a))}
function pop(a,d=.28){let p=clamp((qt-a)/d);return 1+2.39*(p-1)**3+1.39*(p-1)**2}
function label(n,x,y,w,start,r=-3,z=86){let p=pop(start);piece(n,x,y+(1-p)*62,z,w*p,r+10*(1-p),10)}
function scrub(x,y,w,start,end){
 let v=pop(start,.22)*(1-e(end-.2,end)),p=qt-start,ox=sin(p*21)*.23*w
 piece('brush',x+ox,y,104,w*v,11*cos(p*21)-5,15)
 for(let i=0;i<19;i++){let a=(p*1.86+i*.231)%1;if(a<0)continue
 let X=x+sin(i*6.68)*w*.57,Y=y+w*.23-a*a*w*.55,W=w*.12*(.6+.4*cos(i*32))*v*sin(a*PI)
 piece('wh',X,Y,109,W,0,3);piece('water',X,Y,110,W*.76);piece('wh',X-W*.13,Y-W*.13,111,W*.24)}
}
// tiempo, punto de mira (x,y,z), distancia relativa, inclinación, giro horizontal, alabeo
const keys=[
 [0,-73,-35,0,.79,-9,-13,1.4],[1,3,-18,40,1,-13,-4,0],
 [1.94,38,121,93,1.55,-23,9,-3],[2.41,-14,130,119,1.72,-19,11,-4],
 [3.27,-109,-7,248,2.11,-4,4,2],[4.44,-39,8,208,1.25,-9,-9,3],
 [5.12,5,35,168,1.12,-14,-11,1.2],[5.96,12,127,88,1.03,-24,-4,-2],
 [6.52,-18,159,61,1.09,-38,2,-5],[7.28,-34,215,33,1.16,-68,3,-8],
 [7.99,42,221,12,1.28,-79,-2,-6],[8.57,726,141,20,.83,-47,-4,3],
 [9.22,1384,-14,30,1,-19,7,3],[9.83,1430,-27,32,1.1,-16,10,0],
 [10.92,1453,-174,54,1.52,-8,1,-4],[11.5,1439,-142,45,1.37,-6,-6,-4],
 [12.35,1400,-43,15,.95,-7,-9,0],[13.04,1393,-14,15,.99,-9,-6,2],
 [13.51,1541,-77,89,1.1,-12,2,1.5],[14.26,2111,-95,273,1.42,-7,7,-4],
 [14.83,2284,-65,224,1.22,-6,3,-2],[15.66,2788,-29,41,.96,-5,-4,2],
 [16.28,2870,-38,31,1.02,-7,-6,1],[17.13,3878,-69,20,1.05,-13,4,-2],
 [17.73,3968,-40,17,1.18,-12,10,-5],[18.47,3950,51,15,1.79,-6,9,-6],
 [19.06,3872,31,29,1.24,-15,3,-2],[20.01,3765,95,119,.96,-46,-4,4],
 [20.7,3655,227,174,1.15,-69,-3,6],[21.43,3610,223,197,1.42,-79,-1,3],
 [22.4,3973,235,195,1.38,-82,1,-4],[22.96,3996,246,172,1.22,-77,2,-5],
 [23.57,4550,210,82,.81,-55,2,-3],[24.28,5201,120,69,1.03,-31,-6,2],
 [25.16,5242,21,58,1.14,-12,-9,3],[26.28,5198,5,20,.95,-6,4,-2],
 [26.93,5200,-346,-80,.94,-3,2,-1],[27.6,5200,-1539,-580,1.01,-1,-3,1],
 [28.51,5200,-1602,-592,1.02,0,0,0],[30,5200,-1602,-592,1.045,0,0,0]]
function curve(table,t){
 if(t<=table[0][0])return table[0].slice(1)
 if(t>=table.at(-1)[0])return table.at(-1).slice(1)
 let k=table.findIndex(x=>x[0]>t)-1,a=table[k],b=table[k+1],d=b[0]-a[0],p=(t-a[0])/d
 function vel(i,j){if(i<=0||i>=table.length-1)return 0
 let l=table[i-1],c=table[i],r=table[i+1],u=(c[j]-l[j])/(c[0]-l[0]),v=(r[j]-c[j])/(r[0]-c[0]);return u*v>0?2*u*v/(u+v):0}
 return a.map((v,j)=>v+(b[j]-v)*smooth(p)+d*p*(1-p)*((1-p)*vel(k,j)-p*vel(k+1,j))).slice(1)
}
function view(){
 let [x,y,z,zoom,ax,ay,r]=curve(keys,t)
 cam=[x,y,z,ax,ay,r,zoom]
}
function floor(n,x,z,w,h,Y=284,o=1,r=0){piece(n,x,Y,z,w,0,0,{h,ax:90,ay:r,o})}
function shadow(x,z,w,h,o=1){floor('soft',x+31,z-20,w,h,282,o)}
function scene(){
 let [x,y,z,ax,ay,r,zoom]=cam,focus=clamp((zoom-1)*1.4)
 piece('paper',x,y,-1480,6500,0,0,{h:7300,ax:-ax,ay:-ay})
 piece('paper',4600,-1540,-780,15900,0,0,{h:5000,blur:2+focus*5})
 piece('light',x,-1390,-777,3840,0,0,{h:4850,o:.78})
 for(let [cx,cy,d,n] of [[0,-125,1080,'sun'],[1416,-161,995,'disc'],[2180,-116,505,'sun'],[2840,-133,1024,'disc'],[3890,-166,1124,'sun'],[5200,-125,1115,'disc'],[6420,-112,1066,'sun'],[7520,-100,999,'disc'],[8700,-142,1110,'sun'],[9800,-175,1010,'disc']]){
 if(Math.abs(cx-x)>2150)continue
 let b={blur:1.4+6*focus}
 piece(n,cx,cy,-628,d,0,56,b)
 piece('tape',cx-d*.37,cy-d*.34,-619,d*.22,-41,1,{...b,o:.87})
 piece('tape',cx+d*.39,cy+d*.32,-619,d*.23,-52,1,{...b,o:.82})
 }
 for(let i=-1;i<7;i++){
 let cx=1900*i
 if(Math.abs(cx-x)<2350)piece('city',cx,92,-397,1930,0,18,{blur:2+8*focus,o:.97})}
 floor('paper',4600,1360,15900,4300,291)
 floor('shade',4600,1360,15900,4290,289,.88)
 floor('soft',x,-385,5700,371,287,.35)
 for(let X of [0,1420,3860,5200,6420,7520,8700,9800]){
 if(Math.abs(X-x)>1650)continue
 floor('soft',X,200,1890,1850,286,.44)
 floor('grid',X,140,1120,1070,285,.66,X===0?-6:6)
 }
}
function sprout(x,z,w,turn,blur){
 piece('plant',x,329-w*.48,z,w,turn,17,{blur,ay:turn,o:smooth((cam[3]+58)/27)*(1-e(26.4,26.84))})
}
function plate(){
 let lift=e(5.48,6.06)-e(6.54,7.1),tilt=lift*42,dy=204-175*lift,dx=-58*lift
 shadow(dx,0,955,620,1-lift*.59)
 // El borde y la base se levantan con el disco, en el mismo eje de giro.
 function layer(n,off,w,opacity=1){piece(n,dx-off*sin(tilt*PI/180),dy+off*cos(tilt*PI/180),0,w,tilt,0,{ax:90,o:opacity})}
 layer('wh',68,635);for(let i=62;i>=0;i-=5)layer(i>42?'ink':'disc',i,644-i*.42)
 layer('wh',0,654);layer('disc',-3,628);layer('wh',-6,580);layer('base',-8,567)
 let q=1-e(5.86,6.39)
 if(q>0){
 let a=tilt*PI/180
 piece('water',dx+cos(a)*(1-q)*265,dy-11+sin(a)*(1-q)*265,0,563*q,tilt,0,{ax:90,h:561*Math.sqrt(q)})
 if(t<5.65)for(let i=0;i<3;i++){let k=(t*.84+i/3)%1;piece('swirl',-82,dy-13,40,335*k,0,0,{ax:90,o:1-k})}
 }
 let liftpot=e(1,2.18)
 if(t<2.18){
 piece('plant',18+222*liftpot,-85-976*liftpot,0,575,3-18*liftpot,22,{ay:9-17*liftpot,o:1-e(1.8,2.18)})
 piece('a',-8,-535-435*liftpot,0,650,-4,12,{o:1-e(.95,1.19)})
 }
 let flight=curve([[0,400,-282,312,202],[.8,265,-162,138,194],[1.43,-89,41,95,180],[2.2,-132,68,172,259],[3.23,-6,-24,299,501],[4.46,-17,21,247,617],[5.08,2,39,216,632],[5.61,-913,-485,590,811]],t)
 if(s<2.95){let [x,y,z,w]=flight;let v=gate(2.28,2.95);fly(x+915*v,y-693*v,z,w,-9,1.4)}
 if(t>1.31&&t<2.75)piece('arrow',112,86,82,145,29,0,{o:1-e(2.31,2.7),cut:e(1.42,1.85)})

 if(t>5.47&&t<7.08)piece('l',-115,-321,44,334*pop(5.47),-6,11,{o:1-e(6.32,6.64)})
 for(let i=0;i<16;i++){let u=(t-5.8-.025*i)/.65;if(u>0&&u<1)piece('drop',164+213*u+34*cos(i*13),181+562*u*u,60+i*3,50*sin(PI*u),-29+22*u,6)}
 if(t>6.55&&s<6.05){
 let p=pop(6.64,.32)*(1-gate(5.56,6.05)),a=t-6.62,xx=sin(15*a)*119
 piece('brush',xx,130,4,329*p,8*sin(16*a),15,{ax:52,ay:9})
 for(let i=0;i<24;i++){let u=(a*1.63+i*.163)%1,h=(42+14*cos(i))*sin(u*PI)*p
 let x=172*sin(i*22.32),z=131*cos(i*8.5),y=175-69*u*u
 piece('wh',x,y,z,h,0,2,{ax:63});piece('water',x,y-1,z,h*.76,0,0,{ax:63});piece('wh',x-h*.12,y-2,z-5,h*.23,0,0,{ax:63})}
 floor('m',0,-354,560*p,84*p,257,1,-4)
 }
}
function fly(x,y,z,w,r,f){
 piece('z',x,y+12*sin(13*t*f),z,w,r+4*cos(10*t*f),34,{ax:5*sin(15*t),ay:9*cos(14*t)})
}
function bucket(){
 let fill=e(11.07,12.13),u=e(12.32,12.94),cx=1420
 shadow(cx,0,862,385)
 piece('bucket',cx,-22,0,572,0,26)
 if(t>8.61&&t<11.27){
 piece('m',cx,-443,4,546*pop(9.47),-4,12,{o:1-e(10.31,10.66)})
 scrub(cx,-227,295,9.64,11.23)}
 piece('water',cx,-139-62*fill,18,465*fill,0,0,{h:132*fill})
 for(let i=0;i<26;i++){let a=(t-10.93-i*.032)/.517;if(a>0&&a<1)piece('drop',cx+20*sin(i*2.5),-837+640*a*a,36,49*sin(PI*a),0,3)}
 if(t>12.31)piece('lid',cx+101*(1-u),-1460+1247*u,31,588,21*(1-u),8+29*(1-u))
 if(t>12.87){piece('rays',cx+280,-379,50,94*pop(12.87),11);label('n',cx-24,102,462,12.91,-5)}
}
function wardrobe(){
 if(t>12.86&&t<15.97){
 let [x,y,z,w]=curve([[12.86,536,-470,341,280],[13.33,1258,-201,287,345],[14.13,2070,-88,346,530],[14.68,2233,-69,292,503],[15.22,2487,-114,268,372],[15.75,3655,-411,519,598]],t)
 for(let i=0;i<38;i++){let k=i/38;piece('dot',x-119-844*k,y+57+sin(k*7)*91,152,9,0,0,{o:(1-k)*.78})}
 // El recorte mira en la dirección del vuelo.
 piece('zR',x,y+14*sin(15*t),z,w,9+5*cos(t*12),38,{ax:5*sin(t*18),ay:11*cos(t*12)})
 if(t>13.72)piece('b',2141,-373,211,490*pop(13.75),-5,13,{o:1-e(14.92,15.28)})
 }
 
 piece('pants',2990,-8,9,316,-6+3*sin(t*4),19);piece('shirt',2704,-98,12,427,3*sin(t*4),28,{ay:-7+4*cos(t*4)})
 piece('tape',2700,-358,24,172,-12,5,{o:.88});if(t>15.14)label('c',2816,198,573,15.18,-5,76)
}
function products(){
 let v=e(18.61,20.25),z=195*v,tilt=90*v,baseY=-43+283*v,tx=3583,rx=3986
 shadow(rx,0,406,159,1-v)
 for(let [x,n,w] of [[tx,'tube',296],[rx,'bottle',276]]){
 let Y=282-(n==='tube'?281:323)*cos(tilt*PI/180)-42*v+(n==='tube'?-1287*(1-e(18.65,19.65)):0)
 if(n==='tube'&&t<18.56)continue
 floor('soft',x+39,z+18,w*1.56,w*2.6,275,v*.84)
 piece(n,x,Y,z,w,n==='tube'?-9*(1-v):8*(1-v),23*(1-v)+5,{ax:tilt,ay:(n==='tube'?-8:6)*v})}
 if(t>16.59&&t<19.47){piece('d',3965,-466,26,533*pop(16.6),-5,12,{o:1-e(17.8,18.22)})
 piece('ring',3972,93,63,292,-10,0,{cut:e(17.39,17.91),h:318,o:1-e(18.53,19.12)})}
 if(t>19.95&&s<26.32){
 for(let [x,n,num,start] of [[tx,'f','num1',20.51],[rx,'g','num2',21.87]]){
 let p=pop(start,.23)*(n==='f'?1-e(21.75,22.08):1)*(1-gate(25.97,26.32))
 floor('dot',x, -171,116*p,116*p,211);floor(num,x,-171,77*p,94*p,207)
 floor(n,x,466,(n==='f'?376:342)*p,77*p,202,1,-3)
 }}
}
function watch(){
 let v=e(23.36,25.24),pitch=78*(1-v),y=210-239*v,z=90-40*v
 shadow(5200,65,957,757-527*v)
 piece('clock',5200,y,z,648,0,22,{ax:pitch})
 // Giro del minutero en el plano del reloj.
 let a=60*e(23.78,25.14)*PI/180,b=pitch*PI/180
 let xx=5200+120*sin(a),yy=y-120*cos(a)*cos(b)-4*sin(b),zz=z-120*cos(a)*sin(b)+4*cos(b)
 for(let k=0;k<=34;k++){let h=k/34;piece('dot',5200+2*h*(xx-5200),y+2*h*(yy-y),z+2*h*(zz-z),16,0,0,{ax:pitch})}
 if(t>24.62){label('h',5192,172,642,24.65,-5,125);label('i',5200,-419,542,24.78,-4,91)}
}
// s = reloj de la locución. t = fase de las animaciones de la mesa.
const tiempos=[[0,0],[1.45,1.15],[2.35,2.14],[3.25,2.48],[3.78,5.46],[4.43,6.46],[4.99,7.07],[5.78,7.49],[6.86,7.8],[8.44,8.05],[9.18,8.72],[9.89,9.45],[10.7,9.7],[12.15,11.02],[13.36,12.29],[14.16,12.94],[14.94,13.39],[15.92,14.26],[16.96,15.45],[18.32,16.15],[19.2,17.13],[20.45,17.9],[21.72,18.49],[22.49,19.09],[23.95,20.47],[24.86,21.36],[25.98,22.47],[27.8,22.8],[30.29,22.96],[31.43,24.22],[33.12,25.37],[33.64,26.14],[45.39,26.24],[46.02,27.14],[46.63,27.82],[48.46,28.77],[50.913,30]]
let s
function nuevoPlano(){
 if(s>2.35&&s<4.43)camFrom([[2.35, ...curve(keys,2.14)],[3.01,4,165,68,1.43,-26,5,-2],[3.91,5,116,67,1,-22,-5,-1],[4.43,...curve(keys,6.46)]])
 if(s>5.78&&s<9.18)camFrom([[5.78,...curve(keys,7.49)],[6.66,-55,192,-75,1.84,-70,-5,-11],[7.62,46,197,-145,2.15,-59,4,3],[8.44,53,174,-9,1.19,-58,3,6],[9.18,...curve(keys,8.72)]])
 if(s>25.98&&s<31.43)camFrom([[25.98,...curve(keys,22.47)],[26.85,4010,214,244,1.18,-73,6,-2],[28,4013,210,207,1.24,-81,-2,4],[28.92,3985,217,195,1.32,-77,-4,2],[29.76,3991,218,262,1.69,-70,1,-5],[30.37,4070,207,253,1.31,-64,3,-4],[30.95,4632,178,91,.82,-47,5,3],[31.43,...curve(keys,24.22)]])
 if(s>=33.12)camFrom([[33.12,...curve(keys,25.37)],[33.63,5364,-17,21,.89,-11,1,3],[34.34,6375,21,12,.96,-19,6,-3],[34.91,6474,133,54,1.19,-27,4,-4],[35.55,7495,145,17,1.12,-18,-4,3],[35.88,7587,129,11,1.22,-15,-5,4],[36.74,8640,15,0,.98,-13,6,-2],[37.58,8762,-89,48,1.06,-10,9,-3],[38.46,8683,-39,13,.98,-9,-6,1],[39.15,8655,44,20,.95,-17,-9,6],[39.89,8716,-164,71,1.31,-19,-2,-3],[41.1,8640,-141,128,1.47,-18,6,-5],[42.19,8670,-27,36,.98,-12,-4,1],[43.22,8740,5,34,1,-7,-9,4],[44.17,9697,-90,0,.84,-6,4,-4],[45.23,9810,-24,35,1,-7,6,-2],[45.62,9800,-131,27,.95,-4,4,1],[46.36,9800,-1510,-551,.94,-1,-2,2],[46.96,9800,-1602,-592,1,0,0,0],[50.913,9800,-1602,-592,1.037,0,0,0]])
}
function camFrom(k){let [x,y,z,zoom,ax,ay,r]=curve(k,s);cam=[x,y,z,ax,ay,r,zoom]}
function gate(a,b){return smooth((s-a)/(b-a))}
function tag(n,x,y,z,w,a,b,r=-4){
 let f=gate(a,a+.25)*(1-gate(b-.19,b))
 piece(n,x,y+41*(1-f),z,w*(.83+.17*f),r,10,{o:f})
}
function extra(){
 if(s>5.63&&s<8.59){
 let op=gate(5.63,6.15)*(1-gate(8.12,8.55))
 for(let i=0;i<11;i++){
 let x=(i-5)*31,z=-Math.sqrt(258**2-x*x)+12*(i%3)
 piece('egg',x,183,z,12+3*sin(i*2),i*17,2,{ax:66,o:op})}
 floor('ring',0,-218,398,159,174,op,-1)
 floor('eggTitle',0,-5,275,95,153,op,-4)
 }
 if(s>19.75&&s<22.53)tag('active',3952,-224,115,458,19.75,22.53,-5)
 if(s>26&&s<30.84){
 let o=gate(26,26.45)*(1-gate(28.9,29.23))
 floor('renew',3981,-196,479,85,169,o,-4)
 floor('freq',3980,425,483,155,164,o,-5)
 floor('check',3980,-67,424,86,165,gate(29,29.27)*(1-gate(30.48,30.84)),-4)
 piece('ring',3980,156,264,283,8,0,{h:238,ax:90,cut:gate(29.2,29.78),o:1-gate(30.42,30.75)})
 }
}
function patio(){
 let x=cam[0]
 if(x<7720){
 shadow(6420,22,922,364)
 piece('saucer',6420,201,7,716,-2,12)
 piece('water',6420,173,23,618,-2,0,{h:90})
 let u=gate(34.18,34.99)
 piece('plant',6420+167*u,-108-418*u,63,549,-9*u,23)
 tag('pots',6420,-428-408*u,71,479,33.67,35)
 }
 if(x>6000&&x<8840){
 shadow(7520,14,874,285)
 piece('bowl',7520,112,14,640,0,21)
 tag('pets',7520,-197,22,530,35.04,36.23)
 }
 if(x>7000&&s<46.38){
 let u=gate(38.49,39.08)-gate(39.19,39.78),cx=8700-94*u
 shadow(cx,0,846,344,1-u*.5)
 piece('bucket',cx,-22-157*u,0,561,114*u,25)
 piece('water',8700,-204,20,442,0,0,{h:108,o:1-gate(38.51,38.82)})
 tag('roof',8700,-483,10,610,37,38.48)
 tag('l',8630,119,95,343,38.67,39.72)
 for(let i=0;i<28;i++){let q=(s-38.88-i*.016)/.68
 if(q>0&&q<1)piece('drop',8814+172*q+29*cos(i),-145+641*q*q,62,42*sin(q*PI),-19,3)}
 if(s>39.6&&s<42.16){let t0=t,q0=qt;t=qt=s;scrub(8700,-201,308,39.61,42.12);t=t0;qt=q0}
 tag('m',8700,-476,43,524,39.67,41.94)
 let f=gate(42.24,42.89)
 if(f>0)piece('lid',8700+130*(1-f),-1379+1173*f,38,578,22*(1-f),11)
 tag('n',8700,105,69,462,42.85,44.02)
 }
 if(x>8200&&s<46.48){
 let v=gate(43.84,44.86),j=Math.sin(PI*v)
 shadow(9800,0,827,352,1-j*.6)
 piece('bucket',9800,-21-237*j,0,551,-180*v,25)
 tag('turn',9800,102,88,458,44.81,45.83)
 }
}
function share(){
 if(s<45.95)piece('logo',-410,-753,0,113,0,0,{flat:1,o:1-gate(45.54,45.93)})
 if(s<45.53)return
 piece('logo',9800,-2104,-580,252)
 piece('cta',9800,-1785,-581,780,-4,16)
 piece('video',9800,-1593,-580,429,-1,0,{o:gate(46.15,46.54)})
 piece('line',9800,-1510,-586,438,0,0,{cut:gate(46.51,46.99)})
 piece('follow',9800,-1389,-586,332,0,0,{o:gate(46.92,47.26)})
 piece('net',9800,-1283,-586,594,0,0,{o:gate(47.09,47.43)})
 piece('social',9800,-1109,-586,783,0,0,{o:gate(47.42,47.84)})
}

function stage(){
 view();nuevoPlano();scene()
 let x=cam[0]
 if(x<1110)plate()
 if(x>375&&x<2550)bucket()
 if(x>1010&&x<3900)wardrobe()
 if(x>2830&&x<4880)products()
 if(x>4130&&x<6800)watch()
 if(x>4970&&s>31.8)patio()
 for(let [a,b,w,r] of [[-688,635,808,-14],[824,1030,761,19],[1829,859,426,-17],[3366,921,703,13],[4535,1030,604,-5],[5890,862,662,21],[6960,868,644,11],[8100,962,571,-14],[9280,890,602,19],[10532,703,574,19]]){
 if(Math.abs(a-x)<1680&&t<26.86&&cam[3]>-58)sprout(a,b,w,r,24)
 }
 extra();share()
 let i=subs.findLastIndex(a=>a[0]<=s)
 if(i>=0&&i<32){
 let [st,...lines]=subs[i],p=gate(st,st+.077)
 lines.forEach((_,k)=>{let n='s'+i+'_'+k,w=Math.min(877,96/ratio[n])
 piece(n,-19,549+((1-lines.length)/2+k)*72+8*(1-p),0,w,0,0,{flat:1,o:.65+.35*p})})}
 if(s>=31.5&&s<33.85)piece('fuente',-17,701,0,580,0,0,{flat:1,o:gate(31.5,31.76)*(1-gate(33.42,33.85))})
}
let list=process.argv.slice(2).map(v=>Math.round(30*parseFloat(v)))
if(!list.length)list=Array.from({length:1528},(_,i)=>i)
for(let frame of list){
 const fast=[[1.1,2.2],[2.35,2.95],[3.62,5],[5.9,6.68],[7.82,9.83],[12.2,14.22],[14.94,17.3],[18.34,19.42],[21.93,24.2],[25,26.02],[29.98,31.86],[33.48,34.46],[34.91,35.55],[35.88,36.8],[38.5,39.78],[42.21,42.92],[43.53,44.93],[45.55,46.55]].some(([a,b])=>frame/30>a&&frame/30<b)
 const samples=process.env.SHUTTER && fast && !process.env.PORTADA ? 4:1
 for(let k=0;k<samples;k++){
 seq=[];s=(frame+((k+.5)/samples-.5)*.48)/30;t=qt=curve(tiempos,s)[0];stage()
 if(process.env.PORTADA){
 seq=[];t=qt=4.5;cam=[0,10,140,-9,-4,-1,1.03];scene()
 shadow(0,0,950,440);piece('saucer',0,233,31,755,0,25);piece('water',0,202,40,658,0,0,{h:102});fly(7,-54,157,718,-7,1)
 piece('a',-14,-469,124,745,-3,11);piece('logo',-410,-753,0,113,0,0,{flat:1})
 piece('port1',-14,462,0,747,-1,4,{flat:1});piece('port2',-16,584,0,615,1.2,4,{flat:1})
 }
 out.push([k===samples-1?frame:-1,...cam,seq.length].join(' '),...seq)}}
fs.writeFileSync(dir+'/plan',out.join('\n')+'\n')

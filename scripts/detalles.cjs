// Recortes adicionales para el recorrido y la placa de redes
module.exports=function({txt,art,path,el,black,dark,teal,white,yellow,pi}){
 txt('eggTitle','HUEVOS',124,0,yellow)
 txt('active','DEET O PICARIDINA',115,0,yellow)
 txt('freq','4 HORAS',162,0,yellow)
 txt('renew','REAPLICA CADA',123,0,white)
 txt('check','REVISA EL ENVASE',120,0,white)
 txt('pots','MACETAS',134,0,yellow)
 txt('pets','BEBEDEROS',134,0,yellow)
 txt('roof','PATIO O AZOTEA',118,0,yellow)
 txt('turn','VOLTEA',145,0,yellow)
 txt('net','@rppnoticias',122,2,null,teal,16)
 txt('follow','Sigue a RPP',82,2,null,black,15)
 txt('video','ESTE VIDEO',120,0,null,black,16)
 art('egg',70,176,g=>{el(g,35,88,29,81,black,white,5);el(g,25,68,5,29,'#b2a791')},18)
 art('bowl',840,409,g=>{
 path(g,'M96 109 Q32 226 15 321 Q17 393 420 396 Q824 391 825 321 L744 109Z',teal,white,19)
 path(g,'M97 105 L19 316 Q148 385 420 378 Q702 380 820 316 L742 105Z',teal,black,7)
 el(g,420,116,329,101,white,black,7);el(g,420,116,296,80,dark)
 el(g,420,135,275,57,'#a3a9b1');path(g,'M236 126 Q340 96 471 115',null,white,8)
 el(g,420,311,41,26,white);el(g,420,293,29,23,white)
 for(let i=0;i<4;i++)el(g,364+37*i,i===0||i===3?276:248,14,18,white)
 path(g,'M95 218 L66 298 M739 235 L758 293',null,'#c7c8ca',8)
 },28)
 art('pants',450,760,g=>{
 path(g,'M66 24 L387 24 L432 707 L264 735 L220 254 L178 735 L13 711Z',dark,white,20)
 path(g,'M60 92 H390 M220 89 V216 M75 102 Q109 151 166 155 M377 106 Q337 153 296 155 M33 669 L169 692 M270 692 L418 669',null,'#c7c8ca',6)
 el(g,221,61,12,12,white)
 },51)
 art('social',1560,290,g=>{
 g.font='63px F3';g.textAlign='center';g.fillStyle=black
 for(const [i,s] of ['Instagram','TikTok','Facebook','YouTube'].entries()){
 g.save();g.translate(195+390*i,95);g.fillText(s,0,168)
 if(i===0){g.beginPath();g.roundRect(-72,-72,144,144,41);g.lineWidth=16;g.strokeStyle=black;g.stroke();el(g,0,0,35,35,null,black,15);el(g,43,-42,10,10,black)}
 if(i===1){path(g,'M4 -80 L35 -80 Q39 -37 79 -35 L79 -5 Q53 -5 35 -21 L35 32 A54 54 0 1 1 -11 -22 L-11 10 A23 23 0 1 0 4 32Z',black)}
 if(i===2){el(g,0,0,83,83,black);path(g,'M-15 82 V21 H-38 V-6 H-15 V-25 Q-15 -63 37 -54 V-30 Q13 -34 13 -16 V-6 H37 L33 21 H13 V83Z','#ece2cb')}
 if(i===3){g.beginPath();g.roundRect(-97,-67,194,134,32);g.fill();path(g,'M-19 -30 L36 0 L-19 30Z',white)}
 g.restore()
 }
 },6)
}

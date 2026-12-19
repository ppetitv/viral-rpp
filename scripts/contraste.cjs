// Evalúa luminancia lineal por recorte y mantiene una sola decisión por escena.
const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4
const lum=(r,g,b)=>.2126*linear(r/255)+.7152*linear(g/255)+.0722*linear(b/255)
const contrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
const palette={sun:lum(255,223,0),silver:lum(200,201,203),graphite:lum(54,55,59)}
function measure(g,w,h){
 const pixels=g.getImageData(0,0,w,h).data
 let values=[],edge=[],stride=Math.max(1,Math.floor(Math.min(w,h)/140))
 for(let y=0;y<h;y+=stride)for(let x=0;x<w;x+=stride){
 let j=(y*w+x)*4
 if(pixels[j+3]<176)continue
 let l=lum(...pixels.subarray(j,j+3))
 values.push(l)
 let d=3*stride
 if(x<d||x>=w-d||y<d||y>=h-d||[d,-d,w*d,-w*d].some(k=>pixels[j+4*k+3]<100))edge.push(l)
 }
 if(!values.length)throw Error('Capa sin sujeto visible')
 return {values,edge:edge.length?edge:values}
}
function choose(layers,preferred){
 const results=Object.entries(palette).map(([name,bg])=>{
 let fractions=layers.map(({values,edge})=>{
 let good=v=>v.reduce((n,x)=>n+(contrast(x,bg)>=3),0)/v.length
 return .65*good(values)+.35*good(edge)
 })
 return {name,score:Math.min(...fractions),fractions}
 })
 results.sort((a,b)=>b.score-a.score)
 const best=results[0],pref=results.find(r=>r.name===preferred)
 return pref&&pref.score>=.8&&pref.score>=best.score-.08?pref:best
}
module.exports={measure,choose}

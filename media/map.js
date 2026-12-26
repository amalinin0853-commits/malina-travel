function atlas(id,root=main){
let film=id?.startsWith("v")?filmIndex.get(id.slice(1)):null;if(film)id=null;const trip=trips.find((_,i)=>id==='t'+i);let subset=trip?.[1];if(trip)id=null;const $=q=>root.querySelector(q);root.innerHTML=`<section><small>По следам семьи Малининых</small><div class=row><h2>${(film&&esc(film.title))||trip?.[0]||by(id)?.t||'Карта поездок'}</h2>${root===main?'<a href="#routes">Все карты и схемы →</a>':'<a href="#map">Открыть отдельно →</a>'}</div><div class="mapnav"><a href="#routes">Все подборки ↗</a>${trips.map(([title],i)=>'<a href="#map/t'+i+'" class="'+(trip===trips[i]?'active':'')+'">'+title+'</a>').join('')}</div><div class=tools><input placeholder="Место или название статьи"><select><option value="">Все направления</option>${groups.filter(g=>points.some(o=>o.d.g===g)).map(g=>"<option>"+g+"</option>").join("")}</select><button id=reset>Весь архив</button><button id=euro>Европа</button><button id=gpx title="Скачать координаты для навигатора">Скачать GPX ↓</button></div><div class=muted></div><div class=atlas><div class=list></div><div class=geo><canvas></canvas><span class="statusMap"></span><div class=zoom><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button></div><div class=credit><a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap</a> · <a href="https://www.naturalearthdata.com/" target="_blank">Natural Earth</a></div></div></div><p class=muted>Нажмите на группу, чтобы приблизить карту. Отдельная малинка на крупном плане открывает карточку места. В GPX сохраняются точки текущей подборки без линии маршрута. В статье нажмите координаты для просмотра улиц на Яндекс Картах. <a href="#library">Все заметки →</a></p></section>`
const c=$('canvas'),ctx=c.getContext('2d'),proj=a=>Math.log(Math.tan(Math.PI/4+a*Math.PI/360))*180/Math.PI,polys=land.map(r=>r.map(([x,y])=>[x,proj(y)])),list=$('.list')
let w,h,s,x,y,nodes=[],arr=[],drag,selected
let visible=[],frame
const valid=()=>c.isConnected
function refresh(){if(valid()&&!frame)frame=requestAnimationFrame(()=>{frame=null;if(valid())draw()})}

function show(p){visible=p;$('#gpx').disabled=!p.length;list.innerHTML=p.map(o=>`<a class="place" href="#story${o.d.i}/${o.j}"><small>${o.d.t} ↗</small>${esc(placeImages[o.key]?.title||o.n)}<div class=muted>${o.a}, ${o.b}</div></a>`).join('')||'Нет совпадений';if(p.length&&new Set(p.map(o=>o.d.i)).size===1){const o=p[0];list.insertAdjacentHTML('afterbegin','<a class="street" target="_blank" rel="noreferrer" href="https://yandex.ru/maps/?ll='+o.b+'%2C'+o.a+'&z=15&pt='+o.b+','+o.a+',pm2rdm">Улицы на Яндекс Картах ↗</a>')}list.scrollTop=0;$('.muted').textContent='Мест на карте — '+new Set(p.map(o=>o.a+','+o.b)).size+' · упоминаний — '+p.length+(selected?' · нажмите на фон, чтобы вернуться':'')}
function fit(p){let a=p.map(o=>o.b),b=p.map(o=>proj(o.a)),dx=Math.max(...a)-Math.min(...a),dy=Math.max(...b)-Math.min(...b);x=Math.min(...a)+dx/2;y=Math.min(...b)+dy/2;s=Math.min((w-85)/Math.max(dx,.008),(h-75)/Math.max(dy,.008),18500);draw()}
function draw(){if(!w||!h||!valid())return;
let X=b=>w/2+(b-x)*s,Y=a=>h/2+(y-a)*s
ctx.clearRect(0,0,w,h);ctx.fillStyle='#efeada';ctx.strokeStyle='#c9c7b5';ctx.lineWidth=.85
for(let r of polys){ctx.beginPath();for(let [b,a] of r)ctx.lineTo(X(b),Y(a));ctx.fill();ctx.stroke()}
ctx.fillStyle='#666f62';ctx.textAlign='center';ctx.font='bold 11px Arial'
for(let [name,a,b] of [['РОССИЯ',61,46],['КИТАЙ',36,104],['ИТАЛИЯ',42,13],['ФРАНЦИЯ',46,2],['ГЕРМАНИЯ',51,10],['ПОЛЬША',52,19],['ТУРЦИЯ',39,34],['БЕЛАРУСЬ',53,28],['КАЗАХСТАН',48,67],['МОНГОЛИЯ',46,103]])if(s>8||b>30)ctx.fillText(name,X(b),Y(proj(a)))
if(s>260){
ctx.strokeStyle='#6b745326';ctx.lineWidth=1;ctx.beginPath()
let step=Math.pow(10,Math.ceil(Math.log10(52/s)));if(step*s>230)step/=4
for(let u=((w/2-x*s)%(s*step)+s*step)%(s*step);u<w;u+=step*s){ctx.moveTo(u,0);ctx.lineTo(u,h)}
for(let v=((h/2+y*s)%(s*step)+s*step)%(s*step);v<h;v+=step*s){ctx.moveTo(0,v);ctx.lineTo(w,v)}
ctx.stroke()
let metres=111320/Math.cosh(y*Math.PI/180)/s,scale=Math.pow(10,Math.floor(Math.log10(metres*110)));if(scale/metres<46)scale*=2
ctx.fillStyle='#39544c';ctx.fillRect(15,h-22,scale/metres,2);ctx.textAlign='left';ctx.fillText(scale>=1000?scale/1000+' км':scale+' м',15,h-28);ctx.textAlign='center'
}
let status=drawStreets(ctx,x,y,s,w,h,refresh,valid)
$('.statusMap').textContent=status
nodes=[]
for(let o of arr){let a=X(o.b),b=Y(proj(o.a));if(a< -15||a>w+15||b< -15||b>h+15)continue
let hit=nodes.find(t=>Math.hypot(t.a-a,t.b-b)<30);if(hit)hit.p.push(o);else nodes.push({a,b,p:[o]})}
if(s>=79999){
    nodes=nodes.flatMap(node=>{
     let groups=new Map()
     for(let o of node.p){let key=o.a+','+o.b;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o)}
     if(groups.size===1)return [node]
     return [...groups.values()].map((p,i)=>{
      let angle=i*Math.PI*2/groups.size,r=Math.max(24,7*groups.size),a=node.a+r*Math.cos(angle),b=node.b+r*Math.sin(angle)
      ctx.strokeStyle='#792241';ctx.beginPath();ctx.moveTo(node.a,node.b);ctx.lineTo(a,b);ctx.stroke()
      return {p,a,b}
     })
    })
   }
for(let t of nodes){let {a,b,p}=t,n=new Set(p.map(o=>o.a+','+o.b)).size;t.n=n;ctx.fillStyle=selected===p[0]?'#102f33':'#b52446';ctx.strokeStyle='white';ctx.lineWidth=2;ctx.beginPath();ctx.arc(a,b,n>1?15:7,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#33654e';ctx.beginPath();let h=n>1?14:7;ctx.moveTo(a,b-h);ctx.quadraticCurveTo(a-10,b-h,a-10,b-h-6);ctx.quadraticCurveTo(a-1,b-h-7,a,b-h);ctx.quadraticCurveTo(a+4,b-h-8,a+10,b-h-6);ctx.quadraticCurveTo(a+9,b-h,a,b-h);ctx.fill();ctx.fillStyle='white';if(n>1)ctx.fillText(n,a,b+4)}
let used=[];for(let {a,b,p,n} of nodes){let label=s>900?(placeImages[p[0].key]?.title||p[0].n):p[0].d.t;if(n>1||label.length>37||used.some(e=>e.t===label))continue;let r=ctx.measureText(label).width/2+4;if(a<r||a+r>w||b<34||nodes.some(e=>Math.abs(e.a-a)<r+15&&Math.abs(e.b-b+24)<20)||used.some(e=>Math.abs(e.a-a)<r+e.r&&Math.abs(e.b-b)<18))continue;used.push({a,b,r,t:label});ctx.fillStyle='#193330';ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeText(label,a,b-19);ctx.fillText(label,a,b-19)}
}
function size(){w=c.clientWidth;h=c.clientHeight;let r=devicePixelRatio;c.width=w*r;c.height=h*r;ctx.scale(r,r)}
function filter(){let q=$('input').value.trim().toLowerCase(),g=$('select').value;arr=points.filter(o=>(!film||film.pins.includes(o.key))&&(!subset||subset.includes(o.d.i))&&(!id||id==o.d.i)&&(!g||o.d.g===g)&&(o.n+' '+o.d.t+' '+(placeImages[o.key]?.title||'')).toLowerCase().includes(q));selected=null;show(arr);fit(arr.length?arr:points)}
$('#gpx').onclick=()=>{
let unique=[...new Map(visible.map(o=>[o.a+','+o.b,o])).values()]
let data='<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="Malina Travel" xmlns="http://www.topografix.com/GPX/1/1">'+unique.map(o=>'<wpt lat="'+o.a+'" lon="'+o.b+'"><name>'+esc(o.n)+'</name><desc>'+esc(o.d.t)+'</desc></wpt>').join('')+'</gpx>'
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/gpx+xml'}));a.download='Malina-'+$('h2').textContent+'.gpx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
$('.mapnav').onclick=e=>{let a=e.target.closest('a');if(a&&a.hash===location.hash){e.preventDefault();atlas(a.hash.split('/')[1],root)}};$('.mapnav').scrollLeft=Math.max(0,($('.mapnav .active')?.offsetLeft||0)-40);size();filter();window.onresize=()=>{let old=w;size();s*=w/old;draw()}
$('.tools').oninput=e=>{if(e.target.tagName==='SELECT'){id=null;subset=null;film=null;$('h2').textContent='Карта поездок';$('.mapnav .active')?.classList.remove('active')}filter()}
$('#reset').onclick=()=>{$('.mapnav .active')?.classList.remove('active');id=null;subset=null;film=null;$('h2').textContent='Карта поездок';$('input').value=$('select').value='';filter()}
$('#euro').onclick=()=>{$('#reset').click();$('h2').textContent='Европа';arr=arr.filter(o=>o.b<60);fit(arr);show(arr)}
function zoom(f,a=w/2,b=h/2){let z=Math.max(2,Math.min(80000,s*f));x+=(a-w/2)*(1/s-1/z);y-=(b-h/2)*(1/s-1/z);s=z;draw()}
$('.zoom').children[0].onclick=()=>zoom(2);$('.zoom').children[1].onclick=()=>zoom(.5)
c.onwheel=e=>{if(root!==main&&!e.ctrlKey)return;e.preventDefault();zoom(e.deltaY>0?.77:1.3,e.offsetX,e.offsetY)}
let tapPoint=null
c.onpointerdown=e=>{tapPoint=null;drag=[e.offsetX,e.offsetY,x,y];c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(!drag)return;x=drag[2]-(e.offsetX-drag[0])/s;y=drag[3]+(e.offsetY-drag[1])/s;draw()}
c.onpointercancel=()=>drag=null
c.onpointerup=e=>{if(!drag)return;let dist=Math.hypot(e.offsetX-drag[0],e.offsetY-drag[1]);drag=null;if(dist<=5)tapPoint=[e.offsetX,e.offsetY]}
c.onclick=()=>{if(!tapPoint)return;const [px,py]=tapPoint;tapPoint=null;const distance=o=>Math.hypot(o.a-px,o.b-py)
let t=nodes.filter(o=>distance(o)<(o.n>1?21:17)).sort((a,b)=>distance(a)-distance(b))[0]
if(!t){selected=null;show(arr);draw();return}
if(t.n>1||s<900){
 selected=null
 const xs=t.p.map(o=>o.b),ys=t.p.map(o=>proj(o.a))
 x=(Math.min(...xs)+Math.max(...xs))/2;y=(Math.min(...ys)+Math.max(...ys))/2
 let fitScale=Math.min((w-96)/Math.max(.00001,Math.max(...xs)-Math.min(...xs)),(h-94)/Math.max(.00001,Math.max(...ys)-Math.min(...ys)))
 s=t.n>1?Math.min(80000,Math.max(s*1.6,Math.min(fitScale,Math.max(12000,s*5)))):Math.max(s*3,4400)
 show(t.p);draw();return
}
selected=t.p[0];show(t.p);draw();markerWindow(t.p,null)}
}


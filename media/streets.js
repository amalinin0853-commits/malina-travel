// OpenMapTiles vector data, Web Mercator. Coordinates never leave the browser as a list.
const tiles=new Map(),pendingTiles=new Map(),utf=new TextDecoder()
function tileData(key,b64){pendingTiles.get(key)?.(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)))}
function reader(buf){
 let i=0
 function num(){let n=0,f=1,c;do{c=buf[i++];n+=(c&127)*f;f*=128}while(c&128);return n}
 function fields(fn){while(i<buf.length){let k=num(),v;switch(k&7){case 0:v=num();break;case 1:i+=8;break;case 2:let len=num();v=buf.subarray(i,i+len);i+=len;break;case 5:i+=4;break;default:throw Error('MVT')}fn(k>>3,v)}}
 return {num,fields,more:()=>i<buf.length}
}
function renderTile(buf,z){
 const cv=document.createElement('canvas');cv.width=cv.height=640
 const g=cv.getContext('2d');g.fillStyle='#f8f2e7';g.fillRect(0,0,640,640);g.lineCap=g.lineJoin='round'
 let layers={},labels=[]
 reader(buf).fields((tag,layer)=>{
 if(tag!==3)return
 let n,extent=4096,features=[],keys=[],values=[]
 reader(layer).fields((t,v)=>{if(t===1)n=utf.decode(v);if(t===2)features.push(v);if(t===3)keys.push(utf.decode(v));if(t===4)values.push(v);if(t===5)extent=v})
 layers[n]={extent,features,keys,values}
 })
 for(const n of ['landcover','landuse','park','water','waterway','building','boundary','transportation','transportation_name','place']){
 const layer=layers[n];if(!layer)continue
 const {extent,features,keys,values}=layer
 const unit=640/extent
 for(let feature of features){
 let a={},type,geom
 reader(feature).fields((tag,v)=>{
 if(tag===2){let r=reader(v);while(r.more()){let key=keys[r.num()],value=values[r.num()];if(['class','name:ru','name','name:latin','rank','admin_level'].includes(key)&&value)reader(value).fields((t,b)=>a[key]=t===1?utf.decode(b):b)}}
 if(tag===3)type=v;if(tag===4)geom=v})
 if(!geom)continue
 let cl=a.class,fill,stroke,width=1,road=false
 if(n==='landcover'||n==='park'||n==='landuse'){
 fill=['wood','forest','park','grass','meadow','garden','cemetery','recreation_ground','scrub'].includes(cl)||n==='park'?'#d4e5c4':cl==='residential'?'#ebe4da':cl==='industrial'?'#e1dbd8':null
 if(!fill)continue
 }else if(n==='water')fill='#a6d7e5'
 else if(n==='waterway'){stroke='#94c9de';width=cl==='river'?3:1.5}
 else if(n==='building')fill='#d8cbbf'
 else if(n==='boundary'){if(a.admin_level>5)continue;stroke='#b797b1';width=1.5}
 else if(n==='transportation'){
 road=true
 let major=['motorway','trunk','primary','secondary'].includes(cl)
 stroke=major?'#f8cb88':cl==='rail'?'#a6999c':'#fff'
 width=major?5:cl==='tertiary'?3.5:cl==='minor'?2.4:1.2
 if(z<9)width*=.6
 }
 let r=reader(geom),x=0,y=0,px,py,long=0,lx,ly,rot=0
 g.beginPath()
 function delta(){let q=r.num();return(q>>>1)^-(q&1)}
 while(r.more()){let cmd=r.num(),k=cmd&7,count=cmd>>>3
 if(k===7){g.closePath();continue}if(k!==1&&k!==2)break
 while(count--&&r.more()){x+=delta();y+=delta();let X=x*unit,Y=y*unit
 if(k===1)g.moveTo(X,Y);else{g.lineTo(X,Y);if(n==='transportation_name'){let l=Math.hypot(X-px,Y-py);if(l>long){long=l;lx=(X+px)/2;ly=(Y+py)/2;rot=Math.atan2(Y-py,X-px);if(Math.abs(rot)>Math.PI/2)rot+=Math.PI}}}px=X;py=Y}}
 if(n==='place'||n==='transportation_name'){
 let text=a['name:ru']||a.name||a['name:latin']
 if(!text)continue
 if(n==='place')labels.push([px,py,text,0,cl==='city'||cl==='town'?19:14,a.rank||5])
 else if(z>=12&&long>text.length*4)labels.push([lx,ly,text,rot,12,100]);continue}
 if(type===3&&fill){g.fillStyle=fill;g.fill('evenodd')}
 if(stroke){if(road){g.strokeStyle='#cbbfae';g.lineWidth=width+1.1;g.stroke()}g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
 }}
 let used=[]
 for(let [x,y,t,rot,size] of labels.sort((a,b)=>a[5]-b[5])){
 let w=t.length*size*.27
 if(x<w||x>640-w||y<8||y>632||used.some(([b,c,r])=>Math.abs(b-x)<r+w&&Math.abs(c-y)<21))continue
 used.push([x,y,w]);g.save();g.translate(x,y);g.rotate(rot);g.textAlign='center';g.font=(size>14?'bold ':'')+size+'px Arial';g.lineWidth=3;g.strokeStyle='#fffef6';g.strokeText(t,0,0);g.fillStyle=size>12?'#4b4546':'#76655b';g.fillText(t,0,0);g.restore()
 }
 return cv
}
let serverInfo,activeTiles=0,queueTiles=[]
function scheduleTile(){while(activeTiles<4&&queueTiles.length){let task=queueTiles.shift();activeTiles++;task().finally(()=>{activeTiles--;scheduleTile()})}}
async function localTile(k){let script=document.createElement('script')
try{return await new Promise((ok,fail)=>{pendingTiles.set(k,ok);script.onerror=fail;script.src='media/tiles/'+k+'.js';document.head.append(script)})}finally{pendingTiles.delete(k);script.remove()}}
async function downloadTile(k){
 const read=async url=>{let r=await fetch(url,{signal:AbortSignal.timeout(8500)});if(!r.ok)throw Error('map offline');return r}
 if(!serverInfo)serverInfo=read('https://tiles.openfreemap.org/planet').then(r=>r.json()).then(j=>j.tiles[0]).catch(e=>{serverInfo=null;throw e})
 let url=(await serverInfo).replace('{z}/{x}/{y}',k.split('-').join('/'))
 if(!url.startsWith('https://tiles.openfreemap.org/'))throw Error('source')
 return new Uint8Array(await (await read(url)).arrayBuffer())
}
function ensureTile(k,refresh,valid){
 let rec=tiles.get(k)
 if(rec&&(!rec.fail||Date.now()-rec.fail<30000)){if(rec.wait)rec.wait.add(refresh);return}
 rec={wait:new Set([refresh])};tiles.set(k,rec)
 queueTiles.push(async()=>{
 if(!valid()&&rec.wait.size===1){tiles.delete(k);return}
 try{
 let b=storedTiles.has(k)?await localTile(k):await downloadTile(k)
 if(b[0]===31&&b[1]===139)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 rec.canvas=renderTile(b,parseInt(k))
 }catch(err){rec.fail=Date.now()}
 for(let fn of rec.wait)fn();delete rec.wait
 if(tiles.size>105)for(let [key,r] of tiles){if(!r.wait&&key!==k){tiles.delete(key);break}}
 })
}
function drawStreets(ctx,x,y,s,w,h,refresh,valid){
 const z=Math.min(14,Math.max(1,Math.round(Math.log2(s*360/512)))),n=2**z,size=360*s/n,ox=w/2-(180+x)*s,oy=h/2-(180-y)*s
 let count=0,ready=0,fail=0
 for(let i=Math.max(0,Math.floor(-ox/size));i<Math.min(n,(w-ox)/size);i++)for(let j=Math.max(0,Math.floor(-oy/size));j<Math.min(n,(h-oy)/size);j++){
 let key=[z,i,j].join('-'),dx=ox+i*size,dy=oy+j*size
 count++
 ensureTile(key,refresh,valid)
 if(tiles.get(key)?.fail)fail++
 for(let level=z;level>=Math.max(1,z-5);level--){
 let scale=2**(z-level),k=[level,Math.floor(i/scale),Math.floor(j/scale)].join('-')
 if(storedTiles.has(k)&&!tiles.has(k))ensureTile(k,refresh,valid)
 let cv=tiles.get(k)?.canvas;if(!cv)continue
 const f=640/scale
 ctx.drawImage(cv,(i%scale)*f,(j%scale)*f,f,f,dx,dy,size+.7,size+.7);if(z===level)ready++;break
 }}
 scheduleTile()
 return ready===count?'':fail?'Часть карты доступна только онлайн':'Загружаем карту…'
}

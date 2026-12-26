const icons={
tiles:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
rows:'M3 5H5M9 5H21M3 12H5M9 12H21M3 19H5M9 19H21',
home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
library:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
map:'M3 5 9 2 15 5 21 2V19L15 22 9 19 3 22ZM9 2V19M15 5V22',
routes:'M5 8a3 3 0 1 1 .01 0H16a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 0 0 0 7H18M18 22a3 3 0 1 1 .01 0',
album:'M3 4H21V20H3ZM3 17 9 11 14 16 17 13 21 17M16 8a1 1 0 1 0 .1 0',
films:'M3 4H21V20H3ZM10 8V16L16 12Z',
story2:'M12 21S2 15 2 8A5.5 5.5 0 0 1 12 5A5.5 5.5 0 0 1 22 8Q22 14 12 21Z',
down:'M6 9L12 15 18 9',search:'M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22',
pin:'M12 22S4 15 4 9a8 8 0 0 1 16 0q0 6-8 13ZM15 9a3 3 0 1 1-6 0a3 3 0 0 1 6 0',
filter:'M3 7H7M11 7H21M3 17H13M17 17H21M11 7a2 2 0 1 1-4 0a2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0a2 2 0 0 1 4 0',
clock:'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M12 6V12L16 14',
close:'M6 6 18 18M6 18 18 6',tick:'M4 13 9 18 20 6',next:'M5 12H19M13 6 19 12 13 18'}
const ico=n=>'<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>'
const norm=v=>v.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9À-ž]+/gi,' ').trim()
const quickLinks={
library:[['library','Все статьи','197 материалов','library'],['library/К видео','К видео','44 заметки к фильмам','films'],['library/Советы','Советы в дорогу','Навигация и подготовка к поездке','filter'],['saved','Избранное','Сохранённые статьи','story2']],
routes:[['routes','Все маршруты','19 подборок и 5 семейных схем','routes'],['map/t18','Из видеотеки','40 мест из новых заметок','films'],['map/t0','Золотое кольцо','Кострома, Ростов, Суздаль','map'],['map/t9','На машине до Испании','Из Польши в Каталонию','pin'],['map/t7','По Беларуси','Витебск, Лида и Мир','map']]}
let openBtn
function closePanel(){if(!openBtn)return;openBtn.setAttribute('aria-expanded','false');openBtn.nextElementSibling.hidden=true;openBtn=null}
function panel(b){let was=b===openBtn;closePanel();if(was)return;openBtn=b;b.setAttribute('aria-expanded','true');b.nextElementSibling.hidden=false}
function setupMenu(){
 for(let a of [...document.querySelectorAll('nav>a')]){
 let name=a.hash.slice(1),title=name==='library'?'Статьи':a.textContent
 const group=document.createElement('div');group.className='navItem';a.before(group);group.append(a);a.innerHTML=ico(name)+title
 if(!quickLinks[name])continue
 group.insertAdjacentHTML('beforeend','<button class="more" aria-label="'+title+' — открыть меню" aria-expanded="false">'+ico('down')+'</button><div class="fly" hidden>'+quickLinks[name].map(([href,t,desc,icon])=>'<a href="#'+href+'">'+ico(icon)+'<span><b>'+t+'</b><i>'+desc+'</i></span></a>').join('')+'</div>')
 let b=group.querySelector('button');b.onclick=()=>panel(b)
 }
 const trigger=$('.icons a[aria-label="Поиск"]');trigger.className='searchTrigger';trigger.innerHTML=ico('search')+'<span>Поиск</span>';trigger.setAttribute('aria-haspopup','dialog')
 trigger.onclick=e=>{e.preventDefault();openSearch()}
 document.addEventListener('click',e=>{if(!e.target.closest('.more,.selectToggle,.choiceList'))closePanel();if(!e.target.closest('header'))toggleMenu(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(openBtn){openBtn.focus();closePanel()}else toggleMenu(false)}
 if((e.key==='/'&&!e.ctrlKey&&!e.metaKey||e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))&&!e.target.matches('input,select,textarea')&&!$('dialog[open]')){e.preventDefault();openSearch()}})
}
const finder=document.createElement('dialog');finder.className='finder';finder.setAttribute('aria-label','Поиск по сайту');document.body.appendChild(finder)
const indexed=stories.map(d=>({d,title:norm(d.t),text:norm(d.g+' '+d.l.join(' '))}))
const placeIndex=points.map(o=>({o,name:placeImages[o.key]?.title||o.n})).map(v=>({...v,text:norm(v.o.d.t+' '+v.name)}))
function openSearch(){
 closePanel();menuTheme(false);toggleMenu(false)
 finder.innerHTML='<div class="findLine">'+ico('search')+'<input autocomplete="off" type="search" aria-label="Поиск по сайту" placeholder="Город, место или фраза из статьи"><button aria-label="Закрыть поиск">'+ico('close')+'</button></div><div class="findTabs"></div><div class="hits"></div>'
 let input=finder.querySelector('input'),hits=$('.hits'),tabs=$('.findTabs'),tab=0,photos=[]
 const row=(url,title,sub,icon,img)=>'<a class="hit" href="'+url+'">'+(img?'<img alt="" src="'+pic(img)+'">':ico(icon))+'<span><b>'+esc(title)+'</b><i>'+esc(sub)+'</i></span>'+ico('next')+'</a>'
 function find(){
 const q=norm(input.value),tokens=q.split(' '),match=t=>tokens.every(w=>t.includes(w))
 hits.scrollTop=0
 if(!q){tabs.innerHTML='';hits.innerHTML='<small>Популярные направления</small><div class="suggest">'+['Суздаль','Верона','Казань','Селигер','Барселона'].map(t=>'<button>'+t+'</button>').join('')+'</div><small>Быстрые ссылки</small>'+row('#library','Все статьи','История городов и путевые заметки','library')+row('#map','Карта путешествий','558 мест на карте','map')+row('#library/Советы','Советы в дорогу','Что пригодится в поездке','filter')+row('#album','Фотоальбом','Кадры из путешествий','album')+row('#films','Видео','Семейные фильмы','films');return}
 let articles=indexed.filter(v=>match(v.title+' '+v.text)).sort((a,b)=>Number(match(b.title))-Number(match(a.title)))
 let spots=placeIndex.filter(v=>match(v.text)),paths=trips.map(([t,ids],i)=>({t,ids,i})).filter(v=>match(norm(v.t+' '+v.ids.map(i=>by(i).t).join(' '))))
 photos=allPhotos.filter(({d})=>match(norm(d.t+' '+d.g+' '+(credits[d.i]?.[0]||'')+' фото фотографии фотоальбом')))
 const video=movies.filter(v=>match(movieText(v)))
 let groupsFound=[articles,spots,paths,photos,video],names=['Статьи','Места','Маршруты','Фото','Видео']
 if(!groupsFound[tab].length)tab=Math.max(0,groupsFound.findIndex(a=>a.length))
 tabs.innerHTML=names.map((n,i)=>'<button data-idx="'+i+'" aria-pressed="'+(i===tab)+'" '+(!groupsFound[i].length?'disabled':'')+'>'+n+' · '+groupsFound[i].length+'</button>').join('')
 hits.innerHTML=groupsFound[tab].map((v,index)=>{
 if(tab===3)return '<button class="hit pictureResult" data-frame="'+index+'"><img loading="lazy" src="'+pic(v.f)+'" alt=""><span><b>'+esc(v.d.t)+'</b><i>'+esc(v.d.g)+' · Кадр '+(1+v.d.f.indexOf(v.f))+'</i></span>'+ico('album')+'</button>'
 if(tab===4)return row('#films/'+v.id,v.title,v.category+' · '+v.time,'films')
 
 if(tab===0){let d=v.d,r=match(v.title)?-1:d.l.findIndex(s=>match(norm(s))),line=r>=0?d.l[r]:d.g
 if(line.length>108){let from=Math.max(0,line.toLowerCase().replaceAll('ё','е').indexOf(tokens[0])-34);line=(from?'…':'')+line.slice(from,from+105)+'…'}
 return row(link(d)+(r>=0?'/'+r:''),d.t,line,'library',cover(d))}
 if(tab===1)return row(link(v.o.d)+'/'+v.o.j,v.name,v.o.d.t+' · '+v.o.a+', '+v.o.b,'pin',placeImages[v.o.key]?.file)
 return row('#map/t'+v.i,v.t,'Открыть на карте','routes',cover(by(v.ids[0])))
 }).join('')||'<div class="nothing">Ничего не нашли. Попробуйте название города или одно слово из статьи.</div>'
 }
 finder.onclick=e=>{if(e.target===finder||e.target.closest('.findLine button,a')){finder.close();if(e.target.closest('a')?.hash===location.hash)render()}
 let b=e.target.closest('button');if(!b)return
 if(b.dataset.frame!==undefined){finder.close();openPhoto(photos,Number(b.dataset.frame));return}
 if(b.closest('.suggest')){input.value=b.textContent;tab=0;find();input.focus()}
 if(b.dataset.idx){tab=+b.dataset.idx;find()}}
 input.oninput=()=>{tab=0;find()};input.onkeydown=e=>{if(e.key==='Enter')hits.querySelector('.hit')?.click();if(e.key==='ArrowDown'){e.preventDefault();hits.querySelector('.hit')?.focus()}}
 finder.onclose=()=>{finder.innerHTML=''}
 find();finder.showModal();input.focus()
}
function styleTools(){
 for(let field of main.querySelectorAll('.tools input')){
 let frame=document.createElement('div');frame.className='fieldBox';field.before(frame);frame.innerHTML=ico('search');frame.append(field);field.type='search';field.setAttribute('aria-label',field.placeholder)
 }
 for(let el of main.querySelectorAll('.tools select')){
 let box=document.createElement('div');box.className='pickBox';el.before(box);box.append(el);el.hidden=true
 let type=el.id==='mode'?'filter':el.id==='origin'?'album':el.id==='sort'?'filter':el.id==='city'?'map':'pin'
 box.insertAdjacentHTML('beforeend','<button aria-expanded="false" class="selectToggle"></button><div class="choiceList" hidden></div>')
 let b=el.nextElementSibling,list=b.nextElementSibling
 function sync(){
 b.innerHTML=ico(type)+'<span>'+esc(el.selectedOptions[0]?.textContent||el.options[0].textContent)+'</span>'+ico('down')
 list.innerHTML=[...el.options].map((o,i)=>'<button data-n="'+i+'" aria-pressed="'+o.selected+'">'+esc(o.textContent)+(o.selected?ico('tick'):'')+'</button>').join('')
 }
 function choose(i){el.selectedIndex=i;closePanel();sync();el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));b.focus({preventScroll:true})}
 b.onclick=()=>{panel(b);if(openBtn!==b)return;list.style.right=b.getBoundingClientRect().left+list.offsetWidth>innerWidth-8?'0':'auto'
 list.classList.toggle('above',b.getBoundingClientRect().bottom+245>innerHeight&&b.getBoundingClientRect().top>260)
 list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})}
 list.onclick=e=>{let opt=e.target.closest('button');if(opt)choose(+opt.dataset.n)}
 box.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();if(b!==openBtn)b.click();let items=[...list.children],i=items.indexOf(document.activeElement);items[i<0?Math.max(0,el.selectedIndex):(i+(e.key==='ArrowUp'?-1:1)+items.length)%items.length].focus()}}
 sync();el.addEventListener('change',sync);box.closest('.tools').addEventListener('click',e=>{if(e.target.closest('#reset,#euro'))sync()})
 }
}
function decorate(page,d){
 closePanel();if(finder.open)finder.close()
 main.dataset.view=page
 document.querySelectorAll('.navItem>a').forEach(a=>{let current=a.classList.contains('on');a.parentNode.classList.toggle('selected',current);if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 if(page==='library'){
 const count=main.querySelector('.muted'),grid=main.querySelector('.grid'),switcher=document.createElement('div')
 switcher.className='catalogBar';count.before(switcher);switcher.append(count)
 switcher.insertAdjacentHTML('beforeend','<div class="viewSwitch"><button title="Карточки" aria-label="Карточки">'+ico('tiles')+'</button><button title="Список" aria-label="Список">'+ico('rows')+'</button></div>')
 const display=mode=>{grid.classList.toggle('asList',mode===1);switcher.querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-pressed',mode===i));try{localStorage.setItem('malina-view',String(mode))}catch{}}
 let mode=0;try{mode=Number(localStorage.getItem('malina-view'))===1?1:0}catch{}
 switcher.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>display(i));display(mode)
 
 const h=$('main h1');h.insertAdjacentHTML('beforebegin','<small class="rubric">Путевые дневники</small>')
 h.insertAdjacentHTML('afterend','<div class="collections">'+[['','Все статьи'],['К видео','К видео'],['Россия','Россия'],['Италия','Италия'],['До Испании','До Испании'],['Беларусь','Беларусь'],['Советы','Советы в дорогу']].map(([g,t])=>'<a href="#library'+(g?'/'+g:'')+'">'+t+'</a>').join('')+'</div>')
 const update=()=>{let value=$('main select').value;h.textContent=value==='К видео'?'Заметки к фильмам':value==='Советы'?'Советы в дорогу':value||'Все статьи';document.querySelectorAll('.collections a').forEach(a=>a.classList.toggle('active',decodeURIComponent(a.hash)==='#library'+(value?'/'+value:'')))}
 $('.tools').addEventListener('input',update);update()
 document.querySelectorAll('.collections a').forEach(a=>a.addEventListener('click',()=>{if(a.hash===location.hash)render()}))
 }
 if(d){let a=$('article');a.querySelector('a').textContent='← Все статьи'
 let mins=Math.max(1,Math.ceil(d.l.join(' ').split(/\s+/).length/190))
 a.querySelector('h1').insertAdjacentHTML('beforebegin','<div class="readTime">'+ico('clock')+mins+' мин чтения</div>')
 if(d.p.length){let map=a.querySelector('a.pill');map.innerHTML=ico('map')+'На карте · '+d.p.length;$('.articleActions').append(map)}
 }
 styleTools()
}
setupMenu()

render()

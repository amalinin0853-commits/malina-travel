const filmChannel='https://www.youtube.com/@malinatravel7548/videos'
const filmIndex=new Map(movies.map(v=>[v.id,v]))
const movieText=v=>norm([v.title,v.category,...v.articles.map(i=>by(i).t),'семейные фильмы видео',v.local?'2018':'YouTube'].join(' '))
const movieLinks=v=>v.articles.map(i=>'<a href="#story'+i+'">'+ico('library')+esc(by(i).t)+'</a>').join('')+(v.pins.length?'<a href="#map/v'+v.id+'">'+ico('map')+'На карте</a>':'')
const movieThumb=v=>v.local?'<video muted playsinline preload="metadata" src="media/'+v.local+'#t=0.3"></video>':'<img loading="lazy" alt="" src="https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg" onerror="this.remove()">'
function movieCards(list){
 return list.map(v=>`<div class="filmCard"><button data-watch="${v.id}"><span class="filmArt">${movieThumb(v)}<b>▶</b><time>${v.time}</time></span><span class="filmTag">${esc(v.category)}</span><strong>${esc(v.title)}</strong></button><div class="filmLinks">${movieLinks(v)}</div></div>`).join('')
}
function renderFilms(id){
 main.innerHTML=`<section><small class="rubric">Автопутешествия Малининых</small><div class=row><h1>Видеотека</h1><a class=pill href="${filmChannel}" target="_blank" rel="noopener">Наш канал на YouTube ↗</a></div><div class="collections"><a href="#library/К видео">Заметки к фильмам →</a><a href="#map/t18">40 новых мест на карте →</a></div>
 <div class=tools><input id=fq type=search aria-label="Поиск видео" placeholder="Название фильма или город"><select id=fc aria-label="Направление"><option value="">Все направления</option>${[...new Set(movies.map(v=>v.category))].map(c=>'<option>'+esc(c)+'</option>').join('')}</select><select id=fr aria-label="Связанные материалы"><option value="">Все видео</option><option value="articles">Со статьями</option><option value="pins">С точками на карте</option></select></div>
 <p class=muted id=fcount></p><div class=filmGrid></div></section>`
 function update(){
 const q=norm($('#fq').value).split(' '),c=$('#fc').value,r=$('#fr').value
 const list=movies.filter(v=>(!c||c===v.category)&&(!r||v[r].length)&&q.every(w=>movieText(v).includes(w)))
 $('#fcount').textContent='Видео · '+list.length+' из '+movies.length
 $('.filmGrid').innerHTML=movieCards(list)||'<p>Ничего не нашли. Попробуйте другое название или снимите фильтры.</p>'
 }
 $('.tools').addEventListener('input',update);update()
 if(filmIndex.has(id))requestAnimationFrame(()=>{if(location.hash==='#films/'+id&&!$('.filmPlayer'))watchFilm(id)})
}
function articleMovies(d){
 const list=movies.filter(v=>v.articles.includes(d.i))
 if(!list.length)return
 const btn=document.createElement('button')
 btn.innerHTML=ico('films')+'Видео · '+list.length
 $('.articleActions').append(btn)
 const block=document.createElement('aside')
 block.className='filmShelf'
 block.innerHTML='<div class=row><h3>Видео из поездки</h3><a href="#films">Вся видеотека →</a></div><div class=filmGrid>'+movieCards(list)+'</div>'
 $('article').append(block)
 btn.onclick=()=>list.length===1?watchFilm(list[0].id):block.scrollIntoView({block:'center'})
}
function movieButtons(o){
 const list=movies.filter(v=>v.pins.includes(o.key)).sort((a,b)=>Number(b.direct)-Number(a.direct))
 return list.map(v=>'<button class=pinFilm data-watch="'+v.id+'"><span>▶ '+(v.direct?'Видео места':'Из поездки')+'</span>'+esc(v.title)+'</button>').join('')
}
function closeMovie(){
 const box=$('.filmPlayer')
 if(box){box.close();box.remove()}
}
function watchFilm(id){
 const v=filmIndex.get(id)
 if(!v)return
 closeMovie()
 const box=document.createElement('dialog')
 box.className='filmPlayer'
 box.setAttribute('aria-labelledby','filmTitle')
 const stream=v.local?`<video controls playsinline autoplay src="media/${v.local}"></video>`:location.protocol==='file:'?`<p>Для просмотра на сайте запустите Start Malina Travel.cmd из папки сайта. <a href="http://127.0.0.1:18473/films.html#films/${id}">Открыть в локальном плеере →</a></p>`:`<iframe title="YouTube" src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
 box.innerHTML=`<div class=filmHead><h3 id=filmTitle>${esc(v.title)}</h3><button aria-label="Закрыть видео">×</button></div>${stream}<div class=filmLinks>${movieLinks(v)}${v.local?'':'<a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+id+'">Смотреть на YouTube ↗</a>'}</div>`
 document.body.append(box)
 box.querySelector('button').onclick=closeMovie
 box.onclick=e=>{if(e.target===box||e.target.closest('a[href^="#"]'))closeMovie()}
 box.onclose=()=>box.remove()
 box.showModal()
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-watch]');if(b)watchFilm(b.dataset.watch)})

const landmarkNotes={
'50-10':'Сюда приходят за сувенирами, медовухой и прогулками в экипаже. С торговых рядов удобно начать знакомство с Суздалем.',
'50-19':'На Старой улице сохранились деревянные дома и две церкви. Здесь стоит замедлить шаг и рассмотреть детали фасадов.',
'50-23':'Один из древнейших монастырей России. В семейном дневнике его история начинается в 1207 году.',
'50-29':'Мощные стены Спасо-Евфимиева монастыря похожи на крепость. За ними начинается одна из самых длинных остановок нашей прогулки.',
'50-38':'Покровский монастырь основан в 1364 году. В дневнике рассказываем, как менялась жизнь за его стенами на протяжении веков.',
'50-44':'В центре древнего Суздаля мы заглянули в кремль. В дневнике собрали впечатления от прогулки и подсказки для посещения музея.',
'50-52':'Деревянные храмы и крестьянские дома под открытым небом. Здесь можно представить, как жила владимирская деревня.',
'102-29':'Во дворе дома Капулетти в Вероне ищем знаменитый балкон Джульетты и разглядываем стену желаний.',
'124-11':'Необычная остановка по пути от гостиницы в Плёсе. В дневнике рассказываем, как нашли памятник кошке.',
'124-14':'Уютный музей в городе, который прославил Левитан. Небольшая остановка на нашей прогулке по Плёсу.'}
function pinInfo(o){
 const {d,j}=o,key=d.i+'-'+j,record=placeImages[o.key],exact=record?.file||null
 let title=record?.title||o.n.split(' · ул')[0].split(' · Ул')[0].trim().replace(/[.,;:]+$/,'')
 if(title.length>78||!title||/^\d+[.,]\d+/.test(title))title=d.t
 title=title[0].toUpperCase()+title.slice(1)
 let end=d.p.find(v=>v[3]>j)?.[3]??d.l.length
 let s=d.l.slice(j+1,Math.min(j+5,end)).find(v=>v.length>=52&&!/\d[.,]\d{4}|https?:|подписыв|в комментариях|блога|инстаграм|@/i.test(v))
 if(d.p.filter(v=>v[3]===j).length>1){
 const para=d.l[j],offset=para.indexOf(String(o.a))
 s=offset<0?null:para.slice(offset).replace(/^[\d.,; ()]+/,'').split(/\d{1,2}[.,]\d{4,}/)[0].trim()
 if(!s||s.length<45||d.i!==39)s=null
}
let text=d.filmNote?(d.i===231?d.l[j].split('. ')[0]+'.':intros[d.i]):landmarkNotes[key]
 if(!text&&s){
  let sentences=s.match(/[^.!?]+[.!?]+(?:[»”"])?(?=\s|$)/g)||[]
  let part=sentences.find(t=>t.trim().length>44&&/^[А-ЯЁA-Z«]/.test(t.trim()))||s
  part=part.trim()
  if(part.length>172)part=part.slice(0,169).replace(/\s+\S*$/,'').replace(/[,.:;–-]+$/,'')+'…'
  text='«'+part+'»'
 }
 return {title,text:text||intros[d.i]||'Остановка из дневника «'+d.t+'». Откройте запись, чтобы посмотреть её в контексте поездки и найти соседние места.',photo:exact,exact,record}
}
function markerWindow(items,expand){
 const popup=document.createElement('dialog')
 popup.className='pinWindow';popup.setAttribute('aria-labelledby','pinTitle')
 document.body.append(popup)
 const prioritized=items
 let index=0
 const close=()=>popup.close()
 function paint(){
 const o=prioritized[index],{d,j}=o,{title,text,photo,exact,record}=pinInfo(o)
 popup.innerHTML=`<button class=pinDismiss aria-label="Закрыть">×</button>
 ${photo?`<div class=pinPhoto><img src="media/${photo}" alt="${esc(title).replaceAll(String.fromCharCode(34),'&quot;')}"><span>${record?.url?'Wikimedia Commons':'Семейный архив'}</span></div>`:'<div class="noPhoto">Нет подтверждённого фото места</div>'}
 <div class=pinBody><small>${esc(d.t)} · ${o.a.toFixed(5)}, ${o.b.toFixed(5)}</small>
 <h3 id=pinTitle>${esc(title).replaceAll(String.fromCharCode(34),'&quot;')}</h3><p>${esc(text)}</p>${record?.url?`<div class="source"><a href="${record.url}" target="_blank" rel="noreferrer">Фото · ${esc(record.author)} ↗</a> · ${record.licurl?`<a href="${record.licurl}" target="_blank" rel="noreferrer">${esc(record.license)}</a>`:esc(record.license)}</div>`:''}
 <a class="pill pinRead" href="#story${d.i}/${j}">Читать статью &nbsp; →</a>
 ${movieButtons(o)}
 ${items.length>1?`<div class=pinPager><button aria-label="Предыдущее место">←</button><span>${index+1} из ${items.length}</span><button aria-label="Следующее место">→</button>${expand?'<button class=pinExpand>Приблизить</button>':''}</div>`:''}</div>`
 popup.querySelector('.pinDismiss').onclick=close
 popup.querySelector('.pinRead').onclick=close
 popup.querySelectorAll('.pinPager button').forEach((b,k)=>b.onclick=()=>{if(k===2){close();expand();return}step(k?1:-1);popup.querySelectorAll('.pinPager button')[k].focus({preventScroll:true})})
 popup.scrollTop=0
 }
 function step(delta){index=(index+delta+items.length)%items.length;paint()}
 popup.onkeydown=e=>{if(items.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}
 popup.onclick=e=>{if(e.target===popup)close()}
 const leave=()=>close()
 window.addEventListener('hashchange',leave)
 popup.onclose=()=>{window.removeEventListener('hashchange',leave);popup.remove()}
 paint();popup.showModal()
}

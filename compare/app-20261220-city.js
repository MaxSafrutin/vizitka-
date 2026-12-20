const root=document.querySelector('main'),modal=document.querySelector('dialog'),models=[...new Set(cars.map(c=>c.model))],money=n=>n.toLocaleString('ru-RU')+' ₽'
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>',arrow=icon('m9 6 6 6-6 6'),back=icon('m15 6-6 6 6 6'),cross=icon('M6 6l12 12M6 18 18 6'),plus=icon('M5 12h14M12 5v14'),down=icon('m6 9 6 6 6-6')
const of=m=>cars.filter(x=>x.model===m)
function photo(m){
 const c=of(m)[0]
 if(c.pdf!=null)return `<img class="car external scene v${c.pdf}" src="vehicles/${c.pdf}.webp" alt="">`
 return `<img class="car ${local(c)?'':'external'}" src="${c.img&&m!=='H3'?c.img:m}.png" alt="">`
}
let observer;let ids=[],mode=0,diff=false,slot=0
function load(){
 modal.close()
 const q=new URLSearchParams(location.hash.slice(1))
 ids=[...new Set((q.get('cars')||'').split(',').filter(x=>/^\d+$/.test(x)&&cars[+x]).map(Number))]
 ids=normalize(ids)
 mode=q.has('options')?2:q.has('filled')?1:0;diff=ids.length>1&&q.has('diff')
 render()
}
function save(push=false,offset=0){
 ids=normalize(ids)
 if(ids.length<2)diff=false
 history[push?'pushState':'replaceState']({},'',ids.length?'#cars='+ids.join(',')+(mode===2?'&options':mode===1?'&filled':'')+(diff?'&diff':''):location.pathname)
 modal.close();render();if(ids.length)document.querySelector('.scroll').scrollLeft=offset
}
function grid(){
 const list=models.filter(m=>local(of(m)[0]))
 return '<div class="grid">'+list.map(m=>{
 const active=of(m).filter(c=>!c.archive),n=active.length
 return `<button class="model" data-model="${m}"><strong>${m}</strong><span class="go">${arrow}</span>${photo(m)}<span class="bottom"><b>от ${money(Math.min(...active.map(c=>c.price)))}</b><small>${n} ${n<5?'версии':'версий'}</small></span></button>`
 }).join('')+'</div>'
}
function show(html,wide=false){
 modal.className=wide?'wide':''
 modal.innerHTML='<button data-close class="close" aria-label="Закрыть">'+cross+'</button>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function pick(i){
 slot=i
 show('<h2 id="modalTitle">Выберите модель</h2>'+grid()+(allowed(ids,slot)?'<button class="link alternate" data-other>Другая марка '+arrow+'</button>':''),true)
}
const makes=[...new Set(cars.filter(c=>!local(c)).map(c=>c.brand))].sort()
const fleet=brand=>models.map(m=>of(m)[0]).filter(c=>c.brand===brand).sort((a,b)=>(a.pdf===15)-(b.pdf===15))
const short=c=>c.title||c.model
function otherBrands(){
 if(!allowed(ids,slot))return
 show(`<button class="link" data-models>${back} К моделям HAVAL CITY</button><h2 id="modalTitle">Выберите марку</h2><p>К моделям HAVAL CITY можно добавить один автомобиль из этого списка.</p><div class="makes">${makes.map(b=>`<button class="trim" data-make="${b}"><span>${b}<small>${[...new Set(fleet(b).map(c=>short(c).split(' (')[0]))].join(' · ')}</small></span>${arrow}</button>`).join('')}</div>`)
}
function chooseMake(b){
 if(!allowed(ids,slot))return
 show(`<button class="link" data-other>${back} Все марки</button><h2 id="modalTitle">${b}</h2><p>Выберите модель</p>${fleet(b).map(c=>{
 const a=of(c.model).filter(x=>!x.archive),n=a.length
 return `<button class="trim linecar" data-model="${c.model}">${photo(c.model)}<span>${short(c)}<small>${n} ${n===1?'версия':n<5?'версии':'версий'} · от ${money(Math.min(...a.map(x=>x.price)))}</small></span>${arrow}</button>`
 }).join('')}`)
}
function trims(m){
 const all=of(m),car=all[0],outside=!local(car)
 if(outside&&!allowed(ids,slot))return
 const active=all.filter(c=>!c.archive),archive=all.filter(c=>c.archive)
 function buttons(rows){return rows.map(c=>{
 let chosen=ids.includes(c.id)
 return `<button data-id="${c.id}" class="trim" ${chosen?'disabled':''}><span>${c.grade}<small>${c.sub}</small></span><b>${chosen?(ids[slot]===c.id?'Выбрано':'В сравнении'):money(c.price)}</b>${arrow}</button>`
 }).join('')}
 show(`<button class="link" ${outside?'data-make="'+car.brand+'"':'data-models'}>${back} ${outside?car.brand:'Все модели'}</button><h2 id="modalTitle">${label(car)} ${short(car)}</h2><p>${m==='H3'?'Модель HAVAL PRO. Только для сравнения с HAVAL CITY.':outside?(car.notice||'Цены по прайсу без скидок и дополнительных пакетов.'):'Выберите комплектацию'}</p>${buttons(active)}${archive.length?'<details><summary>Не производятся ('+archive.length+')</summary>'+buttons(archive)+'</details>':''}${outside?'<button class="link alternate" data-other>Все марки '+arrow+'</button>':''}${source(m)}`)
}
function source(m){return `<a class="source" href="${of(m)[0].url}" target="_blank" rel="noopener">Прайс-лист ${display(of(m)[0])} ↗</a>`}
const modes=['Все строки','По выбранным','Только опции']
const unknown=x=>['Н/д','Не указано'].includes(x),empty=x=>unknown(x)||x==='Нет'
const optionalPoer=new Set('Рейлинги|Тонировка задних стёкол|Электроскладывание зеркал|Дуга безопасности кузова пикапа|Складная подножка заднего борта|Задние фонари|Обивка сидений|Электропривод сиденья водителя|Электропривод сиденья пассажира|Вентиляция сидений|Подрулевые лепестки|Автозатемнение салонного зеркала|Выбор режимов движения|Декоративная подсветка салона|Отделка руля|Складывание заднего ряда|Автодоводчики стёкол|Подсветка зеркал в козырьках|Футляр для очков|Задний подлокотник|Центральный подголовник второго ряда по прайсу|Воздуховоды заднего ряда|Электронный джойстик КПП по перечню|Электронный стояночный тормоз с AutoHold|Камеры|Передние парктроники|Круиз-контроль|Контроль слепых зон|Автоматическое торможение|Удержание в полосе|Боковые подушки безопасности|Шторки безопасности|Помощь при выезде с парковки задним ходом|Предупреждение при открывании дверей|Предупреждение о фронтальном столкновении|Фронтальные подушки безопасности|Распознавание дорожных знаков|Помощь при опережении крупного транспорта|Удержание по центру полосы|Помощь при движении на малой скорости|Распознавание пешеходов и велосипедистов|Предупреждение об ударе сзади|Торможение при выезде с парковки|Экран приборной панели|Динамики|Беспроводная зарядка 50 Вт|USB в зеркале для регистратора|Автокоррекция громкости по скорости|USB сзади|Колёсные диски|Регулировки кресла водителя|Регулировки кресла пассажира'.split('|'))
for(const key of ['Мультифункциональный руль','Задние электростеклоподъёмники','Передние стеклоподъёмники с защитой от защемления','Антизажим водительского стекла','Электрорегулировка наружных зеркал','Камера с динамической разметкой','Режимы движения по прайсу','Усилитель руля'])optionalPoer.add(key)
const poerNote='* В таблице POER эти позиции отмечены как опциональные. Состав и стоимость уточняйте по конкретному автомобилю.'
const gwmNote='Для GWM Connection проверьте наличие модуля T-Box и условия подписки.'
const rules={
 'Камеры':['Нет','Задняя','360°','540°'],'Круиз-контроль':['Обычный','Адаптивный'],
 'Обогрев лобового стекла':['Нет','Зона щёток','Есть'],'Вентиляция сидений':['Нет','Водитель','Передние'],
 'Автодоводчики стёкол':['Водитель','4 двери'],'Привод':['2WD','4WD'],'Передние фары':['Галоген','LED'],'Задние фонари':['Галоген','LED']
}
function score(k,x){
 if(unknown(x)||x.startsWith('Пакет'))return null
 if(k===charging&&/^\d+ Вт$/.test(x))return parseInt(x)
 if(k==='Климат-контроль')return x==='Кондиционер'?0:x==='2 зоны'?2:1
 if(x==='Нет')return 0
 if(k==='Привод')return x.startsWith('4WD')?2:1
 if(rules[k])return rules[k].includes(x)?rules[k].indexOf(x)+1:null
 if(x==='Опция')return 0.5
 if(x==='Есть')return 1
 if(/^(Обороты|Снаряж[её]нная масса|Полная масса|Экологический класс|Минимальное октановое|Размер шин|Грузовая платформа|Углы|Двигатель|Коробка)/.test(k))return null
 if(/^\d+([,.]\d+)?(″| зоны?| направления)?$/.test(x))return parseFloat(x.replace(',','.'))*(/расход|Разгон/.test(k)?-1:1)
 return null
}
function compareRow(name,values){
 const knownText=values.filter(x=>!unknown(x))
 const unmeasured=name===charging&&knownText.includes('Есть')
 const comparable=x=>unmeasured&&x.endsWith(' Вт')?'Есть':x.replace(/^(\d+),0(″?)$/,'$1$2')
 const different=new Set(knownText.map(comparable)).size>1
 const points=values.map(x=>score(name,comparable(x))),known=points.filter(x=>x!=null)
 const high=Math.max(...known),low=Math.min(...known)
 return {different,cells:values.map((x,i)=>{
 let cls='',p=points[i]
 if(different&&p!=null&&high>low)cls=p===high?'win':p===low?'loss':''
 const star=!empty(x)&&cars[ids[i]].model==='POER'&&(optionalPoer.has(name)||name===charging)
 return '<td class="'+cls+'">'+(unknown(x)?'<span class="no">'+x+'</span>':x==='Есть'?'✓ Есть':x)+(star?'*':'')+'</td>'
 }).join('')}
}
function full(c){
 let list=(title,rows)=>rows.length?'<h3>'+title+'</h3><ul>'+rows.map(v=>'<li>'+v+'</li>').join('')+'</ul>':''
 show(`<h2 id="modalTitle">${display(c)} · ${c.grade}${c.archive?" (не производится)":""}</h2><p>${c.sub} · ${money(c.price)}<br>Прайс · ${c.date}${c.code?" · "+c.code:""}</p>${source(c.model)}${c.page?`<a class="source" target="_blank" rel="noopener" href="${c.page}">${haval(c)?'HAVAL':c.brand}.ru ↗</a>`:''}${c.notice?'<p>'+c.notice+'</p>':''}<div class="equipment">${list(c.model==='POER'?'Опции по таблице прайса':'Оснащение комплектации',c.items)}${c.model==='POER'?'<p>'+poerNote+'</p>':''}${list('Опционально',c.extra)}${list('Общее оснащение модели',c.base)}${haval(c)&&c.model!=='POER'?'<p>'+gwmNote+'</p>':''}</div>`)
}
function render(){observer?.disconnect()
 document.body.classList.toggle('comparing',!!ids.length)
 if(!ids.length){slot=0;root.innerHTML='<section><h1>Сравнение <em>HAVAL</em></h1><p>Выберите модель, затем комплектацию</p></section>'+grid();return}
 const list=ids.map(i=>cars[i]),n=list.length
 let content='',count=0,shown=0
 Object.entries(groups).forEach(([title,rows],j)=>{
 if(mode===2&&j<2)return
 let block=''
 for(let [name,v] of Object.entries(rows)){

 if(name===charging&&list.every(haval))continue
 if(name==='Беспроводная зарядка 50 Вт'&&list.some(c=>!haval(c)))continue
 if(name==='GWM Connection'&&list.some(c=>!haval(c)))continue
 if(name==='Телематические сервисы'&&list.every(haval))continue
 if(j===6&&ids.every(i=>unknown(v[i])))continue
 let values=ids.map(i=>v[i])
 if(mode&&values.every(empty))continue
 const {different,cells}=compareRow(name,values)
 if(diff&&!different)continue
 if(different)count++
 shown++
 block+=`<tr class="${different?'changed':''}"><th scope="row">${name}</th>${cells}</tr>`
 }
 if(block)content+=`<tr class="group"><th colspan="${n+1}"><span>${title}</span></th></tr>`+block
 })
 const sources=[...new Set(list.map(c=>c.model))]
 root.innerHTML=`<div class="tools"><h1>Сравнение <em>HAVAL</em></h1><button id="print" aria-label="На печать">${icon('M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6zM17 11h1')}<span>На печать</span></button><button data-add ${n===6?'disabled':''}>${plus} Добавить <small>${n} / 6</small></button></div>
 <div class="filters"><div class="segments" role="group" aria-label="Состав таблицы">${modes.map((t,i)=>`<button data-mode="${i}" aria-pressed="${mode===i}">${t}</button>`).join('')}</div><label><input type="checkbox" role="switch" id="dif" ${diff?'checked':''} ${n<2?'disabled':''}>Только различия</label><small>${n>1?'Различий: '+count:'Добавьте автомобиль для сравнения'}</small></div>
 ${diff?'<div class="audit-note">Показаны только подтверждённые различия. Если в прайсе нет данных, это не означает, что опция отсутствует.</div>':''}
 <div class="paper">${modes[mode]}${diff?' · Только различия':''} · Строк: ${shown} · ${new Date().toLocaleDateString('ru-RU')}</div>
 <div class="scroll" tabindex="0"><table style="--n:${n}"><thead><tr><th><button data-home>${back} Модели</button><div class="nav"><button data-shift="-1" aria-label="Влево">${back}</button><button data-shift="1" aria-label="Вправо">${arrow}</button></div><div class="paper">Характеристики и оснащение</div></th>${list.map((c,i)=>`<th scope="col"><button data-edit="${i}" aria-label="Изменить ${display(c)} ${c.grade}">${photo(c.model)}<strong>${!local(c)?'<small>'+c.brand+'</small>':''}${short(c)} ${down}</strong>${c.grade}${c.archive?'<small class="arch">Не производится</small>':''}<small>${c.sub}</small><b>${money(c.price)}</b></button><div class="paper"><strong>${display(c)} · ${c.grade}${c.archive?" (не производится)":""}</strong><br>${c.sub}<br><b>${money(c.price)}</b><br>Прайс ${c.date}</div><button data-list="${c.id}">Весь список ↗</button><button class="remove" data-remove="${i}" aria-label="Убрать ${display(c)}">${cross}</button></th>`).join('')}</tr></thead><tbody>${content||'<tr><th colspan="'+(n+1)+'">Нет подтверждённых различий</th></tr>'}</tbody></table></div>
 <aside>Цены по прайсам без скидок. ${list.some(c=>!haval(c))?`${list.some(c=>c.pdf===15)?'Архивная цена C5 2024 по прайсу от 13.06.2025. ':''}Пакеты в таблице не входят в базовую цену. Методики измерения объёма багажника и клиренса могут различаться.`:''} ${sources.includes('H3')?'H3 относится к HAVAL PRO. Цена по прайсу на 14.08.2026 без выгоды за трейд-ин.':''} Не является публичной офертой. «Нет» - недоступно, «Не указано» и «Н/д» - нет подтверждения в прайсе. ${sources.includes('POER')?poerNote:''} ${list.some(c=>haval(c)&&c.model!=='POER')?gwmNote:''}<br>${sources.map(source).join(' ')}</aside>`
 const sc=root.querySelector('.scroll')
 function nav(){let btn=sc.querySelectorAll('[data-shift]');btn[0].disabled=sc.scrollLeft<1;btn[1].disabled=sc.scrollLeft>=sc.scrollWidth-sc.clientWidth-1;sc.querySelector('.nav').hidden=sc.scrollWidth<=sc.clientWidth}
 sc.onscroll=nav;observer=new ResizeObserver(nav);observer.observe(sc);nav()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b){if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}return}
 const d=b.dataset,sc=root.querySelector('.scroll')
 if(b.id==='print'){window.print();return}
 if('list'in d){full(cars[+d.list]);return}
 if('mode'in d){mode=+d.mode;save(false,sc.scrollLeft);root.querySelector('[aria-pressed=true]').focus({preventScroll:true});return}
 if(b.id==='info')show('<h2 id="modalTitle">Цены и источники</h2><p>Для HAVAL указаны максимальные цены перепродажи по прайсам 2026 года. Скидки и дополнительное оборудование не учтены. Цена и наличие требуют подтверждения у дилера.</p><p>«По выбранным» скрывает строки без данных или доступных опций у всех выбранных версий. «Только опции» также убирает технические характеристики. Жирным отмечены различия. Цвет показывает сравнимые преимущества и недостатки. В каждом столбце доступен перечень из прайса. Состав конкретного автомобиля уточняйте по VIN.</p>'+models.filter(m=>local(of(m)[0])||ids.some(i=>cars[i].model===m)).map(source).join(''))
 if('close'in d)modal.close()
 if('models'in d)ids.length?pick(slot):modal.close()
 if('add'in d)pick(ids.length)
 if('edit'in d){slot=+d.edit;trims(cars[ids[slot]].model)}
 if('other'in d)otherBrands()
 if(d.make)chooseMake(d.make)
 if(d.model)trims(d.model)
 if('id'in d){if(!local(cars[+d.id])&&!allowed(ids,slot))return;const first=!ids.length,add=slot===ids.length;ids[slot]=+d.id;save(first,add?1e5:sc.scrollLeft);if(add&&!first){const cell=root.querySelectorAll('thead th')[ids.indexOf(+d.id)+1],box=root.querySelector('.scroll');box.scrollLeft+=cell.getBoundingClientRect().right-box.getBoundingClientRect().right};if(first)window.scrollTo(0,0)}
 if('remove'in d){if(ids.length===2&&local(cars[ids[+d.remove]])&&ids.some(i=>!local(cars[i]))){show('<h2 id="modalTitle">Нужен автомобиль HAVAL CITY</h2><p>Замените модель HAVAL CITY или сначала уберите автомобиль из раздела «Другая марка».</p><button class="link" data-models>Заменить HAVAL CITY</button>');slot=+d.remove;return}ids.splice(+d.remove,1);save(false,sc.scrollLeft)}
 if('home'in d){ids=[];save(true);window.scrollTo(0,0)}
 if(d.shift)sc.scrollBy({left:+d.shift*sc.querySelector('thead th:nth-child(2)').offsetWidth,behavior:'smooth'})
})
root.onchange=e=>{diff=e.target.checked;save(false,root.querySelector('.scroll').scrollLeft);document.getElementById(e.target.id).focus({preventScroll:true})}
window.onpopstate=load;load()

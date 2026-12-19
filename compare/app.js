const root=document.querySelector('main'),modal=document.querySelector('dialog'),models=[...new Set(cars.map(c=>c.model))],money=n=>n.toLocaleString('ru-RU')+' ₽'
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>',arrow=icon('m9 6 6 6-6 6'),back=icon('m15 6-6 6 6 6'),cross=icon('M6 6l12 12M6 18 18 6'),plus=icon('M5 12h14M12 5v14'),down=icon('m6 9 6 6 6-6')
const photo=m=>`<img class="car" src="${m}.png" alt="">`,of=m=>cars.filter(x=>x.model===m)
let observer;let ids=[],mode=0,diff=false,slot=0
function load(){
 modal.close()
 const q=new URLSearchParams(location.hash.slice(1))
 ids=[...new Set((q.get('cars')||'').split(',').filter(x=>/^\d+$/.test(x)&&cars[+x]).map(Number))].slice(0,6)
 mode=q.has('options')?2:q.has('filled')?1:0;diff=ids.length>1&&q.has('diff')
 render()
}
function save(push=false,offset=0){
 if(ids.length<2)diff=false
 history[push?'pushState':'replaceState']({},'',ids.length?'#cars='+ids.join(',')+(mode===2?'&options':mode===1?'&filled':'')+(diff?'&diff':''):location.pathname)
 modal.close();render();if(ids.length)document.querySelector('.scroll').scrollLeft=offset
}
function grid(){
 return '<div class="grid">'+models.map(m=>{
 const list=of(m),n=list.length
 return `<button class="model" data-model="${m}"><strong>${m}</strong><span class="go">${arrow}</span>${photo(m)}<span class="bottom"><b>от ${money(list[0].price)}</b><small>${n} ${n<5?'версии':'версий'}</small></span></button>`
 }).join('')+'</div>'
}
function show(html,wide=false){
 modal.className=wide?'wide':''
 modal.innerHTML='<button data-close class="close" aria-label="Закрыть">'+cross+'</button>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function pick(i){slot=i;show('<h2 id="modalTitle">Выберите модель</h2>'+grid(),true)}
function trims(m){
 show(`<button class="link" data-models>${back} Все модели</button><h2 id="modalTitle">HAVAL ${m}</h2><p>Выберите комплектацию</p>`+of(m).map(c=>{
 let chosen=ids.includes(c.id)
 return `<button data-id="${c.id}" class="trim" ${chosen?'disabled':''}><span>${c.grade}<small>${c.sub}</small></span><b>${chosen?(ids[slot]===c.id?'Выбрано':'В сравнении'):money(c.price)}</b>${arrow}</button>`
 }).join('')+source(m))
}
function source(m){return `<a class="source" href="${of(m)[0].url}" target="_blank" rel="noopener">Прайс-лист ${m} ↗</a>`}
const modes=['Все строки','По выбранным','Только опции']
const unknown=x=>['Н/д','Не указано'].includes(x),empty=x=>unknown(x)||x==='Нет'
const optionalPoer=new Set('Рейлинги|Тонировка задних стёкол|Электроскладывание зеркал|Дуга безопасности кузова пикапа|Складная подножка заднего борта|Задние фонари|Обивка сидений|Электропривод сиденья водителя|Электропривод сиденья пассажира|Вентиляция сидений|Подрулевые лепестки|Автозатемнение салонного зеркала|Выбор режимов движения|Декоративная подсветка салона|Отделка руля|Складывание заднего ряда|Автодоводчики стёкол|Подсветка зеркал в козырьках|Футляр для очков|Задний подлокотник|Центральный подголовник второго ряда по прайсу|Воздуховоды заднего ряда|Электронный джойстик КПП по перечню|Электронный стояночный тормоз с AutoHold|Камеры|Передние парктроники|Круиз-контроль|Контроль слепых зон|Автоматическое торможение|Удержание в полосе|Боковые подушки безопасности|Шторки безопасности|Помощь при выезде с парковки задним ходом|Предупреждение при открывании дверей|Предупреждение о фронтальном столкновении|Фронтальные подушки безопасности|Распознавание дорожных знаков|Помощь при опережении крупного транспорта|Удержание по центру полосы|Помощь при движении на малой скорости|Распознавание пешеходов и велосипедистов|Предупреждение об ударе сзади|Торможение при выезде с парковки|Экран приборной панели|Динамики|Беспроводная зарядка 50 Вт|USB в зеркале для регистратора|Автокоррекция громкости по скорости|USB сзади|Колёсные диски|Регулировки кресла водителя|Регулировки кресла пассажира'.split('|'))
const poerNote='* В таблице POER эти позиции отмечены как опциональные. Состав и стоимость уточняйте по конкретному автомобилю.'
const gwmNote='Для GWM Connection проверьте наличие модуля T-Box и условия подписки.'
const rules={
 'Камеры':['Нет','Задняя','360°','540°'],'Круиз-контроль':['Обычный','Адаптивный'],
 'Обогрев лобового стекла':['Нет','Зона щёток','Есть'],'Вентиляция сидений':['Нет','Водитель','Передние'],
 'Автодоводчики стёкол':['Водитель','4 двери'],'Привод':['2WD','4WD'],'Передние фары':['Галоген','LED'],'Задние фонари':['Галоген','LED']
}
function score(k,x){
 if(unknown(x))return null
 if(x==='Нет')return 0
 if(k==='Привод')return x.startsWith('4WD')?2:1
 if(rules[k])return rules[k].indexOf(x)+1
 if(x==='Опция')return 0.5
 if(x==='Есть')return 1
 if(/^(Снаряженная масса|Полная масса|Экологический класс|Минимальное октановое|Размер шин|Грузовая платформа|Углы|Двигатель|Коробка)/.test(k))return null
 if(/^\d+([,.]\d+)?(″| зоны?| направления)?$/.test(x))return parseFloat(x.replace(',','.'))*(/расход|Разгон/.test(k)?-1:1)
 return null
}
function compareRow(name,values){
 const different=new Set(values.filter(x=>!unknown(x))).size>1
 const points=values.map(x=>score(name,x)),known=points.filter(x=>x!=null)
 const high=Math.max(...known),low=Math.min(...known)
 return {different,cells:values.map((x,i)=>{
 let cls='',p=points[i]
 if(different&&p!=null&&high>low)cls=p===high?'win':p===low?'loss':''
 const star=!empty(x)&&cars[ids[i]].model==='POER'&&optionalPoer.has(name)
 return '<td class="'+cls+'">'+(unknown(x)?'<span class="no">'+x+'</span>':x==='Есть'?'✓ Есть':x)+(star?'*':'')+'</td>'
 }).join('')}
}
function full(c){
 let list=(title,rows)=>rows.length?'<h3>'+title+'</h3><ul>'+rows.map(v=>'<li>'+v+'</li>').join('')+'</ul>':''
 show(`<h2 id="modalTitle">${c.model} · ${c.grade}</h2><p>${c.sub} · ${money(c.price)}<br>Прайс от ${c.date}</p>${source(c.model)}<a class="source" target="_blank" rel="noopener" href="${c.page}">HAVAL.ru ↗</a><div class="equipment">${list('Оснащение комплектации',c.items)}${c.model==='POER'?'<p>'+poerNote+'</p>':''}${list('Опционально',c.extra)}${list('Общее оснащение модели',c.base)}${c.model!=='POER'?'<p>'+gwmNote+'</p>':''}</div>`)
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
 <div class="paper">${modes[mode]}${diff?' · Только различия':''} · Строк: ${shown} · ${new Date().toLocaleDateString('ru-RU')}</div>
 <div class="scroll" tabindex="0"><table style="--n:${n}"><thead><tr><th><button data-home>${back} Модели</button><div class="nav"><button data-shift="-1" aria-label="Влево">${back}</button><button data-shift="1" aria-label="Вправо">${arrow}</button></div><div class="paper">Характеристики и оснащение</div></th>${list.map((c,i)=>`<th scope="col"><button data-edit="${i}" aria-label="Изменить ${c.model} ${c.grade}">${photo(c.model)}<strong>${c.model} ${down}</strong>${c.grade}<small>${c.sub}</small><b>${money(c.price)}</b></button><div class="paper"><strong>${c.model} · ${c.grade}</strong><br>${c.sub}<br><b>${money(c.price)}</b><br>Прайс ${c.date}</div><button data-list="${c.id}">Весь список ↗</button><button class="remove" data-remove="${i}" aria-label="Убрать ${c.model}">${cross}</button></th>`).join('')}</tr></thead><tbody>${content||'<tr><th colspan="'+(n+1)+'">Различий нет</th></tr>'}</tbody></table></div>
 <aside>Цены по прайсам HAVAL.ru без скидок. Не является публичной офертой. «Нет» - недоступно, «Не указано» и «Н/д» - нет подтверждения в прайсе. ${sources.includes('POER')?poerNote:''} ${sources.some(m=>m!=='POER')?gwmNote:''}<br>${sources.map(source).join(' ')}</aside>`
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
 if(b.id==='info')show('<h2 id="modalTitle">Цены и источники</h2><p>Указаны максимальные цены перепродажи из прайс-листов HAVAL CITY за 2026 год. Скидки и дополнительное оборудование не учтены. Цена и наличие требуют подтверждения у дилера.</p><p>«По выбранным» скрывает строки без данных или доступных опций у всех выбранных версий. «Только опции» также убирает технические характеристики. Жирным отмечены различия. Цвет показывает сравнимые преимущества и недостатки. В каждом столбце доступен перечень из прайса. Состав конкретного автомобиля уточняйте по VIN.</p>'+models.map(source).join(''))
 if('close'in d)modal.close()
 if('models'in d)ids.length?pick(slot):modal.close()
 if('add'in d)pick(ids.length)
 if('edit'in d){slot=+d.edit;trims(cars[ids[slot]].model)}
 if(d.model)trims(d.model)
 if('id'in d){const first=!ids.length,add=slot===ids.length;ids[slot]=+d.id;save(first,add?1e5:sc.scrollLeft);if(first)window.scrollTo(0,0)}
 if('remove'in d){ids.splice(+d.remove,1);save(false,sc.scrollLeft)}
 if('home'in d){ids=[];save(true);window.scrollTo(0,0)}
 if(d.shift)sc.scrollBy({left:+d.shift*sc.querySelector('thead th:nth-child(2)').offsetWidth,behavior:'smooth'})
})
root.onchange=e=>{diff=e.target.checked;save(false,root.querySelector('.scroll').scrollLeft);document.getElementById(e.target.id).focus({preventScroll:true})}
window.onpopstate=load;load()

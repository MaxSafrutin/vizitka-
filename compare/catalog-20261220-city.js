// Stable ids preserve links to previous comparisons. Match options by their HAVAL row labels.
const originalCount=cars.length
// Only CITY vehicles can anchor a comparison. PRO occupies the same slot as other makes.
const local=c=>c.brand==='HAVAL'
const haval=c=>local(c)||c.brand==='HAVAL PRO'
for(const c of additions)if(c.model==='H3')c.brand='HAVAL PRO'
for(const c of cars)c.brand='HAVAL'
const existing=new Map(Object.values(groups).flatMap(rows=>Object.entries(rows)))
const more={}
for(const c of additions){
 if(c.id!==cars.length)throw Error('Нарушена нумерация каталога')
 cars.push(c)
 for(const name of Object.keys(c.values)){
  if(existing.has(name))continue
  const arr=Array(originalCount).fill('Не указано')
  const target=/^Количество (мест|дверей)/.test(name)?Object.values(groups)[1]:more
  target[name]=arr
  existing.set(name,arr)
 }
}
groups['Дополнительное оснащение']=more
for(const [name,arr] of existing){
 for(const car of additions)arr.push(car.values[name]??(Object.values(groups).slice(0,2).some(rows=>name in rows)?'Н/д':'Не указано'))
}
for(let i=0;i<originalCount;i++){
 const val=k=>existing.get(k)[i]
 more['Телематические сервисы'][i]=val('GWM Connection')==='Есть'?'GWM Connection':val('GWM Connection')
 more['Беспроводная зарядка смартфона'][i]=val('Беспроводная зарядка 50 Вт')==='Есть'?'Есть':'Не указано'
}
const display=c=>local(c)?c.model:c.brand+' '+(c.title||c.model)
const label=c=>c.brand
const normalize=seq=>{
 const clean=[...new Set(seq)].filter(i=>Number.isInteger(i)&&cars[i])
 const main=clean.filter(i=>local(cars[i])).slice(0,6)
 const other=clean.find(i=>!local(cars[i]))
 return main.length&&main.length<6&&other!==undefined?[...main,other]:main
}
const allowed=(seq,slot)=>{const rest=seq.filter((_,i)=>i!==slot);return rest.length>0&&rest.every(i=>local(cars[i]))}
// For cross-brand comparisons show the declared power only when specified.
const charging='Беспроводная зарядка смартфона'
for (const c of cars) {
 if(existing.get('Беспроводная зарядка 50 Вт')[c.id]==='Есть')more[charging][c.id]='50 Вт'
}

// M6 MY26, 14.08.2026. Preserve unknowns when another price list omits a feature.
{
 const m6=c=>c.model==='M6'
 const spec=Object.values(groups)[0]
 function row(section,key,resolve){
  section=Object.values(groups).find(g=>Object.hasOwn(g,key))||section
  const values=section[key]??cars.map(()=>section===spec?'Н/д':'Не указано')
  for(const c of cars.filter(local)){
   if(!['Н/д','Не указано'].includes(values[c.id]))continue
   const value=resolve(c,[...c.base,...c.items].join('\n').toLowerCase().replaceAll('ё','е'))
   if(value)values[c.id]=value
  }
  section[key]=values
  existing.set(key,values)
 }
 // The first page of each brochure groups variants by engine and drive.
 const powerBands=[
  [0,2,105,'5600-6000','2000-4400'],[3,5,110,'5500-6000','1500-3600'],
  [6,7,105,'5600-6000','1800-4400'],[8,9,110,'5500-6000','1500-3600'],
  [10,12,147,'6000','1700-3600'],[13,14,170,'6000','1700-4000'],
  [15,17,147,'6000','1700-3600'],[18,18,160,'5500','1800-3600'],
  [19,19,120,'3600','1400-2600'],[20,21,160,'5500','1800-3600'],[22,22,135,'3600','1500-2500']
 ]
 ;['Максимальная мощность, кВт','Обороты максимальной мощности, об/мин','Обороты максимального момента, об/мин'].forEach((key,i)=>{
  row(spec,key,c=>local(c)&&String(powerBands.find(([a,b])=>c.id>=a&&c.id<=b)[i+2]))
 })
 const poer=c=>c.model==='POER'
 const family=c=>['F7','F7x','DARGO'].includes(c.model)
 row(spec,'Конструкция задней подвески',c=>local(c)&&(poer(c)?'Зависимая, рессорная':family(c)?'Независимая, рычажная':c.id<3?'Полузависимая, торсионная балка':'Независимая, многорычажная'))
 row(spec,'Задние амортизаторы',c=>local(c)&&'Гидравлические телескопические')
 row(spec,'Стабилизатор передней подвески',c=>local(c)&&'Есть')
 row(spec,'Стабилизатор задней подвески',c=>family(c)&&'Есть')
 row(spec,'Тип сцепления робота',c=>local(c)&&existing.get('Коробка передач')[c.id]==='7DCT'&&'Двойное мокрое')
 row(spec,'Передние вентилируемые тормоза',c=>(m6(c)||poer(c))&&'Есть')
 row(spec,'Задние вентилируемые тормоза',c=>poer(c)&&'Есть')
 row(spec,'Расположение цилиндров',c=>poer(c)&&'4 в ряд')
 row(spec,'Тип автоматической коробки',c=>poer(c)&&c.id>=20&&'Гидромеханическая с ручным режимом')
 row(Object.values(groups)[1],'Количество мест по прайсу',c=>poer(c)&&'5')
 row(Object.values(groups)[1],'Колея спереди и сзади, мм',c=>poer(c)&&(c.id<20?'1580 / 1580':'1608 / 1608'))
 row(more,'Дисковые тормоза спереди и сзади',c=>poer(c)&&'Есть')
 row(more,'Решётка радиатора',c=>c.model==='JOLION'&&'Чёрная')
 row(more,'Спойлер',c=>c.model==='JOLION'&&'Есть')
 row(more,'Обогрев стекла в зоне щёток',c=>poer(c)&&'Есть')
 row(more,'Удобная посадка водителя',c=>family(c)&&existing.get('Память сиденья водителя')[c.id])
 row(more,'Режимы движения по прайсу',c=>{
  if(!local(c)||existing.get('Выбор режимов движения')[c.id]!=='Есть')return
  const base='Стандарт, эко, спорт'
  if(m6(c)||poer(c))return base
  if(c.model==='DARGO')return base+', снег, грязь, песок, гравий/трава, ухабы'
  return base+', снег'+(c.id>=10?', песок, бездорожье':'')
 })
 for(const c of cars.filter(local)){
  c.url='prices/'+(m6(c)?'m6':c.model)+'-2026.pdf'
  if(m6(c))for(const k of ['Электропривод сиденья водителя','Электропривод сиденья пассажира'])existing.get(k)[c.id]='Нет'
 }
 for(const [name,pattern] of Object.entries({
  'Мультифункциональный руль':/мультифункциональный руль/,
  'Два смарт-ключа по прайсу':/2 смарт-ключа/,
  'Охлаждение беспроводной зарядки':/беспроводн.+заряд.+охлажден/,
  'Передние стеклоподъёмники с защитой от защемления':/защиты от защемления и доводчиком всех 4|4 дверях и функцией антизажима|автодоводчики стекол 4 дверей с функцией антизажима/,
  'Память положения наружных зеркал':/память сиденья водителя .+зеркал/,
  'USB Type-C спереди':/спереди .+type-c/,
  'USB Type-C сзади':/сзади .+type-c/,
  'Камера с динамической разметкой':/камер[^\n]*[cс] динамической разметкой/,
  'Задние электростеклоподъёмники':/электростеклоподъемники (4 дверей|передних и задних дверей)|передние и задние электростеклоподъемники/,
  'Кнопка запуска двигателя':/кнопка запуска двигателя|запуск двигателя с кнопки|запуск двигателя кнопкой/,
  'Электрорегулировка наружных зеркал':/боковые электрозеркала|электрорегулировка, электрическое складывание зеркал|электрорегулировка (наружных |боковых )?зеркал заднего вида/,
  'Дисковые тормоза спереди и сзади':/дисковые передние и задние тормоза|передние и задние дисковые тормоза/,
  'Дисплей бортового компьютера':/дисплей бортового компьютера/,
  'Солнцезащитные козырьки водителя и пассажира':/солнцезащитные козырьки водителя и пассажира/,
  'Хромированные вставки на ручках дверей':/ручки дверей с хромированными вставками/,
  'Антизажим водительского стекла':/автодоводчи.+антизажима|защиты от защемления и доводчиком всех 4/,
  'Сдвижной подлокотник с вещевым отделением':/подлокотник, сдвижной, с вещевым отделением/
 }))row(more,name,(c,s)=>pattern.test(s)&&'Есть')
 row(more,'Решётка радиатора',c=>m6(c)&&'Чёрная')
 row(more,'Цвета кузова по прайсу',c=>m6(c)&&'Чёрный, серый, белый')
 row(more,'Цвет салона по прайсу',c=>m6(c)&&'Чёрный')

 for(const c of cars.filter(m6)){

  c.notice='С даты первой продажи управление замками и мониторинг статусов через GWM Connection доступны без доплаты 3 года, запуск двигателя, климат и другие дистанционные функции - 3 месяца. Лимит 100 МБ в месяц. Состав функций уточняйте по VIN.'
 }
}

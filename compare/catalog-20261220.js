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

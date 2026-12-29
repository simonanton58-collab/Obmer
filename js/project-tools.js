/* Stored layer definitions, service symbols and finish schedule. */
(function(root){
 'use strict';
 const layers={walls:'Стены',openings:'Проёмы',dimensions:'Размеры',furniture:'Мебель',furnitureDimensions:'Размеры мебели',electrical:'Электрика',engineeringDimensions:'Привязки инженерии',plumbing:'Вода и канализация',heating259:'Водяной тёплый пол',ventilation:'Вентиляция',ceilings:'Высоты потолков',rooms:'Помещения',routes:'Инженерные трассы',network250:'Связи инженерных групп',measures230:'Контрольные размеры',structures230:'Балка / короб / выступ',sections230:'Линии разрезов',floor240:'Уровни пола'};
 const services={socket:['Розетка','Р','electrical',300],switch:['Выключатель','В','electrical',900],light:['Светильник','С','electrical',2700],panel:['Электрощит','Щ','electrical',1500],power:['Силовой вывод','СВ','electrical',300],data:['Слаботочная точка','СЛ','electrical',300],tv:['ТВ-розетка','TV','electrical',300],wire:['Электровывод','Э','electrical',300],cold:['Холодная вода','ХВС','plumbing',500],hot:['Горячая вода','ГВС','plumbing',500],drain:['Канализация','К','plumbing',100],waterEntry:['Узел ввода воды','УВ','plumbing',500],collector:['Коллектор','КЛ','plumbing',500],vent:['Вентиляция','ВТ','ventilation',2300]};
 const kind=e=>services[e.kind]?e.kind:'socket', visible=(plan,key)=>['walls','openings','dimensions','rooms'].includes(key);
 const furnitureLayer=o=>o?.k==='heatcollector'?'heating259':o?.k==='electricalboard'?'electrical':['installation','waterentry','collector','bath','shower','wc','sink','washer','radiator'].includes(o?.k)?'plumbing':'furniture';
 function finishes(rooms){const out=new Map();for(const r of rooms)for(const [key,name,qty] of [['floor','Пол',r.area],['wall','Стены',r.walls],['ceiling','Потолок',r.area+(r.dropArea||0)]]){const material=String(r.meta?.finish?.[key]||'Не задан').trim()||'Не задан',id=key+'\u0000'+material;const row=out.get(id)||{key,name,material,area:0};row.area+=qty;out.set(id,row)}return [...out.values()]}
 const api={layers,services,kind,visible,furnitureLayer,finishes};if(typeof module!=='undefined')module.exports=api;else root.OBMERProject=api;
})(typeof globalThis!=='undefined'?globalThis:this);


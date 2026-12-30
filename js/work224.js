/* OBMER 22.2/22.4 — material purchase schedule and reusable project defaults. */
const materialCategories224={floor:'Пол',wall:'Стены',ceiling:'Потолок',plinth:'Плинтус',route:'Трассы',point:'Инженерные точки',equipment:'Оборудование'};
function materialRows224(plans=P().rooms.map(r=>r.s)){
 const original=s,map=new Map(),add=(category,name,qty,unit)=>{if(!Number.isFinite(qty)||qty<=1e-8)return;name=String(name||'Не задан').trim()||'Не задан';const key=JSON.stringify([category,name,unit]),r=map.get(key)||{key,category,name,unit,qty:0};r.qty+=qty;map.set(key,r)};
 try{for(const p of plans){s=p;const model=roomModel(p),rooms=model.rooms,remain=new Map(rooms.map(r=>[r,Math.max(0,r.walls)]));
  for(const r of rooms){const finish=floorQuantities289(r,p);add('floor',r.meta?.finish?.floor,finish.base,'м²');for(const v of finish.assigned)add('floor',v.q.name,v.area,'м²');add('ceiling',r.meta?.finish?.ceiling,r.area+(r.dropArea||0),'м²')}
  // Explicit wall finish rectangles replace, rather than duplicate, the
  // underlying room finish. Each clipped cell is allocated to its adjacent room.
  if(p.wallFinishes?.length)for(const e of elevationEntries()){const zones=wallZones21(e.i,e.inner,e.side);if(!zones.length)continue;const d=elevationData(e.i,e.inner,e.side),face=face21(e.i,e.inner,e.side);if(!d||!face)continue;
   for(const {q} of zones)for(const cell of finishCells21(q,d)){const area=(cell.b-cell.a)*(cell.hi-cell.lo)/1e6,x=(cell.a+cell.b)/2,pt=[face.a[0]+face.u[0]*x+face.n[0]*2,face.a[1]+face.u[1]*x+face.n[1]*2],r=rooms.find(r=>OBMERCeilings.inRoom(r,pt));add('wall',q.material,area,'м²');if(r)remain.set(r,Math.max(0,remain.get(r)-area));else{let left=area;for(const [r,v] of remain){const take=Math.min(v,left);remain.set(r,v-take);left-=take;if(left<=1e-8)break}}}
  }
  for(const [r,qty] of remain)add('wall',r.meta?.finish?.wall,qty,'м²');
  add('plinth','Плинтус',model.total.plinth,'м');
  for(const r of p.routes||[])add('route',(routeTypes[r.kind]?.[0]||r.kind)+(r.diameter?' Ø'+r.diameter+' мм':''),routeLength21(r)/1000,'м');
  for(const r of heatLoops259(p)){const h=heatGeometry259(r,p);if(h)add('route','Труба тёплого пола'+(r.diameter?' Ø'+r.diameter+' мм':''),h.total/1000,'м')}
  for(const {o,d} of ceilingGeometry279(p)){if(d){const name=(o.group==='light'?lightingKinds279:ceilingKinds279)[o.kind];if(d.L)add('equipment',name+' · '+o.width+' мм',d.L/1000,'м');else add('equipment',name+' · '+o.width+' мм',1,'шт.')}}
  for(const a of acBasketRows())add('equipment','Корзина кондиционера '+Math.round(a.width)+' × '+a.e.depth+' мм',1,'шт.');
  for(const r of engineeringRows(p))add('point',serviceName(r),1,'шт.');
  for(const f of p.f||[])add('equipment',furnitureName22(f),1,'шт.');
 }}finally{s=original}
 return [...map.values()];
}
function materialPurchase224(row,rules=P().materialRules||{}){
 const custom=rules[row.key],reserve=custom?.reserve??(row.unit==='м²'?10:row.unit==='м'?(row.category==='plinth'?(db.res??5):5):0),pack=custom?.pack??(row.category==='plinth'?(db.plank||2500)/1000:0),target=row.qty*(1+reserve/100),rounded=row.unit==='шт.'?Math.ceil(target-1e-9):Math.ceil(target*100-1e-8)/100,count=pack>0?Math.ceil(target/pack-1e-9):null;
 return {...row,reserve,pack,need:rounded,count,buy:count===null?rounded:count*pack};
}
function setMaterialRule224(row,reserve,pack){
 if(!row||!Number.isFinite(reserve)||reserve<0||reserve>100||!Number.isFinite(pack)||pack<0||pack>100000||row.unit==='шт.'&&pack!==0&&!Number.isInteger(pack))return false;
 (P().materialRules||={})[row.key]={reserve,pack};save();return true;
}
function materialsTable224(plans=P().rooms.map(r=>r.s),edit=false){
 const rows=materialRows224(plans).map(r=>materialPurchase224(r));const fmt=(v,u)=>u==='шт.'?String(Math.round(v)):v.toFixed(2);
 if(!rows.length)return '<p>Нет измеренных объёмов.</p>';
 return '<div class="zone-table"><table><tr><th>Материал</th><th>Нетто</th><th>Запас</th><th>К закупке</th><th>Упаковок / планок</th></tr>'+rows.map((r,i)=>'<tr><td>'+esc(materialCategories224[r.category])+' · '+esc(r.name)+(edit?'<br><button data-mat224="'+i+'">Настроить</button>':'')+'</td><td>'+fmt(r.qty,r.unit)+' '+r.unit+'</td><td>'+r.reserve+' %</td><td>'+fmt(r.buy,r.unit)+' '+r.unit+'</td><td>'+(r.count===null?'—':r.count+' × '+fmt(r.pack,r.unit))+'</td></tr>').join('')+'</table></div><small>Площади участков отделки заменяют базовую отделку стен. Запас и упаковку можно изменить. Расчёт закупки предварительный, без учёта конкретной схемы раскроя.</small>';
}
function materialsDialog224(){
 const rows=materialRows224();show('<b>Ведомость материалов</b>'+materialsTable224(undefined,true)+'<div class="row"><button id="matCsv224">CSV</button><button id="matBack224">Назад</button></div>');
 $('matBack224').onclick=summary;$('matCsv224').onclick=()=>{const csv=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"',data=[['Раздел','Материал','Единица','Нетто','Запас %','Ёмкость упаковки','Упаковок','К закупке'],...rows.map(r=>{const m=materialPurchase224(r);return [materialCategories224[m.category],m.name,m.unit,+m.qty.toFixed(3),m.reserve,m.pack,m.count??'',+m.buy.toFixed(3)]})];saveFile('\uFEFF'+data.map(r=>r.map(csv).join(';')).join('\r\n'),'materials.csv','text/csv')};
 dlg.querySelectorAll('[data-mat224]').forEach(b=>b.onclick=()=>materialRuleDialog224(rows[+b.dataset.mat224]));
}
function materialRuleDialog224(row){
 if(!row)return;const q=materialPurchase224(row);show('<b>'+esc(q.name)+'</b><p>Нетто '+q.qty.toFixed(2)+' '+q.unit+'</p>'+num('matReserve224',q.reserve,'Запас, %')+num('matPack224',q.pack||'','Количество в одной упаковке, '+q.unit+' (пусто — без упаковки)')+'<button id="matSave224">Сохранить</button><button id="matCancel224">Назад</button>');
 $('matCancel224').onclick=materialsDialog224;$('matSave224').onclick=()=>{if(!setMaterialRule224(row,+$('matReserve224').value,+$('matPack224').value))return alert('Проверьте запас и размер упаковки.');materialsDialog224()};
}
/* Settings affect newly created geometry only. Templates contain no project data. */
function standardDefaults224(){return {h:2700,t:200,innerT:100,serviceHeights:Object.fromEntries(Object.entries(OBMERProject.services).map(([k,v])=>[k,v[3]]))}}
function projectDefaults224(project=P()){const d=standardDefaults224(),p=project.defaults||{};return {...d,...p,serviceHeights:{...d.serviceHeights,...p.serviceHeights}}}
function serviceHeight224(kind,base){return P().defaults?.serviceHeights?.[kind]??base}
function emptyPlan224(defaults=projectDefaults224()){return {p:[],closed:false,m:[],h:defaults.h,t:defaults.t}}
function validDefaults224(d){return d&&Number.isFinite(d.h)&&d.h>=100&&d.h<=20000&&Number.isFinite(d.t)&&d.t>=0&&d.t<=2000&&Number.isFinite(d.innerT)&&d.innerT>=1&&d.innerT<=2000&&Object.entries(d.serviceHeights||{}).every(([k,h])=>Object.hasOwn(OBMERProject.services,k)&&Number.isFinite(h)&&h>=0&&h<=20000)}
function saveDefaults224(d){if(!validDefaults224(d))return false;P().defaults=JSON.parse(JSON.stringify(d));if(!s.p.length&&!s.x.length&&!s.f.length){s.h=d.h;s.t=d.t;s.tw=[]}save();draw();return true}
function templates224(){return db.projectTemplates||=[]}
function saveTemplate224(name,d,symbols=P().symbols){
 if(!name.trim()||name.length>80||!validDefaults224(d))return false;
 const a=templates224(),v={name:name.trim(),defaults:JSON.parse(JSON.stringify(d)),...(symbols?{symbols:JSON.parse(JSON.stringify(symbols))}:{})},i=a.findIndex(t=>t.name===v.name);if(i>=0)a[i]=v;else a.push(v);save();return true;
}
function createProject224(name,template=null){
 const defaults=template?.defaults||standardDefaults224(),p=obj(name,emptyPlan224(defaults));p.defaults=JSON.parse(JSON.stringify(defaults));if(template?.symbols)p.symbols=JSON.parse(JSON.stringify(template.symbols));db.list.push(p);go(db.list.length-1,0);return p;
}
function newProjectDialog224(){
 const templates=templates224();show('<b>Новый объект</b><label>Название<input id="newName224" maxlength="80"></label><label>Шаблон<select id="newTemplate224"><option value="-1">Стандартный</option>'+templates.map((t,i)=>'<option value="'+i+'">'+esc(t.name)+'</option>').join('')+'</select></label><div class="row"><button id="newCreate224">Создать</button><button id="newCancel224">Назад</button></div>');
 $('newCancel224').onclick=projects;$('newCreate224').onclick=()=>{const name=$('newName224').value.trim();if(!name)return alert('Укажите название.');createProject224(name,templates[+$('newTemplate224').value]);dlg.close()};
}
function defaultsDialog224(){
 const d=projectDefaults224();show('<b>Настройки нового замеров</b><p>Только для новых планов, стен и инженерных точек. Существующая геометрия не меняется.</p>'+num('defH224',d.h,'Высота потолка, мм')+num('defT224',d.t,'Толщина наружных стен, мм')+num('defI224',d.innerT,'Толщина простенков, мм')+'<h3>Высоты инженерных точек от пола</h3>'+Object.entries(OBMERProject.services).map(([k,v])=>num('def224'+k,d.serviceHeights[k],v[0]+', мм')).join('')+'<button id="defSave224">Сохранить настройки</button><label>Название шаблона<input id="defName224" maxlength="80" placeholder="Например: Новостройка"></label><button id="defTemplate224">Сохранить как шаблон</button><button id="defList224">Управление шаблонами</button><button id="defBack224">Назад</button>');
 const read=()=>({h:+$('defH224').value,t:+$('defT224').value,innerT:+$('defI224').value,serviceHeights:Object.fromEntries(Object.keys(OBMERProject.services).map(k=>[k,+$('def224'+k).value]))});
 $('defSave224').onclick=()=>{if(!saveDefaults224(read()))return alert('Проверьте высоты и толщины.');dlg.close()};$('defTemplate224').onclick=()=>{const d=read();if(!saveTemplate224($('defName224').value,d))return alert('Укажите название и корректные размеры.');templatesDialog224()};$('defList224').onclick=templatesDialog224;$('defBack224').onclick=projects;
}
function templatesDialog224(){
 const a=templates224();show('<b>Шаблоны проектов</b>'+a.map((t,i)=>'<div class="library-entry"><b>'+esc(t.name)+'</b><small>H '+t.defaults.h+' · стены '+t.defaults.t+' · простенки '+t.defaults.innerT+' мм</small><div class="row"><button data-template224="'+i+'">Применить настройки</button><button data-delete224="'+i+'">Удалить</button></div></div>').join('')+'<button id="tplBack224">Назад</button>');
 $('tplBack224').onclick=defaultsDialog224;dlg.querySelectorAll('[data-template224]').forEach(b=>b.onclick=()=>{const t=a[+b.dataset.template224];if(!t)return;if(!saveDefaults224(t.defaults))return;if(t.symbols)P().symbols=JSON.parse(JSON.stringify(t.symbols));save();draw();defaultsDialog224()});dlg.querySelectorAll('[data-delete224]').forEach(b=>b.onclick=()=>{a.splice(+b.dataset.delete224,1);save();templatesDialog224()});
}

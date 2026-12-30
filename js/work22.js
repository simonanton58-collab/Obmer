/* OBMER 22: project-specific symbols, reusable equipment and measured openings. */
const symbolShapes22={square:'Квадрат',circle:'Круг',diamond:'Ромб',triangle:'Треугольник'};
function symbol22(e){
 const k=OBMERProject.kind(e),base=OBMERProject.services[k],o=P().symbols?.[k]||{},locked=k==='cold'||k==='hot',col=k==='cold'?'#1976d2':k==='hot'?'#d32f2f':k==='drain'?'#65717c':base[2]==='electrical'?'#c58a16':base[2]==='plumbing'?'#158ca1':'#17967b';
 return {abbr:o.abbr||base[1],label:o.label||base[0],color:!locked&&/^#[0-9a-f]{6}$/i.test(o.color||'')?o.color:col,shape:Object.hasOwn(symbolShapes22,o.shape)?o.shape:base[2]==='plumbing'?'circle':'square',locked};
}
function symbolPath22(shape,x,y,r){
 if(shape==='diamond')return [[x,y-r],[x+r,y],[x,y+r],[x-r,y]];
 if(shape==='triangle')return [[x,y-r],[x+r,y+r],[x-r,y+r]];
 return [[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]];
}
function symbolCanvas22(shape,x,y,r){g.beginPath();if(shape==='circle')g.arc(x,y,r,0,Math.PI*2);else{symbolPath22(shape,x,y,r).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()}}
function symbolSvg22(shape,x,y,r,attrs=''){
 return shape==='circle'?'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+attrs+'/>':shape==='square'?'<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+(r*2)+'" height="'+(r*2)+'" '+attrs+'/>':'<polygon points="'+symbolPath22(shape,x,y,r).map(p=>p.join(',')).join(' ')+'" '+attrs+'/>';
}
function setSymbol22(k,o){
 if(!Object.hasOwn(OBMERProject.services,k)||!o.abbr.trim()||o.abbr.length>6||!o.label.trim()||o.label.length>80||!Object.hasOwn(symbolShapes22,o.shape)||!/^#[0-9a-f]{6}$/i.test(o.color))return false;
 (P().symbols||={})[k]={abbr:o.abbr.trim(),label:o.label.trim(),shape:o.shape,color:k==='cold'?'#1976d2':k==='hot'?'#d32f2f':o.color};save();return true;
}
function symbolsDialog22(){
 show('<b>Условные обозначения проекта</b><p>Настройки действуют на всех планах объекта, развёртках и легендах PDF.</p>'+Object.keys(OBMERProject.services).map(k=>{const q=symbol22({kind:k});return '<button data-symbol22="'+k+'" style="text-align:left"><span style="color:'+q.color+'">'+esc(q.abbr)+'</span> — '+esc(q.label)+'</button>'}).join('')+'<button id="symReset">Стандартные обозначения</button><button id="symBack">Назад</button>');
 $('symBack').onclick=()=>engineeringDialog();$('symReset').onclick=()=>{delete P().symbols;save();draw();symbolsDialog22()};dlg.querySelectorAll('[data-symbol22]').forEach(b=>b.onclick=()=>symbolEdit22(b.dataset.symbol22));
}
function symbolEdit22(k){
 const q=symbol22({kind:k});show('<b>'+esc(OBMERProject.services[k][0])+'</b><label>Обозначение<input id="symAbbr" maxlength="6" value="'+esc(q.abbr)+'"></label><label>Расшифровка в легенде<input id="symLabel" maxlength="80" value="'+esc(q.label)+'"></label><label>Форма<select id="symShape">'+Object.entries(symbolShapes22).map(([v,n])=>'<option value="'+v+'" '+(q.shape===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Цвет<input id="symColor" type="color" value="'+q.color+'" '+(q.locked?'disabled':'')+'></label>'+(q.locked?'<small>Цвет ХВС/ГВС фиксирован.</small>':'')+'<div class="row"><button id="symSave">Сохранить</button><button id="symDefault">Сбросить</button></div><button id="symCancel">Назад</button>');
 $('symSave').onclick=()=>{if(!setSymbol22(k,{abbr:$('symAbbr').value,label:$('symLabel').value,shape:$('symShape').value,color:$('symColor').value}))return alert('Проверьте обозначение, подпись и цвет.');draw();symbolsDialog22()};$('symDefault').onclick=()=>{if(P().symbols)delete P().symbols[k];save();draw();symbolsDialog22()};$('symCancel').onclick=symbolsDialog22;
}
function legend22(rows,kind){
 const kinds=[...new Set(rows.map(r=>OBMERProject.kind(r)))];if(!kinds.length)return '';
 return '<div class="album-legend">'+kinds.map(k=>{const q=symbol22({kind:k});return '<span class="album-legend-item" style="color:'+q.color+'"><svg viewBox="0 0 20 20" width="12" height="12">'+symbolSvg22(q.shape,10,10,7,'fill="none" stroke="currentColor" stroke-width="2"')+'</svg><b>'+esc(q.abbr)+'</b> '+esc(q.label)+'</span>'}).join('')+'<small>H — высота центра от чистого пола'+(kind==='electrical'?' · пунктир — кабель':'')+'</small></div>';
}
/* Saved library entries are copied into a placed object, not shared by reference. */
function furnitureName22(o){return o.name||FURN[o.k]?.[0]||'Предмет'}
function library22(){return db.objectLibrary||=[]}
function placeLibraryObject22(p){
 dlg.close();resetDraft();xm=dm=null;s.layers={...s.layers,furniture:true};snapshot();const {name,k,w,d,h,z0,m,note}=p;
 s.f.push({k,name,w,d,h,z0:z0||0,m:m||'',note:note||'',...(p.composite250?{composite250:JSON.parse(JSON.stringify(p.composite250))}:{}),x:Math.round((c.clientWidth/2-ox)/z/10)*10,y:Math.round((c.clientHeight/2-oy)/z/10)*10,r:0});fpick(s.f.length-1)
}
function libraryDialog22(){
 show('<b>Моя библиотека оборудования</b><button id="libAdd">+ Новый объект</button>'+library22().map((p,i)=>'<div class="library-entry"><b>'+esc(p.name)+'</b><small>'+p.w+' × '+p.d+' × '+p.h+' мм · H '+(p.z0||0)+'</small><div class="row"><button data-lib-use="'+i+'">Добавить на план</button><button data-lib-edit="'+i+'">Изменить</button></div></div>').join('')+'<button id="libBack">Назад</button>');
 $('libAdd').onclick=()=>libraryEdit22();$('libBack').onclick=()=>$('mebel').click();dlg.querySelectorAll('[data-lib-use]').forEach(b=>b.onclick=()=>{const p=library22()[+b.dataset.libUse];if(p)placeLibraryObject22(p)});dlg.querySelectorAll('[data-lib-edit]').forEach(b=>b.onclick=()=>libraryEdit22(+b.dataset.libEdit));
}
function saveLibrary22(p,index=-1){
 if(!p.name.trim()||p.name.length>80||!Object.hasOwn(FURN,p.k)&&p.k!=='custom'||![p.w,p.d,p.h].every(v=>Number.isFinite(v)&&v>=50&&v<=10000)||!Number.isFinite(p.z0)||p.z0<0||p.z0>20000)return false;
 const a=library22(),q={name:p.name.trim(),k:p.k,w:p.w,d:p.d,h:p.h,z0:p.z0,m:Object.hasOwn(MATS,p.m)?p.m:'',note:String(p.note||'').slice(0,200),...(p.composite250&&validComposite250(p.composite250)?{composite250:JSON.parse(JSON.stringify(p.composite250))}:{})};
 if(index>=0&&a[index])a[index]=q;else a.push(q);save();return true;
}
function libraryEdit22(index=-1,from=null){
 const p=from||library22()[index]||{name:'',k:'custom',w:600,d:400,h:800,z0:0,m:'',note:''};
 show('<b>'+(index>=0?'Изменить шаблон':'Новый объект')+'</b><label>Название<input id="libName" maxlength="80" value="'+esc(p.name||furnitureName22(p))+'"></label><label>Основная форма<select id="libKind"><option value="custom">Прямоугольный объект</option>'+Object.entries(FURN).map(([k,v])=>'<option value="'+k+'" '+(p.k===k?'selected':'')+'>'+esc(v[0])+'</option>').join('')+'</select></label>'+num('libW',p.w,'Ширина, мм')+num('libD',p.d,'Глубина, мм')+num('libH',p.h,'Высота, мм')+num('libZ',p.z0||0,'Низ от пола, мм')+'<label id="libColor257">Цвет мебели<select id="libM">'+furnitureColorOptions257()+'</select></label><label>Примечание<input id="libNote" maxlength="200" value="'+esc(p.note||'')+'"></label><div class="row"><button id="libSave">Сохранить в библиотеку</button>'+(index>=0?'<button id="libDelete">Удалить шаблон</button>':'')+'</div><button id="libCancel">Назад</button>');
 const back=()=>{if(from){dlg.close();draw()}else libraryDialog22()};$('libCancel').onclick=back;
 $('libM').value=p.m||'';const syncColor=()=>{$('libColor257').hidden=!furnitureColorAllowed257({k:$('libKind').value,composite250:p.k===$('libKind').value?p.composite250:null})};syncColor();
 $('libKind').onchange=()=>{syncColor();const q=FURN[$('libKind').value];if(q){$('libW').value=q[1];$('libD').value=q[2];$('libH').value=q[3];$('libZ').value=OBMEREquipment.elevation[$('libKind').value]||0}};
 $('libSave').onclick=()=>{const o={name:$('libName').value,k:$('libKind').value,w:+$('libW').value,d:+$('libD').value,h:+$('libH').value,z0:+$('libZ').value,m:$('libM').value,note:$('libNote').value,...(p.composite250&&p.k===$('libKind').value?{composite250:p.composite250}:{})};if(!saveLibrary22(o,index))return alert('Проверьте название и размеры.');back()};
 if(index>=0)$('libDelete').onclick=()=>{library22().splice(index,1);save();libraryDialog22()};
}
/* Dimensions are in mm. Blank entries mean not measured, not zero. */
const openingKeys22=['depth','left','right','top','bottom','qLeft','qRight','qTop','qDepth','boardLen','boardDepth','boardHeight','projection'];
function openingRecord22(inner,i,j){return inner?s.x[i]?.o?.[j]:s.o[i]}
function openingMeasurements22(inner,i,j){const o=openingRecord22(inner,i,j);return inner?o?.[4]||{}:o?.detail||{}}
function saveOpeningMeasurements22(inner,i,j,values){
 const o=openingRecord22(inner,i,j);if(!o)return false;const result={};for(const k of openingKeys22){const v=values[k];if(v==null||v==='')continue;if(!Number.isFinite(Number(v))||Number(v)<0||Number(v)>20000)return false;result[k]=Number(v)}
 snapshot();if(inner){o[2]??=Math.min(2100,s.h);o[3]??=null;o[4]=result}else o.detail=result;draw();return true;
}
function openingDetailDialog22(inner,i,j,back=()=>{dlg.close();draw()}){
 const o=openingRecord22(inner,i,j);if(!o)return;const window=!inner&&o.t==='w',v=openingMeasurements22(inner,i,j),nominal=inner?s.x[i].t:s.tw[o.w]??s.t,field=(k,label)=>num('od22'+k,v[k]??'',label+', мм'),board=window?'Подоконник':'Порог';
 show('<b>Детальные замеры · '+(window?'Окно':'Дверь')+'</b><p>'+esc(inner?wallCode(i,true)+' · Перегородка '+(i+1):wallTitle(o.w))+' · '+(inner?o[1]:o.wd)+' × '+(inner?(o[2]??2100):OH(o))+' мм</p><p>Толщина стены '+nominal+' мм. Пустое поле — размер не измерен.</p>'+field('depth','Глубина проёма')+'<h3>Откосы</h3>'+field('left','Со стороны начала стены')+field('right','Со стороны конца стены')+field('top','Верхний')+(window?field('bottom','Нижний'):'')+'<h3>Четверти</h3>'+field('qLeft','Начало')+field('qRight','Конец')+field('qTop','Верх')+field('qDepth','Глубина четверти')+'<h3>'+board+'</h3>'+field('boardLen','Длина')+field('boardDepth','Глубина')+field('boardHeight','Толщина / высота')+field('projection','Выступ')+'<div class="row"><button id="od22Save">Сохранить</button><button id="od22Back">Назад</button></div>');
 $('od22Back').onclick=back;$('od22Save').onclick=()=>{const data={...v};for(const k of openingKeys22)if(k!=='bottom'||window)data[k]=$('od22'+k).value;if(!saveOpeningMeasurements22(inner,i,j,data))return alert('Введите положительные размеры или оставьте поле пустым.');back()};
}
function openingMetric22(detail,nominal,wd,h,door){
 const depth=detail?.depth??nominal,left=detail?.left??depth,right=detail?.right??depth,top=detail?.top??depth,bottom=door?0:detail?.bottom??depth;
 return {depth,reveal:(h*(left+right)+wd*(top+bottom))/1e6};
}
function openingDetailsTable22(plan,edit=false){
 const rows=openingSchedule(plan).filter(r=>r.detail&&Object.keys(r.detail).length);if(!rows.length)return '';
 const fmt=v=>v==null?'—':String(v),join=(d,keys)=>keys.map(k=>fmt(d[k])).join(' / ');
 return '<div class="zone-table"><table><tr><th>Проём</th><th>Глубина, мм</th><th>Откосы Н/К/В/низ</th><th>Четверть Н/К/В/гл.</th><th>Подоконник / порог Д×Г×В / выступ</th></tr>'+rows.map(r=>'<tr><td>'+esc(r.type)+' · '+esc(r.wall)+' · '+r.off+'</td><td>'+fmt(r.detail.depth)+'</td><td>'+join(r.detail,['left','right','top','bottom'])+'</td><td>'+join(r.detail,['qLeft','qRight','qTop','qDepth'])+'</td><td>'+join(r.detail,['boardLen','boardDepth','boardHeight','projection'])+'</td></tr>').join('')+'</table></div><small>Н/К — начало / конец стены, В — верх; размеры в мм. Неизмеренные откосы для расчёта площади принимаются по глубине проёма или толщине стены.</small>';
}

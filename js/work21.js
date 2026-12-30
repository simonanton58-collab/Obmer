/* OBMER 21 — wall editing, finish takeoff and measured service routes. */
const routeTypes={cable:['Электрокабель','#b5821c','electrical'],lowCable:['Слаботочный кабель','#278e8c','lowVoltage289'],cold:['Холодная вода','#1976d2','plumbing'],hot:['Горячая вода','#d32f2f','plumbing'],drain:['Канализация','#696a78','plumbing']};
const finishColors=['#c5af89','#84babc','#9caec9','#bca0bd','#b8be91','#d4a08b'];
const clamp21=(v,a,b)=>Math.max(a,Math.min(b,v));
const height21=(d,x)=>d.segments.find(v=>x>=v.from-.01&&x<=v.to+.01)?.h||s.h;
function elevationHeight21(d){return Math.max(s.h,...d.segments.map(v=>v.h),...d.opens.map(o=>o.sill+o.ht),...d.sv.map(e=>e.h))}
function face21(i,inner,side){return engineeringFaces().find(f=>f.wall===i&&f.location===(inner?'inner':'wall')&&(!inner||f.side===side))}
function placeElevationService(i,inner,side,kind,x,h,extra={}){
 const f=face21(i,inner,side),d=elevationData(i,inner,side);if(!f||!d||!OBMERProject.services[kind]||!Number.isFinite(x)||!Number.isFinite(h)||x<0||x>f.L||h<0||h>height21(d,x))return 'Точка должна находиться на поверхности стены.';
 snapshot();const e={kind,x:Math.round(f.from+x),y:Math.round(h),...extra};if(inner){e.side=side;(s.x[i].services||=[]).push(e)}else{e.w=i;s.e.push(e)}draw();return '';
}
function moveElevationService(r,x,h){
 const e=serviceStorage(r)?.[r.i],f=r.face;if(!e||!f||!Number.isFinite(x)||!Number.isFinite(h))return false;
 const d=elevationData(f.wall,f.location==='inner',f.side),rows=plumbingRows258(r);if(plumbingNode258(rows)){const dx=Math.round(x-r.offset),dh=Math.round(h-r.h),points=rows.map(q=>({offset:q.offset+dx,h:q.h+dh}));if(!plumbingFits258(f,points))return false;snapshot();rows.forEach((q,i)=>{const a=serviceStorage(q)[q.i];a.x=f.from+points[i].offset;a.y=points[i].h});draw();return true}x=clamp21(Math.round(x),0,f.L);h=clamp21(Math.round(h),0,height21(d,x));snapshot();e.x=Math.round(f.from+x);e.y=h;draw();return true;
}
function elevationOpeningEdit(i,inner,side,index){
 const arr=inner?s.x[i]?.o:s.o,o=arr?.[index];if(!o)return openWallElevation(i,inner,side);
 const d=elevationData(i,inner,side),f=face21(i,inner,side),offset=inner?o[0]-f.from:o.off,width=inner?o[1]:o.wd,h=inner?(o[2]??Math.min(2100,s.h)):OH(o),sill=inner?0:OS(o);
 show('<b>Проём · '+wallTitle(i,inner,side)+'</b>'+num('evOff',Math.round(offset),'От начала грани, мм')+num('evWd',width,'Ширина, мм')+num('evHt',h,'Высота, мм')+(inner?'':num('evSill',sill,'От пола, мм'))+'<div class="row"><button id="evSaveOpening">Сохранить</button><button id="evDelOpening">Удалить проём</button></div><button id="evDetail22">Детальные замеры</button><button id="evOpeningBack">Назад</button>');
 const back=()=>openWallElevation(i,inner,side);$('evOpeningBack').onclick=back;$('evDetail22').onclick=()=>openingDetailDialog22(inner,inner?i:index,inner?index:undefined,()=>elevationOpeningEdit(i,inner,side,index));
 $('evDelOpening').onclick=()=>{snapshot();arr.splice(index,1);doorSelected=null;os=-1;s.dimOffsets={};draw();back()};
 $('evSaveOpening').onclick=()=>{const off=+$('evOff').value,wd=+$('evWd').value,ht=+$('evHt').value,base=inner?0:+$('evSill').value,axis=off+(inner?f.from:0),L=inner?len(s.x[i].a,s.x[i].b):d.L,others=inner?arr.filter(v=>v!==o).map(v=>({off:v[0],wd:v[1]})):arr.filter(v=>v!==o&&v.w===i);
  if(off<0||off+wd>d.L+.01||!OBMERCore.validOpening({off:axis,wd,ht,sill:base},L,s.h,others))return alert('Проём не помещается на стене или пересекает соседний.');snapshot();if(inner){o[0]=axis;o[1]=wd;o[2]=ht}else Object.assign(o,{off:axis,wd,ht,sill:base});draw();back()};
}
function elevationServiceEdit21(r,back){
 if(!r)return;serviceEdit(r.location,r.i,r.wall,back);
}
function elevationControls21(i,inner,side,d){
 const opts=serviceOptions('socket');return '<div class="row"><button id="evAddPoint">+ Инженерная точка</button><button id="evFinish">Отделка стены</button></div><div id="evAddForm" hidden><label>Тип<select id="evKind">'+opts+'</select></label>'+serviceFields('ev','socket')+'<button id="evPickPoint">Указать центр на стене</button></div><p class="ev-instruction">Тап по точке или размеру — редактирование. Перетащите точку для перемещения.</p>'+wallFinishTable21(i,inner,side,d);
}
function bindElevation21(i,inner,side){
 const d=elevationData(i,inner,side),svg=dlg.querySelector('svg');if(!d||!svg)return;
 const H=elevationHeight21(d),back=()=>openWallElevation(i,inner,side);let addMode=false,gesture=null;
 $('evAddPoint').onclick=()=>{$('evAddForm').hidden=!$('evAddForm').hidden};
 $('evKind').onchange=()=>{$('evDiamBox').hidden=serviceSpec({kind:$('evKind').value})[2]!=='plumbing'};
 $('evPickPoint').onclick=()=>{addMode=true;$('evPickPoint').textContent='Коснитесь нужного места на стене';svg.style.cursor='crosshair'};
 $('evFinish').onclick=()=>wallFinishDialog21(i,inner,side);
 dlg.querySelectorAll('[data-finish21]').forEach(b=>b.onclick=()=>wallFinishDialog21(i,inner,side,+b.dataset.finish21));
 const pos=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const v=p.matrixTransform(svg.getScreenCTM().inverse());return [v.x,H-v.y]};
 svg.style.touchAction='none';
 svg.onpointerdown=e=>{
  const p=pos(e),node=e.target.closest?.('[data-point21]'),r=node?serviceRow(node.dataset.point21):null,opening=e.target.closest?.('[data-opening21]');
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,p,r,node,opening,moved:false};svg.setPointerCapture?.(e.pointerId);
 };
 svg.onpointermove=e=>{const t=gesture;if(!t||t.id!==e.pointerId||addMode||!t.r?.face||t.node?.tagName?.toLowerCase()==='text')return;const p=pos(e);if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<5&&!t.moved)return;t.moved=true;t.node.setAttribute('transform','translate('+(p[0]-t.p[0])+' '+(t.p[1]-p[1])+')')};
 svg.onpointercancel=()=>{if(gesture?.moved)gesture.node.removeAttribute('transform');gesture=null};
 svg.onpointerup=e=>{const t=gesture;if(!t||t.id!==e.pointerId)return;gesture=null;const p=pos(e);
  if(addMode){const kind=$('evKind').value,extra=serviceExtra('ev',kind);if(!extra)return alert('Укажите корректный диаметр.');const err=placeElevationService(i,inner,side,kind,p[0],p[1],extra);if(err)return alert(err);return back()}
  if(t.moved){moveElevationService(t.r,t.r.offset+p[0]-t.p[0],t.r.h+p[1]-t.p[1]);return back()}
  if(t.r)return elevationServiceEdit21(t.r,back);if(t.opening)return elevationOpeningEdit(i,inner,side,+t.opening.dataset.opening21);
 };
}
/* Finish zones are wall-local rectangles. Area is clipped to actual ceiling and
   openings, including partially intersecting windows and doors. */
function finishRef21(i,inner,side){ensureWallIds();return {wallId:inner?s.x[i]?.wallId:s.wallIds[i],inner:!!inner,side:inner?side:1}}
function wallZones21(i,inner,side){
 const ref=finishRef21(i,inner,side);return (s.wallFinishes||[]).map((q,i)=>({q,i})).filter(({q})=>q.wallId===ref.wallId&&q.inner===ref.inner&&q.side===ref.side);
}
function finishCells21(q,d){
 const cells=[];for(const seg of d.segments){const a=Math.max(0,seg.from,q.a),b=Math.min(d.L,seg.to,q.b),lo=Math.max(0,q.lo),hi=Math.min(seg.h,q.hi);if(b<=a||hi<=lo)continue;
  const opens=d.opens.filter(o=>o.off<b&&o.off+o.wd>a&&o.sill<hi&&o.sill+o.ht>lo),xs=[a,b,...opens.flatMap(o=>[clamp21(o.off,a,b),clamp21(o.off+o.wd,a,b)])].sort((a,b)=>a-b),ys=[lo,hi,...opens.flatMap(o=>[clamp21(o.sill,lo,hi),clamp21(o.sill+o.ht,lo,hi)])].sort((a,b)=>a-b);
  for(let j=1;j<xs.length;j++)for(let k=1;k<ys.length;k++){const x0=xs[j-1],x1=xs[j],y0=ys[k-1],y1=ys[k],x=(x0+x1)/2,y=(y0+y1)/2;if(x1>x0&&y1>y0&&!opens.some(o=>x>o.off&&x<o.off+o.wd&&y>o.sill&&y<o.sill+o.ht))cells.push({a:x0,b:x1,lo:y0,hi:y1})}
 }return cells;
}
const finishArea21=(q,d)=>finishCells21(q,d).reduce((sum,c)=>sum+(c.b-c.a)*(c.hi-c.lo)/1e6,0);
function finishRects21(i,inner,side,d,H){return wallZones21(i,inner,side).map(({q,i})=>finishCells21(q,d).map(c=>'<rect x="'+c.a+'" y="'+(H-c.hi)+'" width="'+(c.b-c.a)+'" height="'+(c.hi-c.lo)+'" fill="'+finishColors[i%finishColors.length]+'" fill-opacity=".42" stroke="none" pointer-events="none"/>').join('')).join('')}
function wallFinishTable21(i,inner,side,d=elevationData(i,inner,side),edit=true){
 if(!d)return '';const zones=wallZones21(i,inner,side);if(!zones.length)return '';return '<h3>Отделка поверхности</h3><div class="zone-table"><table><tr><th>Материал</th><th>Нетто, м²</th></tr>'+zones.map(({q,i})=>'<tr><td>'+esc(q.material)+(edit?'<button data-finish21="'+i+'">Изменить</button>':'')+'</td><td>'+finishArea21(q,d).toFixed(2)+'</td></tr>').join('')+'</table></div>'
}
function saveWallFinish21(i,inner,side,q,index=-1){
 const d=elevationData(i,inner,side),ref=finishRef21(i,inner,side);
 if(!d||!ref.wallId||!q.material.trim()||![q.a,q.b,q.lo,q.hi].every(Number.isFinite)||q.a<0||q.b>d.L+.01||q.b<=q.a||q.lo<0||q.hi<=q.lo||q.hi>Math.max(...d.segments.map(v=>v.h)))return 'Проверьте границы и высоту участка.';
 if(wallZones21(i,inner,side).some(v=>v.i!==index&&v.q.a<q.b&&v.q.b>q.a&&v.q.lo<q.hi&&v.q.hi>q.lo))return 'Участки отделки не должны перекрываться.';
 snapshot();s.wallFinishes||=[];const item={...q,...ref};if(index>=0)s.wallFinishes[index]=item;else s.wallFinishes.push(item);draw();return '';
}
function wallFinishDialog21(i,inner,side,index=-1){
 const d=elevationData(i,inner,side);if(!d)return;const q=s.wallFinishes?.[index]||{material:'Покраска',a:0,b:Math.floor(d.L),lo:0,hi:Math.max(...d.segments.map(v=>v.h))};
 show('<b>Отделка · '+wallTitle(i,inner,side)+'</b><label>Материал<input id="wfMat" maxlength="80" value="'+esc(q.material)+'"></label>'+num('wfA',q.a,'Начало от угла, мм')+num('wfB',q.b,'Конец от угла, мм')+num('wfLow',q.lo,'Низ от пола, мм')+num('wfHigh',q.hi,'Верх от пола, мм')+'<p>Площадь будет рассчитана за вычетом проёмов.</p><div class="row"><button id="wfSave">Сохранить участок</button>'+(index>=0?'<button id="wfDelete">Удалить</button>':'')+'</div><button id="wfBack">Назад</button>');
 const back=()=>openWallElevation(i,inner,side);$('wfBack').onclick=back;$('wfSave').onclick=()=>{const err=saveWallFinish21(i,inner,side,{material:$('wfMat').value.trim(),a:+$('wfA').value,b:+$('wfB').value,lo:+$('wfLow').value,hi:+$('wfHigh').value},index);if(err)return alert(err);back()};if(index>=0)$('wfDelete').onclick=()=>{snapshot();s.wallFinishes.splice(index,1);draw();back()};
}
/* Routes are measured polylines, with optional separately measured vertical length. */
function routeLength21(r){return (r.p||[]).slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-r.p[i][0],p[1]-r.p[i][1]),0)+(r.vertical||0)}
function routeName21(r){return (routeTypes[r.kind]?.[0]||r.kind)+(r.diameter?' Ø'+r.diameter+' мм':'')+(r.note?' · '+r.note:'')}
function routesDialog21(){
 const list=s.routes||[];show('<b>Инженерные трассы</b><button id="rtHeat259">Водяной тёплый пол</button><label>Тип<select id="rtKind">'+Object.entries(routeTypes).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')+'</select></label><label id="rtDiamBox" hidden>Диаметр трубы, мм<input id="rtDiam" type="number" inputmode="numeric" min="1"></label>'+num('rtVert',0,'Вертикальные участки суммарно, мм')+'<label>Примечание<input id="rtNote" maxlength="80"></label><button id="rtStart">Начертить трассу на плане</button>'+list.map((r,i)=>'<button data-route21="'+i+'">'+esc(routeName21(r))+' · '+(routeLength21(r)/1000).toFixed(2)+' м</button>').join(''));
 $('rtHeat259').onclick=heatDialog259;$('rtKind').onchange=()=>{$('rtDiamBox').hidden=['cable','lowCable'].includes($('rtKind').value)};$('rtStart').onclick=()=>{const kind=$('rtKind').value,diameter=['cable','lowCable'].includes(kind)||$('rtDiam').value===''?null:+$('rtDiam').value,vertical=+$('rtVert').value;if(!routeTypes[kind]||diameter!==null&&(!Number.isFinite(diameter)||diameter<=0||diameter>2000)||!Number.isFinite(vertical)||vertical<0)return alert('Проверьте размеры.');resetDraft();xm=dm=null;sel=xs=os=fs=dsel=-1;s.layers={...s.layers,routes:true,[routeTypes[kind][2]]:true};tool20={mode:'route',p:[],kind,diameter,vertical,note:$('rtNote').value.trim()};dlg.close();draw('Касайтесь точек трассы. Затем нажмите «Готово».')};
 dlg.querySelectorAll('[data-route21]').forEach(b=>b.onclick=()=>editRoute21(+b.dataset.route21));
}
function editRoute21(i){const r=s.routes?.[i];if(!r)return routesDialog21();show('<b>'+esc(routeName21(r))+'</b><p>Длина: '+(routeLength21(r)/1000).toFixed(2)+' м</p>'+(['cable','lowCable'].includes(r.kind)?'':num('rtD',r.diameter||'','Диаметр, мм'))+num('rtV',r.vertical||0,'Вертикальные участки, мм')+(['cable','lowCable'].includes(r.kind)?'<button id="rtCalc289">Рассчитать подъёмы и спуски</button>':'')+'<label>Примечание<input id="rtN" maxlength="80" value="'+esc(r.note||'')+'"></label><div class="row"><button id="rtSave">Сохранить</button><button id="rtDelete">Удалить трассу</button></div><button id="rtBack">Назад</button>');if($('rtCalc289'))$('rtCalc289').onclick=()=>{const a=prompt('Высота начала, мм','300'),b=prompt('Высота конца, мм','300'),h=prompt('Высота горизонтальной трассы, мм',s.h);if([a,b,h].some(v=>v===null||v.trim()===''))return;const extra=prompt('Дополнительные вертикальные участки, мм','0');if(extra===null||extra.trim()==='')return;const v=cableVertical289(+a,+b,+h,+extra);if(v===null)return alert('Уточните высоты.');$('rtV').value=v};$('rtBack').onclick=routesDialog21;$('rtSave').onclick=()=>{const vertical=+$('rtV').value,diameter=['cable','lowCable'].includes(r.kind)||$('rtD').value===''?null:+$('rtD').value;if(!Number.isFinite(vertical)||vertical<0||diameter!==null&&(!Number.isFinite(diameter)||diameter<=0||diameter>2000))return alert('Проверьте размеры.');snapshot();Object.assign(r,{vertical,diameter,note:$('rtN').value.trim()});draw();routesDialog21()};$('rtDelete').onclick=()=>{snapshot();s.routes.splice(i,1);draw();routesDialog21()}}
function routeTap21(raw){const points=engineeringRows(s).map(r=>r.p),hit=points.map(p=>({p,d:len(p,raw)})).filter(t=>t.d<Math.min(150,16/z)).sort((a,b)=>a.d-b.d)[0];const q=hit?hit.p.slice():raw.map(v=>Math.round(v/10)*10),t=tool20;if(t.p.length>=100)return draw('Не более 100 точек.');if(!t.p.length||len(t.p.at(-1),q)>1)t.p.push(q);draw('Добавьте точку или нажмите «Готово».')}
function finishRoute21(){const t=tool20;if(t?.mode!=='route')return;if(t.p.length<2)return draw('Нужны минимум две точки.');snapshot();(s.routes||=[]).push({kind:t.kind,p:t.p.map(p=>p.slice()),diameter:t.diameter,vertical:t.vertical,note:t.note});tool20=null;draw('Трасса добавлена.')}
function visibleRoutes21(){return layerOn('routes')?(s.routes||[]).filter(r=>layerOn(routeTypes[r.kind]?.[2])):[]}
function paintRoutes21(){g.save();for(const r of [...visibleRoutes21(),...(tool20?.mode==='route'?[tool20]:[])]){if(!r.p.length)continue;g.strokeStyle=routeTypes[r.kind]?.[1]||'#888';g.fillStyle=g.strokeStyle;g.lineWidth=2.5;g.setLineDash(['cable','lowCable'].includes(r.kind)?[6,4]:[]);g.beginPath();r.p.forEach((p,i)=>i?g.lineTo(...scr(p)):g.moveTo(...scr(p)));g.stroke();g.setLineDash([]);if(r===tool20)for(const p of r.p){g.beginPath();g.arc(...scr(p),4,0,Math.PI*2);g.fill()}}g.restore()}
function workTable21(plans=[s]){
 const map=new Map(),add=(section,name,qty,unit)=>{const k=[section,name,unit].join('|'),v=map.get(k)||{section,name,qty:0,unit};v.qty+=qty;map.set(k,v)},original=s;
 try{for(const p of plans){s=p;for(const r of engineeringRows(p))add('Инженерия',serviceName(r),1,'шт.');for(const f of p.f||[])add('Мебель / оборудование',furnitureName22(f),1,'шт.');for(const r of heatLoops259(p)){const h=heatGeometry259(r,p);if(h)add('Тёплый пол','Труба Ø'+r.diameter+' мм',h.total/1000,'м')}for(const r of p.routes||[])add('Трассы',(routeTypes[r.kind]?.[0]||r.kind)+(r.diameter?' Ø'+r.diameter+' мм':''),routeLength21(r)/1000,'м');if(p.wallFinishes?.length)for(const e of elevationEntries()){const d=elevationData(e.i,e.inner,e.side);if(d)for(const {q} of wallZones21(e.i,e.inner,e.side))add('Участки отделки',q.material,finishArea21(q,d),'м²')}}}finally{s=original}
 const rows=[...map.values()];return rows.length?'<div class="zone-table"><table><tr><th>Раздел</th><th>Наименование</th><th>Объём</th></tr>'+rows.map(v=>'<tr><td>'+esc(v.section)+'</td><td>'+esc(v.name)+'</td><td>'+(v.unit==='шт.'?v.qty:v.qty.toFixed(2))+' '+v.unit+'</td></tr>').join('')+'</table></div><small>Участки отделки — отдельно от общей ведомости отделки помещений.</small>':'<p>Нет данных для ведомости работ.</p>';
}

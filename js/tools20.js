/* OBMER v20 UI adapters, independent of the existing drawing tools. */
let tool20=null, serviceHits=[];
const layerOn=k=>OBMERProject.visible(s,k);
const serviceSpec=e=>{const base=OBMERProject.services[OBMERProject.kind(e)];return [base[0],symbol22(e).abbr,base[2],serviceHeight224(OBMERProject.kind(e),base[3])]};
const serviceOptions=(kind='socket')=>Object.entries(OBMERProject.services).map(([k,v])=>'<option value="'+k+'"'+(kind===k?' selected':'')+'>'+v[0]+'</option>').join('');
function ceilingValidation(plan,geometry){if(!(plan.ceilings||[]).length)return null;const m=geometry||OBMERRooms.detect(plan);return m.error||OBMERCeilings.assign(m.rooms,plan.ceilings).error}
function saveCeilingZone(zone,index=-1){
 if(!OBMERCeilings.validZone(zone))return 'Введите высоту 100–20000 мм и простой контур из 3–24 точек (не менее 0,01 м²).';
 const next=(s.ceilings||[]).slice();if(index<0)next.push(zone);else next[index]=zone;
 const err=ceilingValidation({...s,ceilings:next});if(err)return err;
 snapshot();s.ceilings=next;tool20=null;draw('Зона потолка сохранена.');return '';
}
function ceilingTable(model){if(model.error)return '<p>'+esc(model.error)+'</p>';const rows=model.rooms.flatMap(r=>[...(r.baseArea>1e-8?[{name:r.name,h:r.height,area:r.baseArea}]:[]),...(r.ceilingZones||[]).map(z=>({name:r.name+' · зона '+(z.index+1),h:z.h,area:z.area}))]);return '<div class="zone-table"><table><tr><th>Помещение / зона</th><th>Высота, мм</th><th>Площадь, м²</th></tr>'+rows.map(r=>'<tr><td>'+esc(r.name)+'</td><td>'+r.h+(r.ref240?'<br><small>'+esc(refLabel240(r))+'</small>':'')+'</td><td>'+r.area.toFixed(2)+'</td></tr>').join('')+'<tr><th colspan="2">Вертикальные перепады, м²</th><th>'+model.rooms.reduce((t,r)=>t+(r.dropArea||0),0).toFixed(2)+'</th></tr></table></div>'}
function ceilingDialog(){
 const m=roomModel(s);show('<b>Зоны высоты потолка</b>'+ceilingTable(m)+'<label>Высота новой зоны, мм<input id="czh" type="number" inputmode="numeric" min="100" max="20000" value="'+s.h+'"></label><div class="row"><button id="czrect">Прямоугольник</button><button id="czpoly">Контур</button></div>'+(s.ceilings||[]).map((z,i)=>'<div class="row"><span>Зона '+(i+1)+' · H '+z.h+' мм</span><button data-ceil-edit="'+i+'">Изменить</button></div>').join(''));
 function start(mode){const h=Number($('czh').value);if(!s.closed||m.error)return alert('Сначала замкните помещение без ошибок.');if(!Number.isFinite(h)||h<100||h>20000)return alert('Высота от 100 до 20000 мм.');dlg.close();resetDraft();xm=dm=null;sel=dsel=xs=fs=os=-1;s.layers={...s.layers,ceilings:true};tool20={mode,h,p:[]};draw(mode==='rect'?'Укажите два противоположных угла зоны.':'Укажите вершины зоны и нажмите «Готово».')}
 $('czrect').onclick=()=>start('rect');$('czpoly').onclick=()=>start('poly');dlg.querySelectorAll('[data-ceil-edit]').forEach(b=>b.onclick=()=>ceilingEdit(+b.dataset.ceilEdit));
}
function ceilingEdit(i){const v=s.ceilings[i];if(!v)return ceilingDialog();show('<b>Зона '+(i+1)+'</b>'+num('ceh',v.h,'Высота, мм')+'<label>Вершины X, Y в мм (одна пара на строку)<textarea id="cep" rows="5">'+v.p.map(p=>p.join(', ')).join('\n')+'</textarea></label><div class="row"><button id="cesave">Сохранить</button><button id="cedel">Удалить зону</button></div><button id="ceback">Назад</button>');
 $('cesave').onclick=()=>{const p=$('cep').value.trim().split(/\n+/).map(x=>x.trim().split(/[,;\s]+/).map(Number));const err=saveCeilingZone({p,h:Number($('ceh').value)},i);if(err)return alert(err);ceilingDialog()};
 $('cedel').onclick=()=>{snapshot();s.ceilings.splice(i,1);draw();ceilingDialog()};$('ceback').onclick=ceilingDialog;
}
function toolPoint(raw){const rooms=roomModel(s).rooms,limit=Math.min(120,14/z),pts=rooms.flatMap(r=>[r.outer,...r.holes]),rings=pts.concat((s.ceilings||[]).map(v=>v.p));let best=null;
 for(const ring of rings)for(const[a,b] of OBMERCeilings.edges(ring)){const q=OBMERDraft.project(raw,a,b);if(q&&q.d<limit&&(!best||q.d<best.d))best=q;for(const p of[a,b]){const d=Math.hypot(p[0]-raw[0],p[1]-raw[1]);if(d<limit&&(!best||d<best.d+15))best={p,d}}}
 return best?best.p.slice():raw.map(n=>Math.round(n/10)*10);
}
function finishCeilingDraft(){if(!tool20||!['poly','rect'].includes(tool20.mode))return;const p=tool20.p;if(tool20.mode==='rect'&&p.length===2){const [a,b]=p,q=[a,[b[0],a[1]],b,[a[0],b[1]]];const err=saveCeilingZone({p:q,h:tool20.h});if(err){tool20.p.pop();draw(err)}return}const err=saveCeilingZone({p:p.slice(),h:tool20.h});if(err)draw(err)}
function paintCeilings(model){if(!layerOn('ceilings')&&!tool20)return;g.save();g.font='12px system-ui';g.textAlign='center';g.fillStyle='#b78416';g.strokeStyle='#b78416';g.lineWidth=1.5;
 if(layerOn('ceilings'))for(const r of model.rooms)for(const z of r.ceilingZones||[]){g.beginPath();g.moveTo(...scr(z.p[0]));z.p.slice(1).forEach(p=>g.lineTo(...scr(p)));g.closePath();g.globalAlpha=.13;g.fill();g.globalAlpha=1;g.setLineDash([6,4]);g.stroke();g.setLineDash([]);const cells=OBMERCeilings.cells([z.p],p=>OBMERCeilings.inside(p,z.p));const q=cells.sort((a,b)=>b.area-a.area)[0]?.q??z.p,pos=q.reduce((t,p)=>t.map((v,i)=>v+p[i]/q.length),[0,0]);g.fillText('H '+z.h,...scr(pos))}
 if(tool20&&tool20.mode!=='route'&&tool20.p?.length){g.beginPath();g.moveTo(...scr(tool20.p[0]));tool20.p.slice(1).forEach(p=>g.lineTo(...scr(p)));g.stroke();for(const p of tool20.p){g.beginPath();g.arc(...scr(p),4,0,Math.PI*2);g.fill()}}
 g.restore();
}
function layersDialog(){show('<b>Слои плана</b>'+Object.entries(OBMERProject.layers).map(([k,v])=>'<label class="layer-row"><input type="checkbox" data-layer="'+k+'" '+(layerOn(k)?'checked':'')+'>'+v+'</label>').join('')+'<button id="layersall">Показать всё</button>');dlg.querySelectorAll('[data-layer]').forEach(b=>b.onchange=()=>{s.layers={...s.layers,[b.dataset.layer]:b.checked};if(!layerOn('walls'))sel=xs=-1;if(!layerOn('dimensions'))dsel=-1;if(!layerOn('openings'))os=-1;if(!layerOn('furniture'))fs=-1;draw()});$('layersall').onclick=()=>{s.layers={};draw();layersDialog()}}
function finishTable(rooms){const rows=OBMERProject.finishes(rooms);return '<div class="zone-table"><table><tr><th>Поверхность</th><th>Материал</th><th>Площадь, м²</th></tr>'+rows.map(r=>'<tr><td>'+r.name+'</td><td>'+esc(r.material)+'</td><td>'+r.area.toFixed(2)+'</td></tr>').join('')+'</table></div><small>Потолок: горизонтальная площадь и вертикальные перепады; стены: без площади проёмов.</small>'}
function finishDialog(){const model=roomModel(s);show('<b>Ведомость отделки</b>'+finishTable(model.rooms)+'<h3>Участки и объёмы работ</h3>'+workTable21([s])+model.rooms.map(r=>'<button data-finish-room="'+r.index+'">'+esc(r.name)+'</button>').join(''));dlg.querySelectorAll('[data-finish-room]').forEach(b=>b.onclick=()=>roomEditor(+b.dataset.finishRoom))}
// Each point remains individually editable. Points on the same wall face and
// offset share a plan symbol and one horizontal dimension, but retain heights.
function engineeringFaces(plan=s){
 const result=[],W=plan.p.slice(0,plan.closed?plan.p.length:-1).map((a,i)=>[a,plan.p[(i+1)%plan.p.length]]),sg=Math.sign(OBMERCeilings.area(plan.p))||1;
 const add=(a,b,location,wall,side,from=0)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.01)return;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1]*side,u[0]*side];result.push({a,b,L,u,n,location,wall,side,from})};
 W.forEach(([a,b],i)=>add(a,b,'wall',i,sg));
 (plan.x||[]).forEach((w,i)=>{if(w.kind==='column')return;for(const side of [1,-1]){const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);if(L<.01)continue;const q=plan===s?partitionFaceSpan(w,side):{a:rect(w)[side===1?0:3],b:rect(w)[side===1?1:2],from:0};add(q.a,q.b,'inner',i,side,q.from)}});
 return result;
}
function engineeringRows(plan=s){
 if(!(plan.e||[]).length&&!(plan.services||[]).length&&!(plan.x||[]).some(w=>w.services?.length))return [];
 const faces=engineeringFaces(plan),rows=[];
 function append(e,i,f){if(!f)return;const t=Math.max(0,Math.min(f.L,e.x-f.from)),p=at(f.a,f.b,t);rows.push({kind:OBMERProject.kind(e),p,h:e.y,wall:f.wall,offset:t,axisOffset:e.x,i,location:f.location,side:f.side,face:f,diameter:e.diameter,note:e.note,uid250:e.uid250,group251:e.group251})}
 (plan.e||[]).forEach((e,i)=>append(e,i,faces.find(f=>f.location==='wall'&&f.wall===e.w)));
 (plan.x||[]).forEach((w,j)=>(w.services||[]).forEach((e,i)=>append(e,i,faces.find(f=>f.location==='inner'&&f.wall===j&&f.side===e.side))));
 (plan.services||[]).forEach((e,i)=>rows.push({kind:OBMERProject.kind(e),p:e.p,h:referencedService240(plan,e),i,location:'point',uid250:e.uid250,group251:e.group251,diameter:e.diameter,note:e.note,ref240:e.ref240,refMissing240:!!e.ref240&&serviceReferenceHeight240(plan,e.p,e.ref240)===null}));return rows;
}
function serviceGroups(rows){
 const groups=new Map();for(const r of rows){const key=[r.location,r.wall,r.side,Math.round(r.p[0]),Math.round(r.p[1]),serviceSpec(r)[2]].join(':');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}
 return [...groups.values()].map(g=>g.sort((a,b)=>a.h-b.h));
}
// Group dimensions use the actual centre of the first box nearest the reference corner.
// Keep individual symbols at their own coordinates; only the dimension is shared.
function serviceDimensionGroups251(rows,elevation=false){
 const groups=serviceGroups(rows),parent=groups.map((_,i)=>i),root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i},join=(a,b)=>{parent[root(b)]=root(a)},explicit=new Map(),legacy=new Map(),boxKinds=new Set(['socket','switch','power','data','tv','wire']);
 const faceKey=r=>elevation?'elevation':[r.location,r.wall,r.side].join(':'),offset=r=>elevation?r.off:r.offset;
 groups.forEach((g,i)=>{for(const r of g){if(serviceSpec(r)[2]!=='electrical'||!elevation&&!r.face)continue;const face=faceKey(r);if(r.group251){const key=face+':'+r.group251;if(explicit.has(key))join(explicit.get(key),i);else explicit.set(key,i)}else if(boxKinds.has(r.kind)){const key=face+':'+Math.round(r.h),list=legacy.get(key)||[];list.push({i,x:offset(r)});legacy.set(key,list)}}});
 for(const list of legacy.values()){list.sort((a,b)=>a.x-b.x);for(let i=1;i<list.length;i++)if(Math.abs(list[i].x-list[i-1].x-71)<=1)join(list[i-1].i,list[i].i)}
 const out=new Map();groups.forEach((g,i)=>{const k=root(i);if(!out.has(k))out.set(k,[]);out.get(k).push(...g)});return [...out.values()];
}
function serviceAnchor251(rows,L=rows[0]?.face?.L,end=null,elevation=false){if(!rows.length||!Number.isFinite(L))return null;const offset=r=>elevation?r.off:r.offset,sorted=rows.slice().sort((a,b)=>offset(a)-offset(b)||a.h-b.h),first=sorted[0],last=sorted.at(-1),start=offset(first),finish=L-offset(last);end=end||(start<=finish?'start':'end');const r=end==='start'?first:last;return {r,end,value:Math.round(end==='start'?start:finish),offset:offset(r)}}
function serviceStep251(rows,elevation=false){const values=[...new Set(rows.map(r=>Math.round(elevation?r.off:r.offset)).filter(Number.isFinite))].sort((a,b)=>a-b);if(values.length<2)return '';const steps=values.slice(1).map((v,i)=>v-values[i]);return steps.every(v=>v===steps[0])?'шаг '+steps[0]+' мм':'шаг '+steps.join('/')+' мм'}
function serviceNear(r){return r.face?{end:r.offset<=r.face.L/2?'start':'end',value:Math.round(Math.min(r.offset,r.face.L-r.offset))}:null}
function serviceId(r){return [r.location,r.i,r.wall??-1].join(':')}
function serviceRow(id){return engineeringRows(s).find(r=>serviceId(r)===id)}
function serviceName(r){return serviceSpec(r)[0]+(r.diameter?' Ø'+r.diameter+' мм':'')}
function servicePos(r){const near=serviceNear(r);return near?(r.location==='wall'?'Стена ':'Перегородка ')+(r.wall+1)+(r.location==='inner'?' · грань '+(r.side===1?'1':'2'):'')+' · '+near.value+' от '+(near.end==='start'?'начала':'конца'):'X '+Math.round(r.p[0])+' / Y '+Math.round(r.p[1])}
function engineeringTable(plan,edit=false,role=null){const rows=engineeringRows(plan).filter(r=>role==='electric'?['electrical','ventilation'].includes(serviceSpec(r)[2]):role==='plumber'?serviceSpec(r)[2]==='plumbing':true);if(!rows.length)return '<p>Инженерных точек нет.</p>';const positions=new Map();for(const group of serviceDimensionGroups251(rows)){const a=serviceAnchor251(group);if(a&&group.length>1){const step=serviceStep251(group);for(const r of group)positions.set(serviceId(r),r===a.r?servicePos(r)+(step?' · '+step:''):'—')}}return '<div class="zone-table"><table><tr><th>Точка</th><th>Положение, мм</th><th>H, мм</th></tr>'+rows.map(r=>'<tr><td>'+esc(serviceName(r))+(r.note?'<br><small>'+esc(r.note)+'</small>':'')+(edit?'<br><button data-service="'+serviceId(r)+'">Изменить</button>':'')+'</td><td>'+(positions.get(serviceId(r))??servicePos(r))+'</td><td>'+r.h+(r.ref240?'<br><small>'+esc(refLabel240(r))+'</small>':'')+'</td></tr>').join('')+'</table></div>'}
function serviceFields(prefix,kind='socket',diameter='',note=''){return '<label id="'+prefix+'DiamBox" '+(serviceSpec({kind})[2]==='plumbing'?'':'hidden')+'>Диаметр вывода, мм (если известен)<input id="'+prefix+'Diam" type="number" inputmode="numeric" min="1" max="2000" value="'+(diameter??'')+'"></label><label>Примечание<input id="'+prefix+'Note" maxlength="80" value="'+esc(note||'')+'"></label>'}
function serviceExtra(prefix,kind){const v=$(prefix+'Diam').value,d=v===''?null:Number(v);if(serviceSpec({kind})[2]==='plumbing'&&d!==null&&(!Number.isFinite(d)||d<1||d>2000))return null;return {diameter:serviceSpec({kind})[2]==='plumbing'?d:null,note:String($(prefix+'Note').value||'').trim().slice(0,80)}}
function engineeringDialog(filter=''){const opts=Object.entries(OBMERProject.services).filter(([k,v])=>!filter||v[2]===filter),kind=opts[0]?.[0]||'socket';
 show('<b>Инженерные точки</b><button id="svcNetworks250">Группы и схемы подключения</button><button id="svcOver240">Привязка к потолку / конструкции</button><button id="svcSymbols">Условные обозначения</button><div class="row"><button id="svcElec">Электрика</button><button id="svcWater">Сантехника</button><button id="svcAll">Все</button></div><label>Тип<select id="svcKind">'+opts.map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')+'</select></label>'+num('svcH',serviceSpec({kind})[3],'Высота центра от чистого пола, мм')+serviceFields('svc',kind)+'<label>Расположение<select id="svcMode"><option value="single">Одна точка</option><option value="horizontal">Группа горизонтально</option><option value="vertical">Группа вертикально</option></select></label><div class="row" id="svcGroup" hidden>'+num('svcCount',2,'Количество')+num('svcStep',71,'Шаг между центрами, мм')+'</div><button id="svcStart">Указать на плане</button>'+engineeringTable(s,true));
 $('svcNetworks250').onclick=networkDialog250;$('svcOver240').onclick=overheadDialog240;$('svcSymbols').onclick=symbolsDialog22;$('svcElec').onclick=()=>engineeringDialog('electrical');$('svcWater').onclick=()=>engineeringDialog('plumbing');$('svcAll').onclick=()=>engineeringDialog();
 $('svcKind').onchange=()=>{const k=$('svcKind').value;$('svcH').value=serviceSpec({kind:k})[3];$('svcDiamBox').hidden=serviceSpec({kind:k})[2]!=='plumbing'};
 $('svcMode').onchange=()=>{$('svcGroup').hidden=$('svcMode').value==='single'};
 $('svcStart').onclick=()=>{const kind=$('svcKind').value,h=Number($('svcH').value),mode=$('svcMode').value,count=mode==='single'?1:Number($('svcCount').value),step=Number($('svcStep').value),extra=serviceExtra('svc',kind);if(!OBMERProject.services[kind]||!Number.isFinite(h)||h<0||h>20000||!Number.isInteger(count)||count<1||count>20||count>1&&(!Number.isFinite(step)||step<=0)||!extra)return alert('Проверьте высоту, количество, шаг и диаметр.');dlg.close();resetDraft();xm=dm=null;sel=dsel=xs=fs=os=-1;s.layers={...s.layers,[serviceSpec({kind})[2]]:true,engineeringDimensions:true};tool20={mode:'service',kind,h,options:{mode,count,step,...extra}};draw('Нажмите на нужную грань стены или на пол. Для группы укажите центр первой точки.')};
 dlg.querySelectorAll('[data-service]').forEach(b=>b.onclick=()=>{const r=serviceRow(b.dataset.service);if(r)serviceEdit(r.location,r.i,r.wall)});
}
function placeService(kind,h,raw,opt={}){
 if(!OBMERProject.services[kind]||!Number.isFinite(h)||h<0||h>20000||!raw.every(Number.isFinite))return 'Некорректная точка.';
 const count=opt.count??1,step=opt.step??0,mode=opt.mode??'single';if(!Number.isInteger(count)||count<1||count>20||count>1&&(!Number.isFinite(step)||step<=0))return 'Некорректная группа.';
 let best=null;if(kind!=='light')for(const f of engineeringFaces()){const q=OBMERDraft.project(raw,f.a,f.b);if(q&&q.d<Math.min(120,16/z)&&(!best||q.d<best.d))best={...q,f}}
 const group251=serviceSpec({kind})[2]==='electrical'?newWallId():null,points=[];for(let i=0;i<count;i++){const height=h+(mode==='vertical'?i*step:0),shift=mode==='horizontal'?i*step:0,extra={kind,...(group251?{group251}:{}),...(opt.diameter?{diameter:opt.diameter}:{}),...(opt.note?{note:opt.note}:{})};if(height>20000)return 'Группа превышает допустимую высоту.';
  if(best){const x=Math.round(best.t+shift+best.f.from);if(best.t+shift>best.f.L+.01)return 'Группа не помещается на грани стены.';points.push({...extra,x,y:height,...(best.f.location==='inner'?{side:best.f.side}:{w:best.f.wall})})}
  else{const p=[Math.round((raw[0]+shift)/10)*10,Math.round(raw[1]/10)*10];if(!roomModel(s).rooms.some(r=>OBMERCeilings.inRoom(r,p)))return 'Точка должна находиться внутри помещения или на внешней стене.';points.push({...extra,p,h:height})}
 }
 snapshot();if(best){if(best.f.location==='inner'){const w=s.x[best.f.wall];(w.services=w.services||[]).push(...points)}else s.e.push(...points)}else s.services.push(...points);
 tool20=null;draw(points.length>1?'Группа инженерных точек добавлена.':'Инженерная точка добавлена.');return '';
}
function serviceStorage(r){return r.location==='wall'?s.e:r.location==='inner'?s.x[r.wall]?.services:s.services}
function serviceEdit(location,i,wall,back=null){const r=engineeringRows().find(v=>v.location===location&&v.i===i&&(location!=='inner'||v.wall===wall));if(!r)return engineeringDialog();const a=serviceStorage(r),e=a[i],near=serviceNear(r);
 show('<b>Инженерная точка</b>'+(r.ref240?'<p>'+esc(refLabel240(r))+' · сохранение абсолютной отметки снимает высотную привязку.</p>':'')+'<label>Тип<select id="seKind">'+serviceOptions(r.kind)+'</select></label>'+num('seH',r.h,'Высота центра от чистого пола, мм')+(near?'<label>От какого угла<select id="seCorner"><option value="start" '+(near.end==='start'?'selected':'')+'>От начала грани</option><option value="end" '+(near.end==='end'?'selected':'')+'>От конца грани</option></select></label>'+num('seX',near.value,'От угла до центра, мм'):num('seX',r.p[0],'X, мм')+num('seY',r.p[1],'Y, мм'))+serviceFields('se',r.kind,r.diameter,r.note)+'<div class="row"><button id="seSave">Сохранить</button><button id="seDel">Удалить</button></div><button id="seBack">Назад</button>');
 $('seKind').onchange=()=>{$('seDiamBox').hidden=serviceSpec({kind:$('seKind').value})[2]!=='plumbing'};
 $('seSave').onclick=()=>{const kind=$('seKind').value,h=Number($('seH').value),x=Number($('seX').value),y=Number($('seY').value),extra=serviceExtra('se',kind);if(!OBMERProject.services[kind]||!Number.isFinite(h)||h<0||h>20000||!Number.isFinite(x)||!extra)return alert('Проверьте значения.');if(r.face){if(x<0||x>r.face.L)return alert('Точка за пределами стены.');snapshot();a[i]={...e,...extra,kind,x:r.face.from+($('seCorner').value==='end'?r.face.L-x:x),y:h}}else{if(!Number.isFinite(y)||!roomModel(s).rooms.some(v=>OBMERCeilings.inRoom(v,[x,y])))return alert('Точка за пределами помещения.');snapshot();a[i]={...e,...extra,kind,p:[x,y],h};delete a[i].ref240}draw();if(back)back();else dlg.close()};
 $('seDel').onclick=()=>{snapshot();a.splice(i,1);draw();if(back)back();else dlg.close()};$('seBack').onclick=back||(()=>engineeringDialog());
}
function moveServiceGroup(rows,value,end){const f=rows[0]?.face,anchor=serviceAnchor251(rows,f?.L,end);if(!f||!anchor||!Number.isFinite(value)||value<0||value>f.L)return 'Точка за пределами грани.';const next=end==='end'?f.L-value:value,delta=next-anchor.offset;if(rows.some(r=>r.offset+delta<-.01||r.offset+delta>f.L+.01))return 'Группа не помещается на грани.';snapshot();const id=rows.some(r=>serviceSpec(r)[2]==='electrical')?newWallId():null;for(const r of rows){const e=serviceStorage(r)?.[r.i];if(e){e.x+=delta;if(id)e.group251=id}}draw();return ''}
function serviceGroupDialog(rows){if(!rows?.length)return;if(rows.length===1){const r=rows[0];return serviceEdit(r.location,r.i,r.wall)}const near=serviceAnchor251(rows),step=serviceStep251(rows);show('<b>Группа точек</b>'+(step?'<p>'+esc(step)+' · '+rows.length+' точек</p>':'')+(near?'<label>От какого угла<select id="sgCorner"><option value="start" '+(near.end==='start'?'selected':'')+'>От начала грани</option><option value="end" '+(near.end==='end'?'selected':'')+'>От конца грани</option></select></label>'+num('sgX',near.value,'От угла до центра ближайшей точки, мм')+'<button id="sgMove">Переместить группу</button>':'')+rows.map(r=>'<button data-row="'+serviceId(r)+'">'+esc(serviceName(r))+' · H '+r.h+' мм</button>').join(''));
 if(near){$('sgCorner').onchange=()=>{$('sgX').value=serviceAnchor251(rows,rows[0].face.L,$('sgCorner').value).value};$('sgMove').onclick=()=>{const err=moveServiceGroup(rows,Number($('sgX').value),$('sgCorner').value);if(err)return alert(err);dlg.close()}}dlg.querySelectorAll('[data-row]').forEach(b=>b.onclick=()=>{const r=serviceRow(b.dataset.row);if(r)serviceEdit(r.location,r.i,r.wall)})
}
function serviceColor(r){return symbol22(r).color}
function serviceSymbols(rows){
 const groups=new Map();for(const r of rows){if(!groups.has(r.kind))groups.set(r.kind,[]);groups.get(r.kind).push(r)}
 return [...groups.values()].map(g=>{const q=symbol22(g[0]);return {rows:g,col:q.color,shape:q.shape,text:q.abbr+(g.length>1?'×'+g.length:'')}});
}
// A common frame follows the wall and the true measured centres. At overview
// scale use a readable count badge at the dimension anchor instead of spreading the boxes.
function serviceFrame252(rows,scale=z){const f=rows[0]?.face,allowed=new Set(['socket','switch','power','data','tv','wire']);if(!f||rows.length<2||rows.some(r=>!allowed.has(r.kind)||Math.abs(r.h-rows[0].h)>1))return null;const cells=serviceGroups(rows).sort((a,b)=>a[0].offset-b[0].offset);if(cells.length<2)return null;const xs=cells.map(c=>c[0].offset),steps=xs.slice(1).map((v,i)=>v-xs[i]),pitch=steps.reduce((n,v)=>n+v,0)/steps.length;if(pitch<50||pitch>100||steps.some(v=>Math.abs(v-pitch)>2))return null;
 const anchor=serviceAnchor251(rows),half=pitch/2,compact=pitch*scale<18,at=(x,n)=>[f.a[0]+x*f.u[0]+n*f.n[0],f.a[1]+x*f.u[1]+n*f.n[1]],symbols=serviceSymbols(rows),text=symbols.map(p=>p.text).join('·'),color=symbols[0].col;let outline,dividers=[],labels,normalHalf;
 if(compact){const w=Math.max(24,text.length*6+10)/scale,h=22/scale,[x,y]=anchor.r.p;outline=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];labels=[{p:anchor.r.p,text,col:color}];normalHalf=Math.hypot(w/2,h/2)*scale}
 else{outline=[at(xs[0]-half,-half),at(xs.at(-1)+half,-half),at(xs.at(-1)+half,half),at(xs[0]-half,half)];dividers=xs.slice(1).map((v,i)=>[at((v+xs[i])/2,-half),at((v+xs[i])/2,half)]);labels=cells.map(c=>({p:c[0].p,text:serviceSymbols(c).map(q=>q.text).join('·'),col:serviceColor(c[0])}));normalHalf=half*scale}
 return {outline,dividers,labels,color,compact,anchor:anchor.r,normalHalf,pitch};
}
function serviceHit252(r,p){return r.box?p[0]>=r.box[0]-4&&p[0]<=r.box[2]+4&&p[1]>=r.box[1]-4&&p[1]<=r.box[3]+4:Math.abs(p[0]-r.x)<12&&Math.abs(p[1]-r.y)<12}
function engineeringDims(source=engineeringRows(s).filter(r=>layerOn(serviceSpec(r)[2]))){const out=[];for(const rows of serviceDimensionGroups251(source)){const f=rows[0].face,near=serviceAnchor251(rows);if(!f||!near||near.value<1)continue;const r=near.r;const a=near.end==='start'?f.a:f.b,b=r.p,off=Math.max(28,(serviceFrame252(rows)?.normalHalf||0)+12)/z,shift=p=>[p[0]+f.n[0]*off,p[1]+f.n[1]*off];out.push({id:'eng:'+serviceId(r),kind:'engineering',rows:rows.map(serviceId),a:shift(a),b:shift(b),ea:a,eb:b,value:near.value})}return out}
function paintEngineering(boxes=[],label=null){serviceHits=[];g.save();g.textAlign='center';g.textBaseline='middle';const source=engineeringRows(s).filter(r=>layerOn(serviceSpec(r)[2])),dimGroups=serviceDimensionGroups251(source),memberGroups=new Map(dimGroups.flatMap(rows=>rows.map(r=>[serviceId(r),rows]))),framed=new Set();for(const rows of dimGroups){const frame=serviceFrame252(rows);if(!frame)continue;for(const r of rows)framed.add(serviceId(r));const q=frame.outline.map(scr),xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--panel');g.strokeStyle=frame.color;g.lineWidth=1.5;g.beginPath();q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();g.stroke();for(const [a,b] of frame.dividers){g.beginPath();g.moveTo(...scr(a));g.lineTo(...scr(b));g.stroke()}g.font=Math.max(10,Math.min(16,frame.pitch*z*.55))+'px system-ui';for(const l of frame.labels){g.fillStyle=l.col;g.fillText(l.text,...scr(l.p))}boxes.push(box);const [x,y]=scr(frame.anchor.p);serviceHits.push({...frame.anchor,x,y,box,rows});if(label&&layerOn('dimensions')&&layerOn('engineeringDimensions')){const r=frame.anchor,n=r.face.n,off=(frame.normalHalf+9)/z,p=[r.p[0]+n[0]*off,r.p[1]+n[1]*off];label('H '+r.h+' · '+serviceStep251(rows),[p],frame.color,0)}}
 for(const rows of serviceGroups(source)){if(rows.some(r=>framed.has(serviceId(r))))continue;
 const r=rows[0],spec=serviceSpec(r),[x,y]=scr(r.p),parts=serviceSymbols(rows),plumb=spec[2]==='plumbing',radius=Math.max(plumb?13:11,...parts.map(p=>Math.min(20,p.text.length*2.7+3)));
 g.font=plumb?'10px system-ui':'11px system-ui';
 for(const [i,p] of parts.entries()){const X=x+(i-(parts.length-1)/2)*(radius*2+2);g.strokeStyle=p.col;g.lineWidth=1.5;g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--panel');symbolCanvas22(p.shape,X,y,radius);g.fill();g.stroke();g.fillStyle=p.col;g.fillText(p.text,X,y);boxes.push([X-radius-2,y-radius-2,X+radius+2,y+radius+2]);serviceHits.push({...r,x:X,y,rows:memberGroups.get(serviceId(r))||rows})}
 const dimensionGroup=memberGroups.get(serviceId(r))||rows,anchor=serviceAnchor251(dimensionGroup);if(label&&layerOn('dimensions')&&layerOn('engineeringDimensions')&&(!anchor||rows.includes(anchor.r))){const n=r.face?.n||[0,1],p=[r.p[0]+n[0]*19/z,r.p[1]+n[1]*19/z],text='H '+[...new Set(dimensionGroup.map(v=>v.h))].join('/')+(serviceStep251(dimensionGroup)?' · '+serviceStep251(dimensionGroup):'')+(r.diameter?' Ø'+r.diameter:'');label(text,[p],parts.length===1?parts[0].col:'#65717c',0)}
 }g.restore()}
function paintTools20(){const active=!!tool20;$('tools20').hidden=!active;$('tool20done').hidden=!active||!['poly','route'].includes(tool20.mode);$('tool20undo').hidden=!active||!tool20.p?.length}
function tapTool20(e){const p=xy(e),raw=[(p[0]-ox)/z,(p[1]-oy)/z];if(tool20){if(tool20.mode==='route'){routeTap21(raw);return true}if(tool20.mode==='service'){const err=placeService(tool20.kind,tool20.h,raw,tool20.options);if(err)draw(err);return true}const q=toolPoint(raw);if(tool20.p.length>=24){draw('Не более 24 точек.');return true}if(!tool20.p.length||Math.hypot(...q.map((v,i)=>v-tool20.p[tool20.p.length-1][i]))>1)tool20.p.push(q);if(tool20.mode==='rect'&&tool20.p.length===2)finishCeilingDraft();else draw(tool20.mode==='poly'?'Добавьте вершину или нажмите «Готово».':'Теперь противоположный угол.');return true}
 const r=serviceHits.find(r=>serviceHit252(r,p));if(r&&!xm&&!dm&&!draftAction){serviceGroupDialog(r.rows||[r]);return true}return false}
function initTools20(){$('ceilings').onclick=ceilingDialog;$('layers').onclick=layersDialog;$('engineering').onclick=engineeringDialog;$('finishes').onclick=finishDialog;$('elevations').onclick=elevationsDialog;$('tool20done').onclick=()=>tool20?.mode==='route'?finishRoute21():finishCeilingDraft();$('routes21').onclick=routesDialog21;$('tool20undo').onclick=()=>{tool20?.p?.pop();draw()};$('tool20cancel').onclick=()=>{tool20=null;draw('Построение отменено.')}
 const oldTap=tap;tap=e=>{if(!tapTool20(e))oldTap(e)};
}
function heightSegments(a,b,normal,rooms){const E=rooms.flatMap(r=>[r.outer,...r.holes,...(r.ceilingZones||[]).map(z=>z.p)].flatMap(OBMERCeilings.edges));return OBMERCeilings.split(a,b,E).map(([p,q])=>{const m=[(p[0]+q[0])/2+normal[0]*.05,(p[1]+q[1])/2+normal[1]*.05];return {a:p,b:q,h:OBMERCeilings.heightNear(rooms,m)||s.h}})}
function elevationData(i,inner=false,side=1){
 const rooms=roomModel(s).rooms,outer=walls()[i],w=s.x[i];let a,b,normal,from=0,opens,sv=[];
 if(inner){if(!w)return null;const span=partitionFaceSpan(w,side);a=span.a;b=span.b;from=span.from;const ll=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);normal=[-(w.b[1]-w.a[1])/ll*side,(w.b[0]-w.a[0])/ll*side];opens=doors(w).map(d=>({index:w.o.indexOf(d),off:d[0]-from,wd:d[1],ht:Math.min(d[2]??2100,s.h),sill:0}));sv=engineeringRows(s).filter(e=>e.location==='inner'&&e.wall===i&&e.side===side).map(e=>({...e,off:e.offset}));for(const e of engineeringRows(s).filter(e=>e.location==='point')){const q=OBMERDraft.project(e.p,a,b);if(q&&q.d<50&&(e.p[0]-q.p[0])*normal[0]+(e.p[1]-q.p[1])*normal[1]>=-1)sv.push({...e,off:q.t})}}
 else{if(!outer)return null;[a,b]=outer;const L=Math.hypot(b[0]-a[0],b[1]-a[1]),sg=Math.sign(OBMERCeilings.area(s.p))||1;normal=[-(b[1]-a[1])/L*sg,(b[0]-a[0])/L*sg];opens=s.o.filter(o=>o.w===i).map(o=>({index:s.o.indexOf(o),off:o.off,wd:o.wd,ht:OH(o),sill:OS(o)}));sv=engineeringRows(s).filter(e=>e.location==='wall'&&e.wall===i).map(e=>({...e,off:e.offset}))}
 const L=Math.hypot(b[0]-a[0],b[1]-a[1]),segments=heightSegments(a,b,normal,rooms).map(v=>({from:Math.hypot(v.a[0]-a[0],v.a[1]-a[1]),to:Math.hypot(v.b[0]-a[0],v.b[1]-a[1]),h:v.h}));
 return {L,segments,opens,sv};
}
function elevationDrawing(i,inner=false,side=1,edit=false,options={}){
 const d=elevationData(i,inner,side);if(!d)return '';const objects=options.role240==='electric'||options.role240==='plumber'?[]:elevationItems240(i,inner,side);if(options.role240==='electric'||options.role240==='plumber')d.sv=d.sv.filter(r=>options.role240==='electric'?['electrical','ventilation'].includes(serviceSpec(r)[2]):serviceSpec(r)[2]==='plumbing');const H=Math.max(s.h,...d.segments.map(v=>v.h),...d.opens.map(o=>o.sill+o.ht),...d.sv.map(e=>e.h),...objects.map(v=>v.top)),L=d.L,f=Math.max(L,H)/30,fmt=v=>Math.round(v),T=(x,y,t,attr='',color='currentColor')=>'<text '+attr+' x="'+x+'" y="'+y+'" font-size="'+f+'" text-anchor="middle" fill="'+color+'">'+esc(t)+'</text>';
 const outline='M0 '+H+' '+d.segments.map(v=>'L'+v.from+' '+(H-v.h)+' L'+v.to+' '+(H-v.h)).join(' ')+' L'+L+' '+H+' Z';
 const G=serviceDimensionGroups251(d.sv,true).sort((a,b)=>Math.min(...a.map(v=>v.off))-Math.min(...b.map(v=>v.off)));
 const line=(x,y,X,Y)=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'"/>';
 let lines=d.opens.map(o=>'<rect '+(edit?'data-opening21="'+o.index+'" style="pointer-events:all;cursor:pointer"':'')+' x="'+o.off+'" y="'+(H-o.sill-o.ht)+'" width="'+o.wd+'" height="'+o.ht+'"/>').join(''),text=d.segments.map(v=>T((v.from+v.to)/2,H-v.h-f*.4,'H '+fmt(v.h))).join('')+d.opens.map(o=>T(o.off+o.wd/2,H-o.sill-o.ht/2,fmt(o.wd)+'×'+fmt(o.ht),edit?'data-opening21="'+o.index+'" style="cursor:pointer"':'')).join('');
 let serviceRows='';
 G.forEach((g,k)=>{const anchor=serviceAnchor251(g,L,null,true),x=anchor.offset,corner=anchor.end==='start'?0:L,y=H+f*(1.1+k*.8),distance=anchor.value,step=serviceStep251(g,true);
 if(distance>0){lines+=line(corner,H,corner,y+f*.15)+line(x,H-anchor.r.h,x,y+f*.15)+line(corner,y,x,y);text+=T((x+corner)/2,y-f*.15,fmt(distance)+(step?' · '+step:''),edit?'data-point21="'+serviceId(anchor.r)+'" style="cursor:pointer"':'')}
 const sorted=g.slice().sort((a,b)=>b.h-a.h),seenHeights=new Set();let labelY=-Infinity;
 sorted.forEach((e,j)=>{const Y=H-e.h,elec=serviceSpec(e)[2]==='electrical',radius=elec?35:(e.diameter||60)/2,markerX=e.off,attr=edit?'data-point21="'+serviceId(e)+'" style="pointer-events:all;cursor:grab"':'',hit=edit?'<circle cx="'+markerX+'" cy="'+Y+'" r="'+Math.max(radius,f*.55)+'" fill="transparent" stroke="none"/>':'';
 lines+='<g '+attr+' stroke="'+serviceColor(e)+'">'+symbolSvg22(symbol22(e).shape,markerX,Y,radius)+hit+'</g>';
 if(!seenHeights.has(e.h)){seenHeights.add(e.h);const dir=e.off<L/2?1:-1,tx=e.off+dir*f*2.4,ly=Math.max(Y,labelY+f*1.05),vx=e.off+dir*f*(.45+j*.24);labelY=ly;lines+=line(e.off,Y,vx,Y)+line(vx,Y,vx,H)+line(vx-f*.13,Y,vx+f*.13,Y)+line(vx-f*.13,H,vx+f*.13,H)+line(vx,Y,tx-dir*f*.9,ly);text+=T(tx,ly+f*.15,serviceSpec(e)[1]+' H '+fmt(e.h),edit?'data-point21="'+serviceId(e)+'" style="cursor:pointer"':'',serviceColor(e));}
 serviceRows+='<tr><td>'+esc(serviceName(e))+'</td><td>'+(e===anchor.r?fmt(distance)+' от '+(corner===0?'начала':'конца')+(step?' · '+step:''):'—')+'</td><td>H '+fmt(e.h)+'</td></tr>';
 });
 });const bottom=H+f*(2.5+G.length*.8);text+=T(L/2,bottom,fmt(L)+' мм');
 const table='<div class="zone-table"><table><tr><th>Элемент</th><th>Отступ, мм</th><th>Размер / H, мм</th></tr>'+d.segments.map(v=>'<tr><td>Потолок</td><td>'+fmt(v.from)+'</td><td>'+fmt(v.to-v.from)+' / H '+fmt(v.h)+'</td></tr>').join('')+d.opens.map(o=>'<tr><td>Проём</td><td>'+fmt(o.off)+'</td><td>'+fmt(o.wd)+'×'+fmt(o.ht)+' / низ '+fmt(o.sill)+'</td></tr>').join('')+serviceRows+'</table></div>';
 return '<svg viewBox="'+(-f*4)+' '+(-f*2)+' '+(L+f*8)+' '+(bottom+f*3)+'" width="100%" style="max-height:55vh">'+finishRects21(i,inner,side,d,H)+elevationItemsSvg240(objects,H,f)+'<g fill="none" stroke="currentColor" stroke-width="'+f/9+'"><path d="'+outline+'"/>'+lines+'</g>'+text+'</svg>'+table;
}
function elevationEntries(){return walls().map((w,i)=>({i,inner:false,side:1,name:wallTitle(i)})).concat(s.x.flatMap((w,i)=>w.kind==='column'?[]:[{i,inner:true,side:1,name:wallTitle(i,true,1)},{i,inner:true,side:-1,name:wallTitle(i,true,-1)}]))}
/* Exclude narrow U-turn end caps from printed elevations, not from the
   actual plan, area calculations, photos or the wall editor. */
function isPdfWallEnd(e){
 if(e.inner){const w=s.x[e.i];return !!w&&(w.kind==='end'||len(w.a,w.b)<=Math.max(1,w.t||0)+1)}
 const list=walls(),w=list[e.i];if(!w||!s.closed)return false;
 const a=list[(e.i+list.length-1)%list.length],b=list[(e.i+1)%list.length],L=Math.hypot(w[1][0]-w[0][0],w[1][1]-w[0][1]),A=Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),B=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1]);
 if(!L||!A||!B||Math.min(A,B)<=L)return false;
 const av=[(a[1][0]-a[0][0])/A,(a[1][1]-a[0][1])/A],bv=[(b[1][0]-b[0][0])/B,(b[1][1]-b[0][1])/B],u=[(w[1][0]-w[0][0])/L,(w[1][1]-w[0][1])/L],limit=Math.max(350,1.25*Math.max(s.tw[e.i]??s.t,s.tw[a[2]]??s.t,s.tw[b[2]]??s.t));
 return L<=limit&&av[0]*bv[0]+av[1]*bv[1]<-.96&&Math.abs(u[0]*av[0]+u[1]*av[1])<.2;
}
function pdfElevationEntries(){return elevationEntries().filter(e=>!isPdfWallEnd(e))}
function openWallElevation(i,inner=false,side=1){const d=elevationData(i,inner,side);if(!d)return elevationsDialog();show('<b>'+wallTitle(i,inner,side)+'</b>'+elevationDrawing(i,inner,side,true)+elevationControls21(i,inner,side,d)+wallPhotoPanel(i,inner,side)+'<button id="evback">Назад</button>');bindElevation21(i,inner,side);bindWallPhotos(i,inner,side);$('evback').onclick=elevationsDialog}
function elevationsDialog(){const entries=elevationEntries();show('<b>Развёртки стен</b>'+entries.map((e,i)=>'<button data-elev="'+i+'">'+e.name+'</button>').join(''));dlg.querySelectorAll('[data-elev]').forEach(b=>b.onclick=()=>{const e=entries[+b.dataset.elev];openWallElevation(e.i,e.inner,e.side)})}
/* Split wall rectangles at room/ceiling transitions. Use both long faces:
 * a shared wall rises to the greater of its adjoining ceiling levels. */
function wallHeightPieces(q,rooms,fallback=s.h){
 if(q.length!==4||!rooms.length)return [{q,h:fallback,rooms:[]}];
 const E=rooms.flatMap(r=>[r.outer,...r.holes,...(r.ceilingZones||[]).map(z=>z.p)].flatMap(OBMERCeilings.edges)),ts=[0,1],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 for(const[a,b] of [[q[0],q[1]],[q[3],q[2]]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.01)continue;for(const [p,w]of OBMERCeilings.split(a,b,E))for(const v of[p,w])ts.push(Math.hypot(v[0]-a[0],v[1]-a[1])/L)}
 const T=[...new Set(ts.map(t=>Math.round(t*1e8)/1e8))].sort((a,b)=>a-b),out=[];
 for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i];if(b-a<1e-8)continue;const box=[mix(q[0],q[1],a),mix(q[0],q[1],b),mix(q[3],q[2],b),mix(q[3],q[2],a)],c1=mix(box[0],box[1],.5),c2=mix(box[3],box[2],.5),d=Math.hypot(c1[0]-c2[0],c1[1]-c2[1]),points=d>.001?[c1.map((v,i)=>v+(c1[i]-c2[i])/d*.05),c2.map((v,i)=>v+(c2[i]-c1[i])/d*.05)]:[c1];
 const hit=[];let h=0;for(const p of points)for(const r of rooms)if(OBMERCeilings.inRoom(r,p)){h=Math.max(h,OBMERCeilings.heightAt(r,p));if(!hit.includes(r.index))hit.push(r.index)}
 out.push({q:box,h:h||fallback,rooms:hit});
 }return out.length?out:[{q,h:fallback,rooms:[]}];
}
function prismVisible(b,r){if(!r)return true;if(b.rooms?.includes(r.index))return true;if(b.kind==='wall'&&b.rooms?.length)return false;const p=b.q.reduce((t,v)=>t.map((n,i)=>n+v[i]/b.q.length),[0,0]);if(OBMERCeilings.inRoom(r,p))return true;if(b.kind==='wall'){return b.q.some(p=>[r.outer,...r.holes].some(ring=>OBMERCeilings.edges(ring).some(([a,b])=>OBMERDraft.project(p,a,b)?.d<1)))}return false}


function constraintFor(d){
 if(d.kind==='innerLength')return {kind:'face',i:d.wall,side:d.side||1,value:d.value};
 if(d.kind==='gap')return {kind:'gap',i:d.wallA,j:d.wallB,value:d.value};
 if(d.id?.startsWith('o2:'))return {kind:'outer',i:+d.id.split(':')[1],value:d.value};
 if(d.id?.startsWith('c2:')){
  const start=d.from<1&&d.anchorB,end=d.wallLength-d.to<1&&d.anchorA;
  if(start||end){const q=start||end;return {kind:'offset',i:d.baseWall,j:q.idx,end:q.end,from:start?'start':'end',value:d.value}}
 }

 return null;
}
function constraintValue(q){
 if(q.kind==='outer'){const w=walls()[q.i];return w?len(w[0],w[1]):NaN}
 if(q.kind==='face'){const w=s.x[q.i];return w?partitionFaceSpan(w,q.side).length:NaN}
 if(q.kind==='offset'){const w=walls()[q.i],p=s.x[q.j]?.[q.end],hit=w&&p&&OBMERDraft.project(p,w[0],w[1]);return hit&&hit.d<1.1?(q.from==='start'?hit.t:hit.length-hit.t):NaN}
 const d=innerSegmentDims().find(d=>d.wallA===q.i&&d.wallB===q.j);return d?.value;
}
function lockConflict(){return OBMERLocks.conflict(s.locks, constraintValue)}
const lockMessage='Зафиксированный размер изменится. Сначала снимите фиксацию.';
function geometryOK(){return OBMERCore.validPlanGeometry(s)&&!ceilingValidation(s)&&!lockConflict()&&(!s.closed||(s.x||[]).filter(w=>w.kind==='column').every(w=>rect(w).every(p=>OBMERRooms.contains({outer:s.p,holes:[]},p)||walls().some(([a,b])=>OBMERDraft.project(p,a,b)?.d<1))))}
function lockCurrent(q){if(!q||!OBMERLocks.valid(q))return; snapshot();s.locks=OBMERLocks.toggle(s.locks,q);draw(OBMERLocks.has(s.locks,q)?'Размер зафиксирован.':'Фиксация снята.')}
function outerLock(){const w=walls()[sel];return w&&{kind:'outer',i:sel,value:len(w[0],w[1])}}
function faceLock(){const w=s.x[xs],side=selectedPartitionSide();return w&&{kind:'face',i:xs,side,value:Math.round(partitionFaceSpan(w,side).length)}}
function lockButton(id,q){const b=$(id);b.hidden=!q;b.textContent=OBMERLocks.has(s.locks,q)?'Снять фиксацию':'Фиксировать';b.setAttribute?.('aria-pressed',String(OBMERLocks.has(s.locks,q)))}
$('olock').onclick=()=>lockCurrent(outerLock());$('xlock').onclick=()=>lockCurrent(faceLock());
function lockedTopology(){return (s.locks||[]).some(q=>q.kind!=='outer')}
function locksDialog(){const list=s.locks||[];show('<b>Зафиксированные размеры</b>'+(list.length?list.map((q,i)=>'<div class="row"><span>'+({outer:'Стена',face:'Грань перегородки',gap:'Между перегородками',offset:'От угла'}[q.kind])+' '+(q.i+1)+' · '+q.value+' мм</span><button data-unlock="'+i+'">Снять</button></div>').join(''):'<p>Нет фиксаций. Нажмите на размер и выберите «Фиксировать».</p>'));dlg.querySelectorAll('[data-unlock]').forEach(b=>b.onclick=()=>{snapshot();s.locks.splice(+b.dataset.unlock,1);draw();locksDialog()})}
$('locks').onclick=locksDialog;

let planGeometryCache;
function cachedPlanGeometry(){const key=JSON.stringify([s.p,s.closed,s.x.map(w=>[w.a,w.b,w.t,w.kind,w.o]),s.o,s.t,s.tw,s.wallProfiles240,s.wallIds]);if(planGeometryCache?.key!==key)planGeometryCache={key,fc:faces(),outline:union(solids())};return planGeometryCache}
function draw(msg){
if(!Number.isFinite(z)||z<=0)z=.06;
const d=performanceRatio279(),W=c.clientWidth,H=c.clientHeight,css=n=>getComputedStyle(document.documentElement).getPropertyValue(n);
if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
g.strokeStyle=css('--grid');g.lineWidth=1;g.beginPath();const st=Math.max(5,500*z);
for(let x=((ox%st)+st)%st;x<W;x+=st){g.moveTo(x,0);g.lineTo(x,H)}
for(let y=((oy%st)+st)%st;y<H;y+=st){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();
g.font='14px system-ui';g.textAlign='center';
updateAutoDimOffsets();
const zone=roomModel(s);if(layerOn('rooms'))paintRoomFills(zone.rooms);paintCeilings(zone);const {fc,outline}=cachedPlanGeometry();g.strokeStyle=css('--ink');g.lineWidth=1.5;
if(layerOn('walls'))for(const w of fc){if(!w.t)continue;g.beginPath();for(const q of wallRuns240(w)){g.moveTo(...scr(q[0]));q.slice(1).forEach(p=>g.lineTo(...scr(p)));g.closePath()}g.globalAlpha=.15;g.fillStyle=css('--ink');g.fill();g.globalAlpha=1}
if(layerOn('walls'))for(const[a,b,i]of walls()){const A=scr(a),B=scr(b),col=css(i==sel?'--accent':s.m[i]?'--ok':'--ink');
g.strokeStyle=g.fillStyle=col;g.lineWidth=i==sel?5:(s.m[i]||!fc[i]?.t?2:1);g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke();
}
const line=(p,q,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...scr(p));g.lineTo(...scr(q));g.stroke()};
// Labels are placed last: each one takes the first spot that crosses no wall, dimension line or other label.
const boxes=[],segs=[],queue=[];
const along=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],SPOTS=[.5,.35,.65,.2,.8];
const hits=(box,[A,B])=>{let t0=0,t1=1;for(let k=0;k<2;k++){const d=B[k]-A[k];if(Math.abs(d)<1e-9){if(A[k]<=box[k]||A[k]>=box[k+2])return false;continue}
const u=(box[k]-A[k])/d,v=(box[k+2]-A[k])/d;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v))}return t0<t1};
const dimLabel=(value,spots,col,angle=0,room=1e9,own=null)=>{const entry={value,spots,col,angle,room,own};if(own?.d?.kind==='furnitureGap')queue.unshift(entry);else queue.push(entry)};
function placeLabels(){labels=[];for(const[p,q]of outline)segs.push([scr(p),scr(q)]);for(const[a,b]of walls())segs.push([scr(a),scr(b)]);
for(let{value,spots,col,angle,room,own}of queue){const txt=String(value);g.font='12px system-ui';const bw=g.measureText(txt).width+10;
if(angle>Math.PI/2+.01)angle-=Math.PI;else if(angle<=-Math.PI/2+.01)angle+=Math.PI;
const c1=Math.abs(Math.cos(angle)),s1=Math.abs(Math.sin(angle)),W1=bw*c1+18*s1,H1=bw*s1+18*c1;
const base=spots[0],n=[-Math.sin(angle),Math.cos(angle)];const candidates=spots.concat([14,-14,28,-28,42,-42,56,-56,70,-70].flatMap(d=>spots.map(p=>[p[0]+n[0]*d/z,p[1]+n[1]*d/z])));if(own?.d?.kind==='furnitureGap')for(const along of [24,-24,42,-42,60,-60])for(const offset of [0,20,-20])candidates.push([base[0]+(Math.cos(angle)*along+n[0]*offset)/z,base[1]+(Math.sin(angle)*along+n[1]*offset)/z]);
for(const p of candidates){const q=scr(p),box=[q[0]-W1/2,q[1]-H1/2,q[0]+W1/2,q[1]+H1/2];
if(box[0]<1||box[1]<1||box[2]>W-1||box[3]>H-1||boxes.some(o=>box[0]<o[2]&&box[2]>o[0]&&box[1]<o[3]&&box[3]>o[1])||segs.some(x=>(x[2]!==own||own===null)&&hits(box,x)))continue;
boxes.push(box);if(own)labels.push({box,dim:{...own.d}});if(p!==base&&Math.hypot(p[0]-base[0],p[1]-base[1])*z>12){g.strokeStyle=col;g.lineWidth=.8;g.beginPath();g.moveTo(...scr(base));g.lineTo(...q);g.stroke()}g.save();g.translate(q[0],q[1]);g.rotate(angle);g.textAlign='center';g.textBaseline='middle';g.fillStyle=css('--bg');g.fillRect(-bw/2,-9,bw,18);g.strokeStyle=col;g.lineWidth=.8;g.strokeRect(-bw/2,-9,bw,18);g.fillStyle=col;g.fillText(txt,0,0);g.restore();break}}}
// Размерные линии можно перемещать пальцем за подпись; выносы остаются привязаны к геометрии.
const paintDim=(d,col,width=1.2)=>{
 const q=dimLayout(d),A=scr(q.a),B=scr(q.b),EA=scr(q.ea),EB=scr(q.eb);
 g.strokeStyle=css('--muted');g.lineWidth=1;g.beginPath();g.moveTo(...EA);g.lineTo(...A);g.moveTo(...EB);g.lineTo(...B);g.stroke();
 line(q.a,q.b,col,width);
 const own={d};segs.push([A,B,own],[EA,A,own],[EB,B,own]);
 const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,n=[-dy/l*5,dx/l*5];
 g.strokeStyle=col;g.lineWidth=1.2;g.beginPath();
 g.moveTo(A[0]-n[0],A[1]-n[1]);g.lineTo(A[0]+n[0],A[1]+n[1]);
 g.moveTo(B[0]-n[0],B[1]-n[1]);g.lineTo(B[0]+n[0],B[1]+n[1]);g.stroke();
 dimLabel((d.fixed||OBMERLocks.has(s.locks,constraintFor(d))?'🔒 ':'')+d.value,[q.mid,...SPOTS.slice(1).map(t=>along(q.a,q.b,t))],col,(d.kind==='furnitureGap'&&d.distance===0?(d.axis?Math.PI/2:0):Math.atan2(d.b[1]-d.a[1],d.b[0]-d.a[0])),l,own);
};
if(layerOn('dimensions')&&layerOn('walls')){for(const d of outerWallDims().filter(d=>layerOn('openings')||!d.id.startsWith('c2:')||!s.o.some(o=>o.w===d.baseWall)).sort((a,b)=>Number(b.id.startsWith('o2:'))-Number(a.id.startsWith('o2:'))))paintDim(d,d.id[0]=='o'?css('--ink'):css('--accent'));
for(const d of innerWallDims())paintDim(d,css('--accent'));
for(const d of innerSegmentDims())paintDim(d,d.kind==='gap'?css('--ok'):css('--accent'),1.35);
}if(layerOn('dimensions')&&layerOn('openings'))for(const d of openingDims())paintDim(d,css('--muted'),1.1);
g.font='14px system-ui';
if(layerOn('openings'))for(const o of s.o){const w=walls()[o.w];if(!w)continue;const p=at(w[0],w[1],o.off),q=at(w[0],w[1],o.off+o.wd);line(p,q,css('--bg'),9);const col=css(o.t=='d'?'--ok':'--accent'),v=fc[o.w];if(v.t){const P=v.sh(p),Q=v.sh(q);g.fillStyle=css('--bg');g.beginPath();[p,q,Q,P].forEach(x=>g.lineTo(...scr(x)));g.fill();line(P,Q,col,2);line(p,P,col,2);line(q,Q,col,2)}line(p,q,col,2)}
if(layerOn('dimensions')&&layerOn('walls')){g.setLineDash([6,6]);s.d.forEach(([i,j,L],n)=>{const a=s.p[i],b=s.p[j],col=css(n==dsel?'--accent':'--ok');line(a,b,col,2);g.fillStyle=col;const m=scr([(a[0]+b[0])/2,(a[1]+b[1])/2]);g.fillText(L||len(a,b),m[0],m[1]-6)});g.setLineDash([]);}
if(sel>=0&&layerOn('walls')){g.strokeStyle=css('--accent');g.lineWidth=2;g.beginPath();g.arc(...scr(s.p[sel]),12,0,7);g.stroke()}
const total=zone.total;let info='';if(s.closed){info=zone.error?'Расчёт помещений: '+zone.error:zone.rooms.length+' пом. · пол '+total.area.toFixed(2)+' м² · периметр '+total.perimeter.toFixed(2)+' м · стены '+total.walls.toFixed(2)+' м² · плинтус '+total.plinth.toFixed(2)+' м'}
$('info').textContent=info;$('zonebar').hidden=!s.closed;$('zones').textContent='Помещения ('+zone.rooms.length+')';$('zonecolor').textContent='Зоны на плане: '+(zoneColors?'вкл':'выкл');$('zonecolor').setAttribute?.('aria-pressed',String(zoneColors));if(document.activeElement!=$('h'))$('h').value=s.h;if(document.activeElement!=$('th'))$('th').value=sel>=0?s.tw[sel]??s.t:s.t;$('open').hidden=sel<0;
// Paint connected walls as a single silhouette. No overlapping translucent rectangles
// or selection outlines cutting across a joined corner.
if(layerOn('walls')){g.beginPath();
for(let poly of partitionSolids()){
 const area=poly.reduce((v,p,i)=>{const q=poly[(i+1)%poly.length];return v+p[0]*q[1]-q[0]*p[1]},0);
 if(area<0)poly=[...poly].reverse();
 g.moveTo(...scr(poly[0]));poly.slice(1).forEach(p=>g.lineTo(...scr(p)));g.closePath();
}
g.fillStyle=css('--ink');g.globalAlpha=.25;g.fill();g.globalAlpha=1;
s.x.forEach((w,i)=>{
 const col=css(i==xs?'--accent':'--ink');
 if(i==xs){g.beginPath();rect(w).forEach(p=>g.lineTo(...scr(p)));g.closePath();g.fillStyle=col;g.globalAlpha=.12;g.fill();g.globalAlpha=1;
 // Selection uses axis and end markers, not an overlapping rectangle outline.
 g.strokeStyle=col;g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();g.moveTo(...scr(w.a));g.lineTo(...scr(w.b));g.stroke();g.setLineDash([]);
 for(const p of [w.a,w.b]){g.fillStyle=col;g.beginPath();g.arc(...scr(p),4,0,Math.PI*2);g.fill()}
 }
});
g.strokeStyle=css('--ink');g.lineWidth=1.5;g.beginPath();for(const[p,q]of outline){g.moveTo(...scr(p));g.lineTo(...scr(q))}g.stroke();}
if(layerOn('openings'))for(const w of s.x)for(const x of doors(w)){const q=gap(w,x);g.beginPath();q.forEach(p=>g.lineTo(...scr(p)));g.closePath();g.fillStyle=css('--bg');g.fill();g.strokeStyle=css('--ok');g.lineWidth=2;g.stroke()}
drawFurniture(segs);
if(layerOn('openings'))drawDoorSwings(segs,dimLabel,css);
if(layerOn('dimensions')&&layerOn('furnitureDimensions')&&furnitureVisible260(s.f[fs])){for(const r of engineeringRows(s))if(layerOn(serviceSpec(r)[2])){const [x,y]=scr(r.p);boxes.push([x-12,y-10,x+12,y+10])}for(const d of furnitureDims(outline))paintDim(d,d.targetKind==='service'?'#087b9e':css('--accent'),1.4)}
if(layerOn('dimensions')&&layerOn('engineeringDimensions'))for(const d of engineeringDims())paintDim(d,css('--muted'),1);heatPaint259();paintRoutes21();paintEngineering(boxes,dimLabel);
if(layerOn('dimensions')&&layerOn('walls')&&layerOn('furnitureDimensions')&&furnitureVisible260(s.f[fs]))for(const d of anchorDims230())paintDim(d,'#a67bd6',1.3);if(layerOn('dimensions')&&layerOn("measures230"))for(const d of measureDims230())paintDim(d,"#b587e0",1.3);paintSupplement230(line,dimLabel);paintFloor240(line,dimLabel);paintNetworks250(line,dimLabel);paintFronts250(line);paintProject279(line,dimLabel);paint289(line,dimLabel);
paintAcBaskets(boxes,segs);if(layerOn('dimensions')&&layerOn('walls'))for(const d of acBasketDims())paintDim(d,css('--accent'));placeLabels();if(layerOn('openings'))drawOpening();else $('opn').hidden=true;if(layerOn('rooms'))paintRoomLabels(zone.rooms,boxes);else roomLabelHits=[];
if(xm&&xm.length){g.fillStyle=css('--accent');g.beginPath();g.arc(...scr(xm[0]),6,0,7);g.fill()}
$('part').hidden=xs<0||!!draftAction;masterMenuSync();
if(layerOn('walls'))s.p.forEach((p,i)=>{g.fillStyle=css(i?'--ink':'--accent');g.beginPath();g.arc(...scr(p),i?4:8,0,7);g.fill()});
$('edit').hidden=sel<0&&dsel<0;
$('hint').textContent=msg||(xm?(xm.length?'Нажмите, где заканчивается стена.':'Нажмите, где начинается стена. Можно прямо на стене.'):xs>=0?'Стену можно перетащить за середину или за конец. Или задайте размеры.':dm?'Нажмите на два несоседних угла.':dsel>=0?'Измерьте диагональ и введите длину.':sel>=0?'Введите длину или добавьте проём. Отступ считается от обведённой точки.':s.closed?'Нажмите на стену, чтобы ввести размер. Нажмите на размер, чтобы изменить расстояние. Зелёные уже измерены.':s.p.length?'Ставьте следующие углы. Чтобы замкнуть, нажмите на первую точку.':'Нажмите на поле, чтобы поставить первый угол. Клетка: 500 мм.');
lockButton('olock',outerLock());lockButton('xlock',faceLock());if(xs>=0){const column=s.x[xs]?.kind==='column';for(const id of ['xd','xp','xdoor','xsplit','xmerge','xparallel'])$(id).hidden=column;}$('niche').hidden=!(s.closed&&sel>=0);drawDraftUI(msg);paintTools20();syncDoorUI(msg);refreshRoomAnchors(zone);save();updateSelectedWallCard();updateAcPlacementUI();masterContextSync()}
function tap(e){
const r=c.getBoundingClientRect(),t=[e.clientX-r.left,e.clientY-r.top];
if(dm){const i=s.p.findIndex(p=>Math.hypot(...scr(p).map((v,k)=>v-t[k]))<26);if(i<0||dm.includes(i))return draw();dm.push(i);if(dm.length<2)return draw('Теперь второй угол.');
const[a,b]=dm,n=s.p.length,x=Math.abs(a-b);if(x==1||x==n-1){dm=[a];return draw('Это соседние углы. Выберите другой.')}
snapshot();s.d.push([a,b,0]);dsel=s.d.length-1;dm=null;sel=-1;$('len').value='';return draw()}
if(draftAction)return handleDraftEdit(t);
if(xm){
 const a=xm[0],raw=[(t[0]-ox)/z,(t[1]-oy)/z],hit=draftPoint(raw,a),q=hit.p;
 draftMarker=hit.v?hit:null;
 if(!a){xm=[q,hit.v?.outer];return draw(hit.v?draftSnapName(hit)+' — выберите конец стены.':undefined)}
 if(len(a,q)<50)return draw('Слишком коротко. Нажмите дальше от начала.');
 snapshot();s.x.push({a:a.slice(),b:q.slice(),t:projectDefaults224().innerT,w:xm[1]});
 if(!geometryOK()){s=rollbackSnapshot();return draw('Стена слишком короткая после привязки. Выберите другую точку.')}
 xm=null;return pick(s.x.length-1)
}
draftMarker=null;
const chosen=roomLabelHits.find(b=>t[0]>=b.x&&t[0]<=b.x+b.w&&t[1]>=b.y&&t[1]<=b.y+b.h);
if(chosen)return roomEditor(chosen.index);
const hit=layerOn('walls')?s.x.map((w,i)=>({i,d:near(w.a,w.b,t).d,t:w.t})).filter(v=>v.d<18+v.t*z/2).sort((a,b)=>a.d-b.d)[0]:null;if(hit){const w=s.x[hit.i],A=scr(w.a),B=scr(w.b),side=(B[0]-A[0])*(t[1]-A[1])-(B[1]-A[1])*(t[0]-A[0])<0?-1:1;return pick(hit.i,side)}xs=-1;
dsel=-1;
if(!s.closed&&s.p.length>2&&Math.hypot(...scr(s.p[0]).map((v,i)=>v-t[i]))<26){snapshot();
const a=s.p[0],q=s.p[s.p.length-1],u=OBMERDraft.direction(draftMode,draftAngle);if(u&&Math.abs((a[0]-q[0])*u[1]-(a[1]-q[1])*u[0])>.01){s=rollbackSnapshot();return draw('Для замыкания смените направление стены.')}s.closed=true;if(!geometryOK()){s=rollbackSnapshot();return draw('Контур пересекает себя. Выберите другой угол.')}sel=-1;return draw()}
if(layerOn('walls'))for(const[a,b,i]of walls()){const A=scr(a),B=scr(b),dx=B[0]-A[0],dy=B[1]-A[1];
const k=Math.max(0,Math.min(1,((t[0]-A[0])*dx+(t[1]-A[1])*dy)/(dx*dx+dy*dy||1)));
const end=!s.closed&&i==s.p.length-2&&k>.95;
if(!end&&(Math.hypot(t[0]-A[0]-k*dx,t[1]-A[1]-k*dy)<18||((s.tw[i]??s.t)>0&&OBMERDoors.nearest([(t[0]-ox)/z,(t[1]-oy)/z],[faces()[i].a,faces()[i].b,faces()[i].o1,faces()[i].o0])?.d*z<10))){sel=i;$('len').value='';return draw()}}
if(s.closed){sel=-1;return draw()}
const raw=[(t[0]-ox)/z,(t[1]-oy)/z],l=s.p[s.p.length-1],q=OBMERDraft.point(raw,l,draftMode,draftAngle,[],{enabled:false}).p;
if(l&&!len(l,q))return;
snapshot();s.p.push(q);if(!geometryOK()){s=rollbackSnapshot();return draw('Контур пересекает себя. Выберите другой угол.')}sel=-1;draw()}
const F=new Map();let moved=false,start;
const xy=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function zoom(k,m){const n=Math.max(.01,Math.min(1,z*k));ox=m[0]-(m[0]-ox)*n/z;oy=m[1]-(m[1]-oy)*n/z;z=n}
const two=()=>{const[a,b]=[...F.values()];return[Math.hypot(a[0]-b[0],a[1]-b[1])||1,[(a[0]+b[0])/2,(a[1]+b[1])/2]]};
let drag=null,dimDrag=null;
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);const p=xy(e);
const dh=!tool20&&!xm&&!draftAction&&!dm&&layerOn('dimensions')&&!serviceHits.some(r=>serviceHit252(r,p))&&hitDimension(p);if(dh){dimDrag={id:dh.id,start:p,normal:dimLayout(dh).n,initial:Number(s.dimOffsets?.[dh.id])||0,saved:false};F.set(e.pointerId,p);moved=false;return}
if(!F.size){moved=false;start=p;drag=null;const w=s.x[xs];
if(w&&!xm&&!dm&&!draftAction&&!tool20){const near_=q=>Math.hypot(scr(q)[0]-p[0],scr(q)[1]-p[1])<24,end=near_(w.a)?'a':near_(w.b)?'b':near(w.a,w.b,p).d<24?'m':null;if(end)drag={w,end,a:[...w.a],b:[...w.b],anchors:slidingAnchors(w),links:partitionLinks(w),saved:false}}}else{moved=true;drag=null}F.set(e.pointerId,p)};
c.onpointermove=e=>{const old=F.get(e.pointerId);if(!old)return;const p=xy(e);
if(dimDrag&&F.size==1){
 const delta=[p[0]-dimDrag.start[0],p[1]-dimDrag.start[1]];
 if(Math.hypot(...delta)>3){if(!dimDrag.saved){snapshot();dimDrag.saved=true}
  const move=(delta[0]*dimDrag.normal[0]+delta[1]*dimDrag.normal[1])/(z||.001);
  s.dimOffsets=s.dimOffsets||{};s.dimOffsets[dimDrag.id]=Math.round(dimDrag.initial+move);
 }
 F.set(e.pointerId,p);return draw('Перетаскивайте размерную подпись поперёк размерной линии. Положение сохранится в проекте.');
}
if(F.size==1){if(!moved&&Math.hypot(p[0]-start[0],p[1]-start[1])<10)return;moved=true;
if(drag){if(!drag.saved){snapshot();drag.saved=true}const d=[0,1].map(k=>Math.round((p[k]-start[k])/z/10)*10),mv=q=>[q[0]+d[0],q[1]+d[1]],w=drag.w;
if(drag.end!='b')w.a=mv(drag.a);if(drag.end!='a')w.b=mv(drag.b);if(drag.end!='m')straighten(w,drag.end);else OBMERCore.keepAnchors(w,drag.anchors);followPartitionLinks(w,drag.links);$('xl').value=Math.round(partitionFaceSpan(w,selectedPartitionSide()).length);F.set(e.pointerId,p);return draw()}
ox+=p[0]-old[0];oy+=p[1]-old[1];F.set(e.pointerId,p)}
else{const[d0,m0]=two();F.set(e.pointerId,p);const[d1,m1]=two();ox+=m1[0]-m0[0];oy+=m1[1]-m0[1];zoom(d1/d0,m1)}
draw()};
c.onpointerup=e=>{if(!F.delete(e.pointerId)||F.size)return;if(dimDrag){dimDrag=null;draw('Положение размерной надписи сохранено.');return}if(!moved)tap(e);else if(drag&&drag.saved){if(drag.w.kind!=='column')snapInteriorWall(drag.w,drag.end=='m'?['a','b']:[drag.end]);followPartitionLinks(drag.w,drag.links);const i=s.x.indexOf(drag.w);if(!geometryOK()){s=rollbackSnapshot();drag=null;return draw('Размер зафиксирован или перегородка/проём не помещается. Изменение отменено.')}pick(i,selectedPartitionSide())}drag=null};
c.onpointercancel=e=>{F.delete(e.pointerId);if(!F.size){if(drag?.saved){s=rollbackSnapshot();}drag=null;dimDrag=null;draw()}};
c.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15,xy(e));draw()};
$('ok').onclick=()=>{
const L=+$('len').value;if(!(Number.isFinite(L)&&L>0))return draw('Введите длину больше нуля, например 3250.');
snapshot();if(dsel>=0)s.d[dsel][2]=L;else s.m[sel]=L;const old=JSON.parse(hist[hist.length-1]);const bad=solve();if(!bad)followOuterSolve(old);if(bad||!geometryOK()){s=rollbackSnapshot();return draw('Размеры не сходятся, зафиксированы или проём выходит за стену. Изменение отменено.')}sel=dsel=-1;fit();draw()};
function followOuterSolve(old){
 const dx=old.p[0][0]-s.p[0][0],dy=old.p[0][1]-s.p[0][1];s.p.forEach(p=>{p[0]+=dx;p[1]+=dy});
 for(let i=0;i<s.x.length;i++)for(const e of ['a','b']){
  const p=old.x[i][e];for(let j=0;j<old.p.length;j++){if(!old.closed&&j===old.p.length-1)break;const a=old.p[j],b=old.p[(j+1)%old.p.length],q=OBMERDraft.project(p,a,b);if(!q||q.d>1)continue;
   const A=s.p[j],B=s.p[(j+1)%s.p.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);s.x[i][e]=at(A,B,q.t<1?0:q.length-q.t<1?L:Math.min(q.t,L));break;
  }
 }
}
function opening(t){const[a,b]=walls()[sel],L=len(a,b),wd=+$('ow').value||(t=='d'?900:1200),off=$('of').value===''?(L-wd)/2:+$('of').value;
const sill=t==='d'?0:Math.min(900,Math.max(0,s.h-200)),ht=Math.min(t==='d'?2100:1400,s.h-sill);const n={w:sel,t,off,wd,sill,ht};if(!OBMERCore.validOpening(n,L,s.h,s.o.filter(o=>o.w===sel)))return draw('Проём не помещается на стене или пересекает другой.');snapshot();s.o.push(n);$('ow').value=$('of').value='';draw()}
$('th').onchange=()=>{const v=+$('th').value;if($('th').value!==''&&v>=0&&v<=2000){snapshot();if(sel>=0){s.tw[sel]=v;if(s.wallProfiles240)delete s.wallProfiles240[s.wallIds[sel]]}else{s.t=v;s.tw=[]}}draw()};
function draftSnapName(hit){return hit.kind==='mid'?'Середина стены':hit.kind==='end'?'Торец / угол':'Грань стены'}
function draftPoint(raw,start){return OBMERDraft.point(raw,start,draftMode,draftAngle,wallSnapCandidates(null),{enabled:snapEnabled,limit:Math.max(25,Math.min(180,18/Math.max(.001,z))),midLimit:Math.max(10,Math.min(100,10/Math.max(.001,z)))})}
function drawDraftUI(msg){
 const active=!!xm||(!s.closed&&xs<0&&sel<0)||!!draftAction;
 $('drafttools').hidden=!active;$('draftmode').hidden=!!draftAction;$('snapToggle').hidden=!!draftAction;
 $('draftmode').value=draftMode;$('draftangle').hidden=!!draftAction||draftMode!=='angle';
 $('snapToggle').textContent='Привязки: '+(snapEnabled?'вкл':'выкл');$('snapToggle').setAttribute?.('aria-pressed',String(snapEnabled));
 $('splitoffset').hidden=$('splitapply').hidden=draftAction?.kind!=='split';$('draftcancel').hidden=!xm&&!draftAction;$('outerparallel').hidden=sel<0;
 $('undo').disabled=!hist.length;$('redo').disabled=!future.length;
 if(draftAction&&!msg)$('hint').textContent=draftAction.kind==='split'?'Нажмите на место разделения или введите расстояние от начала выбранной грани.':'Нажмите на соседнюю перегородку той же толщины.';
 if(draftMarker&&xm){const [x,y]=scr(draftMarker.p);g.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--ok');g.lineWidth=2;g.strokeRect(x-7,y-7,14,14);g.fillStyle=g.strokeStyle;g.font='12px system-ui';g.textAlign='center';g.fillText(draftSnapName(draftMarker),x,y-12)}
}
$('snapToggle').onclick=()=>{snapEnabled=!snapEnabled;draw()};
$('draftmode').onchange=()=>{draftMode=$('draftmode').value;if(draftMode==='angle')draftAngle=Number($('draftangle').value)||0;draw()};
$('draftangle').onchange=()=>{const v=Number($('draftangle').value);if(Number.isFinite(v))draftAngle=v;draw()};
$('draftcancel').onclick=()=>{xm=null;draftAction=null;draftMarker=null;draw('Построение отменено.')};
$('wall').onclick=()=>{tool20=null;s.layers={...s.layers,walls:true};xm=[];dm=null;draftAction=null;draftMarker=null;sel=dsel=xs=fs=os=-1;draw()};
function startParallel(a,b){draftAngle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;draftMode='parallel';$('wall').click();draw('Параллельное построение: выберите начало новой стены.')}
$('xparallel').onclick=()=>{const w=s.x[xs];if(w)startParallel(w.a,w.b)};
$('outerparallel').onclick=()=>{const w=walls()[sel];if(w)startParallel(w[0],w[1])};
$('xsplit').onclick=()=>{if(xs>=0){draftAction={kind:'split',i:xs,side:selectedPartitionSide()};$('splitoffset').value='';xm=null;draw()}};
$('xmerge').onclick=()=>{if(xs>=0){draftAction={kind:'merge',i:xs};xm=null;draw()}};
$('splitapply').onclick=()=>{if(draftAction?.kind!=='split')return;const w=s.x[draftAction.i],v=Number($('splitoffset').value);if(!w||$('splitoffset').value===''||!Number.isFinite(v)||v<0)return draw('Введите расстояние от начала выбранной грани.');handleDraftEdit(null,partitionFaceSpan(w,draftAction.side).from+v)};
function handleDraftEdit(t,exact=null){
 if(lockedTopology()){draftAction=null;return draw('Снимите фиксацию внутренних размеров перед разделением или объединением стен.')}
 const {kind,i}=draftAction,w=s.x[i];if(!w){draftAction=null;return draw()}
 let next,result,selected=i;
 if(kind==='split'){
  const hit=t?near(w.a,w.b,t):null;if(hit&&hit.d>20+w.t*z/2)return draw('Нажмите на выбранную стену.');
  const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]),offset=exact??(Math.abs(hit.k-.5)*L*z<10?L/2:Math.round(hit.k*L/10)*10);
  result=OBMERDraft.split(w,offset);if(result.error){draftAction=null;return draw(result.error)}
  for(const v of result.walls)delete v.wallId;next=s.x.slice();next.splice(i,1,...result.walls);
 }else{
  const j=s.x.map((v,k)=>({k,d:near(v.a,v.b,t).d})).filter(v=>v.k!==i&&v.d<20+s.x[v.k].t*z/2).sort((a,b)=>a.d-b.d)[0]?.k;
  if(j===undefined){draftAction=null;return draw('Не найдена соседняя перегородка. Выберите её после команды «Объединить».')}
  result=OBMERDraft.merge(w,s.x[j]);if(result.error){draftAction=null;return draw(result.error)}
  delete result.wall.wallId;next=s.x.slice();next[i]=result.wall;next.splice(j,1);if(j<i)selected--;
 }
 if(!OBMERCore.validPlanGeometry({...s,x:next})||ceilingValidation({...s,x:next})){draftAction=null;return draw('Операция нарушает геометрию. Изменения не внесены.')}
 snapshot();const previousChains=new Map(outerWallDims().filter(d=>d.id.startsWith('c2:')).map(d=>[d.id,d])),old=s.x,offsets={},remap=k=>next.indexOf(old[Number(k)]);
 for(const [key,value] of Object.entries(s.dimOffsets||{})){
  const a=key.split(':');if(['inner','xopening','gap'].includes(a[0])){
   const i=remap(a[1]);if(i<0)continue;a[1]=i;
   if(a[0]==='gap'){const j=remap(a[2]);if(j<0)continue;a[2]=j}
   offsets[a.join(':')]=value;
  }else if(!key.startsWith('c2:'))offsets[key]=value;
 }
 s.x=next;for(const wall of next.filter(v=>!old.includes(v))){const hit=walls().find(([a,b])=>OBMERDraft.project(wall.a,a,b)?.d<1);wall.w=hit?.[2]}
 for(const d of outerWallDims()){const oldDim=previousChains.get(d.id);if(oldDim&&JSON.stringify([oldDim.ea,oldDim.eb])===JSON.stringify([d.ea,d.eb])&&Object.hasOwn(s.dimOffsets,d.id))offsets[d.id]=s.dimOffsets[d.id]}
 s.dimOffsets=offsets;draftAction=null;pick(selected);draw(kind==='split'?'Стена разделена. Двери и геометрия сохранены.':'Стены объединены. Двери и геометрия сохранены.');
}

// The editor consumes the same face measurement drawn on the canvas.
function setPartitionFaceLength(i,L,T,side,offset=''){
 const w=s.x[i];if(!w||!Number.isFinite(L)||!Number.isFinite(T)||L<50||T<=0||T>2000)return 'Длина и толщина должны быть больше нуля.';
 const base=walls()[w.w];if(offset!==''&&!base)return 'Отступ работает, только если стена начата на стене.';
 const old=JSON.parse(JSON.stringify(s)),links=partitionLinks(w),fixed=fixedPartitionEnd(w,'b'),oldB=w.b.slice(),axis=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);
 const fail=t=>{s=old;return t};
 w.t=T;
 // Recalculate with the new thickness, then move the center endpoint only by
 // the difference between the requested and current finished face lengths.
 const current=partitionFaceSpan(w,side).length,axisTarget=axis+L-current;
 if(axisTarget<50||!Number.isFinite(axisTarget))return fail('Перегородка слишком короткая для такого размера.');
 if(fixed&&Math.abs(axisTarget-axis)>1)return fail('Торец закреплён на проходной стене. Измените расстояние между стенами, чтобы сохранить стык.');
 w.b=at(w.a,w.b,axisTarget);
 if(base&&offset!==''){
  const pos=Number(offset)+T/2;if(!Number.isFinite(pos)||pos<0||pos>len(base[0],base[1]))return fail('Отступ выходит за стену.');
  const p=at(base[0],base[1],pos),d=[p[0]-w.a[0],p[1]-w.a[1]];
  w.a=p;w.b=[w.b[0]+d[0],w.b[1]+d[1]];
  if(fixed&&Math.hypot(w.b[0]-oldB[0],w.b[1]-oldB[1])>1&&!fixedPartitionEnd(w,'b'))return fail('Отступ разрывает соединение с проходной стеной.');
 }
 followPartitionLinks(w,links);
 // Moving a linked end can change the angle of the neighboring wall. Refine
 // the axis length against the actual resulting face, not the old thickness.
 for(let pass=0;pass<6&&!fixed;pass++){
  const error=L-partitionFaceSpan(w,side).length;if(Math.abs(error)<=.05)break;
  const target=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1])+error;
  if(target<50||!Number.isFinite(target))return fail('Перегородка слишком короткая для такого размера.');
  w.b=at(w.a,w.b,target);followPartitionLinks(w,links);
 }
 if(lockConflict())return fail(lockMessage);
 if(!geometryOK()||Math.abs(partitionFaceSpan(w,side).length-L)>1.1)return fail('Размер нарушает соединение или проём. Изменение отменено.');
 refreshWallAnchor(w);recordHistory(JSON.stringify(old));return '';
}
$('xface').onchange=()=>{if(xs>=0){showPartitionFace(s.x[xs],selectedPartitionSide());draw()}};
$('xok').onclick=()=>{const i=xs,side=selectedPartitionSide(),error=setPartitionFaceLength(i,+$('xl').value,+$('xt').value,side,$('xo').value);if(error)return draw(error);xs=-1;draw()};
$('xdoor').onclick=()=>{if(s.x[xs]?.kind==='column')return;const w=s.x[xs],l=len(w.a,w.b),d=+$('xd').value||800,o=$('xp').value===''?(l-d)/2:partitionFaceSpan(w,selectedPartitionSide()).from+Number($('xp').value);
if(!OBMERCore.validOpening({off:o,wd:d,ht:Math.min(2100,s.h),sill:0},l,s.h,(w.o||[]).map(([off,wd])=>({off,wd}))))return draw('Дверь не помещается на стене или пересекает другую.');snapshot();(w.o=w.o||[]).push([o,d]);if(lockConflict()){s=rollbackSnapshot();return draw(lockMessage)}$('xd').value=$('xp').value='';draw()};
$('xdel').onclick=()=>{if(lockedTopology())return draw('Снимите фиксацию внутренних размеров перед удалением стены.');snapshot();s.x.splice(xs,1);if(ceilingValidation(s)){s=rollbackSnapshot();return draw('Изменение нарушит зону потолка.')}s.dimOffsets={};draftAction=null;xs=-1;draw()};
$('line').onclick=()=>{draftAction=null;if(!s.x.length)return draw('Внутренних стен пока нет.');snapshot();for(const w of s.x)if(w.kind!=='column')snapInteriorWall(w,['b','a'],100);if(!geometryOK()){s=rollbackSnapshot();return draw('Выравнивание нарушает размеры проёмов. Изменение отменено.')}xs=-1;draw('Внутренние стены выровнены, близкие торцы соединены.')};
const masterTabs=['Measure','Project','Finish','View','Export'];
let masterMenuTab='Measure';
function masterMenuSync(){
 $('more').hidden=!menu;$('masterMenuShade').hidden=!menu;
 $('menu').setAttribute?.('aria-expanded',String(menu));
 $('masterThicknessLabel').textContent=sel>=0?'Толщина выбранной стены, мм':'Толщина стен, мм';
 $('masterWallSettings').hidden=sel<0;
 $('wall').setAttribute?.('aria-pressed',String(!!xm));
 $('measure230').setAttribute?.('aria-pressed',String(tool20?.mode==='measure230'));
}
function masterMenuSelect(tab){
 if(!masterTabs.includes(tab))return;masterMenuTab=tab;
 for(const t of masterTabs){$('masterPanel'+t).hidden=t!==tab;$('masterTab'+t).setAttribute?.('aria-pressed',String(t===tab));}
}
function masterMenuSet(open,tab){
 menu=!!open;if(tab)masterMenuSelect(tab);masterMenuSync();
}
function installMasterMenu(){
 for(const t of masterTabs)$('masterTab'+t).onclick=()=>masterMenuSelect(t);
 $('menu').onclick=()=>masterMenuSet(!menu);
 $('masterMenuClose').onclick=$('masterMenuShade').onclick=()=>masterMenuSet(false);
 $('masterWallSettings').onclick=()=>masterMenuSet(true,'Measure');
 $('masterPDF').onclick=()=>{masterMenuSet(false);summary()};
 $('masterMenuLayers').onclick=()=>{masterMenuSet(false);layersDialog()};
 for(const id of ['bt','openings','column','locks','outerparallel','niche','line','furniture250','network250','routes21','ceilings','floor240','features230','sections230','compare240','tile240','finish250','finishes','elevations','savei','save']){
  const b=$(id),action=b.onclick;if(typeof action==='function')b.onclick=e=>{masterMenuSet(false);return action.call(b,e)};
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu&&!dlg.open){masterMenuSet(false);e.preventDefault()}});
 masterMenuSelect(masterMenuTab);masterMenuSync();
}
function addColumn(width,depth){
 if(![width,depth].every(v=>Number.isFinite(v)&&v>=100&&v<=3000))return 'Введите ширину и глубину от 100 до 3000 мм.';
 const rooms=roomModel(s).rooms.sort((a,b)=>b.clearance-a.clearance);
 for(const room of rooms)for(const p of [room.seed,...room.samples]){
  const w={a:[p[0]-width/2,p[1]],b:[p[0]+width/2,p[1]],t:depth,kind:'column'};
  const clearance=Math.min(...[room.outer,...room.holes].flatMap(r=>r.map((a,i)=>OBMERDraft.project(p,a,r[(i+1)%r.length])?.d??0)));if(clearance<Math.hypot(width,depth)/2+1||!rect(w).every(q=>OBMERRooms.contains(room,q)))continue;
  snapshot();s.x.push(w);if(!geometryOK()){s=rollbackSnapshot();return lockMessage}pick(s.x.length-1);return '';
 }
 return 'Нет свободного места для колонны такого размера.';
}
function insertNiche(i,off,width,depth){
 const w=walls()[i];if(!s.closed||!w||![off,width,depth].every(Number.isFinite)||off<100||width<200||depth<100||depth>3000||off+width>len(w[0],w[1])-100)return 'Ниша должна помещаться между углами (отступы ≥100 мм).';
 if((s.locks||[]).length||s.m[i])return 'Снимите фиксации и выберите неизмеренную стену.';
 if(s.o.some(o=>o.w===i)||s.e.some(o=>o.w===i)||s.x.some(v=>[v.a,v.b].some(p=>OBMERDraft.project(p,w[0],w[1])?.d<1)))return 'Выберите стену без проёмов, розеток и примыкающих перегородок.';
 ensureWallIds();const old=JSON.parse(JSON.stringify(s)),a=w[0],b=w[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),sg=Math.sign(s.p.reduce((t,p,j)=>{const q=s.p[(j+1)%s.p.length];return t+p[0]*q[1]-q[0]*p[1]},0)),n=[(b[1]-a[1])/L*sg,-(b[0]-a[0])/L*sg],p=at(a,b,off),q=at(a,b,off+width),shift=v=>[v[0]+n[0]*depth,v[1]+n[1]*depth],remap=j=>j>i?j+4:j;
 s.p.splice(i+1,0,p,shift(p),shift(q),q);s.wallIds.splice(i,1,...Array.from({length:5},newWallId));
 const t=old.tw[i]??old.t;s.tw=old.p.flatMap((_,j)=>j===i?[t,t,t,t,t]:[old.tw[j]??old.t]);s.m=old.p.flatMap((_,j)=>j===i?[null,null,null,null,null]:[old.m[j]??null]);
 s.d.forEach(d=>{d[0]=remap(d[0]);d[1]=remap(d[1])});for(const o of s.o.concat(s.e))o.w=remap(o.w);for(const v of s.x)if(Number.isInteger(v.w))v.w=remap(v.w);
 const offsets={};for(const [key,val] of Object.entries(old.dimOffsets||{})){const a=key.split(':');if(['o2','c2'].includes(a[0])){if(+a[1]===i)continue;a[1]=remap(+a[1])}offsets[a.join(':')]=val}s.dimOffsets=offsets;
 if(!geometryOK()||roomModel(s).error){s=old;return 'Ниша пересекает контур или другие элементы.'}
 recordHistory(JSON.stringify(old));sel=-1;fit();draw();return '';
}
$('niche').onclick=()=>{const i=sel;if(i<0)return;show('<b>Ниша наружу</b>'+num('noff',500,'От начала стены, мм')+num('nwidth',900,'Ширина, мм')+num('ndepth',300,'Глубина, мм')+'<button id="nadd">Добавить нишу</button>');$('nadd').onclick=()=>{const e=insertNiche(i,+$('noff').value,+$('nwidth').value,+$('ndepth').value);if(e)return alert(e);dlg.close();draw('Ниша добавлена.')}};
$('column').onclick=()=>{show('<b>Колонна</b>'+num('colw',400,'Ширина, мм')+num('cold',400,'Глубина, мм')+'<button id="coladd">Добавить в помещение</button>');$('coladd').onclick=()=>{const e=addColumn(+$('colw').value,+$('cold').value);if(e)return alert(e);dlg.close();draw('Колонна добавлена. Передвиньте её или измените размеры.')}};

$('all').onclick=()=>{fit();draw()};
$('door').onclick=()=>opening('d');$('win').onclick=()=>opening('w');
$('h').onchange=()=>{const v=+$('h').value;if(Number.isFinite(v)&&v>0&&s.o.every(o=>OH(o)+OS(o)<=v)&&engineeringRows(s).every(e=>e.h<=v)&&s.x.every(w=>(w.o||[]).every(d=>d.length<3||d[2]<=v))){snapshot();s.h=v}else return draw('Высота должна быть выше всех проёмов и розеток.');draw()};
$('len').onkeydown=e=>{if(e.key=='Enter')$('ok').click()};
function historyStep(from,to){if(!from.length)return;to.push(JSON.stringify(s));if(to.length>100)to.shift();s=JSON.parse(from.pop());sel=dsel=xs=fs=os=-1;dm=xm=null;resetDraft();norm();draw()}
$('undo').onclick=()=>historyStep(hist,future);
$('redo').onclick=()=>historyStep(future,hist);
$('clear').onclick=()=>{if(!confirm('Очистить текущий план? Действие можно отменить кнопкой ↶.'))return;
masterMenuSet(false);armed=false;resetDraft();snapshot();s={p:[],closed:false,m:[]};norm();sel=dsel=xs=fs=os=-1;dm=xm=null;z=.06;ox=oy=40;draw()};
$('save').hidden=false;
$('savei').onclick=masterIfcDialog;
$('save').onclick=()=>{if(!walls().length&&!s.x.length)return draw('Сначала нарисуйте хотя бы одну стену.');
saveFile(dxf(),'project.dxf','application/dxf');draw('Файл project.dxf отправлен в «Загрузки».')};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
function saveFile(data,name,type){const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
const download=()=>{const u=URL.createObjectURL(new Blob([data],{type})),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),10000)};
if(ios&&navigator.canShare){const files=[new File([data],name,{type})];if(navigator.canShare({files}))return void navigator.share({files}).catch(e=>{if(e.name!='AbortError')download()})}download()}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(e.code=='KeyZ'||e.code=='KeyY')&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();$(e.shiftKey||e.code==='KeyY'?'redo':'undo').click()}});
const APP_VERSION=10;
const empty=()=>({p:[],closed:false,m:[]}),obj=(name,first)=>({name,notes:'',rooms:[{name:'План 1',s:first||empty()}]});
let db,invalidLocal=false;try{const raw=localStorage.getItem('obmer-db');db=JSON.parse(raw);invalidLocal=!!raw&&!OBMERCore.validDatabase(db)}catch(e){invalidLocal=true}
if(!OBMERCore.validDatabase(db))db={version:APP_VERSION,i:0,j:0,list:[obj('Объект 1',s)]};
db.version=APP_VERSION;db.list.forEach(o=>(o.rooms||[]).forEach(r=>{const q=r.s;if(q){q.schema=2;q.units='mm';q.meta=q.meta||{name:'',notes:''};q.x=q.x||[];q.o=q.o||[];q.m=q.m||[];q.tw=q.tw||[];q.e=q.e||[];q.dimOffsets=q.dimOffsets||{}}}));db.i=OBMERCore.index(db.i,db.list.length);
if(!Array.isArray(db.list[db.i].rooms)||!db.list[db.i].rooms.length)db.list[db.i].rooms=[{name:'План 1',s:empty()}];
db.j=OBMERCore.index(db.j,db.list[db.i].rooms.length);
const P=()=>db.list[db.i];s=P().rooms[db.j].s;
// Storage: IndexedDB holds the projects; the old localStorage copy is only read, never deleted.
let idb=null,store=null,timer=0;
const warn=()=>{$('hint').textContent='Не удалось сохранить на телефоне. Сделайте резервную копию.'};
function flush(){clearTimeout(timer);timer=0;
try{if(store=='idb'){const t=idb.transaction('kv','readwrite');t.objectStore('kv').put(db,'db');t.onerror=t.onabort=warn;t.commit?.()}else if(store=='ls')localStorage.setItem('obmer-db',JSON.stringify(db))}catch(e){warn()}}
function save(){ensureWallIds();P().rooms[db.j].s=s;if(!store)return;clearTimeout(timer);if(F.size&&drag)return;timer=setTimeout(flush,120)}
addEventListener('pagehide',()=>{if(timer)flush()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)flush()});
function openStore(){return new Promise((ok,fail)=>{const limit=setTimeout(()=>fail(new Error('timeout')),5000),r=indexedDB.open('obmer',1);
r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=()=>fail(r.error);
r.onsuccess=()=>{const base=r.result,q=base.transaction('kv').objectStore('kv').get('db');q.onsuccess=()=>{clearTimeout(limit);ok([base,q.result])};q.onerror=()=>fail(q.error)}})}
async function loadStore(){document.body.inert=true;
try{const[base,saved]=await openStore();idb=base;store='idb';
if(saved){if(!OBMERCore.validDatabase(saved))throw new Error('Invalid stored data');db=saved;db.version=APP_VERSION;db.i=OBMERCore.index(db.i,db.list.length);db.j=OBMERCore.index(db.j,db.list[db.i].rooms.length);go(db.i,db.j)}else if(invalidLocal){store=null;alert('Старая локальная копия повреждена. Она не перезаписана. Восстановите проект из резервной копии.')}else flush();
try{localStorage.setItem('obmer-idb','1')}catch(e){}
navigator.storage?.persist?.().catch(()=>{})}
catch(e){store=null;let moved=!!idb;try{moved=moved||!!localStorage.getItem('obmer-idb')}catch(x){}
if(moved||invalidLocal)alert('Не удалось открыть сохранённые проекты. Изменения сейчас не сохраняются. Закройте приложение и откройте снова.');else store='ls'}
document.body.inert=false;quickMode230(db.quick230);oneHand240(db.oneHand240)}
// The room geometry is independent of the view; cache only topology (door
// openings are virtual closures). Names and quantities are evaluated live.
const zoneCache=new WeakMap();let zoneColors=true,roomLabelHits=[];
function roomModel(plan){
 const signature=JSON.stringify([plan.closed,plan.p,plan.o,(plan.x||[]).map(w=>[w.a,w.b,w.t,w.kind,w.o])]);
 let entry=zoneCache.get(plan);if(!entry||entry.signature!==signature){entry={signature,geometry:plan.closed&&!OBMERCore.validPlanGeometry(plan)?{rooms:[],error:'Проверьте геометрию контура и проёмов'}:OBMERRooms.detect(plan)};zoneCache.set(plan,entry)}
 const modelKey=JSON.stringify([plan.h,plan.roomData,plan.ceilings]);if(entry.modelKey===modelKey&&entry.model)return {...entry.model,rooms:entry.model.rooms.slice()};
 const raw=OBMERRooms.decorate(entry.geometry,plan);
 if(entry.geometry.error)return {rooms:[],error:entry.geometry.error,total:OBMERRooms.totals([])};
 const cs=JSON.stringify(plan.ceilings||[]);if(entry.cs!==cs){entry.cs=cs;entry.ceiling=OBMERCeilings.assign(raw,plan.ceilings||[])}
 if(entry.ceiling.error)return {rooms:[],error:entry.ceiling.error,total:OBMERRooms.totals([])};
 const op=OBMERRooms.openings(plan),rooms=raw.map((r,i)=>OBMERCeilings.apply(r,entry.ceiling.groups[i],op));entry.modelKey=modelKey;entry.model={rooms,error:null,total:OBMERRooms.totals(rooms)};return {...entry.model,rooms:rooms.slice()};
}
function plinth(plan){const model=roomModel(plan);return model.error?null:model.total.plinth}
function refreshRoomAnchors(model){
 if(model.error||F.size||drag||!Array.isArray(s.roomData))return;
 for(const r of model.rooms){const m=r.meta;if(m&&m.regionCount===model.rooms.length){
  // Update anchors only after a normal completed edit, and never write
  // anchors during transient room splits/merges or active pointer movement.
  m.seed=r.seed.slice();m.samples=r.samples.map(p=>p.slice());
 }}
}
function paintRoomFills(rooms){if(!zoneColors)return;g.save();g.globalAlpha=.13;
 for(const r of rooms){g.fillStyle=r.color;g.beginPath();for(const ring of [r.outer,...r.holes]){g.moveTo(...scr(ring[0]));for(const p of ring.slice(1))g.lineTo(...scr(p));g.closePath()}g.fill('evenodd')}
 g.restore();
}
function paintRoomLabels(rooms,dimensionBoxes){
 roomLabelHits=[];if(!zoneColors)return;g.save();g.font='12px system-ui';g.textAlign='center';g.textBaseline='middle';
 const hits=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 for(const r of rooms){
  const maxWidth=Math.min(160,r.clearance*z*1.65);if(maxWidth<32||r.clearance*z<17)continue;
  const value=r.area.toFixed(2)+' м²';let name=r.name;
  while(name.length>2&&g.measureText(name).width>maxWidth-10)name=name.slice(0,-2)+'…';
  let width=Math.max(g.measureText(name).width,g.measureText(value).width)+10,height=32;
  if(width>maxWidth)continue;
  const seed=scr(r.seed),positions=[seed,...r.samples.map(scr)];
  for(const d of [15,30,45,60,90])for(const [dx,dy] of [[0,d],[0,-d],[d,0],[-d,0],[d,d],[-d,d],[d,-d],[-d,-d]])positions.push([seed[0]+dx,seed[1]+dy]);
  let spot=null;
  for(const [x,y] of positions){const b=[x-width/2,y-height/2,x+width/2,y+height/2];
   if(b[0]<0||b[1]<0||b[2]>c.clientWidth||b[3]>c.clientHeight||dimensionBoxes.some(q=>hits(b,q)))continue;
   const corners=[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]],[x,y]];
   if(!corners.every(p=>OBMERRooms.contains(r,[(p[0]-ox)/z,(p[1]-oy)/z])))continue;
   spot={x,y,b};break;
  }
  if(!spot)continue;const {x,y,b}=spot;
  g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--panel');g.globalAlpha=.92;g.fillRect(b[0],b[1],width,height);g.globalAlpha=1;
  g.strokeStyle=r.color;g.lineWidth=1;g.strokeRect(b[0],b[1],width,height);g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--ink');g.fillText(name,x,y-7);g.fillText(value,x,y+7);
  dimensionBoxes.push(b);roomLabelHits.push({x:b[0],y:b[1],w:width,h:height,index:r.index});
 }
 g.restore();
}
function planks(){const L=+$('plen').value,res=+$('pres').value;if(!(L>=500&&res>=0))return;db.plank=L;db.res=res;save();
const total=P().rooms.reduce((t,r)=>t+(plinth(r.s)||0),0),partial=P().rooms.some(r=>roomModel(r.s).error);$('pout').textContent=(partial?'По распознанным планам: ':'')+`Плинтус ${total.toFixed(2)} м, с запасом ${(total*(1+res/100)).toFixed(2)} м: планок ${Math.ceil(total*(1+res/100)*1000/L-1e-9)} шт.`}
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function bar(){$('proj').textContent=P().name;$('rooms').innerHTML=P().rooms.map((r,j)=>`<option value="${j}" ${j==db.j?'selected':''}>${esc(r.name)}</option>`).join('')}
function go(i,j){masterMenuSet(false);db.i=i;db.j=j;s=P().rooms[j].s;hist=[];future=[];historyFuture=[];resetDraft();sel=dsel=xs=fs=os=-1;dm=xm=null;norm();z=.06;ox=oy=40;bar();fit();draw()}
function stats(r){const model=roomModel(r);return model.error?null:[model.total.area,model.total.perimeter,model.total.walls]}
const dlg=$('dlg'),show=html=>{$('body').innerHTML=html;if(!dlg.open)dlg.showModal()};
// Bluetooth rangefinder bridge. It discovers GATT services and exposes raw notifications;
// proprietary payload decoding is deliberately kept separate until a device protocol is verified.
let bleDevice=null,bleServer=null,bleLog=[],bleLastText='';
const bleUUIDs=['device_information','battery_service'];
const hexView=v=>Array.from(new Uint8Array(v.buffer,v.byteOffset,v.byteLength)).map(x=>x.toString(16).padStart(2,'0')).join(' ');
function bleStatus(t){const el=$('blestatus');if(el)el.textContent=t}
function bleRender(){
 const el=$('blelog');if(el)el.textContent=bleLog.slice(-14).join('\n')||'Пока нет данных.';
 const b=$('bt');if(b)b.classList.toggle('connected',!!(bleDevice&&bleServer&&bleServer.connected));
}
function bleLogAdd(t){bleLog.push(new Date().toLocaleTimeString()+'  '+t);bleRender()}
function blePayload(e){
 const v=e.target.value,bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength),hex=hexView(v);
 let text='';try{text=new TextDecoder().decode(bytes).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').trim()}catch{}
 bleLastText=text;bleLogAdd('Уведомление '+e.target.uuid+': '+(text||hex));
 // Only suggest a value for readable text payloads. Binary payloads remain visible as raw hex.
 if(text){const m=text.match(/(?:^|[^\d])(\d+(?:[.,]\d+)?)\s*(mm|мм|cm|см|m|м)?(?:$|[^a-zа-я])/i);if(m){let n=Number(m[1].replace(',','.'));const u=(m[2]||'mm').toLowerCase();if(['cm','см'].includes(u))n*=10;if(['m','м'].includes(u))n*=1000;if(Number.isFinite(n)&&n>0&&n<100000){const inp=$('blemm');if(inp)inp.value=Math.round(n);bleStatus('Получено значение-кандидат: '+Math.round(n)+' мм. Проверьте и нажмите «Вставить».')}}}
}
async function bleConnect(){
 if(!navigator.bluetooth)return bleStatus('Web Bluetooth недоступен. Открой Мастер по HTTPS в Chrome на Android.');
 try{
  const custom=$('bleuuid')?.value.trim();const optional=[...bleUUIDs];if(custom)optional.push(custom);
  bleStatus('Выбери дальномер в системном окне Bluetooth…');
  bleDevice=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:optional});
  bleDevice.addEventListener('gattserverdisconnected',()=>{bleServer=null;bleStatus('Дальномер отключён.');bleLogAdd('Соединение закрыто');bleRender()});
  bleStatus('Подключение к '+bleDevice.name+'…');bleServer=await bleDevice.gatt.connect();
  bleStatus('Подключено: '+(bleDevice.name||'без имени')+'. Ищу сервисы…');bleLogAdd('Подключено к '+(bleDevice.name||bleDevice.id));
  const services=await bleServer.getPrimaryServices();let found=0;
  for(const service of services){
   bleLogAdd('Сервис: '+service.uuid);
   let chars=[];try{chars=await service.getCharacteristics()}catch(err){bleLogAdd('Нет доступа к характеристикам: '+err.message);continue}
   for(const ch of chars){const props=Object.keys(ch.properties).filter(k=>ch.properties[k]);bleLogAdd('  '+ch.uuid+' ['+props.join(', ')+']');
    if(ch.properties.notify||ch.properties.indicate){try{ch.addEventListener('characteristicvaluechanged',blePayload);await ch.startNotifications();found++}catch(err){bleLogAdd('  Подписка не удалась: '+err.message)}}
    else if(ch.properties.read){try{const v=await ch.readValue();bleLogAdd('  READ '+hexView(v))}catch(err){bleLogAdd('  Чтение не удалось: '+err.message)}}
   }
  }
  bleStatus(found?'Подключено. Активных потоков данных: '+found+'.':'Подключено, но уведомляемых характеристик не найдено. Нужен профиль протокола устройства.');bleRender();
 }catch(err){bleStatus(err.name==='NotFoundError'?'Устройство не выбрано.':(err.message||'Не удалось подключиться.'));bleLogAdd('Ошибка: '+err.message)}
}
function bleDialog(){
 show(`<b>Подключение дальномера</b><div class="toolnote">Мастер ищет BLE-устройства, подключается и показывает доступные GATT-сервисы и данные. Для автоматического измерения потребуется проверить протокол конкретной модели.</div><label>UUID пользовательского сервиса (если известен)<input id="bleuuid" placeholder="Например: 0000xxxx-0000-1000-8000-00805f9b34fb" style="width:100%"></label><div class="row"><button id="bleconnect">Найти и подключить</button><button id="bledisconnect">Отключить</button></div><div id="blestatus" class="toolnote">Не подключено.</div><div class="blelog" id="blelog">Пока нет данных.</div><b>Вставить измерение</b><div class="measurebox"><input id="blemm" type="number" inputmode="decimal" placeholder="Расстояние, мм"><button id="bleapply">Вставить в стену</button></div><div class="toolnote">Сначала выбери стену на плане. Для внутренней стены выбери её нажатием. Значение проверяй перед применением.</div>`);
 $('bleconnect').onclick=bleConnect;
 $('bledisconnect').onclick=()=>{if(bleDevice?.gatt?.connected)bleDevice.gatt.disconnect();bleServer=null;bleStatus('Отключено.');bleRender()};
 $('bleapply').onclick=()=>{const v=Number($('blemm').value);if(!(v>0&&v<100000))return bleStatus('Введите корректную длину в миллиметрах.');
  if(xs>=0){const side=selectedPartitionSide(),error=setPartitionFaceLength(xs,v,s.x[xs].t,side);if(error)return bleStatus(error);showPartitionFace(s.x[xs],side);draw('Измерение '+Math.round(v)+' мм применено к выбранной грани.');}
  else if(sel>=0){snapshot();s.m[sel]=Math.round(v);solve();draw('Измерение '+Math.round(v)+' мм применено к наружной стене.');}
  else return bleStatus('Сначала выбери стену на плане.');
  bleStatus('Измерение применено: '+Math.round(v)+' мм.');
 };
 bleRender();
}
$('bt').onclick=bleDialog;
function projects(){show('<b>Объекты</b>'+db.list.map((o,i)=>`<button data-o="${i}">${i==db.i?'✓ ':''}${esc(o.name)}</button>`).join('')+
`<div class="row"><button data-a="new">+ Объект</button><button data-a="name">Имя</button><button data-a="del">Удалить</button></div><button data-a="checkpoint240">Контрольные сохранения</button><button data-a="defaults">Настройки и шаблоны</button><label for="notes">Заметки по объекту</label><textarea id="notes" rows="4">${esc(P().notes)}</textarea><div class="row"><button data-a="out">Сохранить копию</button><button data-a="in">Загрузить копию</button></div>`);
$('notes').oninput=()=>{P().notes=$('notes').value;save()}}
const zoneColorNames=['Синий','Зелёный','Лиловый','Янтарный','Розовый','Бирюзовый','Оливковый','Фиолетовый'];
const roomNumbers=r=>[r.area,r.perimeter,r.volume,r.walls,r.plinth];
function roomTable(model){
 if(model.error)return '<p>'+esc(model.error)+'</p>';
 const head='<tr><th>Помещение</th><th>Пол, м²</th><th>Перим., м</th><th>Объём, м³</th><th>Стены, м²</th><th>Плинтус, м</th></tr>';
 const rows=model.rooms.map(r=>'<tr><td>'+esc(r.name)+'<br><small>H '+(r.minHeight===r.maxHeight?r.minHeight:r.minHeight+'–'+r.maxHeight)+' мм</small></td>'+roomNumbers(r).map(v=>'<td>'+v.toFixed(2)+'</td>').join('')+'</tr>').join('');
 return '<div class="zone-table"><table>'+head+rows+'<tr><th>Итого</th>'+roomNumbers(model.total).map(v=>'<th>'+v.toFixed(2)+'</th>').join('')+'</tr></table></div>';
}
function openingSchedule(plan){
 const rows=[];
 for(const [index,o] of (plan.o||[]).entries()){const ht=OH(o),door=o.t==='d',detail=o.detail||{},metric=openingMetric22(detail,plan.tw?.[o.w]??plan.t??0,o.wd,ht,door);rows.push({type:door?'Дверь':'Окно',wall:'Стена '+(o.w+1),off:o.off,width:o.wd,height:ht,sill:OS(o),...metric,detail,index})}
 for(const [i,w] of (plan.x||[]).entries())for(const [j,d] of (w.o||[]).entries()){const ht=Math.min(d[2]??2100,plan.h||2700),detail=d[4]||{},metric=openingMetric22(detail,w.t,d[1],ht,true);rows.push({type:'Дверь',wall:'Перегородка '+(i+1),off:d[0],width:d[1],height:ht,sill:0,...metric,detail,i,j})}
 return rows;
}
function openingTable(plan,edit=false){
 const rows=openingSchedule(plan);if(!rows.length)return '<p>Проёмов нет.</p>';
 return '<div class="zone-table"><table><tr><th>Проём</th><th>Ш×В, мм</th><th>Отступ / от пола, мм</th><th>Глубина, мм</th><th>Откосы, м²</th></tr>'+rows.map(r=>'<tr><td>'+r.type+'<br><small>'+r.wall+'</small>'+(edit?'<br><button data-od22="'+(r.i===undefined?'o:'+r.index:'i:'+r.i+':'+r.j)+'">Замеры</button>':'')+'</td><td>'+r.width+' × '+r.height+(edit&&r.i!==undefined?'<br><button data-dh="'+r.i+':'+r.j+'">Высота</button><button data-ds="'+r.i+':'+r.j+'">Открывание</button>':'')+'</td><td>'+r.off+' / '+r.sill+'</td><td>'+r.depth+'</td><td>'+r.reveal.toFixed(2)+'</td></tr>').join('')+'<tr><th colspan="4">Откосы, всего</th><th>'+rows.reduce((t,r)=>t+r.reveal,0).toFixed(2)+'</th></tr></table></div><small>Откосы по измеренной глубине каждой стороны, при отсутствии замера — по толщине стены; дверь — 3 стороны, окно — 4.</small>';
}
function setInnerDoorHeight(i,j,h){const d=s.x[i]?.o?.[j];if(!d||!Number.isFinite(h)||h<200||h>s.h)return 'Высота от 200 мм до высоты потолка.';snapshot();d[2]=h;draw();return ''}
function openingDialog(){show('<b>Ведомость проёмов</b>'+openingTable(s,true)+openingDetailsTable22(s));dlg.querySelectorAll('[data-od22]').forEach(b=>b.onclick=()=>{const [k,i,j]=b.dataset.od22.split(':');openingDetailDialog22(k==='i',+i,+j,openingDialog)});dlg.querySelectorAll('[data-dh]').forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.dh.split(':').map(Number),d=s.x[i].o[j],h=prompt('Высота двери, мм',d[2]??Math.min(2100,s.h));if(h===null)return;const e=setInnerDoorHeight(i,j,Number(h));if(e)return alert(e);openingDialog()});dlg.querySelectorAll('[data-ds]').forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.ds.split(':').map(Number),d=doorEntries().find(v=>!v.outer&&v.i===i&&v.j===j);if(d)doorDialog(d)})}
$('openings').onclick=openingDialog;
function roomList(){
 const m=roomModel(s),report='<button id="roomFinishReport">Ведомость отделки и объёмы работ</button>';show('<b>Помещения — '+esc(P().rooms[db.j].name)+'</b>'+(m.error?'<p>'+esc(m.error)+'</p>'+report:m.rooms.length?'<div class="zone-list">'+m.rooms.map(r=>'<div class="zone-item"><div><b><span class="zone-dot" style="background:'+r.color+'"></span>'+esc(r.name)+'</b><br><small>'+r.area.toFixed(2)+' м² · H '+r.height+' мм · '+r.volume.toFixed(2)+' м³</small></div><button data-zone="'+r.index+'">Изменить</button></div>').join('')+'</div>'+report+roomTable(m):'<p>Свободных помещений нет.</p>'+report));
 dlg.scrollTop=0;$('body').scrollTop=0;
 dlg.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>roomEditor(Number(b.dataset.zone)));
 $('roomFinishReport').onclick=finishReportDialog;
}
function roomEditor(index){
 const r=roomModel(s).rooms[index];if(!r)return roomList();
 show('<b>Свойства помещения</b><label class="zone-field">Название<input id="zname" maxlength="80" value="'+esc(r.name)+'"></label><label class="zone-field">Высота потолка, мм (пусто — общая высота '+s.h+')<input id="zheight" type="number" inputmode="numeric" min="100" max="20000" placeholder="'+s.h+'" value="'+(r.meta?.h??'')+'"></label><label class="zone-field">Цвет<select id="zcolor">'+OBMERRooms.palette.map((color,i)=>'<option value="'+color+'"'+(color===r.color?' selected':'')+'>'+zoneColorNames[i]+'</option>').join('')+'</select></label>'+['floor','wall','ceiling'].map((k,i)=>'<label class="zone-field">'+['Пол — материал','Стены — материал','Потолок — материал'][i]+'<input id="zf'+k+'" maxlength="80" value="'+esc(r.meta?.finish?.[k]||'')+'"></label>').join('')+roomTable({rooms:[r],total:r,error:null})+'<div class="row"><button id="zback">Назад</button><button id="zsave">Сохранить</button></div>');
 dlg.scrollTop=0;$('body').scrollTop=0;
 $('zback').onclick=roomList;$('zsave').onclick=()=>{
  const text=$('zheight').value.trim(),h=text===''?null:Number(text),name=$('zname').value.trim().slice(0,80),color=$('zcolor').value;
  if(h!==null&&(!Number.isFinite(h)||h<100||h>20000))return alert('Введите высоту от 100 до 20000 мм.');
  const result=roomModel(s),current=result.rooms[index];if(!current)return roomList();
  snapshot();const data=Array.isArray(s.roomData)?s.roomData.slice():[],i=data.indexOf(current.meta),meta={...current.meta,name:name||'Помещение '+(index+1),h,color:OBMERRooms.palette.includes(color)?color:current.color,seed:current.seed.slice(),samples:current.samples.map(p=>p.slice()),regionCount:result.rooms.length,finish:Object.fromEntries(['floor','wall','ceiling'].map(k=>[k,String($('zf'+k).value||'').trim().slice(0,80)]))};
  if(i>=0)data[i]=meta;else data.push(meta);s.roomData=data;draw('Свойства помещения сохранены.');roomList();
 };
}
$('zones').onclick=roomList;$('zonecolor').onclick=()=>{zoneColors=!zoneColors;draw()};
function summary(){
 const models=P().rooms.map(r=>({name:r.name,model:roomModel(r.s)})),total=OBMERRooms.totals(models.flatMap(r=>r.model.rooms)),incomplete=models.some(r=>r.model.error);
 show('<b>Сводка: '+esc(P().name)+'</b><div class="zone-table"><table><tr><th>План</th><th>Пол, м²</th><th>Перим., м</th><th>Объём, м³</th><th>Стены, м²</th><th>Плинтус, м</th></tr>'+models.map(r=>'<tr><td>'+esc(r.name)+'</td>'+(r.model.error?'<td colspan="5">'+esc(r.model.error)+'</td>':roomNumbers(r.model.total).map(v=>'<td>'+v.toFixed(2)+'</td>').join(''))+'</tr>').join('')+'<tr><th>Итого'+(incomplete?' (частично)':'')+'</th>'+roomNumbers(total).map(v=>'<th>'+v.toFixed(2)+'</th>').join('')+'</tr></table></div>'+models.map(r=>'<b>Экспликация: '+esc(r.name)+'</b>'+roomTable(r.model)).join('')+'<b>Ведомость отделки</b>'+finishTable(models.flatMap(r=>r.model.rooms))+'<h3>Ведомость объёмов работ</h3>'+workTable21(P().rooms.map(r=>r.s))+'<div class="row"><label style="flex:1">Длина планки, мм<input id="plen" type="number" inputmode="numeric" value="'+(db.plank||2500)+'" style="width:100%"></label><label style="flex:1">Запас, %<input id="pres" type="number" inputmode="numeric" value="'+(db.res??5)+'" style="width:100%"></label></div><div id="pout"></div><button id="estimateSum250">Смета материалов и работ</button><button id="materials224">Ведомость материалов</button><button id="masterSurveySum">Контроль замеров</button><button id="masterSpecSum">Спецификация / CSV</button><button id="masterCleanSum279">Чистовые размеры</button><button id="masterCollisionSum279">Коллизии</button><button id="masterBudget299">Бюджет объекта</button><button id="masterPurchase289">Комплектация</button><button id="pdf">PDF-отчёт</button>');
 $('masterSurveySum').onclick=masterSurveyDialog;$('masterSpecSum').onclick=masterSpecDialog;$('masterCleanSum279').onclick=cleanDialog279;$('masterCollisionSum279').onclick=collisionDialog279;$('masterBudget299').onclick=expensesDialog299;$('masterPurchase289').onclick=purchaseDialog289;$('estimateSum250').onclick=estimateDialog250;$('materials224').onclick=materialsDialog224;$('pdf').onclick=printOptions;$('plen').onchange=$('pres').onchange=planks;planks()
}
$('proj').onclick=projects;$('sum').onclick=summary;$('shut').onclick=()=>dlg.close();
$('rooms').onchange=()=>go(db.i,+$('rooms').value);
$('room').onclick=()=>{const n=prompt('Название нового плана (комнаты)','План '+(P().rooms.length+1));if(!n)return;P().rooms.push({name:n,s:emptyPlan224()});go(db.i,P().rooms.length-1)};
$('body').onclick=e=>{const d=e.target.dataset;if(d.o!==undefined){go(+d.o,0);dlg.close()}
if(d.a=='checkpoint240')checkpointDialog240();if(d.a=='new')newProjectDialog224();if(d.a=='defaults')defaultsDialog224();
if(d.a=='name'){const n=prompt('Новое название',P().name);if(n){P().name=n;save();bar();projects()}}
if(d.a=='del'){if(!confirm('Удалить объект «'+P().name+'» со всеми планами?'))return;db.list.splice(db.i,1);if(!db.list.length)db.list.push(obj('Объект 1'));go(0,0);projects()}
if(d.a=='out'){saveFile(JSON.stringify(db),'project-backup.json','application/json')}
if(d.a=='in')$('file').click()};
$('file').onchange=async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;
try{const v=JSON.parse(await f.text());if(!OBMERCore.validDatabase(v))throw 0;
if(!confirm('Заменить все объекты данными из копии?'))return;db=v;db.version=APP_VERSION;db.list.forEach(o=>(o.rooms||[]).forEach(r=>{const q=r.s;if(q){q.schema=2;q.units='mm';q.meta=q.meta||{name:'',notes:''};q.x=q.x||[];q.o=q.o||[];q.m=q.m||[];q.tw=q.tw||[];q.e=q.e||[];q.dimOffsets=q.dimOffsets||{}}}));db.i=0;db.j=0;go(0,0);save();dlg.close()}catch(e){alert('Это не резервная копия приложения.')}};
bar();
const OH=o=>o.ht??(o.t=='d'?2100:1400),OS=o=>o.sill??(o.t=='d'?0:900);
function elevation(i){return elevationDrawing(i)}
const num=(id,v,label)=>`<label>${label}<input id="${id}" type="number" inputmode="numeric" value="${v}" style="width:100%"></label>`;
function wallView(i){const list=s.o.map((o,k)=>[o,k]).filter(([o])=>o.w==i),E=(s.e||[]).map((e,k)=>[e,k]).filter(([e])=>e.w==i);
show('<b>'+wallTitle(i)+'</b><button id="openEv21">Редактировать развёртку</button>'+elevation(i)+list.map(([o,k])=>`<div class="row" data-k="${k}">${num('a'+k,o.off,'Отступ')}${num('b'+k,o.wd,o.t=='d'?'Дверь':'Окно')}${num('c'+k,OH(o),'Высота')}${num('d'+k,OS(o),'От пола')}<button data-x="o${k}" style="flex:0 0 auto;padding-inline:10px">✕</button></div>`).join('')+E.map(([e,k])=>`<div class="row">${serviceSpec(e)[0]}: ${e.x} от угла, ${e.y} от пола<button data-x="e${k}" style="flex:0 0 auto;padding-inline:10px">✕</button></div>`).join('')+
`<label>Тип точки<select id="ekind">${serviceOptions()}</select></label><div class="row">${num('ex',500,'Точка: от угла')}${num('ey',300,'от пола')}<button id="eadd" style="flex:0 0 auto;padding-inline:10px">+</button></div>`+wallPhotoPanel(i));
const L=len(...walls()[i].slice(0,2));
for(const[o,k]of list)for(const[c,key]of[['a','off'],['b','wd'],['c','ht'],['d','sill']])$(c+k).onchange=()=>{const n={...o,off:+$('a'+k).value,wd:+$('b'+k).value,ht:+$('c'+k).value,sill:+$('d'+k).value};
if(!OBMERCore.validOpening(n,L,s.h,s.o.filter((x,j)=>j!==k&&x.w===i))){alert('Проём не помещается на стене.');return wallView(i)}snapshot();s.o[k]=n;draw();wallView(i)};
$('openEv21').onclick=()=>openWallElevation(i);bindWallPhotos(i);$('eadd').onclick=()=>{const x=+$('ex').value,y=+$('ey').value;if(x<0||x>L||y<0||y>s.h)return alert('Точка вне стены.');snapshot();(s.e=s.e||[]).push({w:i,x,y,kind:$('ekind').value||'socket'});draw();wallView(i)};
dlg.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{snapshot();const k=+b.dataset.x.slice(1);(b.dataset.x[0]=='o'?s.o:s.e).splice(k,1);draw();wallView(i)})}
const photoSvg=f=>{const u=f.W/30;return`<svg viewBox="0 0 ${f.W} ${f.H}" width="100%"><image href="${f.img}" width="${f.W}" height="${f.H}"/>${f.lines.map(([a,b,c,d,t])=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#ffd400" stroke-width="${u/5}"/><text x="${(a+c)/2}" y="${(b+d)/2-u/3}" font-size="${u*1.4}" text-anchor="middle" fill="#ffd400" stroke="#000" stroke-width="${u/4}" paint-order="stroke">${esc(t)}</text>`).join('')}${(f.marks||[]).map(([x,y,t])=>'<circle cx="'+x+'" cy="'+y+'" r="'+u/3+'" fill="#ffd400" stroke="#000" stroke-width="'+u/8+'"/><text x="'+x+'" y="'+(y-u*.6)+'" font-size="'+u*1.25+'" text-anchor="middle" fill="#ffd400" stroke="#000" stroke-width="'+u/5+'" paint-order="stroke">'+esc(t)+'</text>').join('')}${photoAnnotations230(f)}${globalThis.PhotoMarkup?.layer(f.photoMarkupV1,f.W,f.H)||''}</svg>`};
function photoLinkText(f){const a=resolvePhotoWall(f);return a?esc(a.r.name)+' · '+esc(wallTitle(a.i,a.inner,a.side)):f.link?'Нужно выбрать стену заново':'Без привязки'}
function photos(){const a=P().photos=P().photos||[];show('<b>Фото объекта</b><button id="padd">+ Фото</button>'+a.map((f,k)=>`<div data-p="${k}"><b>Фото ${k+1}</b><p>${photoLinkText(f)}</p>${photoSvg(f)}</div>`).join(''));
$('padd').onclick=()=>{pendingPhotoWall=null;$('pfile').click()};dlg.querySelectorAll('[data-p]').forEach(d=>d.onclick=()=>photo(+d.dataset.p))}
function photo(k,mode='size',color='#ffd400'){const f=P().photos[k];let first;show('<b>Разметка фото</b><p>'+photoLinkText(f)+'</p><label><input id="hiddenPhoto299" type="checkbox" '+(f.hiddenWork299?'checked':'')+'> Скрытые работы</label><label>Примечание<input id="pnote" maxlength="300" value="'+esc(f.note||'')+'"></label><div class="row"><button id="plink">Выбрать стену</button><button id="punlink">Отвязать фото</button><button id="pwall">К стене</button></div><div class="row"><select id="photoMode230" aria-label="Разметка"><option value="size">Размер</option><option value="mark">Пометка</option><option value="arrow">Стрелка / выноска</option><option value="rect">Контур</option><option value="note">Комментарий</option></select><select id="photoColor230" aria-label="Цвет"><option value="#ffd400">Жёлтый</option><option value="#ff5050">Красный</option><option value="#43bfff">Синий</option><option value="#62ed79">Зелёный</option><option value="#ffffff">Белый</option></select></div>'+photoSvg(f)+'<button id="pdraw" style="width:100%;margin:5px 0">✎ Рисовать на фото</button><div class="row"><button id="pback">Назад</button><button id="pmark">+ Пометка</button><button id="pundo">Убрать разметку</button><button id="pdel">Удалить фото</button></div>');
$('photoMode230').value=mode;$('photoColor230').value=color;$('photoMode230').onchange=()=>{mode=$('photoMode230').value;first=null;dlg.querySelector('b').textContent='Разметка фото'};$('photoColor230').onchange=()=>{color=$('photoColor230').value};
const v=dlg.querySelector('svg');v.onclick=e=>{const r=v.getBoundingClientRect(),p=[(e.clientX-r.left)*f.W/r.width,(e.clientY-r.top)*f.H/r.height];if(mode==='mark'||mode==='note'){const t=prompt('Комментарий');if(t){if(mode==='mark')(f.marks||=[]).push([...p,t]);else(f.annotations230||=[]).push({kind:'note',p:[p],color,text:t});save()}return photo(k,mode,color)}if(!first){first=p;dlg.querySelector('b').textContent='Теперь вторая точка';return}
const t=prompt(mode==='size'?'Размер, мм или описание':'Подпись (необязательно)','');if(t!==null){if(mode==='size'){if(t)f.lines.push([...first,...p,t])}else(f.annotations230||=[]).push({kind:mode,p:[first,p],color,text:t});save()}photo(k,mode,color)};
$('hiddenPhoto299').onchange=()=>{f.hiddenWork299=$('hiddenPhoto299').checked;save()};$('pnote').onchange=()=>{f.note=$('pnote').value;save()};$('plink').onclick=()=>choosePhotoWall(k);$('punlink').onclick=()=>{delete f.link;save();photo(k)};$('pwall').hidden=!resolvePhotoWall(f);$('pwall').onclick=()=>{const a=resolvePhotoWall(f);if(!a)return;const j=P().rooms.indexOf(a.r);if(j!==db.j)go(db.i,j);openWallElevation(a.i,a.inner,a.side)};$('pdraw').onclick=async()=>{try{const result=await PhotoMarkup.open({src:f.img,rows:f.photoMarkupV1,title:'Рисовать на фото',name:'Фото '+(k+1)});if(result!==null){f.photoMarkupV1=result;save();photo(k,mode,color)}}catch(e){alert(e.message)}};$('pback').onclick=photos;$('pmark').onclick=()=>{mode='mark';$('photoMode230').value=mode;first=null;dlg.querySelector('b').textContent='Коснитесь места пометки'};$('pundo').onclick=()=>{if(['arrow','rect','note'].includes(mode)&&f.annotations230?.length){const i=f.annotations230.findLastIndex(q=>q.kind===mode);if(i>=0)f.annotations230.splice(i,1)}else if(mode==='mark'&&f.marks?.length)f.marks.pop();else if(mode==='size'&&f.lines.length)f.lines.pop();save();photo(k,mode,color)};$('pdel').onclick=()=>{if(confirm('Удалить фото?')){P().photos.splice(k,1);save();photos()}}}
$('pfile').onchange=async()=>{const file=$('pfile').files[0],link=pendingPhotoWall,project=P();pendingPhotoWall=null;$('pfile').value='';if(!file)return;let im;try{im=await createImageBitmap(file)}catch(e){alert('Не удалось открыть фото.');return}const k=Math.min(1,1000/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=im.width*k;cv.height=im.height*k;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);im.close?.();
if(P()!==project)return alert('Проект изменился. Добавьте фото повторно.');const list=P().photos=P().photos||[];list.push({img:cv.toDataURL('image/jpeg',.7),W:cv.width,H:cv.height,lines:[],...(link?{link}:{})});save();if(link||!walls().length&&!s.x.length)photo(list.length-1);else choosePhotoWall(list.length-1)};
function report(options={}){
 dlg.close();options={paper:'A4',orientation:'landscape',scale:0,elev:true,engineering:true,furniture:true,photos:true,...options};const original=s,j0=db.j,x0=xs;
 const project=P(),allRooms=project.rooms.flatMap(r=>roomModel(r.s).rooms),album=albumComposer(project,options);
 const printedPhotos=new Set(),projectInfo='<div class="album-project"><b>'+esc(project.name)+'</b><p>Планов: '+project.rooms.length+' · помещений: '+allRooms.length+' · '+esc(new Date().toLocaleDateString('ru-RU'))+'</p>'+(project.notes?'<p class="album-note">'+esc(project.notes)+'</p>':'')+'</div>';
 if(project.rooms.length>1&&(!options.role240||options.role240==="all"||options.role240==="custom"))album.tables('Мастер · Альбом замеров',[['Ведомость отделки объекта',finishTable(allRooms)],['Ведомость объёмов работ',workTable21(project.rooms.map(r=>r.s))]],projectInfo,'album-cover');

 try{project.rooms.forEach((r,j)=>{s=r.s;db.j=j;xs=-1;const m=roomModel(s),v=stats(s),saved=s.layers;s.layers={};try{
 for(const [i,sheet] of planSheetSet(options).entries())album.plan((project.rooms.length===1&&i===0?'Мастер · Альбом замеров · ':'')+r.name+' · '+sheet.title,sheet.html);
 if(options.sections230){const paper=albumPaper(options);for(const q of s.sections230||[])album.plan(r.name+' · '+q.name,albumSvg(sectionSvg230(q),paper.w,paper.bodyH-5,'album-wall-svg').html)}
 const tables=[...(options.engineering!==false&&options.plumbing!==false&&heatTable259()?[['Контуры тёплого пола',heatTable259()]]:[]),...(options.network250&&networkTable250(options.role240)?[['Инженерные схемы',networkTable250(options.role240)]]:[]),...(levelProfileTable240()?[['Толщины и уровни пола',levelProfileTable240()]]:[]),...(options.comparison240?[['Фактические и проектные размеры',comparisonTable240()]]:[]),['Экспликация помещений',roomTable(m)],['Высоты потолков',ceilingTable(m)],...(options.clean279&&cleanTable279()?[['Чистовые размеры',cleanTable279()]]:[]),...(options.surveyMap289?[['Карты замеров',levelReport289()]]:[]),...(options.ceilingProfiles289?[['Профили потолков',ceilingProfileTable289()]]:[]),...(options.remarks299&&(s.remarks299||[]).length?[['Замечания',remarksTable299()]]:[]),['Ведомость проёмов',openingTable(s)],...(openingDetailsTable22(s)?[['Детальные замеры проёмов',openingDetailsTable22(s)]]:[]),...(options.engineering?[['Инженерные точки',engineeringTable(s,false,options.role240)]]:[]),['Ведомость отделки',finishTable(m.rooms)],['Ведомость объёмов работ',workTable21([s])]];
 if(options.role240==="electric"||options.role240==="plumber"){const engineering=options.engineering?[[options.role240==="electric"?"Электрика":"Сантехника",engineeringTable(s,false,options.role240)]]:[];if(options.role240==='plumber'&&options.plumbing!==false&&heatTable259())engineering.push(['Контуры тёплого пола',heatTable259()]);if(options.network250&&networkTable250(options.role240))engineering.push(['Инженерные схемы',networkTable250(options.role240)]);if(engineering.length)album.tables(r.name+" · Ведомости",engineering);}else album.tables((project.rooms.length===1&&options.overview===false?'Мастер · Альбом замеров · ':'')+r.name+' · Ведомости',tables,(project.rooms.length===1?projectInfo:'')+(v?'<p class="album-metrics">Пол '+v[0].toFixed(2)+' м² · периметр '+v[1].toFixed(2)+' м · стены '+v[2].toFixed(2)+' м² · плинтус '+plinth(s).toFixed(2)+' м</p>':''));
 if(options.elev||options.photos)for(const e of pdfElevationEntries()){const attached=options.photos?photosForWall(e.i,e.inner,e.side):[];if(!options.elev&&!attached.length)continue;
 const d=elevationData(e.i,e.inner,e.side);if(!attached.length&&['electric','plumber'].includes(options.role240)&&!d.sv.some(r=>options.role240==='electric'?['electrical','ventilation'].includes(serviceSpec(r)[2]):serviceSpec(r)[2]==='plumbing'))continue;const complex=d.sv.length>6||d.opens.length>2||d.segments.length>3;for(const {i} of attached)printedPhotos.add(i);
 album.wall(r.name+' · '+e.name,elevationDrawing(e.i,e.inner,e.side,false,options),wallFinishTable21(e.i,e.inner,e.side,undefined,false),r.name+' · Развёртки стен',attached,r.name,complex);
 }

 }finally{s.layers=saved}});
 if(options.photos){const unlinked=(project.photos||[]).map((f,i)=>({f,i})).filter(({i})=>!printedPhotos.has(i));if(unlinked.length)album.photos('Прочие фотографии',unlinked)}
 }finally{s=original;db.j=j0;xs=x0}
 if(options.estimate250)album.tables('Смета объекта',[['Материалы и работы',estimateTable250()]]);if(options.materials)album.tables('Ведомость материалов',[['Закупка по объекту',materialsTable224(project.rooms.map(r=>r.s))]]);
 if(options.preview270)return masterPdfPreview(album,options);$('print').innerHTML=album.render();setTimeout(()=>print(),300)}
$('photos').onclick=photos;$('view').onclick=()=>wallView(sel);
// 3D view: walls are prisms built from the plan, drawn back to front.
let yaw=.6,pitch=.9,zoom3=1,pan3X=0,pan3Y=0,low=false,transparent3=false,showCeiling3=false,isolateRoom3=-1;const pts3=new Map();
function openingModel(q,z,top,door,add){
 const L=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),T=Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]);if(L<100||top-z<100||T<1)return;
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),point=(u,v)=>mix(mix(q[0],q[1],u),mix(q[3],q[2],u),v),box=(u0,u1,v0,v1)=>[point(u0,v0),point(u1,v0),point(u1,v1),point(u0,v1)],k=Math.min(.18,45/L),d=Math.min(.45,25/T),bar=[232,229,220],mid=box(0,1,.5-d,.5+d);
 add(box(0,k,.5-d,.5+d),z,top,'furn',bar);add(box(1-k,1,.5-d,.5+d),z,top,'furn',bar);add(mid,top-45,top,'furn',bar);
 if(door){add(box(k,1-k,.5-d/2,.5+d/2),z+8,top-45,'furn',[154,115,77]);add(box(.75,.85,.5+d/2,.5+d),z+(top-z)*.45,z+(top-z)*.45+35,'furn',[80,82,85])}
 else{add(mid,z,z+45,'furn',bar);add(box(k,1-k,.5-d/5,.5+d/5),z+45,top-45,'glass',[140,190,224,.43]);if(L>950)add(box(.5-k/2,.5+k/2,.5-d,.5+d),z,top,'furn',bar)}
}
function prisms(){const rooms=roomModel(s).rooms,H=low?1200:Math.max(s.h,...rooms.map(r=>r.maxHeight)),out=[],add=(q,z0,z1,kind,col,bias)=>{const parts=kind==='wall'?wallHeightPieces(q,rooms,s.h):[{q,h:H,rooms:[]}];for(const p of parts){const top=Math.min(z1,H,p.h);if(top>z0)out.push({q:p.q,z0,z1:top,kind,col,bias,rooms:p.rooms})}},F3=faces();
if(layerOn('walls'))for(const q of solids())add(q,0,H,'wall');
if(layerOn('walls'))F3.forEach((w,i)=>{if(!w.t&&!s.o.some(o=>o.w==i))add([w.a,w.b,w.b,w.a],0,H,'wall')});
for(const o of s.o){const w=F3[o.w];if(!w)continue;const p=at(w.a,w.b,o.off),e=at(w.a,w.b,o.off+o.wd),q=[p,e,w.sh(e),w.sh(p)],z=OS(o),top=z+OH(o);if(layerOn('walls'))for(const piece of wallRuns240(w,o.off,o.off+o.wd)){add(piece,0,z,'wall');add(piece,top,H,'wall')}
if(layerOn('openings'))openingModel(q,z,top,o.t==='d',add)}
for(const w of s.x)for(const d of doors(w)){const q=gap(w,d),h=Math.min(d[2]??2100,s.h);if(layerOn('walls'))add(q,h,H,'wall');if(layerOn('openings'))openingModel(q,0,h,true,add)}
for(const o of s.f||[])if(furnitureVisible260(o))for(const[u0,u1,v0,v1,z0,z1,col,far]of parts(o))add(fbox(o,u0,u1,v0,v1,far),z0+(o.z0||0),z1+(o.z0||0),col[3]?'glass':'furn',col);
for(const r of engineeringRows(s)){const spec=serviceSpec(r);if(!layerOn(spec[2]))continue;const elec=spec[2]==='electrical',diam=elec?70:(r.diameter||60),radius=diam/2,depth=elec?15:35,col=[1,3,5].map(i=>parseInt(serviceColor(r).slice(i,i+2),16)),u=r.face?.u||[1,0],n=r.face?.n||[0,1],p=r.p,point=(a,b)=>[p[0]+u[0]*a+n[0]*b,p[1]+u[1]*a+n[1]*b],q=[point(-radius,1),point(radius,1),point(radius,depth),point(-radius,depth)];add(q,Math.max(0,r.h-radius),r.h+radius,'furn',col)}if(layerOn('structures230'))for(const v of featurePrisms230())if(!low||v.z0<H)out.push({...v,z1:low?Math.min(v.z1,H):v.z1});for(const v of ceilingPrisms279())if(!low||v.z0<H)out.push({...v,z1:low?Math.min(v.z1,H):v.z1});return out}
let wallEdgesCache3={key:null,edges:[]};
function wallFeatureEdges3(items){
 const walls=items.filter(b=>b.kind==='wall'),key=JSON.stringify(walls.map(b=>[b.q,b.z0,b.z1]));
 if(key!==wallEdgesCache3.key)wallEdgesCache3={key,edges:OBMERWallEdges3.build(walls,union)};
 return wallEdgesCache3.edges;
}
let geometryCache3;
function visibleGeometry3(isolated){const key=JSON.stringify([s.p,s.closed,s.x,s.o,s.f,s.e,s.services,s.ceilings,s.roomData,s.features230,s.floorZones240,s.wallProfiles240,s.wallIds,s.h,s.t,s.tw,s.layers,s.ceilingObjects279,P().symbols,low,isolateRoom3]);if(geometryCache3?.key!==key)geometryCache3={key,items:prisms().filter(b=>prismVisible(b,isolated))};return geometryCache3.items}
function draw3(){const cv=$('c3');if(glUnavailable)return;const gl=gl3||(gl3=initGl(cv));if(!gl){glUnavailable=true;$('v3').hidden=true;return draw('3D недоступно: браузер не поддерживает WebGL.');}const W=cv.clientWidth,H=cv.clientHeight,d=performanceRatio279();if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
const model=roomModel(s),isolated=model.rooms.find(r=>r.index===isolateRoom3),all=isolated?isolated.outer:s.p.concat(s.x.flatMap(w=>[w.a,w.b]),(s.f||[]).flatMap(f=>fpts(f)));if(all.length<2)return;
const X=all.map(p=>p[0]),Y=all.map(p=>p[1]),cx=(Math.min(...X)+Math.max(...X))/2,cy=(Math.min(...Y)+Math.max(...Y))/2,size=Math.hypot(Math.max(...X)-Math.min(...X),Math.max(...Y)-Math.min(...Y))+Math.max(s.h,...model.rooms.map(r=>r.maxHeight));
const k=Math.min(W,H)/size*.95*zoom3,co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
const rot=(x,y)=>[x*co-y*si,x*si+y*co],pr=(p,z)=>{const[x,y]=rot(p[0]-cx,p[1]-cy);return{x:W/2+pan3X+x*k,y:H/2+pan3Y+(y*sp-(z-s.h/3)*cp)*k,d:y*cp+z*sp}};
const list=[],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const visiblePrisms=visibleGeometry3(isolated);
for(const b of visiblePrisms){const[a0,a1,a2,a3]=b.q,n=Math.max(1,Math.ceil(Math.hypot(a1[0]-a0[0],a1[1]-a0[1])/500));
for(let i=0;i<n;i++){const q=[mix(a0,a1,i/n),mix(a0,a1,(i+1)/n),mix(a3,a2,(i+1)/n),mix(a3,a2,i/n)];
const area=q.reduce((t,p,j)=>{const r=q[(j+1)%4];return t+p[0]*r[1]-r[0]*p[1]},0),sg=area<0?-1:1;
const face=(v,fill,line)=>list.push({v,fill,line:b.kind==='wall'?[]:line});
const tint=f=>`rgb(${b.col.map(x=>Math.min(255,Math.round(x*f))).join(',')})`;
q.forEach((p,j)=>{if(b.kind=='glass'&&j!=0)return;if((j==1&&i<n-1)||(j==3&&i>0))return;const r=q[(j+1)%4],l=Math.hypot(r[0]-p[0],r[1]-p[1]);if(l<1)return;
let nv=[(r[1]-p[1])/l*sg,-(r[0]-p[0])/l*sg];let[nx,ny]=rot(nv[0],nv[1]);if(ny<0){if(b.kind!='glass')return;ny=-ny;nx=-nx}
const c=Math.round(175+50*ny+22*nx),end=j%2==1;
face([pr(p,b.z0),pr(r,b.z0),pr(r,b.z1),pr(p,b.z1)],b.kind=='glass'?(b.col?`rgba(${b.col})`:'rgba(110,180,230,.45)'):b.kind=='furn'?tint(c/215):transparent3?`rgba(${c},${c},${c-6},.28)`:`rgb(${c},${c},${c-6})`,end?[[0,3],[1,2],[0,1],[2,3]]:[[0,1],[2,3]])});
if(b.kind!='glass')face(q.map(p=>pr(p,b.z1)),b.kind=='furn'?tint(1.08):transparent3?'rgba(93,109,123,.28)':'#5d6d7b',[[0,1],[2,3]])}}
const solid=[],glass=[],edges=[],vert=(to,p,col,lift=0)=>to.push(p.x/W*2-1,1-p.y/H*2,-(p.d+lift)/(size*3),...col);
const rgba=f=>{if(f[0]=='#')return[1,3,5].map(i=>parseInt(f.substr(i,2),16)/255).concat(1);const n=f.match(/[\d.]+/g).map(Number);return[n[0]/255,n[1]/255,n[2]/255,n[3]??1]};
if(s.closed){const rooms=isolated?[isolated]:model.rooms;if(rooms.length){for(const r of rooms){for(const c of floorSurfaces240(r))for(let i=2;i<c.q.length;i++)for(const p of[c.q[0],c.q[i-1],c.q[i]])vert(solid,pr(p,c.h),rgba('#b59a78'));for(const q of s.floorZones240||[])if(OBMERCeilings.inRoom(r,q.p.reduce((p,v)=>[p[0]+v[0]/q.p.length,p[1]+v[1]/q.p.length],[0,0])))for(const [a,b] of OBMERCeilings.edges(q.p))list.push({v:[pr(a,0),pr(b,0),pr(b,q.h),pr(a,q.h)],fill:'#a38d72',line:[]});if(showCeiling3&&layerOn('ceilings'))for(const c of OBMERCeilings.surfaces(r))list.push({v:c.q.map(p=>pr(p,c.h)),fill:'rgba(214,157,52,.28)',line:[]});if(showCeiling3&&layerOn('ceilings'))for(const d of r.stepSegments||[])list.push({v:[pr(d.a,d.low),pr(d.b,d.low),pr(d.b,d.high),pr(d.a,d.high)],fill:'rgba(214,157,52,.62)',line:[]})}}else for(const t of ears(s.p))for(const p of t)vert(solid,pr(p,0),rgba('#b59a78'))}
list.sort((a,b)=>a.v.reduce((t,v)=>t+v.d/a.v.length,0)-b.v.reduce((t,v)=>t+v.d/b.v.length,0));
for(const f of list){const col=rgba(f.fill),to=col[3]<1?glass:solid;for(let i=2;i<f.v.length;i++)for(const p of[f.v[0],f.v[i-1],f.v[i]])vert(to,p,col);
if(col[3]===1)for(const[i,j]of f.line||[])for(const p of[f.v[i],f.v[j]])vert(edges,p,[.2,.26,.31,1],12)}
// Draw the physical contours only; furniture keeps its original detailing.
if(!transparent3)for(const edge of wallFeatureEdges3(visiblePrisms))for(const p of edge)vert(edges,pr(p,p[2]),[.2,.26,.31,1],1.5);
const put=(data,mode)=>{gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STREAM_DRAW);gl.drawArrays(mode,0,data.length/7)};
gl.depthMask(true);put(solid,gl.TRIANGLES);put(edges,gl.LINES);gl.depthMask(false);put(glass,gl.TRIANGLES);gl.depthMask(true)}
let gl3=null,glUnavailable=false;
function initGl(cv){const gl=cv.getContext('webgl',{antialias:true,premultipliedAlpha:false});if(!gl){alert('Этот браузер не поддерживает 3D.');return null}
const pg=gl.createProgram();for(const[type,src]of[[gl.VERTEX_SHADER,'attribute vec3 p;attribute vec4 c;varying vec4 v;void main(){v=c;gl_Position=vec4(p,1.);}'],[gl.FRAGMENT_SHADER,'precision mediump float;varying vec4 v;void main(){gl_FragColor=v;}']]){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(pg,sh)}
gl.linkProgram(pg);gl.useProgram(pg);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
[['p',3,0],['c',4,12]].forEach(([n,size,off])=>{const l=gl.getAttribLocation(pg,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,28,off)});
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);return gl}
// floor triangles (ear clipping, works for L-shaped rooms)
function ears(poly){const p=[...poly],out=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),sg=Math.sign(p.reduce((t,a,i)=>{const b=p[(i+1)%p.length];return t+a[0]*b[1]-b[0]*a[1]},0))||1;
for(let guard=0;p.length>2&&guard<500;guard++){const n=p.length;let found=false;for(let i=0;i<n&&!found;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n];if(cr(a,b,c)*sg<=0)continue;
if(p.some(q=>q!==a&&q!==b&&q!==c&&cr(a,b,q)*sg>=0&&cr(b,c,q)*sg>=0&&cr(c,a,q)*sg>=0))continue;out.push([a,b,c]);p.splice(i,1);found=true}if(!found)p.splice(0,1)}return out}
$('d3').onclick=()=>{tool20=null;draftAction=null;xm=null;draw();if(s.p.length<2&&!s.x.length)return draw('Сначала начертите стены.');$('v3').hidden=false;resetCamera3();isolateRoom3=-1;$('isolate3').innerHTML='<option value="-1">Весь план</option>'+roomModel(s).rooms.map(r=>'<option value="'+r.index+'">'+esc(r.name)+'</option>').join('');$('isolate3').value='-1';draw3()};
$('layers3').onclick=layersDialog;$('close3').onclick=()=>{$('v3').hidden=true;pts3.clear()};
$('top3').onclick=()=>{yaw=0;pitch=Math.PI/2;draw3()};$('reset3').onclick=()=>{resetCamera3();draw3()};$('trans3').onclick=()=>{transparent3=!transparent3;$('trans3').textContent=transparent3?'Плотные стены':'Прозрачные стены';draw3()};$('ceil3').onclick=()=>{showCeiling3=!showCeiling3;$('ceil3').textContent=showCeiling3?'Скрыть потолки':'Потолки';draw3()};$('isolate3').onchange=()=>{isolateRoom3=Number($('isolate3').value);pan3X=pan3Y=0;zoom3=1;draw3()};
$('low3').onclick=()=>{low=!low;$('low3').textContent=low?'Полные стены':'Срезать стены';draw3()};
// Screen-space camera: orbit, pan and pinch/twist share the same transform.
// The point on the horizontal reference plane under the gesture stays anchored
// to the midpoint, even while the zoom and azimuth change together.
const clampZoom3=v=>Math.max(.15,Math.min(12,v));
function resetCamera3(){yaw=.6;pitch=.9;zoom3=1;pan3X=pan3Y=0;pts3.clear()}
function cameraGesture3(view,from,to,ratio,turn,W,H){
 const zoom=clampZoom3(view.zoom*ratio),scale=zoom/view.zoom,dyaw=Math.atan2(Math.sin(turn),Math.cos(turn)),sinPitch=Math.max(.1,Math.sin(view.pitch)),co=Math.cos(dyaw),si=Math.sin(dyaw);
 const x=from[0]-W/2-view.x,y=(from[1]-H/2-view.y)/sinPitch;
 return {yaw:Math.atan2(Math.sin(view.yaw+dyaw),Math.cos(view.yaw+dyaw)),pitch:view.pitch,zoom,x:to[0]-W/2-scale*(x*co-y*si),y:to[1]-H/2-scale*(x*si+y*co)*sinPitch};
}
function applyCameraGesture3(from,to,ratio,turn,W,H){
 const q=cameraGesture3({yaw,pitch,zoom:zoom3,x:pan3X,y:pan3Y},from,to,ratio,turn,W,H);yaw=q.yaw;pitch=q.pitch;zoom3=q.zoom;pan3X=q.x;pan3Y=q.y;
}
{const cv=$('c3'),point=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},pair=()=>{const [a,b]=[...pts3.values()];if(!b)return null;return {mid:[(a[0]+b[0])/2,(a[1]+b[1])/2],dist:Math.hypot(b[0]-a[0],b[1]-a[1]),angle:Math.atan2(b[1]-a[1],b[0]-a[0])}};
 let frame3=false;
 const redraw=()=>{if(frame3)return;if(typeof requestAnimationFrame!=='function'){draw3();return}frame3=true;requestAnimationFrame(()=>{frame3=false;if(!$('v3').hidden)draw3()})};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts3.set(e.pointerId,point(e));};
 cv.onpointermove=e=>{const old=pts3.get(e.pointerId);if(!old)return;const p=point(e),before=pair();pts3.set(e.pointerId,p);
  if(before){const after=pair();if(before.dist>=6&&after.dist>=6)applyCameraGesture3(before.mid,after.mid,after.dist/before.dist,after.angle-before.angle,cv.clientWidth,cv.clientHeight);else {pan3X+=after.mid[0]-before.mid[0];pan3Y+=after.mid[1]-before.mid[1]}}
  else {yaw=Math.atan2(Math.sin(yaw+(p[0]-old[0])*.01),Math.cos(yaw+(p[0]-old[0])*.01));pitch=Math.max(.15,Math.min(Math.PI/2,pitch+(p[1]-old[1])*.008))}
  redraw();
 };
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>pts3.delete(e.pointerId);
 cv.onwheel=e=>{e.preventDefault();const p=point(e);applyCameraGesture3(p,p,e.deltaY<0?1.15:1/1.15,0,cv.clientWidth,cv.clientHeight);redraw()};
 cv.oncontextmenu=e=>e.preventDefault();
 new ResizeObserver(()=>{if(!$('v3').hidden)draw3()}).observe(cv)}
// Furniture and plumbing: simple blocks {k,x,y,w,d,h,r} stored with the plan.
const FURN={...OBMEREquipment.catalog,kitchen:['Кухня',2400,600,850],stove:['Плита',600,600,850],fridge:['Холодильник',600,650,1900],bath:['Ванна',1700,750,600],shower:['Душ',900,900,200],wc:['Унитаз',360,650,750],sink:['Раковина',600,450,850],washer:['Стиральная',600,500,850],bed:['Кровать',1600,2000,500],sofa:['Диван',2000,900,800],table:['Стол',1200,800,750],chair:['Стул',450,450,900],wardrobe:['Шкаф',1500,600,2200],desk:['Письменный стол',1200,600,750],dresser:['Комод',900,450,850],radiator:['Радиатор',1000,120,600]};
let fs=-1,fdrag=null;
const fpts=(o,d=o.d,y=0)=>{const a=o.r*Math.PI/180,co=Math.cos(a),si=Math.sin(a);return[[-o.w/2,y-d/2],[o.w/2,y-d/2],[o.w/2,y+d/2],[-o.w/2,y+d/2]].map(([u,v])=>[o.x+u*co-v*si,o.y+u*si+v*co])};
const fhit=(o,p)=>{const a=o.r*Math.PI/180,dx=(p[0]-ox)/z-o.x,dy=(p[1]-oy)/z-o.y;return Math.abs(dx*Math.cos(a)+dy*Math.sin(a))<o.w/2&&Math.abs(dy*Math.cos(a)-dx*Math.sin(a))<o.d/2};
// 3D shapes: [u0,u1,v0,v1,z0,z1,colour,farEdge?]; v=-d/2 is the back, farEdge=[u2,u3] makes a trapezoid.
const MATS={'':null,'Белый':[238,236,230],'Дуб':[176,134,92],'Орех':[112,82,60],'Графит':[84,88,96],'Синий':[112,142,180],'Зелёный':[126,156,128],'Бежевый':[210,194,170]};
function furnitureColorAllowed257(o){return !!(o&& (validComposite250(o.composite250)||['kitchen','bed','sofa','table','chair','wardrobe','desk','dresser','custom'].includes(o.k)))}
function furnitureColorOptions257(empty='По умолчанию'){return Object.keys(MATS).map(n=>'<option value="'+esc(n)+'">'+esc(n||empty)+'</option>').join('')}
function parts(o){const cfg=compositeParts250(o);if(cfg)return cfg;if(OBMEREquipment.catalog[o.k])return OBMEREquipment.parts(o);const W=o.w/2,D=o.d/2,h=o.h,out=[],P=(...a)=>out.push(a),M=furnitureColorAllowed257(o)?MATS[o.m]:null,white=[240,238,232],wood=[156,116,82],dark=[62,66,74],steel=[178,186,194],water=[168,210,232],body=M||white,cloth=M||[122,148,178],timber=M||wood;
const oval=(cu,cv,ru,rv,z0,z1,col)=>{const n=8;for(let i=0;i<n;i++){const v0=cv-rv+2*rv*i/n,v1=cv-rv+2*rv*(i+1)/n,half=v=>ru*Math.sqrt(Math.max(.04,1-((v-cv)/rv)**2));P(cu-half(v0),cu+half(v0),v0,v1,z0,z1,col,[cu-half(v1),cu+half(v1)])}};
const legs=(z0,z1,s,col)=>{for(const u of[-W+30,W-30-s])for(const v of[-D+30,D-30-s])P(u,u+s,v,v+s,z0,z1,col)};
const tap=(u,v,z)=>{P(u-18,u+18,v,v+36,z,z+230,steel);P(u-14,u+14,v+36,v+170,z+205,z+230,steel);P(u+30,u+85,v+5,v+30,z,z+60,steel)};
const fronts=(v0,v1,z0,z1,col,hz)=>{const n=Math.max(1,Math.round(o.w/600)),m=o.w/n;for(let i=0;i<n;i++){const u=-W+i*m;P(u+3,u+m-3,v0,v1,z0,z1,col);P(u+m/2-80,u+m/2+80,v1,v1+28,hz,hz+18,dark)}};
if(o.k=='kitchen'){const n=Math.max(1,Math.round(o.w/600)),m=o.w/n;
P(-W,W,-D,D-70,0,100,dark);fronts(-D,D-30,100,h-40,body,h-110);P(-W,W,-D,D+10,h-40,h,M||wood);
P(-W+m*.15,-W+m*.85,-D+110,D-90,h,h+5,steel);P(-W+m*.22,-W+m*.78,-D+150,D-130,h+5,h+8,dark);tap(-W+m*.5,-D+45,h);
if(n>2){const u=-W+m*(n-1);P(u+m*.08,u+m*.92,-D+60,D-60,h,h+8,dark);for(const a of[.3,.7])for(const v of[-D+180,D-180])oval(u+m*a,v,70,70,h+8,h+12,steel)}
P(-W,W,-D,-D+15,h,h+560,[196,206,202]);fronts(-D,-D+320,h+560,h+1280,body,h+590)}
else if(o.k=='bed'){legs(0,120,70,dark);P(-W,W,-D,D,120,h*.55,timber);P(-W+30,W-30,-D+90,D-30,h*.55,h,white);P(-W+20,W-20,-D+o.d*.38,D-15,h,h+35,cloth);P(-W,W,-D,-D+90,120,h+450,timber);for(const u of[-W+90,40])P(u,u+W-130,-D+140,-D+520,h,h+130,[250,249,246])}
else if(o.k=='sofa'){legs(0,90,60,dark);P(-W,W,-D,D,90,h*.34,cloth);const n=o.w>1700?3:2,m=(o.w-360)/n;for(let i=0;i<n;i++){const u=-W+180+i*m;P(u+8,u+m-8,-D+230,D-10,h*.34,h*.57,cloth);P(u+8,u+m-8,-D+110,-D+300,h*.57,h+80,cloth)}P(-W,W,-D,-D+110,h*.34,h,cloth);for(const u of[-W,W-180])P(u,u+180,-D+110,D,h*.34,h*.8,cloth);P(-W+210,-W+520,-D+300,-D+420,h*.57,h*.9,[214,170,110])}
else if(o.k=='table'){legs(0,h-40,55,timber);P(-W+60,W-60,-D+60,D-60,h-110,h-40,timber);P(-W,W,-D,D,h-40,h,timber)}
else if(o.k=='desk'){legs(0,h-40,45,dark);P(-W,W,-D,D,h-40,h,timber);P(W*.25,W-35,-D+20,D-10,h*.25,h-40,body);for(let i=0;i<3;i++){const z=h*.25+i*(h*.75-45)/3;P(W*.25+4,W-40,D-12,D+3,z+5,z+(h*.75-45)/3-5,body);P(W*.5,W*.75,D+3,D+15,z+40,z+55,dark)}}
else if(o.k=='dresser'){P(-W,W,-D,D-20,0,h,body);for(let i=0;i<4;i++){const z=i*h/4;P(-W+4,W-4,D-20,D,z+4,z+h/4-4,body);P(-W*.3,W*.3,D,D+20,z+h/8,z+h/8+20,dark)}}
else if(o.k=='radiator'){P(-W,W,-D,D,0,h,[230,232,230]);for(let i=0;i<8;i++){const u=-W+i*o.w/8;P(u+3,u+o.w/8-3,-D,D+10,20,h-20,[245,245,242])}}
else if(o.k=='chair'){legs(0,h*.48,40,dark);P(-W,W,-D,D,h*.48,h*.53,timber);P(-W+30,W-30,-D+50,D-20,h*.53,h*.57,cloth);for(const u of[-W+30,W-70])P(u,u+40,-D+30,-D+70,h*.53,h,dark);P(-W+20,W-20,-D+20,-D+50,h*.76,h,timber)}
else if(o.k=='wardrobe'){P(-W,W,-D,D-30,0,60,dark);const n=Math.max(2,Math.round(o.w/550)),m=o.w/n;for(let i=0;i<n;i++){const u=-W+i*m,hu=i%2?u+40:u+m-60;P(u+3,u+m-3,-D,D-20,60,h,body);P(hu,hu+20,D-20,D+8,h*.38,h*.55,dark)}}
else if(o.k=='bath'){P(-W,W,-D,D,0,h-180,white);P(-W,W,-D,-D+80,h-180,h,white);P(-W,W,D-80,D,h-180,h,white);P(-W,-W+100,-D+80,D-80,h-180,h,white);P(W-100,W,-D+80,D-80,h-180,h,white);P(-W+100,W-100,-D+80,D-80,h-180,h-90,water);tap(-W+250,-D+10,h);oval(W-250,0,35,35,h-90,h-85,steel)}
else if(o.k=='shower'){P(-W,W,-D,D,0,h,white);oval(0,0,60,60,h,h+6,steel);P(-25,25,-D+10,-D+40,h,h+1900,steel);P(-90,90,-D+40,-D+250,h+1870,h+1900,steel);const glass=[140,200,230,.3];P(W-12,W,-D,D,h,h+1800,glass)}
else if(o.k=='wc'){P(-W,W,-D,-D+170,h*.5,h,white);P(-40,40,-D+40,-D+120,h,h+12,steel);P(-70,70,-D+170,-D+360,0,h*.42,white);const cv=(170-D+D)/2+40;oval(0,cv,W*.92,D-110,h*.42,h*.55,white);oval(0,cv,W*.68,D-160,h*.55,h*.57,[224,228,232]);oval(0,cv,W*.44,D-215,h*.57,h*.58,water)}
else if(o.k=='sink'){P(-W+40,W-40,-D,D-60,0,h-150,body);P(-W+W*.06,-6,D-60,D-45,100,h-170,body);P(6,W-W*.06,D-60,D-45,100,h-170,body);P(-W,W,-D,D,h-150,h-40,white);oval(0,40,W-70,D-90,h-40,h-35,water);tap(0,-D+30,h-40);P(-W+40,W-40,-D,-D+15,h+250,h+950,[190,214,228])}
else if(o.k=='stove'){P(-W,W,-D,D-20,0,h-20,white);P(-W,W,-D,D,h-20,h,dark);for(const u of[-W*.5,W*.5])for(const v of[-D*.45,D*.45])oval(u,v,80,80,h,h+8,steel);P(-W+60,W-60,D-20,D-8,h*.18,h*.66,dark);P(-W+90,W-90,D-8,D+25,h*.7,h*.73,steel);for(let i=0;i<4;i++)P(-W+80+i*120,-W+130+i*120,D-20,D+5,h*.82,h*.87,dark)}
else if(o.k=='fridge'){const c=M||steel;P(-W,W,-D,D-40,0,h,c);P(-W+4,W-4,D-40,D,30,h*.36,c);P(-W+4,W-4,D-40,D,h*.37,h-10,c);for(const[a,b]of[[h*.18,h*.33],[h*.42,h*.68]])P(W-80,W-55,D,D+35,a,b,dark)}
else if(o.k=='washer'){P(-W,W,-D,D-25,0,h,white);P(-W,W,D-25,D-15,h-140,h-20,steel);for(const[du,r]of[[1,200]]){P(-r,r,D-25,D-5,h*.2,h*.66,steel);P(-r+60,r-60,D-5,D+5,h*.27,h*.59,[70,100,130])}P(W-140,W-60,D-15,D+10,h-110,h-50,dark)}
else P(-W,W,-D,D,0,h,body);
return out}
const fbox=(o,u0,u1,v0,v1,t=[u0,u1])=>{const a=o.r*Math.PI/180,co=Math.cos(a),si=Math.sin(a);return[[u0,v0],[u1,v0],[t[1],v1],[t[0],v1]].map(([u,v])=>[o.x+u*co-v*si,o.y+u*si+v*co])};
// When dropped near a straight wall, the item turns its back to it.
function fturn(o){if(o.k=='table'||o.k=='chair')return;let best=350,r=null;
for(const[a,b,half]of walls().map(([a,b])=>[a,b,0]).concat(s.x.map(w=>[w.a,w.b,w.t/2])))for(const k of[0,1]){if(Math.abs(a[k]-b[k])>60)continue;const m=1-k,p=[o.x,o.y];if(p[m]<Math.min(a[m],b[m])||p[m]>Math.max(a[m],b[m]))continue;
const off=p[k]-(a[k]+b[k])/2,gapTo=Math.abs(off)-half-o.d/2;if(gapTo<best){best=gapTo;r=k?(off>0?0:180):(off>0?270:90)}}
if(r!==null&&!o.fixed?.x&&!o.fixed?.y)o.r=r}
function drawFurniture(segs){const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n);if(!furnitureVisible260((s.f||[])[fs]))fs=-1;
(s.f||[]).forEach((o,i)=>{if(!furnitureVisible260(o))return;const q=fpts(o).map(scr),col=css(i==fs?'--accent':'--muted');g.beginPath();q.forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=css('--panel');g.fill();g.strokeStyle=col;g.lineWidth=i==fs?3:1.2;g.stroke();
q.forEach((p,j)=>segs.push([p,q[(j+1)%4]]));const b=fpts(o,0,-o.d/2+Math.min(80,o.d/5)).map(scr);g.beginPath();g.moveTo(...b[0]);g.lineTo(...b[1]);g.stroke();
g.font='11px system-ui';g.textAlign='center';g.fillStyle=col;const modules=cabinetPlan253(o);if(modules.length){for(const [i,m] of modules.entries()){if(i){g.beginPath();g.moveTo(...scr(m.q[0]));g.lineTo(...scr(m.q[3]));g.stroke()}const name=cabinetKinds250[m.kind];if(g.measureText(name).width+8<Math.min(m.w,o.d)*z)g.fillText(name,...scr(m.center))}return}const n=furnitureName22(o);if(g.measureText(n).width<Math.max(o.w,o.d)*z-6){const c0=scr([o.x,o.y]);g.save();g.translate(...c0);if((o.r%180==0)!=(o.w>=o.d))g.rotate(-Math.PI/2);g.fillText(n,0,4);g.restore()}});
$('furn').hidden=fs<0;if(fs>=0){$('fconfig250').textContent=s.f[fs].k==='heatcollector'?'Контуры':'Модули / фасады';$('fm').hidden=!furnitureColorAllowed257(s.f[fs]);$('fm').value=s.f[fs].m||''}}
function fpick(i){fs=i;sel=dsel=xs=os=-1;const o=s.f[i];$('fconfig250').textContent=o.k==='radiator'?'Выводы радиатора':'Модули / фасады';s.layers={...s.layers,[OBMERProject.furnitureLayer(o)]:true};$('fw').value=o.w;$('fd').value=o.d;$('fh').value=o.h;$('fz').value=o.z0||0;$('fm').innerHTML=furnitureColorOptions257('Цвет мебели');$('fm').value=o.m||'';draw('Перетаскивайте предмет или нажмите на размер для точной привязки.')}
function fsnap(o){const q=fpts(o),X=q.map(p=>p[0]),Y=q.map(p=>p[1]),box=[[Math.min(...X),Math.max(...X)],[Math.min(...Y),Math.max(...Y)]],best=[151,151];
const lines=walls().map(([a,b])=>[a,b,0]).concat(s.x.map(w=>[w.a,w.b,w.t/2]));
for(const[a,b,half]of lines)for(const k of[0,1]){if(Math.abs(a[k]-b[k])>60)continue;const m=1-k;if(box[m][1]<Math.min(a[m],b[m])||box[m][0]>Math.max(a[m],b[m]))continue;
const at_=(a[k]+b[k])/2;for(const[edge,face]of[[box[k][0],at_+half],[box[k][1],at_-half]]){const d=face-edge;if(Math.abs(d)<Math.abs(best[k]))best[k]=d}}
if(!o.fixed?.x&&Math.abs(best[0])<=150)o.x=Math.round(o.x+best[0]);if(!o.fixed?.y&&Math.abs(best[1])<=150)o.y=Math.round(o.y+best[1])}
$('mebel').onclick=()=>{tool20=null;s.layers={...s.layers,furniture:true};draftAction=null;xm=null;draw();show('<b>Мебель и оборудование</b><button id="openAdvanced250">Мебель</button><button id="openLibrary22">Моя библиотека</button><div class="grid2">'+Object.entries(FURN).map(([k,v])=>`<button data-m="${k}">${v[0]}</button>`).join('')+'</div>');
$('openAdvanced250').onclick=furnitureAdvanced250;$('openLibrary22').onclick=libraryDialog22;dlg.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const[n,w,d,h]=FURN[b.dataset.m];dlg.close();snapshot();xm=dm=null;s.f.push({k:b.dataset.m,x:Math.round((c.clientWidth/2-ox)/z/10)*10,y:Math.round((c.clientHeight/2-oy)/z/10)*10,w,d,h,r:0,z0:OBMEREquipment.elevation[b.dataset.m]||0});fpick(s.f.length-1)})};
for(const[id,key]of[['fw','w'],['fd','d'],['fh','h']])$(id).onchange=()=>{const v=+$(id).value;if(fs<0||!(v>=50&&v<=10000))return draw('Размер от 50 до 10000 мм.');snapshot();s.f[fs][key]=v;draw()};
$('fz').onchange=()=>{const v=+$('fz').value;if(fs<0||!Number.isFinite(v)||v<0||v>20000)return draw('Высота от пола 0–20000 мм.');snapshot();s.f[fs].z0=v;draw()};
$('fm').onchange=()=>{const o=s.f[fs],m=$('fm').value;if(!furnitureColorAllowed257(o)||!Object.hasOwn(MATS,m))return;snapshot();o.m=m;draw()};
$('frot').onclick=()=>{snapshot();s.f[fs].r=(s.f[fs].r+90)%360;fsnap(s.f[fs]);draw()};
$('fcopy').onclick=()=>{snapshot();const o=s.f[fs];const copy={...o,x:o.x+200,y:o.y+200};delete copy.fixed;delete copy.anchor230;if(copy.k==='heatcollector')copy.heatId259=newWallId();s.f.push(copy);fpick(s.f.length-1)};
$('fSaveLibrary22').onclick=()=>{const f=s.f[fs];if(f)libraryEdit22(-1,{...f,name:furnitureName22(f)})};$('fdel').onclick=()=>{const o=s.f[fs],loops=o?.k==='heatcollector'?heatLoops259().filter(r=>r.collectorId===o.heatId259):[];if(loops.length&&!confirm('Удалить коллектор вместе с его контурами?'))return;snapshot();if(loops.length)s.heating259=s.heating259.filter(r=>r.collectorId!==o.heatId259);s.f.splice(fs,1);fs=-1;draw()};
{const tap0=tap;tap=e=>{if(!xm&&!dm&&!draftAction&&!tool20){const p=xy(e);for(let i=s.f.length-1;i>=0;i--)if(furnitureVisible260(s.f[i])&&fhit(s.f[i],p))return fpick(i)}if(fs>=0){fs=-1;draw()}tap0(e)}}
{const down=c.onpointerdown,move=c.onpointermove,up=c.onpointerup,cancel=c.onpointercancel;
c.onpointerdown=e=>{const p=xy(e),o=s.f[fs];if(!F.size&&!fdrag&&furnitureVisible260(o)&&!xm&&!dm&&!draftAction&&!tool20&&fhit(o,p)){c.setPointerCapture(e.pointerId);fdrag={id:e.pointerId,o,p,x:o.x,y:o.y,moved:false};return}down(e)};
c.onpointermove=e=>{if(!fdrag||e.pointerId!=fdrag.id)return move(e);const p=xy(e),dx=p[0]-fdrag.p[0],dy=p[1]-fdrag.p[1];if(!fdrag.moved){if(Math.hypot(dx,dy)<8)return;snapshot();fdrag.moved=true}if(!fdrag.o.fixed?.x)fdrag.o.x=Math.round((fdrag.x+dx/z)/10)*10;if(!fdrag.o.fixed?.y)fdrag.o.y=Math.round((fdrag.y+dy/z)/10)*10;draw()};
c.onpointerup=e=>{if(!fdrag||e.pointerId!=fdrag.id)return up(e);if(fdrag.moved){if(!fdrag.o.fixed?.x&&!fdrag.o.fixed?.y){fturn(fdrag.o);fsnap(fdrag.o)}draw()}fdrag=null};
c.onpointercancel=e=>{if(fdrag&&e.pointerId==fdrag.id){fdrag=null;return}cancel(e)}}
// Windows and doors: tap to select, drag the ends to stretch, drag the middle to move.
let os=-1,odrag=null,labels=[];
const oseg=o=>{const w=walls()[o.w];return w&&[at(w[0],w[1],o.off),at(w[0],w[1],o.off+o.wd)]};
const olimits=i=>{const o=s.o[i],w=walls()[o.w];let lo=0,hi=len(w[0],w[1]);s.o.forEach((x,j)=>{if(j==i||x.w!=o.w)return;if(x.off+x.wd<=o.off+1)lo=Math.max(lo,x.off+x.wd);else if(x.off>=o.off+o.wd-1)hi=Math.min(hi,x.off)});return[lo,hi]};
function opick(i){os=i;sel=dsel=xs=fs=-1;const o=s.o[i];$('ov').value=o.wd;$('oo').value=o.off;$('oh').value=OH(o);$('os').value=OS(o);draw(o.t==='d'?'Перетащите дверь вдоль стены. Ширина меняется в поле.':'Тяните за кружки, чтобы изменить ширину, за середину, чтобы передвинуть.')}
function drawOpening(){if(!s.o[os]||!oseg(s.o[os]))os=-1;$('opn').hidden=os<0;$('dooroptions').hidden=os<0||s.o[os]?.t!=='d';if(os<0)return;const q=oseg(s.o[os]).map(scr),col=getComputedStyle(document.documentElement).getPropertyValue('--accent');g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.moveTo(...q[0]);g.lineTo(...q[1]);g.stroke();g.fillStyle=col;for(const p of q){g.beginPath();g.arc(...p,9,0,7);g.fill()}
for(const[id,v]of[['ov',s.o[os].wd],['oo',s.o[os].off]])if(document.activeElement!=$(id))$(id).value=v}
const ohit=p=>s.o.findIndex(o=>{const q=oseg(o);return q&&near(q[0],q[1],p).d<16});
function oset(){const o=s.o[os];if(!o||!walls()[o.w])return;const n={...o,wd:+$('ov').value,off:+$('oo').value,ht:+$('oh').value,sill:+$('os').value},[lo,hi]=olimits(os);
if(o.t==='d'&&n.wd===o.wd&&n.ht===OH(o)&&n.sill===OS(o)&&n.off!==o.off&&Number.isFinite(n.off)){const d=doorEntries().find(v=>v.outer&&v.i===os);if(d){const m=doorMoveInfo(d);snapshot();o.off=doorPosition(m,n.off);$('oo').value=o.off;return draw()}}
if(!OBMERCore.validOpening(n,len(...walls()[o.w].slice(0,2)),s.h,s.o.filter((x,i)=>i!==os&&x.w===o.w))){opick(os);return draw('Такой проём не помещается на стене.')}snapshot();s.o[os]=n;draw()}
for(const id of['ov','oo','oh','os'])$(id).onchange=oset;
$('outerDetail22').onclick=()=>{if(os>=0)openingDetailDialog22(false,os)};$('odel').onclick=()=>{snapshot();s.o.splice(os,1);s.dimOffsets={};os=-1;draw()};
// Distances: tap a dimension, type millimetres, the chosen wall moves and stays parallel.
function moveWall(dim,end,value){const k=Math.abs(dim.b[0]-dim.a[0])>Math.abs(dim.b[1]-dim.a[1])?0:1,m=1-k,dir=Math.sign(dim.b[k]-dim.a[k]),delta=Math.round((value-dim.value)*dir*(end=='b'?1:-1)),c=dim[end][k];
const old=JSON.parse(JSON.stringify(s)),n=s.p.length,flat=(a,b)=>Math.abs(a[k]-b[k])<80;let kind=null,idx=-1,best=1e9;
s.x.forEach((w,i)=>{const dist=Math.abs((w.a[k]+w.b[k])/2-c),d=Math.min(dist,Math.abs(dist-w.t/2));if(flat(w.a,w.b)&&d<30&&d<best){best=d;kind='x';idx=i}});
walls().forEach(([a,b,i])=>{const d=Math.abs((a[k]+b[k])/2-c);if(flat(a,b)&&d<80&&d<best){best=d;kind='p';idx=i}});
const target=end==='a'?dim.targetA:dim.targetB;if(Number.isInteger(target)&&s.x[target]){kind='x';idx=target}
if(dim.kind==='gap'&&Number.isInteger(dim.wallA)&&Number.isInteger(dim.wallB)){kind='x';idx=end==='a'?dim.wallA:dim.wallB}if(Math.abs(dim.b[m]-dim.a[m])>Math.abs(dim.b[k]-dim.a[k])*.035)return'Для наклонного размера используйте свойства стены.';
if(!kind)return'На этом конце размера нет стены. Выберите другую сторону или проём.';
const[A,B,half]=kind=='x'?[old.x[idx].a,old.x[idx].b,old.x[idx].t/2]:[old.p[idx],old.p[(idx+1)%n],0],line=(A[k]+B[k])/2,lo=Math.min(A[m],B[m])-150,hi=Math.max(A[m],B[m])+150,on=p=>Math.abs(p[k]-line)<=half+30&&p[m]>=lo&&p[m]<=hi;
if(kind=='x'){s.x[idx].a[k]+=delta;s.x[idx].b[k]+=delta}else{s.p[idx][k]+=delta;s.p[(idx+1)%n][k]+=delta}
s.x.forEach((w,i)=>{if(kind=='x'&&i==idx)return;for(const e of['a','b'])if(on(old.x[i][e]))w[e][k]+=delta});
const fail=t=>{s=old;return t};
// openings keep their place when the start of their wall slides along it
const shift=(a0,a1,b0,b1)=>{const l=Math.hypot(b1[0]-a1[0],b1[1]-a1[1]),da=[a1[0]-a0[0],a1[1]-a0[1]],db=[b1[0]-b0[0],b1[1]-b0[1]];if(Math.hypot(da[0]-db[0],da[1]-db[1])<1)return[0,l];return[-(da[0]*(b1[0]-a1[0])+da[1]*(b1[1]-a1[1]))/(l||1),l]};
for(const[a,b,i]of walls()){const a0=old.p[i],b0=old.p[(i+1)%n],[d,l]=shift(a0,a,b0,b);if(l<200||(b[0]-a[0])*(b0[0]-a0[0])+(b[1]-a[1])*(b0[1]-a0[1])<=0)return fail('Стены не могут пройти друг сквозь друга.');
for(const x of s.o.concat(s.e||[]))if(x.w==i){const key=x.wd?'off':'x';x[key]=Math.round(x[key]+d);if(x[key]<0||x[key]+(x.wd||0)>l+1)return fail('Дверь, окно или розетка не помещается. Ничего не изменено.')}
if(s.m[i])s.m[i]=Math.round(l)}
for(let i=0;i<s.x.length;i++){const w=s.x[i],o=old.x[i],[d,l]=shift(o.a,w.a,o.b,w.b);if(l<100||(w.b[0]-w.a[0])*(o.b[0]-o.a[0])+(w.b[1]-w.a[1])*(o.b[1]-o.a[1])<=0)return fail('Перегородка станет слишком короткой.');
for(const x of w.o||[]){x[0]=Math.round(x[0]+d);if(x[0]<0||x[0]+x[1]>l+1)return fail('Дверь в перегородке не помещается. Ничего не изменено.')}for(const e of w.services||[])e.x=Math.round(e.x+d)}
// a partition must not end up inside a window or door
const inside=(t,p)=>walls().some(([a,b,i])=>{const q=near(a,b,scr(p));if(q.d>2)return false;const d=q.k*len(a,b);return t.o.some(o=>o.w==i&&d>o.off+20&&d<o.off+o.wd-20)});
for(let i=0;i<s.x.length;i++)for(const e of['a','b'])if(inside(s,s.x[i][e])){const now=s;s=old;const was=inside(old,old.x[i][e]);s=now;if(!was)return fail('Перегородка попадёт в проём. Ничего не изменено.')}
if(lockConflict())return fail(lockMessage);
if(!geometryOK())return fail('Изменение нарушает геометрию плана. Ничего не изменено.');s.x.forEach(refreshWallAnchor);recordHistory(JSON.stringify(old));return''}
// A dimension next to a window or door edits only that opening; walls stay where they are.
function openingDim(dim){const id=String(dim.id||'');let list,o,mode,sign=1,wall,len_;
if(id.startsWith('xopening:')){const[,i,j,p]=id.split(':'),part=p||j,w=s.x[i];if(!w)return null;list=(w.o||[]).slice().sort((a,b)=>a[0]-b[0]);const t=part==='after'?list[list.length-1]:list[j];if(!t)return null;
o={off:t[0],wd:t[1]};mode=part=='width'?'width':'move';sign=part=='after'?-1:1;wall=[w.a,w.b];len_=len(w.a,w.b);
return{o,mode,sign,wall,others:list.filter(x=>x!==t).map(x=>({off:x[0],wd:x[1]})),len:len_,name:'Дверь',set:n=>{t[0]=n.off;t[1]=n.wd}}}
if(!id.startsWith('c2:'))return null;const i=+id.split(':')[1],w=walls()[i];if(!w)return null;const[a,b]=w,L=len(a,b),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],pos=p=>(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1];
const[d1,d2]=[pos(dim.a),pos(dim.b)].sort((x,y)=>x-y),mine=s.o.filter(x=>x.w==i),close=(x,y)=>Math.abs(x-y)<45;
let t=mine.find(x=>close(x.off,d1)&&close(x.off+x.wd,d2));mode='width';
if(!t){mode='move';t=mine.find(x=>close(x.off,d2));if(!t){t=mine.find(x=>close(x.off+x.wd,d1));sign=-1}}
if(!t)return null;return{o:t,mode,sign,wall:w,outer:i,others:mine.filter(x=>x!==t),len:L,name:t.t=='d'?'Дверь':'Окно',set:n=>{t.off=n.off;t.wd=n.wd}}}
function applyOpening(q,value,delta){const{o,wall:[a,b]}=q;if(q.name==='Дверь'&&q.mode==='move'){if(!Number.isFinite(delta))return '';const off=doorPosition({a,b,off:o.off,width:o.wd,others:q.others.map(v=>[v.off,v.wd])},o.off+q.sign*delta);if(off!==o.off){snapshot();q.set({off,wd:o.wd})}return ''}let lo=0,hi=q.len;for(const x of q.others){if(x.off+x.wd<=o.off+1)lo=Math.max(lo,x.off+x.wd);else if(x.off>=o.off+o.wd-1)hi=Math.min(hi,x.off)}
let off=o.off,wd=o.wd;
if(q.mode=='width'){wd=value;const k=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])?0:1;if(b[k]<a[k])off=o.off+o.wd-wd;off=Math.max(lo,Math.min(off,hi-wd));if(wd<200||off<lo||off+wd>hi+1)return'Такая ширина не помещается на стене.'}
else{off=Math.round(o.off+q.sign*delta);if(off<lo||off+wd>hi+0.001)return q.name+' не помещается на этом расстоянии.'}
if(q.outer!==undefined){const l=q.len,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l,blocked=s.x.some(w=>[w.a,w.b].some(p=>{const d=(p[0]-a[0])*ux+(p[1]-a[1])*uy,side=Math.abs((p[0]-a[0])*uy-(p[1]-a[1])*ux),in_=(f,n)=>d>f+20&&d<f+n-20;return side<30&&in_(off,wd)&&!in_(o.off,o.wd)}));if(blocked)return'Перегородка попадёт в проём. Ничего не изменено.'}
snapshot();q.set({off:Math.round(off),wd:Math.round(wd)});if(lockConflict()){s=rollbackSnapshot();return lockMessage}return''}
function askOpening(dim,q){const title=q.mode=='width'?`Ширина: ${q.name.toLowerCase()}`:`${q.name}: расстояние`;
show(`<b>${title}</b><label for="dv">Новое значение, мм</label><input id="dv" type="number" inputmode="numeric" value="${dim.value}"><button id="dok">Изменить</button>`);
$('dok').onclick=()=>{const v=Math.round(+$('dv').value);if(!(v>=0))return;const err=applyOpening(q,v,v-dim.value);dlg.close();draw();if(err)alert(err)}}
function askDim(dim){if(dim.kind==='acBasket')return acBasketEdit(dim.basket);if(dim.kind==='anchor230')return anchorDialog230(dim.item);if(dim.kind==='measure230')return measureDialog230(dim.measurement);if(dim.kind==='engineering')return serviceGroupDialog(dim.rows.map(serviceRow).filter(Boolean));if(dim.kind==='furnitureGap')return furnitureDimDialog(dim);if(dim.kind==='innerLength'){const w=s.x[dim.wall];if(!w)return;pick(dim.wall,dim.side||1);$('xl').focus?.();return draw('Измените длину выбранной грани и нажмите «Применить».')}const q=openingDim(dim);if(q)return askOpening(dim,q);const k=Math.abs(dim.b[0]-dim.a[0])>Math.abs(dim.b[1]-dim.a[1])?0:1,first=dim.a[k]<dim.b[k]?'a':'b',names=k?['верхнюю','нижнюю']:['левую','правую'];
show(`<b>Расстояние</b><label for="dv">Новое значение, мм</label><input id="dv" type="number" inputmode="numeric" value="${dim.value}"><button data-s="${first}">Двигать ${names[0]} стену</button><button data-s="${first=='a'?'b':'a'}">Двигать ${names[1]} стену</button>`+(constraintFor(dim)?'<button id="dimlock">'+(OBMERLocks.has(s.locks,constraintFor(dim))?'Снять фиксацию':'Фиксировать размер')+'</button>':''));
if(constraintFor(dim))$('dimlock').onclick=()=>{dlg.close();lockCurrent(constraintFor(dim))};
dlg.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const v=Math.round(+$('dv').value);if(!(v>0))return;const err=moveWall(dim,b.dataset.s,v);dlg.close();sel=xs=os=-1;fit();draw(err||'Стена передвинута. Кнопка ↶ вернёт назад.');if(err)alert(err)})}
{const tap0=tap;tap=e=>{const p=xy(e);if(!xm&&!dm&&!draftAction){const l=labels.find(l=>p[0]>=l.box[0]-6&&p[0]<=l.box[2]+6&&p[1]>=l.box[1]-6&&p[1]<=l.box[3]+6);if(l){os=-1;return askDim(l.dim)}const i=layerOn('openings')?ohit(p):-1;if(i>=0)return opick(i);if(layerOn('openings')&&!tool20){const door=doorHit(p);if(door)return selectDoorForMove(door)}}if(os>=0){os=-1;draw()}tap0(e)}}
const labelAt=p=>labels.find(l=>p[0]>=l.box[0]-6&&p[0]<=l.box[2]+6&&p[1]>=l.box[1]-6&&p[1]<=l.box[3]+6);
let held=null;
{const down=c.onpointerdown,move=c.onpointermove,up=c.onpointerup,cancel=c.onpointercancel;
c.onpointerdown=e=>{const p=xy(e),o=s.o[os];const handle=(o&&oseg(o)?.some(q=>Math.hypot(...scr(q).map((v,i)=>v-p[i]))<24))||(s.x[xs]&&[s.x[xs].a,s.x[xs].b].some(q=>Math.hypot(...scr(q).map((v,i)=>v-p[i]))<18));const l=!tool20&&!serviceHits.some(r=>serviceHit252(r,p))&&!handle&&!F.size&&!held&&!odrag&&!xm&&!dm&&!draftAction&&labelAt(p);if(l){c.setPointerCapture(e.pointerId);held={id:e.pointerId,l,p,e:{pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY}};return}if(held){if(!held.moved)down(held.e);held=null}if(!F.size&&!odrag&&o&&!xm&&!dm&&!draftAction){const q=oseg(o),dist=a=>{const t=scr(a);return Math.hypot(t[0]-p[0],t[1]-p[1])},end=dist(q[0])<24?'a':dist(q[1])<24?'b':near(q[0],q[1],p).d<24?'m':null;
if(end){c.setPointerCapture(e.pointerId);odrag={id:e.pointerId,end,off:o.off,wd:o.wd,start:p,moved:false,lim:olimits(os)};return}}down(e)};
c.onpointermove=e=>{if(held&&e.pointerId==held.id){const p=xy(e);const d=[p[0]-held.p[0],p[1]-held.p[1]],l=held.l.dim;if(!held.moved){if(Math.hypot(...d)<8)return;snapshot();held.moved=true;held.initial=Number(s.dimOffsets[l.id])||0}const n=dimLayout(l).n;s.dimOffsets[l.id]=Math.round(held.initial+(d[0]*n[0]+d[1]*n[1])/z);return draw('Размер перемещается. Короткое нажатие — редактирование.')}if(!odrag||e.pointerId!=odrag.id)return move(e);const p=xy(e),dx=p[0]-odrag.start[0],dy=p[1]-odrag.start[1];if(!odrag.moved){if(Math.hypot(dx,dy)<8)return;snapshot();odrag.moved=true}
const o=s.o[os],[a,b]=walls()[o.w],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=Math.round((dx*(b[0]-a[0])+dy*(b[1]-a[1]))/l/z/10)*10,[lo,hi]=odrag.lim,cl=(v,x,y)=>Math.round(Math.max(x,Math.min(y,v)));
if(odrag.end=='m')o.off=cl(odrag.off+d,lo,hi-odrag.wd);else if(odrag.end=='b')o.wd=cl(odrag.wd+d,200,hi-odrag.off);else{o.off=cl(odrag.off+d,lo,odrag.off+odrag.wd-200);o.wd=odrag.off+odrag.wd-o.off}draw()};
c.onpointerup=e=>{if(held&&e.pointerId==held.id){const{l,moved}=held;held=null;if(moved)return draw('Положение размерной линии сохранено.');os=-1;return askDim(l.dim)}if(!odrag||e.pointerId!=odrag.id)return up(e);odrag=null};
c.onpointercancel=e=>{if(held?.moved)draw();held=null;if(odrag&&e.pointerId==odrag.id){odrag=null;return}cancel(e)}}

// Door settings are stored on outer openings, or as the fourth member of an
// interior door tuple. The first three members retain their original meaning.
function doorEntries(){
 const out=[],fc=faces();
 s.o.forEach((o,i)=>{if(o.t!=='d'||!fc[o.w])return;const w=fc[o.w],n=[-w.u[1],w.u[0]],v=w.sh(w.a),ex=(v[0]-w.a[0])*n[0]+(v[1]-w.a[1])*n[1],area=s.p.reduce((v,p,j)=>{const q=s.p[(j+1)%s.p.length];return v+p[0]*q[1]-q[0]*p[1]},0),inside=area<0?-1:1;
 const geom=OBMERDoors.swing(w.a,w.b,o.off,o.wd,o.swing,Math.max(0,ex),Math.max(0,-ex),inside);
 if(geom)out.push({outer:true,i,raw:o.swing,width:o.wd,geom});
 });
 s.x.forEach((w,i)=>{for(const d of doors(w)){const geom=OBMERDoors.swing(w.a,w.b,d[0],d[1],d[3],w.t/2,w.t/2);if(geom)out.push({outer:false,i,j:w.o.indexOf(d),raw:d[3],width:d[1],geom})}});
 return out;
}
function doorObstacles(){
 const out=solids().map(poly=>({poly,name:'Стена'}));
 // Walls without thickness still represent a physical boundary in the plan.
 for(const w of faces())if(!w.t){const i=walls().findIndex(a=>a[0]===w.a),L=len(w.a,w.b),cuts=s.o.filter(o=>o.w===i&&o.t==='d').sort((a,b)=>a.off-b.off);let from=0;for(const o of cuts.concat([{off:L,wd:0}])){if(o.off>from)out.push({poly:[at(w.a,w.b,from),at(w.a,w.b,o.off)],name:'Стена'});from=o.off+o.wd}}
 for(const f of s.f||[])out.push({poly:fpts(f),name:furnitureName22(f)});
 return out;
}
function drawDoorSwings(segs,label,css){
 const entries=doorEntries();if(!entries.length)return;const obstacles=doorObstacles();prepareDoorInspect279(obstacles);
 for(const entry of entries){const d=entry.geom,{hits,closest}=masterDoorInspect279(entry,obstacles),col=hits.length?'#dc3434':css('--ok'),a=scr(d.pivot),b=scr(d.tip),start=Math.atan2(d.closed[1]-d.pivot[1],d.closed[0]-d.pivot[0]);
 g.save();g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();segs.push([a,b]);
 if(d.angle>0){g.lineWidth=1.1;g.setLineDash([4,3]);g.beginPath();g.arc(...a,d.cfg.leaf*z,start,start+d.sign*d.angle,d.sign<0);g.stroke();g.setLineDash([])}
 g.fillStyle=col;g.beginPath();g.arc(...a,2.5,0,Math.PI*2);g.fill();
 if(doorRef(entry)===doorSelected){const m=doorMoveInfo(entry),p=scr(at(m.a,m.b,m.off)),q=scr(at(m.a,m.b,m.off+m.width));g.strokeStyle=css('--accent');g.lineWidth=3;g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();g.fillStyle=css('--accent');g.beginPath();g.arc((p[0]+q[0])/2,(p[1]+q[1])/2,5,0,Math.PI*2);g.fill()}
 if(d.cfg.clearance&&layerOn('dimensions')&&closest){const q=scr(closest.p);g.strokeStyle=col;g.setLineDash([3,3]);g.beginPath();g.moveTo(...b);g.lineTo(...q);g.stroke();g.setLineDash([]);segs.push([b,q]);
 const mid=d.tip.map((p,i)=>(p+closest.p[i])/2);label(Math.round(closest.d),[mid],col,0);}
 g.restore();
 }
}
function doorHit(p){
 let best=null,limit=15;
 for(const d of doorEntries()){
  const a=d.geom,hit=near(a.pivot,a.tip,p).d;
  const w=!d.outer?s.x[d.i]:null,opening=w?.o[d.j],gapHit=opening?near(at(w.a,w.b,opening[0]),at(w.a,w.b,opening[0]+opening[1]),p).d:Infinity;
  const n=Math.min(hit,gapHit);if(n<limit){limit=n;best=d}
 }
 return best;
}
function setDoorSwing(entry,settings,offset){
 const o=entry.outer?s.o[entry.i]:s.x[entry.i]?.o?.[entry.j],width=entry.outer?o?.wd:o?.[1];
 if(!o||!width||![-1,1].includes(settings.side)||![-1,1].includes(settings.hinge)||!Number.isFinite(settings.angle)||settings.angle<0||settings.angle>180||settings.leaf!=null&&(!Number.isFinite(settings.leaf)||settings.leaf<=0||settings.leaf>width))return 'Угол 0–180°, ширина полотна не больше проёма.';
 snapshot();if(Number.isFinite(offset)){const m=doorMoveInfo(entry);if(m)m.set(doorPosition(m,offset))}if(entry.outer)o.swing=settings;else{o[2]=o[2]??Math.min(2100,s.h);o[3]=settings}draw();return '';
}
function doorDialog(entry){
 const d=entry.geom,c=d.cfg,m=doorMoveInfo(entry),{hits,closest}=OBMERDoors.inspect(d,doorObstacles()),opt=(v,t,chosen)=>'<option value="'+v+'"'+(v===chosen?' selected':'')+'>'+t+'</option>';
 show('<b>Открывание двери</b><p>Проём: '+Math.round(entry.width)+' мм · полотно: '+Math.round(c.leaf)+' мм</p><label>От начала стены, мм<input id="dsO" type="number" inputmode="numeric" min="0" value="'+Math.round(m.off)+'"></label><label>Петли (по направлению стены)<select id="dsH">'+opt(1,'Начало проёма',c.hinge)+opt(-1,'Конец проёма',c.hinge)+'</select></label><label>Сторона открывания<select id="dsS">'+opt(1,'Сторона 1',c.side)+opt(-1,'Сторона 2',c.side)+'</select></label><label>Угол, °<input id="dsA" type="number" inputmode="numeric" min="0" max="180" value="'+c.angle+'"></label><label>Полотно, мм (пусто = проём − 100)<input id="dsL" type="number" inputmode="numeric" min="1" max="'+entry.width+'" placeholder="'+Math.max(1,entry.width-100)+'" value="'+(entry.raw?.leaf==null?'':c.leaf)+'"></label><label><input id="dsC" type="checkbox" '+(c.clearance?'checked':'')+'> Размер от края полотна</label><p>'+ (hits.length?'⚠ Столкновение: '+esc([...new Set(hits.map(v=>v.name))].join(', ')):'Столкновений в плоскости плана нет.')+(closest?'<br>До ближайшего объекта: '+Math.round(closest.d)+' мм ('+esc(closest.item.name)+')':'')+'</p><div class="row"><button id="dsApply">Применить</button><button id="dsDelete">Удалить проём</button></div>');
 $('dsDelete').onclick=()=>{removeDoor21(entry);dlg.close()};$('dsApply').onclick=()=>{const settings={hinge:+$('dsH').value,side:+$('dsS').value,angle:$('dsA').value===''?NaN:+$('dsA').value,leaf:$('dsL').value===''?null:+$('dsL').value,clearance:!!$('dsC').checked};const err=setDoorSwing(entry,settings,$('dsO').value===''?undefined:+$('dsO').value);if(err)return alert(err);dlg.close()};
}
$('dooroptions').onclick=()=>{const d=doorEntries().find(v=>v.outer&&v.i===os);if(d)doorDialog(d)};


// A door is dragged as a whole; openings are the only positional limits.
// Collisions with furniture or wall junctions remain visual feedback only.
function doorMoveInfo(entry){
 if(entry.outer){const o=s.o[entry.i],w=o&&walls()[o.w];if(!w)return null;return {a:w[0],b:w[1],off:o.off,width:o.wd,others:s.o.filter(v=>v!==o&&v.w===o.w).map(v=>[v.off,v.wd]),set:v=>{o.off=v}}}
 const w=s.x[entry.i],d=w?.o?.[entry.j];if(!d)return null;return {a:w.a,b:w.b,off:d[0],width:d[1],others:w.o.filter(v=>v!==d),set:v=>{d[0]=v}};
}
function doorPosition(m,wanted){
 const max=Math.max(0,len(m.a,m.b)-m.width),target=Math.max(0,Math.min(max,Math.round(wanted)));
 // Free start positions on the wall. The nearest available position is used
 // even on the opposite side of another opening; no modal rejection.
 const cuts=m.others.map(([off,wd])=>[off-m.width,off+wd]),options=[target,0,max,...cuts.flat()];
 const valid=options.filter(v=>v>=0&&v<=max&&cuts.every(([a,b])=>v<=a||v>=b));
 return valid.length?valid.sort((a,b)=>Math.abs(a-target)-Math.abs(b-target))[0]:m.off;
}
let doorSelected=null,doorDrag=null;
function doorRef(d){return d.outer?s.o[d.i]:s.x[d.i]?.o?.[d.j]}
function selectedDoorEntry(){
 if(!doorSelected||!layerOn('openings')||xm||dm||draftAction||tool20){doorSelected=null;return null}
 const d=doorEntries().find(v=>doorRef(v)===doorSelected);if(!d)doorSelected=null;return d||null;
}
function selectDoorForMove(d,msg='Дверь выделена. Удерживайте и перетаскивайте вдоль стены.'){
 doorSelected=doorRef(d);sel=xs=os=fs=dsel=-1;
 if(d.outer){opick(d.i);$('hint').textContent=msg;return}
 draw(msg);
}
function syncDoorUI(msg){
 const d=selectedDoorEntry();$('doorMoveBar').hidden=!d||d.outer;
 if(d&&!msg)$('hint').textContent='Удерживайте дверь и перетаскивайте вдоль стены.';
}
$('innerDoorOptions').onclick=()=>{const d=selectedDoorEntry();if(d)doorDialog(d)};
function removeDoor21(d){if(!d)return;const arr=d.outer?s.o:s.x[d.i]?.o,index=d.outer?d.i:d.j;if(!arr?.[index])return;snapshot();arr.splice(index,1);doorSelected=null;os=-1;s.dimOffsets={};draw('Дверной проём удалён.')}
$('innerDetail22').onclick=()=>{const d=selectedDoorEntry();if(d)openingDetailDialog22(!d.outer,d.i,d.j)};$('doorDelete21').onclick=()=>removeDoor21(selectedDoorEntry());
$('doorDeselect').onclick=()=>{doorSelected=null;os=-1;draw()};
function doorDragHit(p){
 let choice=null,best=Infinity;
 for(const entry of doorEntries()){
  const m=doorMoveInfo(entry),a=at(m.a,m.b,m.off),b=at(m.a,m.b,m.off+m.width),g=entry.geom,pivot=scr(g.pivot);
  // A tap anywhere on the leaf, opening or swing arc can grab the door.
  const v=[p[0]-pivot[0],p[1]-pivot[1]],r=Math.hypot(...v),base=Math.atan2(g.start[1],g.start[0]),ang=Math.atan2(v[1],v[0]),delta=((g.sign*(ang-base))%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
  const arc=delta<=g.angle+.12?Math.abs(r-g.cfg.leaf*z):Infinity;
  const d=Math.min(near(a,b,p).d,near(g.pivot,g.tip,p).d,arc);
  const tolerance=doorRef(entry)===doorSelected?24:18;
  if(d<=tolerance&&d<best){best=d;choice={entry,m}}
 }
 return choice;
}
function installDoorDrag(){
 const down=c.onpointerdown,move=c.onpointermove,up=c.onpointerup,cancel=c.onpointercancel,oldTap=tap;
 tap=e=>{if(!xm&&!dm&&!draftAction&&!tool20){const p=xy(e),r=serviceHits.find(r=>serviceHit252(r,p));if(r)return serviceGroupDialog(r.rows||[r])}if(!xm&&!dm&&!draftAction&&!tool20&&['furnitureGap','engineering'].includes(labelAt(xy(e))?.dim.kind))return askDim(labelAt(xy(e)).dim);if(!xm&&!dm&&!draftAction&&!tool20&&layerOn('openings')){const hit=doorDragHit(xy(e));if(hit)return selectDoorForMove(hit.entry)}doorSelected=null;oldTap(e)};
 c.oncontextmenu=e=>e.preventDefault();
 c.onpointerdown=e=>{
  const p=xy(e);
  if(doorDrag){ // A second finger changes to the normal pinch gesture.
   if(doorDrag.id===e.pointerId)return;
   const first=doorDrag;if(first.saved)s=rollbackSnapshot();doorDrag=null;
   F.set(first.id,first.last);F.set(e.pointerId,p);moved=true;drag=dimDrag=null;c.setPointerCapture(e.pointerId);draw();return;
  }
  if(!F.size&&!xm&&!dm&&!draftAction&&!tool20&&!held&&!odrag&&!fdrag&&layerOn('openings')){
   if(['furnitureGap','engineering'].includes(labelAt(p)?.dim.kind)||serviceHits.some(r=>serviceHit252(r,p)))return down(e);const hit=doorDragHit(p);if(hit){c.setPointerCapture(e.pointerId);doorDrag={...hit,id:e.pointerId,start:p,last:p,saved:false};return}
  }
  down(e);
 };
 c.onpointermove=e=>{
  const d=doorDrag;if(!d||d.id!==e.pointerId)return move(e);
  const p=xy(e),dx=p[0]-d.start[0],dy=p[1]-d.start[1],m=d.m,L=Math.hypot(m.b[0]-m.a[0],m.b[1]-m.a[1]);d.last=p;
  if(!d.saved&&Math.hypot(dx,dy)<3)return;
  const off=doorPosition(m,m.off+(dx*(m.b[0]-m.a[0])+dy*(m.b[1]-m.a[1]))/L/z);
  if(!d.saved&&off===m.off)return;
  if(!d.saved){snapshot();d.saved=true;doorSelected=doorRef(d.entry);sel=xs=fs=dsel=-1;if(!d.entry.outer||os!==d.entry.i)os=-1}
  m.set(off);draw('Дверь перемещается вдоль стены.'); 
 };
 c.onpointerup=e=>{
  const d=doorDrag;if(!d||d.id!==e.pointerId)return up(e);doorDrag=null;
  return selectDoorForMove(d.entry,d.saved?'Дверь перемещена. Можно перетащить ещё раз.':undefined);
 };
 c.onpointercancel=e=>{if(doorDrag?.id===e.pointerId){const d=doorDrag;doorDrag=null;if(d.saved)s=rollbackSnapshot();draw();return}cancel(e)};
}


// Furniture dimensions only for the active object; reference true plan contours.
function furnitureDims(outline=union(solids())){
 const o=s.f?.[fs];if(!furnitureVisible260(o))return [];
 const segs=[];
 if(layerOn('walls')){for(const edge of outline)segs.push({edge,name:'Стена',kind:'wall'});for(const w of faces())if(!w.t)segs.push({edge:[w.a,w.b],name:'Стена',kind:'wall'})}
 s.f.forEach((v,i)=>{if(v!==o&&furnitureVisible260(v))for(const edge of OBMERFurnitureDims.edges(fpts(v)))segs.push({edge,name:furnitureName22(v),kind:'furniture'})});
 const result=OBMERFurnitureDims.gaps(fpts(o),segs,[o.x,o.y]).map(d=>({...d,id:'furn:'+fs+':'+d.axis+':'+d.dir,kind:'furnitureGap',item:fs,value:Math.round(d.distance),fixed:!!o.fixed?.[d.axis?'y':'x']}));
 if(layerOn('plumbing')&&['bath','shower','wc','sink','washer','kitchen','radiator'].includes(o.k)){
  const center=[o.x,o.y],room=roomModel(s).rooms.find(r=>OBMERRooms.contains(r,center)),rows=engineeringRows(s).filter(r=>['cold','hot','drain'].includes(r.kind)&&(!room||OBMERRooms.contains(room,r.p)||[room.outer,...room.holes].some(ring=>OBMERFurnitureDims.edges(ring).some(([a,b])=>(OBMERDraft.project(r.p,a,b)?.d??Infinity)<=2))));rows.sort((a,b)=>Math.hypot(a.p[0]-o.x,a.p[1]-o.y)-Math.hypot(b.p[0]-o.x,b.p[1]-o.y));
  const service=rows[0];if(service){const p=service.p,corner=[p[0],center[1]];for(let k=0;k<2;k++){
   const a=k?corner:center,b=k?p:corner,delta=b[k]-a[k],distance=Math.abs(delta);
   result.push({a,b,ea:a,eb:b,axis:k,dir:Math.sign(delta)||1,distance,value:Math.round(distance),target:serviceSpec(service)[0]+' (центр)',targetKind:'service',id:'furn:'+fs+':service:'+k,kind:'furnitureGap',item:fs,fixed:!!o.fixed?.[k?'y':'x']})
  }}
 }
 return result;
}
function editFurnitureDistance(d,value){
 const o=s.f?.[d.item],key=d.axis?'y':'x';if(!o||!Number.isFinite(value)||value<0||value>1e6)return 'Введите расстояние от 0 до 1 000 000 мм.';
 if(o.fixed?.[key])return 'Снимите фиксацию по '+key.toUpperCase()+'.';
 const current=furnitureDims().find(v=>v.id===d.id);if(!current)return 'Размер изменился. Выберите его заново.';
 snapshot();o[key]+=current.dir*(current.distance-value);draw('Предмет перемещён точно по размеру.');return '';
}
function toggleFurnitureAxis(i,axis){const o=s.f?.[i];if(!o)return;const key=axis?'y':'x';snapshot();o.fixed={...o.fixed,[key]:!o.fixed?.[key]};draw(o.fixed[key]?'Положение по '+key.toUpperCase()+' зафиксировано.':'Фиксация снята.')}
function furnitureDimDialog(d){
 const o=s.f?.[d.item];if(!o)return;const key=d.axis?'y':'x',locked=!!o.fixed?.[key];
 show('<b>Расстояние · '+esc(d.target)+'</b><label>Размер, мм<input id="fdv" type="number" inputmode="numeric" min="0" value="'+d.value+'"></label><button id="fdok" '+(locked?'disabled':'')+'>Переместить предмет</button><button id="fdlock">'+(locked?'Снять фиксацию':'Фиксировать положение')+' по '+key.toUpperCase()+'</button>');
 $('fdok').onclick=()=>{const v=$('fdv').value;if(v==='')return;const err=editFurnitureDistance(d,Number(v));if(err)return alert(err);dlg.close()};
 $('fdlock').onclick=()=>{toggleFurnitureAxis(d.item,d.axis);dlg.close()};
}
$('flocks').onclick=()=>{const o=s.f?.[fs];if(!o)return;show('<b>Фиксации предмета</b><button id="flx">'+(o.fixed?.x?'Снять фиксацию':'Фиксировать')+' X</button><button id="fly">'+(o.fixed?.y?'Снять фиксацию':'Фиксировать')+' Y</button>');$('flx').onclick=()=>{toggleFurnitureAxis(fs,0);dlg.close()};$('fly').onclick=()=>{toggleFurnitureAxis(fs,1);dlg.close()}};

initTools20();installDoorDrag();bindSelectedWallCard();norm();install230();install240();install250();installAcBaskets();installMasterMenu();installMaster270();installMaster279();installPerformance279();installMaster289();installMaster299();new ResizeObserver(()=>draw()).observe(c);fit();draw();loadStore();


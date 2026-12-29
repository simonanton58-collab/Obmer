/* Three measured wall markers only. Reuse the wall service storage and undo system. */
const PRORAB_POINT_TYPES={
 vent:{name:'Вентиляционная шахта',short:'Вент',width:200,depth:100},
 drain:{name:'Стояк канализации',short:'К',diameter:110},
 waterEntry:{name:'Ввод ХВС / ГВС',short:'ХВС / ГВС',diameter:25,pitch:60}
};
let prorabPlacement=null,prorabPointHits=[];
function prorabPointRows(){
 return engineeringRows(s).filter(r=>r.face&&PRORAB_POINT_TYPES[r.kind]&&serviceStorage(r)?.[r.i]?.prorabPoint).map(r=>({...r,meta:serviceStorage(r)[r.i].prorabPoint}));
}
function prorabPointValues(kind,values={}){
 const spec=PRORAB_POINT_TYPES[kind];if(!spec)return null;
 const keys=kind==='vent'?['width','depth']:kind==='drain'?['diameter']:['diameter','pitch'];
 const v=Object.fromEntries(keys.map(k=>[k,Number(values[k]??spec[k])]));
 return Object.values(v).every(n=>Number.isFinite(n)&&n>=1&&n<=3000)&&(kind!=='waterEntry'||v.pitch>=v.diameter)?v:null;
}
function prorabPointSave(face,kind,offset,h,values,note='',row=null){
 const meta=prorabPointValues(kind,values),d=elevationData(face.wall,face.location==='inner',face.side);
 if(!meta||!d||!Number.isFinite(offset)||offset<0||offset>face.L||!Number.isFinite(h)||h<0||h>height21(d,offset))return 'Укажите корректные размеры и положение в пределах стены.';
 snapshot();const data={kind,x:Math.round(offset+face.from),y:Math.round(h),note:String(note).slice(0,120),prorabPoint:meta,uid250:newWallId(),...(meta.diameter?{diameter:meta.diameter}:{}),...(face.location==='inner'?{side:face.side}:{w:face.wall})};
 const arr=face.location==='inner'?(s.x[face.wall].services||=[]):s.e;
 if(row)arr[row.i]={...data,uid250:arr[row.i]?.uid250||data.uid250};else arr.push(data);
 prorabPlacement=null;draw('Инженерная точка сохранена.');return '';
}
function prorabPointName(r){return PRORAB_POINT_TYPES[r.kind].name}
function prorabPointSize(r){const m=r.meta;return r.kind==='vent'?m.width+' × '+m.depth+' мм':r.kind==='drain'?'Ø'+m.diameter+' мм':'2 × Ø'+m.diameter+' мм, шаг '+m.pitch+' мм'}
function prorabPointsOnWall(i,inner,side){return prorabPointRows().filter(r=>r.wall===i&&r.location===(inner?'inner':'wall')&&(!inner||r.side===side))}
function prorabPointPosition(r){const f=r.face,end=r.offset>f.L/2;return Math.round(end?f.L-r.offset:r.offset)+' мм от '+(end?'конца':'начала')+' стены'}
function prorabPointList(rows,edit=false){
 if(!rows.length)return edit?'<p>Точек пока нет.</p>':'';
 return '<div class="zone-table"><table><tr><th>Точка</th><th>Привязка</th><th>Размер</th></tr>'+rows.map(r=>'<tr><td>'+esc(prorabPointName(r))+(r.note?'<br><small>'+esc(r.note)+'</small>':'')+(edit?'<br><button data-pr-point="'+serviceId(r)+'">Изменить</button>':'')+'</td><td>'+esc(wallTitle(r.wall,r.location==='inner',r.side))+'<br>'+prorabPointPosition(r)+(r.kind==='drain'?'':'<br>H '+r.h+' мм')+'</td><td>'+esc(prorabPointSize(r))+'</td></tr>').join('')+'</table></div>';
}
function prorabPointButtons(){return Object.entries(PRORAB_POINT_TYPES).map(([k,t])=>'<button data-pr-kind="'+k+'">'+esc(t.name)+'</button>').join('')}
function prorabPointMenu(w=null){
 const rows=w?prorabPointsOnWall(w.i,w.inner,w.side):prorabPointRows();
 show('<b>Инженерные точки'+(w?' · '+esc(wallTitle(w.i,w.inner,w.side)):'')+'</b>'+prorabPointLegend()+prorabPointButtons()+prorabPointList(rows,true));
 const back=()=>prorabPointMenu(w);
 dlg.querySelectorAll('[data-pr-kind]').forEach(b=>b.onclick=()=>{const kind=b.dataset.prKind;if(w){const f=face21(w.i,w.inner,w.side);if(f)prorabPointDialog(f,kind,f.L/2,null,back)}else{resetDraft();xm=dm=null;tool20=null;sel=xs=os=fs=dsel=-1;doorSelected=null;prorabPlacement=kind;dlg.close();draw('Коснитесь нужного места на стене.')}});bindProrabPointList(rows,back);
}
function bindProrabPointList(rows,back){dlg.querySelectorAll('[data-pr-point]').forEach(b=>b.onclick=()=>{const r=rows.find(v=>serviceId(v)===b.dataset.prPoint);if(r)prorabPointDialog(r.face,r.kind,r.offset,r,back)})}
function prorabPointDialog(face,kind,offset,row=null,back=null){
 const inner=face.location==='inner',data=elevationData(face.wall,inner,face.side),meta=prorabPointValues(kind,row?.meta)||prorabPointValues(kind),end=offset>face.L/2;
 const h=row?.h??(kind==='vent'?Math.max(0,height21(data,offset)-200):0);
 show('<b>'+esc(PRORAB_POINT_TYPES[kind].name)+'</b><p>'+esc(wallTitle(face.wall,inner,face.side))+'</p><label>Привязка центра от угла<select id="prPointEnd"><option value="start" '+(end?'':'selected')+'>От начала стены</option><option value="end" '+(end?'selected':'')+'>От конца стены</option></select></label>'+num('prPointOffset',Math.round(end?face.L-offset:offset),'До центра, мм')+
 (kind==='drain'?'':num('prPointHeight',h,'Высота центра от пола, мм'))+
 (kind==='vent'?num('prPointWidth',meta.width,'Ширина вдоль стены, мм')+num('prPointDepth',meta.depth,'Глубина шахты, мм'):num('prPointDiameter',meta.diameter,kind==='drain'?'Диаметр стояка, мм':'Диаметр трубы, мм')+(kind==='waterEntry'?num('prPointPitch',meta.pitch,'Между центрами ХВС / ГВС, мм'):''))+
 '<label>Примечание<input id="prPointNote" maxlength="120" value="'+esc(row?.note||'')+'"></label><div class="row"><button id="prPointSave">Сохранить</button>'+(row?'<button id="prPointDelete">Удалить</button>':'')+'</div><button id="prPointBack">Назад</button>');
 const done=()=>{if(back)back();else dlg.close()};
 let previousEnd=end?'end':'start';$('prPointEnd').onchange=()=>{const next=$('prPointEnd').value;if(next!==previousEnd)$('prPointOffset').value=Math.round(face.L-Number($('prPointOffset').value));previousEnd=next};
 $('prPointSave').onclick=()=>{const x=Number($('prPointOffset').value),v=kind==='vent'?{width:$('prPointWidth').value,depth:$('prPointDepth').value}:{diameter:$('prPointDiameter').value,...(kind==='waterEntry'?{pitch:$('prPointPitch').value}:{})};if($('prPointOffset').value==='')return alert('Укажите расстояние.');const err=prorabPointSave(face,kind,$('prPointEnd').value==='end'?face.L-x:x,kind==='drain'?0:Number($('prPointHeight').value),v,$('prPointNote').value,row);if(err)return alert(err);done()};
 if(row)$('prPointDelete').onclick=()=>{snapshot();serviceStorage(row).splice(row.i,1);draw();done()};
 $('prPointBack').onclick=done;
}
// True measured centres and wall-local orientation. At small zoom scale a symbol as a unit.
function prorabPointShape(r,scale){
 const f=r.face,m=prorabPointValues(r.kind,r.meta);if(!m)return [];
 const t=r.location==='inner'?s.x[r.wall]?.t??0:s.tw[r.wall]??s.t??0,center=[r.p[0]-f.n[0]*t/2,r.p[1]-f.n[1]*t/2];
 const extent=r.kind==='vent'?m.width:r.kind==='drain'?m.diameter:m.pitch+m.diameter;
 const k=Math.max(1,(r.kind==='vent'?22:r.kind==='drain'?12:20)/Math.max(.001,extent*scale));
 const at=(u,v)=>[center[0]+k*(f.u[0]*u+f.n[0]*v),center[1]+k*(f.u[1]*u+f.n[1]*v)];
 const circle=(u,d,col)=>({kind:'circle',p:at(u,0),r:d*k/2,col});
 if(r.kind==='drain')return [circle(0,m.diameter,'#737b87')];
 if(r.kind==='waterEntry')return [circle(-m.pitch/2,m.diameter,'#d32f2f'),circle(m.pitch/2,m.diameter,'#1976d2')];
 const w=m.width/2,h=m.depth/2;
 return [{kind:'poly',q:[at(-w,-h),at(w,-h),at(w,h),at(-w,h)],col:'#65717c'}, {kind:'poly',q:[at(w,-h),at(w,h),at(-w,h)],col:'#25303b',fill:'#25303b'}];
}
function prorabShapeBounds(shapes){
 const pts=shapes.flatMap(v=>v.kind==='circle'?[[v.p[0]-v.r,v.p[1]-v.r],[v.p[0]+v.r,v.p[1]+v.r]]:v.q);
 if(!pts.length)return null;return [Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];
}
function prorabPaintPoints(boxes){
 prorabPointHits=[];g.save();
 for(const r of prorabPointRows()){
  const shapes=prorabPointShape(r,z),b=prorabShapeBounds(shapes);if(!b)continue;const A=scr(b.slice(0,2)),B=scr(b.slice(2)),box=[A[0]-4,A[1]-4,B[0]+4,B[1]+4];
  for(const v of shapes){g.beginPath();g.strokeStyle=v.col;g.fillStyle=v.fill||'#fff';g.lineWidth=1.5;if(v.kind==='circle'){g.arc(...scr(v.p),v.r*z,0,Math.PI*2);if(r.kind==='waterEntry')g.fillStyle=v.col;}else{v.q.forEach((p,i)=>i?g.lineTo(...scr(p)):g.moveTo(...scr(p)));g.closePath()}g.fill();g.stroke()}
  boxes.push(box);prorabPointHits.push({r,box});
 }g.restore();
}
function prorabPointSvgParts(scale){
 const parts=[],pts=[];for(const r of prorabPointRows()){
  const shapes=prorabPointShape(r,scale),b=prorabShapeBounds(shapes);if(!b)continue;pts.push(b.slice(0,2),b.slice(2));
  for(const v of shapes){const sw=1/scale;if(v.kind==='circle')parts.push('<circle cx="'+v.p[0]+'" cy="'+v.p[1]+'" r="'+v.r+'" fill="'+(r.kind==='waterEntry'?v.col:'white')+'" stroke="'+v.col+'" stroke-width="'+sw+'"/>');else parts.push('<polygon points="'+v.q.map(p=>p.join(',')).join(' ')+'" fill="'+(v.fill||'white')+'" stroke="'+v.col+'" stroke-width="'+sw+'"/>')}
 }return {parts,pts};
}
function prorabPointLegend(){
 return '<div class="pr-point-legend"><span><svg viewBox="0 0 32 20"><path d="M2 3H30V17H2Z" fill="white" stroke="#65717c"/><path d="M30 3V17H2Z" fill="#25303b"/></svg> Вентиляционная шахта</span><span><svg viewBox="0 0 32 20"><circle cx="16" cy="10" r="8" fill="white" stroke="#737b87"/></svg> Стояк канализации</span><span><svg viewBox="0 0 32 20"><circle cx="10" cy="10" r="4" fill="#d32f2f"/><circle cx="22" cy="10" r="4" fill="#1976d2"/></svg> ГВС / ХВС</span></div>';
}
function prorabPointTap(e){
 const p=xy(e);
 if(prorabPlacement){const raw=[(p[0]-ox)/z,(p[1]-oy)/z];let best=null;
  for(const f of engineeringFaces()){const q=OBMERDraft.project(raw,f.a,f.b),t=f.location==='inner'?s.x[f.wall].t:s.tw[f.wall]??s.t;if(q&&q.d*z<Math.max(18,Math.min(45,(t||0)*z))&&(!best||q.d<best.q.d))best={f,q}}
  if(!best){draw('Коснитесь нужного места на стене.');return true}
  const kind=prorabPlacement;prorabPlacement=null;draw();prorabPointDialog(best.f,kind,Math.max(0,Math.min(best.f.L,Math.round(best.q.t))));return true;
 }
 if(xm||dm||draftAction||tool20)return false;
 const hit=prorabPointHits.find(({box:b})=>p[0]>=b[0]-6&&p[0]<=b[2]+6&&p[1]>=b[1]-6&&p[1]<=b[3]+6);if(!hit)return false;
 prorabPointDialog(hit.r.face,hit.r.kind,hit.r.offset,hit.r);return true;
}
function installProrabPoints(){
 const old=tap;tap=e=>{if(!prorabPointTap(e))old(e)};
 $('prorabPoints').onclick=()=>{if(prorabPlacement){prorabPlacement=null;draw('Добавление точки отменено.')}else prorabPointMenu()};
 $('selectedWallPoint').onclick=()=>{const w=selectedWallCard();if(w)prorabPointMenu(w)};
}

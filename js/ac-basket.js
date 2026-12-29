/* Exterior AC basket: measure from the room-side corner to the basket edge. */
let acBasketHits=[],acBasketDrag=null,acBasketPlan=null;
function acWall(i){
 if(!s.closed)return null;
 const w=faces()[i];if(!w)return null;
 const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);if(L<1)return null;
 const sign=Math.sign(OBMERCeilings.area(s.p))||1,n=[w.u[1]*sign,-w.u[0]*sign];
 return {...w,L,n,i};
}
function acWallCorners(w){
 const cuts=[0,w.L],along=p=>(p[0]-w.a[0])*w.u[0]+(p[1]-w.a[1])*w.u[1];
 for(const r of roomModel(s).rooms)for(const ring of [r.outer,...(r.holes||[])])for(let i=0;i<ring.length;i++){
  const p=ring[i],a=ring[(i+ring.length-1)%ring.length],b=ring[(i+1)%ring.length],x=along(p),d=Math.abs((p[0]-w.a[0])*w.n[0]+(p[1]-w.a[1])*w.n[1]);
  if(d>2||x<1||x>w.L-1)continue;
  const u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],cross=Math.abs(u[0]*v[1]-u[1]*v[0]),l=Math.hypot(...u)*Math.hypot(...v);
  if(l>0&&cross/l>.03)cuts.push(x);
 }
 return cuts.sort((a,b)=>a-b).filter((v,i,a)=>i===0||Math.abs(v-a[i-1])>2);
}
function acPoint(w,x,out=0){const p=at(w.a,w.b,x);return [p[0]+w.n[0]*out,p[1]+w.n[1]*out]}
function acBasketAnchor(w,x,width){
 const corners=acWallCorners(w),candidates=[];
 for(const a of corners){if(a<=x+.01)candidates.push({corner:a,edge:x,side:'start',distance:Math.max(0,x-a)});if(a>=x+width-.01)candidates.push({corner:a,edge:x+width,side:'end',distance:Math.max(0,a-x-width)});}
 return candidates.sort((a,b)=>a.distance-b.distance)[0]||{corner:0,edge:x,side:'start',distance:x};
}
function acBasketRows(){
 if(!s.closed||!Array.isArray(s.acBaskets)||!s.acBaskets.length)return [];
 const out=[];
 for(const e of s.acBaskets){
  if(!e||!e.id||!Number.isFinite(e.width)||!Number.isFinite(e.depth)||!Number.isFinite(e.offset)||e.width<=0||e.depth<=0)continue;
  const i=(s.wallIds||[]).indexOf(e.wallId),w=acWall(i);if(!w)continue;
  const width=Math.min(w.L,e.width),x=Math.max(0,Math.min(w.L-width,e.offset)),a=w.sh(acPoint(w,x)),b=w.sh(acPoint(w,x+width)),A=[a[0]+w.n[0]*e.depth,a[1]+w.n[1]*e.depth],B=[b[0]+w.n[0]*e.depth,b[1]+w.n[1]*e.depth];
  out.push({e,w,x,width,q:[a,b,B,A]});
 }
 return out;
}
function acBasketDims(){
 return acBasketRows().map(r=>{
  const {w,x,width,e,q}=r,a=acBasketAnchor(w,x,width),edge=a.side==='start'?q[3]:q[2],th=Math.max(0,...q.map(p=>(p[0]-w.a[0])*w.n[0]+(p[1]-w.a[1])*w.n[1])),off=Math.max(th,w.t+44/Math.max(.001,z))+20/Math.max(.001,z);
  return {id:'ac:'+e.id,kind:'acBasket',basket:e.id,a:acPoint(w,a.corner,off),b:acPoint(w,a.edge,off),ea:acPoint(w,a.corner),eb:edge,value:Math.round(a.distance)};
 }).filter(d=>d.value>0);
}
function acBasketSave(w,offset,width,depth,record=null){
 if(!w||![offset,width,depth].every(Number.isFinite)||width<=0||depth<=0||width>w.L||offset<-.01||offset+width>w.L+.01)return 'Корзина должна помещаться вдоль наружной стены.';
 snapshot();const data={id:record?.id||newWallId(),wallId:s.wallIds[w.i],offset:Math.max(0,Math.min(w.L-width,Math.round(offset))),width:Math.round(width),depth:Math.round(depth)};
 if(record)Object.assign(record,data);else(s.acBaskets||=[]).push(data);const row=acBasketRows().find(r=>r.e.id===data.id);if(row&&row.q.map(scr).some(([x,y])=>x<24||y<24||x>c.clientWidth-24||y>c.clientHeight-24))fit();draw('Корзина кондиционера сохранена.');return '';
}
function acBasketDialog(w,record=null,center=null){
 if(!w)return;const width=record?Math.min(record.width,w.L):Math.min(1000,Math.floor(w.L)),depth=record?.depth||450,x=record?Math.max(0,Math.min(w.L-width,record.offset)):Math.max(0,Math.min(w.L-width,(center??w.L/2)-width/2)),a=acBasketAnchor(w,x,width),corners=acWallCorners(w);
 show('<b>Корзина кондиционера</b><label>Привязка к внутреннему углу<select id="acCorner">'+corners.map((v,i)=>'<option value="'+v+'" '+(Math.abs(v-a.corner)<.01?'selected':'')+'>Угол '+(i+1)+' · '+Math.round(v)+' мм от начала стены</option>').join('')+'</select></label><label>Направление от угла<select id="acSide"><option value="start" '+(a.side==='start'?'selected':'')+'>К концу стены</option><option value="end" '+(a.side==='end'?'selected':'')+'>К началу стены</option></select></label>'+num('acDist',Math.round(a.distance),'До ближайшего края корзины, мм')+num('acWidth',Math.round(width),'Ширина вдоль стены, мм')+num('acDepth',depth,'Глубина наружу, мм')+'<div class="row"><button id="acSave">Сохранить</button>'+(record?'<button id="acRemove">Удалить</button>':'')+'</div>');
 $('acSave').onclick=()=>{const v=Number($('acDist').value),width=Number($('acWidth').value),corner=Number($('acCorner').value),off=$('acSide').value==='start'?corner+v:corner-v-width;if($('acDist').value===''||v<0)return alert('Укажите расстояние до угла.');const err=acBasketSave(w,off,width,Number($('acDepth').value),record);if(err)return alert(err);dlg.close()};
 if(record)$('acRemove').onclick=()=>{snapshot();s.acBaskets=s.acBaskets.filter(e=>e.id!==record.id);draw();dlg.close()};
}
function acBasketEdit(id){const r=acBasketRows().find(r=>r.e.id===id);if(r)acBasketDialog(r.w,r.e)}
function acBasketSlats(r){const [a,b,B,A]=r.q,out=[];for(let i=1;i<5;i++){const t=i/5,at=(p,q)=>p.map((v,j)=>v+(q[j]-v)*t);out.push([at(a,b),at(A,B)])}return out}
function paintAcBaskets(boxes,segs){
 acBasketHits=[];if(!layerOn('walls'))return;
 const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n);
 g.save();for(const r of acBasketRows()){
  const q=r.q.map(scr),X=q.map(p=>p[0]),Y=q.map(p=>p[1]),box=[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)];
  g.beginPath();q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=css('--panel');g.fill();g.strokeStyle='#8b7cc8';g.lineWidth=1.6;g.stroke();
  g.lineWidth=.85;for(const [a,b] of acBasketSlats(r)){g.beginPath();g.moveTo(...scr(a));g.lineTo(...scr(b));g.stroke()}
  const mid=q.reduce((v,p)=>[v[0]+p[0]/4,v[1]+p[1]/4],[0,0]);if(Math.min(r.width,r.e.depth)*z>20){g.fillStyle=css('--ink');g.font='12px system-ui';g.textAlign='center';g.fillText('КД',...mid)}
  boxes.push(box);for(let i=0;i<4;i++)segs.push([q[i],q[(i+1)%4]]);acBasketHits.push({r,box});
 }g.restore();
}
function acBasketHit(p){return acBasketHits.find(({box:b})=>p[0]>=b[0]-5&&p[0]<=b[2]+5&&p[1]>=b[1]-5&&p[1]<=b[3]+5)}
function updateAcPlacementUI(){
 if(acBasketPlan&&(acBasketPlan!==s||!s.closed||xm||dm||tool20||draftAction||(typeof prorabPlacement!=='undefined'&&prorabPlacement)))acBasketPlan=null;
 const b=$('acBasketQuick');b.textContent=acBasketPlan?'Отмена':'Корзина';b.setAttribute?.('aria-pressed',String(!!acBasketPlan));
 if(acBasketPlan)$('hint').textContent='Коснитесь наружной стены в месте корзины. Повторное нажатие «Отмена» отменяет выбор.';
}
function acBasketStart(w=null){
 if(acBasketPlan){acBasketPlan=null;draw();return;}
 if(!s.closed){draw('Сначала замкните наружный контур, чтобы определить внешнюю сторону стены.');return;}
 resetDraft();xm=dm=null;sel=xs=os=fs=dsel=-1;doorSelected=null;menu=false;
 if(typeof prorabPlacement!=='undefined')prorabPlacement=null;
 s.layers={...s.layers,walls:true,dimensions:true};
 if(w){draw();return acBasketDialog(w);}
 acBasketPlan=s;draw();
}
function acBasketPick(p){
 let choice=null;
 for(let i=0;i<walls().length;i++){
  const w=acWall(i);if(!w)continue;
  const inner=near(w.a,w.b,p),outer=near(w.sh(w.a),w.sh(w.b),p);
  const a=scr(w.a),along=((p[0]-a[0])*w.u[0]+(p[1]-a[1])*w.u[1])/z,normal=(p[0]-a[0])*w.n[0]+(p[1]-a[1])*w.n[1];
  const d=along>=0&&along<=w.L&&normal>=0&&normal<=w.t*z?0:Math.min(inner.d,outer.d);
  if(d<=26&&(!choice||d<choice.d))choice={w,d,center:Math.max(0,Math.min(w.L,along))};
 }
 if(!choice)return draw();
 acBasketPlan=null;draw();acBasketDialog(choice.w,null,choice.center);
}
function installAcBaskets(){
 $('acBasketQuick').onclick=()=>acBasketStart();
 $('acBasketAdd').onclick=()=>{const w=selectedWallCard();if(w&&!w.inner)acBasketStart(acWall(w.i));};
 const oldTap=tap;tap=e=>{if(acBasketPlan)return acBasketPick(xy(e));oldTap(e)};
 const down=c.onpointerdown,move=c.onpointermove,up=c.onpointerup,cancel=c.onpointercancel;
 c.onpointerdown=e=>{
  const p=xy(e);if(acBasketPlan){c.setPointerCapture(e.pointerId);if(!F.size){moved=false;start=p;}else moved=true;drag=dimDrag=null;F.set(e.pointerId,p);return;}if(acBasketDrag){const d=acBasketDrag;if(d.id===e.pointerId)return;if(d.saved)s=rollbackSnapshot();acBasketDrag=null;F.set(d.id,d.last);F.set(e.pointerId,p);moved=true;drag=dimDrag=null;c.setPointerCapture(e.pointerId);draw();return;}
  if(!F.size&&!xm&&!dm&&!tool20&&!draftAction&&!held&&!odrag&&!doorDrag&&!fdrag&&(typeof prorabPlacement==='undefined'||!prorabPlacement)&&(typeof prorabPointDrag==='undefined'||!prorabPointDrag)){const hit=acBasketHit(p);if(hit){c.setPointerCapture(e.pointerId);acBasketDrag={id:e.pointerId,start:p,last:p,r:hit.r,saved:false};return;}}down(e);
 };
 c.onpointermove=e=>{const d=acBasketDrag;if(!d||d.id!==e.pointerId)return move(e);const p=xy(e),dx=p[0]-d.start[0],dy=p[1]-d.start[1];d.last=p;if(!d.saved&&Math.hypot(dx,dy)<4)return;if(!d.saved){snapshot();d.saved=true;sel=xs=os=fs=dsel=-1;doorSelected=null;}const r=d.r;r.e.offset=Math.round(Math.max(0,Math.min(r.w.L-r.width,r.x+(dx*r.w.u[0]+dy*r.w.u[1])/z)));draw('Корзина перемещается вдоль наружной стены.');};
 c.onpointerup=e=>{const d=acBasketDrag;if(!d||d.id!==e.pointerId)return up(e);acBasketDrag=null;if(d.saved)draw('Положение корзины сохранено.');else acBasketDialog(d.r.w,d.r.e)};
 c.onpointercancel=e=>{const d=acBasketDrag;if(!d||d.id!==e.pointerId)return cancel(e);acBasketDrag=null;if(d.saved)s=rollbackSnapshot();draw();};
}

/* Photos belong to a wall identity, not to a camera point or an angle. */
const newWallId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
function ensureWallIds(plan=s){
 const count=Math.max(0,plan.p.length-(plan.closed?0:1));plan.wallIds=Array.isArray(plan.wallIds)?plan.wallIds:[];plan.wallIds.length=count;
 for(let i=0;i<count;i++)if(!plan.wallIds[i])plan.wallIds[i]=newWallId();
 for(const w of plan.x||[])if(w.kind!=='column'&&!w.wallId)w.wallId=newWallId();
}
function wallCode(i,inner=false){return (inner?'ПРС':'СТ')+(i+1)}
function wallTitle(i,inner=false,side=1){return wallCode(i,inner)+' · '+(inner?'Перегородка '+(i+1)+' · грань '+(side===1?1:2):'Стена '+(i+1))}
function wallPhotoRef(i,inner=false,side=1){
 ensureWallIds();const r=P().rooms[db.j],id=inner?s.x[i]?.wallId:s.wallIds[i];if(!id)return null;r.id||='plan-'+newWallId();return {plan:r.id,wallId:id,inner,side:inner?side:1};
}
function resolvePhotoWall(f){
 const link=f.link;if(!link?.wallId)return null;const r=P().rooms.find(r=>r.id===link.plan);if(!r)return null;
 const plan=r.s,i=link.inner?(plan.x||[]).findIndex(w=>w.wallId===link.wallId):(plan.wallIds||[]).indexOf(link.wallId);
 if(i<0||(!link.inner&&i>=plan.p.length-(plan.closed?0:1)))return null;return {r,i,inner:!!link.inner,side:link.inner&&link.side===-1?-1:1};
}
function photosForWall(i,inner=false,side=1){
 const r=P().rooms[db.j];return (P().photos||[]).map((f,i)=>({f,i})).filter(({f})=>{const a=resolvePhotoWall(f);return a&&a.r===r&&a.i===i&&a.inner===inner&&a.side===(inner?side:1)});
}
function choosePhotoWall(k){
 const entries=elevationEntries();show('<b>К какой стене привязать фото?</b><p>'+esc(P().rooms[db.j].name)+'</p>'+entries.map((e,j)=>'<button data-photo-wall="'+j+'">'+esc(e.name)+'</button>').join('')+'<button id="photoWallBack">Назад</button>');
 $('photoWallBack').onclick=()=>photo(k);dlg.querySelectorAll('[data-photo-wall]').forEach(b=>b.onclick=()=>{const e=entries[+b.dataset.photoWall];if(e){P().photos[k].link=wallPhotoRef(e.i,e.inner,e.side);save();draw();photo(k)}});
}
let pendingPhotoWall=null;
function wallPhotoPanel(i,inner=false,side=1){
 const list=photosForWall(i,inner,side);return '<h3>Фото стены'+(list.length?' · '+list.length:'')+'</h3><button id="wallPhotoAdd">+ Фото стены</button>'+list.map(({f,i})=>'<div class="wall-photo" data-wall-photo="'+i+'">'+photoSvg(f)+'<p>'+esc(f.note||'Фото '+(i+1))+'</p></div>').join('');
}
function bindWallPhotos(i,inner=false,side=1){
 $('wallPhotoAdd').onclick=()=>{pendingPhotoWall=wallPhotoRef(i,inner,side);$('pfile').click()};dlg.querySelectorAll('[data-wall-photo]').forEach(b=>b.onclick=()=>photo(+b.dataset.wallPhoto));
}
function paintWallNumbers(boxes=[]){
 if(!layerOn('walls')||!layerOn('wallNumbers'))return;
 const rows=walls().map(([a,b,i])=>({a,b,i,inner:false})).concat(s.x.flatMap((w,i)=>w.kind==='column'?[]:[{a:w.a,b:w.b,i,inner:true}]));
 g.save();g.font='bold 11px system-ui';g.textAlign='center';g.textBaseline='middle';
 const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n);
 for(const {a,b,i,inner} of rows){const A=scr(a),B=scr(b),dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);if(L<16)continue;const text=wallCode(i,inner),w=g.measureText(text).width+8,n=[-dy/L,dx/L],m=[(A[0]+B[0])/2,(A[1]+B[1])/2];let box;
  for(const off of [16,-16,28,-28,0]){const x=m[0]+n[0]*off,y=m[1]+n[1]*off,b=[x-w/2,y-8,x+w/2,y+8];if(!boxes.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1])){box=b;break}}
  if(!box)continue;boxes.push(box);g.fillStyle=css('--panel');g.fillRect(box[0],box[1],w,16);g.fillStyle=css('--ink');g.fillText(text,(box[0]+box[2])/2,(box[1]+box[3])/2);
 }g.restore();
}

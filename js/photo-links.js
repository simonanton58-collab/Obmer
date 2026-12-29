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
/* Selection panel is outside the plan. Wall identities remain internal. */
function selectedWallCard(){
 if(!layerOn('walls')||xm||dm||draftAction||tool20||fs>=0||os>=0)return null;
 if(xs>=0&&s.x[xs]&&s.x[xs].kind!=='column'){const side=selectedPartitionSide(),w=s.x[xs];return {i:xs,inner:true,side,L:partitionFaceSpan(w,side).length,t:w.t}}
 if(sel>=0&&walls()[sel]){const [a,b]=walls()[sel];return {i:sel,inner:false,side:1,L:len(a,b),t:s.tw[sel]??s.t}}
 return null;
}
function updateSelectedWallCard(){
 const w=selectedWallCard(),panel=$('selectedWallCard');panel.hidden=!w;$('acBasketAdd').hidden=!w||w.inner||!s.closed;if(!w)return;
 const count=photosForWall(w.i,w.inner,w.side).length;
 $('selectedWallTitle').textContent=wallTitle(w.i,w.inner,w.side);
 $('selectedWallDetail').textContent='Длина '+Math.round(w.L)+' мм · толщина '+(w.inner||!profile240(w.i)?Math.round(w.t):Math.min(...profile240(w.i).map(v=>v[1]))+'–'+Math.max(...profile240(w.i).map(v=>v[1])))+' мм · фото '+count;
 $('thProfileButton240').hidden=w.inner;
 $('selectedWallView').textContent='Развёртка / фото'+(count?' ('+count+')':'');
}
function bindSelectedWallCard(){
 $('selectedWallAdd').onclick=()=>{const w=selectedWallCard();if(w){pendingPhotoWall=wallPhotoRef(w.i,w.inner,w.side);$('pfile').click()}};
 $('selectedWallView').onclick=()=>{const w=selectedWallCard();if(w)openWallElevation(w.i,w.inner,w.side)};
}

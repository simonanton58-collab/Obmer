/* Prorab: measurements and photo documentation, using the OBMER room engine. */
function prorabWallQuantities(data){
 let gross=0,net=0;
 for(const seg of data.segments){
  const lo=seg.from,hi=seg.to,h=seg.h;if(hi<=lo||h<=0)continue;
  gross+=(hi-lo)*h;
  const openings=data.opens.map(o=>({a:Math.max(lo,o.off),b:Math.min(hi,o.off+o.wd),c:Math.max(0,o.sill),d:Math.min(h,o.sill+o.ht)})).filter(o=>o.b>o.a&&o.d>o.c);
  const cuts=[lo,hi,...openings.flatMap(o=>[o.a,o.b])].sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i];if(b<=a)continue;
   const intervals=openings.filter(o=>o.a<b&&o.b>a).sort((x,y)=>x.c-y.c);
   let covered=0,end=0;for(const o of intervals){covered+=Math.max(0,o.d-Math.max(end,o.c));end=Math.max(end,o.d)}
   net+=(b-a)*Math.max(0,h-covered);
  }
 }
 return {gross:gross/1e6,net:net/1e6,heights:[...new Set(data.segments.map(v=>Math.round(v.h)))].sort((a,b)=>a-b)};
}
function prorabWallDetail(i,inner,side){
 const d=elevationData(i,inner,side);if(!d)return null;
 const q=prorabWallQuantities(d),t=inner?s.x[i].t:s.tw[i]??s.t;
 return {d,...q,t};
}
function prorabWallDescription(v){
 return 'Длина '+Math.round(v.d.L)+' мм · высота '+(v.heights.length?v.heights.join(' / '):s.h)+' мм · толщина '+Math.round(v.t)+' мм · площадь стены '+v.net.toFixed(2)+' м²';
}
function prorabWallSvg(d){
 const L=Math.max(1,d.L),H=Math.max(1,s.h,...d.segments.map(v=>v.h)),f=Math.max(L,H)/30;
 const text=(x,y,t)=>'<text x="'+x+'" y="'+y+'" font-size="'+f+'" fill="currentColor" text-anchor="middle">'+esc(t)+'</text>';
 const rect=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="none" stroke="currentColor" stroke-width="'+f/12+'"/>';
 const outline='M0 '+H+' '+d.segments.map(v=>'L'+v.from+' '+(H-v.h)+' L'+v.to+' '+(H-v.h)).join(' ')+' L'+L+' '+H+' Z';
 return '<svg viewBox="'+(-2*f)+' '+(-2*f)+' '+(L+4*f)+' '+(H+5*f)+'" width="100%" style="max-height:48vh"><path d="'+outline+'" fill="none" stroke="currentColor" stroke-width="'+f/9+'"/>'+d.segments.map(v=>text((v.from+v.to)/2,H-v.h-f*.4,'H '+Math.round(v.h))).join('')+d.opens.map(o=>rect(o.off,H-o.sill-o.ht,o.wd,o.ht)+text(o.off+o.wd/2,H-o.sill-o.ht/2,Math.round(o.wd)+'×'+Math.round(o.ht))).join('')+text(L/2,H+f*1.6,Math.round(L)+' мм')+'</svg>';
}
function prorabWallDialog(i,inner=false,side=1){
 const v=prorabWallDetail(i,inner,side);if(!v)return;
 show('<b>'+esc(wallTitle(i,inner,side))+'</b><p>'+esc(prorabWallDescription(v))+'</p><p>До вычета проёмов: '+v.gross.toFixed(2)+' м² · проёмы: '+(v.gross-v.net).toFixed(2)+' м²</p>'+prorabWallSvg(v.d)+'<button id="prWallPoint">+ Инженерная точка</button>'+prorabPointList(prorabPointsOnWall(i,inner,side),true)+wallPhotoPanel(i,inner,side));
 bindWallPhotos(i,inner,side);$('prWallPoint').onclick=()=>prorabPointMenu({i,inner,side});bindProrabPointList(prorabPointsOnWall(i,inner,side),()=>prorabWallDialog(i,inner,side));
}
function prorabReport(){
 dlg.close();const options={paper:'A4',orientation:'landscape',engineering:false,furniture:false,ceilings:false,legend:false,prorabPoints:true,extraGeometry:false,scale:0,sheetKind:'overview'},project=P(),album=albumComposer(project,options),original=s,j0=db.j,x0=xs,printed=new Set();
 try{project.rooms.forEach((r,j)=>{
  s=r.s;db.j=j;xs=-1;
  album.plan(r.name+' · Обмерный план',planPrintSvg(options));
  album.tables(r.name+' · Площади',[['Площади помещений',roomTable(roomModel(s))],...(prorabPointRows().length?[['Инженерные точки',prorabPointList(prorabPointRows())]]:[])]);
  for(const e of pdfElevationEntries()){
   const attached=photosForWall(e.i,e.inner,e.side);if(!attached.length)continue;
   const v=prorabWallDetail(e.i,e.inner,e.side);if(!v)continue;
   attached.forEach(({i})=>printed.add(i));
   album.wall(r.name+' · '+e.name+' · '+v.net.toFixed(2)+' м²',prorabWallSvg(v.d),'',r.name,attached,r.name);
  }
 })}finally{s=original;db.j=j0;xs=x0}
 const unlinked=(project.photos||[]).map((f,i)=>({f,i})).filter(({i})=>!printed.has(i));if(unlinked.length)album.photos('Прочие фотографии',unlinked);
 $('print').innerHTML=album.render();setTimeout(()=>print(),300);
}
if(typeof module!=='undefined')module.exports={prorabWallQuantities};

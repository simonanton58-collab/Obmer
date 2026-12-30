/* Vector plan, physical page units and configurable print album. */
function printOptions(previous=null){
 show('<b>Альбом замеров PDF</b><label>Формат<select id="paper"><option>A4</option><option>A3</option></select></label><label>Ориентация<select id="orientation"><option value="landscape">Альбомная</option><option value="portrait">Книжная</option></select></label><label>Масштаб<select id="printScale"><option value="0">Авто</option><option value="50">1:50</option><option value="100">1:100</option><option value="25">1:25</option></select></label><label>Комплект<select id="printRole240"><option value="all">Полный альбом</option><option value="electric">Электрик</option><option value="plumber">Сантехник</option><option value="builder">Строитель</option><option value="designer">Дизайнер</option><option value="custom">Свой комплект</option></select></label><button id="printCustom240">Запомнить свой комплект</button><b>Комплект чертежей</b><label><input id="printOverview" type="checkbox" checked> План замеров</label><label><input id="printFurniture" type="checkbox" checked> Мебель и оборудование</label><label><input id="printElectrical" type="checkbox" checked> Электрика</label><label><input id="printPlumbing" type="checkbox" checked> Сантехника</label><label><input id="printCeilings" type="checkbox" checked> Потолки и вентиляция</label><label><input id="printLegend" type="checkbox" checked> Условные обозначения</label><b>Другие листы</b><label><input id="printFloorFinish289" type="checkbox"> Покрытия пола и стыки</label><label><input id="printSurveyMap289" type="checkbox"> Карты замеров</label><label><input id="printLowVoltage289" type="checkbox"> Слаботочные системы</label><label><input id="printCeilingProfiles289" type="checkbox"> Профили потолков</label><label><input id="printRemarks299" type="checkbox"> Замечания</label><label><input id="printRenovation279" type="checkbox"> Монтаж и демонтаж</label><label><input id="printClean279" type="checkbox"> Чистовые размеры</label><label><input id="printLighting279" type="checkbox"> План освещения</label><label><input id="printElev" type="checkbox" checked> Развёртки всех стен</label><label><input id="printPhotos" type="checkbox" checked> Фотофиксация</label><label><input id="printMaterials224" type="checkbox"> Ведомость материалов (закупка)</label><label><input id="printSections230" type="checkbox"> Разрезы помещений</label><label><input id="printComparison240" type="checkbox"> Факт / проект</label><label><input id="printNetwork250" type="checkbox"> Схемы подключения инженерии</label><label><input id="printEstimate250" type="checkbox"> Смета материалов и работ</label><button id="printGo">Предпросмотр и выбор листов</button>');
 $('printRole240').onchange=()=>applyPrintProfile240($('printRole240').value);for(const k of printFlags240)$('print'+k).onchange=()=>{$('printRole240').value='custom'};$('printCustom240').onclick=()=>{db.printCustom240=printFlags240.filter(k=>$('print'+k).checked);$('printRole240').value='custom';save()};
 if(previous){const m={Overview:'overview',Furniture:'furniture',Electrical:'electrical',Plumbing:'plumbing',Ceilings:'ceilings',Legend:'legend',Elev:'elev',Photos:'photos',Materials224:'materials',Sections230:'sections230',Comparison240:'comparison240',Network250:'network250',Estimate250:'estimate250',Renovation279:'renovation279',Clean279:'clean279',Lighting279:'lighting279',FloorFinish289:'floorFinish289',SurveyMap289:'surveyMap289',LowVoltage289:'lowVoltage289',CeilingProfiles289:'ceilingProfiles289',Remarks299:'remarks299'};for(const [k,v] of Object.entries(m))$('print'+k).checked=!!previous[v];$('paper').value=previous.paper;$('orientation').value=previous.orientation;$('printScale').value=String(previous.scale);$('printRole240').value=previous.role240||'custom'}
 $('printGo').onclick=()=>report({preview270:true,floorFinish289:$('printFloorFinish289').checked,surveyMap289:$('printSurveyMap289').checked,lowVoltage289:$('printLowVoltage289').checked,ceilingProfiles289:$('printCeilingProfiles289').checked,remarks299:$('printRemarks299').checked,renovation279:$('printRenovation279').checked,clean279:$('printClean279').checked,lighting279:$('printLighting279').checked,role240:$('printRole240').value,comparison240:$('printComparison240').checked,network250:$('printNetwork250').checked,estimate250:$('printEstimate250').checked,paper:$('paper').value,orientation:$('orientation').value,scale:+$('printScale').value,overview:$('printOverview').checked,legend:$('printLegend').checked,elev:$('printElev').checked,engineering:$('printElectrical').checked||$('printPlumbing').checked||$('printCeilings').checked||$('printLowVoltage289').checked,electrical:$('printElectrical').checked,plumbing:$('printPlumbing').checked,ceilings:$('printCeilings').checked,furniture:$('printFurniture').checked,photos:$('printPhotos').checked,materials:$('printMaterials224').checked,sections230:$('printSections230').checked});
}
function sheetKindRows(kind,rows=engineeringRows(s)){
 if(kind==='electrical')return rows.filter(r=>serviceSpec(r)[2]==='electrical');if(kind==='lowVoltage289')return rows.filter(r=>serviceSpec(r)[2]==='lowVoltage289');
 if(kind==='plumbing')return rows.filter(r=>serviceSpec(r)[2]==='plumbing');
 if(kind==='ceilings')return rows.filter(r=>serviceSpec(r)[2]==='ventilation'||r.kind==='light');
 return kind==='combined'?rows:[];
}
function sheetKindRoutes(kind,rows=s.routes||[]){return kind==='electrical'?rows.filter(r=>r.kind==='cable'):kind==='plumbing'?rows.filter(r=>!['cable','lowCable'].includes(r.kind)):kind==='lowVoltage289'?rows.filter(r=>r.kind==='lowCable'):kind==='combined'?rows:[]}
function planSheetSet(options){
 const rows=engineeringRows(s),list=[];
 if(options.overview!==false)list.push(['overview','План замеров']);
 if(options.furniture!==false&&(s.f||[]).length)list.push(['furniture','Мебель и оборудование']);
 if(options.engineering!==false&&options.electrical!==false&&(sheetKindRows('electrical',rows).length||sheetKindRoutes('electrical').length))list.push(['electrical','План электрики']);
 if(options.engineering!==false&&options.plumbing!==false&&(sheetKindRows('plumbing',rows).length||sheetKindRoutes('plumbing').length))list.push(['plumbing','План сантехники']);
 if(options.engineering!==false&&options.plumbing!==false&&heatLoops259().length)list.push(['heating','План водяного тёплого пола']);
 if(options.ceilings!==false&&(s.closed||(s.ceilings||[]).length||sheetKindRows('ceilings',rows).length))list.push(['ceilings','План потолков и вентиляции']);
 if(options.renovation279){const phases=renovationRows279();if(phases.some(r=>r.status==='remove'))list.push(['demolition279','План демонтажа']);if(phases.some(r=>r.status==='new'))list.push(['installation279','План монтажа'])}if(options.clean279&&cleanRows279().some(r=>Object.values(r.f).some(Boolean)))list.push(['clean279','План чистовых размеров']);if(options.lighting279&&(s.ceilingObjects279||[]).some(o=>o.group==='light'))list.push(['lighting279','План освещения']);
 if(options.floorFinish289&&((s.floorFinish289||[]).length||(s.thresholds289||[]).length))list.push(['floorFinish289','План покрытий пола']);if(options.surveyMap289&&(s.floorSamples289||[]).length)list.push(['surveyMap289','Карта высот пола']);if(options.lowVoltage289&&(sheetKindRows('lowVoltage289',rows).length||sheetKindRoutes('lowVoltage289').length))list.push(['lowVoltage289','План слаботочных систем']);if(options.remarks299&&(s.remarks299||[]).length)list.push(['remarks299','План замечаний']);
 const output=list.map(([sheetKind,title])=>({sheetKind,title,html:planPrintSvg({...options,sheetKind})}));
 const readScale=html=>Number(html.match(/Масштаб 1:(\d+)/)?.[1])||0,max=Math.max(0,...output.map(v=>readScale(v.html)));
 if(max)for(const v of output)if(readScale(v.html)&&readScale(v.html)<max)v.html=planPrintSvg({...options,scale:max,sheetKind:v.sheetKind});
 return output;
}
function planPrintSvg(options,nominal=options.scale||50,attempt=0){
 const parts=[],pts=[],oldZ=z,kind=options.sheetKind||'combined',rows=options.engineering===false?[]:sheetKindRows(kind),routes=options.engineering===false?[]:sheetKindRoutes(kind),legend=options.legend!==false&&['plumbing','electrical','ceilings','lowVoltage289','combined'].includes(kind)?legend22(rows.concat(routes.filter(r=>r.kind!=='cable').map(r=>({kind:r.kind}))),kind):'';z=4/nominal;
 const add=(...p)=>pts.push(...p),pt=p=>p.map(v=>Math.round(v*10)/10).join(','),line=(a,b,col='#343c43',w=1,dash=false)=>{add(a,b);parts.push('<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+col+'" stroke-width="'+w*nominal*.22+'"'+(dash?' stroke-dasharray="'+nominal*1.4+' '+nominal*.9+'"':'')+'/>')},
 poly=(q,fill,stroke='#343c43')=>{add(...q);parts.push('<polygon points="'+q.map(pt).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+nominal*.19+'"/>')},
 label=(p,t,col='#343c43',rot=0,size=2.5)=>{const a=size*nominal,txt=String(t);const angle=rot*Math.PI/180,tx=txt.length*a*.35,rx=Math.abs(Math.cos(angle))*tx+Math.abs(Math.sin(angle))*a,ry=Math.abs(Math.sin(angle))*tx+Math.abs(Math.cos(angle))*a;add([p[0]-rx,p[1]-ry],[p[0]+rx,p[1]+ry]);parts.push('<text x="'+p[0]+'" y="'+p[1]+'" transform="rotate('+rot+' '+p[0]+' '+p[1]+')" fill="'+col+'" font-size="'+a+'" text-anchor="middle" paint-order="stroke" stroke="white" stroke-width="'+a*.18+'">'+esc(txt)+'</text>')};
 try{
  const geometry=cachedPlanGeometry();for(const q of solids())poly(q,'#d9dce0','none');
  for(const [a,b] of geometry.outline)line(a,b);
  for(const w of faces())if(!w.t)line(w.a,w.b);
  if(['overview','combined','furniture'].includes(kind))for(const r of acBasketRows()){poly(r.q,'#f1edf9','#7563a8');for(const [a,b] of acBasketSlats(r))line(a,b,'#7563a8',.8);const m=r.q.reduce((v,p)=>[v[0]+p[0]/4,v[1]+p[1]/4],[0,0]);label(m,'КД','#54477e',0,1.8)}
  for(const o of s.o){const q=oseg(o);if(q&&o.t!=='d'){line(q[0],q[1],'#39799c',1.8);const w=faces()[o.w];if(w?.t)line(w.sh(q[0]),w.sh(q[1]),'#39799c')}}
  for(const {geom:d} of doorEntries()){line(d.pivot,d.tip);let prev=d.closed;for(let i=1;i<=16;i++){const p=d.point(d.angle*i/16);line(prev,p,'#65717c',.7);prev=p}}
  if(options.furniture!==false&&(kind==='furniture'||kind==='combined'))for(const f of s.f||[]){poly(fpts(f),'#f1ede5','#807468');const modules=cabinetPlan253(f);if(modules.length){for(const [i,m] of modules.entries()){if(i)line(m.q[0],m.q[3],'#807468',.7);if(m.w>nominal*7)label(m.center,cabinetKinds250[m.kind],'#61574c',0,1.8)}}else label([f.x,f.y],furnitureName22(f),'#61574c',0,2);if(kind==='furniture')label([f.x,f.y+nominal*3],f.w+'×'+f.d,'#61574c',0,2)}
  for(const r of roomModel(s).rooms){const p=r.seed||r.center||r.centroid;if(kind!=='clean279'&&Array.isArray(p))label(p,kind==='ceilings'?r.name+' · H '+r.height+' мм':r.name+' · '+r.area.toFixed(2)+' м²','#46525f')}
  if(kind==='ceilings'||kind==='combined')for(const c of s.ceilings||[]){poly(c.p,'none','#b58c40');label(c.p[0],'H '+c.h,'#9b731b')}
  if(kind==='overview'||kind==='combined'){for(const q of s.floorZones240||[]){poly(q.p,'none','#329ca8');label(q.p[0],'Пол '+signed240(q.h),'#329ca8')}for(const f of s.features230||[]){const q=featureRect230(f.a,f.b);for(let i=0;i<4;i++)line(q[i],q[(i+1)%4],'#8994a2',1,true);label([(f.a[0]+f.b[0])/2,(f.a[1]+f.b[1])/2],featureKinds230[f.kind]+' H '+f.bottom,'#65717c',0,2)}if(options.sections230)for(const q of s.sections230||[]){line(q.a,q.b,'#8060a5',1,true);label(q.a,q.name,'#8060a5',0,2)}}
  for(const d of [...(kind==='overview'||kind==='combined'?measureDims230():[]),...(kind==='overview'||kind==='combined'||kind==='furniture'?allDimensionDefs():outerWallDims().filter(d=>d.id.startsWith('o2:'))),...engineeringDims(rows)]){const q=dimLayout(d),dx=q.b[0]-q.a[0],dy=q.b[1]-q.a[1],l=Math.hypot(dx,dy)||1,n=[-dy/l*nominal,dx/l*nominal];line(q.ea,q.a,'#727a82',.6);line(q.eb,q.b,'#727a82',.6);line(q.a,q.b,'#727a82',.7);for(const p of [q.a,q.b])line([p[0]-n[0],p[1]-n[1]],[p[0]+n[0],p[1]+n[1]],'#727a82',.8);let a=Math.atan2(dy,dx)*180/Math.PI;if(a>90)a-=180;if(a< -90)a+=180;label(q.mid,d.value,'#333',a,2.4)}
  lightPrint279(kind,line,poly,label);print289(kind,line,poly,label);
  const bindingGroups=serviceDimensionGroups251(rows),bindings=new Map(bindingGroups.flatMap(group=>group.map(r=>[serviceId(r),group]))),framed=new Set();for(const group of bindingGroups){const frame=serviceFrame252(group,z);if(!frame)continue;for(const r of group)framed.add(serviceId(r));poly(frame.outline,'white',frame.color);for(const [a,b] of frame.dividers)line(a,b,frame.color,.8);for(const l of frame.labels)label(l.p,l.text,l.col,0,1.8);const r=frame.anchor,n=r.face.n,off=(frame.normalHalf+9)/z;label([r.p[0]+n[0]*off,r.p[1]+n[1]*off],serviceFrameLabel258(group,frame),frame.color,0,1.9)}for(const group of serviceGroups(rows)){if(group.some(r=>framed.has(serviceId(r))))continue;const r=group[0],spec=serviceSpec(r),parts0=serviceSymbols(group),h=nominal*(spec[2]==='plumbing'?1.9:1.5);
   for(const [i,m] of parts0.entries()){const p=[r.p[0]+(i-(parts0.length-1)/2)*h*2.15,r.p[1]],c=m.col;add([p[0]-h,p[1]-h],[p[0]+h,p[1]+h]);parts.push(symbolSvg22(m.shape,p[0],p[1],h,'fill="white" stroke="'+c+'" stroke-width="'+nominal*.2+'"'));label([p[0],p[1]+h*.4],m.text,c,0,1.7)}
   const n=r.face?.n||[0,1],binding=bindings.get(serviceId(r))||group,anchor=serviceAnchor251(binding),step=serviceStep251(binding);if(!anchor||group.includes(anchor.r))label([r.p[0]+n[0]*nominal*4,r.p[1]+n[1]*nominal*4],'H '+[...new Set(binding.map(v=>v.h))].join('/')+(step?' · '+step:''),parts0.length===1?parts0[0].col:'#65717c',0,1.9)
  }
  if(options.network250)for(const n of networkSegments250().filter(n=>kind==='combined'||kind==='electrical'&&['circuit','control'].includes(n.kind)||kind==='plumbing'&&['cold','hot','drain'].includes(n.kind))){line(n.a,n.b,networkKinds250[n.kind][1],1,true);label([(n.a[0]+n.b[0])/2,(n.a[1]+n.b[1])/2],n.name,networkKinds250[n.kind][1],0,2)}
  if(options.engineering!==false&&options.plumbing!==false&&['heating','combined'].includes(kind)){for(const f of heatCollectors259()){poly(fpts(f),'#f1ede5','#807468');label([f.x,f.y],furnitureName22(f),'#61574c',0,1.8)}for(const r of heatLoops259()){const h=heatGeometry259(r);if(!h)continue;line(...h.inlet,'#d32f2f',1,true);line(...h.outlet,'#1976d2',1,true);for(let i=1;i<h.p.length;i++)line(h.p[i-1],h.p[i],heatColor259(r),1.2);label(h.p[Math.floor(h.p.length/2)],'К'+r.port+' · '+(h.total/1000).toFixed(1)+' м',heatColor259(r),0,1.8)}}
  for(const r of routes){for(let i=1;i<r.p.length;i++)line(r.p[i-1],r.p[i],routeTypes[r.kind]?.[1]||'#888',1.8,r.kind==='cable');if(r.p.length)label(r.p[0],routeName21(r)+' '+(routeLength21(r)/1000).toFixed(2)+' м',routeTypes[r.kind]?.[1]||'#888',0,2)}

 }finally{z=oldZ}
 if(!pts.length)return '<p>План пуст.</p>';
 const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),pad=nominal*3,x=Math.min(...X)-pad,y=Math.min(...Y)-pad,w=Math.max(...X)-x+pad,h=Math.max(...Y)-y+pad;
 const paper=albumPaper(options),pw=paper.w-2,ph=paper.bodyH-9-(legend?Math.max(9,albumTextHeight(legend,paper.w,3.8)):0);
 const fit=Math.max(w/pw,h/ph),scale=options.scale&&options.scale>=fit?options.scale:Math.max(5,Math.ceil(fit/5)*5);if(attempt<2&&Math.abs(nominal-scale)>1)return planPrintSvg(options,scale,attempt+1);
 return '<p>Масштаб 1:'+scale+(options.scale&&scale!==options.scale?' (авто: исходный не помещается)':'')+' · печать 100 %</p>'+legend+'<svg class="print-plan" xmlns="http://www.w3.org/2000/svg" viewBox="'+[x,y,w,h].join(' ')+'" style="width:'+(w/scale)+'mm;height:'+(h/scale)+'mm;max-height:none;max-width:none" font-family="Arial,sans-serif">'+parts.join('')+'</svg>';
}

/* Physical-sheet album composer. All measured sizes are in mm, not viewport px. */
function albumPaper(options){
 const [short,long]=options.paper==='A3'?[297,420]:[210,297],portrait=options.orientation==='portrait',margin=12;
 const W=portrait?short:long,H=portrait?long:short;
 return {W,H,margin,w:W-2*margin,h:H-2*margin,bodyH:H-2*margin-28};
}
function albumPlain(html){return String(html||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(?:p|div|h[1-6])>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&#\d+;|&[a-z]+;/gi,'x')}
function albumTextHeight(html,w,mm=4.2){
 const lines=albumPlain(html).split('\n').filter(Boolean);if(!lines.length)return 0;
 return lines.reduce((sum,t)=>sum+Math.max(1,Math.ceil(t.length/Math.max(10,w/1.75))),0)*mm+2;
}
function albumRowHeight(row,w,cols){
 const cells=[...row.matchAll(/<t[dh]\b([^>]*)>([\s\S]*?)<\/t[dh]>/gi)];
 return Math.max(6.7,...cells.map(c=>albumTextHeight(c[2],w*(Number(c[1].match(/colspan="(\d+)"/)?.[1])||1)/cols-4,4)+.7));
}
function albumTableData(html){
 const table=html.match(/<table\b[^>]*>([\s\S]*?)<\/table>/i);if(!table)return null;
 const rows=table[1].match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)||[];if(!rows.length)return null;
 const header=rows.shift(),cols=Math.max(1,(header.match(/<t[dh]\b/gi)||[]).length);
 const note=(html.slice(table.index+table[0].length).match(/<small\b[^>]*>[\s\S]*?<\/small>/gi)||[]).join('');
 return {header,rows,cols,note};
}
function albumFit(w,h,maxW,maxH){
 const k=Math.min(maxW/Math.max(1,w),maxH/Math.max(1,h));return {w:w*k,h:h*k};
}
function albumSvg(svg,maxW,maxH,cls){
 const view=svg.match(/viewBox="([^"]+)"/)?.[1].split(/\s+/).map(Number)||[0,0,1,1],size=albumFit(view[2],view[3],maxW,maxH);
 const html=svg.replace(/<svg\b([^>]*)>/i,(_,attrs)=>'<svg '+attrs.replace(/\s(?:width|height|style|class|xmlns)="[^"]*"/gi,'')+' class="'+cls+'" style="width:'+size.w.toFixed(2)+'mm;height:'+size.h.toFixed(2)+'mm" xmlns="http://www.w3.org/2000/svg">');
 return {...size,html};
}
function albumComposer(project,options){
 const paper=albumPaper(options),pages=[];let page=null,pendingWalls=[];
 const start=(title,kind='album-page')=>{page={title,kind,html:'',remaining:paper.bodyH};pages.push(page);return page};
 const continuation=(title,kind='album-page')=>start(title+' · продолжение',kind);
 const put=(html,height)=>{page.html+=html;page.remaining-=height};
 function table(title,html,sectionTitle,kind='album-page'){
  const data=albumTableData(html),head=title?'<h3>'+esc(title)+'</h3>':'',headingH=title?9:0;
  if(!data){const h=albumTextHeight(html,paper.w)+headingH+3;if(page.remaining<h&&page.html)continuation(sectionTitle,kind);put('<div class="album-table-block">'+head+html+'</div>',h);return}
  const headH=albumRowHeight(data.header,paper.w,data.cols),noteH=albumTextHeight(data.note,paper.w),rows=data.rows.slice();let first=true;
  do{
   const nextH=rows.length?albumRowHeight(rows[0],paper.w,data.cols):0;
   if(page.remaining<headingH+headH+nextH+5&&page.html)continuation(sectionTitle,kind);
   let h=headingH+headH+5,batch=[];
   while(rows.length){const rh=albumRowHeight(rows[0],paper.w,data.cols),last=rows.length===1;
    if(batch.length&&h+rh+(last?noteH:0)>page.remaining)break;
    if(!batch.length&&h+rh>page.remaining&&page.html){continuation(sectionTitle,kind)}
    batch.push(rows.shift());h+=rh;
   }
   const caption=title?'<h3>'+esc(title)+(first?'':' · продолжение')+'</h3>':'';
   const last=!rows.length,tail=last?data.note:'';
   put('<div class="album-table-block">'+caption+'<table><thead>'+data.header+'</thead><tbody>'+batch.join('')+'</tbody></table>'+tail+'</div>',h+(last?noteH:0));
   first=false;if(rows.length)continuation(sectionTitle,kind);
  }while(rows.length)
 }
 function tables(title,items,intro='',kind='album-page'){
  flushWalls();start(title,kind);if(intro)put(intro,albumTextHeight(intro,paper.w)+8);for(const t of items)table(t[0],t[1],title,kind);
 }
 function plan(title,svg){flushWalls();start(title,'album-plan-sheet');put(svg,paper.bodyH)}
 function finishNote(finishes){
  const d=albumTableData(finishes);if(!d)return '';
  return d.rows.map(r=>[...r.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(c=>albumPlain(c[1]).trim()).join(' — ')+' м²').join(' · ');
 }
 function wallCard(item,w,h){
  const note=item.note,captionH=albumTextHeight(esc(item.title),w)+3,noteH=note?albumTextHeight(esc(note),w)+2:0,sz=albumSvg(item.svg,w,Math.max(10,h-captionH-noteH),'album-wall-svg');
  return '<figure class="album-wall-card"><figcaption>'+esc(item.title)+'</figcaption>'+sz.html+(note?'<p>'+esc(note)+'</p>':'')+'</figure>';
 }
 function flushWalls(){
  if(!pendingWalls.length)return;
  const groupTitle=pendingWalls[0].groupTitle,group=pendingWalls;pendingWalls=[];
  const landscape=paper.W>paper.H,cols=2,rows=2,gap=5,W=(paper.w-gap)/cols,H=(paper.bodyH-gap)/rows;
  for(let n=0;n<group.length;){
   const batch=group.slice(n,n+4),cards=batch.map(item=>wallCard(item,W,H));start(groupTitle,'album-elevation');put('<div class="album-wall-grid">'+cards.join('')+'</div>',paper.bodyH);n+=batch.length;
  }
 }
 function wall(title,markup,finishes,groupTitle=title,attached=[],planName='',complex=false){
  const end=markup.indexOf('</svg>');if(end<0)return;
  const item={title,svg:markup.slice(0,end+6),note:finishNote(finishes),groupTitle};
  // Engineering/opening schedules are already printed once per plan.
  // A wall's vector drawing keeps the dimensions, while the finish note
  // retains the material quantities specific to this face.
  if(!attached.length&&!complex&&item.note.length<100){
   if(pendingWalls.length&&pendingWalls[0].groupTitle!==groupTitle)flushWalls();
   pendingWalls.push(item);if(pendingWalls.length===4)flushWalls();return;
  }
  flushWalls();
  const landscape=paper.W>paper.H,gap=5,first=attached[0],W=landscape?(paper.w-gap)/2:paper.w,H=landscape?paper.bodyH-4:(paper.bodyH-gap)/2-2;
  if(first){
   const noteH=albumTextHeight(esc(first.f.note||''),W)+8,image=albumFit(first.f.W,first.f.H,W,H-noteH);
   if(Math.min(image.w,image.h)>=58){
    start(title,'album-elevation');
    const card=wallCard(item,W,H),photo='<figure class="album-photo"><figcaption>'+esc(title)+' · Фото '+(first.i+1)+'</figcaption>'+albumSvg(photoSvg(first.f),W,H-noteH,'album-photo-svg').html+(first.f.note?'<p>'+esc(first.f.note)+'</p>':'')+'</figure>';
    put('<div class="album-wall-photo '+(landscape?'album-wall-photo-cols':'')+'">'+card+photo+'</div>',paper.bodyH);
    if(attached.length>1)photos(title,attached.slice(1),planName);return;
   }
  }
  start(title,'album-elevation');const drawing=albumSvg(item.svg,paper.w,paper.bodyH-(item.note?albumTextHeight(esc(item.note),paper.w)+6:3),'album-wall-svg');put(drawing.html+(item.note?'<p class="album-wall-finish">'+esc(item.note)+'</p>':''),drawing.h+5);
  if(attached.length)photos(title,attached,planName,true);
 }
 function photos(title,rows,planName='',afterWall=false){
  flushWalls();
  // Photos may use remaining space on the preceding wall sheet. Never
  // shrink a marked-up image just to squeeze it into a small empty strip.
  const landscape=paper.W>paper.H,space=paper.bodyH-5,gap=5;
  const noteHeight=(f,w)=>albumTextHeight(esc(f.note||''),w)+8;
  const fit=(f,w,h)=>albumFit(f.W,f.H,w,Math.max(1,h-noteHeight(f,w)));
  const acceptable=(f,w,h)=>{const a=fit(f,w,h);return Math.min(a.w,a.h)>=58};
  const cards=(group,cols,cellW,cellH)=>'<div class="album-photo-grid '+(cols===2?'album-photo-cols':'')+'">'+group.map(({f,i})=>{const svg=albumSvg(photoSvg(f),cellW,Math.max(1,cellH-noteHeight(f,cellW)),'album-photo-svg');return '<figure class="album-photo"><figcaption>Фото '+(i+1)+(planName?' · '+esc(planName):'')+'</figcaption>'+svg.html+(f.note?'<p>'+esc(f.note)+'</p>':'')+'</figure>'}).join('')+'</div>';
  let n=0;
  if(afterWall&&page&&rows.length&&page.remaining>=80){
   const h=page.remaining-11,pair=rows.slice(0,2),w=(paper.w-gap)/2;
   if(pair.length===2&&pair.every(({f})=>acceptable(f,w,h))){put('<h3>'+esc(title)+' · Фото '+pair.map(({i})=>i+1).join(', ')+'</h3>'+cards(pair,2,w,h),page.remaining);n=2}
   else if(acceptable(pair[0].f,paper.w,h)){put('<h3>'+esc(title)+' · Фото '+(pair[0].i+1)+'</h3>'+cards([pair[0]],1,paper.w,h),page.remaining);n=1}
  }
  for(;n<rows.length;){
   const pair=rows.slice(n,n+2),candidateW=landscape?(paper.w-gap)/2:paper.w,candidateH=landscape?space:(space-gap)/2;
   const fitPair=pair.length===2&&pair.every(({f})=>acceptable(f,candidateW,candidateH));
   const group=fitPair?pair:[pair[0]],cols=fitPair&&landscape?2:1,cellW=cols===2?candidateW:paper.w,cellH=fitPair?candidateH:space;
   start(title+' · Фото '+group.map(({i})=>i+1).join(', '),'album-photo-sheet');
   put(cards(group,cols,cellW,cellH),paper.bodyH);n+=group.length;
  }
 }
 function render(indices,originalNumbers=false){
  flushWalls();const chosen=Array.isArray(indices)?indices.map(i=>pages[i]).filter(Boolean):pages;const format=options.paper==='A3'?'A3':'A4',orientation=options.orientation==='portrait'?'portrait':'landscape';
  return '<style>@page{size:'+format+' '+orientation+';margin:'+paper.margin+'mm}#print{--album-width:'+paper.w+'mm;--album-height:'+paper.h+'mm}</style>'+chosen.map((p,i)=>'<section class="album-sheet '+p.kind+'"><div class="album-head"><span>'+esc(project.name)+'</span><span>Лист '+(originalNumbers&&Array.isArray(indices)?indices[i]+1:i+1)+' / '+(originalNumbers?pages.length:chosen.length)+'</span></div><h2>'+esc(p.title)+'</h2>'+p.html+'</section>').join('');
 }
 return {paper,tables,plan,wall,photos,render,pages:()=>{flushWalls();return pages.map(p=>({title:p.title,kind:p.kind}))}};
}

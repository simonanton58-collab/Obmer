function ifc(){const o=[],add=x=>{o.push('#'+(o.length+1)+'='+x+';');return '#'+o.length};
const AB='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$',gid=()=>"'"+Array.from({length:22},(_,i)=>AB[Math.floor(Math.random()*(i?64:4))]).join('')+"'";
const n=v=>{const x=Math.round(v*100)/100;return Number.isInteger(x)?x+'.':String(x)},list=a=>'('+a.join(',')+')';
const str=v=>"'"+String(v).replace(/[^\x20-\x7e]|[\\']/g,c=>c==="'"?"''":'\\X2\\'+c.charCodeAt(0).toString(16).padStart(4,'0').toUpperCase()+'\\X0\\')+"'";
const pt=(...c)=>add(`IFCCARTESIANPOINT(${list(c.map(n))})`),dir=(...c)=>add(`IFCDIRECTION(${list(c.map(n))})`);
const up=dir(0,0,1),xdir=dir(1,0,0),ax=(p=pt(0,0,0),x=xdir)=>add(`IFCAXIS2PLACEMENT3D(${p},${up},${x})`);
const person=add("IFCPERSON($,'User',$,$,$,$,$,$)"),org=add("IFCORGANIZATION($,'Obmer',$,$,$)"),po=add(`IFCPERSONANDORGANIZATION(${person},${org},$)`),app=add(`IFCAPPLICATION(${org},'1','Obmer','obmer')`),own=add(`IFCOWNERHISTORY(${po},${app},$,.ADDED.,$,$,$,0)`);
const mm=add('IFCSIUNIT(*,.LENGTHUNIT.,.MILLI.,.METRE.)'),m2=add('IFCSIUNIT(*,.AREAUNIT.,$,.SQUARE_METRE.)'),m3=add('IFCSIUNIT(*,.VOLUMEUNIT.,$,.CUBIC_METRE.)'),rad=add('IFCSIUNIT(*,.PLANEANGLEUNIT.,$,.RADIAN.)'),units=add(`IFCUNITASSIGNMENT((${mm},${m2},${m3},${rad}))`);
const ctx=add(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,0.01,${ax()},$)`),project=add(`IFCPROJECT(${gid()},${own},${str(P().name)},$,$,$,$,(${ctx}),${units})`);
const place=(rel,a)=>add(`IFCLOCALPLACEMENT(${rel},${a||ax()})`);
const sp=place('$'),site=add(`IFCSITE(${gid()},${own},'Site',$,$,${sp},$,$,.ELEMENT.,$,$,$,$,$)`);
const bp=place(sp),bld=add(`IFCBUILDING(${gid()},${own},${str(P().name)},$,$,${bp},$,$,.ELEMENT.,$,$,$)`);
const fp=place(bp),floor=add(`IFCBUILDINGSTOREY(${gid()},${own},${str(P().rooms[db.j].name)},$,$,${fp},$,$,.ELEMENT.,0.)`);
const agg=(a,b)=>add(`IFCRELAGGREGATES(${gid()},${own},$,$,${a},(${b}))`);agg(project,site);agg(site,bld);agg(bld,floor);
const poly=p=>{const q=p.map(v=>add(`IFCCARTESIANPOINT((${n(v[0])},${n(v[1])}))`));return add(`IFCPOLYLINE(${list([...q,q[0]])})`)};
const solid=(pts,h,z=0,holes=[])=>{const ring=(p,ccw)=>{const a=p.reduce((t,v,i)=>{const q=p[(i+1)%p.length];return t+v[0]*q[1]-q[0]*v[1]},0);return poly((a>0)===ccw?p:[...p].reverse())};
const outer=ring(pts,true),prof=holes.length?add(`IFCARBITRARYPROFILEDEFWITHVOIDS(.AREA.,$,${outer},${list(holes.map(p=>ring(p,false)))})`):add(`IFCARBITRARYCLOSEDPROFILEDEF(.AREA.,$,${outer})`);return add(`IFCEXTRUDEDAREASOLID(${prof},${ax(pt(0,0,z))},${up},${n(h)})`)};
const rep=(id,type,item)=>add(`IFCSHAPEREPRESENTATION(${ctx},'${id}','${type}',${list(Array.isArray(item)?item:[item])})`),shape=(...r)=>add(`IFCPRODUCTDEFINITIONSHAPE($,$,${list(r)})`);
const box=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],items=[],mats={};
const mat=add("IFCMATERIAL('Wall')"),model20=roomModel(s),maxH=Math.max(s.h,...model20.rooms.map(r=>r.maxHeight));
const properties=(id,name,values)=>{const props=Object.entries(values).filter(([,v])=>v!==undefined&&v!==null).map(([k,v])=>add("IFCPROPERTYSINGLEVALUE("+str(k)+",$,"+(typeof v==='boolean'?"IFCBOOLEAN("+(v?'.T.':'.F.')+")":typeof v==='number'?"IFCREAL("+n(v)+")":"IFCLABEL("+str(v)+")")+",$)"));if(props.length){const ps=add("IFCPROPERTYSET("+gid()+","+own+","+str(name)+",$,"+list(props)+")");add("IFCRELDEFINESBYPROPERTIES("+gid()+","+own+",$,$,("+id+"),"+ps+")")}};
const materialIds=new Map(),assignMaterial=(id,name)=>{if(!name)return;let m=materialIds.get(name);if(!m){m=add(`IFCMATERIAL(${str(name)})`);materialIds.set(name,m)}add(`IFCRELASSOCIATESMATERIAL(${gid()},${own},$,$,(${id}),${m})`)};
const flip=p=>p.map(v=>[v[0],-v[1]]);
function covering(name,type,geometry,material,area,extra={}){if(!material||!geometry.length)return;const id=add(`IFCCOVERING(${gid()},${own},${str(name)},$,$,${place(fp)},${shape(rep('Body','SweptSolid',geometry))},$,.${type}.)`);items.push(id);assignMaterial(id,material);properties(id,'OBMER_Finish',{Material:material,NetArea_m2:area,RepresentationThickness_mm:1,MeasuredThickness:false,...extra})}
function wall(a,b,t,quad,y0,holes,meta={}){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,-(b[1]-a[1])/L],A=[a[0],-a[1]];
const loc=p=>{const x=p[0]-A[0],y=-p[1]-A[1];return[x*u[0]+y*u[1],y*u[0]-x*u[1]]};
const pl=place(fp,ax(pt(A[0],A[1],0),dir(u[0],u[1],0)));
const axis=add(`IFCPOLYLINE((${add('IFCCARTESIANPOINT((0.,0.))')},${add(`IFCCARTESIANPOINT((${n(L)},0.))`)}))`);
const w=add(`${meta.profile?'IFCWALL':'IFCWALLSTANDARDCASE'}(${gid()},${own},${str(meta.name||'Wall')},$,$,${pl},${shape(rep('Axis','Curve2D',axis),rep('Body','SweptSolid',(meta.quads||[quad]).flatMap(q=>wallHeightPieces(q,model20.rooms,s.h)).map(p=>solid(p.q.map(loc),p.h))))},$)`);items.push(w);properties(w,'OBMER_Wall',{Code:meta.name,WallId:meta.wallId,Length_mm:L,Thickness_mm:meta.profile?undefined:t,MaxThickness_mm:meta.profile?t:undefined,ThicknessProfile:meta.profile?meta.profile.map(([x,v])=>Math.round(x*L)+':'+v).join('; '):undefined,IsExternal:meta.external});properties(w,'Pset_WallCommon',{IsExternal:meta.external});
if(meta.profile)assignMaterial(w,'Wall');else (mats[t+'_'+y0]=mats[t+'_'+y0]||{t,y0,w:[]}).w.push(w);
for(const h of holes){const z=h.sill??(h.door?0:900),ht=Math.min(h.ht??(h.door?2100:1400),maxH-z);
if(!(ht>0))continue;const op=place(pl,ax(pt(h.off,0,z))),opening=add(`IFCOPENINGELEMENT(${gid()},${own},'Opening',$,$,${op},${shape(rep('Body','SweptSolid',solid(box(0,h.wd,y0-1,y0+t+1),ht)))},$)`);
add(`IFCRELVOIDSELEMENT(${gid()},${own},$,$,${w},${opening})`);
const fill=add(`${h.door?'IFCDOOR':'IFCWINDOW'}(${gid()},${own},'${h.door?'Door':'Window'}',$,$,${place(op)},${shape(rep('Body','SweptSolid',solid(box(0,h.wd,(h.fillY??(y0+t/2))-25,(h.fillY??(y0+t/2))+25),ht)))},$,${n(ht)},${n(h.wd)})`);
add(`IFCRELFILLSELEMENT(${gid()},${own},$,$,${opening},${fill})`);items.push(fill);properties(fill,'OBMER_Opening',{Width_mm:h.wd,Height_mm:ht,Sill_mm:z,...Object.fromEntries(Object.entries(h.detail||{}).map(([k,v])=>[k+'_mm',v])),LeafWidth_mm:h.swing?.leaf,Hinge:h.swing?.hinge,Side:h.swing?.side,Angle_deg:h.swing?.angle})}}
faces().forEach((w,i)=>{if(!w.t)return;const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]),q=w.sh(w.a);
const left=(q[0]-w.a[0])*(w.b[1]-w.a[1])/L-(q[1]-w.a[1])*(w.b[0]-w.a[0])/L>0;
wall(w.a,w.b,w.t,[w.a,w.b,w.o1,w.o0],left?0:-w.t,s.o.filter(h=>h.w==i).map(h=>({door:h.t=='d',off:h.off,wd:h.wd,ht:h.ht,sill:h.sill,detail:h.detail,swing:h.swing,fillY:w.profile?(left?1:-1)*thicknessAt240(w.profile,(h.off+h.wd/2)/L,w.t)/2:undefined})),{name:wallCode(i),external:true,wallId:s.wallIds?.[i],profile:w.profile,quads:w.profile?wallRuns240(w):undefined})});
for(const [i,w] of s.x.entries()){if(w.kind==='column'){items.push(add(`IFCCOLUMN(${gid()},${own},'Column',$,$,${place(fp)},${shape(rep('Body','SweptSolid',wallHeightPieces(rect(w),model20.rooms,s.h).map(p=>solid(p.q.map(v=>[v[0],-v[1]]),p.h))))},$)`));continue}wall(w.a,w.b,w.t,rect(w),-w.t/2,doors(w).map(([off,wd,ht,swing,detail])=>({door:true,off,wd,ht,swing,detail})),{name:wallCode(i,true),external:false,wallId:w.wallId});}
for(const m of Object.values(mats)){const layer=add(`IFCMATERIALLAYER(${mat},${n(m.t)},$)`),set=add(`IFCMATERIALLAYERSET((${layer}),'Wall ${m.t}')`),use=add(`IFCMATERIALLAYERSETUSAGE(${set},.AXIS2.,.POSITIVE.,${n(m.y0)})`);add(`IFCRELASSOCIATESMATERIAL(${gid()},${own},$,$,${list(m.w)},${use})`)}
for(const f of (s.f||[]).filter(furnitureVisible260)){const geo=(OBMEREquipment.catalog[f.k]||f.composite250)?parts(f).map(([u0,u1,v0,v1,z0,z1,col,far])=>solid(fbox(f,u0,u1,v0,v1,far).map(p=>[p[0],-p[1]]),z1-z0,z0+(f.z0||0))):solid(fpts(f).map(p=>[p[0],-p[1]]),f.h,f.z0||0);const id=add("IFCFURNISHINGELEMENT("+gid()+","+own+","+str(furnitureName22(f))+",$,$,"+place(fp)+","+shape(rep('Body','SweptSolid',geo))+",$)");items.push(id);properties(id,'OBMER_Equipment',{Type:f.k,Composite:f.composite250?.type,Width:f.w,Depth:f.d,Height:f.h,Elevation:f.z0||0,Note:f.note,Material:f.m});assignMaterial(id,f.m)}
for(const r of engineeringRows(s).filter(r=>!serviceStorage(r)?.[r.i]?.prorabPoint)){const spec=serviceSpec(r),elec=spec[2]==='electrical',radius=(elec?70:r.diameter||60)/2,u=r.face?.u||[1,0],v=r.face?.n||[0,1],p=(a,b)=>[r.p[0]+a*u[0]+b*v[0],-r.p[1]-a*u[1]-b*v[1]],q=[p(-radius,1),p(radius,1),p(radius,elec?15:35),p(-radius,elec?15:35)],bottom=Math.max(0,r.h-radius),id=add("IFCBUILDINGELEMENTPROXY("+gid()+","+own+","+str(spec[0])+",$,"+str(r.kind)+","+place(fp)+","+shape(rep('Body','SweptSolid',solid(q,Math.max(1,r.h+radius-bottom),bottom)))+",$,.ELEMENT.)");items.push(id);properties(id,'OBMER_Engineering',{Type:r.kind,Height:r.h,Diameter:r.diameter,Wall:r.wall===undefined?undefined:r.wall+1,Side:r.side,X:r.p[0],Y:r.p[1],Note:r.note,Symbol:symbol22(r).abbr,Color:serviceColor(r),Reference:r.ref240?.type,ReferenceDrop_mm:r.ref240?.drop,ReferenceId:r.ref240?.id,Groups:(s.network250||[]).filter(n=>r.uid250&&(n.source===r.uid250||n.members.includes(r.uid250))).map(n=>n.name).join('; '),WallCode:r.wall===undefined?undefined:wallCode(r.wall,r.location==='inner')})}
for(const r of s.routes||[]){if(r.p.length<2)continue;const spec=routeTypes[r.kind],polyline=add(`IFCPOLYLINE(${list(r.p.map(p=>pt(p[0],-p[1],0)))})`),id=add(`IFCANNOTATION(${gid()},${own},${str(spec[0])},'Schematic plan route; installation elevation unknown',$,${place(fp)},${shape(rep('Annotation','Curve3D',polyline))})`);items.push(id);properties(id,'OBMER_Route',{System:r.kind,Color:spec[1],Diameter_mm:r.diameter,PlanLength_mm:routeLength21(r)-(r.vertical||0),VerticalMeasured_mm:r.vertical,TotalMeasured_mm:routeLength21(r),ElevationKnown:false,Note:r.note})}
for(const r of heatLoops259()){const h=heatGeometry259(r);if(!h)continue;const path=h.inlet.concat(h.p.slice(1),[h.outlet[1]]),polyline=add(`IFCPOLYLINE(${list(path.map(p=>pt(p[0],-p[1],0)))})`),id=add(`IFCANNOTATION(${gid()},${own},${str('Floor heating loop '+r.port)},'Schematic floor heating centreline',$,${place(fp)},${shape(rep('Annotation','Curve3D',polyline))})`);items.push(id);properties(id,'OBMER_FloorHeating',{Collector:furnitureName22(h.collector),Port:r.port,Diameter_mm:r.diameter,Length_mm:h.total,Vertical_mm:h.vertical,Pitch_mm:r.rect?r.pitch:undefined})}
if(s.wallFinishes?.length)for(const e of elevationEntries()){const zones=wallZones21(e.i,e.inner,e.side);if(!zones.length)continue;const d=elevationData(e.i,e.inner,e.side),face=face21(e.i,e.inner,e.side);if(!d||!face)continue;const p=(x,n)=>[face.a[0]+x*face.u[0]+n*face.n[0],-face.a[1]-x*face.u[1]-n*face.n[1]];for(const {q} of zones){const cells=finishCells21(q,d);covering(e.name+' · '+q.material,'CLADDING',cells.map(c=>solid([p(c.a,0),p(c.b,0),p(c.b,1),p(c.a,1)],c.hi-c.lo,c.lo)),q.material,finishArea21(q,d),{WallCode:wallCode(e.i,e.inner),Side:e.side})}}

if(s.closed){const spaceIds=[],model=roomModel(s);for(const r of model.rooms){
 const room=add(`IFCSPACE(${gid()},${own},${str(r.name)},$,$,${place(fp)},${shape(rep('Body','SweptSolid',r.ceilingZones?.length?OBMERCeilings.surfaces(r).map(c=>solid(flip(c.q),c.h)):solid(flip(r.outer),r.height,0,r.holes.map(flip))))},${str(r.name)},.ELEMENT.,.INTERNAL.,$)`);spaceIds.push(room);
 const finish=r.meta?.finish||{};if(finish.floor)covering(r.name+' · '+finish.floor,'FLOORING',s.floorZones240?.length?floorSurfaces240(r).map(c=>solid(flip(c.q),1,c.h-1)):[solid(flip(r.outer),1,0,r.holes.map(flip))],finish.floor,r.area);else if(s.floorZones240?.length){for(const c of floorSurfaces240(r).filter(c=>c.h!==0))covering(r.name+' · Floor level','FLOORING',[solid(flip(c.q),1,c.h-1)],'Level surface',c.area/1e6,{Level_mm:c.h})}
 if(finish.ceiling){const geo=r.ceilingZones?.length?OBMERCeilings.surfaces(r).map(c=>solid(flip(c.q),1,c.h-1)):[solid(flip(r.outer),1,r.height-1,r.holes.map(flip))];for(const c of r.stepSegments||[]){const L=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]);if(L>0&&c.high>c.low){const dx=-(c.b[1]-c.a[1])/L,dy=(c.b[0]-c.a[0])/L;geo.push(solid(flip([c.a,c.b,[c.b[0]+dx,c.b[1]+dy],[c.a[0]+dx,c.a[1]+dy]]),c.high-c.low,c.low))}}covering(r.name+' · '+finish.ceiling,'CEILING',geo,finish.ceiling,r.area+(r.dropArea||0));}
 const q=[add(`IFCQUANTITYAREA('NetFloorArea',$,${m2},${n(r.area)})`),add(`IFCQUANTITYAREA('NetWallArea',$,${m2},${n(r.walls)})`),add(`IFCQUANTITYVOLUME('NetVolume',$,${m3},${n(r.volume)})`),add(`IFCQUANTITYLENGTH('Height',$,${mm},${n(r.height)})`)];
 if(r.ceilingZones?.length){q.push(add(`IFCQUANTITYLENGTH('MinCeilingHeight',$,${mm},${n(r.minHeight)})`),add(`IFCQUANTITYLENGTH('MaxCeilingHeight',$,${mm},${n(r.maxHeight)})`),add(`IFCQUANTITYAREA('CeilingDropArea',$,${m2},${n(r.dropArea)})`))}
 const props=Object.entries(r.meta?.finish||{}).filter(([k,v])=>v).map(([k,v])=>add(`IFCPROPERTYSINGLEVALUE(${str(k+'Finish')},$,IFCLABEL(${str(v)}),$)`));if(props.length){const pset=add(`IFCPROPERTYSET(${gid()},${own},'OBMER_Finishes',$,${list(props)})`);add(`IFCRELDEFINESBYPROPERTIES(${gid()},${own},$,$,(${room}),${pset})`)}
 const quantity=add(`IFCELEMENTQUANTITY(${gid()},${own},'BaseQuantities',$,$,${list(q)})`);add(`IFCRELDEFINESBYPROPERTIES(${gid()},${own},$,$,(${room}),${quantity})`);
}if(spaceIds.length)add(`IFCRELAGGREGATES(${gid()},${own},$,$,${floor},${list(spaceIds)})`);}
for(const f of s.features230||[]){const id=add(`IFCBUILDINGELEMENTPROXY(${gid()},${own},${str(featureKinds230[f.kind])},$,${str(f.kind)},${place(fp)},${shape(rep('Body','SweptSolid',solid(flip(featureRect230(f.a,f.b)),f.top-f.bottom,f.bottom)))},$,.ELEMENT.)`);items.push(id);properties(id,'OBMER_Structure',{Bottom_mm:f.bottom,Top_mm:f.top,Type:f.kind})}
// Measured Prorab markers are independent IFC objects; use world coordinates,
 // not the screen-sized plan symbols. Vertical extents were not measured.
 const prColor=(geometry,c)=>{
  const rgb=add(`IFCCOLOURRGB($,${c.map(n).join(',')})`),shade=add(`IFCSURFACESTYLESHADING(${rgb})`),style=add(`IFCSURFACESTYLE($,.BOTH.,(${shade}))`),assign=add(`IFCPRESENTATIONSTYLEASSIGNMENT((${style}))`);
  add(`IFCSTYLEDITEM(${geometry},(${assign}),$)`);
 };
 const prCylinder=(p,r,h,bottom)=>{
  const center=add(`IFCCARTESIANPOINT((${n(p[0])},${n(-p[1])}))`),pos=add(`IFCAXIS2PLACEMENT2D(${center},$)`),prof=add(`IFCCIRCLEPROFILEDEF(.AREA.,$,${pos},${n(r)})`);
  return add(`IFCEXTRUDEDAREASOLID(${prof},${ax(pt(0,0,bottom))},${up},${n(h)})`);
 };
 for(const r of prorabPointRows()){
  const m=prorabPointValues(r.kind,r.meta),marks=prorabPointShape(r,Infinity);if(!m||!marks.length)continue;
  const wall=r.face?wallCode(r.wall,r.location==='inner'):undefined;
  const base={WallCode:wall,Offset_mm:r.face?r.offset:undefined,MeasuredPointHeight_mm:r.kind==='drain'?undefined:r.h,Note:r.note,VerticalExtentMeasured:false};
  const exportMarker=(name,kind,p,geom,col,props)=>{
   prColor(geom,col);
   const id=add(`IFCBUILDINGELEMENTPROXY(${gid()},${own},${str(name)},'Measured plan marker; vertical extent schematic',${str(kind)},${place(fp)},${shape(rep('Body','SweptSolid',geom))},$,.ELEMENT.)`);
   items.push(id);properties(id,'Prorab_MeasuredPoint',{...base,Type:kind,X_mm:p[0],Y_mm:p[1],...props});
  };
  if(r.kind==='vent'){
   const q=marks[0].q,p=q.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]),h=100;
   exportMarker('Вентиляционная шахта','vent',p,solid(flip(q),h,Math.max(0,r.h-h/2)),[.40,.44,.49],{Width_mm:m.width,Depth_mm:m.depth,RepresentationHeight_mm:h});
  }else{
   const h=Math.max(1,s.h||2700);
   marks.forEach((v,i)=>{
    const cold=r.kind==='waterEntry'&&i===1,hot=r.kind==='waterEntry'&&i===0,name=cold?'Стояк ХВС':hot?'Стояк ГВС':'Стояк канализации',kind=cold?'cold':hot?'hot':'drain';
    exportMarker(name,kind,v.p,prCylinder(v.p,v.r,h,0),cold?[.10,.46,.82]:hot?[.83,.18,.18]:[.45,.48,.53],{Diameter_mm:m.diameter,Pitch_mm:r.kind==='waterEntry'?m.pitch:undefined,RepresentationHeight_mm:h,CenterGap_mm:r.face?m.centerGap:undefined});
   });
  }
 }
if(items.length)add(`IFCRELCONTAINEDINSPATIALSTRUCTURE(${gid()},${own},$,$,${list(items)},${floor})`);
return["ISO-10303-21;","HEADER;","FILE_DESCRIPTION(('ViewDefinition [CoordinationView_V2.0]'),'2;1');","FILE_NAME('obmer.ifc','"+new Date().toISOString().slice(0,19)+"',(''),(''),'','Obmer','');","FILE_SCHEMA(('IFC2X3'));","ENDSEC;","DATA;",...o,"ENDSEC;","END-ISO-10303-21;"].join('\r\n')}
function dxf(){updateAutoDimOffsets();const o=['0','SECTION','2','HEADER','9','$ACADVER','1','AC1015','9','$INSUNITS','70','4','0','ENDSEC','0','SECTION','2','ENTITIES'];
const L=(y,a,b,aci)=>o.push(0,'LINE',8,y,...(aci?[62,aci]:[]),10,a[0].toFixed(1),20,(-a[1]).toFixed(1),11,b[0].toFixed(1),21,(-b[1]).toFixed(1));
const fc=faces();for(const[p,q]of union(solids()))L('WALLS',p,q);
for(const[a,b,i]of walls()){const v=fc[i];if(!v.t)L('WALLS',a,b);
for(const q of s.o.filter(q=>q.w==i)){const p=at(a,b,q.off),e=at(a,b,q.off+q.wd),y=q.t=='d'?'DOORS':'WINDOWS';L(y,p,e);if(v.t)L(y,v.sh(p),v.sh(e))}
}
for(const w of s.x)for(const x of doors(w)){const q=gap(w,x);L('DOORS',q[0],q[1]);L('DOORS',q[3],q[2])}
const exportDim=d=>{
const q=dimLayout(d),dx=q.b[0]-q.a[0],dy=q.b[1]-q.a[1],ll=Math.hypot(dx,dy)||1,nx=-dy/ll*45,ny=dx/ll*45;
L('DIMENSIONS',q.ea,q.a);L('DIMENSIONS',q.eb,q.b);L('DIMENSIONS',q.a,q.b);
L('DIMENSIONS',[q.a[0]-nx,q.a[1]-ny],[q.a[0]+nx,q.a[1]+ny]);
L('DIMENSIONS',[q.b[0]-nx,q.b[1]-ny],[q.b[0]+nx,q.b[1]+ny]);
o.push(0,'TEXT',8,'DIMENSIONS',10,q.mid[0].toFixed(1),20,(-q.mid[1]).toFixed(1),40,100,1,String(d.value),50,OBMERCore.dxfAngle(dx,dy),72,1,11,q.mid[0].toFixed(1),21,(-q.mid[1]).toFixed(1));
};
for(const d of outerWallDims())exportDim(d);
for(const d of innerWallDims())exportDim(d);
for(const d of innerSegmentDims())exportDim(d);
for(const d of openingDims())exportDim(d);
for(const d of engineeringDims())exportDim(d);for(const d of measureDims230())exportDim(d);for(const f of s.features230||[]){const q=featureRect230(f.a,f.b);q.forEach((p,i)=>L('STRUCTURES',p,q[(i+1)%4]));o.push(0,'TEXT',8,'STRUCTURES',10,q[0][0],20,-q[0][1],40,100,1,f.kind+' H '+f.bottom+'-'+f.top)}for(const q of s.sections230||[])L('SECTIONS',q.a,q.b);
for(const {geom:g} of doorEntries()){L('DOOR_SWING',g.pivot,g.tip);if(g.angle>0){const angle=p=>(Math.atan2(-(p[1]-g.pivot[1]),p[0]-g.pivot[0])*180/Math.PI+360)%360,from=angle(g.closed),to=angle(g.tip);o.push(0,'ARC',8,'DOOR_SWING',10,g.pivot[0].toFixed(1),20,(-g.pivot[1]).toFixed(1),40,g.cfg.leaf,50,g.sign<0?from:to,51,g.sign<0?to:from)}}

for(const f of s.f||[]){const q=fpts(f);q.forEach((a,i)=>L('FURNITURE',a,q[(i+1)%4]));for(const [i,m] of cabinetPlan253(f).entries())if(i)L('FURNITURE_MODULES',m.q[0],m.q[3])}
for(const z of s.ceilings||[]){for(const[a,b]of OBMERCeilings.edges(z.p))L('CEILINGS',a,b);const p=z.p[0];o.push(0,'TEXT',8,'CEILINGS',10,p[0].toFixed(1),20,(-p[1]).toFixed(1),40,100,1,'H '+z.h)}
const waterAci=k=>k==='cold'?5:k==='hot'?1:undefined;
for(const r of engineeringRows(s)){const aci=waterAci(r.kind),layer=aci?'PLUMBING_'+r.kind.toUpperCase():serviceSpec(r)[2].toUpperCase(),p=r.p;if(serviceSpec(r)[2]==='electrical'){const q=[[-35,-35],[35,-35],[35,35],[-35,35]].map(v=>[p[0]+v[0],p[1]+v[1]]);q.forEach((a,i)=>L(layer,a,q[(i+1)%4]))}else o.push(0,'CIRCLE',8,layer,...(aci?[62,aci]:[]),10,p[0].toFixed(1),20,(-p[1]).toFixed(1),40,(r.diameter||60)/2);o.push(0,'TEXT',8,layer,...(aci?[62,aci]:[]),10,(p[0]+70).toFixed(1),20,(-p[1]).toFixed(1),40,80,1,r.kind+' H '+r.h+(r.diameter?' D '+r.diameter:''))}
for(const q of s.floorZones240||[]){for(const [a,b] of OBMERCeilings.edges(q.p))L('FLOOR_LEVELS',a,b);o.push(0,'TEXT',8,'FLOOR_LEVELS',10,q.p[0][0],20,-q.p[0][1],40,100,1,'LEVEL '+signed240(q.h))}
for(const r of heatLoops259()){const h=heatGeometry259(r);if(!h)continue;L('FLOOR_HEAT_SUPPLY',...h.inlet,1);L('FLOOR_HEAT_RETURN',...h.outlet,5);for(let i=1;i<h.p.length;i++)L('FLOOR_HEATING',h.p[i-1],h.p[i],30);const p=h.p[Math.floor(h.p.length/2)];o.push(0,'TEXT',8,'FLOOR_HEATING',10,p[0].toFixed(1),20,(-p[1]).toFixed(1),40,80,1,'LOOP '+r.port+' '+(h.total/1000).toFixed(2)+' m')}
for(const r of s.routes||[]){const layer='ROUTE_'+r.kind.toUpperCase(),aci=waterAci(r.kind);for(let i=1;i<r.p.length;i++)L(layer,r.p[i-1],r.p[i],aci);if(r.p.length)o.push(0,'TEXT',8,layer,...(aci?[62,aci]:[]),10,r.p[0][0].toFixed(1),20,(-r.p[0][1]).toFixed(1),40,80,1,r.kind+' '+(routeLength21(r)/1000).toFixed(2)+' m'+(r.diameter?' D '+r.diameter:''))}
o.push(0,'ENDSEC',0,'EOF');return o.join('\r\n')+'\r\n'}


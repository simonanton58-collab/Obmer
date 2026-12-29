function outerWallDims(){
const W=walls(),out=[],k=1/(z||.06),n=s.p.length,sg=s.p.reduce((v,p,i)=>{const q=s.p[(i+1)%n];return v+p[0]*q[1]-q[0]*p[1]},0)<0?-1:1;
for(const[a,b,i]of W){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<50)continue;
const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],nv=[u[1]*sg,-u[0]*sg],t=s.tw[i]??s.t??0;
const cuts=[0,L],anchors=[];for(const o of s.o.filter(o=>o.w===i))cuts.push(Math.max(0,Math.min(L,o.off)),Math.max(0,Math.min(L,o.off+o.wd)));
for(const [idx,x] of (s.x||[]).entries())for(const [end,p] of [['a',x.a],['b',x.b]]){const d=(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1];if(d>1&&d<L-1&&Math.abs((p[0]-a[0])*u[1]-(p[1]-a[1])*u[0])<35){cuts.push(d);anchors.push({d,idx,end})}}
const q=OBMERCore.dimensionCuts(cuts,L);
const add=(id,from,to,off)=>{const p=at(a,b,from),e=at(a,b,to),sh=(v,d)=>[v[0]+nv[0]*d,v[1]+nv[1]*d];out.push({id,a:sh(p,off),b:sh(e,off),ea:sh(p,t+4*k),eb:sh(e,t+4*k),value:Math.round(to-from),from,to,wallLength:L,baseWall:i,anchorA:anchors.find(q=>Math.abs(q.d-from)<1),anchorB:anchors.find(q=>Math.abs(q.d-to)<1),targetA:anchors.find(q=>Math.abs(q.d-from)<1)?.idx,targetB:anchors.find(q=>Math.abs(q.d-to)<1)?.idx})};
const chain=q.length>2;if(chain)q.slice(1).forEach((v,j)=>add('c2:'+i+':'+j,q[j],v,t+20*k));
add('o2:'+i,0,L,t+(chain?44:20)*k)}
return out;
}
function innerWallDims(){return (s.x||[]).flatMap((w,i)=>{
 const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);if(L<50)return[];
 const n=[-(w.b[1]-w.a[1])/L,(w.b[0]-w.a[0])/L],plus=partitionFaceSpan(w,1),minus=partitionFaceSpan(w,-1);
 const differs=Math.abs(plus.from-minus.from)>1||Math.abs(plus.to-minus.to)>1;
 const defs=differs?[plus,minus]:[i===xs&&selectedPartitionSide()===-1?minus:plus];
 return defs.map(f=>{
  const off=(w.o?.length&&f.side===1?44:20)/z,sh=p=>[p[0]+n[0]*off*f.side,p[1]+n[1]*off*f.side];
  return {id:'inner:'+i+(f.side===-1?':other':''),a:sh(f.a),b:sh(f.b),ea:f.a,eb:f.b,value:Math.round(f.length),kind:'innerLength',wall:i,side:f.side};
 });
})}

// Dimensions along inner-wall segments and clear gaps between parallel inner walls.
function innerSegmentDims(){
const X=s.x||[],out=[];
for(let i=0;i<X.length;i++){
 const w=X[i],dx=w.b[0]-w.a[0],dy=w.b[1]-w.a[1],L=Math.hypot(dx,dy);if(L<50)continue;
 const u=[dx/L,dy/L],n=[-u[1],u[0]],off=(w.t||100)/2+180;
 const A=[w.a[0]+n[0]*off,w.a[1]+n[1]*off],B=[w.b[0]+n[0]*off,w.b[1]+n[1]*off];
 for(let j=i+1;j<X.length;j++){
  const v=X[j],vx=v.b[0]-v.a[0],vy=v.b[1]-v.a[1],VL=Math.hypot(vx,vy);if(VL<50)continue;
  const vu=[vx/VL,vy/VL],cross=Math.abs(u[0]*vu[1]-u[1]*vu[0]);if(cross>.035)continue;
  const sep=(v.a[0]-w.a[0])*n[0]+(v.a[1]-w.a[1])*n[1];if(Math.abs(sep)<50)continue;
  const p0=(v.a[0]-w.a[0])*u[0]+(v.a[1]-w.a[1])*u[1],p1=(v.b[0]-w.a[0])*u[0]+(v.b[1]-w.a[1])*u[1];
  const lo=Math.max(0,Math.min(p0,p1)),hi=Math.min(L,Math.max(p0,p1));if(hi-lo<80)continue;
  const t=(lo+hi)/2,base=[w.a[0]+u[0]*t,w.a[1]+u[1]*t],sign=Math.sign(sep);
  const half1=(w.t||100)/2,half2=(v.t||100)/2;
  const start=[base[0]+n[0]*half1*sign,base[1]+n[1]*half1*sign];
  const end=[base[0]+n[0]*(Math.abs(sep)-half2)*sign,base[1]+n[1]*(Math.abs(sep)-half2)*sign];
  if(Math.abs(sep)-half1-half2>60 && !X.some((q,k)=>k!==i&&k!==j&&OBMERCore.crossesSegment(q.a,q.b,start,end)))out.push({id:'gap:'+i+':'+j,a:start,b:end,ea:start,eb:end,value:Math.round(Math.abs(sep)-half1-half2),kind:'gap',wallA:i,wallB:j});
 }
}
return out;
}

// Dimension chains for door/window openings: start offset, opening width, end offset.
function openingDims(){
 const out=[];
 const add=(id,a,b,baseA,baseB,value,normal,offset)=>{
  const shift=p=>[p[0]+normal[0]*offset,p[1]+normal[1]*offset];
  out.push({id,a:shift(a),b:shift(b),ea:baseA,eb:baseB,value,kind:'opening'});
 };
 for(let i=0;i<(s.x||[]).length;i++){
  const w=s.x[i],L=len(w.a,w.b),dx=w.b[0]-w.a[0],dy=w.b[1]-w.a[1],ll=Math.hypot(dx,dy)||1,n=[-dy/ll,dx/ll];
  const items=doors(w);if(!items.length)continue;
  const span=partitionFaceSpan(w,1),face=p=>[p[0]+n[0]*w.t/2,p[1]+n[1]*w.t/2],fp=d=>face(at(w.a,w.b,d));let cursor=span.from;
  for(let j=0;j<items.length;j++){
   const [off,width]=items[j],start=off,end=off+width,shift=(w.t||100)/2+20/(z||.06);
   if(start-cursor>40)add(`xopening:${i}:${j}:before`,at(w.a,w.b,cursor),at(w.a,w.b,start),fp(cursor),fp(start),Math.round(start-cursor),n,shift);
   if(end-start>40)add(`xopening:${i}:${j}:width`,at(w.a,w.b,start),at(w.a,w.b,end),fp(start),fp(end),Math.round(end-start),n,shift);
   cursor=Math.max(cursor,end);
  }
  if(span.to-cursor>40)add(`xopening:${i}:${items.length-1}:after`,at(w.a,w.b,cursor),at(w.a,w.b,span.to),fp(cursor),fp(span.to),Math.round(span.to-cursor),n,(w.t||100)/2+20/(z||.06));
 }
 return out;
}

// Snap moved interior-wall ends onto nearby wall axes/intersections. Geometry remains in mm.
function snapWallPoint(point,wall,limit){return closestWallSnap(point,wall,limit)?.p||point;}
function snapInteriorWall(w,ends,limit){
 // Compute axis intersection first. If two nearby endpoints can share it, move
 // both to that exact point. An existing T stays on the host axis, not its edge.
 for(const e of ends){
  const before=w[e].slice(),other=w[e==='a'?'b':'a'],hit=closestWallSnap(before,w,limit);
  if(hit){
   const v=hit.v,axisEnd=before.slice(),dx=Math.abs(axisEnd[0]-other[0]),dy=Math.abs(axisEnd[1]-other[1]);
   if(dy<dx*.2)axisEnd[1]=other[1];else if(dx<dy*.2)axisEnd[0]=other[0];
   const q=OBMERCore.intersection(other,axisEnd,v.a,v.b),radius=Math.max(50,Math.min(180,limit??18/Math.max(.001,z)))+v.t/2;
   if(q&&Math.hypot(q.p[0]-before[0],q.p[1]-before[1])<=radius){
    if(hit.end&&v.wall&&Math.hypot(q.p[0]-v[hit.end][0],q.p[1]-v[hit.end][1])<=radius){
     w[e]=q.p.slice();v.wall[hit.end]=q.p.slice();refreshWallAnchor(v.wall);continue;
    }
    if(q.k>=0&&q.k<=1&&!hit.end){w[e]=q.p;continue}
   }
   w[e]=hit.p;
  }else{straighten(w,e);w[e]=snapWallPoint(w[e],w,limit)}
 }
 refreshWallAnchor(w);
}

// Manual offsets are stored in millimetres. Automatic offsets are recalculated from
// current geometry/zoom and never overwrite the user's manual adjustments.
let autoDimOffsets={};
function allDimensionDefs(){return [...outerWallDims(),...innerWallDims(),...innerSegmentDims(),...openingDims(),...acBasketDims()]}
function updateAutoDimOffsets(){autoDimOffsets={}}
function dimLayout(d){
 const dx=d.b[0]-d.a[0],dy=d.b[1]-d.a[1],l=Math.hypot(dx,dy)||1,n=dx===0&&dy===0&&d.kind==='furnitureGap'?(d.axis?[1,0]:[0,1]):[-dy/l,dx/l];
 const off=(Number(s.dimOffsets?.[d.id])||0)+(Number(autoDimOffsets[d.id])||0),shift=p=>[p[0]+n[0]*off,p[1]+n[1]*off];
 const a=shift(d.a),b=shift(d.b),mid=[(a[0]+b[0])/2+n[0]*(d.labelOffset||0),(a[1]+b[1])/2+n[1]*(d.labelOffset||0)];
 return{a,b,ea:d.ea||d.a,eb:d.eb||d.b,mid,n,off};
}
function hitDimension(){return null} // gesture is handled by the label pointer controller below


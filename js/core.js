/* OBMER core: independent, millimetre-based geometry and validation. */
(function(root){
  'use strict';
  const num=Number.isFinite, point=p=>Array.isArray(p)&&p.length===2&&p.every(v=>num(v)&&Math.abs(v)<=1e7);
  const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const vector=(a,b)=>[b[0]-a[0],b[1]-a[1]],cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const index=(v,n)=>clamp(Math.trunc(Number(v)||0),0,Math.max(0,n-1));
  function fitScale(width,height,w,h){
    const available=v=>Math.max(1,v-Math.min(150,v*.35));
    return clamp(Math.min(available(width)/Math.max(1,w),available(height)/Math.max(1,h),.2),.001,.2);
  }
  function dimensionCuts(values,L){
    const cuts=[0];for(const v of values.filter(num).sort((a,b)=>a-b)){
      if(v>cuts[cuts.length-1]+1&&v<L-1)cuts.push(v);
    }if(L>0)cuts.push(L);return cuts;
  }
  function validOpening(o,L,H,others=[]){
    return [o.off,o.wd,o.ht,o.sill,L,H].every(num)&&o.off>=0&&o.wd>=200&&o.off+o.wd<=L+.001&&o.ht>0&&o.sill>=0&&o.sill+o.ht<=H&&others.every(q=>o.off+o.wd<=q.off+.001||q.off+q.wd<=o.off+.001);
  }
  function intersection(a,b,c,d){
    const u=vector(a,b),v=vector(c,d),r=vector(a,c),den=cross(u,v);
    if(Math.abs(den)<1e-8)return null;
    const t=cross(r,v)/den,k=cross(r,u)/den;
    return {t,k,p:[a[0]+u[0]*t,a[1]+u[1]*t]};
  }
  function crossesSegment(a,b,c,d){
    const q=intersection(a,b,c,d);return !!q&&q.t>=-1e-6&&q.t<=1+1e-6&&q.k>1e-6&&q.k<1-1e-6;
  }
  function anchors(w,segments){
    const u=vector(w.a,w.b);
    return ['a','b'].map(key=>{
      let best=null,dist=35;
      for(const [a,b] of segments){const v=vector(a,b),l=length(a,b);if(l<1||Math.abs(cross(u,v))<length(w.a,w.b)*l*.1)continue;
        const q=w[key],t=((q[0]-a[0])*v[0]+(q[1]-a[1])*v[1])/(l*l),p=[a[0]+clamp(t,0,1)*v[0],a[1]+clamp(t,0,1)*v[1]],d=length(q,p);
        if(d<dist){dist=d;best=[a.slice(),b.slice()];}
      }return best;
    });
  }
  function keepAnchors(w,list){
    const a=w.a.slice(),b=w.b.slice(),hits=list.map(seg=>seg&&intersection(a,b,...seg));
    for(let i=0;i<2;i++){const q=hits[i];if(q&&q.k>=0&&q.k<=1)w[i?'b':'a']=q.p;}
  }
  function validPlanGeometry(s){
    if(!Array.isArray(s.p)||!s.p.every(point)||s.closed&&s.p.length<3)return false;
    const W=s.p.slice(0,s.closed?s.p.length:-1).map((a,i)=>[a,s.p[(i+1)%s.p.length]]);
    for(let i=0;i<W.length;i++){
      const [a,b]=W[i];if(length(a,b)<1)return false;
      for(let j=i+2;j<W.length;j++){if(s.closed&&i===0&&j===W.length-1)continue;
        const q=intersection(a,b,...W[j]);if(q&&q.t>=0&&q.t<=1&&q.k>=0&&q.k<=1)return false;}
    }
    for(const o of s.o||[]){const w=W[o.w];if(!w||!num(o.off)||!num(o.wd)||o.off<0||o.wd<=0||o.off+o.wd>length(...w)+1)return false;}
    for(const w of s.x||[]){if(!point(w.a)||!point(w.b)||length(w.a,w.b)<50||!num(w.t)||w.t<=0)return false;
      if((w.o||[]).some(([o,d])=>!num(o)||!num(d)||o<0||d<=0||o+d>length(w.a,w.b)+1))return false;
    }return true;
  }
  // Existing backup format remains unchanged. Validate structure before activating.
  const optionalArray=(v,check)=>v==null||Array.isArray(v)&&v.every(check);
  const coords=o=>o&&point(o.a)&&point(o.b)&&num(o.t)&&o.t>0;
  const swing=v=>v==null||(typeof v==='object'&&!Array.isArray(v)&&[1,-1].includes(v.hinge)&&[1,-1].includes(v.side)&&num(v.angle)&&v.angle>=0&&v.angle<=180&&(v.leaf==null||num(v.leaf)&&v.leaf>0)&&(v.clearance==null||typeof v.clearance==='boolean'));
  const openingDetail=d=>d==null||typeof d==='object'&&!Array.isArray(d)&&Object.entries(d).every(([k,v])=>['depth','left','right','top','bottom','qLeft','qRight','qTop','qDepth','boardLen','boardDepth','boardHeight','projection'].includes(k)&&num(v)&&v>=0&&v<=20000);
  const objectLibrary=p=>p&&typeof p.name==='string'&&p.name.length<=80&&typeof p.k==='string'&&/^[a-z]+$/.test(p.k)&&composite250(p.composite250)&&['w','d','h'].every(k=>num(p[k])&&p[k]>=50&&p[k]<=10000)&&num(p.z0)&&p.z0>=0&&p.z0<=20000&&(p.m==null||typeof p.m==='string')&&(p.note==null||typeof p.note==='string');
  const symbols=v=>v==null||typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([k,q])=>/^[a-zA-Z]+$/.test(k)&&q&&typeof q.abbr==='string'&&q.abbr.length<=6&&typeof q.label==='string'&&q.label.length<=80&&/^#[a-f0-9]{6}$/i.test(q.color)&&['square','circle','diamond','triangle'].includes(q.shape));
  const opening=o=>o&&Number.isInteger(o.w)&&num(o.off)&&num(o.wd)&&o.wd>0&&o.off>=0&&['d','w'].includes(o.t)&&['ht','sill'].every(k=>o[k]==null||num(o[k]))&&swing(o.swing)&&openingDetail(o.detail);
  const anchor230=a=>a==null||a&&typeof a.wallId==='string'&&typeof a.inner==='boolean'&&[-1,1].includes(a.side)&&num(a.along)&&a.along>=0&&num(a.gap)&&a.gap>=0;
  const pair230=q=>q&&typeof q.id==='string'&&point(q.a)&&point(q.b)&&Math.hypot(q.b[0]-q.a[0],q.b[1]-q.a[1])>=1;
  const feature230=q=>pair230(q)&&['beam','box','projection'].includes(q.kind)&&Math.abs(q.a[0]-q.b[0])>=10&&Math.abs(q.a[1]-q.b[1])>=10&&num(q.bottom)&&num(q.top)&&q.bottom>=0&&q.top>q.bottom&&q.top<=20000;
  const annotation230=q=>q&&['arrow','rect','note'].includes(q.kind)&&Array.isArray(q.p)&&q.p.length===(q.kind==='note'?1:2)&&q.p.every(point)&&typeof q.text==='string'&&/^#[a-f0-9]{6}$/i.test(q.color);
  const id250=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v);
  const optionalId250=v=>v==null||id250(v);
  const composite250=v=>v==null||v&&(['kitchen','wardrobe'].includes(v.type)&&Array.isArray(v.modules)&&v.modules.length>0&&v.modules.length<=20&&v.modules.every(m=>m&&['door','drawers','shelf','sink','stove'].includes(m.kind)&&num(m.w)&&m.w>=100&&m.w<=3000)||v.type==='custom'&&Array.isArray(v.parts)&&v.parts.length>0&&v.parts.length<=40&&v.parts.every(p=>Array.isArray(p)&&p.length===6&&p.every(num)&&p.slice(0,3).every(n=>n>=0)&&p.slice(3).every(n=>n>0)&&p[0]+p[3]<=1.00001&&p[1]+p[4]<=1.00001&&p[2]+p[5]<=1.00001));
  const network250=q=>q&&id250(q.id)&&['circuit','control','cold','hot','drain'].includes(q.kind)&&typeof q.name==='string'&&q.name.length<=80&&(q.source===''||id250(q.source))&&Array.isArray(q.members)&&q.members.every(id250);
  const rates250=q=>q==null||typeof q==='object'&&!Array.isArray(q)&&Object.entries(q).every(([k,v])=>k.startsWith('[')&&v&&[v.material,v.work].every(n=>n==null||num(n)&&n>=0));
  const heatLoop259=r=>r&&id250(r.id)&&id250(r.collectorId)&&Number.isInteger(r.port)&&r.port>=1&&r.port<=16&&typeof r.name==='string'&&r.name.length<=80&&Array.isArray(r.p)&&r.p.length>=2&&r.p.length<=2000&&r.p.every(point)&&(r.rect==null||Array.isArray(r.rect)&&r.rect.length===2&&r.rect.every(point))&&num(r.diameter)&&r.diameter>0&&r.diameter<=2000&&(r.vertical==null||num(r.vertical)&&r.vertical>=0);
  const furniture=o=>o&&optionalId250(o.heatId259)&&(o.ports259==null||Number.isInteger(o.ports259)&&o.ports259>=1&&o.ports259<=16)&&typeof o.k==='string'&&/^[a-z]+$/.test(o.k)&&['x','y','w','d','h','r'].every(k=>num(o[k]))&&o.w>0&&o.d>0&&o.h>0&&composite250(o.composite250)&&anchor230(o.anchor230)&&(o.z0==null||num(o.z0)&&o.z0>=0&&o.z0<=20000);
  const ceiling=z=>z&&Array.isArray(z.p)&&z.p.length>=3&&z.p.length<=24&&z.p.every(point)&&num(z.h)&&z.h>=100&&z.h<=20000;
  const service=e=>e&&point(e.p)&&num(e.h)&&e.h>=0&&e.h<=20000&&typeof e.kind==='string'&&optionalId250(e.uid250)&&optionalId250(e.group251)&&ref240(e.ref240);
  const route=r=>r&&['cable','lowCable','cold','hot','drain'].includes(r.kind)&&Array.isArray(r.p)&&r.p.length>=2&&r.p.length<=100&&r.p.every(point)&&(r.vertical==null||num(r.vertical)&&r.vertical>=0)&&(r.diameter==null||num(r.diameter)&&r.diameter>0&&r.diameter<=2000)&&(r.note==null||typeof r.note==='string');
  const wallFinish=f=>f&&typeof f.wallId==='string'&&typeof f.material==='string'&&typeof f.inner==='boolean'&&[-1,1].includes(f.side)&&[f.a,f.b,f.lo,f.hi].every(num)&&f.a>=0&&f.b>f.a&&f.lo>=0&&f.hi>f.lo;
  const profile240=p=>p==null||typeof p==='object'&&!Array.isArray(p)&&Object.values(p).every(v=>Array.isArray(v)&&v.length>=2&&v.length<=32&&v[0]?.[0]===0&&v.at(-1)?.[0]===1&&v.every((q,i)=>point(q)&&q[1]>=1&&q[1]<=2000&&(!i||q[0]>v[i-1][0])));
  const floor240=q=>q&&typeof q.id==='string'&&Array.isArray(q.p)&&q.p.length===4&&q.p.every(point)&&num(q.h)&&q.h!==0&&Math.abs(q.h)<=3000;
  const ref240=q=>q==null||q&&['ceiling','feature'].includes(q.type)&&num(q.drop)&&q.drop>=0&&q.drop<=20000&&(q.type==='ceiling'||typeof q.id==='string');
  const targets240=q=>q==null||typeof q==='object'&&!Array.isArray(q)&&Object.entries(q).every(([k,v])=>/^(wall|measure):/.test(k)&&num(v)&&v>0);
  const checkpoints240=q=>q==null||Array.isArray(q)&&q.length<=5&&q.every(v=>v&&typeof v.id==='string'&&typeof v.name==='string'&&typeof v.time==='string'&&typeof v.data==='string'&&v.data.length<=12000000)&&q.reduce((n,v)=>n+v.data.length,0)<=24000000;
  const lighting279=o=>o&&typeof o.id==='string'&&['light','detail'].includes(o.group)&&(o.group==='light'?['spot','chandelier','track','line','led'].includes(o.kind):['niche','shadow','cornice'].includes(o.kind))&&point(o.a)&&(o.b==null||point(o.b)&&length(o.a,o.b)>1)&&(['spot','chandelier'].includes(o.kind)||point(o.b))&&num(o.width)&&o.width>=5&&o.width<=3000&&num(o.depth)&&o.depth>=1&&o.depth<=2000&&num(o.drop)&&o.drop>=0&&o.drop<=20000;
  const renovation279=q=>q==null||typeof q==='object'&&!Array.isArray(q)&&Object.values(q).every(v=>['existing','remove','new'].includes(v));
  const sample289=q=>q&&point(q.p)&&num(q.value);
  const floorFinish289=q=>q&&Array.isArray(q.p)&&q.p.length===4&&q.p.every(point)&&typeof q.name==='string'&&q.name.length<=80&&num(q.angle);
  const line289=q=>q&&point(q.a)&&point(q.b)&&typeof q.name==='string'&&q.name.length<=80;
  const wallMaps289=q=>q==null||typeof q==='object'&&!Array.isArray(q)&&Object.values(q).every(v=>v&&(v.target==null||num(v.target))&&Array.isArray(v.points)&&v.points.length<=300&&v.points.every(sample289));
  const remark299=q=>q&&point(q.p)&&typeof q.id==='string'&&typeof q.name==='string'&&typeof q.note==='string'&&typeof q.done==='boolean';
  const task299=q=>q&&typeof q.id==='string'&&typeof q.title==='string'&&typeof q.person==='string'&&typeof q.note==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(q.start)&&/^\d{4}-\d{2}-\d{2}$/.test(q.end)&&q.start<=q.end&&['general','electric','plumber','finish','furniture','tile'].includes(q.trade)&&['planned','active','done'].includes(q.status);
  const expense299=q=>q&&typeof q.name==='string'&&typeof q.note==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(q.date)&&['material','work','other'].includes(q.kind)&&num(q.amount)&&q.amount>=0;
  const material289=q=>q&&typeof q.name==='string'&&typeof q.sku==='string'&&typeof q.unit==='string'&&(q.price==null||num(q.price)&&q.price>=0)&&(!q.image||typeof q.image==='string'&&q.image.length<=200000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(q.image));
  const plan=s=>s&&optionalArray(s.floorFinish289,floorFinish289)&&optionalArray(s.thresholds289,line289)&&optionalArray(s.floorSamples289,sample289)&&(s.floorSamples289?.length??0)<=500&&(s.floorTarget289==null||num(s.floorTarget289))&&wallMaps289(s.wallMaps289)&&optionalArray(s.remarks299,remark299)&&optionalArray(s.ceilingObjects279,lighting279)&&(s.ceilingObjects279?.length??0)<=1000&&renovation279(s.renovation279)&&optionalArray(s.heating259,heatLoop259)&&Array.isArray(s.p)&&s.p.every(point)&&(!s.closed||s.p.length>=3)&&optionalArray(s.m,v=>v==null||typeof v==='boolean'||num(v))&&optionalArray(s.d,d=>Array.isArray(d)&&d.length===3&&d.every(num))&&optionalArray(s.o,o=>opening(o)&&o.w>=0&&o.w<(s.closed?s.p.length:s.p.length-1))&&optionalArray(s.x,w=>coords(w)&&optionalArray(w.services,e=>e&&num(e.x)&&num(e.y)&&e.y>=0&&e.y<=20000&&[-1,1].includes(e.side)&&typeof e.kind==='string'&&optionalId250(e.uid250)&&optionalId250(e.group251))&&optionalArray(w.o,o=>Array.isArray(o)&&(o.length===2||o.length===3||o.length===4||o.length===5)&&o.slice(0,2).every(num)&&(o.length===2||num(o[2])&&o[2]>0)&&(o.length<4||swing(o[3]))&&(o.length<5||openingDetail(o[4]))))&&profile240(s.wallProfiles240)&&optionalArray(s.floorZones240,floor240)&&targets240(s.targets240)&&(s.tolerance240==null||num(s.tolerance240)&&s.tolerance240>=0)&&optionalArray(s.network250,network250)&&optionalArray(s.variants250,q=>q&&id250(q.id)&&typeof q.name==='string'&&Array.isArray(q.f)&&q.f.every(furniture))&&optionalArray(s.measures230,q=>pair230(q)&&typeof q.note==='string')&&optionalArray(s.sections230,q=>pair230(q)&&typeof q.name==='string')&&optionalArray(s.features230,feature230)&&optionalArray(s.routes,route)&&optionalArray(s.wallFinishes,wallFinish)&&optionalArray(s.ceilings,ceiling)&&(s.ceilings?.length??0)<=24&&optionalArray(s.services,service)&&optionalArray(s.f,furniture)&&optionalArray(s.e,e=>e&&Number.isInteger(e.w)&&num(e.x)&&num(e.y)&&optionalId250(e.uid250)&&optionalId250(e.group251))&&optionalArray(s.tw,t=>t==null||num(t)&&t>=0)&&(s.h==null||num(s.h)&&s.h>0)&&(s.t==null||num(s.t)&&s.t>=0);
  const photos=f=>f&&num(f.W)&&num(f.H)&&typeof f.img==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(f.img)&&Array.isArray(f.lines)&&f.lines.every(l=>Array.isArray(l)&&l.length===5&&l.slice(0,4).every(num))&&optionalArray(f.annotations230,annotation230)&&optionalArray(f.marks,m=>Array.isArray(m)&&m.length===3&&num(m[0])&&num(m[1])&&typeof m[2]==='string');
  const defaults=d=>d==null||typeof d==='object'&&!Array.isArray(d)&&num(d.h)&&d.h>=100&&d.h<=20000&&num(d.t)&&d.t>=0&&d.t<=2000&&num(d.innerT)&&d.innerT>=1&&d.innerT<=2000&&Object.entries(d.serviceHeights||{}).every(([k,h])=>/^[a-zA-Z]+$/.test(k)&&num(h)&&h>=0&&h<=20000);
  const materialRules=v=>v==null||typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([k,q])=>k.startsWith('[')&&q&&num(q.reserve)&&q.reserve>=0&&q.reserve<=100&&num(q.pack)&&q.pack>=0&&q.pack<=100000);
  function validDatabase(db){return !!(db&&optionalArray(db.materialLibrary289,material289)&&(db.materialLibrary289?.length??0)<=200&&optionalArray(db.planTemplates279,t=>t&&typeof t.id==='string'&&typeof t.name==='string'&&t.name.length<=80&&plan(t.plan))&&(db.planTemplates279?.length??0)<=12&&optionalArray(db.objectLibrary,objectLibrary)&&optionalArray(db.projectTemplates,t=>t&&typeof t.name==="string"&&t.name.length<=80&&t.defaults&&defaults(t.defaults)&&symbols(t.symbols))&&Array.isArray(db.list)&&db.list.length&&db.list.every(p=>p&&optionalArray(p.tasks299,task299)&&optionalArray(p.expenses299,expense299)&&Array.isArray(p.rooms)&&p.rooms.length&&p.rooms.every(r=>r&&plan(r.s))&&optionalArray(p.photos,photos)&&symbols(p.symbols)&&defaults(p.defaults)&&materialRules(p.materialRules)&&checkpoints240(p.checkpoints240)&&rates250(p.rates250)&&(p.currency250==null||typeof p.currency250==='string'&&p.currency250.length<=8)))}
  function dxfAngle(dx,dy){let r=Math.atan2(-dy,dx)*180/Math.PI;if(r>90)r-=180;if(r<=-90)r+=180;return +r.toFixed(2)}
  const api={fitScale,dimensionCuts,validOpening,intersection,crossesSegment,anchors,keepAnchors,validPlanGeometry,validDatabase,index,dxfAngle};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.OBMERCore=api;
})(globalThis);


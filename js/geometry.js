function faces(){const n=s.p.length,sg=s.p.reduce((v,p,i)=>{const q=s.p[(i+1)%n];return v+p[0]*q[1]-q[0]*p[1]},0)<0?-1:1;
const f=walls().map(([a,b,i])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l],nv=[u[1]*sg,-u[0]*sg],t=s.tw[i]??s.t,sh=p=>[p[0]+nv[0]*t,p[1]+nv[1]*t];return{a,b,u,t,sh,o0:sh(a),o1:sh(b)}});
f.forEach((w,i)=>{const v=f[i+1]||(s.closed?f[0]:null);if(!v)return;const cr=w.u[0]*v.u[1]-w.u[1]*v.u[0];if(Math.abs(cr)<.05)return;
const p=w.sh(w.a),q=v.sh(v.a),k=((q[0]-p[0])*v.u[1]-(q[1]-p[1])*v.u[0])/cr,x=[p[0]+w.u[0]*k,p[1]+w.u[1]*k];if(Math.hypot(x[0]-w.b[0],x[1]-w.b[1])<=Math.max(w.t,v.t,1)*6){w.o1=x;v.o0=x}});return f}
function solve(){const W=walls(),ax=W.map(([a,b])=>Math.abs(a[1]-b[1])<1?1:Math.abs(a[0]-b[0])<1?0:-1);
const C=W.filter(w=>s.m[w[2]]).map(w=>[w[2],(w[2]+1)%s.p.length,s.m[w[2]]]).concat(s.d.filter(d=>d[2]));
for(let k=0;k<3000;k++){for(const[i,j,L]of C){const p=s.p[i],q=s.p[j],x=q[0]-p[0],y=q[1]-p[1],r=Math.hypot(x,y)||1,f=(r-L)/r/2;p[0]+=x*f;p[1]+=y*f;q[0]-=x*f;q[1]-=y*f}
W.forEach(([a,b],i)=>{const n=ax[i];if(n>=0)a[n]=b[n]=(a[n]+b[n])/2})}
return C.some(([i,j,L])=>Math.abs(len(s.p[i],s.p[j])-L)>5)}
const at=(a,b,d)=>{const k=d/(Math.hypot(b[0]-a[0],b[1]-a[1])||1);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]};
const rect=w=>{const l=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1])||1,nx=-(w.b[1]-w.a[1])/l*w.t/2,ny=(w.b[0]-w.a[0])/l*w.t/2;return[[w.a[0]+nx,w.a[1]+ny],[w.b[0]+nx,w.b[1]+ny],[w.b[0]-nx,w.b[1]-ny],[w.a[0]-nx,w.a[1]-ny]]};
const near=(a,b,t)=>{const A=scr(a),B=scr(b),dx=B[0]-A[0],dy=B[1]-A[1],k=Math.max(0,Math.min(1,((t[0]-A[0])*dx+(t[1]-A[1])*dy)/(dx*dx+dy*dy||1)));return{k,d:Math.hypot(t[0]-A[0]-k*dx,t[1]-A[1]-k*dy)}};
function pick(i){xs=i;sel=dsel=fs=os=-1;const w=s.x[i];$('xl').value=len(w.a,w.b);$('xt').value=w.t;$('xo').value='';draw()}
const gap=(w,[o,d])=>{const p=at(w.a,w.b,o),q=at(w.a,w.b,o+d),r=rect(w),nx=r[0][0]-w.a[0],ny=r[0][1]-w.a[1];return[[p[0]+nx,p[1]+ny],[q[0]+nx,q[1]+ny],[q[0]-nx,q[1]-ny],[p[0]-nx,p[1]-ny]]};
const doors=w=>(w.o||[]).filter(([o,d])=>Number.isFinite(o)&&Number.isFinite(d)&&o>=0&&d>0&&o+d<=len(w.a,w.b)+1).sort((a,b)=>a[0]-b[0]);
function union(P){const E=P.flatMap(p=>p.map((a,i)=>[a,p[(i+1)%p.length]])),inside=(x,y)=>P.some(p=>{let n=false;p.forEach((a,i)=>{const b=p[(i+1)%p.length];if((a[1]>y)!=(b[1]>y)&&x<a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))n=!n});return n}),out=new Map();
for(const[a,b]of E){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<1)continue;const T=[0,1];
for(const[c,d]of E){const ex=d[0]-c[0],ey=d[1]-c[1],cr=dx*ey-dy*ex;
if(Math.abs(cr)>1e-6){const t=((c[0]-a[0])*ey-(c[1]-a[1])*ex)/cr,u=((c[0]-a[0])*dy-(c[1]-a[1])*dx)/cr;if(t>0&&t<1&&u>=-1e-6&&u<=1+1e-6)T.push(t)}
for(const p of[c,d]){const t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l/l;if(t>0&&t<1&&Math.abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)/l<1)T.push(t)}}
T.sort((x,y)=>x-y);for(let i=1;i<T.length;i++){if((T[i]-T[i-1])*l<1)continue;const at_=t=>[a[0]+dx*t,a[1]+dy*t],p=at_(T[i-1]),q=at_(T[i]),m=at_((T[i-1]+T[i])/2),nx=-dy/l,ny=dx/l;
if(inside(m[0]+nx,m[1]+ny)!=inside(m[0]-nx,m[1]-ny))out.set([p,q].map(v=>Math.round(v[0])+','+Math.round(v[1])).sort().join(';'),[p,q])}}
return[...out.values()]}
function solids(){const P=[];faces().forEach((w,i)=>{if(!w.t)return;let a=w.a,o=w.o0;for(const q of s.o.filter(q=>q.w==i).sort((x,y)=>x.off-y.off)){const p=at(w.a,w.b,q.off),e=at(w.a,w.b,q.off+q.wd);P.push([a,p,w.sh(p),o]);a=e;o=w.sh(e)}P.push([a,w.b,w.o1,o])});
for(const w of s.x){const r=rect(w);let a=r[0],b=r[3];for(const x of doors(w)){const q=gap(w,x);P.push([a,q[0],q[3],b]);a=q[1];b=q[2]}P.push([a,r[1],r[2],b])}return P}
function straighten(w,end){const m=w[end],o=w[end=='a'?'b':'a'],dx=Math.abs(m[0]-o[0]),dy=Math.abs(m[1]-o[1]);if(dy<dx*.2)m[1]=o[1];else if(dx<dy*.2)m[0]=o[0]}
function attach(w,end){const e=w[end],o=w[end=='a'?'b':'a'],l=Math.hypot(e[0]-o[0],e[1]-o[1])||1,u=[(e[0]-o[0])/l,(e[1]-o[1])/l];let best=null;
for(const[c,d]of walls().concat(s.x.filter(x=>x!=w).map(x=>[x.a,x.b]))){const vx=d[0]-c[0],vy=d[1]-c[1],cr=u[0]*vy-u[1]*vx;if(Math.abs(cr)<1)continue;
const t=((c[0]-o[0])*vy-(c[1]-o[1])*vx)/cr,k=((c[0]-o[0])*u[1]-(c[1]-o[1])*u[0])/cr;if(k>-.02&&k<1.02&&t>50&&Math.abs(t-l)<200&&(best===null||Math.abs(t-l)<Math.abs(best-l)))best=t}
if(best!==null)w[end]=[o[0]+u[0]*best,o[1]+u[1]*best]}
const tidy=(w,ends)=>{for(const e of ends){straighten(w,e);attach(w,e)}};
// Keep the reference to the outer wall after dragging; dimensions are recalculated from this anchor.
function refreshWallAnchor(w){const W=walls();let best=-1,dist=Infinity;for(let i=0;i<W.length;i++){const[a,b]=W[i],dx=b[0]-a[0],dy=b[1]-a[1],ll=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((w.a[0]-a[0])*dx+(w.a[1]-a[1])*dy)/ll)),px=a[0]+dx*t,py=a[1]+dy*t,d=Math.hypot(w.a[0]-px,w.a[1]-py);if(d<dist){dist=d;best=i}}w.w=dist<=180?best:undefined;}

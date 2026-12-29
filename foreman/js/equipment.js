/* Parametric equipment components; dimensions and elevation in millimetres. */
const OBMEREquipment=(()=>{
 const catalog={installation:['Инсталляция WC',500,180,1120],waterentry:['Узел ввода воды',650,220,500],collector:['Коллекторный шкаф',600,180,450],heatcollector:['Коллектор тёплого пола',650,180,450],electricalboard:['Электрощит',400,140,600]};
 const elevation={installation:0,waterentry:1250,collector:500,heatcollector:300,electricalboard:1200};
 function parts(o){
  const out=[],blue=[56,105,155],steel=[180,188,195],white=[238,238,230],brass=[190,153,79],red=[200,65,58],cold=[45,124,206],dark=[65,71,79];
  const p=(a,b,c,d,e,f,col)=>out.push([(a-.5)*o.w,(b-.5)*o.w,(c-.5)*o.d,(d-.5)*o.d,e*o.h,f*o.h,col]);
  if(o.k==='installation'){
   for(const a of [.04,.88])p(a,a+.08,.08,.92,0,1,blue);
   p(.04,.96,.08,.92,.05,.11,blue);p(.04,.96,.08,.92,.91,.98,blue);
   p(.14,.86,.12,.8,.48,.9,white);p(.39,.61,.35,.95,.65,.76,dark);
   p(.4,.6,.28,.8,.14,.5,steel);p(.34,.66,.68,1,.12,.27,dark);
   for(const a of [.25,.7])p(a,a+.05,.4,1,.3,.34,steel);
  }else if(o.k==='waterentry'||o.k==='collector'||o.k==='heatcollector'){
   p(0,1,0,.1,0,1,steel);
   if(o.k==='collector'||o.k==='heatcollector'){p(0,.035,0,1,0,1,white);p(.965,1,0,1,0,1,white);p(0,1,0,1,0,.04,white);p(0,1,0,1,.96,1,white)}
   for(const [h,col] of [[.28,cold],[.65,red]]){
    p(.08,.92,.34,.64,h,h+.085,brass);
    if(o.k==='waterentry'){for(const a of [.2,.45,.7]){p(a,a+.13,.22,.78,h-.055,h+.14,steel);p(a+.015,a+.115,.7,.98,h+.005,h+.095,col)}p(.04,.10,.34,.64,h-.18,h+.08,col)}
    else {const count=o.k==='heatcollector'?Math.max(1,Math.min(16,Math.round(o.ports259||6))):5,step=.8/count,w=Math.min(.065,step*.55);for(let j=0;j<count;j++){const a=.1+(j+.5)*step-w/2;p(a,a+w,.35,.68,h-.17,h+.04,brass);p(a-w*.1,a+w*1.1,.28,.77,h-.09,h-.035,col)}}
   }
  }else if(o.k==='electricalboard'){
   p(0,1,0,.16,0,1,white);p(0,.05,0,1,0,1,white);p(.95,1,0,1,0,1,white);p(0,1,0,1,0,.05,white);p(0,1,0,1,.95,1,white);
   for(let j=0;j<3;j++){const h=.16+j*.25;p(.08,.92,.19,.3,h,h+.12,steel);for(let n=0;n<8;n++){const a=.1+n*.1;p(a,a+.085,.28,.82,h-.025,h+.15,white);p(a+.015,a+.07,.82,.92,h+.035,h+.075,dark)}}
  }
  return out;
 }
 return {catalog,elevation,parts};
})();

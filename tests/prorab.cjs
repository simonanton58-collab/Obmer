const assert=require('node:assert/strict');
const {prorabWallQuantities:q}=require('../js/prorab.js');
const d={segments:[{from:0,to:4000,h:2700}],opens:[{off:1000,wd:900,sill:0,ht:2100}]};
assert.equal(q(d).gross,10.8);assert.equal(q(d).net,8.91);
assert.equal(q({...d,opens:[...d.opens,...d.opens]}).net,8.91);
assert.equal(q({segments:[{from:0,to:2000,h:2500},{from:2000,to:4000,h:3000}],opens:[{off:1500,wd:1000,sill:0,ht:2800}]}).net,8.35);
console.log('Prorab: wall area and overlapping openings OK');

const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const elements=new Map(),paint=new Proxy({measureText:s=>({width:String(s).length*7})},{get(t,p){return p in t?t[p]:()=>{}},set(t,p,v){t[p]=v;return true}});
function element(id){if(!elements.has(id))elements.set(id,{id,value:'',hidden:false,open:false,clientWidth:393,clientHeight:630,style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},getContext:()=>paint,getBoundingClientRect:()=>({left:0,top:0,width:393,height:630}),setPointerCapture(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},querySelectorAll:()=>[],querySelector:()=>element('generic'),toDataURL:()=>'',click(){this.onclick?.()}});return elements.get(id)}
const memory=new Map(),ctx=vm.createContext({console,document:{getElementById:element,documentElement:{dataset:{}},body:element('htmlbody'),addEventListener(){},querySelector:()=>null},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},getComputedStyle:()=>({getPropertyValue:()=>'#333'}),navigator:{},devicePixelRatio:1,ResizeObserver:class{observe(){}},addEventListener(){},alert(){},confirm:()=>true,prompt:()=>null,setTimeout:()=>0,clearTimeout(){},print(){}});
const run=code=>vm.runInContext(code,ctx,{timeout:5000}),json=code=>JSON.parse(run('JSON.stringify('+code+')'));

const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of html.matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),ctx,{filename:m[1],timeout:5000});
assert.match(element('hint').textContent,/угол/);
run("s={p:[[0,0],[5000,0],[5000,4000],[0,4000]],m:[],closed:true,x:[],o:[{w:0,t:'d',off:500,wd:900,ht:2100}],h:2700,t:200};norm();fit();draw();sel=0;draw()");
assert.equal(run('stats(s)[0]'),20);
assert.equal(element('selectedWallCard').hidden,false);
assert.match(element('selectedWallDetail').textContent,/11.61 м²/);
run("P().photos=[{img:'data:image/jpeg;base64,AAAA',W:100,H:100,lines:[],link:wallPhotoRef(0)}];draw()");
assert.match(element('selectedWallDetail').textContent,/фото 1/);
element('selectedWallView').click();
assert.match(element('body').innerHTML,/Фото стены · 1/);
run("s.p[1][0]=6000;draw()");
assert.equal(run('photosForWall(0).length'),1);
element('sum').click();
assert.doesNotMatch(element('body').innerHTML,/Плинтус|Перим\.|Объём|Смета/);
run('prorabReport()');
assert.match(element('print').innerHTML,/СТ1/);
assert.match(element('print').innerHTML,/Фото 1/);
assert.doesNotMatch(element('print').innerHTML,/Плинтус|Перим\.|Ведомость отделки/);
console.log('Prorab: app startup, area, wall card, linked photo, PDF and summary OK');

assert.doesNotMatch(html,/id="(?:mebel|furn|furniture250)"/);
run("s.f=[{k:'bed',x:1000,y:1000,w:1600,d:2000,h:500,r:0}];draw()");
assert.equal(run('furnitureVisible260(s.f[0])'),false);
assert.equal(run('s.f.length'),1);
assert(!run("doorObstacles().some(o=>o.name==='Кровать')"));
console.log('Prorab: furniture UI removed; saved project data retained');

const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const elements=new Map(),paint=new Proxy({measureText:s=>({width:String(s).length*7})},{get(t,p){return p in t?t[p]:()=>{}},set(t,p,v){t[p]=v;return true}});
function element(id){if(!elements.has(id))elements.set(id,{id,value:'',hidden:false,open:false,clientWidth:393,clientHeight:630,style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},getContext:()=>paint,getBoundingClientRect:()=>({left:0,top:0,width:393,height:630}),setPointerCapture(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},querySelectorAll:()=>[],querySelector:()=>element('generic'),toDataURL:()=>'',click(){this.onclick?.()}});return elements.get(id)}
const memory=new Map(),ctx=vm.createContext({console,document:{getElementById:element,documentElement:{dataset:{}},body:element('htmlbody'),addEventListener(){},querySelector:()=>null},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},getComputedStyle:()=>({getPropertyValue:()=>'#333'}),navigator:{},devicePixelRatio:1,ResizeObserver:class{observe(){}},addEventListener(){},alert(){},confirm:()=>true,prompt:()=>null,setTimeout:()=>0,clearTimeout(){},print(){}});
const run=code=>vm.runInContext(code,ctx,{timeout:5000}),json=code=>JSON.parse(run('JSON.stringify('+code+')'));

const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of html.matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),ctx,{filename:m[1],timeout:5000});
run("s={p:[[0,0],[5000,0],[5000,4000],[0,4000]],m:[],closed:true,x:[{a:[2500,0],b:[2500,4000],t:120}],o:[],h:2700,t:200};norm();fit();draw();sel=0;draw()");
assert.equal(element('acBasketAdd').hidden,false);
run("sel=-1;draw();$('acBasketQuick').click()");
assert.equal(element('acBasketQuick').textContent,'Отмена');
run("var pp=scr([3200,-80]);c.onpointerdown({pointerId:17,clientX:pp[0],clientY:pp[1]});c.onpointerup({pointerId:17,clientX:pp[0],clientY:pp[1]})");
assert.match(element('body').innerHTML,/Корзина кондиционера/);
assert.match(element('body').innerHTML,/id="acDist"[^>]*value="140"/);
assert.equal(element('acBasketQuick').textContent,'Корзина');
run('dlg.close()');

assert.equal(run("acBasketSave(acWall(0),2700,1000,450)"),'');
assert.deepEqual(json('acBasketRows()[0].q'),[[2700,-200],[3700,-200],[3700,-650],[2700,-650]]);
assert.equal(run('acBasketDims()[0].value'),140);
assert.deepEqual(json('acBasketDims()[0].ea'),[2560,0]);
run("var bt=acBasketHits[0],bp=[(bt.box[0]+bt.box[2])/2,(bt.box[1]+bt.box[3])/2];c.onpointerdown({pointerId:24,clientX:bp[0],clientY:bp[1]});c.onpointermove({pointerId:24,clientX:bp[0]+300*z,clientY:bp[1]});c.onpointerup({pointerId:24,clientX:bp[0]+300*z,clientY:bp[1]})");
assert.equal(run('acBasketRows()[0].x'),3000);
assert.equal(run('acBasketDims()[0].value'),440);
assert.match(run("planPrintSvg({sheetKind:'overview',engineering:false,furniture:false,legend:false})"),/КД/);
assert.match(run("planPrintSvg({sheetKind:'overview',engineering:false,furniture:false,legend:false})"),/440/);
assert(run('OBMERCore.validDatabase(db)'));
console.log('AC basket: exterior side, actual interior corner, direct touch drag and PDF dimension OK');

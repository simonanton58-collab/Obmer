import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(tmpdir(),'project-sync-')),token='local-test-token-not-for-production-123456',port=18787;
const child=spawn(process.execPath,['server/sync.mjs'],{cwd:new URL('..',import.meta.url),env:{...process.env,PROJECT_SYNC_TOKEN:token,PROJECT_SYNC_ORIGIN:'https://example.test',PROJECT_SYNC_PORT:String(port),PROJECT_SYNC_DIR:dir},stdio:['ignore','pipe','inherit']});
try{await new Promise((ok,fail)=>{const t=setTimeout(()=>fail(Error('server timeout')),5000);child.stdout.once('data',()=>{clearTimeout(t);ok()});child.once('exit',()=>{clearTimeout(t);fail(Error('server exited'))})});const url=`http://127.0.0.1:${port}/v1/projects/test`,headers={Authorization:'Bearer '+token,'Content-Type':'application/json'},project={format:'construction-project',version:1,project:{name:'Test',rooms:[{name:'Plan',s:{p:[],closed:false,m:[]}}]}};
assert.equal((await fetch(url)).status,401);assert.equal((await fetch(url,{headers})).status,404);const put=rev=>fetch(url,{method:'PUT',headers,body:JSON.stringify({expectedRevision:rev,project})});assert.equal((await put(0)).status,200);assert.equal((await put(0)).status,409);assert.equal((await (await fetch(url,{headers})).json()).revision,1);const concurrent=await Promise.all([put(1),put(1)]);assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,409]);assert.equal((await (await fetch(url,{headers})).json()).revision,2);console.log('Sync: authorization, upload/download and competing revision conflict OK');}finally{child.kill();await new Promise(ok=>child.once('exit',ok));rmSync(dir,{recursive:true,force:true})}

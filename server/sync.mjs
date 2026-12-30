/* Standalone revision server. Launch only on an authorized host; HTTPS via reverse proxy. */
import http from 'node:http';
import { mkdirSync,readFileSync,writeFileSync,renameSync,existsSync } from 'node:fs';
import { resolve,join } from 'node:path';
import { randomUUID,timingSafeEqual } from 'node:crypto';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url),Core=require('../js/core.js');
const token=process.env.PROJECT_SYNC_TOKEN||'',origin=process.env.PROJECT_SYNC_ORIGIN||'',dir=resolve(process.env.PROJECT_SYNC_DIR||'./project-sync-data'),port=Number(process.env.PROJECT_SYNC_PORT||8787),host=process.env.PROJECT_SYNC_HOST||'127.0.0.1';
if(token.length<32||!origin){console.error('Set PROJECT_SYNC_TOKEN (at least 32 characters) and PROJECT_SYNC_ORIGIN.');process.exit(1)}
mkdirSync(dir,{recursive:true,mode:0o700});
const MAX=40*1024*1024;
function auth(req){const supplied=Buffer.from(req.headers.authorization||''),expected=Buffer.from('Bearer '+token);return supplied.length===expected.length&&timingSafeEqual(supplied,expected)}
function send(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value))}
async function readJson(req){let bytes=0,parts=[];for await(const chunk of req){bytes+=chunk.length;if(bytes>MAX)throw Object.assign(Error('Payload too large'),{status:413});parts.push(chunk)}try{return JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{throw Object.assign(Error('Invalid JSON'),{status:400})}}
function valid(v){return v?.format==='construction-project'&&v.version===1&&typeof v.project?.name==='string'&&Core.validDatabase({list:[v.project]})}
const server=http.createServer(async(req,res)=>{try{
 const o=req.headers.origin;if(o&&o!==origin)return send(res,403,{error:'Origin not allowed'});if(o===origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Methods','GET, PUT, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type')}
 const match=(req.url||'').match(/^\/v1\/projects\/([A-Za-z0-9_-]{1,80})$/);if(!match)return send(res,404,{error:'Not found'});if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
 if(!auth(req))return send(res,401,{error:'Unauthorized'});const path=join(dir,match[1]+'.json');const current=()=>existsSync(path)?JSON.parse(readFileSync(path,'utf8')):null;
 if(req.method==='GET'){const v=current();return v?send(res,200,v):send(res,404,{error:'Not found'})}
 if(req.method!=='PUT')return send(res,405,{error:'Method not allowed'});
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return send(res,415,{error:'JSON required'});
 const body=await readJson(req);if(!Number.isSafeInteger(body.expectedRevision)||body.expectedRevision<0||!valid(body.project))return send(res,400,{error:'Invalid project or revision'});
 // No await between read and atomic rename: simultaneous writers cannot overwrite the same revision.
 const old=current(),rev=old?.revision||0;if(rev!==body.expectedRevision)return send(res,409,{error:'Revision conflict',revision:rev});const next={revision:rev+1,updated:new Date().toISOString(),project:body.project},tmp=path+'.'+randomUUID()+'.tmp';writeFileSync(tmp,JSON.stringify(next),{mode:0o600});renameSync(tmp,path);return send(res,200,{revision:next.revision,updated:next.updated});
 }catch(e){if(!res.headersSent)send(res,e.status||500,{error:e.status?e.message:'Server error'});else res.end()}});
server.requestTimeout=45000;server.headersTimeout=15000;server.listen(port,host,()=>console.log(`Project sync listening on ${host}:${port}`));

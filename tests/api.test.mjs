import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import net from 'node:net';
async function freePort(){const s=net.createServer();s.listen(0,'127.0.0.1');await once(s,'listening');const p=s.address().port;await new Promise(r=>s.close(r));return p}
test('workspace persistence, isolation, versions and stock movements',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'patisserie-test-'));const port=await freePort();
 const child=spawn(process.execPath,['server.mjs'],{cwd:process.cwd(),env:{...process.env,PORT:String(port),DATA_DIR:dir,OPENAI_API_KEY:''},stdio:['ignore','pipe','pipe']});
 try{
  await Promise.race([new Promise((resolve,reject)=>{child.stdout.on('data',b=>{if(String(b).includes('Patisserie Pro AI at'))resolve()});child.on('exit',c=>reject(Error('Server exited '+c)))}),new Promise((_,reject)=>{const t=setTimeout(()=>reject(Error('Startup timeout')),10000);t.unref()})]);
  const base='http://127.0.0.1:'+port+'/api/';
  function client(){let cookie='';return async(path,method='GET',body)=>{const r=await fetch(base+path,{method,headers:{...(cookie?{Cookie:cookie}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return {status:r.status,data:await r.json()}}}
  const a=client(),b=client();const initial=await a('bootstrap');assert.equal(initial.status,200);assert.equal(initial.data.records.recipes.length,23);
  const recipe={name:'Test tart',category:'Tarts',yield:8,portion:'80 g',description:'Test',components:[{name:'Base',ingredients:[{name:'Flour',quantity:100,unit:'g'}],method:'Mix and bake.'}]};
  const created=await a('records/recipes','POST',recipe);assert.equal(created.status,200);const id=created.data.record.id;
  assert.equal((await a('records/recipes/'+id,'PUT',{...recipe,name:'Test tart revised'})).status,200);
  const other=await b('bootstrap');assert.equal(other.data.records.recipes.length,23);assert.equal(other.data.records.recipes.some(r=>r.id===id),false);
  const movement=await a('movement','POST',{stockId:'i1',direction:'Usage',quantity:100,note:'Test'});assert.equal(movement.status,200);
  const after=await a('bootstrap');assert.equal(after.data.records.inventory.find(r=>r.id==='i1').quantity,650);assert.equal(after.data.records.versions.length,1);assert.equal(after.data.records.movements.length,1);
  assert.equal((await a('movement','POST',{stockId:'i1',direction:'Usage',quantity:9999})).status,400);
  assert.equal((await a('auth','POST',{action:'register',email:'chef@example.test',password:'test-password-123'})).status,200);
  const c=client();assert.equal((await c('auth','POST',{action:'login',email:'chef@example.test',password:'test-password-123'})).status,200);
  assert.equal((await c('bootstrap')).data.records.recipes.some(r=>r.id===id),true);
  assert.equal((await a('ai','POST',{mode:'chat',messages:[]})).status,400);
 }finally{child.kill();await once(child,'exit').catch(()=>{});rmSync(dir,{recursive:true,force:true})}
});


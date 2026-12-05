import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import net from 'node:net';
const listener=net.createServer();
await new Promise((resolve,reject)=>listener.listen(0,'127.0.0.1',resolve).on('error',reject));
const port=listener.address().port;
await new Promise(resolve=>listener.close(resolve));
const child=spawn(process.execPath,['--import','tsx','server.ts'],{env:{...process.env,PORT:String(port),NODE_ENV:'production',OLLAMA_MODEL:'unavailable-test-model'},stdio:'inherit'});
const base='http://127.0.0.1:'+port;
let ready=false;
try {
  for(let i=0;i<40;i++){
    try {const r=await fetch(base); if(r.ok){assert.match(await r.text(),/<html/i);ready=true;break;}}catch{}
    if(child.exitCode!==null) break;
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  assert.ok(ready,'Local server did not return HTML');
  const checks = [["/api/orders", 200], ["/api/inventory", 200], ["/api/analytics", 200]];
  for (const [path,status,payload] of checks) {
    const res=await fetch(base+path,payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:undefined);
    assert.equal(res.status,status,path);
    await res.json();
    console.log('PASS',path,status);
  }
  const cad = await fetch(base+'/api/generate-cad-script',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({dimensions:{length:20,width:30,height:10,boreDiameter:5},features:'centered bore'})});
  assert.equal(cad.status,200);
  const exported=await cad.json(); assert.match(exported.code,/difference\(\)/); assert.match(exported.code,/cylinder\(h=height\+0.2,d=bore\)/);
  const bad=await fetch(base+'/api/generate-cad-script',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({dimensions:{length:-1,width:20,height:10}})});
  assert.equal(bad.status,400);
  console.log('PASS CAD template and invalid dimension checks');
  console.log('PASS production HTTP smoke test');
} finally {child.kill('SIGTERM');}

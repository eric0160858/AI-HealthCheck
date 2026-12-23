// Isolated test instance. Never load developer credentials or call Gemini.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';

test('local UI serves the homepage, blocks cross-origin requests and fails closed without keys', {timeout:30000}, async t => {
  const port = 41000 + Math.floor(Math.random()*10000);
  const base = 'http://127.0.0.1:' + port;
  const child = spawn(process.execPath, ['--import','tsx','server.ts'], {
    env: {...process.env, NODE_ENV:'development', PORT:String(port), GEMINI_API_KEY:'', DOTENV_CONFIG_PATH:'/dev/null'},
    stdio:['ignore','pipe','inherit']
  });
  t.after(async () => {
    if (child.exitCode === null && !child.signalCode) {
      const done = once(child,'exit');
      child.kill();
      await done;
    }
  });
  let output = '';
  child.stdout.on('data', chunk => {output += chunk});
  for(let i=0;i<150 && !output.includes('Server listening on '+base);i++){
    assert.equal(child.exitCode,null,'local server exited unexpectedly');
    await delay(100);
  }
  assert.ok(output.includes('Server listening on '+base));
  const page = await fetch(base);
  assert.equal(page.status,200);
  assert.match(await page.text(),/id="root"/);
  assert.equal(page.headers.get('x-frame-options'),'DENY');
  for(const route of ['/api/fact-check','/api/med-check']){
    for(const [origin,status] of [['https://example.invalid',403],[base,503]]){
      const res=await fetch(base+route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'});
      assert.equal(res.status,status);
      assert.equal(res.headers.get('cache-control'),'no-store');
      assert.equal(res.headers.get('access-control-allow-origin'),null);
    }
  }
});

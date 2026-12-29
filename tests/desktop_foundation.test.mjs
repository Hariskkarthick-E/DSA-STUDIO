import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
const text=async file=>readFile(new URL(file,root),'utf8');
test('Run toolbar belongs inside the typing panel before the editor',async()=>{
 const app=await text('reference/app.js');
 const typing=app.slice(app.indexOf('<h2>Your code</h2>'),app.indexOf('<div id="res"'));
 assert.match(typing,/<h2>Your code<\/h2><div class="run-toolbar"/);
 for (const item of ['id="run"','id="stop"','id="std"','C++17','C++20','C++23','Ctrl + Enter runs']) {
  assert.ok(typing.indexOf(item)>=0 && typing.indexOf(item)<typing.indexOf('id="ta"'),item);
 }
 assert.equal((app.match(/id="run"/g)||[]).length,1);
});
test('desktop config registers the execution bridge with explicit engine readiness',async()=>{
 const config=JSON.parse(await text('src-tauri/tauri.conf.json'));
 const app=await text('reference/app.js'), rust=await text('src-tauri/src/lib.rs');
 assert.equal(config.app.withGlobalTauri,true);
 assert.equal(config.app.windows[0].url,'reference/index.html');
 assert.equal(config.build.frontendDist,'../dist');
 assert.equal(config.app.security.capabilities[0],'main');
 assert.match(rust,/engine_ready: true/);
 assert.match(rust,/generate_handler!\[desktop_status, run_code, stop_run, check_syntax, editor_assist\]/);
 assert.match(app,/invoke\('desktop_status'\)/);
 assert.match(app,/if\(!nativeApi\|\|!nativeStatus\?\.engineReady\)/);
});
test('desktop build stages only expected assets and all exact reference sources',async()=>{
 execFileSync(process.execPath,[fileURLToPath(new URL('scripts/build-desktop.mjs',root))],{cwd:fileURLToPath(root)});
 assert.deepEqual((await readdir(new URL('dist/',root))).sort(),['build-info.json','content','index.html','reference']);
 const manifest=JSON.parse(await text('dist/content/reference/catalogue.json'));
 assert.equal(manifest.entries.length,88);
 const blocks=manifest.entries.flatMap(e=>e.blocks);assert.equal(blocks.length,91);
 for(const block of blocks){
  const raw=await readFile(new URL('dist/content/reference/'+block.path,root));
  assert.equal(createHash('sha256').update(raw).digest('hex'),block.sha256);
 }
 assert.ok((await text('dist/reference/app.js')).includes('run-toolbar'));
 assert.ok((await text('dist/reference/runner-ui.js')).includes('formatRunResult'));
});

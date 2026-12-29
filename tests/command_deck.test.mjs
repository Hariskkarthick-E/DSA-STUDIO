import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {loadCatalogue} from '../reference/catalogue.js';

const base=new URL('../content/reference/',import.meta.url);
const readLocal=async url=>{
  try{
    const bytes=await readFile(url);
    return {ok:true,json:async()=>JSON.parse(bytes.toString('utf8')),text:async()=>bytes.toString('utf8')};
  }catch{return {ok:false};}
};
test('all reference code is loaded byte-for-byte from repository files',async()=>{
  const entries=await loadCatalogue(base,readLocal);
  assert.equal(entries.length,88);
  assert.equal(new Set(entries.map(e=>e.topic)).size,14);
  const blocks=entries.flatMap(e=>e.blocks);
  assert.equal(blocks.length,91);
  for(const b of blocks)assert.equal(createHash('sha256').update(b.code,'utf8').digest('hex'),b.sha256,b.path);
  assert.ok(entries.some(e=>e.blocks.length>1));
});
test('invalid traversal path fails before a source fetch',async()=>{
  let calls=0;
  await assert.rejects(loadCatalogue(base,async()=>{
    calls++;
    return {ok:true,json:async()=>({entries:[{id:'bad',title:'Bad',topic:'Bad',kind:'problem',blocks:[{path:'../secret.cpp'}]}]})};
  }),/Invalid reference source file/);
  assert.equal(calls,1);
});
test('missing source is surfaced as an error rather than empty reference',async()=>{
  const fetchMock=async url=>url.pathname.endsWith('catalogue.json')
    ? {ok:true,json:async()=>({entries:[{id:'bad',title:'Bad',topic:'Bad',kind:'problem',blocks:[{path:'bad/01.cpp'}]}]})}
    : {ok:false};
  await assert.rejects(loadCatalogue(base,fetchMock),/Could not load bad\/01.cpp/);
});

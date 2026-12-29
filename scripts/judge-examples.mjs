// Regenerate the examples from the same reference and case data as the editor.
import {readFileSync,writeFileSync} from 'node:fs';
import {structures,testDraft} from '../reference/judge.js';
const root=new URL('../content/reference/',import.meta.url);
const {entries}=JSON.parse(readFileSync(new URL('catalogue.json',root)));
const lines=['# Phase 3C practice tests','',
 'Open **All problems → Judge ready**, choose the entry and click **Practise typing**. Paste its C++ block into an empty draft. Expand the cases above the editor to run one example, or use the toolbar judge button to run them all. The app supplies the method wrapper automatically.','',
 'Input and output below use JSON quotes to show spaces and line breaks. The in-app copy buttons give you raw text. For graph methods the judge supplies Graph with an integer v and a list<int>* l adjacency list.',''];
for(const [id,p] of Object.entries(structures)){
 const e=entries.find(e=>e.id===id);
 const source=readFileSync(new URL(e.blocks[0].path,root),'utf8');
 lines.push('## '+e.title+' ('+id+')','',p.program?'**Judge program**':'**Judge method** · `'+p.call+'`','',p.format,'',
  '| Input | Expected output |','| --- | --- |',
  ...p.cases.map(c=>'| `'+JSON.stringify(c.input)+'` | `'+JSON.stringify(c.expected)+'` |'),'',
  '```cpp',testDraft(p,source).trimEnd(),'```','');
}
writeFileSync(new URL('../JUDGE_EXAMPLES.md',import.meta.url),lines.join('\n'));

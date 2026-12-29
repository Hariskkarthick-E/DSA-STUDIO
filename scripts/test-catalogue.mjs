import {readFileSync,writeFileSync} from 'node:fs';
import {profiles} from '../reference/judge.js';
const {entries}=JSON.parse(readFileSync(new URL('../content/reference/catalogue.json',import.meta.url)));
const lines=['# DSA Studio test cases','',
 'Open **All problems → Judge ready → Practise typing**. Choose **Test cases** above the editor to copy raw input or expected output, run one case, or edit a personal copy.',
 '',
 'The quotes below show the boundaries of each string. Spaces matter, and `\\n` represents a line break. Leave out the quotes when entering data. The judge ignores one final newline. Each method includes a temporary wrapper, while programs require main().',''];
for(const entry of entries){
 const p=profiles.get(entry.id);
 if(!p)continue;
 lines.push('## '+entry.title+' · '+entry.id,'',p.program?'**Full program**':'**Method** · `'+p.call+'`','',p.format,'');
 if(p.hint)lines.push(p.hint,'');
 lines.push('| Input | Expected output |','| --- | --- |',...p.cases.map(c=>'| `'+JSON.stringify(c.input)+'` | `'+JSON.stringify(c.expected)+'` |'),'');
}
writeFileSync(new URL('../TEST_CASES.md',import.meta.url),lines.join('\n'));

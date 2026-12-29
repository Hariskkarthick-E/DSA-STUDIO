import {createAssistance} from './assistance.js';
import {basicSetup} from 'codemirror';
import {cpp} from '@codemirror/lang-cpp';
import {EditorView, keymap} from '@codemirror/view';
import {indentWithTab} from '@codemirror/commands';
import {syntaxHighlighting,HighlightStyle,indentUnit} from '@codemirror/language';
import {tags} from '@lezer/highlight';
import {setDiagnostics, lintGutter} from '@codemirror/lint';
import {completeFromList} from '@codemirror/autocomplete';

const words = 'int auto double long void bool const std vector string queue stack deque map set unordered_map unordered_set priority_queue cout cin sort reverse swap push_back return while for if else break continue struct class nullptr'.split(' ');
const language = cpp();
const colors = HighlightStyle.define([
  {tag:tags.keyword,class:'kw'}, {tag:tags.typeName,class:'ty'},
  {tag:tags.comment,class:'cm'}, {tag:tags.string,class:'st'},
  {tag:tags.number,class:'nu'}, {tag:tags.processingInstruction,class:'pp'},
  {tag:tags.function(tags.variableName),class:'fn'}
]);
export function enhance(field,run,api){
  const parent=field.parentElement;
  const assist=createAssistance(field,api,completeFromList(words));
  const view=new EditorView({
    parent,doc:field.value,
    extensions:[
      keymap.of([...assist.keys,{key:'Mod-Enter',run:()=>{run();return true}},indentWithTab]),
      basicSetup,lintGutter(),language,syntaxHighlighting(colors),indentUnit.of('    '),
      language.language.data.of({autocomplete:assist.complete}),
      EditorView.contentAttributes.of({'aria-label':'Your C++ code',spellcheck:'false'}),
      EditorView.updateListener.of(update=>{
        assist.update(update);
        if(update.docChanged){
          field.value=update.state.doc.toString();
          field.dispatchEvent(new Event('input'));
        }
      })
    ]
  });
  assist.attach(view);
  field.hidden=true;
  parent.querySelector('#mir').hidden=true;
  return view;
}

export function markDiagnostics(view,rows){
 if(!view)return;
 const doc=view.state.doc;
 view.dispatch(setDiagnostics(view.state,rows.filter(row=>row.line>=1&&row.line<=doc.lines).map(row=>{
  const line=doc.line(row.line);
  return {from:line.from,to:line.to,severity:row.severity,message:'Column '+row.column+': '+row.message};
 })));
}

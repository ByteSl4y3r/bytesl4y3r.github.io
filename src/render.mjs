import {tableBoundaries} from './table-boundaries.mjs';
import {Marked} from 'marked';
import sanitize from 'sanitize-html';
import {codeRenderer} from './highlight.mjs';

const renderer=new Marked({gfm:true,renderer:{
 ...codeRenderer,
 blockquote({text}){
  const callout=text.match(/^\[!(hint|spoiler|answer)\][-+]?\s*([^\n]*)\n([\s\S]*)/i);
  if(!callout)return false;
  const title=callout[2]||callout[1];
  return '<details><summary>'+renderer.parseInline(title)+'</summary>'+renderer.parse(callout[3])+'</details>\n';
 }
}});

// Raw evidence, code and Markdown from a local vault must never execute in the editor or on Pages.
export function render(text){
 return sanitize(renderer.parse(tableBoundaries(text)),{
  allowedTags:[...sanitize.defaults.allowedTags,'img','details','summary','input','del'],
  allowedAttributes:{a:['href','target','rel','title'],img:['src','alt','title'],pre:['data-language'],code:['class'],span:['class'],th:['align'],td:['align'],ol:['start'],input:['type','checked','disabled']},
  allowedSchemes:['http','https','mailto'],allowProtocolRelative:false,
  transformTags:{
   a:sanitize.simpleTransform('a',{target:'_blank',rel:'noreferrer'}),
   input:sanitize.simpleTransform('input',{type:'checkbox',disabled:'disabled'})
  },
  exclusiveFilter:frame=>frame.tag==='img'&&!/^(?:images\/|\/media\/)/.test(frame.attribs.src||'')
 });
}

import Prism from 'prismjs';
import components from 'prismjs/components.js';
import loadLanguages from 'prismjs/components/index.js';

// Use Prism at build time only. Resolve aliases such as py, js and sh here too.
const formats=new Map();
for(const [id,{title,alias=[],aliasTitles={}}] of Object.entries(components.languages)){
 if(!title)continue;
 for(const name of [id,...[alias].flat()]){
  formats.set(name,{id,title:aliasTitles[name]||title});
 }
}
formats.set('ps1',formats.get('powershell'));
formats.set('regex',{id:'regex',title:'Regular expression'});

// The writeups also include data formats that aren't programming languages.
const path={
 variable:/<[^<>\n]+>/,
 keyword:/\b[A-Za-z]:|^HK[A-Z]+/m,
 property:/[^\\/\n,]+(?=[\\/])/,
 punctuation:/[\\/,]/,
 string:/\S[^\n]*/
};
const records={
 datetime:/\b(?:\d{4}\/\d\d\/\d\d )?(?:\d\d:)?\d\d:\d\d\.\d+\b/,
 string:/"[^"\n]*"|[A-Z]:\\[^\n]+/,
 keyword:/\b(?:Write file|Send file|Download from|FileCreate|DataExtend|Close)\b/,
 function:/\w+(?=\(\))/,
 property:/^.+?(?= \.\w+ )/m,
 number:/\b\d+(?:\.\d+)?\b/,
 punctuation:/[|()]/
};
const extra={
 wireshark:['Wireshark filter',{
  string:/"[^"\n]*"/,property:/\b[a-z_]\w*(?:\.\w+)+/i,
  operator:/[=!<>]=?|&&|\|\||\b(?:eq|ne|gt|lt|and|or|contains|matches)\b/,
  number:/\b\d+(?:\.\d+)*\b/
 }],
 questions:['Questions',{number:/^\d+-/m}],
 message:['Chat message',{string:/"[^"\n]*"/,property:/^\w+(?=:)/m,number:/\b[\da-f]{32}\b/}],
 teamviewer:['TeamViewer log',records],
 usn:['USN journal',records],
 path:['File path',path],
 registry:['Registry key',path],
 files:['File names',{string:/[\w.-]+/,punctuation:/,/}],
 extension:['File extension',{punctuation:/\./,string:/\w+/}],
 flag:['CTF flag',{keyword:/^\w+(?=\{)/,punctuation:/[{},]/,string:/[\w.]+/}],
 hash:['Digest',{property:/^\w+(?=:)/,number:/[\da-f]+/i}],
 expression:['Expression',{function:/\w+(?=\()/,string:/"[^"\n]*"/,punctuation:/[()]/}]
};
for(const [id,[title,grammar]] of Object.entries(extra)){
 formats.set(id,{id,title,grammar});
}

function formatFor(text,lang='',inline=false){
 let name=(lang||'').trim().split(/\s+/)[0].toLowerCase();
 const value=text.trim();
 if(!name||name==='import'){
  if(/^(?:tcp|http)\.\w+/.test(value))name='wireshark';
  else if(/^(?:HK[A-Z]+\\)/i.test(value))name='registry';
  else if(!inline&&/^(?:#!.*\bpython|(?:from\s+\S+\s+)?import\s+[\w.]+|def\s+\w+\()/.test(value))name='python';
  else if(!inline&&/^(?:#!.*\b(?:ba)?sh|(?:ls|cd|cat|echo|grep|find|pwd|head|tail|python3?)\b|\/\S+\s+[-\w])/.test(value))name='bash';
  else if(/^(?:[a-z]:[\\/]|\\\\|\/|(?:~|\.{1,2}|[\w.-]+)[\\/])/i.test(value))name='path';
  else if(/^(?:\$\w+|\[[\w.]+\]::)/.test(value))name='powershell';
 }
 return formats.get(name)||{id:'plain',title:'Plain text'};
}
for(const alias of ['filepath','file-path','paths'])formats.set(alias,formats.get('path'));

function language({id,grammar}){
 if(!grammar&&!Prism.languages[id])loadLanguages(id);
 return grammar||Prism.languages[id];
}

// Offsets are UTF-16 positions shared by Prism and ProseMirror. Decoration
// spans never enter the saved Markdown or interfere with the caret.
export function syntaxRanges({text,lang,inline}){
 const format=formatFor(text,lang,inline);
 const ranges=[];
 let pos=0;
 function visit(token,classes=[]){
  if(typeof token==='string'){
   if(classes.length&&token.length)ranges.push([pos,pos+token.length,classes.join(' ')]);
   pos+=token.length;
  }else if(Array.isArray(token))token.forEach(part=>visit(part,classes));
  else visit(token.content,[...classes,token.type,...[token.alias||[]].flat()]);
 }
 visit(Prism.tokenize(text,language(format)));
 return {title:format.title,id:format.id,ranges};
}

export const codeRenderer={
 code({text,lang}){
  const format=formatFor(text,lang);
  return '<pre data-language="'+format.title+'"><code class="language-'+format.id+'">'+
   Prism.highlight(text,language(format),format.id)+'</code></pre>\n';
 },
 codespan({text}){
  const format=formatFor(text,'',true);
  if(format.id==='plain')return false;
  return '<code>'+Prism.highlight(text,language(format),format.id)+'</code>';
 }
};

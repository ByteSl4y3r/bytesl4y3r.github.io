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

function highlight(text,{id,grammar}){
 if(!grammar&&!Prism.languages[id])loadLanguages(id);
 return Prism.highlight(text,grammar||Prism.languages[id],id);
}

export const codeRenderer={
 code({text,lang=''}){
  const name=lang.split(/\s+/)[0].toLowerCase();
  const format=formats.get(name)||{id:'plain',title:'Plain text'};
  return '<pre data-language="'+format.title+'"><code class="language-'+format.id+'">'+
   highlight(text,format)+'</code></pre>\n';
 },
 codespan({text}){
  // Only classify recognizable inline syntax. Ordinary names stay literal.
  let type;
  if(/^(?:tcp|http)\.\w+/.test(text))type='wireshark';
  else if(/^(?:[A-Z]:\\|HK[A-Z]+\\|\/)/.test(text))type='path';
  else if(/^(?:\$\w+|\[[\w.]+\]::)/.test(text))type='powershell';
  if(!type)return false;
  return '<code>'+highlight(text,formats.get(type))+'</code>';
 }
};

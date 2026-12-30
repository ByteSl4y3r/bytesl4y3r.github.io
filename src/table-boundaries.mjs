// Obsidian allows prose immediately after a pipe-delimited table.
// GFM otherwise absorbs it into the first column of another row.
export function tableBoundaries(text){
 const lines=text.split('\n');
 let fence='',inTable=false;
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  if(fence){
   if(line.trim().startsWith(fence)&&!line.trim().split('').some(c=>c!==fence[0]))fence='';
   continue;
  }
  if(inTable&&!/^ {0,3}\|/.test(line)){
   if(line.trim())lines[i]='\n'+line;
   inTable=false;
  }
  const start=line.match(/^ {0,3}(`{3,}|~{3,})/);
  if(start){fence=start[1];continue}
  if(/^ {0,3}\|.*\|\s*$/.test(line)&&/^ {0,3}\|(?:[ \t]*:?-+:?[ \t]*\|)+\s*$/.test(lines[i+1]||''))inTable=true;
 }
 return lines.join('\n');
}

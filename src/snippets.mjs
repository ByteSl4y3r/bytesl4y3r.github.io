export function snippetControls(document,icons){
const copyStatus=document.querySelector('#copy-status');
let statusTimer;
async function writeClipboard(text){
 try{
  await navigator.clipboard.writeText(text);
  return true;
 }catch{
  // Older browsers and local HTTP previews may lack the Clipboard API.
  const field=document.createElement('textarea'),focus=document.activeElement;
  field.readOnly=true;
  field.style.cssText='position:fixed;top:0;left:-9999px;opacity:0';
  field.value=text;
  document.body.append(field);
  field.select();
  try{return document.execCommand('copy')}catch{return false}
  finally{field.remove();focus?.focus({preventScroll:true})}
 }
}
function bindCopy(button,code){
 let timer;
 button.addEventListener('click',async event=>{
  const selection=document.getSelection();
  if(!code.closest('pre')&&event.detail&&!selection.isCollapsed&&selection.containsNode(code,true))return;
  const copied=await writeClipboard(code.textContent);
  if(!button.isConnected)return;
  clearTimeout(timer);
  clearTimeout(statusTimer);
  button.classList.toggle('copied',copied);
  if(!copied){
   selection.selectAllChildren(code);
   copyStatus.textContent='Copy unavailable. Copy the selected text manually.';
  }else{
   copyStatus.textContent='Copied to clipboard';
  }
  copyStatus.classList.toggle('quiet',copied&&button.classList.contains('copy-block'));
  timer=setTimeout(()=>button.classList.remove('copied'),1800);
  statusTimer=setTimeout(()=>copyStatus.textContent='',copied?1800:5000);
 });
}
// Keep columns aligned by default. Offer wrapping only for long lines.
const codeSize=new ResizeObserver(entries=>{
 for(const {target:pre} of entries){
  const wide=pre.scrollWidth>pre.clientWidth;
  const wrap=pre.previousElementSibling.querySelector('.wrap-code');
  wrap.hidden=!wide&&!pre.classList.contains('wrapped');
  pre.tabIndex=wide||pre.scrollHeight>pre.clientHeight?0:-1;
 }
});
function setupCode(article){
 for(const code of article.querySelectorAll('code')){
  if(code.closest('a,button'))continue;
  const pre=code.closest('pre');
  if(pre){
   const frame=document.createElement('div');
   frame.className='snippet';
   frame.innerHTML='<div class="snippet-bar">'+icons.CodeXml+'<span></span>'+
    '<button type="button" class="wrap-code" title="Wrap lines" aria-label="Wrap lines" aria-pressed="false" hidden>'+icons.WrapText+'</button>'+
    '<button type="button" class="copy-block"><span>'+icons.Copy+' Copy</span><span>'+icons.Check+' Copied</span></button></div>';
   const label=pre.dataset.language||'Plain text';
   frame.querySelector('span').textContent=label;
   pre.replaceWith(frame);
   frame.append(pre);
   const wrap=frame.querySelector('.wrap-code');
   wrap.onclick=()=>wrap.setAttribute('aria-pressed',pre.classList.toggle('wrapped'));
   codeSize.observe(pre);
   const button=frame.querySelector('.copy-block');
   button.setAttribute('aria-label','Copy '+label);
   bindCopy(button,code);
  }else{
   const button=document.createElement('button');
   button.type='button';
   button.className='copy-inline';
   button.title='Click to copy';
   button.setAttribute('aria-label','Copy '+code.textContent);
   code.replaceWith(button);
   button.append(code);
   bindCopy(button,code);
  }
 }
}
return {setupCode,codeSize,copyStatus};
}

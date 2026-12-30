import {Extension} from '@tiptap/core';
import {Plugin,PluginKey} from '@tiptap/pm/state';
import {Decoration,DecorationSet} from '@tiptap/pm/view';

const key=new PluginKey('writeupSyntax');
export function syntaxExtension(api){
 return Extension.create({
  name:'writeupSyntax',
  addProseMirrorPlugins(){
   return [new Plugin({
    key,
    state:{
     init:()=>DecorationSet.empty,
     apply(tr,previous){
      return tr.getMeta(key)??(tr.docChanged?previous.map(tr.mapping,tr.doc):previous);
     }
    },
    props:{decorations:state=>key.getState(state)},
    view(view){
     let timer;
     async function color(){
      const doc=view.state.doc,parts=[];
      doc.descendants((node,pos)=>{
       const inline=node.isText&&node.marks.some(mark=>mark.type.name==='code');
       if(node.type.name!=='codeBlock'&&!inline)return;
       parts.push({pos,size:node.nodeSize,text:node.textContent,lang:node.attrs.language,inline});
       return false;
      });
      if(!parts.length)return;
      const results=await api('syntax',parts);
      if(view.isDestroyed||doc!==view.state.doc)return;
      const marks=[];
      results.forEach(({title,id,ranges},index)=>{
       const {pos,size,inline}=parts[index],base=pos+(inline?0:1);
       if(!inline)marks.push(Decoration.node(pos,pos+size,{'data-language':title,'data-format':id}));
       for(const [start,end,classes] of ranges){
        marks.push(Decoration.inline(base+start,base+end,{class:'token '+classes}));
       }
      });
      view.dispatch(view.state.tr.setMeta(key,DecorationSet.create(doc,marks)).setMeta('addToHistory',false));
     }
     function schedule(){clearTimeout(timer);timer=setTimeout(color,150)}
     schedule();
     return {
      update(view,old){if(old.doc!==view.state.doc)schedule()},
      destroy(){clearTimeout(timer)}
     };
    }
   })];
  }
 });
}

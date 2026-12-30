import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

test('Obsidian and Studio use one private note, with isolated Pages releases',async t=>{
 const original=process.cwd();
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'studio-test-'));
 t.after(()=>{process.chdir(original);fs.rmSync(tmp,{recursive:true,force:true})});
 const work=path.join(tmp,'site'),target=path.join(tmp,'remote.git');
 process.env.BYTESLAYER_VAULT=path.join(tmp,'private');
 fs.mkdirSync(work);
 for(const name of ['src','docs','posts','posts.json','build.mjs','.gitignore']){
  fs.cpSync(path.join(original,name),path.join(work,name),{recursive:true});
 }
 fs.symlinkSync(path.join(original,'node_modules'),path.join(work,'node_modules'));
 fs.appendFileSync(path.join(work,'.gitignore'),'\n/node_modules\n');
 process.chdir(work);
 const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
 git('init','-q','-b','main');git('add','.');
 git('-c','user.name=Test','-c','user.email=test@example.org','commit','-qm','fixture');
 git('clone','--bare','-q',work,target);git('remote','add','origin',target);
 git('fetch','-q','origin');
 git('-c','user.name=Test','-c','user.email=test@example.org','commit','--allow-empty','-qm','setup');
 git('config','--local','byteslayer.studioSetup',git('rev-parse','HEAD'));
 const v=await import('./vault.mjs'),r=await import('./release.mjs');
 v.init();
 const originalNotes=v.list();
 assert.equal(originalNotes.length,v.published().length);
 for(const n of originalNotes){
  assert.equal(n.status,'Published');
  const plan=await r.prepare(n.id);
  assert.equal(plan.text.split('\n').slice(4).join('\n'),v.load(n.id).body);
  assert(!r.preview(v.load(n.id)).includes('<script>'));
 }
 const id='blogs/test-blog',draft=v.create({id,title:'An example',template:'Technical blog'});
 assert.throws(()=>v.create({id,title:'Duplicate',template:'Blank'}));
 assert.throws(()=>v.load('blogs/../outside'));
 assert.throws(()=>v.imagePath(id,'../../another.png'));
 const dir=v.safe(id);
 const image=fs.readdirSync('docs/images').find(name=>name.endsWith('.png'));
 fs.copyFileSync('docs/images/'+image,dir+'/images/Pasted image.png');
 fs.copyFileSync('docs/images/'+image,dir+'/images/secret.png');
 fs.copyFileSync('docs/images/'+image,dir+'/cover.png');
 draft.meta.cover='cover.png';
 draft.meta.category='Studio checks';
 let edited=v.save({...draft,body:'## Test\n\n![[Pasted image.png|400]]\n\n> [!hint]- Hint\n> Hello\n\n```python\nprint("test")\n```\n'});
 assert.throws(()=>v.save({...draft,body:'oops'}),/Conflict/);
 assert(v.history(id).length);
 const html=r.preview(edited);
 assert.match(html,/<details>/);assert.match(html,/token keyword/);
 assert.match(html,/images\/Pasted%20image\.png/);
 assert.throws(()=>r.preview({id,body:'![](missing.png)'}),/Missing/);
 assert(!r.preview({id,body:'<script>alert(1)<\/script>'}).includes('<script>'));
 const other=v.create({id:'writeups/stay-private',title:'Keep private',template:'Blank'});
 v.save({...other,body:'private text'});
 const review=(await r.prepare(id)).review;
 assert.equal(review.firstRelease,true);
 assert.equal(review.images,1);
 const release={id,token:review.token,confirmed:true};
 await assert.rejects(r.publish({...release,confirmed:false},target),/Review/);
 fs.appendFileSync(dir+'/test-blog.md','\n\nChanged externally');
 await assert.rejects(r.publish(release,target),/changed/);
 release.token=(await r.prepare(id)).review.token;
 const result=await r.publish(release,target);
 assert.equal(git('rev-parse','HEAD'),result.commit);
 assert.equal(git('--git-dir='+target,'rev-parse','main'),result.commit);
 assert.equal(v.list().find(n=>n.id===id).status,'Published');
 assert.equal((await r.prepare(id)).review.firstRelease,false);
 assert(!v.read('docs/index.html').includes('private text'));
 assert(!git('ls-files').match(/stay-private|secret\.png|\.obsidian|\.byteslayer/));
 assert(v.read('docs/index.html').includes('post-test-blog'));
 assert.equal(r.preview(v.load(id)).split('<img').length,2);
 const update=v.load(id);
 v.save({...update,body:'## Updated\n\nPublic update'});
 await r.publish({...release,token:(await r.prepare(id)).review.token},target);
 assert(v.read('docs/index.html').includes('Public update'));
 await r.publish({id,remove:true,confirmed:true,token:(await r.prepare(id,true)).review.token},target);
 assert(!v.read('docs/index.html').includes('post-test-blog'));
 assert.equal(v.load(id).body,'## Updated\n\nPublic update');
 assert.equal(git('status','--porcelain'),'');
 git('-c','user.name=Test','-c','user.email=test@example.org','commit','--allow-empty','-qm','unrelated change');
 await assert.rejects(r.publish({...release,token:(await r.prepare(id)).review.token},target),/Synchronize/);
});

test('Obsidian tables preserve code, alignment and following paragraphs',async()=>{
 const {render}=await import('../src/render.mjs');
 const {tableBoundaries}=await import('../src/table-boundaries.mjs');
 const table='| Flag | Meaning |\n| --- | :---: |\n| `-t` | TCP |\nAfter the table.';
 const html=render(table);
 assert.match(html,/<table>/);
 assert.match(html,/<code>-t<\/code>/);
 assert.match(html,/<td align="center">TCP<\/td>/);
 assert.match(html,/<\/table>\s*<p>After the table\.<\/p>/);
 const fenced='~~~text\n'+table+'\n~~~';
 assert.equal(tableBoundaries(fenced),fenced);
});

test('Visual editor and published Markdown agree on paths and syntax',async()=>{
 const {syntaxRanges,codeRenderer}=await import('../src/highlight.mjs');
 for(const text of ['C:\\Program Files\\Example\\note.md','/var/log/messages','./notes/example.md','folder/file.md','\\\\server\\share\\name.txt']){
  const inline=syntaxRanges({text,inline:true});
  assert.equal(inline.id,'path');
  assert(inline.ranges.some(([, ,cls])=>cls==='punctuation'));
  assert.match(codeRenderer.codespan({text}),/class="token punctuation"/);
 }
 for(const [text,lang,id] of [['/tmp/example','','path'],['print("Hello")','python','python'],['ls -la','','bash'],['/tmp/example','text','plain']]){
  assert.equal(syntaxRanges({text,lang}).id,id);
  assert(codeRenderer.code({text,lang}).includes('language-'+id+'"'));
 }
});

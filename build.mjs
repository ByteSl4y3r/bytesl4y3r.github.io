import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {marked} from 'marked';
import {codeRenderer} from './src/highlight.mjs';
import * as icons from 'lucide';
marked.use({renderer:codeRenderer});
const read=f=>fs.readFileSync(f,'utf8');
const write=(f,body)=>fs.writeFileSync('docs/'+f,body);
const meta=JSON.parse(read('posts.json'));
const templates=[];
const posts=meta.map(({slug,cover,...props})=>{
 const raw=read('posts/'+slug+'.md');
 const url=raw.match(/https:\/\/medium.com\/[^)]+/)?.[0]||'';
 const text=raw.split('\n').slice(4).join('\n');
 const body=marked.parse(text,{gfm:true})
  .replace(/<img src="(images\/[-.\w]+)"/g,(_,file)=>{
    const bytes=fs.readFileSync('docs/'+file);
    const dims=bytes.readUInt32BE(0)===0x89504e47
     ? 'width="'+bytes.readUInt32BE(16)+'" height="'+bytes.readUInt32BE(20)+'" ' : '';
    return '<img loading="lazy" '+dims+'src="'+file+'"';
  }).replaceAll('<a href=', '<a target="_blank" rel="noreferrer" href=');
 const asset='assets/'+(cover||slug)+'.webp';
 fs.accessSync('docs/'+asset);
 templates.push('<template id="post-'+slug+'">'+body+'</template><template id="img-'+slug+'"><img alt="" src="'+asset+'"></template>');
 const minutes=Math.max(1,Math.ceil(text.replace(/`{3}[\s\S]*?`{3}/g,'').split(/\s+/).length/205));
 return {slug,...props,url,minutes};
});
const svg=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name].map(([n,attrs])=>'<'+n+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>';
const fonts={
 BODY:['@fontsource-variable/manrope','manrope-latin-wght-normal'],
 MONO:['@fontsource/ibm-plex-mono','ibm-plex-mono-latin-500-normal'],
 SPACE:['@fontsource-variable/space-grotesk','space-grotesk-latin-wght-normal'],
 FIG:['@fontsource-variable/figtree','figtree-latin-wght-normal']
};
let css=read('src/design.css');
for(const [id,[pkg,file]] of Object.entries(fonts)){
 const path='assets/'+file+'.woff2';
 fs.copyFileSync('node_modules/'+pkg+'/files/'+file+'.woff2','docs/'+path);
 css=css.replace('FONT_'+id,path);
}
write('credits.txt',['lucide',...Object.values(fonts).map(([pkg])=>pkg)].map(p=>p+'\n'+read('node_modules/'+p+'/LICENSE')).join('\n'));
const script=['site','portrait','dragon','rooftop','ronin','ember','maples'].map(n=>read('src/'+n+'.js')).join('\n');
const js='const posts='+JSON.stringify(posts)+';\n'+script.replace(/ICON_([a-zA-Z]+)/g,(_,name)=>svg(name));
const version=content=>createHash('sha256').update(content).digest('hex').slice(0,12);
const social=read('src/social.html').trim();
const portrait='<img src="LOGO_IMG" alt=""><canvas width="350" height="350" aria-hidden="true"></canvas>';
const html=read('src/layout.html')
 .replace('ABOUT_HERE',read('src/about.html'))
 .replace('PORTRAIT_HERE','<span class="portrait">'+portrait+'</span>')
 .replace('PORTRAIT_HERE','<button type="button" class="portrait" aria-label="Hold to ignite the leaves">'+portrait+'</button>')
 .replace('SOCIAL_HOME',social)
 .replace('SOCIAL_ABOUT',social.replaceAll('</a>','ICON_ArrowUpRight</a>'))
 .replace('<title>','<meta name="description" content="Digital forensics, blue team investigations and CTF writeups by Amr Khaled, also known as ByteSlayer."><title>')
 .replace('<style>STYLE_HERE</style>',`<link rel="stylesheet" href="design.css?v=${version(css)}">`)
 .replace(/<script>const posts=[\s\S]*?<\/script>/,`<script src="site.js?v=${version(js)}"></script>`)
 .replaceAll('LOGO_IMG','assets/luffy.jpg').replace('ART_IMG','assets/ronin.webp')
 .replace(/ICON_([a-zA-Z]+)/g,(_,name)=>svg(name)).replace('TEMPLATES_HERE',()=>templates.join('\n'));
write('about.html',html
 .replace('<title>ByteSlayer · Amr Khaled</title>','<title>About · ByteSlayer</title>')
 .replace('<div id="landing">','<div id="landing" hidden>')
 .replace('<div id="profile" class="bio" hidden>','<div id="profile" class="bio">'));
write('site.js',js);
write('index.html',html);write('design.css',css);write('.nojekyll','');

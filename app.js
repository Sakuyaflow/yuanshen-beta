'use strict'
const $=s=>document.querySelector(s), view=$('#view')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='ys-pages:'+location.pathname.replace(/index\.html$/,'')
const bank=new Map()
courses.forEach((c,i)=>c[6].forEach((q,j)=>bank.set((j<3?'q':'b')+i+':'+j,{i,q})))
const ids=[...bank.keys()], day=()=>new Date().toLocaleDateString('sv-SE')
const blank=()=>({schema:'YS-PAGES-1',logs:[],fav:[],notes:{},run:null})
let data=blank(), tab='home', start=0, files=[]
const valid=(id,a)=>bank.has(id)&&Number.isInteger(a)&&a>=0&&a<bank.get(id).q[3].length
function parse(raw){
 const x=JSON.parse(raw),d=blank(),old=['YS-1','YS-2'].includes(x.schema)
 if(!old&&x.schema!==d.schema)throw Error()
 const logs=old?x.journal?.logs:x.logs
 if(!Array.isArray(logs))throw Error()
 for(const row of logs){
  if(!Array.isArray(row))throw Error()
  const [date,id,a]=row
  if(old&&!/^q[01235]:[012]$/.test(id))continue
  if(!valid(id,a)||typeof date!=='string'||!/^\d{4}-\d\d-\d\d/.test(date)){if(old)continue;throw Error()}
  d.logs.push([date,id,a])
 }
 d.fav=courses.map((_,i)=>i).filter(i=>courses[i][6].length&&(old?x.state?.fav:x.fav)?.includes(i))
 if(!old){
  for(const id of ids)if(typeof x.notes?.[id]==='string')d.notes[id]=x.notes[id].slice(0,2000)
  const r=x.run
  if(r){
   if(!Array.isArray(r.list)||!r.list.length||r.list.length>ids.length||!r.list.every(id=>bank.has(id))||!Array.isArray(r.picks)||r.picks.length>r.list.length||!r.picks.every((a,i)=>valid(r.list[i],a))||!Number.isSafeInteger(r.ms)||r.ms<0||typeof r.reveal!=='boolean'||(r.reveal&&!r.picks.length))throw Error()
   d.run={list:r.list,picks:r.picks,ms:r.ms,reveal:r.reveal}
  }
 }
 return d
}
try{data=parse(localStorage.getItem(key)||JSON.stringify(data))}catch{$('#tips').textContent='无法读取本地记录，请检查浏览器设置或导入备份。'}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data))}catch{$('#tips').textContent='保存失败，请导出进度备份。'}
 $('#progress').textContent='今日 '+data.logs.filter(l=>l[0]===day()).length+' 题'
}
const latest=()=>new Map(data.logs.map(([,id,a])=>[id,a]))
const wrong=()=>[...latest()].filter(([id,a])=>bank.get(id).q[4]!==a).map(([id])=>id)
const btn=(act,label,cls='light')=>'<button class="'+cls+'" data-act="'+act+'">'+label+'</button>'
const time=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(v=>String(v).padStart(2,'0')).join(':')
function pause(){if(start){data.run.ms+=Math.floor(performance.now()-start);start=0;save()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(tab==='quiz'&&!data.run.reveal)start=performance.now()})
window.addEventListener('pagehide',pause)
setInterval(()=>{if(start)$('#clock').textContent=time(data.run.ms+performance.now()-start)},300)
function go(t){
 pause();tab=t
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===t))
 ;({home,wrong:review,me,quiz,docs})[t]()
 window.scrollTo(0,0)
}
function home(){
 view.innerHTML='<section class="hero"><div><span class="eyebrow">TONGJI · 学生自制</span><h1>同济期末复习室</h1><p>从一道题开始，找出今天的薄弱点。</p><div class="row">'+(data.run?btn('resume','继续上次练习 →','primary'):'')+btn('mix','随机自测 5 题',data.run?'light':'primary')+btn('wrong','错题回练 · '+wrong().length)+'</div></div>'+
 '<svg aria-hidden="true" viewBox="0 0 440 235"><circle cx="246" cy="119" r="105" fill="#eff9d7"/><g stroke="#12644e" stroke-width="3" stroke-linejoin="round"><path fill="#24816a" d="M47 142l168-56 188 43-171 92z"/><path fill="#fff" d="M53 119l177 70 166-77v19l-166 81-177-73z"/><path fill="#fafdf4" d="M53 119l164-59q53-1 78 33 38-12 101 19l-166 77q-43-36-91-33z"/><path fill="none" d="M295 93l-65 96v23M98 116l102-39m-75 46 98-39m-68 46 90-39m43 38 66-28m-82 46 92-39"/><path fill="#ffd48b" d="M123 24l114 85 10 20-21-6-114-85zM358 22l6 17 17 6-17 6-6 17-6-17-17-6 17-6z"/></g></svg></section>'+
 '<div class="section row space"><h2>课程练习 <small> / '+ids.length+' 道自测题</small></h2><input id="find" placeholder="搜索课程或知识点" aria-label="搜索课程或知识点"></div><div class="grid" id="cards"></div>'
 $('#find').oninput=cards;cards()
}
const byCourse=i=>ids.filter(id=>bank.get(id).i===i)
function cards(){
 const query=$('#find').value.trim().toLowerCase(),done=latest()
 $('#cards').innerHTML=courses.map(([name,tags,cat,f,bg,ink,qs],i)=>{
 if(!qs.length||![name,tags,...qs.map(q=>q[0])].join(' ').toLowerCase().includes(query))return ''
 const fav=data.fav.includes(i),n=byCourse(i).filter(id=>done.has(id)).length
 return '<article class="card"><div class="art" style="background:'+bg+';color:'+ink+'">'+art(i)+'<b>'+esc(f)+'</b></div><div class="pad"><div class="row space"><h3>'+name+'</h3>'+btn('fav:'+i,fav?'★ 已收藏':'☆ 收藏',fav?'star':'fav')+'</div><p class="sub">'+qs.slice(0,3).map(q=>q[0]).join(' · ')+'</p><div class="meter"><i style="width:'+100*n/qs.length+'%"></i></div><div class="row space"><small>已练 '+n+' / '+qs.length+'</small>'+btn('course:'+i,'开始练习 →')+'</div></div></article>'
 }).join('')||'<p>没有匹配课程，试试“高数”。</p>'
}
function begin(list){
 if(data.run&&!confirm('开始新练习会替换上次的答题位置。已答记录和笔记会保留，继续吗？'))return
 data.run={list,picks:[],ms:0,reveal:false};save();go('quiz')
}
function quiz(){
 const r=data.run,n=r.picks.length-Number(r.reveal)
 if(n===r.list.length){
 const score=r.picks.filter((a,j)=>a===bank.get(r.list[j]).q[4]).length
 view.innerHTML='<section class="box focus"><h2>练习完成</h2><p>答对 '+score+' / '+n+' 题 · 用时 '+time(r.ms)+'</p><div class="row">'+btn('home','返回课程','primary')+btn('wrong','查看错题')+'</div></section>'
 data.run=null;save();return
 }
 const id=r.list[n],{i,q}=bank.get(id),fmt=i===0?mathLine:esc,ans=r.picks[n],ok=ans===q[4]
 view.innerHTML='<section class="focus"><div class="row space">'+btn('home','← 保存并退出')+'<b id="clock">'+time(r.ms)+'</b></div><div class="box"><p class="sub">'+courses[i][0]+' · '+q[0]+' · '+(n+1)+' / '+r.list.length+'</p><div class="prompt">'+fmt(q[2])+'</div>'+
 q[3].map((a,j)=>'<button class="choice '+(r.reveal?(j===q[4]?'yes':j===ans?'no':''):'')+'" data-act="pick:'+j+'" '+(r.reveal?'disabled':'')+'><b>'+'ABCD'[j]+'</b>'+fmt(a)+'</button>').join('')+
 (r.reveal?'<div class="answer '+(ok?'yes':'no')+'"><b>'+(ok?'答对了':'正确答案为 '+'ABCD'[q[4]])+'</b><p>'+fmt(q[5])+'</p></div>'+btn('next',n+1===r.list.length?'查看结果':'下一题 →','primary'):'<details><summary>查看提示</summary>'+fmt(q[1])+'</details>')+
 '<p></p><textarea id="note" maxlength="2000" aria-label="本题笔记" placeholder="本题笔记，自动保存在本机"></textarea></div></section>'
 $('#note').value=data.notes[id]||''
 $('#note').oninput=e=>{data.notes[id]=e.target.value;save()}
 if(!r.reveal)start=performance.now()
}
function listItems(arr){return arr.map(id=>{const {i,q}=bank.get(id);return '<div class="box"><small>'+courses[i][0]+' · '+q[0]+'</small><p>'+esc(q[2])+'</p><p>'+esc(data.notes[id]||'')+'</p>'+btn('one:'+ids.indexOf(id),'单题重练')+'</div>'}).join('')}
function review(){
 const arr=wrong()
 view.innerHTML='<div class="row space"><h2>错题本 · '+arr.length+'</h2>'+(arr.length?btn('retry','全部重练','primary'):btn('home','去练习'))+'</div><p class="sub">每题按最近一次作答统计，答对后自动移出。</p>'+listItems(arr)
}
function me(){
 const count=data.logs.length,right=data.logs.filter(([,id,a])=>a===bank.get(id).q[4]).length
 view.innerHTML='<h2>学习中心</h2><div class="grid stats">'+[['累计答题',count],['正确率',count?Math.round(100*right/count)+'%':'—'],['已练题目',latest().size+'/'+ids.length]].map(([label,v])=>'<div class="box stat"><small>'+label+'</small><b>'+v+'</b></div>').join('')+'</div><div class="box"><h3>进度备份</h3><p>更新或换设备前请导出 JSON。包含作答、笔记、收藏与练习位置，不含本地资料。离线版备份只识别共有的自测记录和课程收藏。</p><div class="row">'+btn('export','导出备份','primary')+btn('import','导入备份')+'</div></div><h3>收藏课程</h3><div class="row">'+(data.fav.map(i=>btn('course:'+i,courses[i][0])).join('')||'点击课程上的 ☆ 添加收藏')+'</div><h3 class="section">我的笔记</h3>'+(listItems(ids.filter(id=>data.notes[id]))||'作答时可随手记录。')
}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('#load').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{
 if(f.size>20000000)throw Error()
 const d=parse(await f.text())
 if(confirm('识别到 '+d.logs.length+' 条作答、'+d.fav.length+' 门收藏。是否覆盖本机学习进度？请先导出原备份。')){data=d;save();go('me')}
 }catch{alert('备份格式有误或文件过大，未导入。')}
}
function storage(fn){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open(key,1)
 req.onupgradeneeded=()=>req.result.createObjectStore('docs',{autoIncrement:true})
 req.onerror=()=>reject(req.error)
 req.onsuccess=()=>{
 const db=req.result,tx=db.transaction('docs','readwrite'),res=fn(tx.objectStore('docs'))
 tx.oncomplete=()=>{db.close();resolve(res?.result)}
 tx.onabort=()=>reject(tx.error)
 }
 })
}
async function docs(){
 view.innerHTML='<h2>本地资料</h2><div class="box"><p>可以添加军理、习概等课程的复习资料，在本浏览器保存副本。公开版不附原卷和第三方资料。</p><p class="sub">仅添加有权使用的非敏感文件。清理站点数据会移除副本，请另存原件。</p>'+btn('add','＋ 添加资料','primary')+'</div><div id="files"></div>'
 try{
 const keys=await storage(s=>s.getAllKeys())
 files=await Promise.all(keys.map(async k=>[k,await storage(s=>s.get(k))]))
 if(tab==='docs')$('#files').innerHTML=files.map(([k,f],j)=>'<div class="box row space"><span class="file">'+esc(f.name)+'</span><div>'+btn('get:'+j,'下载')+btn('remove:'+j,'移除')+'</div></div>').join('')||'还没有添加资料。'
 }catch{if(tab==='docs')$('#files').textContent='浏览器未开放本地文件存储。'}
}
$('#docs').onchange=async e=>{
 const fs=[...e.target.files];e.target.value=''
 try{for(const f of fs)if(/\.(pdf|txt|docx?|pptx?|png|jpe?g|xlsx)$/i.test(f.name))await storage(s=>s.add(f));else alert('不支持此文件格式')}catch{alert('保存失败，请检查存储空间。')}
 if(tab==='docs')docs()
}
$('#info').onclick=()=>{
 $('#panel').innerHTML='<h2>源神 · GitHub 测试版</h2><p>仅供学习交流，答案可能有误，请勿用于作弊。高程 B 为知识点练习，不含完整机考。</p><p>本应用不上传记录或资料。托管平台会收到网页请求，同域网页可能访问浏览器中的数据，请勿存放敏感内容。可下载源码后离线使用。</p>'
 $('#dialog').showModal()
}
$('#close').onclick=()=>$('#dialog').close()
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return
 if(b.dataset.tab)return go(b.dataset.tab)
 if(!b.dataset.act)return
 const [a,v]=b.dataset.act.split(':'),i=Number(v),r=data.run
 switch(a){
 case 'home':case 'wrong':go(a);break
 case 'resume':go('quiz');break
 case 'mix':{const pool=ids.slice(),l=[];while(l.length<5&&pool.length)l.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);begin(l);break}
 case 'fav':data.fav=data.fav.includes(i)?data.fav.filter(x=>x!==i):data.fav.concat(i);save();cards();break
 case 'course':begin(byCourse(i));break
 case 'retry':begin(wrong());break
 case 'one':begin([ids[i]]);break
 case 'pick':pause();data.logs.push([day(),r.list[r.picks.length],i]);r.picks.push(i);r.reveal=true;save();quiz();break
 case 'next':r.reveal=false;save();go('quiz');break
 case 'export':download(new Blob([JSON.stringify(data)],{type:'application/json'}),'YS-Beta-'+day()+'.json');break
 case 'import':$('#load').click();break
 case 'add':$('#docs').click();break
 case 'get':download(new Blob([files[i][1]],{type:'application/octet-stream'}),files[i][1].name);break
 case 'remove':if(confirm('移除此处的本地副本？')){await storage(s=>s.delete(files[i][0]));docs()}break
 }
})
go('home')
$('#progress').textContent='今日 '+data.logs.filter(l=>l[0]===day()).length+' 题'

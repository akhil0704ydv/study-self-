const COLORS=['#2563eb','#16a34a','#d97706','#9333ea','#dc2626','#0891b2','#db2777','#65a30d'];
const TYPES=['Notes','Assignment','Past paper','Textbook','Slides','Lab','Other'];
let semF='',onlyStar=false,db,subjects=[],files=[],cur=null,color=COLORS[0],q='',sortBy='added',groupBy='type',useMem=false,mem={subjects:[],files:[]};
const LEGACY_IDS={subjList:'subs',newSubj:'sub',newSem:'sem',picker:'fin',tinfo:'tmsg',spk:'vspk',sfxb:'vsnd',go:'vrun',cmd:'vcmd',vtest:'vtst',askQ:'askIn',mk:'mkcls'};
const $=id=>document.getElementById(LEGACY_IDS[id]||id);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fmt=b=>b>1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(m){const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',2200)}

function open(){return new Promise(res=>{
  try{const r=indexedDB.open('studyshelf',1);
  r.onupgradeneeded=()=>{r.result.createObjectStore('subjects',{keyPath:'id'});r.result.createObjectStore('files',{keyPath:'id'})};
  r.onsuccess=()=>res(r.result);r.onerror=()=>res(null);}catch(e){res(null)}})}
function all(store){return new Promise(res=>{try{const r=db.transaction(store).objectStore(store).getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>res([])}catch(e){res([])}})}
function put(store,v){if(!db)return;try{db.transaction(store,'readwrite').objectStore(store).put(v)}catch(e){}}
function del(store,id){if(!db)return;try{db.transaction(store,'readwrite').objectStore(store).delete(id)}catch(e){}}

function renderSide(){
  $('swatches').innerHTML=COLORS.map(c=>`<button class="sw ${c===color?'on':''}" style="background:${c}" data-c="${c}" aria-label="Colour ${c}"></button>`).join('');
  $('subjList').innerHTML=[`<button class="subj ${cur==='all'?'on':''}" data-s="all" style="border-left-color:var(--mute)"><span class="n">All files</span><span class="c">${files.length}</span></button>`]
   .concat(subjects.filter(s=>!semF||s.sem===semF).map(s=>`<button class="subj ${cur===s.id?'on':''}" data-s="${s.id}" style="border-left-color:${s.color}"><span class="n">${esc(s.name)}${s.sem?` <small style="opacity:.7;font-weight:400">${esc(s.sem)}</small>`:''}</span><span class="c">${files.filter(f=>f.subjectId===s.id).length}</span></button>`)).join('');
  $('totals').textContent=files.length+' PDFs · '+fmt(files.reduce((a,f)=>a+f.size,0))+(useMem?' · storage unavailable, files clear on close':'');
}
function renderMain(){
  const m=$('main');
  if(!subjects.length){m.innerHTML='<div class="empty"><b>Start with a subject.</b><br>Add one on the left (for example Maths, Physics, DBMS), then drop your PDFs in.</div>';return}
  const sub=subjects.find(s=>s.id===cur);
  let list=files.filter(f=>cur==='all'||f.subjectId===cur);
  if(q)list=list.filter(f=>f.name.toLowerCase().includes(q));
  if(onlyStar)list=list.filter(f=>f.star);
  list.sort((a,b)=>sortBy==='name'?a.name.localeCompare(b.name,undefined,{numeric:true}):sortBy==='size'?b.size-a.size:b.added-a.added);
  const title=sub?esc(sub.name):'All files';
  let body='';
  if(!list.length)body='<div class="empty">No PDFs here yet.</div>';
  else{
    const keyOf=f=>groupBy==='subject'?(subjects.find(s=>s.id===f.subjectId)||{}).name||'?':f.type;
    const groups={};list.forEach(f=>(groups[keyOf(f)]=groups[keyOf(f)]||[]).push(f));
    body=Object.keys(groups).sort().map(g=>`<div class="grp">${esc(g)} (${groups[g].length})</div>`+groups[g].map(card).join('')).join('');
  }
  m.innerHTML=`<div class="head"><h2>${title}</h2>${sub?`<div class="row"><button class="btn sm" data-act="ren">Rename</button><button class="btn sm del" data-act="delsub">Delete subject</button></div>`:''}</div>
  ${sub?`<div class="drop" id="drop">Drop PDFs here or <label class="btn pri sm pk">Choose PDFs<input type="file" id="pickIn" accept="application/pdf,.pdf" multiple></label><div class="meta" style="margin-top:6px">Adding to ${esc(sub.name)}</div></div>`:'<div class="meta" style="margin-bottom:12px">Pick a subject on the left to add PDFs.</div>'}
  <div class="tools"><input type="search" id="search" placeholder="Search file names" value="${esc(q)}" aria-label="Search">
  <select id="sort" aria-label="Sort"><option value="added">Newest</option><option value="name">Name A–Z</option><option value="size">Largest</option></select>
  <select id="group" aria-label="Group"><option value="type">Group by type</option><option value="subject">Group by subject</option></select><button class="btn" id="star">${onlyStar?'★ Revise list on':'☆ Revise list'}</button></div>${body}`;
  $('sort').value=sortBy;$('group').value=groupBy;
}
function card(f){
  const s=subjects.find(x=>x.id===f.subjectId)||{};
  return `<div class="file" data-id="${f.id}"><div class="t">${esc(f.name)}</div>
  <div class="meta"><span class="tag" style="border-color:${s.color}">${esc(s.name||'')}</span><span class="tag">${esc(f.type)}</span>${fmt(f.size)} · ${new Date(f.added).toLocaleDateString()}</div>
  <div class="row"><button class="btn pri sm" data-act="view">Read</button><button class="btn sm" data-act="star">${f.star?'★ To revise':'☆ Revise'}</button><button class="btn sm" data-act="rn">Rename</button>
  <select class="btn sm" data-act="type" aria-label="Type">${TYPES.map(t=>`<option ${t===f.type?'selected':''}>${t}</option>`).join('')}</select>
  <select class="btn sm" data-act="move" aria-label="Move to subject"><option value="">Move to…</option>${subjects.filter(x=>x.id!==f.subjectId).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select>
  <button class="btn sm del" data-act="del">Delete</button></div></div>`;
}
function render(){renderSide();renderMain();stats();renderBooks();renderSched()}

function guessType(n){n=n.toLowerCase();
  if(/assign|hw|homework/.test(n))return'Assignment';
  if(/pyq|paper|exam|mid|end.?sem|question/.test(n))return'Past paper';
  if(/lab|practical/.test(n))return'Lab';
  if(/ppt|slide|lecture/.test(n))return'Slides';
  if(/book|textbook|ebook/.test(n))return'Textbook';
  if(/note|unit|chapter|module/.test(n))return'Notes';
  return'Other'}
function addFiles(list){
  if(!cur||cur==='all'){toast('Select a subject first');return}protect();
  let n=0;
  [...list].forEach(file=>{
    if(!/pdf$/i.test(file.name)&&file.type!=='application/pdf')return;
    const rec={id:uid(),subjectId:cur,name:file.name.replace(/\.pdf$/i,''),type:guessType(file.name),size:file.size,added:Date.now(),blob:file};
    files.push(rec);put('files',rec);n++;
  });
  toast(n?n+' PDF'+(n>1?'s':'')+' added':'Only PDF files are accepted');render();
}
$('addSubj').onclick=()=>{
  const v=$('newSubj').value.trim();if(!v)return;
  const s={id:uid(),name:v,color,sem:$('newSem').value};subjects.push(s);put('subjects',s);cur=s.id;$('newSubj').value='';
  color=COLORS[subjects.length%COLORS.length];render()};
$('newSubj').addEventListener('keydown',e=>{if(e.key==='Enter')$('addSubj').click()});
$('swatches').onclick=e=>{const c=e.target.dataset.c;if(c){color=c;renderSide()}};
$('subjList').onclick=e=>{const b=e.target.closest('[data-s]');if(b){cur=b.dataset.s;render()}};
$('picker').onchange=e=>{addFiles(e.target.files);e.target.value=''};

const mainEl=$('main');
mainEl.addEventListener('click',e=>{
  if(e.target.id==='pick'){$('picker').click();return}
  if(e.target.id==='star'){onlyStar=!onlyStar;renderMain();return}
  const a=e.target.dataset.act;if(!a)return;
  const sub=subjects.find(s=>s.id===cur);
  if(a==='ren'&&sub){const v=prompt('Rename subject',sub.name);if(v&&v.trim()){sub.name=v.trim();const sm=prompt('Semester (e.g. Sem 3)',sub.sem||'');if(sm!==null)sub.sem=sm.trim();put('subjects',sub);render()}return}
  if(a==='delsub'&&sub){const k=files.filter(f=>f.subjectId===sub.id);
    if(confirm('Delete "'+sub.name+'" and its '+k.length+' PDFs?')){k.forEach(f=>del('files',f.id));files=files.filter(f=>f.subjectId!==sub.id);
    subjects=subjects.filter(s=>s.id!==sub.id);del('subjects',sub.id);cur=subjects[0]?subjects[0].id:null;render()}return}
  const el=e.target.closest('.file');if(!el)return;
  const f=files.find(x=>x.id===el.dataset.id);if(!f)return;
  if(a==='view')viewPdf(f);
  if(a==='star'){f.star=!f.star;put('files',f);render()}
  if(a==='rn'){const v=prompt('Rename file',f.name);if(v&&v.trim()){f.name=v.trim();put('files',f);render()}}
  if(a==='del'&&confirm('Delete "'+f.name+'"?')){del('files',f.id);files=files.filter(x=>x!==f);render()}
});
mainEl.addEventListener('change',e=>{
  if(e.target.id==='pickIn'){const fl=[...e.target.files];e.target.value='';addFiles(fl);return}
  const a=e.target.dataset.act;
  if(e.target.id==='sort'){sortBy=e.target.value;renderMain();return}
  if(e.target.id==='group'){groupBy=e.target.value;renderMain();return}
  if(!a)return;
  const f=files.find(x=>x.id===e.target.closest('.file').dataset.id);if(!f)return;
  if(a==='type'){f.type=e.target.value;put('files',f);renderMain()}
  if(a==='move'&&e.target.value){f.subjectId=e.target.value;put('files',f);render();toast('Moved')}
});
mainEl.addEventListener('input',e=>{if(e.target.id==='search'){q=e.target.value.toLowerCase();const p=e.target.selectionStart;renderMain();const s=$('search');s.focus();s.setSelectionRange(p,p)}});
['dragover','dragenter'].forEach(t=>mainEl.addEventListener(t,e=>{const d=$('drop');if(d){e.preventDefault();d.classList.add('over')}}));
mainEl.addEventListener('dragleave',()=>{const d=$('drop');d&&d.classList.remove('over')});
mainEl.addEventListener('drop',e=>{if($('drop')){e.preventDefault();addFiles(e.dataTransfer.files)}});
let curDoc=null,io=null;
$('mClose').onclick=()=>{$('modal').classList.remove('show');if(askCtl)askCtl.abort();$('askp').classList.remove('on');if(io)io.disconnect();if(curDoc){curDoc.destroy();curDoc=null}$('pdfBox').innerHTML='';URL.revokeObjectURL($('modal').dataset.u)};
async function viewPdf(f){
  const box=$('pdfBox');box.innerHTML='<p style="color:#fff;text-align:center">Opening…</p>';
  $('mTitle').textContent=f.name;askFile=f;$('askOut').textContent='';const u=URL.createObjectURL(f.blob);$('mOpen').href=u;$('modal').dataset.u=u;$('modal').classList.add('show');
  try{
    if(!window.pdfjsLib)throw new Error('lib');
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const buf=await f.blob.arrayBuffer();
    if(curDoc){curDoc.destroy();curDoc=null}
    const doc=curDoc=await pdfjsLib.getDocument({data:buf}).promise;
    box.innerHTML='';if(io)io.disconnect();
    const w=Math.max(200,Math.min(box.clientWidth-16,900)),d=Math.min(window.devicePixelRatio||1,2);
    const p1=await doc.getPage(1),v1=p1.getViewport({scale:1}),h=v1.height*w/v1.width;
    io=new IntersectionObserver(es=>es.forEach(en=>{const c=en.target;if(en.isIntersecting&&!c.dataset.done){c.dataset.done=1;draw(c,doc)}}),{root:box,rootMargin:'800px'});
    for(let i=1;i<=doc.numPages;i++){const c=document.createElement('canvas');c.width=10;c.height=10;c.style.width=w+'px';c.style.height=h+'px';c.dataset.i=i;c._w=w;c._d=d;box.appendChild(c);io.observe(c)}
  }catch(e){box.innerHTML='<p style="color:#fff;padding:16px;text-align:center">Could not display this PDF here. Try Open in tab above.</p>'}
}
async function draw(c,doc){
  try{const p=await doc.getPage(+c.dataset.i),v1=p.getViewport({scale:1}),sc=c._w/v1.width,v=p.getViewport({scale:sc*c._d});
  c.width=v.width;c.height=v.height;c.style.width=c._w+'px';c.style.height=(v1.height*sc)+'px';
  await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise}catch(e){}
}

const b64=b=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result.split(',')[1]);x.readAsDataURL(b)});
$('exp').onclick=async()=>{
  if(!files.length){toast('Add some PDFs first');return}
  let dl=null;try{dl=window.claude&&await window.claude.use('downloads')}catch(e){}
  if(!dl){dl={save:async({filename,data})=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}}}
  toast('Preparing backup…');
  const out={v:1,subjects,files:[]};
  for(const f of files){const {blob,...m}=f;out.files.push({...m,data:await b64(blob)})}
  try{await dl.save({filename:'study-shelf-backup.json',data:new Blob([JSON.stringify(out)],{type:'application/json'})});toast('Backup saved')}catch(e){if(!e||e.code!=='declined')toast('Could not save backup')}
};
$('imp').onclick=()=>$('impf').click();
$('impf').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{if(file.size>200*1024*1024)throw 0;const d=JSON.parse(await file.text());let n=0;
  const ID=/^[A-Za-z0-9_-]{1,40}$/,COL=/^#[0-9a-fA-F]{6}$/,SEM=/^Sem [1-8]$/,BAD=['__proto__','constructor','prototype'];
  const nums=o=>{const r={};Object.keys(o).forEach(k=>{if(!BAD.includes(k)&&((typeof o[k]==='number'&&isFinite(o[k]))||typeof o[k]==='boolean'))r[k]=o[k]});return r};
  if(!Array.isArray(d.subjects)||!Array.isArray(d.files)||d.files.length>2000)throw 0;
  d.subjects.slice(0,500).forEach(x=>{if(!x||typeof x!=='object'||!ID.test(x.id)||subjects.some(y=>y.id===x.id))return;
    const s={...nums(x),id:x.id,name:String(x.name||'Subject').slice(0,80),color:COL.test(x.color)?x.color:COLORS[0],sem:SEM.test(x.sem)?x.sem:'Sem 1'};subjects.push(s);put('subjects',s)});
  d.files.forEach(m=>{if(!m||typeof m!=='object'||!ID.test(m.id)||files.some(x=>x.id===m.id)||typeof m.data!=='string')return;
    const bin=atob(m.data),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);
    const rec={...nums(m),id:m.id,subjectId:ID.test(m.subjectId)?m.subjectId:'',name:String(m.name||'file').slice(0,200),type:TYPES.includes(m.type)?m.type:'Other',size:u.length,blob:new Blob([u],{type:'application/pdf'})};
    rec.added=Number.isFinite(m.added)?m.added:Date.now();files.push(rec);put('files',rec);n++});
  if(!cur&&subjects[0])cur=subjects[0].id;
  toast(n+' PDFs restored');render()}catch(err){toast('That is not a Study Shelf backup')}
};
$('semFilter').onchange=e=>{semF=e.target.value;renderSide()};
const PALS={iron:'#f5b83d',thunder:'#ffd24a',gamma:'#7bea4a',guardian:'#e23b3b',titan:'#c084fc',stealth:'#e11d2e',auto:'#14213d',sunset:'#c2410c',forest:'#166534',blossom:'#be185d',midnight:'#8b9cff'};
function setPal(p){const r=document.documentElement;if(p==='auto')r.removeAttribute('data-pal');else r.setAttribute('data-pal',p);try{localStorage.setItem('ss-pal2',p)}catch(e){}
  $('themes').innerHTML=Object.keys(PALS).map(k=>`<button class="sw ${k===p?'on':''}" data-p="${k}" style="background:${PALS[k]}" aria-label="${k} theme" title="${k}"></button>`).join('')}
$('themes').onclick=e=>{const p=e.target.dataset.p;if(p){setPal(p);snd('open')}};
let sp='midnight';try{sp=localStorage.getItem('ss-pal2')||'midnight'}catch(e){}
setPal(PALS[sp]?sp:'midnight');
let prot=null;
function protect(){try{if(navigator.storage&&navigator.storage.persist){navigator.storage.persist().then(ok=>{if(ok!==prot){prot=ok;say(ok?'Storage is protected on this device.':'Chrome did not mark storage as protected. Keep a backup.')}}).catch(()=>{})}}catch(e){}}
/* HUD systems */
let log={};try{log=JSON.parse(localStorage.getItem('ss-log')||'{}')}catch(e){}
let tStart=0,tSub=null;
const today=()=>new Date().toISOString().slice(0,10);
const mins=ms=>Math.round(ms/60000);
const fmtT=ms=>{const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function saveLog(){try{localStorage.setItem('ss-log',JSON.stringify(log))}catch(e){}}
function todayMs(){return Object.values(log[today()]||{}).reduce((a,b)=>a+b,0)}
function topSub(){const d=log[today()]||{};let best=null,bv=0;for(const id in d)if(d[id]>bv){bv=d[id];best=id}const s=subjects.find(x=>x.id===best);return s?s.name:'-'}
let studySessions=[];try{studySessions=JSON.parse(localStorage.getItem('ss-sessions')||'[]');if(!Array.isArray(studySessions))studySessions=[]}catch(e){}
function saveSessions(){try{localStorage.setItem('ss-sessions',JSON.stringify(studySessions))}catch(e){}}
function dayKey(d){return d.toISOString().slice(0,10)}
function stats(){
 const now=new Date(),todayKey=dayKey(now),week=Array.from({length:7},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()-(6-i));const key=dayKey(d);return{key,label:d.toLocaleDateString([],{weekday:'short'}),ms:Object.values(log[key]||{}).reduce((a,b)=>a+b,0)}});
 const todayCount=studySessions.filter(x=>x.date===todayKey).length;
 const weekMs=week.reduce((a,x)=>a+x.ms,0)+(tStart?Date.now()-tStart:0);
 const max=Math.max(1,...week.map(x=>x.ms));
 const cards=[['PDFs',files.length],['Subjects',subjects.length],['Storage',fmt(files.reduce((a,f)=>a+f.size,0))],['To revise',files.filter(f=>f.star).length],['Focus today',mins(todayMs()+(tStart?Date.now()-tStart:0))+' min'],['Sessions today',todayCount],['Last 7 days',mins(weekMs)+' min'],['Top subject',topSub()]];
 $('stat').innerHTML=cards.map(([k,v])=>`<div>${k}<b>${esc(v)}</b></div>`).join('')+`<div class="study-week" style="grid-column:1/-1"><strong>Last 7 days</strong><div style="display:flex;align-items:end;gap:8px;height:74px;margin-top:10px">${week.map(x=>`<div title="${x.label}: ${mins(x.ms)} min" style="flex:1;text-align:center;font-size:11px"><div style="height:${Math.max(4,Math.round(x.ms/max*48))}px;background:linear-gradient(180deg,#39d9ff,#2877ff);border-radius:5px 5px 2px 2px"></div><span>${x.label}</span></div>`).join('')}</div></div>`;
 const dash=$('ssDashboardStats');if(dash)dash.innerHTML=$('stat').innerHTML;
}
function say(t,me){const l=$('log');l.insertAdjacentHTML('beforeend',`<div>${me?'<b>&gt;</b> ':'<b>J</b> '}${esc(t)}</div>`);l.scrollTop=l.scrollHeight;if(!me){speak(t);snd(/did not catch|No subject|No PDF|No timer|Select a subject/.test(t)?'err':'ok')}}
function tick(){const d=new Date(),h=d.getHours();$('clock').textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});$('greet').textContent=(h<12?'Good morning':h<17?'Good afternoon':'Good evening')+', Akhil. All systems online.';if(tStart){$('tdisp').textContent=fmtT(Date.now()-tStart);if(d.getSeconds()%15===0)stats()}}
tick();setInterval(tick,1000);
function startTimer(){if(tStart){say('A session is already running.');return}const s=subjects.find(x=>x.id===cur);if(!s){say('Select a subject first, Akhil.');return}tStart=Date.now();tSub=s.id;$('tbtn').textContent='Stop and log';$('tinfo').textContent='Focusing on '+s.name;say('Focus session started on '+s.name+'.')}
function stopTimer(){if(!tStart){say('No timer is running.');return}const ms=Date.now()-tStart,d=log[today()]=log[today()]||{};d[tSub]=(d[tSub]||0)+ms;studySessions.push({date:today(),subjectId:tSub,duration:ms});saveLog();saveSessions();say('Session logged: '+mins(ms)+' min.');tStart=0;tSub=null;$('tbtn').textContent='Start focus';$('tdisp').textContent='00:00';$('tinfo').textContent='Select a subject, then start a focus session.';stats()}
$('tbtn').onclick=()=>tStart?stopTimer():startTimer();
function run(raw){const c=raw.trim();if(!c)return;say(c,1);const lc=c.toLowerCase().replace(/[.,!?]+/g,'').replace(/^(?:hey jarvis|jarvis|please)\s+/,'').trim();let m;
  const findSub=n=>{const nm=s=>s.name.toLowerCase().replace(/[^a-z0-9 ]/g,'');n=n.replace(/^(?:the|subject)\s+/,'');return subjects.find(s=>nm(s)===n)||subjects.find(s=>nm(s).includes(n)||n.includes(nm(s)))||subjects.find(s=>nm(s).split(' ').some(w=>w.length>2&&n.split(' ').includes(w)))};
  const findFile=n=>{const nz=x=>x.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();n=nz(n.replace(/^(?:the|file|pdf)\s+/,''));if(!n)return null;let best=null,bs=0;files.forEach(f=>{const fn=nz(f.name);let sc=0;if(fn===n)sc=100;else if(fn.includes(n)||n.includes(fn))sc=50;else{const fw=fn.split(' ');sc=n.split(' ').filter(x=>x.length>1&&fw.includes(x)).length}if(sc>bs){bs=sc;best=f}});return bs>0?best:null};
  const openFile=n=>{const f=findFile(n);if(f){say('Opening '+f.name+'.');viewPdf(f);return true}return false};
  if(/^(?:current class|open class|class now|open current class|open my class)$/.test(lc)){const n=nowNext(),c=n.cur||n.nx,s=c&&subjFor(c.k);if(s){cur=s.id;q='';render();say('Opening '+s.name+'.');$('main').scrollIntoView({behavior:'smooth',block:'start'})}else say('No linked subject yet. Tap Create class subjects first.')}
  else if(m=lc.match(/^(?:read|open file|open pdf|open the pdf|play)\s+(.+)$/)){if(!openFile(m[1]))say('No PDF matches "'+m[1]+'".')}
  else if(lc==='close'||lc==='close pdf'){$('mClose').click();say('Closed.')}
  else if(m=lc.match(/^(?:fx|effects)\s+(on|off)$/)){document.querySelector('.fx').style.display=m[1]==='on'?'':'none';say('Effects '+m[1]+'.')}
  else if(m=lc.match(/^(?:voice|speak|talk)\s+(on|off)$/)){talk=m[1]==='on';$('spk').textContent='Spoken replies: '+(talk?'on':'off');if(!talk){try{speechSynthesis.cancel()}catch(e){}}say(talk?'Voice replies enabled.':'Voice replies disabled.')}
  else if(m=lc.match(/^(?:sound|sounds|sfx)\s+(on|off)$/)){sfx=m[1]==='on';$('sfxb').textContent='Sounds: '+(sfx?'on':'off');say(sfx?'Sound effects on.':'Sound effects off.')}
  else if(m=c.match(/^ask\s+(.+)$/i)){if(!sampleFn||!askFile||!$('modal').classList.contains('show'))say('Open a PDF first, then ask your question.');else ask(m[1].replace(/[.?]+$/,''),'q')}
  else if(/^summari[sz]e/.test(lc)){if(!sampleFn||!askFile||!$('modal').classList.contains('show'))say('Open a PDF first, then ask me to summarize.');else ask('Summarize this PDF in clear bullet points, with the main topics and any key definitions or formulas.','s')}
  else if(/^(?:next class|next|what'?s next|what is my next class|my next class|schedule|today|today'?s classes|classes)$/.test(lc))say(nextSpeech())
  else if(m=lc.match(/^group\s*([12])$/)||lc.match(/^(both)\s*groups?$/)){grpSel=m[1]==='both'?0:+m[1];try{localStorage.setItem('ss-grp',grpSel)}catch(e){}renderSched();say(grpSel?'Showing Group '+grpSel+' classes.':'Showing both groups.')}
  else if(lc==='help')say('Commands: open <subject> | read <pdf name> | close | ask <question> | summarize | next class | group 1 | group 2 | find <text> | revise | all | stats | add subject <name> | start timer | stop timer | theme <name> | sem <1-8> | export | clear');
  else if(m=lc.match(/^(?:open|go to|show)\s+(.+)$/)){if(m[1]==='all'){cur='all';q='';render();say('Showing all files.')}else if(m[1]==='revise'){onlyStar=true;cur='all';render();say('Revise list on.')}else{const s=findSub(m[1]);if(s){cur=s.id;q='';render();say('Opening '+s.name+'.')}else if(!openFile(m[1]))say('No subject or PDF matches "'+m[1]+'".')}}
  else if(m=lc.match(/^(?:find|search)\s+(.+)$/)){q=m[1];cur='all';render();say('Found '+files.filter(f=>f.name.toLowerCase().includes(q)).length+' file(s) matching "'+q+'".')}
  else if(lc==='revise'){onlyStar=!onlyStar;render();say(onlyStar?'Revise list on.':'Revise list off.')}
  else if(lc==='all'){cur='all';q='';onlyStar=false;render();say('Showing everything.')}
  else if(lc==='stats'||lc==='status'){stats();say(files.length+' PDFs across '+subjects.length+' subjects, '+mins(todayMs())+' min focused today.')}
  else if(m=c.match(/^add subject\s+(.+)$/i)){$('newSubj').value=m[1];$('addSubj').click();say('Subject added: '+m[1]+'.')}
  else if(/^(start|begin)( timer| focus)?$/.test(lc))startTimer();
  else if(/^(stop|end)( timer| focus)?$/.test(lc))stopTimer();
  else if(m=lc.match(/^theme\s+(\w+)/)){if(PALS[m[1]]){setPal(m[1]);say('Theme set to '+m[1]+'.')}else say('Themes: '+Object.keys(PALS).join(', ')+'.')}
  else if(m=lc.match(/^sem(?:ester)?\s*([1-8])$/)){semF='Sem '+m[1];$('semFilter').value=semF;renderSide();say('Showing Sem '+m[1]+' subjects.')}
  else if(lc==='export'){say('Preparing backup.');$('exp').click()}
  else if(lc==='clear')$('log').innerHTML='';
  else{const s=findSub(lc);if(s){cur=s.id;q='';render();say('Opening '+s.name+'.')}else if(!openFile(lc))say('I did not catch that. Type help for commands.')}}
$('go').onclick=()=>{run($('cmd').value);$('cmd').value='';$('cmd').focus()};
$('cmd').addEventListener('keydown',e=>{if(e.key==='Enter')$('go').click()});
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,listening=false;
const mic=$('mic');mic.hidden=false;
let vMode=true,vT=null,srBad=true;mic.textContent='Voice on';
function kbVoice(){srBad=true;vMode=true;mic.textContent='Voice on';$('cmd').focus();say('Voice mode on. Tap the microphone on your keyboard and say a command, like open physics. I will run it when you pause.')}
$('cmd').addEventListener('input',()=>{if(!vMode)return;clearTimeout(vT);vT=setTimeout(()=>{const v=$('cmd').value.trim();if(v){run(v);$('cmd').value='';$('cmd').focus()}},1200)});
mic.onclick=()=>{
  if(!SR){kbVoice();return}
  if(vMode){vMode=false;mic.textContent='Mic';say('Voice mode off.');return}
  if(srBad){kbVoice();return}
  if(listening){try{rec.stop()}catch(e){}return}
  try{rec=new SR();rec.lang='en-IN';rec.interimResults=false;rec.maxAlternatives=3;
    rec.onstart=()=>{listening=true;mic.textContent='Stop';say('Listening... say, for example, open physics.')};
    rec.onresult=e=>run(e.results[0][0].transcript);
    rec.onerror=e=>{const c=e.error;if(c==='not-allowed'||c==='service-not-allowed'){kbVoice();return}say(c==='no-speech'?'I did not hear anything. Try again.':c==='network'?'Voice recognition needs an internet connection.':'Voice input failed ('+c+').')};
    rec.onend=()=>{listening=false;mic.textContent=vMode?'Voice on':'Mic'};
    rec.start();
  }catch(err){say('Voice input could not start here. You can type the command instead.')}
};
(function(){const cv=$('fxc'),cx=cv.getContext('2d');if(!cx||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const coarse=matchMedia('(pointer:coarse)').matches;let W,H,last=0,lastFrame=0,col='#f5b83d';const dpr=Math.min(window.devicePixelRatio||1,coarse?1.25:2),P=[];
  function size(){W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr}
  size();addEventListener('resize',size);
  const N=Math.min(coarse?22:80,Math.round(innerWidth/(coarse?18:9)));
  let ax=0,ay=0,ar=0,charge=0,lastC=0,lastR=0,arcEl=null;
  const hexA=(h,a)=>{if(h[0]!=='#')return h;h=h.slice(1);if(h.length===3)h=h.replace(/./g,'$&$&');const n=parseInt(h,16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'};
  const F=[];for(let i=0;i<(coarse?4:7);i++)F.push({x:Math.random()*W,y:Math.random()*H,r:(60+Math.random()*100)*dpr,vx:(Math.random()-.5)*.5*dpr,vy:(Math.random()-.5)*.5*dpr,a:.1+Math.random()*.12,d:Math.random()*6.28});
  for(let i=0;i<N;i++)P.push({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*1.8+.6)*dpr,v:(Math.random()*.35+.12)*dpr,d:Math.random()*6.28,a:Math.random()*.6+.2});
  function frame(t){requestAnimationFrame(frame);if(document.hidden||cv.parentNode.style.display==='none')return;if(coarse&&t-lastFrame<50)return;lastFrame=t;
    if(t-last>1000){last=t;col=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||col}
    if(t-lastR>100){lastR=t;const a=document.querySelector('.arcwrap .arc');if(a){arcEl=a;const b=a.getBoundingClientRect();ax=(b.left+b.width/2)*dpr;ay=(b.top+b.height/2)*dpr;ar=b.width/2*dpr}}
    charge*=.985;if(arcEl&&Math.abs(charge-lastC)>.015){lastC=charge;arcEl.style.filter=charge>.02?'drop-shadow(0 0 '+(charge*26).toFixed(1)+'px rgba(95,215,255,'+(charge*.9).toFixed(2)+')) brightness('+(1+charge*.4).toFixed(2)+')':'';arcEl.style.scale=1+charge*.07}
    cx.clearRect(0,0,W,H);
    for(const f of F){f.x+=f.vx;f.y+=f.vy;if(f.x<-f.r||f.x>W+f.r)f.vx*=-1;if(f.y<-f.r||f.y>H+f.r)f.vy*=-1;const g=cx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);g.addColorStop(0,hexA(col,1));g.addColorStop(1,hexA(col,0));cx.globalAlpha=f.a*(.7+.3*Math.sin(t/1500+f.d));cx.fillStyle=g;cx.shadowBlur=0;cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}
    cx.globalAlpha=1;cx.fillStyle=col;cx.shadowColor=col;cx.shadowBlur=8*dpr;
    for(const p of P){p.y-=p.v;p.x+=Math.sin(t/1800+p.d)*.25*dpr;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}
      const tp=window.__tp;if(tp&&tp.on){const dx=p.x-tp.x,dy=p.y-tp.y,d2=dx*dx+dy*dy,Rr=140*dpr;if(d2<Rr*Rr){const d=Math.sqrt(d2)||1,f=(1-d/Rr)*2.4*dpr;p.x+=dx/d*f;p.y+=dy/d*f}}
      let near=0;
      if(ar>0&&ay>-ar&&ay<H+ar){const dx=ax-p.x,dy=ay-p.y,d=Math.hypot(dx,dy)||1,rg=ar*7;if(d<rg){near=1-d/rg;const f=near*near*2.4*dpr,ux=dx/d,uy=dy/d;p.x+=ux*f-uy*f*.7;p.y+=uy*f+ux*f*.7;if(d<ar*.55){charge=Math.min(1,charge+.05);p.x=Math.random()*W;p.y=H+10}}}
      cx.globalAlpha=Math.min(1,p.a*(.6+.4*Math.sin(t/700+p.d))*(1+near*1.6));cx.beginPath();cx.arc(p.x,p.y,p.r*(1+near*.6),0,6.283);cx.fill()}
    cx.globalAlpha=1}
  requestAnimationFrame(frame)})();
(function(){if(matchMedia('(prefers-reduced-motion:reduce)').matches||matchMedia('(pointer:coarse)').matches)return;let el=null;
  function reset(){if(el){el.style.transform='';el=null}}
  function tilt(e){const t=e.target.closest&&e.target.closest('.file,.subj,.stat div');if(!t){reset();return}
    if(el&&el!==t)reset();el=t;const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    t.style.transform=`perspective(600px) rotateX(${(-y*8).toFixed(1)}deg) rotateY(${(x*8).toFixed(1)}deg)`}
  document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')tilt(e)});
  document.addEventListener('pointerdown',tilt);
  ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>setTimeout(reset,180)))})();
(function(){const b=$('boot');let seen=false;try{seen=sessionStorage.getItem('ss-boot')}catch(e){}
  if(seen||document.documentElement.getAttribute('data-pal')!=='iron'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  try{sessionStorage.setItem('ss-boot','1')}catch(e){}
  const L=['INITIALIZING CORE...','LOADING STUDY ARCHIVE...','CALIBRATING INTERFACE...','WELCOME BACK, AKHIL'],t=$('bootT');let i=0;
  b.style.display='flex';b.onclick=()=>b.remove();t.textContent=L[0];
  requestAnimationFrame(()=>requestAnimationFrame(()=>{b.querySelector('.bar span').style.width='100%'}));
  const iv=setInterval(()=>{i++;if(i<L.length)t.textContent=L[i];else clearInterval(iv)},650);
  setTimeout(()=>{b.style.opacity=0;setTimeout(()=>b.remove(),700)},2900);
})();
try{if(navigator.getBattery)navigator.getBattery().then(bt=>{const u=()=>{$('pwr').textContent='Suit power '+Math.round(bt.level*100)+'%'+(bt.charging?' (charging)':'')};u();bt.onlevelchange=u;bt.onchargingchange=u}).catch(()=>{})}catch(e){}
let talk=true,vo=null;
function pickVoice(){try{const vs=speechSynthesis.getVoices();if(!vs.length)return;for(const re of [/google uk english male/i,/daniel|arthur|oliver|james|george/i,/en[-_]gb/i,/en[-_](au|in|us)/i,/^en/i]){const v=vs.find(x=>re.test(x.name)||re.test(x.lang));if(v){vo=v;return}}}catch(e){}}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function speak(t){if(!talk||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/[<>]/g,'').replace(/\|/g,','));if(vo){u.voice=vo;u.lang=vo.lang}else u.lang='en-GB';u.rate=.96;u.pitch=.75;u.volume=1;speechSynthesis.speak(u)}catch(e){}}
$('spk').onclick=()=>{talk=!talk;$('spk').textContent='Spoken replies: '+(talk?'on':'off');if(talk)speak('Voice online. At your service, Akhil.');else{try{speechSynthesis.cancel()}catch(e){}}};
$('vtest').onclick=()=>{const was=talk;talk=true;speak('Good '+(new Date().getHours()<12?'morning':'evening')+', Akhil. All systems are online.');talk=was};
(function(){const cv=$('tfx'),gl=$('glow');if(!cv||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const coarse=matchMedia('(pointer:coarse)').matches,cx=cv.getContext('2d'),dpr=Math.min(window.devicePixelRatio||1,coarse?1.25:2);let W,H,R=[],S=[],run=false;
  const tp=window.__tp={x:0,y:0,on:false};
  function size(){W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr}size();addEventListener('resize',size);
  const col=()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#5fd4ff';
  function start(){if(!run){run=true;requestAnimationFrame(loop)}}
  function burst(x,y,n){const c=col();for(let i=0;i<n;i++){const an=Math.random()*6.283,sp=(Math.random()*1.9+.5)*dpr;S.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,l:1,r:(Math.random()*1.8+.8)*dpr,c:i%3?c:'#7fe9ff'})}start()}
  function loop(){cx.clearRect(0,0,W,H);
    for(const r of R){r.r+=(r.s||1)*3.2*dpr;r.a-=.018;if(r.a>0){cx.globalAlpha=r.a;cx.strokeStyle=r.c;cx.lineWidth=2*dpr;cx.shadowColor=r.c;cx.shadowBlur=14*dpr;cx.beginPath();cx.arc(r.x,r.y,r.r,0,6.283);cx.stroke()}}
    R=R.filter(r=>r.a>0);
    for(const s of S){s.x+=s.vx;s.y+=s.vy;s.vx*=.95;s.vy*=.95;s.l-=.026;if(s.l>0){cx.globalAlpha=s.l*.85;cx.fillStyle=s.c;cx.shadowColor=s.c;cx.shadowBlur=6*dpr;cx.beginPath();cx.arc(s.x,s.y,s.r*s.l+.4,0,6.283);cx.fill()}}
    S=S.filter(s=>s.l>0);cx.globalAlpha=1;
    if(R.length||S.length)requestAnimationFrame(loop);else{run=false;cx.clearRect(0,0,W,H)}}
  const set=e=>{tp.x=e.clientX*dpr;tp.y=e.clientY*dpr;tp.on=true;gl.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';const st=document.documentElement.style;st.setProperty('--tx',((e.clientX/innerWidth)-.5)*2);st.setProperty('--ty',((e.clientY/innerHeight)-.5)*2)};
  document.addEventListener('pointerdown',e=>{set(e);gl.style.opacity=.6;burst(tp.x,tp.y,coarse?4:10);if(!coarse){try{navigator.vibrate&&navigator.vibrate(4)}catch(x){}}});
  document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const down=e.buttons>0;if(down)set(e);if(down&&Math.random()<.6){S.push({x:tp.x,y:tp.y,vx:(Math.random()-.5)*dpr,vy:(Math.random()-.5)*dpr,l:.7,r:1.3*dpr,c:col()});start()}});
  ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{tp.on=false;gl.style.opacity=0}));
})();
function renderBooks(){const b=$('books');if(!b)return;const sl=b.scrollLeft,shelf=b.nextElementSibling;
  if(!subjects.length){b.innerHTML='';b.classList.add('is-empty');if(shelf)shelf.hidden=true;return}
  b.classList.remove('is-empty');if(shelf)shelf.hidden=false;
  const hs=s=>{let x=0;for(const c of s.id)x=(x*31+c.charCodeAt(0))%97;return x};
  b.innerHTML=[{id:'all',name:'All',color:'#64748b'}].concat(subjects).map(s=>{const n=s.id==='all'?files.length:files.filter(f=>f.subjectId===s.id).length,ht=84+(hs(s)%5)*9;
    return `<button class="book ${cur===s.id?'on':''}${liveSid===s.id?' live':''}" role="listitem" data-b="${s.id}" style="height:${ht}px;width:${34+Math.min(n,8)*3}px;background:${s.color}" title="${esc(s.name)}: ${n} PDF${n===1?'':'s'}" aria-label="Open ${esc(s.name)}">${esc(s.name)}</button>`}).join('');
  b.scrollLeft=sl}
$('books').addEventListener('click',e=>{const bk=e.target.closest('[data-b]');if(!bk)return;const id=bk.dataset.b;cur=id;q='';render();
  const s=subjects.find(x=>x.id===id);say(id==='all'?'Showing all files.':'Opening '+(s?s.name:'subject')+'.');
  $('main').scrollIntoView({behavior:'smooth',block:'start'})});
let sfx=true,AC=null;
function snd(type){if(!sfx||matchMedia('(pointer:coarse)').matches)return;try{const AX=window.AudioContext||window.webkitAudioContext;if(!AX)return;AC=AC||new AX();if(AC.state==='suspended')AC.resume();
  const P={tap:[900,1400,.07,'sine',.05],open:[300,900,.22,'triangle',.07],ok:[660,990,.16,'sine',.06],err:[240,150,.2,'sawtooth',.035]}[type]||[900,900,.06,'sine',.05];
  const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);o.type=P[3];
  o.frequency.setValueAtTime(P[0],t);o.frequency.exponentialRampToValueAtTime(P[1],t+P[2]);
  g.gain.setValueAtTime(P[4],t);g.gain.exponentialRampToValueAtTime(.0001,t+P[2]+.05);o.start(t);o.stop(t+P[2]+.06)}catch(e){}}
$('sfxb').onclick=()=>{sfx=!sfx;$('sfxb').textContent='Sounds: '+(sfx?'on':'off');snd('ok')};
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button,select,.subj,.file'))snd('tap')});
$('books').addEventListener('click',()=>snd('open'));
let sampleFn=null,askFile=null,askCtl=null;const TXT={};
(async()=>{try{sampleFn=window.claude?await window.claude.use('sample'):null}catch(e){}$('mAsk').hidden=!sampleFn})();
const SS_AI_ENDPOINT='https://study-self-ai.akhil0704yadav.workers.dev';
let ssAiConsent=false,ssAiBusy=false;
document.querySelectorAll('.ss-ai-prompt').forEach(btn=>btn.addEventListener('click',()=>{
  const input=$('ssAiQuestion'),out=$('ssAiAnswer');
  if(input){input.value=btn.getAttribute('data-ai-prompt')||'';input.focus()}
  if(out)out.textContent='Prompt added. Nothing is sent until you tap Ask assistant and confirm.';
}));
const ssAiAsk=$('ssAiAsk'),ssAiStatus=$('ssAiStatus');
if(ssAiAsk){
  ssAiAsk.disabled=false;
  if(ssAiStatus)ssAiStatus.textContent='FREE AI CONNECTED';
  ssAiAsk.addEventListener('click',async()=>{
    if(ssAiBusy)return;
    const input=$('ssAiQuestion'),out=$('ssAiAnswer'),question=input?input.value.trim():'';
    if(!question){if(out)out.textContent='Type a question first.';if(input)input.focus();return}
    if(question.length>1200){if(out)out.textContent='Please keep your question under 1,200 characters.';return}
    if(!ssAiConsent){
      const ok=confirm('Your typed question will be sent to Cloudflare Workers AI to generate an answer. No PDFs are sent. Do not include your name, contact details, passwords, or other private information. Continue?');
      if(!ok)return;
      ssAiConsent=true;
    }
    ssAiBusy=true;ssAiAsk.disabled=true;ssAiAsk.textContent='Thinking…';
    if(out)out.textContent='Connecting to the free AI service…';
    try{
      const response=await fetch(SS_AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question})});
      let data={};try{data=await response.json()}catch(e){}
      if(!response.ok)throw new Error(data.error||('AI service returned '+response.status+'.'));
      if(!data||typeof data.answer!=='string'||!data.answer.trim())throw new Error('The AI service returned an empty answer. Please try again.');
      if(out)out.textContent=data.answer.trim();
    }catch(error){
      if(out)out.textContent=(error&&error.message)||'Could not reach the AI service. Check your connection and try again.';
    }finally{
      ssAiBusy=false;ssAiAsk.disabled=false;ssAiAsk.textContent='Ask assistant';
    }
  });
}

async function pdfText(f,prog){if(TXT[f.id])return TXT[f.id];if(!curDoc)throw new Error('closed');const doc=curDoc,out=[];
  for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i),c=await p.getTextContent();out.push(c.items.map(x=>x.str).join(' ').replace(/\s+/g,' ').trim());if(prog&&i%5===0)prog(i,doc.numPages)}
  TXT[f.id]=out;return out}
function pickCtx(pages,q,mode){const MAX=22000,total=pages.reduce((a,t)=>a+t.length,0);
  if(total<=MAX)return pages.map((t,i)=>t?'[Page '+(i+1)+'] '+t:'').filter(Boolean).join('\n\n');
  let idx=[];
  if(mode==='q'){const w=[...new Set(q.toLowerCase().split(/\W+/).filter(x=>x.length>3))];
    idx=pages.map((t,i)=>{const l=t.toLowerCase();let s=0;for(const k of w)s+=Math.min(l.split(k).length-1,5);return[s,i]}).sort((a,b)=>b[0]-a[0]).filter(x=>x[0]>0).map(x=>x[1])}
  if(!idx.length){const step=Math.max(1,Math.floor(pages.length/16));for(let i=0;i<pages.length;i+=step)idx.push(i)}
  let used=0;const keep=[];for(const i of idx){const t=pages[i].slice(0,2500);if(!t)continue;if(used+t.length>MAX)break;used+=t.length;keep.push(i)}
  keep.sort((a,b)=>a-b);return keep.map(i=>'[Page '+(i+1)+'] '+pages[i].slice(0,2500)).join('\n\n')}
async function ask(q,mode){
  if(!sampleFn||!askFile)return;const out=$('askOut');$('askp').classList.add('on');out.textContent='Reading the PDF...';
  let pages;try{pages=await pdfText(askFile,(i,n)=>{out.textContent='Reading page '+i+' of '+n+'...'})}catch(e){out.textContent='Could not read this PDF.';return}
  if(!pages.some(t=>t)){out.textContent='This PDF has no selectable text (it may be a scan), so I cannot read it.';return}
  const prompt='You are a study assistant helping a college student. Use only the PDF excerpts below, which are labelled with page numbers. Cite pages like (p. 4). If the answer is not in the excerpts, say so plainly instead of guessing. Keep the answer clear and concise.\n\nPDF title: '+askFile.name+'\n\nExcerpts:\n'+pickCtx(pages,q,mode)+'\n\nTask: '+q;
  askCtl=new AbortController();$('askStop').hidden=false;$('askGo').disabled=true;out.textContent='Thinking...';
  try{const r=await sampleFn(prompt,{signal:askCtl.signal,cache:false,onText:({text})=>{out.textContent=text}});out.textContent=r.text;speak(r.text.slice(0,600));snd('ok')}
  catch(e){const c=e&&e.code;if(c==='aborted'||(e&&e.name==='AbortError'))out.textContent=(e.text||out.textContent)+'\n(stopped)';else out.textContent=c==='not_granted'?'Permission needed. Allow Claude when asked, then try again.':c==='rate_limited'?'Too many requests. Wait a moment and try again.':'Could not get an answer ('+(c||'error')+').'}
  finally{$('askStop').hidden=true;$('askGo').disabled=false;askCtl=null}}
$('mAsk').onclick=()=>{$('askp').classList.toggle('on');if($('askp').classList.contains('on'))$('askQ').focus()};
$('askp').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)ask(b.dataset.q,'s')});
$('askGo').onclick=()=>{const v=$('askQ').value.trim();if(v){ask(v,'q');$('askQ').value=''}};
$('askQ').addEventListener('keydown',e=>{if(e.key==='Enter')$('askGo').click()});
$('askStop').onclick=()=>{if(askCtl)askCtl.abort()};
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const PT=[[9,0,9,50],[9,50,10,40],[10,40,11,30],[11,30,12,20],[13,10,14,0],[14,0,14,50],[14,50,15,40],[15,40,16,30]];
const CRS={FEE:['Electrical Engineering','AEE101','Prof. Khushboo Arora'],CLA:['Calculus & Linear Algebra','AAS103D','Dr. D K Sharma'],PL:['Programming Languages','ACS101','Prof. Shalu Mall'],AI:['AI & Prompt Engineering','AAI101','Prof. Rakesh Tanwar'],IKS:['Indian Knowledge System','AAS104','Dr. Neha Verma'],QP:['Quantum Physics','AAS102E','Dr. Shradha Gupta'],APL:['Applied Physics Lab','AAS151','Dr. Shradha Gupta'],EEL:['Electrical Engineering Lab','AEE151A','Prof. Khushboo Arora'],LL:['Language Lab','AAS153','Dr. Sheetal Chandra'],CED:['Engineering Drawing Lab','ACE151','Dr. Sachin Rana']};
const RAW=[[1,1,1,'FEE','1F-35',0,'Lecture'],[1,2,2,'CLA','1F-35',0,'Lecture'],[1,3,3,'CLA','1F-35',1,'Tutorial'],[1,3,4,'PL','6F-03',2,'Tutorial'],[1,4,4,'FEE','1F-35',1,'Tutorial'],[1,5,5,'AI','LGDB 4',0,'Lecture'],[1,6,6,'CLA','1F-35',0,'Lecture'],[1,7,7,'IKS','1F-35',0,'Lecture'],[1,8,8,'PL','1F-35',0,'Lecture'],
[2,1,1,'CLA','1F-35',0,'Lecture'],[2,2,2,'PL','1F-35',0,'Lecture'],[2,3,3,'FEE','1F-35',0,'Lecture'],[2,4,4,'AI','LGDB 5',0,'Lecture'],[2,5,6,'QP','LGDB 5',0,'Lecture'],[2,7,8,'CED','1F-29',1,'Lab'],[2,7,8,'LL','2F-20',2,'Lab'],
[3,1,2,'APL','1F-10',1,'Lab'],[3,1,1,'CLA','1F-35',2,'Tutorial'],[3,2,2,'FEE','1F-35',2,'Tutorial'],[3,3,3,'PL','1F-35',0,'Lecture'],[3,4,4,'AI','LGDB 5',0,'Lecture'],[3,5,6,'QP','LGDB 5',0,'Lecture'],[3,7,7,'FEE','1F-35',0,'Lecture'],[3,8,8,'CLA','1F-35',0,'Lecture'],
[4,1,2,'EEL','3F-10',1,'Lab'],[4,1,2,'APL','1F-10',2,'Lab'],[4,3,3,'IKS','1F-35',0,'Lecture'],[4,4,4,'QP','LGDB 5',0,'Lecture'],[4,5,5,'CLA','1F-01',0,'Lecture'],[4,6,6,'CLA','1F-01',0,'Lecture'],[4,7,8,'PL','6F-10',1,'Tutorial'],[4,7,8,'EEL','3F-10',2,'Lab'],
[5,1,2,'LL','2F-20',1,'Lab'],[5,1,2,'CED','1F-29',2,'Lab'],[5,3,3,'FEE','1F-35',0,'Lecture'],[5,4,4,'CLA','1F-35',0,'Lecture'],[5,5,5,'IKS','1F-35',0,'Lecture'],[5,6,6,'PL','1F-35',0,'Lecture'],[5,7,8,'QP','LGDB 5',0,'Lecture'],
[6,1,1,'AI','LGDB 4',0,'Lecture'],[6,2,2,'FEE','1F-35',0,'Lecture'],[6,3,3,'PL','1F-35',0,'Lecture'],[6,4,4,'CLA','1F-35',0,'Lecture']];
const TT=RAW.map(([d,a,b,k,r,g,kind])=>({d,k,r,g,kind,s:PT[a-1][0]*60+PT[a-1][1],e:PT[b-1][2]*60+PT[b-1][3]}));
const KW={FEE:['electrical'],CLA:['calculus','algebra','math'],PL:['program','coding'],AI:['prompt','intro to ai','ai '],IKS:['indian','iks'],QP:['quantum','physics'],APL:['applied physics'],EEL:['electrical lab','electrical engineering lab'],LL:['language'],CED:['drawing']};
const LAB=['APL','EEL','LL','CED'];
let grpSel=0,selDay=0,liveSid=null;try{grpSel=+localStorage.getItem('ss-grp')||0}catch(e){}
const SM=()=>{try{return JSON.parse(localStorage.getItem('ss-map')||'{}')}catch(e){return{}}};
const t12=m=>{let h=Math.floor(m/60);const mm=m%60,ap=h>=12?'pm':'am';h=h%12||12;return h+':'+String(mm).padStart(2,'0')+ap};
function subjFor(k){const m=SM()[k],hit=m&&subjects.find(x=>x.id===m);if(hit)return hit;
  return subjects.find(x=>{const n=x.name.toLowerCase()+' ';if(!LAB.includes(k)&&/lab/.test(n))return false;return KW[k].some(w=>n.includes(w))})||null}
function dayList(d){return TT.filter(c=>c.d===d&&(!grpSel||c.g===0||c.g===grpSel)).sort((a,b)=>a.s-b.s||a.g-b.g)}
function nowNext(){const d=new Date(),dn=d.getDay(),mn=d.getHours()*60+d.getMinutes(),L=dn?dayList(dn):[];
  const cur=L.find(c=>c.s<=mn&&mn<c.e),nx=L.find(c=>c.s>mn);
  if(cur||nx)return{cur,nx,mn,dn};
  for(let i=1;i<=7;i++){const nd=(dn+i)%7;if(!nd)continue;const l=dayList(nd);if(l.length)return{cur:null,nx:l[0],day:nd,later:true,mn,dn}}
  return{cur:null,nx:null,mn,dn}}
function nextSpeech(){const n=nowNext(),nm=c=>CRS[c.k][0]+' '+c.kind.toLowerCase(),gl=c=>c.g?' (Group '+c.g+')':'';
  if(n.cur)return 'Now: '+nm(n.cur)+gl(n.cur)+' in '+n.cur.r+', until '+t12(n.cur.e)+', with '+CRS[n.cur.k][2]+'.';
  if(!n.nx)return 'No classes scheduled.';
  const when=n.later?DAYS[n.day]+' at '+t12(n.nx.s):'at '+t12(n.nx.s)+', in '+(n.nx.s-n.mn)+' minutes';
  return 'Next: '+nm(n.nx)+gl(n.nx)+' '+when+', room '+n.nx.r+', with '+CRS[n.nx.k][2]+'.'}
function renderSched(){const el=$('today');if(!el)return;
  const dn=new Date().getDay();if(!selDay)selDay=dn||1;
  $('days').innerHTML=[1,2,3,4,5,6].map(d=>`<button class='btn sm ${d===selDay?'on':''}' data-d='${d}'>${DAYS[d].slice(0,3)}</button>`).join('');
  $('grp').value=String(grpSel);
  const n=nowNext(),mn=n.mn,L=dayList(selDay),isT=selDay===dn;
  $('now').innerHTML='<b>'+esc(nextSpeech())+'</b>';
  el.innerHTML=L.length?L.map(c=>{const s=subjFor(c.k),live=isT&&c.s<=mn&&mn<c.e,nxt=isT&&!live&&n.nx===c;
    return `<div class='cls ${live?'cur':''}${nxt?' nx':''}'><span class='tm'>${t12(c.s)}<br>${t12(c.e)}</span><span class='nm2'>${esc(CRS[c.k][0])} <small style='display:inline'>${c.kind}${c.g?' - Group '+c.g:''}</small></span><small>${esc(c.r)} - ${esc(CRS[c.k][2])}${s?` - <a href='#' data-os='${s.id}'>Open materials</a>`:''}</small></div>`}).join(''):'<div class="meta">No classes this day.</div>';
  const lv=n.cur||(n.nx&&!n.later&&n.nx.s-mn<=10?n.nx:null),ns=lv?subjFor(lv.k):null,id=ns?ns.id:null;
  if(id!==liveSid){liveSid=id;renderBooks()}}
$('schedCard').addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(d){selDay=+d.dataset.d;renderSched();return}
  const o=e.target.closest('[data-os]');if(o){e.preventDefault();cur=o.dataset.os;q='';render();const s=subjects.find(x=>x.id===cur);say('Opening '+(s?s.name:'subject')+'.');$('main').scrollIntoView({behavior:'smooth',block:'start'})}});
$('grp').onchange=e=>{grpSel=+e.target.value;try{localStorage.setItem('ss-grp',grpSel)}catch(x){}renderSched()};
$('mk').onclick=()=>{let n=0;const map=SM();
  Object.keys(CRS).forEach((k,i)=>{if(subjFor(k))return;const s={id:uid(),name:CRS[k][0],color:COLORS[i%COLORS.length],sem:'Sem 1'};subjects.push(s);put('subjects',s);map[k]=s.id;n++});
  try{localStorage.setItem('ss-map',JSON.stringify(map))}catch(e){}
  if(!cur&&subjects[0])cur=subjects[0].id;render();say(n?'Created '+n+' class subjects from your timetable.':'Your class subjects are already set up.')};
setInterval(renderSched,30000);
say('Online. Tap the box, tap your keyboard mic, and speak. Type help for commands.');
(async()=>{
  db=await open();protect();
  if(db){subjects=await all('subjects');files=await all('files')}else useMem=true;
  subjects.sort((a,b)=>a.name.localeCompare(b.name));
  cur=subjects[0]?subjects[0].id:null;render();
})();

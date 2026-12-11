(function(){
if(window.top!==window.self){document.documentElement.style.display='none'}
const g=document.getElementById('getStarted');
if(g)g.addEventListener('click',()=>{const t=document.getElementById('appstart');if(t)t.scrollIntoView({behavior:'smooth'})});
})();

(function(){
const KEY='ss-deadlines';let L=[];
try{L=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(L))}catch(e){}};
const host=document.getElementById('sched');if(!host)return;
const box=document.createElement('details');box.className='tools';box.open=true;
box.innerHTML='<summary>Deadlines &amp; exams</summary><div class="con"><div class="add"><input id="dlT" type="text" placeholder="e.g. Physics lab file" aria-label="Task"><input id="dlD" type="date" aria-label="Due date"><button class="btn pri" id="dlA">Add</button></div><div id="dlL" style="display:grid;gap:6px"></div></div>';
host.after(box);
const days=d=>{const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(d+'T00:00:00')-t)/864e5)};
function draw(){const el=document.getElementById('dlL');el.textContent='';
  L.sort((a,b)=>a.d.localeCompare(b.d));
  if(!L.length){const m=document.createElement('div');m.className='meta';m.textContent='No deadlines yet. Add an exam or assignment.';el.appendChild(m);return}
  L.forEach((x,i)=>{const n=days(x.d),r=document.createElement('div');r.className='row';r.style.justifyContent='space-between';
    const t=document.createElement('span');t.textContent=x.t;
    const b=document.createElement('b');b.textContent=n<0?Math.abs(n)+'d overdue':n===0?'Today':n===1?'Tomorrow':n+' days';
    if(n<=1)b.style.color='var(--danger)';
    const del=document.createElement('button');del.className='btn sm del';del.textContent='Done';del.setAttribute('aria-label','Remove '+x.t);
    del.onclick=()=>{L.splice(i,1);save();draw()};
    const right=document.createElement('span');right.className='row';right.append(b,del);r.append(t,right);el.appendChild(r)})}
document.getElementById('dlA').onclick=()=>{const t=document.getElementById('dlT'),d=document.getElementById('dlD');
  if(!t.value.trim()||!d.value)return;L.push({t:t.value.trim().slice(0,80),d:d.value});save();t.value='';d.value='';draw()};
draw();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();

/* Install app button */
(function(){
const cta=document.querySelector('.lcta');if(!cta)return;
if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
let ev=null;
const b=document.createElement('button');b.className='btn';b.textContent='Install app';b.style.marginLeft='8px';
const hint=document.createElement('div');hint.className='meta';hint.style.marginTop='10px';hint.setAttribute('aria-live','polite');
cta.append(b,hint);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});
window.addEventListener('appinstalled',()=>{b.remove();hint.textContent='Installed! Open Study Shelf from your home screen.'});
b.onclick=async()=>{
  if(ev){ev.prompt();try{await ev.userChoice}catch(e){}ev=null;return}
  hint.textContent='Tap the \u22EE menu in Chrome, then choose "Add to Home screen" or "Install app". (On iPhone: Share, then Add to Home Screen.)'};
})();

(function(){
const host=document.getElementById('dlL');const anchor=(host&&host.closest('details'))||document.getElementById('sched');
if(!anchor)return;
const box=document.createElement('details');box.className='tools';
box.innerHTML='<summary>Student tools</summary><div class="con"><select id="tsel" aria-label="Choose tool"><option value="sg">SGPA / CGPA calculator</option><option value="at">Attendance calculator</option><option value="mk">Marks target planner</option><option value="pd">Scratchpad</option></select><div id="tbox" style="display:grid;gap:8px"></div></div>';
anchor.after(box);
const $=id=>document.getElementById(id),tb=$('tbox');
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:NaN};
function inp(id,ph,val){const i=document.createElement('input');i.type='number';i.id=id;i.placeholder=ph;i.setAttribute('aria-label',ph);i.inputMode='decimal';i.min='0';i.step='any';if(val!=null)i.value=val;i.style.minWidth='0';return i}
function out(){const d=document.createElement('div');d.className='meta';d.setAttribute('aria-live','polite');d.style.fontWeight='700';return d}
function btn(t,f,pri){const b=document.createElement('button');b.className='btn'+(pri?' pri':'');b.textContent=t;b.onclick=f;return b}
function row(...els){const r=document.createElement('div');r.className='add';els.forEach(e=>r.appendChild(e));return r}
function note(t){const d=document.createElement('div');d.className='meta';d.textContent=t;return d}
const T={
sg(){const rows=document.createElement('div');rows.style.display='grid';rows.style.gap='6px';
  const add=()=>{const r=row(inp('','Credits'),inp('','Grade point (0-10)'));rows.appendChild(r)};add();add();add();
  const o=out();
  const calc=btn('Calculate SGPA',()=>{
    let c=0,p=0,invalid=false;
    rows.querySelectorAll('.add').forEach(r=>{
      const [a,b]=r.querySelectorAll('input'),cr=num(a.value),g=num(b.value);
      if(!(cr>0&&Number.isFinite(cr)&&g>=0&&g<=10&&Number.isFinite(g)))invalid=true;
      else{c+=cr;p+=cr*g}
    });
    if(invalid||!c){o.textContent='Complete every subject row with credits above 0 and grade points from 0 to 10.';return}
    window._ssg={c,s:p/c};o.textContent='SGPA: '+(p/c).toFixed(2)+'  ('+c+' credits)'
  },true);
  const pc=inp('pc','Credits done so far'),pg=inp('pg','CGPA so far'),o2=out();
  const cg=btn('Update CGPA',()=>{const s=window._ssg,a=num(pc.value),b=num(pg.value);if(!s){o2.textContent='Calculate SGPA first.';return}
    if(!(a>=0&&b>=0&&b<=10)){o2.textContent='Enter credits and CGPA so far.';return}o2.textContent='New CGPA: '+((a*b+s.c*s.s)/(a+s.c)).toFixed(2)});
  const m=inp('mul','Multiplier',10),o3=out();
  const pcb=btn('CGPA to %',()=>{const s=window._ssg,b=num(pg.value),k=num(m.value);const v=(s&&!isNaN(b)?b:(s?s.s:b));if(!(v>=0&&k>0)){o3.textContent='Enter a CGPA first.';return}o3.textContent='Percentage: '+(v*k).toFixed(1)+'%'});
  return [rows,btn('+ Add subject',add),calc,o,note('Add this semester to your overall CGPA:'),row(pc,pg),cg,o2,note('Percentage multiplier differs by university. Check your rule.'),row(m,pcb),o3]},
at(){const a=inp('a','Classes attended'),t=inp('t','Total classes held'),r=inp('r','Required %',75),o=out();
  const c=btn('Check',()=>{const x=num(a.value),y=num(t.value),q=num(r.value);if(!(y>0&&x>=0&&x<=y&&q>0&&q<100)){o.textContent='Check your numbers.';return}
    const p=100*x/y;let s='Attendance: '+p.toFixed(1)+'%. ';
    if(p>=q){s+='You can miss '+Math.floor(100*x/q-y)+' more class(es) and stay at '+q+'%.'}else{s+='Attend the next '+Math.ceil((q*y-100*x)/(100-q))+' class(es) in a row to reach '+q+'%.'}o.textContent=s},true);
  return [row(a,t),row(r),c,o]},
mk(){const g=inp('g','Marks scored so far'),d=inp('d','Max marks of those'),m=inp('m','Max marks remaining'),p=inp('p','Target %',75),o=out();
  const c=btn('Calculate',()=>{const s=num(g.value),dn=num(d.value),rm=num(m.value),tg=num(p.value);if(!(s>=0&&dn>0&&rm>0&&tg>0&&s<=dn)){o.textContent='Check your numbers.';return}
    const need=tg*(dn+rm)/100-s;o.textContent=need<=0?'You have already reached '+tg+'%.':need>rm?'Not possible: you would need '+need.toFixed(1)+' out of '+rm+'.':'You need '+need.toFixed(1)+' out of '+rm+' ('+(100*need/rm).toFixed(0)+'%).'},true);
  return [row(g,d),row(m,p),c,o]},
pd(){const x=document.createElement('textarea');x.rows=7;x.placeholder='Quick notes, formulas, reminders...';x.setAttribute('aria-label','Scratchpad');x.style.cssText='width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:inherit';
  try{x.value=localStorage.getItem('ss-pad')||''}catch(e){}x.oninput=()=>{try{localStorage.setItem('ss-pad',x.value)}catch(e){}};return [x,note('Saved automatically in this browser.')]}};
function show(){tb.textContent='';T[$('tsel').value]().forEach(e=>tb.appendChild(e))}
$('tsel').onchange=show;show();
})();

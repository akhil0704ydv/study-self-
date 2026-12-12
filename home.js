(function(){
const TOOLS=[
 {n:'Merge PDFs',d:'Join several PDFs into one',k:'combine join',s:'PDF tools',id:'psel',v:'mg'},
 {n:'Edit PDF',d:'Add text, draw, highlight',k:'annotate sign fill mark',s:'Edit PDF'},
 {n:'Images to PDF',d:'Turn photos of notes into a PDF',k:'jpg png photo scan camera',s:'PDF tools',id:'psel',v:'im'},
 {n:'Extract or delete pages',d:'Keep or remove pages by number',k:'split remove cut',s:'PDF tools',id:'psel',v:'pg'},
 {n:'Compress PDF',d:'Make a PDF file smaller',k:'reduce size shrink email upload',s:'More tools',id:'msel',v:'pc'},
 {n:'SGPA and CGPA',d:'Work out your grades',k:'gpa result marks credits percentage',s:'Student tools',id:'tsel',v:'sg'},
 {n:'Attendance',d:'How many classes you can miss',k:'75 percent bunk shortage',s:'Student tools',id:'tsel',v:'at'},
 {n:'Compress or convert image',d:'Make photos smaller, change format',k:'resize jpg png webp reduce size',s:'More tools',id:'msel',v:'im'},
 {n:'PDF to images',d:'Save PDF pages as PNG',k:'jpg picture convert',s:'More tools',id:'msel',v:'p2i'},
 {n:'Word counter',d:'Words, characters, reading time',k:'text count essay length',s:'More tools',id:'msel',v:'wc'},
 {n:'Unit converter',d:'Length, mass, temperature, data',k:'convert km miles kg celsius',s:'More tools',id:'msel',v:'un'},
 {n:'QR code',d:'Make a QR for a link or text',k:'link url scan share portfolio',s:'More tools',id:'msel',v:'qr'},
 {n:'Deadlines and exams',d:'Countdown to what is due',k:'assignment due submission date',s:'Deadlines & exams'},
 {n:'Focus timer',d:'Study in timed sessions',k:'pomodoro study session',s:'Focus timer'},
 {n:'Rotate pages',d:'Fix sideways scans',k:'turn flip scan',s:'PDF tools',id:'psel',v:'rt'},
 {n:'Text to PDF',d:'Type notes and save as a PDF',k:'write document',s:'PDF tools',id:'psel',v:'tx'},
 {n:'PDF to text',d:'Copy the text out of a PDF',k:'extract words ocr',s:'More tools',id:'msel',v:'p2t'},
 {n:'Page numbers and watermark',d:'Stamp pages of a PDF',k:'number stamp mark',s:'More tools',id:'msel',v:'pn'},
 {n:'Marks target',d:'Marks needed to reach a goal',k:'internal exam score',s:'Student tools',id:'tsel',v:'mk'},
 {n:'Scratchpad',d:'Quick notes and formulas',k:'notes memo',s:'Student tools',id:'tsel',v:'pd'},
 {n:'Text cleaner',d:'Change case, sort, remove duplicates',k:'uppercase lowercase lines sort',s:'More tools',id:'msel',v:'tc'},
 {n:'JSON formatter',d:'Format and check JSON',k:'validate minify code',s:'More tools',id:'msel',v:'js'},
 {n:'Base64',d:'Encode and decode text',k:'encode decode',s:'More tools',id:'msel',v:'b6'},
 {n:'Hash generator',d:'SHA-256, SHA-1 and SHA-512',k:'checksum sha md5 security',s:'More tools',id:'msel',v:'hs'},
 {n:'Password generator',d:'Strong random passwords',k:'secure random security',s:'More tools',id:'msel',v:'pw'}];
let all=false;
let P=[];try{P=JSON.parse(localStorage.getItem('ss-pins')||'[]')}catch(e){}
const savePins=()=>{try{localStorage.setItem('ss-pins',JSON.stringify(P))}catch(e){}};
const host=document.getElementById('appstart');if(!host)return;
const sec=document.createElement('section');sec.className='launch';sec.setAttribute('aria-label','Tools');
sec.innerHTML='<h2>Tools</h2><input id="tq" type="search" placeholder="Search tools: merge, cgpa, attendance" aria-label="Search tools" autocomplete="off"><div class="tl" id="tl"></div>';
host.before(sec);
const list=document.getElementById('tl'),q=document.getElementById('tq');
function go(t){const d=[...document.querySelectorAll('details.tools')].find(x=>{const m=x.querySelector('summary');return m&&m.textContent.trim()===t.s});if(!d)return;
  d.open=true;if(t.id){const s=document.getElementById(t.id);if(s){s.value=t.v;s.dispatchEvent(new Event('change'))}}
  d.scrollIntoView({behavior:'smooth',block:'start'})}
function draw(){const w=q.value.trim().toLowerCase();list.textContent='';
  let r=TOOLS.filter(t=>!w||(t.n+' '+t.d+' '+t.k).toLowerCase().includes(w));
  const tot=r.length;if(!w){r=r.slice().sort((a,b)=>P.includes(b.n)-P.includes(a.n));if(!all)r=r.slice(0,12)}
  if(!r.length){const m=document.createElement('div');m.className='meta';m.textContent='No tool matches that. Try merge, rotate, cgpa or attendance.';list.appendChild(m);return}
  r.forEach(t=>{const row=document.createElement('div');row.className='tool';
    const b=document.createElement('button');b.className='tgo';const n=document.createElement('b');n.textContent=t.n;const d=document.createElement('span');d.textContent=t.d;b.append(n,d);b.onclick=()=>go(t);
    const p=document.createElement('button'),on=P.includes(t.n);p.className='tpin';p.textContent=on?'\u2605':'\u2606';p.setAttribute('aria-pressed',on);p.setAttribute('aria-label',(on?'Unpin ':'Pin ')+t.n);
    p.onclick=()=>{P=on?P.filter(x=>x!==t.n):P.concat(t.n);savePins();draw()};
    row.append(b,p);list.appendChild(row)});
  if(!w){const m=document.createElement('button');m.className='btn sm';m.style.gridColumn='1/-1';m.textContent=all?'Show fewer tools':'Show all '+tot+' tools';m.onclick=()=>{all=!all;draw()};list.appendChild(m)}}
q.addEventListener('input',draw);draw();
})();

(function(){
const a=(document.getElementById('psel')&&document.getElementById('psel').closest('details'))||document.getElementById('sched');if(!a)return;
const box=document.createElement('details');box.className='tools';
box.innerHTML='<summary>Edit PDF</summary><div class="con"><label class="meta">Choose a PDF to edit:<input type="file" id="epf" accept="application/pdf,.pdf" style="display:block;margin-top:4px;max-width:100%"></label><div id="epc" style="display:none;gap:8px"><div class="row" style="justify-content:space-between"><button class="btn sm" id="epp">Prev</button><b id="epn">1 / 1</b><button class="btn sm" id="epx">Next</button></div><div class="add"><select id="ept" aria-label="Tool"><option value="text">Add text</option><option value="pen">Draw</option><option value="hl">Highlight</option><option value="wo">White-out box</option></select><select id="epcol" aria-label="Colour"><option value="#000000">Black</option><option value="#dc2626">Red</option><option value="#2563eb">Blue</option><option value="#16a34a">Green</option><option value="#facc15">Yellow</option></select></div><div class="add"><input id="eptx" type="text" placeholder="Text to add, then tap the page" aria-label="Text"><input id="epsz" type="number" value="16" min="6" max="72" aria-label="Text size" style="max-width:72px"></div><div id="epw" style="position:relative;width:100%;overflow:hidden;border:1px solid var(--line);border-radius:8px;background:#fff"><canvas id="epcv" style="display:block"></canvas><canvas id="epov" style="position:absolute;left:0;top:0;touch-action:none"></canvas></div><div class="row"><button class="btn sm" id="epu">Undo</button><button class="btn pri" id="eps">Save PDF</button></div><div class="meta" id="epst" aria-live="polite" style="font-weight:700"></div><div class="meta">White-out only covers content visually. The original text stays inside the file, so do not use it to hide private data.</div></div></div>';
a.after(box);
const $=id=>document.getElementById(id),C=$('epc'),W=$('epw'),cv=$('epcv'),ov=$('epov');
let doc=null,bytes=null,n=1,N=1,A={},cur=null,st0=null,tok=0;
const say=t=>{$('epst').textContent=t};
const dpr=()=>window.devicePixelRatio||1;
const col=()=>$('epcol').value;
const rgb=h=>PDFLib.rgb(parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255);
const clean=s=>s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g,'?');
async function draw(){const my=++tok,pg=await doc.getPage(n),v1=pg.getViewport({scale:1}),w=Math.max(200,W.clientWidth||320),s=A[n]?A[n].s:w/v1.width,vp=pg.getViewport({scale:s}),r=dpr();
  A[n]=A[n]||{s,ops:[]};
  [cv,ov].forEach(c=>{c.width=vp.width*r;c.height=vp.height*r;c.style.width=vp.width+'px';c.style.height=vp.height+'px'});
  W.style.height=vp.height+'px';
  await pg.render({canvasContext:cv.getContext('2d'),viewport:vp,transform:r!==1?[r,0,0,r,0,0]:null}).promise;
  if(my!==tok)return;over();$('epn').textContent=n+' / '+N;$('epp').disabled=n<=1;$('epx').disabled=n>=N}
function over(){const c=ov.getContext('2d');c.setTransform(dpr(),0,0,dpr(),0,0);c.clearRect(0,0,ov.width,ov.height);
  (A[n]?A[n].ops:[]).concat(cur?[cur]:[]).forEach(o=>{
    if(o.t==='text'){c.font=o.z+'px Helvetica,Arial,sans-serif';c.fillStyle=o.c;c.textBaseline='top';c.fillText(o.str,o.x,o.y)}
    else if(o.t==='pen'){c.strokeStyle=o.c;c.lineWidth=2.5;c.lineCap='round';c.lineJoin='round';c.beginPath();o.p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}
    else{c.globalAlpha=o.t==='hl'?.35:1;c.fillStyle=o.t==='hl'?o.c:'#fff';c.fillRect(o.x,o.y,o.w,o.h);c.globalAlpha=1}})}
const pt=e=>{const b=ov.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
ov.onpointerdown=e=>{if(!doc||!A[n])return;e.preventDefault();const q=pt(e),t=$('ept').value;
  if(t==='text'){const s=$('eptx').value.trim();if(!s){say('Type the text above first, then tap the page.');return}A[n].ops.push({t:'text',x:q[0],y:q[1],z:+$('epsz').value||16,c:col(),str:s});say('');over();return}
  try{ov.setPointerCapture(e.pointerId)}catch(x){}st0=q;cur=t==='pen'?{t:'pen',c:col(),p:[q]}:{t:t,c:col(),x:q[0],y:q[1],w:0,h:0}};
ov.onpointermove=e=>{if(!cur)return;const q=pt(e);if(cur.t==='pen')cur.p.push(q);else{cur.x=Math.min(st0[0],q[0]);cur.y=Math.min(st0[1],q[1]);cur.w=Math.abs(q[0]-st0[0]);cur.h=Math.abs(q[1]-st0[1])}over()};
ov.onpointerup=ov.onpointercancel=()=>{if(!cur)return;if(cur.t==='pen'?cur.p.length>1:(cur.w>2&&cur.h>2))A[n].ops.push(cur);cur=null;over()};
$('epu').onclick=()=>{if(A[n]&&A[n].ops.length){A[n].ops.pop();over()}};
$('epp').onclick=()=>{if(n>1){n--;draw()}};$('epx').onclick=()=>{if(n<N){n++;draw()}};
$('epf').onchange=async e=>{const f=e.target.files[0];if(!f)return;say('Opening...');
  try{if(!window.pdfjsLib)throw new Error('viewer not loaded');if(!pdfjsLib.GlobalWorkerOptions.workerSrc)pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    bytes=await f.arrayBuffer();doc=await pdfjsLib.getDocument({data:new Uint8Array(bytes.slice(0))}).promise;N=doc.numPages;n=1;A={};cur=null;C.style.display='grid';say('');await draw()}
  catch(x){doc=null;C.style.display='none';say('Could not open this PDF (it may be locked or damaged).')}};
$('eps').onclick=async()=>{if(!doc)return;if(!window.PDFLib){say('PDF engine not loaded. Check internet and reload.');return}
  const b=$('eps');b.disabled=true;
  try{const d=await PDFLib.PDFDocument.load(bytes),f=await d.embedFont(PDFLib.StandardFonts.Helvetica),pages=d.getPages();let cnt=0;
    for(const k of Object.keys(A)){const ops=A[k].ops;if(!ops.length)continue;const s=A[k].s,vp=(await doc.getPage(+k)).getViewport({scale:s}),pp=pages[k-1],P=(x,y)=>vp.convertToPdfPoint(x,y);
      for(const o of ops){cnt++;const c=rgb(o.c);
        if(o.t==='text'){const q=P(o.x,o.y+o.z*.85);pp.drawText(clean(o.str),{x:q[0],y:q[1],size:o.z/s,font:f,color:c})}
        else if(o.t==='pen'){for(let i=1;i<o.p.length;i++){const u=P(o.p[i-1][0],o.p[i-1][1]),v=P(o.p[i][0],o.p[i][1]);pp.drawLine({start:{x:u[0],y:u[1]},end:{x:v[0],y:v[1]},thickness:2.5/s,color:c})}}
        else{const u=P(o.x,o.y),v=P(o.x+o.w,o.y+o.h);pp.drawRectangle({x:Math.min(u[0],v[0]),y:Math.min(u[1],v[1]),width:Math.abs(v[0]-u[0]),height:Math.abs(v[1]-u[1]),color:o.t==='hl'?c:PDFLib.rgb(1,1,1),opacity:o.t==='hl'?.35:1})}}}
    if(!cnt){say('Nothing to save yet. Add text or draw first.');b.disabled=false;return}
    const out=await d.save();window.ssPdfResult($('epc'),out,'edited.pdf',$('epst'));say('Ready. Tap the download icon below.')}
  catch(x){say('Could not save: '+(x&&x.message?x.message:'error'))}b.disabled=false};
})();

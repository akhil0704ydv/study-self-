window.ssPdfResult=function(host,bytes,name,afterEl){
  const old=host.querySelector('.ssres');if(old){if(old._u)URL.revokeObjectURL(old._u);old.remove()}
  const u=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),r=document.createElement('div');
  r.className='ssres row';r._u=u;r.style.cssText='justify-content:space-between;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px 10px';
  const sz=bytes.length<1048576?Math.max(1,Math.round(bytes.length/1024))+' KB':(bytes.length/1048576).toFixed(1)+' MB';
  const t=document.createElement('span');t.textContent=name+' \u00B7 '+sz;
  const a=document.createElement('a');a.className='btn pri';a.href=u;a.download=name;a.setAttribute('aria-label','Download '+name);a.title='Download';
  a.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px';
  a.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/></svg>';
  r.append(t,a);if(afterEl)afterEl.after(r);else host.appendChild(r);return r};
(function(){
const anchor=(document.getElementById('tsel')&&document.getElementById('tsel').closest('details'))||document.getElementById('sched');
if(!anchor)return;
const box=document.createElement('details');box.className='tools';
box.innerHTML='<summary>PDF tools</summary><div class="con"><select id="psel" aria-label="Choose PDF tool"><option value="mg">Merge PDFs</option><option value="pg">Extract or delete pages</option><option value="rt">Rotate pages</option><option value="im">Images to PDF</option><option value="tx">Text to PDF</option></select><div id="pbox" style="display:grid;gap:8px"></div></div>';
anchor.after(box);
const $=id=>document.getElementById(id),pb=$('pbox');
const el=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
function fileIn(multi,accept,label){const w=el('label','meta');w.textContent=label;const i=el('input');i.type='file';i.accept=accept;i.multiple=!!multi;i.style.cssText='display:block;margin-top:4px;max-width:100%';w.appendChild(i);return [w,i]}
function btn(t,f){const b=el('button','btn pri');b.textContent=t;b.onclick=async()=>{b.disabled=true;try{await f()}catch(e){st.textContent='Something went wrong: '+(e&&e.message?e.message:'invalid file')}b.disabled=false};return b}
let st=el('div','meta');
const ok=()=>{if(!window.PDFLib){st.textContent='PDF engine not loaded. Check your internet and reload.';return false}return true};
const buf=f=>f.arrayBuffer();
function dl(bytes,name){window.ssPdfResult(pb,bytes,name)}
function range(s,n){
  const out=new Set();
  if(!Number.isInteger(n)||n<1||!s.trim())return null;
  for(const raw of s.split(',')){
    const part=raw.trim();
    const match=part.match(/^(\\d+)(?:\\s*-\\s*(\\d+))?$/);
    if(!match)return null;
    const first=Number(match[1]),last=match[2]?Number(match[2]):first;
    if(first<1||last<first||last>n)return null;
    for(let page=first;page<=last;page++)out.add(page-1);
  }
  return [...out].sort((a,b)=>a-b);
}
const T={
mg(){const [w,i]=fileIn(true,'application/pdf,.pdf','Choose 2 or more PDFs (they merge in the order selected):');
  return [w,btn('Merge and download',async()=>{if(!ok())return;if(i.files.length<2){st.textContent='Select at least 2 PDFs.';return}
    const out=await PDFLib.PDFDocument.create();for(const f of i.files){const d=await PDFLib.PDFDocument.load(await buf(f));(await out.copyPages(d,d.getPageIndices())).forEach(p=>out.addPage(p))}
    dl(await out.save(),'merged.pdf');st.textContent='Done: merged.pdf ('+out.getPageCount()+' pages).'}),st]},
pg(){const [w,i]=fileIn(false,'application/pdf,.pdf','Choose a PDF:');const r=el('input');r.type='text';r.placeholder='Pages, e.g. 1-3,5';r.setAttribute('aria-label','Pages');
  const m=el('select');m.setAttribute('aria-label','Mode');m.innerHTML='<option value="keep">Keep only these pages</option><option value="del">Delete these pages</option>';
  return [w,r,m,btn('Create new PDF',async()=>{if(!ok())return;if(!i.files[0]){st.textContent='Choose a PDF first.';return}
    const d=await PDFLib.PDFDocument.load(await buf(i.files[0])),n=d.getPageCount(),sel=range(r.value,n);if(!sel||!sel.length){st.textContent='Enter valid page ranges within 1 to '+n+' (for example, 1-3,5).';return}
    const keep=m.value==='keep'?sel:d.getPageIndices().filter(x=>!sel.includes(x));if(!keep.length){st.textContent='That would remove every page.';return}
    const out=await PDFLib.PDFDocument.create();(await out.copyPages(d,keep)).forEach(p=>out.addPage(p));
    dl(await out.save(),'pages.pdf');st.textContent='Done: pages.pdf ('+keep.length+' of '+n+' pages).'}),st]},
rt(){const [w,i]=fileIn(false,'application/pdf,.pdf','Choose a PDF:');const a=el('select');a.setAttribute('aria-label','Rotation');a.innerHTML='<option value="90">Rotate 90° right</option><option value="180">Rotate 180°</option><option value="270">Rotate 90° left</option>';
  return [w,a,btn('Rotate and download',async()=>{if(!ok())return;if(!i.files[0]){st.textContent='Choose a PDF first.';return}
    const d=await PDFLib.PDFDocument.load(await buf(i.files[0]));d.getPages().forEach(p=>p.setRotation(PDFLib.degrees((p.getRotation().angle+ +a.value)%360)));
    dl(await d.save(),'rotated.pdf');st.textContent='Done: rotated.pdf'}),st]},
im(){const [w,i]=fileIn(true,'image/jpeg,image/png','Choose JPG or PNG images (one per page, in order):');
  return [w,btn('Make PDF',async()=>{if(!ok())return;if(!i.files.length){st.textContent='Choose at least one image.';return}
    const out=await PDFLib.PDFDocument.create();let n=0;
    for(const f of i.files){if(f.type!=='image/png'&&f.type!=='image/jpeg'){throw new Error('Unsupported image type: '+(f.name||'selected file')+'. Choose JPG or PNG images only.')}const b=new Uint8Array(await buf(f));const im=f.type==='image/png'?await out.embedPng(b):await out.embedJpg(b);
      const W=595,H=842,M=24,s=Math.min((W-2*M)/im.width,(H-2*M)/im.height),w2=im.width*s,h2=im.height*s,p=out.addPage([W,H]);p.drawImage(im,{x:(W-w2)/2,y:(H-h2)/2,width:w2,height:h2});n++}
    if(!n){st.textContent='No usable images. Use JPG or PNG.';return}dl(await out.save(),'images.pdf');st.textContent='Done: images.pdf ('+n+' pages).'}),st]},
tx(){const t=el('textarea');t.rows=8;t.placeholder='Type or paste your notes here...';t.setAttribute('aria-label','Text');t.style.cssText='width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:inherit';
  return [t,btn('Make PDF',async()=>{if(!ok())return;if(!t.value.trim()){st.textContent='Type some text first.';return}
    const out=await PDFLib.PDFDocument.create(),font=await out.embedFont(PDFLib.StandardFonts.Helvetica),S=12,L=16,M=50,W=595,H=842,mw=W-2*M;
    const txt=t.value.replace(/\t/g,'    ').replace(/[^\x20-\x7E\u00A0-\u00FF\n]/g,'?');let p=out.addPage([W,H]),y=H-M;
    for(const para of txt.split('\n')){let line='';const words=para.split(' ');
      const flush=()=>{if(y<M+L){p=out.addPage([W,H]);y=H-M}p.drawText(line,{x:M,y,size:S,font});y-=L;line=''};
      for(const wd of words){const tr=line?line+' '+wd:wd;if(font.widthOfTextAtSize(tr,S)>mw&&line){flush();line=wd}else line=tr}flush()}
    dl(await out.save(),'notes.pdf');st.textContent='Done: notes.pdf ('+out.getPageCount()+' pages).'}),st]}};
function show(){pb.textContent='';st=el('div','meta');st.setAttribute('aria-live','polite');st.style.fontWeight='700';
  const items=T[$('psel').value]();items.forEach(e=>pb.appendChild(e===items[items.length-1]?st:e));
  if(!items.includes(st))pb.appendChild(st)}
$('psel').onchange=show;show();
})();

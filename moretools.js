(function(){
const a=[...document.querySelectorAll('details.tools')].find(x=>{const m=x.querySelector('summary');return m&&m.textContent.trim()==='Edit PDF'})||document.getElementById('sched');if(!a)return;
const box=document.createElement('details');box.className='tools';
box.innerHTML='<summary>More tools</summary><div class="con"><select id="msel" aria-label="Choose tool"><optgroup label="Text"><option value="wc">Word counter</option><option value="tc">Text cleaner</option></optgroup><optgroup label="Developer"><option value="js">JSON formatter</option><option value="b6">Base64 encode and decode</option><option value="hs">Hash generator</option><option value="pw">Password generator</option></optgroup><optgroup label="Images"><option value="im">Compress, resize and convert image</option></optgroup><optgroup label="Make"><option value="qr">QR code</option></optgroup><optgroup label="Converters"><option value="un">Unit converter</option></optgroup><optgroup label="More PDF"><option value="p2i">PDF to images</option><option value="p2t">PDF to text</option><option value="pn">Page numbers and watermark</option><option value="pc">Compress PDF</option></optgroup></select><div id="mbox" style="display:grid;gap:8px"></div></div>';
a.after(box);
const $=id=>document.getElementById(id),mb=$('mbox');
const el=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:NaN};
const ICON='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/></svg>';
let out=el('div','meta'),rs=el('div'),urls=[];
const clearRes=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[];rs.textContent=''};
function res(blob,name){const u=URL.createObjectURL(blob);urls.push(u);const r=el('div','row');r.style.cssText='justify-content:space-between;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px 10px';
  const sz=blob.size<1048576?Math.max(1,Math.round(blob.size/1024))+' KB':(blob.size/1048576).toFixed(1)+' MB';
  const t=el('span');t.textContent=name+' \u00B7 '+sz;const d=el('a','btn pri');d.href=u;d.download=name;d.setAttribute('aria-label','Download '+name);d.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px';d.innerHTML=ICON;r.append(t,d);rs.appendChild(r)}
const ta=(ph,r)=>{const x=el('textarea');x.rows=r||6;x.placeholder=ph;x.setAttribute('aria-label',ph);x.style.cssText='width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:inherit';return x};
const inp=(ph,val,type)=>{const i=el('input');i.type=type||'text';i.placeholder=ph;i.setAttribute('aria-label',ph);if(val!=null)i.value=val;i.style.minWidth='0';return i};
const btn=(t,f,pri)=>{const b=el('button','btn'+(pri?' pri':''));b.textContent=t;b.onclick=async()=>{b.disabled=true;try{await f()}catch(e){out.textContent='Something went wrong: '+(e&&e.message?e.message:'invalid input')}b.disabled=false};return b};
const row=(...c)=>{const r=el('div','add');c.forEach(x=>r.appendChild(x));return r};
const fileIn=(accept,label)=>{const w=el('label','meta');w.textContent=label;const i=el('input');i.type='file';i.accept=accept;i.style.cssText='display:block;margin-top:4px;max-width:100%';w.appendChild(i);return [w,i]};
const copyBtn=x=>btn('Copy',async()=>{await navigator.clipboard.writeText(x.value);out.textContent='Copied.'});
function range(s,n){
  const out=new Set();
  if(!Number.isInteger(n)||n<1||!s.trim())return null;
  for(const raw of s.split(',')){
    const part=raw.trim();
    const match=part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if(!match)return null;
    const first=Number(match[1]),last=match[2]?Number(match[2]):first;
    if(first<1||last<first||last>n)return null;
    for(let page=first;page<=last;page++)out.add(page-1);
  }
  return [...out].sort((a,b)=>a-b);
};
const pdfDoc=async f=>{if(!window.pdfjsLib)throw new Error('viewer not loaded');return pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise};
const mono=h=>{h.readOnly=true;h.style.fontFamily='ui-monospace,monospace';return h};
const T={
wc(){const x=ta('Type or paste your text',7),o=out;const f=()=>{const t=x.value,w=(t.trim().match(/\S+/g)||[]).length,s=(t.match(/[^.!?]+[.!?]+/g)||[]).length,p=t.split(/\n\s*\n/).filter(z=>z.trim()).length;o.textContent=w+' words, '+t.length+' characters ('+t.replace(/\s/g,'').length+' without spaces), '+s+' sentences, '+p+' paragraphs, about '+(w?Math.max(1,Math.round(w/200)):0)+' min read'};x.oninput=f;f();return [x]},
tc(){const x=ta('Paste your text',7);const ops={'UPPERCASE':t=>t.toUpperCase(),'lowercase':t=>t.toLowerCase(),'Title Case':t=>t.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()),'Sort A-Z':t=>t.split('\n').sort((p,q)=>p.localeCompare(q)).join('\n'),'Remove duplicate lines':t=>[...new Set(t.split('\n'))].join('\n'),'Remove empty lines':t=>t.split('\n').filter(l=>l.trim()).join('\n'),'Trim spaces':t=>t.split('\n').map(l=>l.trim().replace(/\s+/g,' ')).join('\n')};
  const g=el('div');g.style.cssText='display:flex;flex-wrap:wrap;gap:6px';Object.keys(ops).forEach(k=>g.appendChild(btn(k,()=>{x.value=ops[k](x.value);out.textContent=''})));return [x,g,copyBtn(x)]},
js(){const x=ta('Paste JSON here',8);return [x,row(btn('Format',()=>{x.value=JSON.stringify(JSON.parse(x.value),null,2);out.textContent='Valid JSON.'},1),btn('Minify',()=>{x.value=JSON.stringify(JSON.parse(x.value));out.textContent='Valid JSON.'}),copyBtn(x))]},
b6(){const x=ta('Text or Base64',6);const enc=s=>{let r='';new TextEncoder().encode(s).forEach(c=>r+=String.fromCharCode(c));return btoa(r)},dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.trim()),c=>c.charCodeAt(0)));
  return [x,row(btn('Encode',()=>{x.value=enc(x.value);out.textContent=''},1),btn('Decode',()=>{x.value=dec(x.value);out.textContent=''}),copyBtn(x))]},
hs(){const x=ta('Text to hash',4),s=el('select'),h=mono(inp('Hash appears here'));s.setAttribute('aria-label','Algorithm');['SHA-256','SHA-1','SHA-512'].forEach(v=>{const o=el('option');o.textContent=v;s.appendChild(o)});
  return [x,row(s,btn('Hash',async()=>{const d=await crypto.subtle.digest(s.value,new TextEncoder().encode(x.value));h.value=[...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('');out.textContent=''},1)),h,copyBtn(h)]},
pw(){const n=inp('Length (8 to 64)',16,'number'),s=el('select'),h=mono(inp('Password appears here'));s.setAttribute('aria-label','Characters');s.innerHTML='<option value="a">Letters and numbers</option><option value="b">Letters, numbers and symbols</option>';
  return [row(n,s),btn('Generate',()=>{const L=Math.min(64,Math.max(8,Math.floor(num(n.value))||16)),cs='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'+(s.value==='b'?'!@#$%^&*()-_=+?':''),m=Math.floor(4294967296/cs.length)*cs.length,u=new Uint32Array(1);let r='';while(r.length<L){crypto.getRandomValues(u);if(u[0]<m)r+=cs[u[0]%cs.length]}h.value=r;out.textContent='Made on this device and not saved anywhere.'},1),h,copyBtn(h)]},
im(){const [w,i]=fileIn('image/*','Choose an image:'),f=el('select'),q=inp('Quality 10-100',80,'number'),mw=inp('Max width in px (blank keeps size)',null,'number');f.setAttribute('aria-label','Format');f.innerHTML='<option value="image/jpeg">JPEG (smallest for photos)</option><option value="image/webp">WebP</option><option value="image/png">PNG</option>';
  return [w,row(f,q),mw,btn('Convert',async()=>{clearRes();const file=i.files[0];if(!file){out.textContent='Choose an image first.';return}
    const bm=await createImageBitmap(file);let c=null;
    try{
      const rawMax=mw.value.trim(),maxWidth=rawMax===''?0:Number(rawMax),quality=q.value.trim()===''?80:Number(q.value);
      if(rawMax!==''&&(!Number.isFinite(maxWidth)||maxWidth<1))throw new Error('Enter a valid maximum width, or leave it blank.');
      if(!Number.isFinite(quality)||quality<10||quality>100)throw new Error('Quality must be between 10 and 100.');
      if(bm.width>8192||bm.height>8192||bm.width*bm.height>40000000)throw new Error('This image is too large to process safely (limit: 40 megapixels and 8192 px per side).');
      const sc=maxWidth>0&&bm.width>maxWidth?maxWidth/bm.width:1;
      const width=Math.max(1,Math.round(bm.width*sc)),height=Math.max(1,Math.round(bm.height*sc));
      if(width*height>40000000)throw new Error('The resized image is still too large to process.');
      c=el('canvas');c.width=width;c.height=height;const g=c.getContext('2d');
      if(!g)throw new Error('Could not create an image canvas on this device.');
      if(f.value==='image/jpeg'){g.fillStyle='#fff';g.fillRect(0,0,width,height)}g.drawImage(bm,0,0,width,height);
      const b=await new Promise(r=>c.toBlob(r,f.value,quality/100));if(!b)throw new Error('this format is not supported here');
      res(b,'image.'+{'image/jpeg':'jpg','image/webp':'webp','image/png':'png'}[f.value]);out.textContent='Before '+Math.round(file.size/1024)+' KB, after '+Math.round(b.size/1024)+' KB, '+width+' x '+height+' px.';
    }finally{bm.close();if(c){c.width=0;c.height=0}}},1)]},
un(){const U={Length:{m:1,km:1000,cm:.01,mm:.001,inch:.0254,foot:.3048,mile:1609.344},Mass:{kg:1,g:.001,pound:.45359237,ounce:.028349523},Data:{B:1,KB:1024,MB:1048576,GB:1073741824},Speed:{'m/s':1,'km/h':1/3.6,mph:.44704},Area:{'sq m':1,'sq cm':.0001,'sq ft':.09290304,acre:4046.8564224,hectare:10000},Temperature:{Celsius:0,Fahrenheit:0,Kelvin:0}};
  const c=el('select'),f=el('select'),t=el('select'),v=inp('Value',1,'number');[c,f,t].forEach(s=>s.setAttribute('aria-label','Unit'));Object.keys(U).forEach(k=>{const o=el('option');o.textContent=k;c.appendChild(o)});
  const fill=()=>{[f,t].forEach(s=>{s.textContent='';Object.keys(U[c.value]).forEach(k=>{const o=el('option');o.textContent=k;s.appendChild(o)})});t.selectedIndex=1},o=out;
  const calc=()=>{const x=num(v.value);if(!Number.isFinite(x)){o.textContent='Enter a valid number.';return}let r;if(c.value==='Temperature'){const k=f.value==='Celsius'?x+273.15:f.value==='Fahrenheit'?(x-32)*5/9+273.15:x;if(k<0){o.textContent='Temperature cannot be below absolute zero (-273.15 °C).';return}r=t.value==='Celsius'?k-273.15:t.value==='Fahrenheit'?(k-273.15)*9/5+32:k}else r=x*U[c.value][f.value]/U[c.value][t.value];o.textContent=x+' '+f.value+' = '+(+r.toPrecision(8))+' '+t.value};
  c.onchange=()=>{fill();calc()};[f,t,v].forEach(e=>{e.oninput=calc;e.onchange=calc});fill();calc();return [c,row(v,f),t]},
p2i(){const [w,i]=fileIn('application/pdf,.pdf','Choose a PDF:'),r=inp('Pages, e.g. 1-3 (max 20)','1');
  return [w,r,btn('Convert to images',async()=>{clearRes();if(!i.files[0]){out.textContent='Choose a PDF first.';return}const d=await pdfDoc(i.files[0]),sel=range(r.value||'1',d.numPages);if(!sel||!sel.length){out.textContent='Enter valid page ranges within 1 to '+d.numPages+' (for example, 1-3,5).';return}if(sel.length>20){out.textContent='Select no more than 20 pages at a time.';return}
    for(const k of sel){out.textContent='Page '+(k+1)+'...';const pg=await d.getPage(k+1),vp=pg.getViewport({scale:2}),c=el('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;res(await new Promise(z=>c.toBlob(z,'image/png')),'page-'+(k+1)+'.png')}out.textContent='Done: '+sel.length+' image(s).'},1)]},
p2t(){const [w,i]=fileIn('application/pdf,.pdf','Choose a PDF:');
  return [w,btn('Extract text',async()=>{clearRes();if(!i.files[0]){out.textContent='Choose a PDF first.';return}const d=await pdfDoc(i.files[0]);let t='';for(let k=1;k<=d.numPages;k++){const c=await(await d.getPage(k)).getTextContent();t+=c.items.map(x=>x.str).join(' ')+'\n\n'}
    if(!t.trim()){out.textContent='No text found. This PDF may be a scan or photos of pages.';return}res(new Blob([t],{type:'text/plain'}),'text.txt');out.textContent='Done: '+t.trim().split(/\s+/).length+' words from '+d.numPages+' pages.'},1)]},
pn(){const [w,i]=fileIn('application/pdf,.pdf','Choose a PDF:'),wm=inp('Watermark text (optional)'),s=el('select');s.setAttribute('aria-label','Page numbers');s.innerHTML='<option value="1">Add page numbers</option><option value="0">No page numbers</option>';
  return [w,wm,s,btn('Apply and make PDF',async()=>{if(!window.PDFLib)throw new Error('PDF engine not loaded');if(!i.files[0]){out.textContent='Choose a PDF first.';return}
    const d=await PDFLib.PDFDocument.load(await i.files[0].arrayBuffer()),f=await d.embedFont(PDFLib.StandardFonts.Helvetica),ps=d.getPages(),txt=wm.value.trim().replace(/[^\x20-\x7E]/g,'?').slice(0,40);if(!txt&&s.value!=='1'){out.textContent='Add a watermark or page numbers.';return}
    ps.forEach((p,k)=>{const {width:W,height:H}=p.getSize();
      if(txt){const z=Math.min(60,W/(txt.length*.6)),tw=f.widthOfTextAtSize(txt,z),an=Math.PI/4,h=z*.7;p.drawText(txt,{x:W/2-(tw/2*Math.cos(an)-h/2*Math.sin(an)),y:H/2-(tw/2*Math.sin(an)+h/2*Math.cos(an)),size:z,font:f,color:PDFLib.rgb(.5,.5,.5),opacity:.25,rotate:PDFLib.degrees(45)})}
      if(s.value==='1'){const l=(k+1)+' / '+ps.length;p.drawText(l,{x:W/2-f.widthOfTextAtSize(l,10)/2,y:20,size:10,font:f,color:PDFLib.rgb(.2,.2,.2)})}});
    clearRes();window.ssPdfResult(rs,await d.save(),'marked.pdf');out.textContent='Done.'},1)]},
qr(){const x=ta('Link or text, for example your portfolio link',3),s=el('select'),cv=el('canvas');s.setAttribute('aria-label','Error correction');s.innerHTML='<option value="1">Standard</option><option value="3">High (still scans if damaged)</option><option value="0">Low (smallest code)</option>';cv.style.cssText='width:min(280px,100%);height:auto;display:none;border-radius:8px;image-rendering:pixelated';
  return [x,s,btn('Make QR code',async()=>{clearRes();if(!window.ssQR)throw new Error('QR engine not loaded');const t=x.value.trim();if(!t){out.textContent='Type a link or text first.';return}
    const m=window.ssQR(t,+s.value),q=4,n=m.length,sc=Math.max(8,Math.floor(900/(n+2*q))),px=(n+2*q)*sc;cv.width=px;cv.height=px;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,px,px);g.fillStyle='#000';for(let y=0;y<n;y++)for(let i=0;i<n;i++)if(m[y][i])g.fillRect((i+q)*sc,(y+q)*sc,sc,sc);
    cv.style.display='block';res(await new Promise(z=>cv.toBlob(z,'image/png')),'qr-code.png');out.textContent='Scan it with a phone camera to test it.'},1),cv]},
pc(){const [w,i]=fileIn('application/pdf,.pdf','Choose a PDF:'),s=el('select'),nt=el('div','meta');s.setAttribute('aria-label','Compression level');s.innerHTML='<option value="s">Smaller file (pages become pictures)</option><option value="m">Balanced (pages become sharper pictures)</option><option value="l">Light (keeps text, saves little)</option>';nt.textContent='The first two options turn each page into a picture, so text can no longer be selected. They work best on scanned notes. Up to 60 pages.';
  return [w,s,btn('Compress',async()=>{clearRes();const file=i.files[0];if(!file){out.textContent='Choose a PDF first.';return}if(!window.PDFLib)throw new Error('PDF engine not loaded');let bytes;
    if(s.value==='l'){bytes=await(await PDFLib.PDFDocument.load(await file.arrayBuffer())).save({useObjectStreams:true})}
    else{const d=await pdfDoc(file);if(d.numPages>60){out.textContent='This PDF has '+d.numPages+' pages. Split it first (limit 60).';return}const z=s.value==='s'?[1.3,.55]:[1.8,.75],o2=await PDFLib.PDFDocument.create();
      for(let k=1;k<=d.numPages;k++){out.textContent='Page '+k+' of '+d.numPages+'...';const pg=await d.getPage(k),v1=pg.getViewport({scale:1}),vp=pg.getViewport({scale:z[0]}),c=el('canvas');c.width=vp.width;c.height=vp.height;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:g,viewport:vp}).promise;
        const b=await new Promise(y=>c.toBlob(y,'image/jpeg',z[1])),im=await o2.embedJpg(new Uint8Array(await b.arrayBuffer()));o2.addPage([v1.width,v1.height]).drawImage(im,{x:0,y:0,width:v1.width,height:v1.height});c.width=c.height=0}
      bytes=await o2.save()}
    const a=Math.round(file.size/1024),b2=Math.round(bytes.length/1024);if(bytes.length>=file.size){out.textContent='No saving: the result is '+b2+' KB and the original is '+a+' KB. Try a smaller setting or keep the original.';return}
    window.ssPdfResult(rs,bytes,'compressed.pdf');out.textContent='Before '+a+' KB, after '+b2+' KB ('+Math.round(100-100*bytes.length/file.size)+'% smaller).'},1),nt]}};
function show(){clearRes();mb.textContent='';out=el('div','meta');out.setAttribute('aria-live','polite');out.style.fontWeight='700';rs=el('div');rs.style.cssText='display:grid;gap:6px';T[$('msel').value]().forEach(e=>mb.appendChild(e));mb.append(out,rs)}
$('msel').onchange=show;show();
})();

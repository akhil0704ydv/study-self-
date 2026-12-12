/* Small QR code encoder (byte mode, versions 1-12). Usage: ssQR(text, level) -> rows of booleans. level: 0=L 1=M 2=Q 3=H */
window.ssQR=function(text,ecl){
const ECC=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]];
const NB=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]];
const data=Array.from(new TextEncoder().encode(text));
const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
const dcw=v=>Math.floor(raw(v)/8)-ECC[ecl][v]*NB[ecl][v];
let ver=1;for(;;ver++){if(4+(ver<=9?8:16)+data.length*8<=dcw(ver)*8)break;if(ver>=12)throw new Error('Text is too long. Keep it under about 250 characters')}
const bb=[],push=(v,n)=>{for(let i=n-1;i>=0;i--)bb.push((v>>>i)&1)},cap=dcw(ver)*8;
push(4,4);push(data.length,ver<=9?8:16);data.forEach(b=>push(b,8));push(0,Math.min(4,cap-bb.length));push(0,(8-bb.length%8)%8);
for(let p=0xEC;bb.length<cap;p^=0xEC^0x11)push(p,8);
const dc=[];for(let i=0;i<bb.length;i+=8){let b=0;for(let j=0;j<8;j++)b=b<<1|bb[i+j];dc.push(b)}
const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
const nb=NB[ecl][ver],eb=ECC[ecl][ver],rw=Math.floor(raw(ver)/8),nShort=nb-rw%nb,sLen=Math.floor(rw/nb);
const div=new Array(eb).fill(0);div[eb-1]=1;for(let i=0,root=1;i<eb;i++){for(let j=0;j<eb;j++){div[j]=mul(div[j],root);if(j+1<eb)div[j]^=div[j+1]}root=mul(root,2)}
const blocks=[];for(let i=0,k=0;i<nb;i++){const len=sLen-eb+(i<nShort?0:1),d=dc.slice(k,k+len);k+=len;const r=new Array(eb).fill(0);for(const b of d){const f=b^r.shift();r.push(0);div.forEach((c,x)=>r[x]^=mul(c,f))}if(i<nShort)d.push(0);blocks.push(d.concat(r))}
const all=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sLen-eb||j>=nShort)all.push(b[i])});
const size=ver*4+17,m=Array.from({length:size},()=>new Array(size).fill(false)),fn=Array.from({length:size},()=>new Array(size).fill(false));
const set=(x,y,v)=>{m[y][x]=v;fn[y][x]=true};
for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<size&&y>=0&&y<size)set(x,y,d!==2&&d!==4)}};
finder(3,3);finder(size-4,3);finder(3,size-4);
let pos=[];if(ver>1){const n=Math.floor(ver/7)+2,step=ver===32?26:Math.ceil((ver*4+4)/(n*2-2))*2;pos=[6];for(let p=size-7;pos.length<n;p-=step)pos.splice(1,0,p)}
const n=pos.length;for(let i=0;i<n;i++)for(let j=0;j<n;j++){if((i===0&&j===0)||(i===0&&j===n-1)||(i===n-1&&j===0))continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(pos[i]+dx,pos[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
const drawFormat=mask=>{const d=[1,0,3,2][ecl]<<3|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const bits=(d<<10|r)^0x5412,g=i=>((bits>>>i)&1)!==0;
  for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
  for(let i=0;i<8;i++)set(size-1-i,8,g(i));for(let i=8;i<15;i++)set(8,size-15+i,g(i));set(8,size-8,true)};
drawFormat(0);
if(ver>=7){let r=ver;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const bits=ver<<12|r;for(let i=0;i<18;i++){const b=((bits>>>i)&1)!==0,a=size-11+i%3,c=Math.floor(i/3);set(a,c,b);set(c,a,b)}}
let bi=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){const x=right-j,y=((right+1)&2)===0?size-1-vert:vert;if(!fn[y][x]&&bi<all.length*8){m[y][x]=((all[bi>>>3]>>>(7-(bi&7)))&1)!==0;bi++}}}
const mk=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
const apply=k=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!fn[y][x]&&mk[k](x,y))m[y][x]=!m[y][x]};
const pen=()=>{let p=0;for(let a=0;a<2;a++)for(let i=0;i<size;i++){let run=1;for(let j=1;j<size;j++){const c=a?m[j][i]:m[i][j],d=a?m[j-1][i]:m[i][j-1];if(c===d){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
  for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=m[y][x];if(c===m[y][x+1]&&c===m[y+1][x]&&c===m[y+1][x+1])p+=3}
  let dk=0;m.forEach(r=>r.forEach(v=>{if(v)dk++}));return p+Math.floor(Math.abs(dk*20-size*size*10)/(size*size))*10};
let best=0,bp=1e9;for(let k=0;k<8;k++){apply(k);drawFormat(k);const p=pen();if(p<bp){bp=p;best=k}apply(k)}
apply(best);drawFormat(best);return m};

import{mkdirSync as MD,readdirSync as RD,readFileSync as RF,writeFileSync as WF}from'node:fs';
const IN=process.env.MAKEFUN_INPUT_DIR??'/input',OUT=process.env.MAKEFUN_OUTPUT_DIR??'/output',F=Math.floor;
const E=c=>({e:c}),isE=v=>typeof v?.e==='string';
const DV=E('#DIV/0!'),VA=E('#VALUE!'),RE=E('#REF!'),NA=E('#N/A'),NU=E('#NUM!'),NM=E('#NAME?'),CI=E('#CIRC!'),CO=['=','<>','<','>','<=','>='];
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),:]))/y;
function parse(src){
const ts=[];let at=0;
while(/\S/.test(src.slice(at))){TK.lastIndex=at;const m=TK.exec(src);at=TK.lastIndex;
ts.push(m[1]?[0,+m[1]]:m[2]?[1,m[2].slice(1,-1).replaceAll('""','"')]:m[3]?[2,m[3].replaceAll('$','')]:m[4]?[3,m[4].toUpperCase()]:[4,m[5]]);}
let i=0;const op=v=>ts[i]&&ts[i][0]===4&&ts[i][1]===v;
const lvl=(nx,os)=>()=>{let a=nx();while(ts[i]&&ts[i][0]===4&&os.includes(ts[i][1])){const o=ts[i++][1];a={k:'b',o,a,b:nx()};}return a;};
const cr=s=>({c:s.charCodeAt(0)-64,r:+s.slice(1)});
function atom(){const t=ts[i++];
if(t[0]<2)return{k:'l',v:t[1]};
if(t[0]===2){const[p,q]=t[1].split(':');if(!q)return{k:'r',...cr(p)};const a=cr(p),b=cr(q);return{k:'g',c1:a.c<b.c?a.c:b.c,r1:a.r<b.r?a.r:b.r,c2:a.c>b.c?a.c:b.c,r2:a.r>b.r?a.r:b.r};}
if(t[0]===3){if(op('(')){i++;const as=[];while(!op(')')){as.push(cmp());if(op(','))i++;}i++;return{k:'f',n:t[1],as};}
return{k:'n',v:t[1]};}
const e=cmp();i++;return e;}
const sgn=()=>op('-')||op('+')?{k:'u',o:ts[i++][1],a:sgn()}:atom();
const pct=()=>{let a=sgn();while(op('%')){i++;a={k:'p',a};}return a;};
let cmp=pct;for(const os of[['^'],['*','/'],['+','-'],['&'],CO])cmp=lvl(cmp,os);
return cmp();}
function run(text){
const M=new Map(),ord=[];
for(const ln of text.split('\n')){if(!ln)continue;const tb=ln.indexOf('\t'),rf=ln.slice(0,tb),ct=ln.slice(tb+1),c=rf.charCodeAt(0)-64,r=+rf.slice(1);
const x={rf,c,r,fm:ct.startsWith('=')};
if(x.fm)x.a=parse(ct.slice(1));else x.v=ct.startsWith("'")?ct.slice(1):ct==='TRUE'?true:ct==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct;
M.set(r*32+c,x);ord.push(x);}
const fs=ord.filter(x=>x.fm),dp=new Map();
const coll=(n,s,q)=>n.k==='r'?s.push(n):n.k==='g'?q.push(n):n.k==='b'?(coll(n.a,s,q),coll(n.b,s,q)):n.k==='u'||n.k==='p'?coll(n.a,s,q):n.k==='f'?n.as.forEach(a=>coll(a,s,q)):0;
for(const f of fs){const s=[],q=[],o=new Set();coll(f.a,s,q);for(const g of s){const t=M.get(g.r*32+g.c);if(t&&t.fm)o.add(t);}for(const g of q)for(const t of fs)if(t.c>=g.c1&&t.c<=g.c2&&t.r>=g.r1&&t.r<=g.r2)o.add(t);dp.set(f,[...o]);}
const circ=new Set();
for(const f of fs){const seen=new Set(),st=[...dp.get(f)];while(st.length){const w=st.pop();if(w===f){circ.add(f);break;}if(!seen.has(w)){seen.add(w);st.push(...dp.get(w));}}}
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const tn=v=>isN(v)?v:v===null?0:isE(v)?v:isB(v)?v?1:0:(m=>m?(m[2]?+m[1]/100:+m[1]):VA)(NR.exec(v));
const tt=v=>isS(v)?v:v===null?'':isE(v)?v:isB(v)?(v?'TRUE':'FALSE'):v===0?'0':String(Number(v.toPrecision(15)));
const tb=v=>isB(v)||isE(v)?v:v===null?false:isN(v)?v!==0:v.toUpperCase()==='TRUE'?true:v.toUpperCase()==='FALSE'?false:VA;
const isN=v=>typeof v==='number',isS=v=>typeof v==='string',isB=v=>typeof v==='boolean';
const rk=v=>isN(v)?0:isS(v)?1:2;
const bf=v=>isN(v)?0:isS(v)?'':false;
const cm=(a,b)=>{if(a===null||b===null){if(a===b)return 0;if(a===null)a=bf(b);else b=bf(a);}if(rk(a)!==rk(b))return rk(a)<rk(b)?-1:1;if(isS(a)){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0;}return+a<+b?-1:+a>+b?1:0;};
const fin=x=>Number.isFinite(x)?x:NU;
function cv(c,r){const x=M.get(r*32+c);if(!x)return null;if(!x.fm)return x.v;if(circ.has(x))return CI;if(x.v===undefined){const v=ev(x.a);x.v=v===null?0:v;}return x.v;}
const ro=n=>n.k==='g'?n:n.k==='r'?{c1:n.c,r1:n.r,c2:n.c,r2:n.r}:null;
const co=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(cv(c,r));return o;};
const nums=as=>{const o=[];for(const a of as){const q=ro(a);if(q){for(const v of co(q)){if(isE(v))return v;if(isN(v))o.push(v);}}else{const v=tn(ev(a));if(isE(v))return v;o.push(v);}}return o;};
const agg=(as,md)=>{const x=nums(as);if(isE(x))return x;let s=md>1?(x.length?x[0]:0):0;for(const v of x)s=md>1?(md===2)===(v<s)?v:s:s+v;return md===0?fin(s):md===1?x.length?fin(s/x.length):DV:s;};
const look=(v,ls,t)=>{let f=-1;for(let k=0;k<ls.length;k++){const x=ls[k];if(x===null||isE(x)||rk(x)!==rk(v))continue;const o=cm(x,v);if(t===0){if(o===0)return k;continue;}if(t===1?o<=0:o>=0)f=k;else break;}return f;};
const ac=(as,a,b)=>as.length>=a&&as.length<=b,wi=a=>{const v=tn(ev(a));return isE(v)?v:Math.trunc(v);};
const vq=(as,lo,hi)=>{if(!ac(as,lo,hi))return VA;const v=ev(as[0]);if(isE(v))return v;if(v===null)return NA;const q=ro(as[1]);return q?[v,q]:VA;};
const side=(as,l)=>{if(!ac(as,1,2))return VA;const t=tt(ev(as[0]));if(isE(t))return t;const n=as.length===2?wi(as[1]):1;if(isE(n))return n;if(n<0)return VA;return l?t.slice(0,n):n===0?'':t.slice(-n);};
const dpart=(as,k)=>{if(!ac(as,1,1))return VA;let n=tn(ev(as[0]));if(isE(n))return n;n=F(n);if(n<61||n>2958465)return NU;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const FN={
SUM:as=>agg(as,0),AVERAGE:as=>agg(as,1),MIN:as=>agg(as,2),MAX:as=>agg(as,3),
COUNT(as){let n=0;for(const a of as){const q=ro(a);for(const v of q?co(q):[ev(a)])n+=q?(isN(v)?1:0):(isN(v)||isB(v)||(isS(v)&&!isE(tn(v)))?1:0);}return n;},
IF(as){if(!ac(as,2,3))return VA;const c=tb(ev(as[0]));if(isE(c))return c;return c?ev(as[1]):as.length===3?ev(as[2]):false;},
VLOOKUP(as){const s=vq(as,3,4);if(isE(s))return s;const[v,q]=s,c=wi(as[2]);if(isE(c))return c;const ap=as.length===4?tb(ev(as[3])):true;if(isE(ap))return ap;if(c<1)return VA;if(c>q.c2-q.c1+1)return RE;const k=look(v,co({...q,c2:q.c1}),ap?1:0);return k<0?NA:cv(q.c1+c-1,q.r1+k);},
INDEX(as){if(!ac(as,2,3))return VA;const q=ro(as[0]);if(!q)return VA;let r=wi(as[1]);if(isE(r))return r;let c=1;if(as.length===3){c=wi(as[2]);if(isE(c))return c;}else if(q.r1===q.r2&&q.c2>q.c1){c=r;r=1;}if(r<1||c<1)return VA;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return RE;return cv(q.c1+c-1,q.r1+r-1);},
MATCH(as){const s=vq(as,2,3);if(isE(s))return s;const[v,q]=s;let t=1;if(as.length===3){t=wi(as[2]);if(isE(t))return t;t=Math.sign(t);}if(q.r1!==q.r2&&q.c1!==q.c2)return NA;const k=look(v,co(q),t);return k<0?NA:k+1;},
CONCAT(as){let s='';for(const a of as){const q=ro(a);for(const v of q?co(q):[ev(a)]){const t=tt(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:as=>side(as,1),RIGHT:as=>side(as,0),
LEN(as){if(!ac(as,1,1))return VA;const t=tt(ev(as[0]));return isE(t)?t:t.length;},
DATE(as){if(!ac(as,3,3))return VA;const p=as.map(a=>wi(a));if(p.some(isE))return p.find(isE);if(p[0]<1900||p[0]>9999)return NU;const ms=p[0]*12+p[1]-1,y=F(ms/12);if(y<100||y>9999)return NU;const s=Date.UTC(y,ms-y*12,1)/864e5+25569+p[2]-1;return s<61||s>2958465?NU:s;},
YEAR:as=>dpart(as,0),MONTH:as=>dpart(as,1),DAY:as=>dpart(as,2)};
function ev(n){
if(n.k==='l')return n.v;if(n.k==='r')return cv(n.c,n.r);if(n.k==='g')return VA;if(n.k==='n')return n.v==='TRUE'?true:n.v==='FALSE'?false:NM;
if(n.k==='u'||n.k==='p'){const v=ev(n.a);if(n.k==='u'&&n.o==='+')return v;const x=tn(v);return isE(x)?x:n.k==='p'?x/100:x===0?0:-x;}
if(n.k==='f')return FN[n.n]?FN[n.n](n.as):NM;
const a=ev(n.a),b=ev(n.b);
if(n.o==='&'){const s=tt(a);if(isE(s))return s;const t=tt(b);return isE(t)?t:s+t;}
{const ci=CO.indexOf(n.o);if(ci>=0){if(isE(a))return a;if(isE(b))return b;const o=cm(a,b);return[o===0,o!==0,o<0,o>0,o<=0,o>=0][ci];}}
const x=tn(a);if(isE(x))return x;const y=tn(b);if(isE(y))return y;
return n.o==='+'?fin(x+y):n.o==='-'?fin(x-y):n.o==='*'?fin(x*y):n.o==='/'?(y===0?DV:fin(x/y)):x===0&&y===0?NU:x===0&&y<0?DV:Number.isNaN(Math.pow(x,y))?NU:fin(Math.pow(x,y));}
const fmt=v=>isE(v)?v.e:isB(v)?(v?'TRUE':'FALSE'):isS(v)?JSON.stringify(v):v===null?'0':String(v===0?0:v);
return fs.map(x=>`${x.rf}\t${fmt(cv(x.c,x.r))}\n`).join('');}
for(const id of RD(IN).sort()){const d=OUT+'/'+id;MD(d,{recursive:true});WF(d+'/values.txt',run(RF(IN+'/'+id+'/workbook.txt','utf8')));}

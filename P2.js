fixS();
const openMA=new Set();
const save=()=>{try{localStorage.cps_state=JSON.stringify(S)}catch(e){}};
// ---------- saved settings (presets) ----------
let PR=[];try{PR=JSON.parse(localStorage.cps_presets||'[]');if(!Array.isArray(PR))PR=[]}catch(e){PR=[]}
const savePR=()=>{try{localStorage.cps_presets=JSON.stringify(PR)}catch(e){}};
const PKEYS=['fvg','uni','ctf','mtf','lmode','side','comb','view','lv','lc','pr','mas','scans','scomb','s2','icpr','vcpt','ib','ibtf','vtf','vol','ibmode','pmode','mmode','mcomb','mpick','psrc','msrc','vcp'];
const snap=()=>JSON.parse(JSON.stringify(Object.fromEntries(PKEYS.map(k=>[k,S[k]]))));
function applyP(p){const x=JSON.parse(JSON.stringify(p.s||{}));
  for(const k of PKEYS)if(x[k]!==undefined)S[k]=x[k];
  if(x.mas===undefined&&x.ma){S.ma=x.ma;S.mas=null}
  if(x.scans===undefined)S.scans=['pivot'];
  if(x.mtf===undefined)S.mtf=undefined;
  if(x.mcomb===undefined)S.mcomb='all';
  if(x.mpick===undefined)S.mpick=[];
  if(x.lc===undefined)S.lc=undefined;
  if(x.pr===undefined)S.pr=undefined;
  if(x.ib===undefined)S.ib=undefined;
  if(x.s2===undefined)S.s2=undefined;
  if(x.icpr===undefined)S.icpr=undefined;
  if(x.fvg===undefined)S.fvg=undefined;
  if(x.vcpt===undefined)S.vcpt=undefined;
  fixS();save()}
(()=>{const d=PR.find(p=>p.d);if(d)applyP(d)})();
let STK={};            // sym -> {n,sec,f:[flags]}
const openSec=new Set();

// ---------- proxy / data ----------
function px(u){const w=(S.worker||'').trim().replace(/\/$/,'');return w?`${w}/?url=${encodeURIComponent(u)}`:'https://corsproxy.io/?url='+encodeURIComponent(u)}
const YP={'1m':['1m','5d'],'5m':['5m','5d'],'15m':['15m','1mo'],'30m':['30m','1mo'],'1h':['60m','3mo'],'d':['1d','2y'],'w':['1wk','6y'],'m':['1mo','25y']};
const isIntra=k=>['1m','5m','15m','30m','1h'].includes(k);
const cache=new Map(),inflight=new Map();
// Backtest (as-of date): not saved, always starts empty. cutD = end of the chosen day, cutT = chosen time (or end of day), both IST -> epoch seconds
const BT={d:'',t:'',cutD:0,cutT:0};
const DUR={'1m':60,'5m':300,'15m':900,'30m':1800,'1h':3600};
function setBT(d,t){BT.d=d||'';BT.t=d?(t||''):'';
  if(!BT.d){BT.cutD=BT.cutT=0;return}
  const[y,m,dd]=BT.d.split('-').map(Number);
  BT.cutD=Date.UTC(y,m-1,dd,23,59,59)/1000-19800;
  if(BT.t){const[H,M]=BT.t.split(':').map(Number);BT.cutT=Date.UTC(y,m-1,dd,H,M,0)/1000-19800}else BT.cutT=BT.cutD}
async function base(sym,key){
  const bt=BT.cutD>0,ck=sym+'|'+key+(bt?(isIntra(key)?'|bt'+BT.cutD:(key==='d'?'|5y':'')):''),ttl=isIntra(key)?45e3:6e5,h=cache.get(ck);
  if(h&&Date.now()-h.ts<ttl)return h.v;
  if(inflight.has(ck))return inflight.get(ck);
  const p=(async()=>{const[iv,rg]=YP[key];let err;
    for(const host of['query1','query2']){try{
      let rq='range='+rg;
      if(bt&&isIntra(key)){const back={'1m':4,'5m':20,'15m':20,'30m':25,'1h':300}[key]*86400;rq='period1='+(BT.cutD-back)+'&period2='+(BT.cutD+86400)}
      else if(bt&&key==='d')rq='range=5y';
      const u=`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}.NS?interval=${iv}&${rq}&includePrePost=false`;
      const r=await fetch(px(u));if(!r.ok)throw new Error('http '+r.status);
      const j=await r.json();const res=j.chart&&j.chart.result&&j.chart.result[0];if(!res)throw new Error('nodata');
      const q=res.indicators.quote[0],out=[];
      (res.timestamp||[]).forEach((t,i)=>{if(q.close[i]!=null){const c=q.close[i];out.push({t,o:q.open[i]??c,h:q.high[i]??c,l:q.low[i]??c,c,v:(q.volume&&q.volume[i])||0})}});
      cache.set(ck,{ts:Date.now(),v:out});return out}catch(e){err=e}}
    throw err})();
  inflight.set(ck,p);try{return await p}finally{inflight.delete(ck)}
}
function resample(b,kind){const out=[];let key=null,cur=null;
  for(const x of b){const d=new Date((x.t+19800)*1000),y=d.getUTCFullYear(),m=d.getUTCMonth();
    const k=kind==='y'?''+y:kind==='h'?y+'-'+(m/6|0):y+'-'+(m/3|0);
    if(k!==key){key=k;cur={t:x.t,o:x.o,h:x.h,l:x.l,c:x.c,v:x.v||0};out.push(cur)}else{cur.h=Math.max(cur.h,x.h);cur.l=Math.min(cur.l,x.l);cur.c=x.c;cur.v+=x.v||0}}
  return out}
// Backtest cut: keep only what was known at the chosen date/time; the running weekly/monthly candle is rebuilt from daily candles up to that day
async function btCut(sym,key,b){
  if(isIntra(key))return b.filter(x=>x.t+DUR[key]<=BT.cutT);
  if(key==='d')return b.filter(x=>x.t<=BT.cutD);
  const pre=b.filter(x=>x.t<=BT.cutD);if(!pre.length)return pre;
  const last=pre[pre.length-1],dly=(await base(sym,'d')).filter(x=>x.t<=BT.cutD&&x.t>=last.t-21600);
  if(dly.length){pre[pre.length-1]={t:last.t,o:dly[0].o,h:Math.max(...dly.map(x=>x.h)),l:Math.min(...dly.map(x=>x.l)),c:dly[dly.length-1].c,v:dly.reduce((a,x)=>a+(x.v||0),0)}}
  return pre}
async function series(sym,tf){
  const m={'1D':['d'],'1W':['w'],'1M':['m'],'1Q':['m','q'],'6M':['m','h'],'1Y':['m','y']}[tf];
  const k=m?m[0]:tf;let b=await base(sym,k);
  if(BT.cutD)b=await btCut(sym,k,b);
  return m&&m[1]?resample(b,m[1]):b}

// ---------- maths ----------
// Next-period CPR (BC, TC) and Camarilla L3/R3 from the latest candle of a timeframe
// FVG / Order Block detection on one timeframe's candles. Returns the latest ACTIVE (unfilled / unmitigated) zone of each type within `lb` candles.
function fvgZones(b,lb){
  const n=b.length,Z={BF:[],SF:[],BO:[],SO:[]};if(n<5)return Z;
  const lo0=Math.max(2,n-lb);
  const bodies=b.map(x=>Math.abs(x.c-x.o)),avgB=i=>{let s=0,c=0;for(let j=Math.max(0,i-10);j<i;j++){s+=bodies[j];c++}return c?s/c:0};
  for(let i=n-1;i>=lo0;i--){
    if(b[i].l>b[i-2].h){const lo=b[i-2].h,hi=b[i].l;let f=false;for(let j=i+1;j<n;j++)if(b[j].l<=lo){f=true;break}if(!f)Z.BF.push({lo,hi,i})}
    if(b[i].h<b[i-2].l){const hi=b[i-2].l,lo=b[i].h;let f=false;for(let j=i+1;j<n;j++)if(b[j].h>=hi){f=true;break}if(!f)Z.SF.push({lo,hi,i})}
    const k=i-1; // order-block candle sits just before the impulse candle i
    if(k>=1&&bodies[i]>=2*avgB(i)){
      if(b[k].c<b[k].o&&b[i].c>b[k].h){const lo=b[k].l,hi=b[k].h;let m=false;for(let j=i+1;j<n;j++)if(b[j].c<lo){m=true;break}if(!m)Z.BO.push({lo,hi,i:k})}
      if(b[k].c>b[k].o&&b[i].c<b[k].l){const lo=b[k].l,hi=b[k].h;let m=false;for(let j=i+1;j<n;j++)if(b[j].c>hi){m=true;break}if(!m)Z.SO.push({lo,hi,i:k})}}
  }
  return Z}
function fvgCheck(b,F,cmp){
  const Z=fvgZones(b,F.n),L=F.k.map(k=>Z[k]);
  if(L.some(a=>!a.length))return null;
  let best=null;
  const gapOf=zs=>{let g=0;for(let a=0;a<zs.length;a++)for(let c=a+1;c<zs.length;c++)g=Math.max(g,Math.max(0,Math.max(zs[a].lo,zs[c].lo)-Math.min(zs[a].hi,zs[c].hi)));return g};
  const rec=(d,cur)=>{if(d===L.length){const g=gapOf(cur);if(!best||g<best.gap-1e-12)best={gap:g,zs:cur.slice()};return}
    for(const z of L[d]){cur.push(Object.assign({k:F.k[d]},z));rec(d+1,cur);cur.pop()}};
  rec(0,[]);
  const pct=cmp?best.gap/cmp*100:0;
  if(best.zs.length>1&&pct>F.g+1e-9)return null;
  return {zs:best.zs,gap:best.gap,pct}}
function cprFrom(b){const{h,l,c}=b,r=h-l,P=(h+l+c)/3,BC=(h+l)/2,TC=2*P-BC;
  return{P,BC,TC,lo:Math.min(BC,TC),hi:Math.max(BC,TC),L3:c-r*1.1/4,R3:c+r*1.1/4,S1:2*P-h,R1:2*P-l}}
function levelsFrom(b){const{h,l,c}=b,r=h-l,P=(h+l+c)/3;
  return{L3:c-r*1.1/4,R3:c+r*1.1/4,S1:2*P-h,R1:2*P-l,P,PP:P}}
function smaArr(c,n){const o=new Array(c.length).fill(null);let s=0;for(let i=0;i<c.length;i++){s+=c[i];if(i>=n)s-=c[i-n];if(i>=n-1)o[i]=s/n}return o}
function wma(a,n){const o=new Array(a.length).fill(null);if(n<1)return o;const d=n*(n+1)/2;for(let i=n-1;i<a.length;i++){let t=0,ok=true;for(let k=0;k<n;k++){const v=a[i-n+1+k];if(v==null){ok=false;break}t+=v*(k+1)}if(ok)o[i]=t/d}return o}
function maValue(b,type,n){const c=b.map(x=>x.c),L=c.length;
  if(type==='sma'){if(L<n)return null;let t=0;for(let k=L-n;k<L;k++)t+=c[k];return t/n}
  if(type==='ema'){if(L<n)return null;let e=0;for(let k=0;k<n;k++)e+=c[k];e/=n;const al=2/(n+1);for(let k=n;k<L;k++)e=c[k]*al+e*(1-al);return e}
  if(type==='hma'){const h=Math.max(1,Math.floor(n/2)),q=Math.max(1,Math.round(Math.sqrt(n)));const w1=wma(c,h),w2=wma(c,n);const d=c.map((_,i)=>w1[i]!=null&&w2[i]!=null?2*w1[i]-w2[i]:null);return wma(d,q)[L-1]}
  return null}
const maName=m=>m.type.toUpperCase()+' '+m.n+' '+TFN[m.tf];
const anyMA=()=>S.mas.some(m=>m.mode!=='off');
const anyLv=()=>S.pr.length>0;
const activeScans=()=>S.scans.filter(k=>k==='pivot'?anyLv():k==='ma'?anyMA():k==='ib'?(S.ib.f.length>0||S.ib.b.length>0||S.ib.m.length>0):k==='s2'?S.s2.t.length>0:k==='icpr'?S.icpr.t.length>0:k==='fvg'?(S.fvg.t.length>0&&S.fvg.k.length>0):k==='vcp'?S.vcpt.t.length>0:true);

// Stage 2 (daily bars)
const TFC={'1D':{sc:1,m1:50,m2:150,m3:200,sl:22,yr:252,min:222,vmin:260},'1W':{sc:5,m1:10,m2:30,m3:40,sl:4,yr:52,min:48,vmin:110},'1M':{sc:21,m1:3,m2:7,m3:10,sl:1,yr:12,min:14,vmin:40}};
function stage2(d,tf){
  const T=TFC[tf||'1D'],n=d.length;if(n<T.min)return null;
  const c=d.map(x=>x.c),s50=smaArr(c,T.m1),s150=smaArr(c,T.m2),s200=smaArr(c,T.m3),i=n-1,p=c[i];
  const w=d.slice(-T.yr),lo52=Math.min(...w.map(x=>x.l)),hi52=Math.max(...w.map(x=>x.h));
  const rules=[p>s150[i]&&p>s200[i],s150[i]>s200[i],s200[i]>s200[i-T.sl],s50[i]>s150[i]&&s50[i]>s200[i],p>s50[i],p>=lo52*1.3,p>=hi52*.75];
  return{ok:rules.every(Boolean),p,s50:s50[i],s150:s150[i],s200:s200[i],hi52,lo52,fromHi:(p/hi52-1)*100,aboveLo:(p/lo52-1)*100,per:[T.m1,T.m2,T.m3]}}
// Inside bar: latest candle(s) completely inside the mother candle's high-low
function insideBrk(b){ // previous candle was an inside (baby) candle and the latest candle now trades above its high
  const n=b.length;if(n<4)return null;
  const ib=insideBar(b.slice(0,-1));if(!ib)return null;
  const baby=b[n-2],last=b[n-1];if(!(last.c>baby.h))return null;
  const kk=n-2-ib.babies,s=Math.max(0,kk-7);
  return{m:ib.m,babies:ib.babies,cmp:last.c,ctx:b.slice(s),mi:kk-s,trig:baby.h}}
function motherBrk(b){ // an inside bar (mother+babies) existed before the latest candle and the latest candle's close is now above the MOTHER high
  const n=b.length;if(n<4)return null;
  const ib=insideBar(b.slice(0,-1));if(!ib)return null;
  const last=b[n-1];if(!(last.c>ib.m.h))return null;
  const kk=n-2-ib.babies,s=Math.max(0,kk-7);
  return{m:ib.m,babies:ib.babies,cmp:last.c,ctx:b.slice(s),mi:kk-s,trig:ib.m.h,mb:true}}
function insideBar(b){
  const n=b.length;if(n<3)return null;
  const inside=(x,m)=>x.h<m.h&&x.l>m.l;
  let k=n-2;if(!inside(b[n-1],b[k]))return null;
  while(k-1>=0&&n-1-(k-1)<=6){const m=b[k-1];let all=true;for(let j=k;j<n;j++)if(!inside(b[j],m)){all=false;break}if(all)k--;else break}
  const s=Math.max(0,k-7);
  return{m:b[k],babies:n-1-k,cmp:b[n-1].c,ctx:b.slice(s),mi:k-s}}

async function evalIB(sym){
  const F=S.ib.f,B=S.ib.b,M=S.ib.m,rk={'1D':1,'1W':2,'1M':3},ser={};
  for(const tf of new Set([...F,...B,...M]))ser[tf]=await series(sym,tf);
  const fres=F.map(tf=>({tf,ib:insideBar(ser[tf])}));
  if(F.length&&!(S.ib.fc==='all'?fres.every(x=>x.ib):fres.some(x=>x.ib)))return{ok:false};
  const okF=fres.filter(x=>x.ib),outer=okF.length?okF.reduce((a,b)=>rk[b.tf]>rk[a.tf]?b:a):null;
  const bres=B.map(tf=>{let ib=insideBrk(ser[tf]);
    if(ib&&outer&&rk[tf]<rk[outer.tf]){const bf=ser[outer.tf][ser[outer.tf].length-1];if(!(ib.m.h<=bf.h&&ib.m.l>=bf.l))ib=null}
    return{tf,ib}});
  if(B.length&&!(S.ib.bc==='all'?bres.every(x=>x.ib):bres.some(x=>x.ib)))return{ok:false};
  const mres=M.map(tf=>{let ib=motherBrk(ser[tf]);
    if(ib&&outer&&rk[tf]<rk[outer.tf]){const bf=ser[outer.tf][ser[outer.tf].length-1];if(!(ib.m.h<=bf.h&&ib.m.l>=bf.l))ib=null}
    return{tf,ib}});
  if(M.length&&!(S.ib.mc==='all'?mres.every(x=>x.ib):mres.some(x=>x.ib)))return{ok:false};
  const items=[...okF.map(x=>({role:'formed',tf:x.tf,ib:x.ib})),...bres.filter(x=>x.ib).map(x=>({role:'breakout',tf:x.tf,ib:x.ib})),...mres.filter(x=>x.ib).map(x=>({role:'mbreak',tf:x.tf,ib:x.ib}))];
  return items.length?{ok:true,items}:{ok:false}}
async function evalVol(sym){
  const b=await series(sym,S.vtf),N=S.vol.n,n=b.length;
  if(n<N+2)return{ok:false};
  const last=b[n-1];let sum=0,cnt=0;
  for(let i=n-1-N;i<n-1;i++){const v=b[i].v;if(v!=null&&v>=0){sum+=v;cnt++}}
  const avg=cnt?sum/cnt:0;
  if(!(avg>0)||last.v==null)return{ok:false};
  const ratio=last.v/avg,green=last.c>last.o;
  return{ok:ratio>=S.vol.mult&&(!S.vol.green||green),vol:{v:last.v,avg,ratio,green,n:N}}}
(window.__pp=window.__pp||[]).push(2);

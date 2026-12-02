const fvol=x=>x>=1e7?(x/1e7).toFixed(2)+' Cr':x>=1e5?(x/1e5).toFixed(2)+' L':x>=1e3?(x/1e3).toFixed(1)+' K':String(Math.round(x));

// Stage 2 VCP / perfect flag (daily bars)
function vcpCheck(d,P,tf){
  const T=TFC[tf||'1D'],sc=T.sc,n=d.length;if(n<T.vmin)return null;
  const rs=Math.sqrt(sc),fw=sc===1?60:Math.max(3,Math.round(60/sc)),pw=sc===1?80:Math.max(4,Math.round(80/sc)),vp=sc===1?50:Math.max(3,Math.round(50/sc));
  const minb=sc===1?P.minb:Math.max(1,Math.ceil(P.minb/sc)),maxb=sc===1?P.maxb:Math.max(minb,Math.ceil(P.maxb/sc));
  const l5=Math.max(1,Math.round(5/sc)),minPre=sc===1?10:Math.max(2,Math.round(10/sc)),minBd=sc===1?4:2,minHalf=sc===1?2:1;
  const c=d.map(x=>x.c),h=d.map(x=>x.h),l=d.map(x=>x.l),v=d.map(x=>x.v||0),s50=smaArr(c,T.m1),s200=smaArr(c,T.m3),i=n-1;
  const avg=(a,i0,i1)=>{if(i1<=i0)return 0;let s=0;for(let k=i0;k<i1;k++)s+=a[k];return s/(i1-i0)};
  const rg=k=>(h[k]-l[k])/c[k]*100,avgR=(i0,i1)=>{let s=0;for(let k=i0;k<i1;k++)s+=rg(k);return i1>i0?s/(i1-i0):0};
  // flag top = highest high of the last fw bars; base = bars after it
  let hi=n-fw,hv=-Infinity;for(let k=n-fw;k<n;k++)if(h[k]>=hv){hv=h[k];hi=k}
  const bd=n-1-hi;
  let bl=Infinity;for(let k=hi+1;k<n;k++)if(l[k]<bl)bl=l[k];if(bl===Infinity)bl=l[hi];
  const depth=(hv-bl)/hv*100;
  // prior uptrend (pole): from the lowest low in the pw bars before the top
  const ps=Math.max(0,hi-pw);let pl=Infinity,pi=ps;for(let k=ps;k<=hi;k++)if(l[k]<pl){pl=l[k];pi=k}
  const pole=(hv-pl)/pl*100;
  let path=0;for(let k=pi+1;k<=hi;k++)path+=Math.abs(c[k]-c[k-1]);
  const er=path>0?Math.abs(c[hi]-c[pi])/path:0;
  let worst=0;for(let k=pi+1;k<=hi;k++)worst=Math.min(worst,c[k]/c[k-1]-1);
  // volume
  const poleVol=avg(v,pi,hi+1),ps0=Math.max(0,pi-vp),preVol=pi-ps0>=minPre?avg(v,ps0,pi):avg(v,Math.max(0,n-vp*2-20),n);
  let val50=0;for(let k=n-vp;k<n;k++)val50+=c[k]*v[k];val50/=vp;
  // range contraction
  const poleRg=avgR(pi,hi+1),baseRg=avgR(bd>0?hi+1:hi,n);let maxRg=0;for(let k=hi+1;k<n;k++)maxRg=Math.max(maxRg,rg(k));
  // young trend: completed pullbacks since the stock last closed below the long SMA
  const st0=T.m3-1;let st=st0;for(let k=n-1;k>=st0;k--){if(c[k]<s200[k]){st=k+1;break}}
  const pb=.08*rs;let flags=0;if(st<hi){let runHi=c[st],dd=false;for(let k=st;k<hi;k++){if(c[k]>runHi){if(dd){flags++;dd=false}runHi=c[k]}else if((runHi-c[k])/runHi>=pb)dd=true}}
  // volume contraction left to right
  const half=Math.floor(bd/2);
  const vc=bd>=minBd&&half>=minHalf&&avg(v,n-half,n)<avg(v,hi+1,hi+1+half)&&avg(v,n-l5,n)<avg(v,n-vp,n);
  const s2=stage2(d,tf);
  const R=[['Stage 2 uptrend',!!(s2&&s2.ok)],
    ['Strong & smooth uptrend',pole>=P.pole&&er>=.25&&worst>=-.07*rs],
    ['Good volume activity',poleVol>=1.1*preVol&&val50>=3e7*sc],
    ['Orderly pullback',bd>0&&baseRg<=poleRg&&baseRg<=4.5*rs&&maxRg<=8*rs],
    ['Base depth within limit',depth<=P.depth],
    ['Constructive base',bd>=minb&&bd<=maxb&&c[i]>s50[i]&&c[i]>=(hv+bl)/2],
    ['Young trend (1st/2nd flag)',flags<=1],
    ['Volume contraction',vc]];
  const pass=R.filter(x=>x[1]).length;
  return{ok:pass>=P.req,pass,R,depth,pole,bd,flag:flags+1}}

async function evalPivot(sym){
  const r={ok:false,hits:[]},act=S.pr;
  if(!act.length)return r;
  const touch=S.pmode==='touch',sc={};
  const ser=async tf=>sc[tf]||(sc[tf]=await series(sym,tf));
  const val=async(o,sh)=>{const b=await ser(o.tf),i=b.length-1-o.off-sh;if(i<0)return null;
    if(!isLvInd(o.ind))return{v:b[i][o.ind],bar:b[i]};
    const src=isNext(o.ind)?b[i]:b[i-1];if(!src)return null;
    if(isBox(o.ind)){const c=cprFrom(src);return{v:c.P,lo:c.lo,hi:c.hi,zone:true,bar:b[i]}}
    return{v:levelsFrom(src)[lvKey(o.ind)],bar:b[i]}};
  const zs=Z=>Z.zone?`${fmt(Z.lo)}–${fmt(Z.hi)}`:fmt(Z.v);
  const passed=[];
  for(const q of act){
    const A=await val(q.l,0),B=await val(q.r,0),lP=!isLvInd(q.l.ind),rP=!isLvInd(q.r.ind);let ok=false;
    if(A&&B&&A.v!=null&&B.v!=null&&(A.zone||B.zone||q.op==='btw')){const aZ=!!A.zone,bZ=!!B.zone,op=q.op;
      if(op==='btw'){ok=bZ&&!aZ?(A.v>=B.lo&&A.v<=B.hi):aZ&&!bZ?(B.v>=A.lo&&B.v<=A.hi):aZ&&bZ?(A.lo>=B.lo&&A.hi<=B.hi):false}
      else if(bZ&&!aZ){const X=(op==='xa'||op==='xb')?await val(q.l,1):null;
        ok=op==='gte'?A.v>=B.hi:op==='gt'?A.v>B.hi:op==='lte'?A.v<=B.lo:op==='lt'?A.v<B.lo:op==='xa'?(!!X&&X.v<=B.hi&&A.v>B.hi):(!!X&&X.v>=B.lo&&A.v<B.lo)}
      else if(aZ&&!bZ){const X=(op==='xa'||op==='xb')?await val(q.l,1):null;
        ok=op==='gte'?A.lo>=B.v:op==='gt'?A.lo>B.v:op==='lte'?A.hi<=B.v:op==='lt'?A.hi<B.v:op==='xa'?(!!X&&X.lo<=B.v&&A.lo>B.v):(!!X&&X.hi>=B.v&&A.hi<B.v)}
      else ok=op==='gte'?A.lo>=B.hi:op==='gt'?A.lo>B.hi:op==='lte'?A.hi<=B.lo:op==='lt'?A.hi<B.lo:false;
      if(ok)r.hits.push({t:'rule',q,lv:A.v,rv:B.v,lvs:zs(A),rvs:zs(B),touch:false})}
    else if(A&&B&&A.v!=null&&B.v!=null){const a=A.v,b=B.v;
      if(q.op==='gte')ok=a>=b;else if(q.op==='lte')ok=a<=b;else if(q.op==='gt')ok=a>b;else if(q.op==='lt')ok=a<b;
      else{
        if(touch&&lP!==rP){const pb=lP?A.bar:B.bar,lv=lP?b:a;ok=pb.l<=lv&&lv<=pb.h}
        else{let pa=a,pb2=b; // level vs price: the level stays fixed, price is compared with its previous candle
          if(lP===rP){const X=await val(q.l,1),Y=await val(q.r,1);pa=X?X.v:null;pb2=Y?Y.v:null}
          else if(lP){const X=await val(q.l,1);pa=X?X.v:null}
          else{const Y=await val(q.r,1);pb2=Y?Y.v:null}
          if(pa!=null&&pb2!=null)ok=q.op==='xa'?(pa<=pb2&&a>b):(pa>=pb2&&a<b)}}
      if(ok)r.hits.push({t:'rule',q,lv:a,rv:b,touch:touch&&lP!==rP&&(q.op==='xa'||q.op==='xb')})}
    passed.push(ok)}
  const lvOk=S.comb==='any'?passed.some(Boolean):passed.every(Boolean);
  if(!lvOk)r.hits=[];
  r.ok=lvOk;
  if(lvOk){
    const po=act.map(q=>[q.l,q.r]).flat().find(o=>!isLvInd(o.ind)),cs=await ser(po?po.tf:'1D'),lv=[];
    for(const tf of ALLTF){
      try{await ser(tf)}catch(e){continue}
      for(const k of ['L3','R3','S1','R1','PP']){
        let o=null,pi=-1;act.forEach((q,i)=>{if(o)return;for(const x of [q.l,q.r])if(!o&&isLvInd(x.ind)&&lvKey(x.ind)===k&&x.tf===tf){o=x;pi=i}});
        const oo=o||{tf,off:0,ind:'t'+k},g=await val(oo,0);if(!g)continue;
        lv.push({k,tf,v:g.v,ind:oo.ind,hit:pi>=0&&passed[pi]})}}
    for(const [i,q] of act.entries())for(const x of [q.l,q.r])if(isBox(x.ind)&&!lv.some(l=>l.k==='BC'&&l.tf===x.tf)){const g=await val(x,0);if(g&&g.zone){lv.push({k:'BC',tf:x.tf,v:g.lo,ind:x.ind,hit:passed[i]},{k:'TC',tf:x.tf,v:g.hi,ind:x.ind,hit:passed[i]})}}
    r.map={bars:cs.slice(-14),cmp:cs[cs.length-1].c,lv}}
  return r}

async function evalMA(sym){
  const r={ok:false,hits:[],vals:[]};
  const cs=await series(sym,S.mtf);
  if(cs.length<2)return r;
  const n=cs.length,mk=S.msrc,last=cs[n-1][mk],prev=cs[n-2][mk];
  const oks={};
  for(const m of S.mas){if(m.mode==='off')continue;
    const ms=await series(sym,m.tf);
    const a=maValue(ms,m.type,m.n);
    if(a==null){oks[m.id]=false;continue}
    r.vals.push({s:m.type.toUpperCase()+m.n+' '+LTFS[m.tf],full:m.type.toUpperCase()+' '+m.n+' '+TFN[m.tf],v:a,id:m.id});
    // Close = Latest Close timeframe chosen above; MA = the MA's own timeframe, type and period
    const mode=m.mode;
    const lb=cs[n-1],tch=S.mmode==='touch'&&(mode==='xa'||mode==='xb');
    const ok=tch?(lb.l<=a&&a<=lb.h)
            :mode==='xa'?(prev<=a&&last>a)
            :mode==='xb'?(prev>=a&&last<a)
            :mode==='gte'?(last>=a)
            :mode==='lte'?(last<=a):false;
    oks[m.id]=ok;if(ok)r.hits.push({t:'ma',k:m.id,name:maName(m),v:a,mode,touch:tch,src:mk})}
  {const ids=Object.keys(oks),pk=S.mpick.filter(q=>ids.includes(q)),use=pk.length?pk:ids;
   r.ok=use.length>0&&(S.mcomb==='any'?use.some(q=>oks[q]):use.every(q=>oks[q]))}
  return r}

async function evalStock(st){
  const sym=st.s,o={st,res:{},ok:false,n:0},act=activeScans();
  const dly=await series(sym,'1D');
  if(dly.length<2){o.err='data';return o}
  o.price=dly[dly.length-1].c;o.chg=(o.price/dly[dly.length-2].c-1)*100;
  if(BT.cutD){const raw=await base(sym,'d');if(raw.length&&raw[raw.length-1].t>dly[dly.length-1].t)o.since=(raw[raw.length-1].c/o.price-1)*100}
  await Promise.all(act.map(async k=>{
    if(k==='pivot')o.res.pivot=await evalPivot(sym);
    else if(k==='ma')o.res.ma=await evalMA(sym);
    else if(k==='s2'){const items=[],rs=[];for(const tf of S.s2.t){const b=tf==='1D'?dly:await series(sym,tf),x=stage2(b,tf),ok=!!(x&&x.ok);rs.push(ok);if(ok)items.push({tf,s2:x})}
      o.res.s2={ok:rs.length>0&&(S.s2.c==='all'?rs.every(Boolean):rs.some(Boolean)),items}}
    else if(k==='fvg'){const items=[],rs=[];
      for(const tf of S.fvg.t){const b=await series(sym,tf);let x=fvgCheck(b,S.fvg,o.price);
        if(x&&S.fvg.cc!=='off'){const cb=await series(sym,S.fvg.ct),n=cb.length,top=Math.max(...x.zs.map(z=>z.hi)),bot=Math.min(...x.zs.map(z=>z.lo));let ok=false;
          if(n>=2){const c1=cb[n-1].c,c0=cb[n-2].c,cc=S.fvg.cc;
            ok=cc==='xa'?(c0<=top&&c1>top):cc==='xb'?(c0>=bot&&c1<bot):cc==='gte'?c1>=top:cc==='lte'?c1<=bot:cc==='btw'?(c1>=bot&&c1<=top):(c1>top&&c0<=top&&cb.slice(Math.max(0,n-32),n-2).some(q=>q.c>top));
            x.cl={c1,c0,top,bot,tf:S.fvg.ct}}
          if(!ok)x=null}
        rs.push(!!x);if(x)items.push({tf,x})}
      o.res.fvg={ok:rs.length>0&&(S.fvg.c==='all'?rs.every(Boolean):rs.some(Boolean)),items}}
    else if(k==='icpr'){const items=[],rs=[];
      for(const tf of S.icpr.t){const b=await series(sym,tf),x=b.length>=FRI[S.icpr.p]?cprFrom(b[b.length-FRI[S.icpr.p]]):null;let ok=false,side='';
        if(x){const lIn=x.L3>=x.lo&&x.L3<=x.hi,rIn=x.R3>=x.lo&&x.R3<=x.hi;
          if(lIn&&!rIn){ok=true;side='bull'}else if(rIn&&!lIn){ok=true;side='bear'}
          if(ok&&S.icpr.d!=='both'&&side!==S.icpr.d)ok=false}
        if(ok&&S.icpr.cc!=='off'){const cb=await series(sym,S.icpr.ct),n=cb.length;ok=false;
          if(n>=2){const c1=cb[n-1].c,c0=cb[n-2].c,cc=S.icpr.cc;
            ok=cc==='xa'?(c0<=x.hi&&c1>x.hi):cc==='xb'?(c0>=x.lo&&c1<x.lo):cc==='gte'?c1>=x.hi:cc==='lte'?c1<=x.lo:(c1>=x.lo&&c1<=x.hi)}}
        rs.push(ok);if(ok)items.push({tf,x,side})}
      o.res.icpr={ok:rs.length>0&&(S.icpr.c==='all'?rs.every(Boolean):rs.some(Boolean)),items}}
    else if(k==='ib')o.res.ib=await evalIB(sym);
    else if(k==='vol')o.res.vol=await evalVol(sym);
    else if(k==='vcp'){const items=[],rs=[];for(const tf of S.vcpt.t){const b=tf==='1D'?dly:await series(sym,tf),x=vcpCheck(b,S.vcp,tf),ok=!!(x&&x.ok);rs.push(ok);if(ok)items.push({tf,v:Object.assign(x,{cx:b.slice(-(x.bd+13))})})}
      o.res.vcp={ok:rs.length>0&&(S.vcpt.c==='all'?rs.every(Boolean):rs.some(Boolean)),items}}}));
  o.n=act.filter(k=>o.res[k]&&o.res[k].ok).length;
  o.ok=S.scomb==='all'?o.n===act.length:o.n>0;
  return o}

// ---------- universe ----------
function parseCSV(t){return t.split(/\r?\n/).filter(l=>l.trim()).map(l=>{const o=[];let c='',q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===','&&!q){o.push(c.trim());c=''}else c+=ch}o.push(c.trim());return o})}
const NOTSTK=new Set(['NIFTY','BANKNIFTY','FINNIFTY','MIDCPNIFTY','NIFTYNXT50','SYMBOL']);
async function loadUniverse(force){
  const us=$('#ustat');
  let c;try{c=JSON.parse(localStorage.cps_uni||'null')}catch(e){}
  if(!force&&c&&Date.now()-c.ts<6048e5){STK=c.d;us.textContent=`Stock list: ${Object.keys(STK).length} stocks (saved)`;return}
  const d={};const bad=[];let okc=0;
  for(const[k,alts]of Object.entries(LISTS)){
    let done=false;
    for(const urls of alts){
      if(done)break;
      try{
        us.textContent='Loading: '+k+' …';
        const part={};
        for(const u of urls){
          const r=await fetch(px(u));if(!r.ok)throw 0;
          const rows=parseCSV(await r.text());
          const hd=rows.findIndex(r=>r.some(x=>/^symbol$/i.test(x)));if(hd<0)throw 0;
          const H=rows[hd].map(x=>x.trim().toUpperCase());
          const iS=H.indexOf('SYMBOL'),iN=H.findIndex(x=>x==='COMPANY NAME'||x==='NAME OF COMPANY'||x==='UNDERLYING'),iI=H.indexOf('INDUSTRY'),iR=H.indexOf('SERIES');
          let n=0;
          for(const r of rows.slice(hd+1)){
            const s=(r[iS]||'').trim();if(!s||NOTSTK.has(s)||/\s/.test(s))continue;
            if(k==='all'&&iR>=0&&(r[iR]||'').trim()!=='EQ')continue;
            const o=part[s]||(part[s]={n:'',sec:''});
            if(!o.n&&iN>=0)o.n=r[iN]||s;
            if(iI>=0&&r[iI]&&!o.sec)o.sec=ALIAS[r[iI]]||r[iI];
            n++}
          if(!n)throw 0}
        for(const[s,v]of Object.entries(part)){
          const o=d[s]||(d[s]={n:'',sec:'',f:[]});
          if(!o.n)o.n=v.n;if(!o.sec)o.sec=v.sec;
          if(!o.f.includes(k))o.f.push(k)}
        done=true;okc++}catch(e){}
    }
    if(!done)bad.push(k)}
  if(!okc){FALLBACK.forEach(([s,n,sec])=>d[s]={n,sec,f:['nifty50','nifty200','nifty500','fno','all']});
    us.textContent='⚠ NSE lists not found, running on the built-in Nifty 50 only. Enter the Worker URL and tap 🔄.'}
  else us.textContent=`Stock list: ${Object.keys(d).length} stocks${bad.length?' · not found: '+bad.join(', '):''}`;
  Object.values(d).forEach(o=>{if(!o.sec)o.sec='Unclassified'});
  STK=d;if(okc)try{localStorage.cps_uni=JSON.stringify({ts:Date.now(),d})}catch(e){}}
(window.__pp=window.__pp||[]).push(3);


try{if(/[?&]reset=1/.test(location.search))localStorage.removeItem('cps_state')}catch(e){}
window.addEventListener('error',function(e){try{var d=document.getElementById('errbn');if(!d){d=document.createElement('div');d.id='errbn';d.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#7f1d1d;color:#fff;font:12px/1.4 sans-serif;padding:8px 10px';document.body.appendChild(d)}d.textContent='App error: '+e.message+' (line '+e.lineno+') — please send a screenshot'}catch(x){}});

const $=s=>document.querySelector(s);
const cl=(x,a,b,d)=>{x=+x;return isFinite(x)?Math.min(b,Math.max(a,x)):d};
const LVN={L3:'Camarilla L3',R3:'Camarilla R3',S1:'Pivot S1',R1:'Pivot R1',PP:'Pivot Point'};
const SCANS=[['pivot','Pivot Scan'],['ma','MA Scan'],['s2','Stage 2'],['ib','Inside Bar'],['vcp','Stage 2 VCP'],['vol','Volume Spike'],['icpr','Inside Camarilla CPR'],['fvg','FVG + Order Block']];
const SCN=Object.fromEntries(SCANS);
const FZK=[['BF','Bullish FVG'],['BO','Bullish Order Block'],['SF','Bearish FVG'],['SO','Bearish Order Block']];
const UNI=[['nifty50','Nifty 50'],['nifty200','Nifty 200'],['nifty500','Nifty 500'],['midcap250','Midcap 250'],['smallcap250','Smallcap 250'],['fno','F&O'],['all','All NSE']];
const CTF=[['1m','1 min'],['5m','5 min'],['15m','15 min'],['30m','30 min'],['1h','1 hour'],['1D','Daily'],['1W','Weekly'],['1M','Monthly'],['1Q','Quarterly'],['6M','Half-yearly'],['1Y','Yearly']];
const CTFV=CTF.map(x=>x[0]);
const LTF=[['1D','Daily'],['1W','Weekly'],['1M','Monthly'],['1Q','Quarterly'],['6M','Half-yearly'],['1Y','Yearly']];
const LCOND=['xa','xb','gte','lte','gt','lt','btw'];
const LCN={xa:'Crossed Above',xb:'Crossed Below',gte:'≥ Greater than or equal',lte:'≤ Less than or equal',gt:'> Greater than',lt:'< Less than',btw:'⟷ In between'};
const LSYM={xa:'▲',xb:'▼',gte:'≥',lte:'≤',gt:'>',lt:'<',btw:'⟷'};
const SRCK=['c','h','l','o'],SRCN={c:'Close',h:'High',l:'Low',o:'Open'};
const ALLTF=['1D','1W','1M','1Q','6M','1Y'];
const LVCOL={L3:'#5cc8ff',R3:'#ff7eb8',S1:'#86efac',R1:'#fb923c',PP:'#e5e7eb',BC:'#a78bfa',TC:'#a78bfa'};
const TFDASH={'1D':'','1W':'7 3','1M':'11 3 2 3','1Q':'2 3','6M':'14 4','1Y':'1 2.5'};
const IND_P=[['c','Close'],['o','Open'],['h','High'],['l','Low']];
const INDALL=[...IND_P,...Object.entries(LVN),['CPR','CPR Box'],...Object.entries(LVN).map(([k,n])=>['t'+k,'Tomorrow '+n]),['tCPR','Tomorrow CPR Box']];
const INDN=Object.fromEntries(INDALL);
const isBox=i=>i==='CPR'||i==='tCPR',isLvInd=i=>i.length>1,isNext=i=>i[0]==='t',lvKey=i=>isNext(i)?i.slice(1):i;
const TFNM=Object.fromEntries(CTF),UNIT={'1D':'day','1W':'week','1M':'month','1Q':'quarter','6M':'half-year','1Y':'year'};
const offLab=(tf,n)=>n===0?'Latest candle':`${n} ${UNIT[tf]||'candle'}${n>1?'s':''} ago`;
const opTxt=o=>`${TFNM[o.tf]||o.tf}${o.off?' ('+o.off+' ago)':''} » ${INDN[o.ind]}`;
const ruleTxt=q=>`${opTxt(q.l)}  ${q.op==='xa'?'▲ ':q.op==='xb'?'▼ ':''}${LCN[q.op]}  ${opTxt(q.r)}`;
const FRN={next:'Next',cur:'Current',prev:'Previous'},FRI={next:1,cur:2,prev:3},FRO=[['next','Next period'],['cur','Current period'],['prev','Previous period']];
const CLO=[['cur','Current close (latest candle)'],['pD','Previous Day close'],['pW','Previous Week close'],['pM','Previous Month close'],['pQ','Previous Quarter close'],['pH','Previous Half-year close'],['pY','Previous Year close']];
const CLTF={pD:'1D',pW:'1W',pM:'1M',pQ:'1Q',pH:'6M',pY:'1Y'},CLN=Object.fromEntries(CLO);
const LTFS={'1D':'D','1W':'W','1M':'M','1Q':'Q','6M':'H','1Y':'Y'};
const MAT={xa:'▲ Crossed Above',xb:'▼ Crossed Below',gte:'≥',lte:'≤'};
const MAMODES=['off','xa','xb','gte','lte'];
const MAOPT=[['off','Off'],['xa','Crossed Above (from below)'],['xb','Crossed Below (from above)'],['gte','Greater than or equal to (≥)'],['lte','Less than or equal to (≤)']];
const MATYPES=[['sma','SMA'],['ema','EMA'],['hma','HMA']];
const MATF=[['1D','Daily'],['1W','Weekly'],['1M','Monthly']];
const TFN={'1D':'Daily','1W':'Weekly','1M':'Monthly'};
const DEFMAS=[{k:'d20',id:'m1',type:'sma',n:20,tf:'1D'},{k:'d50',id:'m2',type:'sma',n:50,tf:'1D'},{k:'d200',id:'m3',type:'sma',n:200,tf:'1D'},{k:'w20',id:'m4',type:'sma',n:20,tf:'1W'},{k:'w200',id:'m5',type:'sma',n:200,tf:'1W'}];
const NI='https://niftyindices.com/IndexConstituent/';
const LISTS={
 nifty500:[[NI+'ind_nifty500list.csv']],
 nifty200:[[NI+'ind_nifty200list.csv']],
 nifty50:[[NI+'ind_nifty50list.csv']],
 midcap250:[[NI+'ind_niftymidcap250list.csv'],[NI+'ind_niftymidcap150list.csv',NI+'ind_niftysmallcap100list.csv']],
 smallcap250:[[NI+'ind_niftysmallcap250list.csv']],
 fno:[['https://nsearchives.nseindia.com/content/fo/fo_mktlots.csv'],['https://archives.nseindia.com/content/fo/fo_mktlots.csv']],
 all:[['https://archives.nseindia.com/content/equities/EQUITY_L.csv'],['https://nsearchives.nseindia.com/content/equities/EQUITY_L.csv']]};
const ALIAS={'Fast Moving Consumer Goods':'FMCG','Information Technology':'IT','Automobile and Auto Components':'Auto','Oil Gas & Consumable Fuels':'Oil & Gas','Media Entertainment & Publication':'Media','Financial Services':'Financial Services','Telecommunication':'Telecom'};
const FALLBACK=[['RELIANCE','Reliance Industries','Oil & Gas'],['TCS','TCS','IT'],['HDFCBANK','HDFC Bank','Financial Services'],['ICICIBANK','ICICI Bank','Financial Services'],['INFY','Infosys','IT'],['BHARTIARTL','Bharti Airtel','Telecom'],['ITC','ITC','FMCG'],['SBIN','State Bank of India','Financial Services'],['LT','Larsen & Toubro','Construction'],['HINDUNILVR','Hindustan Unilever','FMCG'],['KOTAKBANK','Kotak Mahindra Bank','Financial Services'],['AXISBANK','Axis Bank','Financial Services'],['BAJFINANCE','Bajaj Finance','Financial Services'],['MARUTI','Maruti Suzuki','Auto'],['SUNPHARMA','Sun Pharma','Healthcare'],['M&M','Mahindra & Mahindra','Auto'],['HCLTECH','HCL Tech','IT'],['NTPC','NTPC','Power'],['ULTRACEMCO','UltraTech Cement','Construction Materials'],['TITAN','Titan','Consumer Durables'],['ASIANPAINT','Asian Paints','Consumer Durables'],['BAJAJFINSV','Bajaj Finserv','Financial Services'],['POWERGRID','Power Grid','Power'],['ADANIENT','Adani Enterprises','Metals & Mining'],['ADANIPORTS','Adani Ports','Services'],['ONGC','ONGC','Oil & Gas'],['COALINDIA','Coal India','Oil & Gas'],['JSWSTEEL','JSW Steel','Metals & Mining'],['TATASTEEL','Tata Steel','Metals & Mining'],['NESTLEIND','Nestle India','FMCG'],['WIPRO','Wipro','IT'],['TECHM','Tech Mahindra','IT'],['HINDALCO','Hindalco','Metals & Mining'],['GRASIM','Grasim','Construction Materials'],['CIPLA','Cipla','Healthcare'],['DRREDDY','Dr Reddys','Healthcare'],['EICHERMOT','Eicher Motors','Auto'],['BAJAJ-AUTO','Bajaj Auto','Auto'],['HEROMOTOCO','Hero MotoCorp','Auto'],['APOLLOHOSP','Apollo Hospitals','Healthcare'],['BRITANNIA','Britannia','FMCG'],['SBILIFE','SBI Life','Financial Services'],['HDFCLIFE','HDFC Life','Financial Services'],['TRENT','Trent','Consumer Services'],['INDUSINDBK','IndusInd Bank','Financial Services'],['SHRIRAMFIN','Shriram Finance','Financial Services'],['BEL','Bharat Electronics','Capital Goods'],['TATACONSUMER','Tata Consumer','FMCG'],['JIOFIN','Jio Financial','Financial Services'],['INDIGO','InterGlobe Aviation','Services']];

// ---------- state ----------
const DEF={uni:'nifty500',ctf:'1D',side:'above',lmode:'next',comb:'any',view:'sector',
 lv:{L3:[],R3:[],S1:[],R1:[]},ma:{d20:'off',d50:'off',d200:'off',w20:'off',w200:'off'},mas:null,
 mtf:undefined,scans:['pivot'],scomb:'any',s2:undefined,icpr:undefined,fvg:undefined,vcpt:undefined,ib:undefined,ibtf:'1D',vtf:'1D',vol:{n:20,mult:2,green:0},ibmode:'form',pmode:'cross',mmode:'cross',mcomb:'all',mpick:[],psrc:'c',msrc:'c',vcp:{pole:30,depth:20,minb:5,maxb:40,req:8},worker:'',auto:'0'};
let S=JSON.parse(JSON.stringify(DEF));
try{S=JSON.parse(JSON.stringify(Object.assign({},DEF,JSON.parse(localStorage.cps_state||'{}'))))}catch(e){}
function fixS(){
  if(!Array.isArray(S.mas)){const old=S.ma||{};S.mas=DEFMAS.map(m=>({id:m.id,type:m.type,n:m.n,tf:m.tf,mode:MAMODES.includes(old[m.k])?old[m.k]:'off'}))}
  const seen=new Set();
  S.mas=S.mas.filter(m=>m&&typeof m==='object').map((m,i)=>{
    let id=String(m.id||'');if(!id||seen.has(id))id='m'+Date.now().toString(36)+i;seen.add(id);
    return{id,type:['sma','ema','hma'].includes(m.type)?m.type:'sma',n:Math.round(cl(m.n,2,500,20)),tf:['1D','1W','1M'].includes(m.tf)?m.tf:'1D',mode:MAMODES.includes(m.mode)?m.mode:'off'}});
  {const old={cond:S.side==='below'?'xb':'xa',from:S.lmode==='cur'?'cur':'next',multi:S.comb==='all'?'all':'any'},lc={};
   for(const k of Object.keys(DEF.lv)){const x=(S.lc||{})[k]||old;lc[k]={cond:LCOND.includes(x.cond)?x.cond:old.cond,from:x.from==='cur'?'cur':'next',multi:x.multi==='all'?'all':'any'}}
   S.lc=lc}
  const lv={};for(const k of Object.keys(DEF.lv))lv[k]=Array.isArray((S.lv||{})[k])?S.lv[k].filter(t=>LTF.some(x=>x[0]===t)):[];S.lv=lv;
  if(!Array.isArray(S.pr)){ // migrate: old per-level timeframes become individual rules
    S.pr=[];let n=0,multiAll=false;
    for(const k of Object.keys(DEF.lv)){if(S.lv[k].length>1&&S.lc[k].multi==='all')multiAll=true;
      for(const tf of S.lv[k])S.pr.push({id:'r'+(n++),k,tf,cond:S.lc[k].cond,from:S.lc[k].from,cl:'cur'})}
    if(S.comb!=='all'&&multiAll&&Object.values(S.lv).filter(a=>a.length).length===1)S.comb='all'}
  {const seenR=new Set();
   const so=o=>{o=o||{};const ind=INDN[o.ind]?o.ind:'c',tf=(isLvInd(ind)?LTF:CTF).some(x=>x[0]===o.tf)?o.tf:'1D';return{tf,off:Math.min(12,Math.max(0,Math.round(+o.off||0))),ind}};
   S.pr=S.pr.filter(r=>r&&typeof r==='object').map((r,i)=>{
    let id=String(r.id||'');if(!id||seenR.has(id))id='r'+Date.now().toString(36)+i;seenR.add(id);
    if(r.l&&r.r)return{id,l:so(r.l),op:LCOND.includes(r.op)?r.op:'xa',r:so(r.r)};
    if(!DEF.lv[r.k]||!LTF.some(x=>x[0]===r.tf))return null; // old shape: level k on tf, close from the Latest Close timeframe
    const fr=r.from==='prev'?'prev':r.from==='cur'?'cur':'next';
    return{id,l:so({tf:S.ctf,off:0,ind:S.psrc}),op:LCOND.includes(r.cond)?r.cond:'xa',r:so({tf:r.tf,off:fr==='prev'?1:0,ind:fr==='next'?'t'+r.k:r.k})}}).filter(Boolean);
   S.comb=S.comb==='all'?'all':'any'}
  S.scans=(Array.isArray(S.scans)?S.scans:['pivot']).filter((k,i,a)=>SCN[k]&&a.indexOf(k)===i);
  if(!CTFV.includes(S.mtf)){ // migrate old settings: MA conditions used to live inside Pivot Scan
    S.mtf=CTFV.includes(S.ctf)?S.ctf:'1D';
    if(S.scans.includes('pivot')&&S.mas.some(m=>m.mode!=='off')){
      if(!S.scans.includes('ma'))S.scans.push('ma');
      if(Object.values(S.lv).some(a=>a.length))S.scomb='all'}}
  S.scomb=S.scomb==='all'?'all':'any';
  S.ibtf=['1D','1W','1M'].includes(S.ibtf)?S.ibtf:'1D';
  S.ibmode=S.ibmode==='brk'?'brk':'form';
  {const tf2=a=>(Array.isArray(a)?a:[]).filter(t=>['1D','1W','1M'].includes(t));
   for(const k of ['s2','vcpt']){const o=S[k]&&typeof S[k]==='object'?S[k]:{t:['1D'],c:'any'};S[k]={t:tf2(o.t),c:o.c==='all'?'all':'any'}}}
  {const o=S.icpr&&typeof S.icpr==='object'?S.icpr:{t:['1M'],c:'any'};S.icpr={t:(Array.isArray(o.t)?o.t:[]).filter((t,i,a)=>LTF.some(x=>x[0]===t)&&a.indexOf(t)===i),c:o.c==='all'?'all':'any',p:FRI[o.p]?o.p:'next',d:['bull','bear'].includes(o.d)?o.d:'both',cc:['xa','xb','gte','lte','btw'].includes(o.cc)?o.cc:'off',ct:CTF.some(q=>q[0]===o.ct)?o.ct:'1D'}}
  {const o=S.fvg&&typeof S.fvg==='object'?S.fvg:{};S.fvg={t:(Array.isArray(o.t)?o.t:['1D']).filter((t,i,a)=>['1D','1W','1M'].includes(t)&&a.indexOf(t)===i),c:o.c==='all'?'all':'any',k:(Array.isArray(o.k)?o.k:[]).filter((t,i,a)=>FZK.some(q=>q[0]===t)&&a.indexOf(t)===i),n:[5,10,20,30,50].includes(+o.n)?+o.n:20,g:[0,0.5,1,2,3].includes(+o.g)&&o.g!==undefined?+o.g:1,cc:['xa','xb','gte','lte','btw','rt'].includes(o.cc)?o.cc:'off',ct:CTF.some(q=>q[0]===o.ct)?o.ct:'1D'}}
  {const tfs=a=>(Array.isArray(a)?a:[]).filter(t=>['1D','1W','1M'].includes(t));
   const o=S.ib&&typeof S.ib==='object'?S.ib:(S.ibmode==='brk'?{f:[],b:[S.ibtf]}:{f:[S.ibtf],b:[]});
   S.ib={f:tfs(o.f),fc:o.fc==='all'?'all':'any',b:tfs(o.b),bc:o.bc==='all'?'all':'any',m:tfs(o.m),mc:o.mc==='all'?'all':'any'}}
  S.vtf=CTFV.includes(S.vtf)?S.vtf:'1D';
  {const o=Object.assign({},DEF.vol,S.vol||{});o.n=Math.round(cl(o.n,3,200,20));o.mult=cl(o.mult,1,50,2);o.green=o.green?1:0;S.vol=o}
  S.psrc=SRCK.includes(S.psrc)?S.psrc:'c';S.msrc=SRCK.includes(S.msrc)?S.msrc:'c';S.pmode=S.pmode==='touch'?'touch':'cross';S.mmode=S.mmode==='touch'?'touch':'cross';S.mcomb=S.mcomb==='any'?'any':'all';S.mpick=(Array.isArray(S.mpick)?S.mpick:[]).filter((q,i,a)=>S.mas.some(m=>m.id===q)&&a.indexOf(q)===i);
  const v=Object.assign({},DEF.vcp,S.vcp||{});
  v.pole=cl(v.pole,5,300,30);v.depth=cl(v.depth,3,60,20);v.minb=Math.round(cl(v.minb,3,60,5));v.maxb=Math.round(cl(v.maxb,5,120,40));v.req=Math.round(cl(v.req,5,8,8));
  if(v.minb>v.maxb)[v.minb,v.maxb]=[v.maxb,v.minb];
  S.vcp=v}
(window.__pp=window.__pp||[]).push(1);

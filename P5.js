function drawControls(){drawPresets();
  const warn=S.scans.includes('pivot')&&!anyLv()?'Pivot Scan: add at least one level rule.':S.scans.includes('ma')&&!anyMA()?'MA Scan: set a condition on at least one MA.':S.scans.includes('ib')&&!(S.ib.f.length||S.ib.b.length||S.ib.m.length)?'Inside Bar: pick at least one timeframe in step 1, 2 or 3.':S.scans.includes('fvg')&&!(S.fvg.t.length&&S.fvg.k.length)?'FVG + Order Block: pick at least one zone type and one timeframe.':S.scans.includes('icpr')&&!S.icpr.t.length?'Inside Camarilla CPR: pick at least one timeframe.':S.scans.includes('s2')&&!S.s2.t.length?'Stage 2: pick at least one timeframe.':S.scans.includes('vcp')&&!S.vcpt.t.length?'Stage 2 VCP: pick at least one timeframe.':'';
  const tip=S.scans.length>1?(S.scomb==='all'?'Showing only stocks that match ALL selected scans.':'Showing stocks that match ANY selected scan. Stocks matching several scans are marked ★ and listed first.'):'';
  $('#builder').innerHTML=`
<div class="ui-card ui-top"><div class="ui-body">
<div class="ui-grid">${fld('Universe',dd('data-g="uni"',UNI,S.uni))}${fld('Results view',dd('data-g="view"',[['sector','Sector-wise'],['list','List']],S.view))}</div>
${fld('When more than one scan is switched on',dd('data-g="scomb"',[['any','Any scan matches (OR)'],['all','All scans must match (AND)']],S.scomb))}
${tip?`<div class="note">${tip}</div>`:''}
<div class="ui-lab" style="margin-top:14px">⏪ BACKTEST (optional)</div>
<div class="ui-grid"><div class="ui-fld"><div class="ui-lab">Date</div><input type="date" data-bt="d" value="${BT.d}" max="${new Date(Date.now()+19800000).toISOString().slice(0,10)}"></div>
<div class="ui-fld"><div class="ui-lab">Time (1 min–1 hour only)</div><input type="time" data-bt="t" value="${BT.t}" ${BT.d?'':'disabled'}></div></div>
${BT.d?`<div class="ui-row2"><button class="ib" data-bt="clear">✖ Clear backtest (back to live)</button></div>`:''}
<div class="note">${BT.d?'Showing what the scan would have shown at the close of that day. Time is needed only for 1 min–1 hour candles (blank = day close). Intraday history is limited by Yahoo: 1 min ≈ 7 days, 5/15/30 min ≈ 60 days, 1 hour ≈ 2 years; older dates show errors. Stock list is today\'s list. Backtest is not saved: reopening the app returns to live.':'Leave empty for live. Pick a past date to see which stocks matched on that day. Daily/Weekly/Monthly scans need only the date.'}</div>
</div></div>
${warn?`<div class="ui-warn">⚠ ${warn}</div>`:''}
`+SCANS.map(([k,l])=>{const on=S.scans.includes(k),o=openUI.has('c-'+k);
  try{return `<div class="ui-card ${on?'on':''} ${o?'ui-open':''}"><div class="ui-head" data-tg="c-${k}"><div class="ui-ico">${SICON[k]}</div><div class="ui-tt"><b>${l}</b><small>${on?summ(k):'Off · tap the switch to use this scan'}</small></div><button class="ui-sw ${on?'on':''}" data-g="scan" data-v="${k}" aria-label="Switch ${l} on or off"></button><span class="ui-chev">▾</span></div>${o?`<div class="ui-body">${scanBody(k)}</div>`:''}</div>`}catch(e){return `<div class="ui-card"><div class="ui-head"><div class="ui-ico">${SICON[k]||'⚠️'}</div><div class="ui-tt"><b>${l}</b><small>Display error: ${String(e.message).replace(/[<>&]/g,'')}</small></div></div></div>`}}).join('');
  $('#worker').value=S.worker||'';$('#auto').value=S.auto||'0'}
function applyG(g,v,b){
  if(g==='scan'){const i=S.scans.indexOf(v);if(i<0){S.scans.push(v);openUI.add('c-'+v)}else S.scans.splice(i,1)}
  else if(g==='ibf'||g==='ibb'||g==='ibm'){const a=S.ib[g==='ibf'?'f':g==='ibb'?'b':'m'],i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)}
  else if(g==='s2t'||g==='vcpt'){const a=S[g==='s2t'?'s2':'vcpt'].t,i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)}
  else if(g==='icprt'){const a=S.icpr.t,i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)}
  else if(g==='icprc')S.icpr.c=v;
  else if(g==='icprp')S.icpr.p=v;
  else if(g==='fvgk'||g==='fvgt'){const a=S.fvg[g==='fvgk'?'k':'t'],i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)}
  else if(g==='mpick'){const a=S.mpick,i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)}
  else if(g==='mcomb')S.mcomb=v;
  else if(g==='fvgc')S.fvg.c=v;
  else if(g==='fvgcc')S.fvg.cc=v;
  else if(g==='fvgct')S.fvg.ct=v;
  else if(g==='fvgg')S.fvg.g=+v;
  else if(g==='fvgn')S.fvg.n=+v;
  else if(g==='icprd')S.icpr.d=v;
  else if(g==='icprcc')S.icpr.cc=v;
  else if(g==='icprct')S.icpr.ct=v;
  else if(g==='s2c')S.s2.c=v;
  else if(g==='vcpc')S.vcpt.c=v;
  else if(g==='ibmc')S.ib.mc=v;
  else if(g==='ibfc')S.ib.fc=v;
  else if(g==='ibbc')S.ib.bc=v;
  else if(g==='vreq')S.vcp.req=+v;
  else if(g==='vmult')S.vol.mult=+v;
  else if(g==='vgreen')S.vol.green=+v;
  else S[g]=v;
  fixS();save();drawControls();g==='view'?render():queueScan()}
let qt;const queueScan=()=>{clearTimeout(qt);qt=setTimeout(scan,250)};
document.addEventListener('click',e=>{
  const pr=e.target.closest('[data-pr]');
  if(pr&&pr.tagName!=='SELECT'){const a=pr.dataset.pr,id=pr.dataset.id,q=S.pr.find(x=>x.id===id);
    if(a==='add'){const nid='r'+Date.now().toString(36),l=S.pr[S.pr.length-1];S.pr.push(l?Object.assign(JSON.parse(JSON.stringify(l)),{id:nid}):{id:nid,l:{tf:'1D',off:0,ind:'c'},op:'xa',r:{tf:'1M',off:0,ind:'tL3'}});openPR.add(nid);save();drawControls();queueScan();return}
    if(a==='tog'){openPR.has(id)?openPR.delete(id):openPR.add(id);drawControls();return}
    if(a==='del'&&q){S.pr=S.pr.filter(x=>x!==q);openPR.delete(id);save();drawControls();queueScan();return}
    return}
  const cb=e.target.closest('[data-bt="clear"]');if(cb){setBT('','');drawControls();queueScan();return}
  const mb=e.target.closest('[data-m]');
  if(mb){const id=mb.dataset.id,a=mb.dataset.m,m=S.mas.find(x=>x.id===id);
    if(a==='add'){const nid='m'+Date.now().toString(36);S.mas.push({id:nid,type:'sma',n:20,tf:'1D',mode:'off'});openMA.add(nid);save();drawControls();return}
    if(a==='tog'){openMA.has(id)?openMA.delete(id):openMA.add(id);drawMAs()}
    else if(m&&a==='type'){m.type=mb.dataset.v;save();drawMAs();if(m.mode!=='off')queueScan()}
    else if(m&&a==='tf'){m.tf=mb.dataset.v;save();drawMAs();if(m.mode!=='off')queueScan()}
    else if(m&&a==='del'){if(confirm('Remove '+maName(m)+'?')){S.mas=S.mas.filter(x=>x!==m);openMA.delete(id);save();drawMAs();queueScan()}}
    return}
  const pb=e.target.closest('[data-p]');
  if(pb){const i=+pb.dataset.i,a=pb.dataset.p,p=PR[i];
    if(a==='load'&&p){applyP(p);drawControls();queueScan();window.scrollTo({top:0,behavior:'smooth'})}
    else if(a==='upd'&&p){if(confirm('Overwrite "'+p.n+'" with the current settings?')){p.s=snap();savePR();drawPresets()}}
    else if(a==='def'&&p){const was=p.d;PR.forEach(x=>x.d=false);p.d=!was;savePR();drawPresets()}
    else if(a==='del'&&p){if(confirm('Delete "'+p.n+'"?')){PR.splice(i,1);savePR();drawPresets()}}
    return}
  const b=e.target.closest('[data-g]');
  if(b&&b.tagName!=='SELECT'){applyG(b.dataset.g,b.dataset.v,b);return}
  const tg=e.target.closest('[data-tg]');
  if(tg){const k=tg.dataset.tg;openUI.has(k)?openUI.delete(k):openUI.add(k);drawControls();return}
  const h=e.target.closest('[data-sec]');
  if(h){const k=h.dataset.sec;openSec.has(k)?openSec.delete(k):openSec.add(k);render();return}
  const t=e.target.closest('[data-tool]');
  if(t&&t.dataset.tool==='copy'){const l=[...results.values()].filter(r=>r.ok).map(r=>'NSE:'+r.st.s.replace(/[&-]/g,'_')).join(',');navigator.clipboard&&navigator.clipboard.writeText(l);t.textContent='✅ Copied'}
  if(t&&t.dataset.tool==='all'){const secs=new Set([...document.querySelectorAll('[data-sec]')].map(x=>x.dataset.sec));const allOpen=[...secs].every(x=>openSec.has(x));secs.forEach(x=>allOpen?openSec.delete(x):openSec.add(x));render()}
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset&&t.dataset.pr&&t.tagName==='SELECT'){const q=S.pr.find(x=>x.id===t.dataset.id);if(q){const pth=t.dataset.pr,v=t.value;
    if(pth==='op')q.op=v;else{const[sd,f]=pth.split('.');q[sd][f]=f==='off'?+v:v;if(f==='ind'&&isLvInd(v)&&!LTF.some(x=>x[0]===q[sd].tf))q[sd].tf='1D'}
    fixS();save();drawControls();queueScan()}return}
  if(t.dataset&&t.dataset.bt){if(t.dataset.bt==='d')setBT(t.value,BT.t);else setBT(BT.d,t.value);drawControls();queueScan();return}
  if(t.tagName==='SELECT'&&t.dataset.g){applyG(t.dataset.g,t.value,t);return}
  if(t.dataset.vv){S.vol[t.dataset.vv]=+t.value;fixS();save();drawControls();queueScan();return}
  if(t.dataset.vp){S.vcp[t.dataset.vp]=+t.value;fixS();save();drawControls();queueScan();return}
  const id=t.dataset.id,a=t.dataset.m;if(!a||!id)return;const m=S.mas.find(x=>x.id===id);if(!m)return;
  if(a==='mode'){m.mode=t.value;save();drawMAs();queueScan()}
  else if(a==='type'){m.type=t.value;save();drawMAs();if(m.mode!=='off')queueScan()}
  else if(a==='tf'){m.tf=t.value;save();drawMAs();if(m.mode!=='off')queueScan()}
  else if(a==='n'){m.n=Math.round(cl(t.value,2,500,m.n));save();drawMAs();if(m.mode!=='off')queueScan()}});
$('#jump').onclick=()=>{const el=$('#status');el&&el.scrollIntoView({behavior:'smooth',block:'start'})};
$('#psave').onclick=()=>{
  const n=(prompt('Name for this setting (e.g. Monthly L3 + SMA20)')||'').trim();if(!n)return;
  const old=PR.findIndex(p=>p.n===n);
  if(old>=0){if(!confirm('"'+n+'" already exists. Replace it?'))return;PR[old].s=snap()}
  else PR.push({n,s:snap(),d:false});
  savePR();drawPresets()};
$('#gear').onclick=()=>$('#set').classList.toggle('show');
$('#worker').onchange=e=>{S.worker=e.target.value;save()};
$('#auto').onchange=e=>{S.auto=e.target.value;save();setAuto()};
$('#reload').onclick=async()=>{await loadUniverse(true);queueScan()};
let at;function setAuto(){clearInterval(at);const m=+S.auto;if(m)at=setInterval(()=>{if(!document.hidden&&!BT.cutD)scan()},m*6e4)}

// ---------- scan & render ----------
let scanId=0,results=new Map(),prog={done:0,total:0,err:0},rt;
const sched=()=>{if(!rt)rt=setTimeout(()=>{rt=null;render()},300)};
async function scan(){
  const id=++scanId,list=universe();
  results=new Map();prog={done:0,total:list.length,err:0};
  if(!activeScans().length||!list.length){render();return}
  let i=0;const N=(S.worker||'').trim()?16:6;
  const run=async()=>{while(id===scanId){const k=i++;if(k>=list.length)break;const st=list[k];
    try{const r=await evalStock(st);if(id!==scanId)return;results.set(st.s,r);if(r.err)prog.err++}
    catch(e){if(id!==scanId)return;prog.err++;results.set(st.s,{st,err:String(e),res:{},n:0})}
    prog.done++;sched()}};
  await Promise.all(Array.from({length:N},run));
  if(id===scanId){prog.t=new Date();render()}}
function miniChart(ib,cp){
  let bars=ib.ctx,mi0=ib.mi;
  if(cp){const st=Math.max(0,mi0-1);bars=bars.slice(st);mi0-=st}
  const N=bars.length,W=cp?172:320,H=cp?118:170,L=cp?4:8,R=cp?56:104,T=cp?14:16,B=cp?8:12;
  let hi=Math.max(...bars.map(x=>x.h)),lo=Math.min(...bars.map(x=>x.l));
  const pad=(hi-lo)*.1||1;hi+=pad;lo-=pad;
  const y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
  const cw=(W-L-R)/N,bw=Math.max(3,Math.min(18,cw*.62)),X=j=>L+cw*j+cw/2;
  const m=ib.m,cmp=ib.cmp,mi=mi0,xr=W-R+4;
  let s=`<svg class="mini${cp?' cp':''}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Inside bar mini chart">`;
  s+=`<rect class="hm" x="${X(mi)-cw/2}" y="${T-6}" width="${cw}" height="${H-T-B+10}" rx="3"/>`;
  s+=`<rect class="hb" x="${X(mi+1)-cw/2}" y="${T-6}" width="${cw*ib.babies}" height="${H-T-B+10}" rx="3"/>`;
  s+=`<line class="lnb" x1="${L}" x2="${xr}" y1="${y(m.h)}" y2="${y(m.h)}"/>`;
  if(ib.trig)s+=`<line class="lnb" x1="${L}" x2="${xr}" y1="${y(ib.trig)}" y2="${y(ib.trig)}"/>`;
  s+=`<line class="lnl" x1="${L}" x2="${xr}" y1="${y(m.l)}" y2="${y(m.l)}"/>`;
  s+=`<line class="lnc" x1="${X(N-1)}" x2="${xr}" y1="${y(cmp)}" y2="${y(cmp)}"/>`;
  bars.forEach((b,j)=>{const cls=b.c>=b.o?'cu':'cd',x=X(j),yt=y(Math.max(b.o,b.c)),yb=y(Math.min(b.o,b.c));
    s+=`<line class="${cls}" x1="${x}" x2="${x}" y1="${y(b.h)}" y2="${y(b.l)}"/><rect class="${cls}" x="${x-bw/2}" y="${yt}" width="${bw}" height="${Math.max(1.5,yb-yt)}"/>`});
  s+=`<circle class="dc" cx="${X(N-1)}" cy="${y(cmp)}" r="2.8"/>`;
  s+=`<text class="tm" x="${X(mi)}" y="10" text-anchor="middle">M</text>`;
  for(let j=mi+1;j<=mi+ib.babies;j++)s+=`<text class="tm" x="${X(j)}" y="10" text-anchor="middle">B</text>`;
  const pf=(a,b)=>cp?'':a+b;
  const lab=[...(ib.trig?[{y:y(ib.trig),t:pf(ib.mb?'M.HIGH ':'BREAK ','')+fmt(ib.trig),c:'tb'}]:[]),...(ib.mb?[]:[{y:y(m.h),t:pf(ib.trig?'M.HIGH ':'BUY ','')+fmt(m.h),c:(ib.trig&&!cp)?'tl':'tb'}]),{y:y(cmp),t:pf('CMP ','')+fmt(cmp),c:'tc'},{y:y(m.l),t:pf('LOW ','')+fmt(m.l),c:'tl'}].sort((a,b)=>a.y-b.y);
  for(let k=1;k<lab.length;k++)if(lab[k].y<lab[k-1].y+(cp?10:12))lab[k].y=lab[k-1].y+(cp?10:12);
  lab.forEach(o=>s+=`<text class="${o.c}" x="${W-R+10}" y="${o.y+3.5}">${o.t}</text>`);
  return s+'</svg>'}
(window.__pp=window.__pp||[]).push(5);

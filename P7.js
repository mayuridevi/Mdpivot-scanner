function pivotMap(m){
  const W=340,H=270,T=14,B=10,x0=86,LEN={'1D':24,'1W':48,'1M':72,'1Q':96,'6M':120,'1Y':144},cmp=m.cmp;
  let hi=Math.max(cmp,...m.lv.map(l=>l.v)),lo=Math.min(cmp,...m.lv.map(l=>l.v));
  const pad=(hi-lo)*.04||1;hi+=pad;lo-=pad;
  const y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
  let s=`<svg class="mini" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Levels vs current price">`;
  s+=`<line x1="8" x2="${W-6}" y1="${y(cmp)}" y2="${y(cmp)}" stroke="#2f9bff" stroke-width=".8" stroke-dasharray="1 3" opacity=".7"/>`;
  {const bx={};m.lv.forEach(l=>{if(l.k==='BC'||l.k==='TC')(bx[l.tf]=bx[l.tf]||{})[l.k]=l.v});for(const tf in bx)if(bx[tf].BC!=null&&bx[tf].TC!=null){const a=Math.max(bx[tf].BC,bx[tf].TC),b2=Math.min(bx[tf].BC,bx[tf].TC);s+=`<rect x="${x0}" y="${y(a)}" width="${LEN[tf]}" height="${Math.max(2,y(b2)-y(a))}" fill="#a78bfa" fill-opacity=".22" stroke="#a78bfa" stroke-width="1"/>`}}
  m.lv.forEach(l=>{s+=`<line x1="${x0}" x2="${x0+LEN[l.tf]}" y1="${y(l.v)}" y2="${y(l.v)}" stroke="${LVCOL[l.k]}" stroke-width="${l.hit?3:1.8}" stroke-linecap="round"/>`});
  m.lv.filter(l=>Math.abs(l.v-cmp)/cmp<=.01).forEach(l=>{ // levels close to the current price: dotted line + dot
    const yy=y(l.v);
    s+=`<line x1="22" x2="22" y1="${y(cmp)}" y2="${yy}" stroke="${LVCOL[l.k]}" stroke-width="1.2" stroke-dasharray="1.5 3"/><line x1="22" x2="${x0}" y1="${yy}" y2="${yy}" stroke="${LVCOL[l.k]}" stroke-width="1.4" stroke-dasharray="1.5 3"/><circle cx="${x0}" cy="${yy}" r="3.2" fill="${LVCOL[l.k]}" stroke="#fff" stroke-width="1"/>`});
  s+=`<circle cx="22" cy="${y(cmp)}" r="5" fill="#2f9bff" stroke="#fff" stroke-width="1.4"/>`;
  s+=`<text x="32" y="${y(cmp)-8}" fill="#2f9bff" font-weight="700">${fmt(cmp)}</text>`;
  const lab=m.lv.map(l=>({y:y(l.v),x:x0+LEN[l.tf]+5,t:`${LTFS[l.tf]} ${fmt(l.v)}`,f:LVCOL[l.k],b:l.hit})).sort((a,b)=>a.y-b.y);
  for(let k=1;k<lab.length;k++)if(lab[k].y<lab[k-1].y+9.5)lab[k].y=lab[k-1].y+9.5;
  lab.forEach(o=>s+=`<rect x="${o.x-1}" y="${o.y-6}" width="${o.t.length*5.6+3}" height="9.5" rx="2" fill="#0e1529" opacity=".85"/><text x="${o.x}" y="${o.y+2}" fill="${o.f}" ${o.b?'font-weight="700"':''}>${o.t}</text>`);
  return s+`</svg><div class="note"><b style="color:${LVCOL.L3}">Camarilla L3</b> · <b style="color:${LVCOL.R3}">Camarilla R3</b> · <b style="color:${LVCOL.S1}">Pivot S1</b> · <b style="color:${LVCOL.R1}">Pivot R1</b> · <b style="color:${LVCOL.PP}">Pivot Point</b> · <b style="color:#a78bfa">CPR Box (BC–TC)</b> · line length short→long = D, W, M, Q, H, Y · blue dot = current price · dotted line + dot = level near the current price · thick = matched · levels as used in your rules (default: Tomorrow / next period)</div>`}
function pivotBadges(p){
  return p.hits.map(h=>h.t==='rule'
    ?`<span class="b ${['xb','lte','lt'].includes(h.q.op)&&!h.touch?'d':''}">${h.touch?'◆ Touching · ':''}${ruleTxt(h.q).replace(/\s+/g,' ')} <i>${h.lvs||fmt(h.lv)} / ${h.rvs||fmt(h.rv)}</i></span>`
    :h.t==='lv'
    ?`<span class="b ${h.touch||!['xb','lte','lt'].includes(h.cond)?'':'d'}">${h.cl&&h.cl!=='cur'?CLN[h.cl].replace(' close','')+' · ':''}${h.touch?'◆ Touching':(h.src&&h.src!=='c'?SRCN[h.src]+' ':'')+LSYM[h.cond]} ${LTFS[h.tf]} ${h.from==='next'?'Next':h.from==='prev'?'Prev':'Cur'} ${LVN[h.k]} <i>${fmt(h.v)}</i></span>`
    :`<span class="b ${(!h.touch&&(h.mode==='xb'||h.mode==='lte'))?'d':''}">${h.touch?'◆ Touching':(h.src&&h.src!=='c'?SRCN[h.src]+' ':'')+MAT[h.mode]} ${h.name} <i>${fmt(h.v)}</i></span>`).join('')}
function row(r){
  const act=activeScans(),c=r.chg>=0?'up':'dn',R=r.res;
  const tags=act.filter(k=>R[k]&&R[k].ok).map(k=>`<span class="tg">${SCN[k]}</span>`).join('');
  const star=act.length>1&&r.n>=2?`<span class="tg st">★ ${r.n}/${act.length} confirmations</span>`:'';
  let bs='',x='';
  if(R.pivot&&R.pivot.ok){bs+=pivotBadges(R.pivot);if(R.pivot.map&&!(R.ib&&R.ib.ok))x+=pivotMap(R.pivot.map)}
  if(R.ma&&R.ma.ok)bs+=pivotBadges(R.ma);
  if(R.s2&&R.s2.ok)for(const it of R.s2.items){const s=it.s2;bs+=`<span class="b">Stage 2 · ${TFN[it.tf]}</span><span class="b m">52W High ${pct(s.fromHi)}</span><span class="b m">52W Low ${pct(s.aboveLo)}</span><span class="b m">SMA ${s.per.join('/')} <i>${fmt(s.s50)} / ${fmt(s.s150)} / ${fmt(s.s200)}</i></span>`}
  if(R.vol&&R.vol.ok){const q=R.vol.vol;bs+=`<span class="b">Volume ${q.ratio.toFixed(1)}× avg(${q.n})</span><span class="b m">Vol <i>${fvol(q.v)}</i> vs avg <i>${fvol(q.avg)}</i></span><span class="b ${q.green?'':'d'}">${q.green?'Green':'Red'} candle · ${(CTF.find(x=>x[0]===S.vtf)||[0,S.vtf])[1]}</span>`}
  if(R.vcp&&R.vcp.ok)for(const it of R.vcp.items){const v=it.v,u=it.tf==='1D'?'d':it.tf==='1W'?'w':'m';bs+=`<span class="b">Stage 2 VCP · ${TFN[it.tf]}</span><span class="b">Rules ${v.pass}/8</span><span class="b m">Pole +${v.pole.toFixed(0)}%</span><span class="b m">Base ${v.bd}${u} · depth ${v.depth.toFixed(1)}%</span><span class="b m">Flag #${v.flag}</span>`+v.R.filter(q=>!q[1]).map(q=>`<span class="b d">✘ ${q[0]}</span>`).join('')}
  if(R.icpr&&R.icpr.ok){for(const it of R.icpr.items){const u=LTF.find(q=>q[0]===it.tf)[1];bs+=`<span class="b ${it.side==='bear'?'d':''}">Inside Camarilla CPR · ${u} · ${S.icpr.p==='next'?'Tomorrow':S.icpr.p==='cur'?'Current':'Previous'} · ${it.side==='bull'?'Bullish (L3 inside CPR)':'Bearish (R3 inside CPR)'}</span><span class="b m">CPR <i>${fmt(it.x.lo)} – ${fmt(it.x.hi)}</i></span><span class="b m">${it.side==='bull'?'L3':'R3'} <i>${fmt(it.side==='bull'?it.x.L3:it.x.R3)}</i></span>${S.icpr.cc!=='off'?`<span class="b ${S.icpr.cc==='xb'||S.icpr.cc==='lte'?'d':''}">Latest Close ${ICCN[S.icpr.cc]} CPR</span>`:''}`}
    x+=icprChart(R.icpr.items,r.price)}
  if(R.fvg&&R.fvg.ok){for(const it of R.fvg.items){const zs=it.x.zs;bs+=`<span class="b ${zs.every(z=>z.k[0]==='S')?'d':''}">FVG + OB · ${TFN[it.tf]}</span>`+zs.map(z=>{const nm=FZK.find(q=>q[0]===z.k)[1];return `<span class="b ${z.k[0]==='S'?'d':''}">${nm} <i>${fmt(z.hi)}–${fmt(z.lo)}</i></span>`}).join('')+(S.fvg.cc!=='off'&&it.x.cl?`<span class="b ${S.fvg.cc==='xb'||S.fvg.cc==='lte'?'d':''}">Latest Close ${FCN[S.fvg.cc]} · <i>${fmt(it.x.cl.c1)}</i></span>`:'')+(zs.length>1?`<span class="b m">Gap between zones <i>${it.x.pct.toFixed(2)}%</i></span>`:'')}
    x+=fvgChart(R.fvg.items,r.price)}
  const ibi=[];
  if(R.ib&&R.ib.ok)for(const it of R.ib.items){const ib=it.ib,tn=TFN[it.tf];
    bs+=it.role==='mbreak'
      ?`<span class="b">Mother High Breakout · ${tn}</span><span class="b">Price above Mother High <i>${fmt(ib.m.h)}</i></span><span class="b d">Mother Low <i>${fmt(ib.m.l)}</i></span>`
      :it.role==='breakout'
      ?`<span class="b">Inside Bar Breakout · ${tn}</span><span class="b">Price above baby high <i>${fmt(ib.trig)}</i></span><span class="b m">Mother High <i>${fmt(ib.m.h)}</i></span><span class="b d">Mother Low <i>${fmt(ib.m.l)}</i></span>`
      :`<span class="b">Inside Bar Formed · ${tn}${ib.babies>1?' · '+ib.babies+' babies':''}</span><span class="b">BUY above Mother High <i>${fmt(ib.m.h)}</i></span><span class="b d">Mother Low <i>${fmt(ib.m.l)}</i></span>`;
    ibi.push(it)}
  if(ibi.length){const ext=ibExt(R);x+=`<div class="ibg1">${ibOne(ibi,ext)}</div><div class="note">MM / WM / DM = Monthly / Weekly / Daily Mother candle (orange) · MB / WB / DB = Baby candle (blue) · H = High, L = Low · ✔ = price is above that level (or the rule matched) · dotted = baby high · blue line = current price (CMP)</div>${ext.legend?`<div class="note">${ext.legend}</div>`:''}`}
  if(R.vcp&&R.vcp.ok)x+=vcpBox(R.vcp.items);
  bs+=R.ib&&R.ib.ok?`<span class="b m">CMP <i>${fmt(R.ib.items[0].ib.cmp)}</i></span>`:'';
  return `<div class="r"><div class="rl"><a href="https://in.tradingview.com/chart/?symbol=NSE:${encodeURIComponent(r.st.s)}" target="_blank" rel="noopener">${esc(r.st.s)}</a><small>${esc(r.st.n)}</small><div class="bs">${tags}${star}</div><div class="bs">${bs}</div></div><div class="pr"><b>${fmt(r.price)}</b><small class="${c}">${r.chg>=0?'+':''}${r.chg.toFixed(2)}%</small>${r.since!=null?`<small class="${r.since>=0?'up':'dn'}">Since: ${r.since>=0?'+':''}${r.since.toFixed(1)}%</small>`:''}</div>${x?`<div class="rx">${x}</div>`:''}</div>`}
const byRank=(a,b)=>b.n-a.n||b.chg-a.chg;
function render(){
  const list=universe(),act=activeScans(),all=[...results.values()],hit=all.filter(r=>r.ok);
  $('#bar i').style.width=(prog.total?prog.done/prog.total*100:0)+'%';
  if(!act.length){
    $('#status').innerHTML='<span>Select a scan and its conditions above</span>';$('#counts').innerHTML='';$('#tools').innerHTML='';
    $('#res').innerHTML='<div class="msg">Results appear instantly once you select a condition.</div>';return}
  $('#status').innerHTML=(BT.cutD?`<span class="btb">⏪ BACKTEST · as of ${BT.d.split('-').reverse().join('-')}${BT.t?' '+BT.t:' (day close)'} · "Since" = change from then to the latest close</span>`:'')+`<span>Scanned ${prog.done}/${prog.total} · Errors ${prog.err}${prog.t?' · '+prog.t.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):''}</span><span><b class="up">${hit.length} matched</b></span>`;
  $('#counts').innerHTML=act.map(k=>`<span class="cn">${SCN[k]} <b>${all.filter(r=>r.res&&r.res[k]&&r.res[k].ok).length}</b></span>`).join('')+(act.length>1?`<span class="cn st">★ All ${act.length} scans <b>${all.filter(r=>r.n===act.length).length}</b></span>`:'');
  $('#tools').innerHTML=hit.length?`<button class="ib" data-tool="copy">📋 Copy TradingView list</button>`+(S.view==='sector'?`<button class="ib" data-tool="all">⇅ Expand / collapse all</button>`:''):'';
  if(S.view==='list'){
    hit.sort(byRank);
    $('#res').innerHTML=hit.length?`<div class="sec">${hit.map(row).join('')}</div>`:`<div class="msg">${prog.done<prog.total?'Scanning…':'No stocks found'}</div>`;return}
  const tot={},got={};
  list.forEach(s=>tot[s.sec]=(tot[s.sec]||0)+1);
  hit.forEach(r=>(got[r.st.sec]=got[r.st.sec]||[]).push(r));
  const secs=Object.keys(tot).sort((a,b)=>(got[b]?.length||0)-(got[a]?.length||0)||a.localeCompare(b));
  $('#res').innerHTML=secs.map(s=>{const g=got[s]||[],o=openSec.has(s);g.sort(byRank);
    return `<div class="sec ${g.length?'':'zero'}"><div class="sh" data-sec="${esc(s)}"><b>${o?'▾':'▸'} ${esc(s)}</b><span class="cnt ${g.length?'hit':''}">${g.length} / ${tot[s]}</span></div>${o?`<div class="rows">${g.length?g.map(row).join(''):'<div class="msg" style="margin:10px">No stocks in this sector</div>'}</div>`:''}</div>`}).join('')}

// ---------- boot ----------
(async()=>{
  drawControls();$('#res').innerHTML='<div class="msg">Loading stock list…</div>';
  await loadUniverse(false);setAuto();scan();
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})
})();

try{if((window.__pp||[]).length===6)document.getElementById('boot').remove()}catch(e){}


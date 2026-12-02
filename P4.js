function universe(){return Object.entries(STK).filter(([s,o])=>o.f.includes(S.uni)).map(([s,o])=>({s,n:o.n||s,sec:o.sec}))}

// ---------- UI ----------
const fmt=n=>n==null?'-':n.toLocaleString('en-IN',{maximumFractionDigits:2});
const pct=v=>(v>=0?'+':'')+v.toFixed(1)+'%';
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const chip=(g,v,l,on,cls='')=>`<button class="chip ${cls} ${on?'on':''}" data-g="${g}" data-v="${v}">${l}</button>`;
const drawMAs=()=>drawControls();
function drawPresets(){
  const el=$('#plist');if(!el)return;
  el.innerHTML=PR.length?PR.map((p,i)=>`<div class="prow ${p.d?'dflt':''}"><button class="chip" data-p="load" data-i="${i}">${esc(p.n)}</button><button class="ib" data-p="upd" data-i="${i}">💾 Update</button><button class="ib" data-p="def" data-i="${i}">${p.d?'⭐':'☆'}</button><button class="ib" data-p="del" data-i="${i}">🗑</button></div>`).join(''):'<div class="note">No saved settings yet. Pick your settings below and tap 💾.</div>'}
const openUI=new Set();
const dd=(attrs,opts,cur,cls='')=>`<div class="ui-dd ${cls}"><select ${attrs}>${opts.map(([v,l])=>`<option value="${v}"${String(cur)===String(v)?' selected':''}>${l}</option>`).join('')}</select></div>`;
const fld=(lab,inner)=>`<div class="ui-fld"><div class="ui-lab">${lab}</div>${inner}</div>`;
const chipsRow=(g,opts,sel)=>`<div class="chips">${opts.map(([v,l])=>chip(g,v,l,sel.includes(v))).join('')}</div>`;
const ANYALL=[['any','Any (OR)'],['all','All (AND)']];
const info=(key,title,html)=>`<div class="ui-info ${openUI.has(key)?'ui-open':''}"><div class="ui-ah" data-tg="${key}"><span>ⓘ</span><b>${title}</b><span class="ui-chev">▾</span></div>${openUI.has(key)?`<div class="ui-ab">${html}</div>`:''}</div>`;
const tfShort=a=>a.length?a.map(t=>LTFS[t]).join(', '):'–';
const MSYM={xa:'▲',xb:'▼',gte:'≥',lte:'≤'};
function summ(k){
  if(k==='pivot')return S.pr.length?`${S.pr.length} rule${S.pr.length>1?'s':''}${S.pr.length>1?' · '+(S.comb==='all'?'AND':'OR'):''} · ${ruleTxt(S.pr[0]).replace(/\s+/g,' ')}${S.pr.length>1?' …':''}`:'Tap to add rules';
  if(k==='ma'){const a=S.mas.filter(m=>m.mode!=='off').map(m=>`${maName(m)} ${MSYM[m.mode]}`);return a.length?a.join(' · ')+(S.mas.filter(m=>m.mode!=='off').length>1&&(S.mcomb==='any'||S.mpick.length)?` · ${S.mcomb==='any'?'ANY':'ALL'}${S.mpick.length?' of '+S.mas.filter(m=>m.mode!=='off').map((m,i)=>S.mpick.includes(m.id)?i+1:0).filter(Boolean).join(','):''}`:''):'Tap to set MA conditions'}
  if(k==='fvg')return S.fvg.k.length&&S.fvg.t.length?`${S.fvg.k.map(q=>FZK.find(z=>z[0]===q)[1].replace('Bullish','Bull').replace('Bearish','Bear').replace('Order Block','OB')).join(' + ')} · ${tfShort(S.fvg.t)}${S.fvg.cc!=='off'?' · Close '+({xa:'▲',xb:'▼',gte:'≥',lte:'≤',btw:'⟷',rt:'↻▲'})[S.fvg.cc]:''}${S.fvg.t.length>1?' · '+(S.fvg.c==='all'?'AND':'OR'):''}`:'Pick zones and timeframes';
  if(k==='icpr')return S.icpr.t.length?`${S.icpr.d==='bull'?'Bullish':S.icpr.d==='bear'?'Bearish':'Bull+Bear'}${S.icpr.cc!=='off'?' · Close '+({xa:'▲',xb:'▼',gte:'≥',lte:'≤',btw:'⟷'})[S.icpr.cc]+' CPR':''} · ${tfShort(S.icpr.t)} · ${S.icpr.c==='all'?'AND':'OR'} · ${S.icpr.p==='next'?'Tomorrow':S.icpr.p==='cur'?'Current':'Previous'}`:'Pick a timeframe';
  if(k==='s2')return S.s2.t.length?`${tfShort(S.s2.t)} · ${S.s2.c==='all'?'AND':'OR'}`:'Pick a timeframe';
  if(k==='ib'){const p=[];if(S.ib.f.length)p.push('Formed '+tfShort(S.ib.f));if(S.ib.b.length)p.push('Baby brk '+tfShort(S.ib.b));if(S.ib.m.length)p.push('Mother brk '+tfShort(S.ib.m));return p.length?p.join(' · '):'Pick a timeframe'}
  if(k==='vcp')return S.vcpt.t.length?`${tfShort(S.vcpt.t)} · ${S.vcpt.c==='all'?'AND':'OR'} · ${S.vcp.req} of 8 rules`:'Pick a timeframe';
  if(k==='vol')return `${(CTF.find(x=>x[0]===S.vtf)||[0,S.vtf])[1]} · ${S.vol.mult}× · avg ${S.vol.n}`;
  return ''}
const SICON={pivot:'🎯',ma:'📉',s2:'🚀',ib:'🕯️',vcp:'🚩',vol:'🔊',icpr:'🧲',fvg:'🧱'};
const maAct=()=>S.mas.filter(m=>m.mode!=='off');
function maCombo(){const a=maAct();if(a.length<2)return '';
  const sel=S.mpick.filter(q=>a.some(m=>m.id===q));
  return `<div class="ui-sub on" style="padding:10px 12px"><div class="ui-lab" style="margin:0 0 6px">HOW TO COMBINE THE MA CONDITIONS</div>
${fld('Conditions to use (tap to choose; none chosen = all of them)',chipsRow('mpick',a.map((m,i)=>[m.id,`${i+1} · ${m.type.toUpperCase()}${m.n} ${LTFS[m.tf]} ${MSYM[m.mode]}`]),sel))}
${fld('Match when',dd('data-g="mcomb"',[['all','ALL of them together (AND)'],['any','ANY ONE of them (OR)']],S.mcomb))}
<div class="note">Example: with 3 conditions, tap 1 and 3 and choose ALL → stocks must satisfy condition 1 AND condition 3 (condition 2 is ignored). Choose ANY ONE → stocks matching 1 or 3 are shown. The numbers match the numbered MAs above.</div></div>`}
function maRows(){
  return S.mas.map(m=>{const o=openMA.has(m.id);
    return `<div class="ui-sub ${m.mode!=='off'?'on':''} ${o?'ui-open':''}"><div class="ui-ah" data-m="tog" data-id="${m.id}"><b>${m.mode==='off'?'':`<span style="color:var(--acc)">${maAct().indexOf(m)+1} · </span>`}${maName(m)}<small>${m.mode==='off'?'Off':MAT[m.mode]}</small></b><span class="ui-chev">▾</span></div>${o?`<div class="ui-ab">
${fld('Condition',dd(`data-m="mode" data-id="${m.id}"`,MAOPT,m.mode))}
<div class="ui-grid">${fld('Type',dd(`data-m="type" data-id="${m.id}"`,MATYPES,m.type))}${fld('Period (candles)',`<input type="number" inputmode="numeric" min="2" max="500" value="${m.n}" data-m="n" data-id="${m.id}">`)}</div>
${fld('MA chart timeframe',dd(`data-m="tf" data-id="${m.id}"`,MATF,m.tf))}
<div class="ui-row2"><button class="ib" data-m="del" data-id="${m.id}">🗑 Remove this MA</button></div></div>`:''}</div>`}).join('')}
const openPR=new Set();
function sideBlock(q,sd,title){const o=q[sd],id=q.id,isL=isLvInd(o.ind);
  return `<div class="ui-lab" style="margin-top:8px">${title}</div>
${fld('Indicator',dd(`data-pr="${sd}.ind" data-id="${id}"`,INDALL,o.ind))}
<div class="ui-grid">${fld('Timeframe',dd(`data-pr="${sd}.tf" data-id="${id}"`,isL?LTF:CTF,o.tf))}${fld('Candle',dd(`data-pr="${sd}.off" data-id="${id}"`,Array.from({length:13},(_,n)=>[n,offLab(o.tf,n)]),o.off))}</div>`}
function levelBlocks(){
  return S.pr.map((q,i)=>{const o=openPR.has(q.id);
    return `<div class="ui-sub on ${o?'ui-open':''}"><div class="ui-ah" data-pr="tog" data-id="${q.id}"><span class="ui-dot" style="background:#a78bfa"></span><b>Rule ${i+1}<small>${ruleTxt(q)}</small></b><span class="ui-chev">▾</span></div>${o?`<div class="ui-ab">
${sideBlock(q,'l','LEFT SIDE')}
${fld('Operation',dd(`data-pr="op" data-id="${q.id}"`,LCOND.map(v=>[v,(v==='xa'?'▲ ':v==='xb'?'▼ ':'')+LCN[v]]),q.op))}
${sideBlock(q,'r','RIGHT SIDE')}
<div class="ui-row2"><button class="ib" data-pr="del" data-id="${q.id}">🗑 Remove this rule</button></div></div>`:''}</div>`}).join('')}
function scanBody(k){
  if(k==='pivot')return `
<div class="note">Build each rule like a sentence: <b>[Timeframe » Indicator] [Operation] [Timeframe » Indicator]</b>. Example: Daily » Close ▲ Crossed above Monthly » Tomorrow Camarilla L3.</div>
${fld('Crossed Above / Below match',dd('data-g="pmode"',[['cross','Crossed (price moves from one side to the other)'],['touch','Touching (current candle trades through the level)']],S.pmode))}
<div class="ui-lab" style="margin-top:12px">RULES · tap a rule to edit it</div>
${levelBlocks()}
<div class="ui-row2"><button class="ib" data-pr="add">➕ Add rule</button></div>
${fld('Between the rules',dd('data-g="comb"',[['any','Any rule matches (OR)'],['all','All rules must match (AND)']],S.comb))}
${info('i-pv','What the names mean','<b>CPR Box / Tomorrow CPR Box</b> = the zone between BC and TC (BC = (High+Low)/2, TC = 2×Pivot − BC) of the current / next period. With a box: ≥ or &gt; = above the box, ≤ or &lt; = below the box, Crossed Above / Below = crosses its top / bottom edge, <b>⟷ In between</b> = inside the box. Example: Tomorrow Camarilla L3 ⟷ In between Tomorrow CPR Box = bullish Inside Camarilla CPR (use R3 for bearish).<br><b>Close / Open / High / Low</b> = that candle\'s price on the timeframe you pick; "Candle" lets you use an older candle (for example 1 month ago).<br><b>Camarilla L3 / R3, Pivot S1 / R1</b> = the level that applies to the CURRENT period (calculated from the previous candle).<br><b>Tomorrow Camarilla L3 …</b> = the level for the NEXT period (calculated from the latest candle).<br>"1 month ago » Camarilla L3" = the level that applied one month back.<br>Crossed Above/Below with a level: the level stays fixed and the price is compared with its previous candle.')}`;
  if(k==='ma')return `
${fld('Latest Close timeframe',dd('data-g="mtf"',CTF,S.mtf))}
<div class="ui-grid">${fld('Match when',dd('data-g="mmode"',[['cross','Crossed'],['touch','Touching MA']],S.mmode))}${fld('Price used',dd('data-g="msrc"',SRCK.map(x=>[x,SRCN[x]]),S.msrc))}</div>
<div class="note">Match when applies to Crossed Above / Below conditions. The price is taken from the Latest Close timeframe; each MA has its own type, period and timeframe. How the MA conditions combine is set in the box under the list below.</div>
<div class="ui-lab" style="margin-top:12px">MOVING AVERAGES</div>
${maRows()}
<div class="ui-row2"><button class="ib" data-m="add">➕ Add another MA</button></div>
${maCombo()}`;
  if(k==='icpr')return `
${fld('Timeframes (tap one or more)',chipsRow('icprt',LTF,S.icpr.t))}
${fld('Between timeframes',dd('data-g="icprc"',ANYALL,S.icpr.c))}
${fld('Latest Close condition vs the CPR box',dd('data-g="icprcc"',[['off','Off (no close condition)'],['xa','▲ Crossed Above the CPR'],['xb','▼ Crossed Below the CPR'],['gte','≥ Greater than or equal (above the CPR)'],['lte','≤ Less than or equal (below the CPR)'],['btw','⟷ In between the CPR (BC–TC)']],S.icpr.cc))}
${S.icpr.cc!=='off'?fld('Latest Close timeframe',dd('data-g="icprct"',CTF,S.icpr.ct)):''}
${fld('Signal',dd('data-g="icprd"',[['both','Both: Bullish + Bearish Camarilla CPR'],['bull','Bullish Camarilla CPR (L3 inside CPR)'],['bear','Bearish Camarilla CPR (R3 inside CPR)']],S.icpr.d))}
${fld('CPR / levels of',dd('data-g="icprp"',[['next','Tomorrow (next period)'],['cur','Current period'],['prev','Previous period']],S.icpr.p))}
${info('i-icpr','How Inside Camarilla CPR works','For each chosen timeframe the NEXT period\'s levels are calculated from the latest candle: Pivot = (H+L+C)/3, BC = (H+L)/2, TC = 2×Pivot − BC. The CPR is the zone between BC and TC.<br><b style="color:#22c55e">Bullish box:</b> Camarilla L3 lies inside the CPR (between BC and TC, close to the Pivot).<br><b style="color:#ef4444">Bearish box:</b> Camarilla R3 lies inside the CPR.<br>L3 and R3 together can never both fit inside a CPR (L3–R3 is always wider than BC–TC), so one of them inside is the signal. The match is exact: the level must lie between BC and TC.')}`;
  if(k==='fvg')return `
${fld('Zones to find (tap one or more — if you pick several, ALL must be present and close to each other)',chipsRow('fvgk',FZK,S.fvg.k))}
${fld('Timeframes (tap one or more)',chipsRow('fvgt',MATF,S.fvg.t))}
${fld('Latest Close condition vs the zones',dd('data-g="fvgcc"',[['off','Off (no close condition)'],['btw','⟷ In between the zones (inside FVG / OB)'],['xa','▲ Crossed Above the zones (top)'],['rt','▲ Retest bounce: went above, came back, crossing up again'],['xb','▼ Crossed Below the zones (bottom)'],['gte','≥ Above the zones (≥ top)'],['lte','≤ Below the zones (≤ bottom)']],S.fvg.cc))}
${S.fvg.cc!=='off'?fld('Latest Close timeframe',dd('data-g="fvgct"',CTF,S.fvg.ct)):''}
${S.fvg.t.length>1?fld('Between timeframes',dd('data-g="fvgc"',ANYALL,S.fvg.c)):''}
${S.fvg.k.length>1?fld('Max gap between the zones',dd('data-g="fvgg"',[[0,'Touching / overlapping only'],[0.5,'Within 0.5% of price'],[1,'Within 1% of price'],[2,'Within 2% of price'],[3,'Within 3% of price']],S.fvg.g)):''}
${fld('Look back (candles)',dd('data-g="fvgn"',[[5,'Last 5 candles'],[10,'Last 10 candles'],[20,'Last 20 candles'],[30,'Last 30 candles'],[50,'Last 50 candles']],S.fvg.n))}
${info('i-fvg','How FVG + Order Block works','<b>Bullish FVG</b> (Fair Value Gap): in 3 candles, the 3rd candle\'s low is above the 1st candle\'s high — the gap between them is the zone. <b>Bearish FVG</b>: the 3rd candle\'s high is below the 1st candle\'s low.<br><b>Bullish Order Block</b>: the last red candle before a strong green candle (body at least 2× the recent average) that closes above that red candle\'s high. <b>Bearish Order Block</b>: the last green candle before a strong red candle (body at least 2× the recent average) that closes below that green candle\'s low.<br>Only ACTIVE zones count: a FVG that price has fully filled, or an Order Block that price has closed through, is ignored.<br>Pick one zone type to find it alone. Pick several (e.g. Bullish FVG + Bullish Order Block) and a stock shows only when ALL of them are present and sit close together (gap within your limit).')}`;
  if(k==='s2')return `
${fld('Timeframes (tap one or more)',chipsRow('s2t',MATF,S.s2.t))}
${fld('Between timeframes',dd('data-g="s2c"',ANYALL,S.s2.c))}
${info('i-s2','How Stage 2 works','Any (OR) = at least one chosen timeframe passes; All (AND) = every chosen timeframe passes. Daily uses SMA 50 / 150 / 200 and a 252-bar year. Weekly uses the same periods in weeks (SMA 10 / 30 / 40, 52 weeks). Monthly uses SMA 3 / 7 / 10 and 12 months.<br>Rules: (1) Close above SMA 150 and SMA 200. (2) SMA 150 above SMA 200. (3) SMA 200 rising versus 1 month ago. (4) SMA 50 above SMA 150 and SMA 200. (5) Close above SMA 50. (6) Close at least 30% above the 52-week low. (7) Close within 25% of the 52-week high.')}`;
  if(k==='ib')return `
${fld('1 · Inside bar formed on',chipsRow('ibf',MATF,S.ib.f))}
${fld('Between those timeframes',dd('data-g="ibfc"',ANYALL,S.ib.fc))}
${fld('2 · Baby-candle breakout of an inside bar on',chipsRow('ibb',MATF,S.ib.b))}
${fld('Between those timeframes',dd('data-g="ibbc"',ANYALL,S.ib.bc))}
${fld('3 · Mother-candle high breakout on',chipsRow('ibm',MATF,S.ib.m))}
${fld('Between those timeframes',dd('data-g="ibmc"',ANYALL,S.ib.mc))}
<div class="note">Leave a step with no timeframe to skip that check.</div>
${info('i-ib','How Inside Bar works','Mother candle = the bigger candle. Baby candle(s) = the latest candle(s) completely inside the mother\'s high and low.<br><b>1. Formed:</b> the timeframe\'s latest candle is an inside bar right now.<br><b>2. Breakout:</b> on that timeframe a mother + baby inside bar had formed on the previous candle(s) and the current price is now above the baby\'s high.<br><b>3. Mother High Breakout:</b> a mother + baby inside bar had formed on the previous candle(s) and the current price has now moved above the MOTHER candle\'s high (a stronger breakout than the baby high).<br>If you pick more than one step, each breakout inside bar (for example Daily or Weekly) must lie completely inside the range of the formed bigger-timeframe inside bar (for example Monthly). Tip: add Stage 2 / Stage 2 VCP with "All scans must match (AND)" to see only those stocks.')}`;
  if(k==='vcp')return `
${fld('Timeframes (tap one or more)',chipsRow('vcpt',MATF,S.vcpt.t))}
<div class="ui-grid">${fld('Between timeframes',dd('data-g="vcpc"',ANYALL,S.vcpt.c))}${fld('Rules required to pass',dd('data-g="vreq"',[8,7,6,5].map(n=>[n,n+' of 8']),S.vcp.req))}</div>
<div class="ui-grid">${[['pole','Min prior run-up % (pole)'],['depth','Max base depth %'],['minb','Min base days'],['maxb','Max base days']].map(([x,l])=>fld(l,`<input type="number" inputmode="decimal" data-vp="${x}" value="${S.vcp[x]}">`)).join('')}</div>
${info('i-vcp','How Stage 2 VCP works','Weekly and Monthly use the same rules with all bar counts scaled to the timeframe (for example a 5-day base becomes 1 week); on Monthly there are very few bars, so treat it as a rough guide.<br>Rules: (1) Stage 2 uptrend. (2) Strong and smooth prior uptrend. (3) Good volume activity. (4) Orderly pullback, no loose or wide moves. (5) Base not deeper than the max depth. (6) Constructive base: length in range, close above SMA 50 and in the upper half. (7) Young trend: 1st or 2nd flag only. (8) Volume contracting in the base. "Rules required to pass" lets you loosen the match (8 of 8 is the strictest).')}`;
  if(k==='vol')return `
${fld('Latest candle timeframe',dd('data-g="vtf"',CTF,S.vtf))}
<div class="ui-grid">${fld('Spike size (× average)',dd('data-g="vmult"',[1,1.5,2,3,5].map(m=>[m,m+'×']),S.vol.mult))}${fld('Average volume period',`<input type="number" inputmode="numeric" data-vv="n" value="${S.vol.n}">`)}</div>
${fld('Candle colour',dd('data-g="vgreen"',[[0,'Any'],[1,'Green only (close > open)']],S.vol.green?1:0))}
${info('i-vol','How Volume Spike works','Latest candle volume ÷ average volume of the previous N candles (SMA, the latest candle is not included). For a candle that is still forming (15 min, 1 hour, today\'s Daily) the volume so far is counted, so a spike may appear later in the candle.')}`;
  return ''}
(window.__pp=window.__pp||[]).push(4);

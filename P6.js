const TFL=Object.fromEntries(LTF);
function ibExt(R){const ma=[],pv=[],leg=[];
  if(R.ma&&R.ma.vals)for(const v of R.ma.vals){ma.push({t:v.s,v:v.v,hit:R.ma.hits.some(h=>h.k===v.id)});leg.push(`<b style="color:#a78bfa">${v.s}</b> = ${v.full} (purple line)`)}
  if(R.pivot&&R.pivot.map){const seen=new Set();for(const q of S.pr)for(const o of [q.l,q.r]){if(!isLvInd(o.ind))continue;const k=lvKey(o.ind),key=k+o.tf;if(seen.has(key))continue;seen.add(key);
    if(isBox(o.ind)){const nx0=isNext(o.ind);for(const kk of ['TC','BC']){const e=R.pivot.map.lv.find(l=>l.k===kk&&l.tf===o.tf);if(e)pv.push({t:LTFS[o.tf]+' '+(nx0?'T ':'')+'CPR '+(kk==='TC'?'top':'low'),v:e.v,hit:e.hit,k:kk})}leg.push(`<b style="color:#a78bfa">${LTFS[o.tf]} ${nx0?'T ':''}CPR</b> = ${TFL[o.tf]} ${nx0?'Tomorrow ':''}CPR Box (BC–TC)`);continue}
    const e=R.pivot.map.lv.find(l=>l.k===k&&l.tf===o.tf);if(!e)continue;const nx=isNext(e.ind),lab=LTFS[o.tf]+' '+(nx?'T ':'')+k;
    pv.push({t:lab,v:e.v,hit:e.hit,k});leg.push(`<b style="color:${LVCOL[k]}">${lab}</b> = ${TFL[o.tf]} ${nx?'Tomorrow ':''}${LVN[k]}`)}}
  return{ma,pv,legend:leg.length?'Other lines: '+leg.join(' · '):''}}
function ibOne(items,ext){ext=ext||{ma:[],pv:[]};
  const RK={'1M':0,'1W':1,'1D':2},P={'1M':'M','1W':'W','1D':'D'},NM={'1M':'Month','1W':'Week','1D':'Day'};
  const E=items.filter((it,i,a)=>a.findIndex(x=>x.tf===it.tf)===i).sort((a,b)=>RK[a.tf]-RK[b.tf]).map(it=>{const ib=it.ib,bb=ib.ctx.slice(ib.mi+1,ib.mi+1+ib.babies),bl=bb[bb.length-1]||ib.m;
    return{tf:it.tf,p:P[it.tf],m:ib.m,b:bl,bh:ib.trig&&!ib.mb?ib.trig:Math.max(...bb.map(x=>x.h)),cmp:ib.cmp}});
  const cmp=E[0].cmp,lines=[],xl=[...ext.ma.map(o=>({...o,c:'ma'})),...ext.pv.map(o=>({...o,c:'pv'}))];
  E.forEach((e,g)=>{lines.push({v:e.m.h,t:e.p+'M H',c:'h',g,e},{v:e.m.l,t:e.p+'M L',c:'l',g,e},{v:e.bh,t:e.p+'B H',c:'b',g,e})});
  const nl=lines.length+xl.length+1,W=340,R=112,H=Math.max(200,34+nl*12.5),T=12,B=16,xr=W-R,GW=46;
  let hi=cmp,lo=cmp;xl.forEach(l=>{hi=Math.max(hi,l.v);lo=Math.min(lo,l.v)});E.forEach(e=>{hi=Math.max(hi,e.m.h,e.b.h,e.bh);lo=Math.min(lo,e.m.l,e.b.l)});
  const pad=(hi-lo)*.08||1;hi+=pad;lo-=pad;
  const y=v=>T+(hi-v)/(hi-lo)*(H-T-B),gx=g=>6+g*GW;
  let s=`<svg class="mini ibone" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Inside bar combined chart">`;
  const cdl=(b,x)=>{const c=b.c>=b.o?'cu':'cd',yt=y(Math.max(b.o,b.c)),yb=y(Math.min(b.o,b.c));return `<line class="${c}" x1="${x}" x2="${x}" y1="${y(b.h)}" y2="${y(b.l)}"/><rect class="${c}" x="${x-5}" y="${yt}" width="10" height="${Math.max(1.5,yb-yt)}"/>`};
  E.forEach((e,g)=>{const x=gx(g);
    s+=`<rect class="hm" x="${x}" y="${T-4}" width="17" height="${H-T-B+6}" rx="3"/><rect class="hb" x="${x+21}" y="${T-4}" width="17" height="${H-T-B+6}" rx="3"/>`});
  lines.forEach(l=>{const x=gx(l.g),up=l.c!=='l'&&cmp>=l.v,cls=l.c==='l'?'lnl':'lnb';
    s+=`<line class="${cls}${up?' lnx':''}" x1="${x}" x2="${xr}" y1="${y(l.v)}" y2="${y(l.v)}"${l.c==='b'?' stroke-dasharray="2 3"':''}/>`;l.up=up});
  xl.forEach(l=>{s+=`<line class="${l.c==='ma'?'lma':'lpv'}${l.hit?' lnx':''}" stroke="${l.c==='ma'?'#a78bfa':LVCOL[l.k]}" x1="${gx(0)}" x2="${xr}" y1="${y(l.v)}" y2="${y(l.v)}"/>`});
  s+=`<line class="lnc" x1="${gx(0)}" x2="${xr}" y1="${y(cmp)}" y2="${y(cmp)}"/>`;
  E.forEach((e,g)=>{const x=gx(g);s+=cdl(e.m,x+8.5)+cdl(e.b,x+29.5);
    s+=`<text class="tm" x="${x+8.5}" y="${H-4}" text-anchor="middle">${e.p}M</text><text class="tm" x="${x+29.5}" y="${H-4}" text-anchor="middle">${e.p}B</text>`});
  s+=`<circle class="dc" cx="${xr}" cy="${y(cmp)}" r="3.2"/>`;
  const lab=[...lines.map(l=>({y:y(l.v),t:`${fmt(l.v)} ${l.t}${l.up?' ✔':''}`,c:l.c==='l'?'tl':'tb'})),...xl.map(l=>({y:y(l.v),t:`${fmt(l.v)} ${l.t}${l.hit?' ✔':''}`,c:'tx',f:l.c==='ma'?'#a78bfa':LVCOL[l.k]})),{y:y(cmp),t:`${fmt(cmp)} CMP`,c:'tc'}].sort((a,b)=>a.y-b.y);
  for(let k=1;k<lab.length;k++)if(lab[k].y<lab[k-1].y+12)lab[k].y=lab[k-1].y+12;
  lab.forEach(o=>s+=`<text class="${o.c}" ${o.f?`fill="${o.f}" `:''}x="${xr+8}" y="${o.y+3.5}">${o.t}</text>`);
  return s+'</svg>'}
function vcpBox(items){
  return items.map(it=>{const v=it.v,b=v.cx;if(!b||b.length<3)return '';
    const W=340,H=130,T=14,B=16,L=6,R=70,N=b.length,bn=Math.min(N,v.bd+1),k0=N-bn;
    let hi=Math.max(...b.map(x=>x.h)),lo=Math.min(...b.map(x=>x.l));const pad=(hi-lo)*.08||1;hi+=pad;lo-=pad;
    const y=q=>T+(hi-q)/(hi-lo)*(H-T-B),cw=(W-L-R)/N,X=j=>L+cw*j+cw/2,bw=Math.max(3,Math.min(12,cw*.6));
    const bh=Math.max(...b.slice(k0).map(x=>x.h)),bl=Math.min(...b.slice(k0).map(x=>x.l));
    let g=`<svg class="mini" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="VCP base">`;
    g+=`<rect class="vbox" x="${L+cw*k0}" y="${y(bh)-3}" width="${cw*bn}" height="${y(bl)-y(bh)+6}" rx="4"/>`;
    b.forEach((c,j)=>{const cls=c.c>=c.o?'cu':'cd',x=X(j);g+=`<line class="${cls}" x1="${x}" x2="${x}" y1="${y(c.h)}" y2="${y(c.l)}"/><rect class="${cls}" x="${x-bw/2}" y="${y(Math.max(c.o,c.c))}" width="${bw}" height="${Math.max(1.5,Math.abs(y(c.o)-y(c.c)))}"/>`});
    g+=`<text class="tb" x="${W-R+6}" y="${y(bh)+3.5}">${fmt(bh)}</text><text class="tl" x="${W-R+6}" y="${y(bl)+3.5}">${fmt(bl)}</text><text class="tc" x="${W-R+6}" y="${y(b[N-1].c)+3.5}">${fmt(b[N-1].c)}</text><text class="tm" x="${L+cw*k0}" y="${H-4}">VCP BASE</text>`;
    return `<div class="note"><b>Stage 2 VCP · ${TFN[it.tf]}</b> · box = flag / base (${v.bd} candles) · depth ${v.depth.toFixed(1)}% · flag #${v.flag}</div>${g}</svg>`}).join('')}
const CPC={l3:'#5cc8ff',r3:'#ff7eb8',pp:'#e5e7eb',cp:'#9aa6b8',s1:'#86efac',r1:'#fb923c'};
const ICCN={xa:'▲ Crossed Above',xb:'▼ Crossed Below',gte:'≥ above (≥ top of)',lte:'≤ below (≤ bottom of)',btw:'⟷ In between'};
const FCN={xa:'▲ Crossed Above the zones',xb:'▼ Crossed Below the zones',gte:'≥ above the zones',lte:'≤ below the zones',btw:'⟷ In between the zones',rt:'▲ Retest bounce (crossing up again)'};
function fvgChart(items,cmp){
  const cols=[];items.forEach(it=>it.x.zs.forEach(z=>cols.push({tf:it.tf,z})));const cl=(items.find(it=>it.x.cl)||{x:{}}).x.cl,GUT=cl?34:0;if(cl)cmp=cl.c1;
  const W=340,R=118,xr=W-R,CW=Math.min(40,Math.floor((xr-12-GUT)/Math.max(1,cols.length))-4),H=Math.max(190,40+cols.length*14),T=12,B=16;
  let hi=cmp,lo=cmp;cols.forEach(c=>{hi=Math.max(hi,c.z.hi);lo=Math.min(lo,c.z.lo)});if(cl){hi=Math.max(hi,cl.c0);lo=Math.min(lo,cl.c0)}const pad=(hi-lo)*.08||1;hi+=pad;lo-=pad;
  const y=v=>T+(hi-v)/(hi-lo)*(H-T-B);let s=`<svg class="mini" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="FVG and Order Block chart">`;
  const lab=[];
  cols.forEach((c,g)=>{const x=8+GUT+g*(CW+4),bull=c.z.k==='BF'||c.z.k==='BO',col=bull?'#22c55e':'#ef4444',fvg=c.z.k==='BF'||c.z.k==='SF',h=Math.max(3,y(c.z.lo)-y(c.z.hi));
    s+=`<rect x="${x}" y="${y(c.z.hi)}" width="${CW}" height="${h}" rx="3" fill="${col}" fill-opacity="${fvg?.12:.4}" stroke="${col}" stroke-width="1.5" ${fvg?'stroke-dasharray="4 2"':''}/>`;
    s+=`<line x1="${x+CW}" x2="${xr}" y1="${y(c.z.hi)}" y2="${y(c.z.hi)}" stroke="${col}" stroke-width=".8" opacity=".6"/><line x1="${x+CW}" x2="${xr}" y1="${y(c.z.lo)}" y2="${y(c.z.lo)}" stroke="${col}" stroke-width=".8" opacity=".6"/>`;
    s+=`<text class="tm" x="${x+CW/2}" y="${H-4}" text-anchor="middle" fill="${col}" font-size="8">${LTFS[c.tf]} ${fvg?'FVG':'OB'}</text>`;
    lab.push({y:(y(c.z.hi)+y(c.z.lo))/2,t:`${LTFS[c.tf]} ${bull?'Bull':'Bear'} ${fvg?'FVG':'OB'} ${fmt(c.z.hi)}–${fmt(c.z.lo)}`,f:col})});
  if(cl){const top=y(cl.top),bot=y(cl.bot);s+=`<rect x="4" y="${top}" width="${xr-4}" height="${Math.max(2,bot-top)}" fill="#facc15" fill-opacity=".07" stroke="#facc15" stroke-width=".7" stroke-dasharray="2 3"/>`;
    s+=`<line x1="11" y1="${y(cl.c0)}" x2="27" y2="${y(cl.c1)}" stroke="#38bdf8" stroke-width="2"/><circle cx="11" cy="${y(cl.c0)}" r="4" fill="#0e1529" stroke="#38bdf8" stroke-width="2"/><text x="3" y="9" font-size="7.5" fill="#38bdf8">prev→now</text>`}
  s+=`<line x1="4" x2="${xr}" y1="${y(cmp)}" y2="${y(cmp)}" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="7 3"/><circle cx="${xr}" cy="${y(cmp)}" r="5.5" fill="#38bdf8" stroke="#fff" stroke-width="1.6"/><circle cx="${cl?27:9}" cy="${y(cmp)}" r="4.5" fill="#38bdf8" stroke="#fff" stroke-width="1.4"/>`;
  lab.push({y:y(cmp),t:`${fmt(cmp)} ${cl?'CLOSE':'NOW'}`,f:'#fff',cmp:true});lab.sort((a,b)=>a.y-b.y);
  for(let k=1;k<lab.length;k++)if(lab[k].y<lab[k-1].y+11.5)lab[k].y=lab[k-1].y+11.5;
  lab.forEach(o=>s+=(o.cmp?`<rect x="${xr+5}" y="${o.y-6}" width="${R-8}" height="13" rx="4" fill="#1d6fe0"/>`:'')+`<text x="${xr+8}" y="${o.y+3.5}" fill="${o.f}" font-size="9" font-weight="${o.cmp?700:600}">${o.t}</text>`);
  return `<div class="ibg1">${s}</svg></div><div class="note"><b style="color:#22c55e">Green</b> = Bullish · <b style="color:#ef4444">Red</b> = Bearish · <b>dashed light box</b> = FVG (gap) · <b>solid box</b> = Order Block · D / W / M = Daily / Weekly / Monthly · blue line = current price / latest close · when a Close condition is on: hollow dot = previous close, filled dot = latest close, yellow dotted band = full FVG/OB range the close is tested against</div>`}
function icprChart(items,cmp){
  const E=[...items].sort((a,b)=>LTF.findIndex(q=>q[0]===b.tf)-LTF.findIndex(q=>q[0]===a.tf)),lines=[];
  E.forEach((e,g)=>{const p=LTFS[e.tf],x=e.x;[{v:x.R1,t:p+' Pivot R1',c:'r1'},{v:x.R3,t:p+' Cam R3',c:'r3',on:e.side==='bear'},{v:x.hi,t:p+' CPR top',c:'cp'},{v:x.P,t:p+' Pivot',c:'pp'},{v:x.lo,t:p+' CPR low',c:'cp'},{v:x.L3,t:p+' Cam L3',c:'l3',on:e.side==='bull'},{v:x.S1,t:p+' Pivot S1',c:'s1'}].forEach(l=>{l.g=g;lines.push(l)})});
  const W=340,R=104,xr=W-R,GW=46,nl=lines.length+1,H=Math.max(190,30+nl*12),T=12,B=16;
  let hi=cmp,lo=cmp;lines.forEach(l=>{hi=Math.max(hi,l.v);lo=Math.min(lo,l.v)});const pad=(hi-lo)*.08||1;hi+=pad;lo-=pad;
  const y=v=>T+(hi-v)/(hi-lo)*(H-T-B),gx=g=>8+g*GW;
  let s=`<svg class="mini" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Inside Camarilla CPR chart">`;
  const col=sd=>sd==='bull'?'#22c55e':'#ef4444';
  E.forEach((e,g)=>{const x=gx(g),c=col(e.side);
    s+=`<rect x="${x}" y="${y(e.x.hi)}" width="38" height="${Math.max(2,y(e.x.lo)-y(e.x.hi))}" rx="3" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="1.4"/>`;
    s+=`<text class="tm" x="${x+19}" y="${H-4}" text-anchor="middle" fill="${c}">${LTFS[e.tf]} ${e.side==='bull'?'BULL':'BEAR'}</text>`});
  lines.forEach(l=>{const x=gx(l.g)+(l.c==='cp'||l.c==='pp'?0:19),st=CPC[l.c];
    s+=`<line x1="${x}" x2="${xr}" y1="${y(l.v)}" y2="${y(l.v)}" stroke="${st}" stroke-width="${l.on?2.4:l.c==='cp'?0.9:1.2}" stroke-dasharray="${l.c==='pp'?'2 3':l.c==='cp'?'':'6 3'}" opacity="${(l.c==='l3'||l.c==='r3')&&!l.on?.6:1}"/>`});
  s+=`<line x1="4" x2="${xr}" y1="${y(cmp)}" y2="${y(cmp)}" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="7 3"/><circle cx="${xr}" cy="${y(cmp)}" r="5.5" fill="#38bdf8" stroke="#fff" stroke-width="1.6"/><circle cx="9" cy="${y(cmp)}" r="4.5" fill="#38bdf8" stroke="#fff" stroke-width="1.4"/>`;
  const lab=[...lines.map(l=>({y:y(l.v),t:`${fmt(l.v)} ${l.t}`,f:CPC[l.c],b:l.on})),{y:y(cmp),t:`${fmt(cmp)} NOW`,f:'#fff',b:true,cmp:true}].sort((a,b)=>a.y-b.y);
  for(let k=1;k<lab.length;k++)if(lab[k].y<lab[k-1].y+11.5)lab[k].y=lab[k-1].y+11.5;
  lab.forEach(o=>s+=(o.cmp?`<rect x="${xr+5}" y="${o.y-6}" width="${R-8}" height="13" rx="4" fill="#1d6fe0"/>`:'')+`<text x="${xr+8}" y="${o.y+3.5}" fill="${o.f}" font-size="10" font-weight="${o.b?700:500}">${o.t}</text>`);
  return `<div class="ibg1">${s}</svg></div><div class="note"><b style="color:#22c55e">Green box</b> = Bullish: Camarilla L3 sits inside the CPR · <b style="color:#ef4444">Red box</b> = Bearish: Camarilla R3 sits inside the CPR · box = CPR (BC to TC) of the chosen period (default Tomorrow = next period) · lines (same period): orange Pivot R1 (top), pink Cam R3, grey CPR top / low, dotted white Pivot, light-blue Cam L3, green Pivot S1 (bottom) · D / W / M / Q / H / Y = Daily … Yearly · <b style="color:#38bdf8">blue dashed line + big dot + NOW tag = current price</b></div>`}
(window.__pp=window.__pp||[]).push(6);

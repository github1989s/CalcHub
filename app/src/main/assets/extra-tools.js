"use strict";
/* =====================================================================
   CalcHub – extra tools (finance, tax, health, math, date, science,
   construction, everyday/tech, more converters).
   Each tool = inputs + calc(x) → {big, sub, lines:[[label,value]], table, html, copy}
   ===================================================================== */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=(v,d=2)=>fmt(v,d), R=inr, R0=v=>isFinite(v)?'₹'+Math.round(v).toLocaleString('en-IN'):'—';
const pct=(v,d=2)=>isFinite(v)?fmt(v,d)+'%':'—';
const ordinal=n=>n+(['th','st','nd','rd'][(n%100-20)%10]||['th','st','nd','rd'][n%100]||'th');
const hms=sec=>{if(!isFinite(sec))return '—';const neg=sec<0;sec=Math.abs(Math.round(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return (neg?'−':'')+(h?h+'h ':'')+(h||m?m+'m ':'')+s+'s'};
const dstr=d=>d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const pd=s=>{const d=new Date(s+'T00:00');return isNaN(d)?null:d};
const addDays=(d,n)=>{const r=new Date(d);r.setDate(r.getDate()+n);return r};
const nowLocal=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
function bad(msg){throw msg||'Check the inputs'}

/* ---------- generic form tool ---------- */
const XT=[];
function tool(def){XT.push(def)}
function field(f,saved){
  const v=saved!==undefined?saved:(typeof f.v==='function'?f.v():f.v);const val=v===undefined?'':v;
  const wide=f.wide||f.type==='textarea';
  let inp;
  if(f.type==='select')inp=`<select id="f_${f.id}">${f.opts.map(o=>{const [k,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}"${String(k)===String(val)?' selected':''}>${esc(l)}</option>`}).join('')}</select>`;
  else if(f.type==='textarea')inp=`<textarea id="f_${f.id}" rows="${f.rows||5}" spellcheck="false">${esc(val)}</textarea>`;
  else inp=`<input id="f_${f.id}" type="${f.type||'number'}" ${!f.type||f.type==='number'?'step="any" inputmode="decimal"':''} value="${esc(val)}" ${f.ph?`placeholder="${esc(f.ph)}"`:''} autocomplete="off" spellcheck="false">`;
  return `<div id="w_${f.id}"${wide?' style="grid-column:1/-1"':''}><label for="f_${f.id}">${esc(f.l)}</label>${inp}</div>`;
}
function rr(r){
  if(!r)return '';let h='';
  if(r.big!=null)h+=`<div class="big">${esc(r.big)}</div>`;
  if(r.sub)h+=`<div class="note" style="margin-top:2px">${esc(r.sub)}</div>`;
  if(r.lines&&r.lines.length)h+=`<div class="lines">${r.lines.map(([a,b])=>`<div><small>${esc(a)}</small><b>${esc(b)}</b></div>`).join('')}</div>`;
  if(r.html)h+=r.html;
  if(r.copy!=null&&r.copy!=='')h+=`<button class="copy" data-copy="${esc(r.copy)}" style="margin:12px 0 0">Copy</button>`;
  if(r.table&&r.table.length)h+=`<table>${r.table.map((row,i)=>`<tr>${row.map(c=>i===0&&r.thead?`<td><b>${esc(c)}</b></td>`:`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
  return h;
}
function formView(d){
  const saved=store.get('f_'+d.id,{});
  $('#view').innerHTML=`<div class="card">${head(d.t,d.sub||'')}
   <div class="grid" id="fi">${d.inputs.map(f=>field(f,saved[f.id])).join('')}</div>
   ${d.button?`<button class="btn" id="fbtn">${esc(d.button)}</button>`:''}
   <div class="result" id="fr"></div>${d.note?`<p class="note">${d.note}</p>`:''}
   <button class="copy" id="freset" style="margin:14px 0 0">Reset to defaults</button></div>`;
  const run=()=>{
    const x={},raw={};
    d.inputs.forEach(f=>{const el=document.getElementById('f_'+f.id);raw[f.id]=el.value;x[f.id]=(!f.type||f.type==='number')?parseFloat(el.value):el.value});
    store.set('f_'+d.id,raw);
    d.inputs.forEach(f=>{if(f.show)document.getElementById('w_'+f.id).style.display=f.show(x)?'':'none'});
    let r;try{r=d.calc(x)}catch(e){r={big:typeof e==='string'?e:'Check the inputs'}}
    $('#fr').innerHTML=rr(r);
  };
  $('#fi').addEventListener('input',run);$('#fi').addEventListener('change',run);
  if(d.button)$('#fbtn').onclick=run;
  $('#freset').onclick=()=>{store.set('f_'+d.id,{});formView(d)};
  run();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;const t=b.dataset.copy;
  const done=()=>{const o=b.textContent;b.textContent='Copied ✓';setTimeout(()=>b.textContent=o,1200)};
  const fallback=()=>{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(_){}ta.remove();done()};
  try{navigator.clipboard.writeText(t).then(done,fallback)}catch(_){fallback()}});

/* =====================================================================
   FINANCE & INVESTMENT
   ===================================================================== */
const sipFV=(m,annual,months,due=true)=>{const i=annual/12;if(i===0)return m*months;return m*((Math.pow(1+i,months)-1)/i)*(due?1+i:1)};

tool({g:'Finance',id:'swp',e:'💸',t:'SWP (Systematic Withdrawal)',sub:'How long a corpus lasts with fixed monthly withdrawals.',
 inputs:[{id:'p',l:'Total investment (₹)',v:1000000},{id:'w',l:'Monthly withdrawal (₹)',v:10000},{id:'r',l:'Expected return (% per year)',v:8},{id:'y',l:'Time period (years)',v:5}],
 calc:x=>{const i=x.r/1200,N=Math.round(x.y*12);let bal=x.p,tw=0,m=0;for(;m<N;m++){bal=bal*(1+i);if(bal<x.w){tw+=bal;bal=0;m++;break}bal-=x.w;tw+=x.w}
  return {big:'Final value: '+R(bal),lines:[['Total withdrawn',R(tw)],['Investment',R(x.p)],['Months of withdrawals',m+(bal===0&&m<N?' (money runs out)':'')]]}}});

tool({g:'Finance',id:'ppf',e:'🛡️',t:'PPF',sub:'Public Provident Fund maturity (deposit at the start of each year).',
 inputs:[{id:'a',l:'Yearly investment (₹500 – ₹1,50,000)',v:150000},{id:'r',l:'Interest rate (% per year)',v:7.1},{id:'y',l:'Time period (years)',type:'select',opts:['15','20','25','30','35','40'],v:'15'}],
 note:'PPF rate is set by the government every quarter (7.1% as of late 2026). The account matures after 15 years and can be extended in 5-year blocks.',
 calc:x=>{const n=+x.y,r=x.r/100;let bal=0;const tb=[['Year','Balance']];for(let k=1;k<=n;k++){bal=(bal+x.a)*(1+r);if(k%5===0||k===1)tb.push(['Year '+k,R(bal)])}
  return {big:'Maturity value: '+R(bal),lines:[['Total invested',R(x.a*n)],['Total interest',R(bal-x.a*n)]],table:tb,thead:1}}});

tool({g:'Finance',id:'epf',e:'👷',t:'EPF',sub:'Employees’ Provident Fund balance at retirement.',
 inputs:[{id:'s',l:'Monthly basic + DA (₹)',v:30000},{id:'age',l:'Your age',v:30},{id:'ret',l:'Retirement age',v:58},{id:'cur',l:'Current EPF balance (₹)',v:0},{id:'inc',l:'Yearly salary increase (%)',v:5},{id:'r',l:'EPF interest rate (%)',v:8.25}],
 note:'Employee pays 12% of basic+DA. Employer pays 12%, of which 8.33% (max ₹1,250/month) goes to EPS pension, the rest to EPF. Interest is calculated monthly and credited yearly.',
 calc:x=>{const yrs=Math.round(x.ret-x.age);if(!(yrs>0))bad('Retirement age must be above your age');let bal=x.cur||0,s=x.s,inv=0;
  for(let y=0;y<yrs;y++){let int=0;for(let m=0;m<12;m++){const c=0.12*s+(0.12*s-Math.min(0.0833*s,1250));bal+=c;inv+=c;int+=bal*x.r/1200}bal+=int;s*=1+x.inc/100}
  return {big:'At retirement: '+R(bal),lines:[['Total contributions',R(inv)],['Interest earned',R(bal-inv-(x.cur||0))],['Years',yrs]]}}});

tool({g:'Finance',id:'nps',e:'🧓',t:'NPS (Pension)',sub:'National Pension System corpus and monthly pension.',
 inputs:[{id:'m',l:'Monthly contribution (₹)',v:5000},{id:'age',l:'Your age',v:30},{id:'r',l:'Expected return (% per year)',v:10},{id:'an',l:'Annuity purchase (% of corpus, min 40)',v:40},{id:'ar',l:'Expected annuity rate (%)',v:6}],
 note:'Contributions until age 60. At least 40% of the corpus must buy an annuity (pension); the rest can be withdrawn tax-free.',
 calc:x=>{const months=Math.round((60-x.age)*12);if(!(months>0))bad('Age must be below 60');const fv=sipFV(x.m,x.r/100,months),ann=fv*Math.max(40,x.an)/100;
  return {big:'Monthly pension: '+R(ann*x.ar/1200),lines:[['Total corpus at 60',R(fv)],['Total invested',R(x.m*months)],['Lump sum withdrawal',R(fv-ann)],['Annuity purchase',R(ann)]]}}});

tool({g:'Finance',id:'ssy',e:'👧',t:'Sukanya Samriddhi (SSY)',sub:'Savings scheme for a girl child: deposit for 15 years, matures at 21 years.',
 inputs:[{id:'a',l:'Yearly investment (₹250 – ₹1,50,000)',v:150000},{id:'age',l:'Girl’s age now (0–10)',v:3},{id:'r',l:'Interest rate (%)',v:8.2},{id:'sy',l:'Start year',v:new Date().getFullYear()}],
 note:'SSY rate is set by the government each quarter (8.2% as of late 2026).',
 calc:x=>{const r=x.r/100;let bal=0;for(let k=1;k<=21;k++){bal=(bal+(k<=15?x.a:0))*(1+r)}
  return {big:'Maturity value: '+R(bal),lines:[['Total invested',R(x.a*15)],['Total interest',R(bal-x.a*15)],['Maturity year',x.sy+21],['Girl’s age at maturity',(x.age+21)+' years']]}}});

tool({g:'Finance',id:'cagr',e:'📊',t:'CAGR',sub:'Compound annual growth rate of an investment.',
 inputs:[{id:'a',l:'Initial value (₹)',v:100000},{id:'b',l:'Final value (₹)',v:250000},{id:'y',l:'Duration (years)',v:5}],
 calc:x=>{const c=Math.pow(x.b/x.a,1/x.y)-1;return {big:'CAGR: '+pct(c*100),lines:[['Absolute return',pct((x.b/x.a-1)*100)],['Gain',R(x.b-x.a)]]}}});

tool({g:'Finance',id:'inflation',e:'🎈',t:'Inflation',sub:'Future cost of something, and what money will be worth.',
 inputs:[{id:'a',l:'Amount today (₹)',v:100000},{id:'i',l:'Inflation rate (% per year)',v:6},{id:'y',l:'Years',v:10}],
 calc:x=>{const f=Math.pow(1+x.i/100,x.y);return {big:'Future cost: '+R(x.a*f),lines:[['Increase',R(x.a*f-x.a)],[`₹${N(x.a,0)} will be worth (today’s money)`,R(x.a/f)]]}}});

tool({g:'Finance',id:'retire',e:'🏖️',t:'Retirement Planner',sub:'Corpus you need at retirement and the monthly SIP to reach it.',
 inputs:[{id:'age',l:'Current age',v:30},{id:'ra',l:'Retirement age',v:60},{id:'le',l:'Life expectancy',v:85},{id:'e',l:'Monthly expenses today (₹)',v:50000},{id:'inf',l:'Inflation (%)',v:6},{id:'r1',l:'Return before retirement (%)',v:12},{id:'r2',l:'Return after retirement (%)',v:7},{id:'s',l:'Current savings (₹)',v:500000}],
 calc:x=>{const n1=x.ra-x.age,n2=x.le-x.ra;if(!(n1>0&&n2>0))bad('Check the ages');const g=x.inf/100,r=x.r2/100;
  const A=x.e*12*Math.pow(1+g,n1);const corpus=Math.abs(r-g)<1e-9?A*n2:A*(1-Math.pow((1+g)/(1+r),n2))/(r-g)*(1+r);
  const sv=x.s*Math.pow(1+x.r1/100,n1),gap=Math.max(0,corpus-sv),i=x.r1/1200,m=n1*12;const sip=gap===0?0:gap*i/((Math.pow(1+i,m)-1)*(1+i));
  return {big:'Corpus needed: '+R(corpus),lines:[['Monthly expense at retirement',R(A/12)],['Current savings will grow to',R(sv)],['Shortfall',R(gap)],['Monthly SIP needed',R(sip)]]}}});

tool({g:'Finance',id:'flatrate',e:'⚖️',t:'Flat vs Reducing Rate',sub:'See the real (reducing-balance) interest rate behind a “flat rate” loan.',
 inputs:[{id:'p',l:'Loan amount (₹)',v:500000},{id:'r',l:'Flat interest rate (% per year)',v:10},{id:'y',l:'Tenure (years)',v:3}],
 calc:x=>{const n=Math.round(x.y*12),emi=(x.p+x.p*x.r/100*x.y)/n;let lo=0,hi=1;for(let k=0;k<200;k++){const m=(lo+hi)/2,e=m*x.p*Math.pow(1+m,n)/(Math.pow(1+m,n)-1);if(e>emi)hi=m;else lo=m}
  const eff=lo*1200;return {big:'Effective rate: '+pct(eff),lines:[['EMI (flat)',R(emi)],['Total interest',R(emi*n-x.p)],['Same EMI at reducing rate',pct(eff)+' p.a.']]}}});

tool({g:'Finance',id:'nsc',e:'📜',t:'NSC',sub:'National Savings Certificate, 5 years, compounded yearly.',
 inputs:[{id:'a',l:'Investment (₹)',v:100000},{id:'r',l:'Interest rate (%)',v:7.7}],
 calc:x=>{const m=x.a*Math.pow(1+x.r/100,5);return {big:'Maturity value: '+R(m),lines:[['Interest earned',R(m-x.a)]]}}});

tool({g:'Finance',id:'pomis',e:'📮',t:'Post Office MIS',sub:'Monthly Income Scheme, 5 years (max ₹9 lakh single, ₹15 lakh joint).',
 inputs:[{id:'a',l:'Investment (₹)',v:900000},{id:'r',l:'Interest rate (%)',v:7.4}],
 calc:x=>({big:'Monthly income: '+R(x.a*x.r/1200),lines:[['Yearly income',R(x.a*x.r/100)],['Total interest in 5 years',R(x.a*x.r/100*5)],['Principal returned',R(x.a)]]})});

tool({g:'Finance',id:'scss',e:'👴',t:'Senior Citizen Savings (SCSS)',sub:'Quarterly interest for 5 years (max ₹30 lakh).',
 inputs:[{id:'a',l:'Investment (₹)',v:1500000},{id:'r',l:'Interest rate (%)',v:8.2}],
 calc:x=>({big:'Quarterly interest: '+R(x.a*x.r/400),lines:[['Monthly equivalent',R(x.a*x.r/1200)],['Yearly interest',R(x.a*x.r/100)],['Total in 5 years',R(x.a*x.r/100*5)]]})});

tool({g:'Finance',id:'stockavg',e:'📉',t:'Stock Average',sub:'Average buy price after buying the same share more than once.',
 inputs:[{id:'q1',l:'Buy 1: quantity',v:10},{id:'p1',l:'Buy 1: price (₹)',v:500},{id:'q2',l:'Buy 2: quantity',v:10},{id:'p2',l:'Buy 2: price (₹)',v:400},{id:'q3',l:'Buy 3: quantity (optional)',v:0},{id:'p3',l:'Buy 3: price (₹)',v:0},{id:'cp',l:'Current price (optional)',v:450}],
 calc:x=>{const q=(x.q1||0)+(x.q2||0)+(x.q3||0),c=(x.q1||0)*(x.p1||0)+(x.q2||0)*(x.p2||0)+(x.q3||0)*(x.p3||0);if(!(q>0))bad('Enter quantities');const avg=c/q;const L=[['Total shares',N(q,4)],['Total invested',R(c)]];
  if(x.cp>0){const pl=(x.cp-avg)*q;L.push(['Current value',R(x.cp*q)],['Profit / loss',(pl>=0?'+':'')+R(pl)+' ('+pct((x.cp/avg-1)*100)+')'])}
  return {big:'Average price: '+R(avg),lines:L}}});

tool({g:'Finance',id:'profit',e:'🛒',t:'Profit, Margin & Markup',sub:'From cost price and selling price.',
 inputs:[{id:'c',l:'Cost price (₹)',v:800},{id:'s',l:'Selling price (₹)',v:1000}],
 calc:x=>{const p=x.s-x.c;return {big:(p>=0?'Profit: ':'Loss: ')+R(Math.abs(p)),lines:[['Profit margin (of selling price)',pct(p/x.s*100)],['Markup (of cost price)',pct(p/x.c*100)]]}}});

tool({g:'Finance',id:'xirr',e:'🧮',t:'XIRR',sub:'Annual return for investments made on different dates.',
 inputs:[{id:'cf',l:'One cash flow per line: date, amount (money in = negative, money out = positive)',type:'textarea',rows:6,v:'2024-01-01, -10000\n2024-07-01, -10000\n2025-01-01, -10000\n2025-12-31, 34000'}],
 calc:x=>{const rows=x.cf.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const [d,a]=l.split(/[,\t;]+/);return {d:pd(d.trim()),a:parseFloat(a)}});
  if(rows.length<2||rows.some(r=>!r.d||isNaN(r.a)))bad('Use one line per cash flow, like: 2024-01-01, -10000');
  if(!rows.some(r=>r.a<0)||!rows.some(r=>r.a>0))bad('Need at least one negative and one positive amount');
  const t0=Math.min(...rows.map(r=>r.d));const f=r=>rows.reduce((s,c)=>s+c.a/Math.pow(1+r,(c.d-t0)/864e5/365),0);
  let lo=-0.9999,hi=100;if(f(lo)*f(hi)>0)bad('Could not find a rate for these cash flows');for(let k=0;k<300;k++){const m=(lo+hi)/2;if(f(lo)*f(m)<=0)hi=m;else lo=m}
  const inv=-rows.filter(r=>r.a<0).reduce((s,r)=>s+r.a,0),got=rows.filter(r=>r.a>0).reduce((s,r)=>s+r.a,0);
  return {big:'XIRR: '+pct(lo*100),lines:[['Total invested',R(inv)],['Total received',R(got)],['Absolute gain',R(got-inv)]]}}});

tool({g:'Finance',id:'roi',e:'💹',t:'ROI (Return on Investment)',sub:'Total and annualised return.',
 inputs:[{id:'a',l:'Amount invested (₹)',v:50000},{id:'b',l:'Amount returned (₹)',v:80000},{id:'y',l:'Years held (optional)',v:3}],
 calc:x=>{const L=[['Gain',R(x.b-x.a)]];if(x.y>0)L.push(['Annualised return',pct((Math.pow(x.b/x.a,1/x.y)-1)*100)]);return {big:'ROI: '+pct((x.b-x.a)/x.a*100),lines:L}}});

tool({g:'Finance',id:'breakeven',e:'🎯',t:'Break-even Point',sub:'Units you must sell to cover your costs.',
 inputs:[{id:'f',l:'Fixed costs (₹)',v:100000},{id:'p',l:'Selling price per unit (₹)',v:500},{id:'v',l:'Variable cost per unit (₹)',v:300}],
 calc:x=>{const m=x.p-x.v;if(!(m>0))bad('Price must be above variable cost');const u=x.f/m;return {big:'Break-even: '+N(Math.ceil(u),0)+' units',lines:[['Break-even revenue',R(Math.ceil(u)*x.p)],['Contribution per unit',R(m)],['Contribution margin',pct(m/x.p*100)]]}}});

tool({g:'Finance',id:'savegoal',e:'🐷',t:'Savings Goal',sub:'Monthly saving needed to reach a target.',
 inputs:[{id:'t',l:'Target amount (₹)',v:1000000},{id:'y',l:'Years to reach it',v:5},{id:'r',l:'Expected return (% per year)',v:8},{id:'c',l:'Already saved (₹)',v:0}],
 calc:x=>{const n=Math.round(x.y*12),i=x.r/1200,fc=(x.c||0)*Math.pow(1+i,n),need=Math.max(0,x.t-fc);const m=i===0?need/n:need*i/(Math.pow(1+i,n)-1);
  return {big:'Save per month: '+R(m),lines:[['Total you put in',R(m*n+(x.c||0))],['Growth from returns',R(x.t-m*n-(x.c||0))]]}}});

tool({g:'Finance',id:'creditcard',e:'💳',t:'Credit Card Payoff',sub:'How long it takes to clear a card balance.',
 inputs:[{id:'b',l:'Outstanding balance (₹)',v:100000},{id:'r',l:'Interest rate (% per year, often 36–45%)',v:42},{id:'m',l:'Monthly payment (₹)',v:6000}],
 calc:x=>{const i=x.r/1200;if(x.m<=x.b*i)bad('Payment is too low: it does not even cover the monthly interest of '+R(x.b*i));let b=x.b,n=0,ti=0;while(b>0.005&&n<1200){const it=b*i;ti+=it;b=b+it-x.m;n++}
  return {big:'Paid off in '+n+' months',sub:'≈ '+Math.floor(n/12)+' years '+n%12+' months',lines:[['Total interest',R(ti)],['Total paid',R(x.b+ti)]]}}});

tool({g:'Finance',id:'pvfv',e:'⏳',t:'Present & Future Value',sub:'Time value of money.',
 inputs:[{id:'mode',l:'I want to find',type:'select',opts:[['fv','Future value of an amount'],['pv','Amount needed today for a target']],v:'fv'},{id:'a',l:'Amount (₹)',v:100000},{id:'r',l:'Rate (% per year)',v:8},{id:'y',l:'Years',v:10},{id:'n',l:'Compounding',type:'select',opts:[['1','Yearly'],['2','Half-yearly'],['4','Quarterly'],['12','Monthly']],v:'1'}],
 calc:x=>{const f=Math.pow(1+x.r/100/+x.n,+x.n*x.y);return x.mode==='fv'?{big:'Future value: '+R(x.a*f),lines:[['Growth',R(x.a*f-x.a)]]}:{big:'Needed today: '+R(x.a/f),lines:[['Growth to target',R(x.a-x.a/f)]]}}});

tool({g:'Finance',id:'doubling',e:'✖️',t:'Money Doubling (Rule of 72)',sub:'How long money takes to double, triple or 10×.',
 inputs:[{id:'r',l:'Return (% per year)',v:12}],
 calc:x=>{const r=x.r/100,y=k=>Math.log(k)/Math.log(1+r);return {big:'Doubles in '+N(y(2),1)+' years',lines:[['Rule of 72 estimate',N(72/x.r,1)+' years'],['Triples in',N(y(3),1)+' years'],['10× in',N(y(10),1)+' years']]}}});

tool({g:'Finance',id:'hourly',e:'⌚',t:'Salary ⇄ Hourly Wage',sub:'Convert pay between hourly, daily, weekly, monthly and yearly.',
 inputs:[{id:'a',l:'Pay amount (₹)',v:50000},{id:'per',l:'Per',type:'select',opts:['hour','day','week','month','year'],v:'month'},{id:'h',l:'Hours per week',v:40},{id:'d',l:'Days per week',v:5}],
 calc:x=>{const yh=x.h*52,f={hour:1,day:x.h/x.d,week:x.h,month:yh/12,year:yh}[x.per];const ph=x.a/f;
  return {big:R(ph)+' per hour',lines:[['Per day',R(ph*x.h/x.d)],['Per week',R(ph*x.h)],['Per month',R(ph*yh/12)],['Per year',R(ph*yh)]]}}});

/* =====================================================================
   TAX & SALARY (India)
   ===================================================================== */
const NEW_SLABS=[[400000,0],[800000,.05],[1200000,.10],[1600000,.15],[2000000,.20],[2400000,.25],[Infinity,.30]];
const OLD_SLABS=[[250000,0],[500000,.05],[1000000,.20],[Infinity,.30]];
function slabTax(t,slabs){let tax=0,prev=0;for(const [lim,rate] of slabs){if(t>prev)tax+=(Math.min(t,lim)-prev)*rate;prev=lim}return tax}
function itax(taxable,regime){
  taxable=Math.max(0,taxable);let tax=slabTax(taxable,regime==='new'?NEW_SLABS:OLD_SLABS);
  if(regime==='new'){if(taxable<=1200000)tax=0;else tax=Math.min(tax,taxable-1200000)}else if(taxable<=500000)tax=0;
  let sr=0;if(taxable>5e7)sr=regime==='new'?.25:.37;else if(taxable>2e7)sr=.25;else if(taxable>1e7)sr=.15;else if(taxable>5e6)sr=.10;
  const sur=tax*sr,cess=(tax+sur)*.04;return {tax,sur,cess,total:tax+sur+cess};
}
tool({g:'Tax & Salary',id:'incometax',e:'🧾',t:'Income Tax (New vs Old)',sub:'Compare your tax under the new and old regimes.',
 inputs:[{id:'sal',l:'Salary income per year (₹)',v:1500000},{id:'oth',l:'Other income (interest, rent etc.) (₹)',v:0},{id:'c80',l:'80C investments (PF, PPF, ELSS…) – old regime',v:150000},{id:'d80',l:'80D health insurance – old regime',v:25000},{id:'hra',l:'HRA exemption – old regime',v:0},{id:'hl',l:'Home loan interest (Sec 24b) – old regime',v:0},{id:'nps',l:'NPS 80CCD(1B) – old regime',v:0}],
 note:'Uses FY 2025-26 slabs. New regime: nil up to ₹4L, then 5/10/15/20/25/30%; ₹75,000 standard deduction; no tax up to ₹12L taxable (rebate + marginal relief). Old regime: ₹50,000 standard deduction, rebate up to ₹5L. Includes surcharge and 4% cess (surcharge marginal relief not applied). Check for any newer Budget changes.',
 calc:x=>{const sal=x.sal||0,oth=x.oth||0;
  const tn=Math.max(0,sal-Math.min(75000,sal))+oth;
  const ded=Math.min(x.c80||0,150000)+(x.d80||0)+(x.hra||0)+Math.min(x.hl||0,200000)+Math.min(x.nps||0,50000);
  const to=Math.max(0,sal-Math.min(50000,sal)+oth-ded);
  const a=itax(tn,'new'),b=itax(to,'old');const better=a.total<=b.total?'New':'Old';
  return {big:`${better} regime saves ${R(Math.abs(a.total-b.total))}`,table:[['','New','Old'],['Taxable income',R0(tn),R0(to)],['Income tax',R0(a.tax),R0(b.tax)],['Surcharge',R0(a.sur),R0(b.sur)],['Health & edu. cess 4%',R0(a.cess),R0(b.cess)],['Total tax',R0(a.total),R0(b.total)],['Per month',R0(a.total/12),R0(b.total/12)],['Effective rate',pct(a.total/(sal+oth)*100),pct(b.total/(sal+oth)*100)]],thead:1}}});

tool({g:'Tax & Salary',id:'salary',e:'💼',t:'Salary (CTC to In-hand)',sub:'Monthly take-home pay from your CTC (new tax regime).',
 inputs:[{id:'ctc',l:'Annual CTC (₹)',v:1200000},{id:'bp',l:'Basic pay (% of CTC)',v:40},{id:'pf',l:'Employee PF',type:'select',opts:[['full','12% of basic'],['cap','Capped at ₹1,800/month'],['none','Not deducted']],v:'full'},{id:'gr',l:'Gratuity part of CTC?',type:'select',opts:[['yes','Yes (4.81% of basic)'],['no','No']],v:'yes'},{id:'pt',l:'Professional tax (₹ per year)',v:2400},{id:'oth',l:'Other deductions (₹ per year)',v:0}],
 calc:x=>{const basic=x.ctc*x.bp/100;const epf=x.pf==='full'?basic*.12:x.pf==='cap'?Math.min(basic*.12,21600):0;const grat=x.gr==='yes'?basic*.0481:0;
  const gross=x.ctc-epf-grat;const t=itax(gross-75000,'new').total;const net=gross-epf-(x.pt||0)-t-(x.oth||0);
  return {big:'In-hand: '+R(net/12)+' / month',lines:[['Gross salary',R(gross)],['Employee PF',R(epf)],['Employer PF',R(epf)],['Gratuity',R(grat)],['Income tax (new)',R(t)],['Professional tax',R(x.pt||0)],['Yearly in-hand',R(net)]]}}});

tool({g:'Tax & Salary',id:'hra',e:'🏠',t:'HRA Exemption',sub:'Tax-free part of House Rent Allowance (old regime).',
 inputs:[{id:'b',l:'Basic salary + DA per year (₹)',v:600000},{id:'h',l:'HRA received per year (₹)',v:240000},{id:'r',l:'Rent paid per year (₹)',v:180000},{id:'m',l:'City',type:'select',opts:[['metro','Metro (Delhi, Mumbai, Kolkata, Chennai)'],['non','Non-metro']],v:'metro'}],
 note:'Exempt HRA is the lowest of: actual HRA, rent minus 10% of basic, and 50% (metro) or 40% (non-metro) of basic. Not available in the new regime.',
 calc:x=>{const a=x.h,b=Math.max(0,x.r-0.1*x.b),c=x.b*(x.m==='metro'?.5:.4),ex=Math.max(0,Math.min(a,b,c));
  return {big:'Exempt HRA: '+R(ex),lines:[['Taxable HRA',R(x.h-ex)],['Actual HRA',R(a)],['Rent − 10% of basic',R(b)],[(x.m==='metro'?'50%':'40%')+' of basic',R(c)]]}}});

tool({g:'Tax & Salary',id:'gratuity',e:'🎁',t:'Gratuity',sub:'Gratuity on leaving a job after 5+ years.',
 inputs:[{id:'s',l:'Last drawn basic + DA per month (₹)',v:50000},{id:'y',l:'Years of service',v:10},{id:'m',l:'Extra months',v:0},{id:'c',l:'Covered under Gratuity Act?',type:'select',opts:[['yes','Yes'],['no','No']],v:'yes'}],
 note:'Under the Act, service over 6 months counts as a full year. Gratuity is tax-free up to ₹20 lakh for private employees (₹25 lakh for government employees).',
 calc:x=>{const yrs=x.c==='yes'?x.y+((x.m||0)>6?1:0):x.y;const g=x.s*yrs*15/(x.c==='yes'?26:30);if(x.y<5)return {big:'Usually needs 5+ years of service',lines:[['Amount if eligible',R(g)]]};
  return {big:'Gratuity: '+R(g),lines:[['Years counted',yrs],['Tax-free (private, up to ₹20L)',R(Math.min(g,2000000))]]}}});

/* =====================================================================
   HEALTH & FITNESS
   ===================================================================== */
const sexSel={id:'sex',l:'Sex',type:'select',opts:[['m','Male'],['f','Female']],v:'m'};
tool({g:'Health & Fitness',id:'calorie',e:'🔥',t:'Calories (BMR & TDEE)',sub:'Daily calories to maintain, lose or gain weight.',
 inputs:[sexSel,{id:'age',l:'Age',v:30},{id:'h',l:'Height (cm)',v:170},{id:'w',l:'Weight (kg)',v:70},{id:'act',l:'Activity',type:'select',opts:[['1.2','Sedentary (little exercise)'],['1.375','Light (1–3 days/week)'],['1.55','Moderate (3–5 days/week)'],['1.725','Very active (6–7 days/week)'],['1.9','Extra active (physical job)']],v:'1.375'}],
 note:'Mifflin-St Jeor formula. Macros shown for maintenance at 30% protein, 40% carbs, 30% fat.',
 calc:x=>{const bmr=10*x.w+6.25*x.h-5*x.age+(x.sex==='m'?5:-161),t=bmr*+x.act;
  return {big:'Maintain: '+N(t,0)+' kcal/day',lines:[['BMR (at rest)',N(bmr,0)+' kcal'],['Lose 0.25 kg/week',N(t-250,0)+' kcal'],['Lose 0.5 kg/week',N(t-500,0)+' kcal'],['Gain 0.5 kg/week',N(t+500,0)+' kcal'],['Protein',N(t*.3/4,0)+' g'],['Carbs',N(t*.4/4,0)+' g'],['Fat',N(t*.3/9,0)+' g']]}}});

tool({g:'Health & Fitness',id:'bodyfat',e:'📏',t:'Body Fat %',sub:'US Navy tape-measure method.',
 inputs:[sexSel,{id:'h',l:'Height (cm)',v:170},{id:'n',l:'Neck (cm)',v:38},{id:'wa',l:'Waist at navel (cm)',v:85},{id:'hip',l:'Hip (cm, women)',v:95,show:x=>x.sex==='f'},{id:'w',l:'Weight (kg, optional)',v:70}],
 calc:x=>{const L=Math.log10;let bf=x.sex==='m'?495/(1.0324-0.19077*L(x.wa-x.n)+0.15456*L(x.h))-450:495/(1.29579-0.35004*L(x.wa+x.hip-x.n)+0.221*L(x.h))-450;if(!isFinite(bf))bad();
  const c=x.sex==='m'?(bf<6?'Essential fat':bf<14?'Athlete':bf<18?'Fitness':bf<25?'Average':'Obese'):(bf<14?'Essential fat':bf<21?'Athlete':bf<25?'Fitness':bf<32?'Average':'Obese');
  const L2=[['Category',c]];if(x.w>0)L2.push(['Fat mass',N(x.w*bf/100,1)+' kg'],['Lean mass',N(x.w*(1-bf/100),1)+' kg']);return {big:'Body fat: '+N(bf,1)+'%',lines:L2}}});

tool({g:'Health & Fitness',id:'idealweight',e:'🎯',t:'Ideal Weight',sub:'Ideal body weight by four popular formulas.',
 inputs:[sexSel,{id:'h',l:'Height (cm)',v:170}],
 calc:x=>{const i=Math.max(0,x.h/2.54-60),m=x.sex==='m';const f=[['Robinson',m?52+1.9*i:49+1.7*i],['Miller',m?56.2+1.41*i:53.1+1.36*i],['Devine',m?50+2.3*i:45.5+2.3*i],['Hamwi',m?48+2.7*i:45.5+2.2*i]];
  const h=x.h/100;return {big:N(Math.min(...f.map(a=>a[1])),1)+' – '+N(Math.max(...f.map(a=>a[1])),1)+' kg',lines:[...f.map(([a,b])=>[a,N(b,1)+' kg']),['Healthy BMI range',N(18.5*h*h,1)+' – '+N(24.9*h*h,1)+' kg']]}}});

tool({g:'Health & Fitness',id:'pace',e:'🏃',t:'Running Pace',sub:'Pace and speed from distance and time.',
 inputs:[{id:'d',l:'Distance (km)',v:5},{id:'h',l:'Hours',v:0},{id:'m',l:'Minutes',v:28},{id:'s',l:'Seconds',v:0}],
 calc:x=>{const t=(x.h||0)*3600+(x.m||0)*60+(x.s||0);if(!(t>0&&x.d>0))bad();const p=t/x.d;const mmss=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
  return {big:'Pace: '+mmss(p)+' min/km',lines:[['Speed',N(x.d/t*3600,2)+' km/h'],['Pace per mile',mmss(p*1.609344)+' min/mi'],['5K at this pace',hms(p*5)],['10K',hms(p*10)],['Half marathon',hms(p*21.0975)],['Marathon',hms(p*42.195)]]}}});

tool({g:'Health & Fitness',id:'duedate',e:'🤰',t:'Pregnancy Due Date',sub:'From the first day of your last period.',
 inputs:[{id:'lmp',l:'First day of last period',type:'date',v:()=>isoToday()},{id:'c',l:'Average cycle length (days)',v:28}],
 note:'An estimate only (Naegele’s rule). Your doctor’s ultrasound date is more accurate.',
 calc:x=>{const l=pd(x.lmp);if(!l)bad();const adj=(x.c||28)-28,due=addDays(l,280+adj),now=pd(isoToday()),ga=Math.round((now-l)/864e5)-adj;
  const L=[['Estimated conception',dstr(addDays(l,14+adj))],['First trimester ends',dstr(addDays(l,7*13+adj))],['Second trimester ends',dstr(addDays(l,7*27+adj))]];
  if(ga>=0&&ga<=300)L.unshift(['You are now',Math.floor(ga/7)+' weeks '+ga%7+' days'],['Days to go',Math.max(0,Math.round((due-now)/864e5))]);
  return {big:'Due date: '+dstr(due),lines:L}}});

tool({g:'Health & Fitness',id:'ovulation',e:'🌸',t:'Ovulation & Fertile Days',sub:'Estimated fertile window for the next 3 cycles.',
 inputs:[{id:'lmp',l:'First day of last period',type:'date',v:()=>isoToday()},{id:'c',l:'Average cycle length (days)',v:28}],
 note:'Estimate only, assuming ovulation 14 days before the next period. Not reliable for contraception.',
 calc:x=>{const l=pd(x.lmp);if(!l||!(x.c>=20&&x.c<=45))bad('Cycle length should be 20–45 days');const tb=[['Cycle','Fertile window · Ovulation · Next period']];
  for(let k=1;k<=3;k++){const np=addDays(l,x.c*k),ov=addDays(np,-14);const f=d=>d.toLocaleDateString('en-IN',{day:'numeric',month:'short'});tb.push([ordinal(k),`${f(addDays(ov,-5))}–${f(addDays(ov,1))} · ${f(ov)} · ${f(np)}`])}
  const ov=addDays(l,x.c-14);return {big:'Next ovulation: '+dstr(ov),table:tb,thead:1}}});

tool({g:'Health & Fitness',id:'water',e:'💧',t:'Water Intake',sub:'How much water to drink per day.',
 inputs:[{id:'w',l:'Weight (kg)',v:70},{id:'ex',l:'Exercise (minutes per day)',v:30},{id:'hot',l:'Climate',type:'select',opts:[['0','Normal'],['1','Hot / humid']],v:'0'}],
 note:'A general guide (about 33 ml per kg plus extra for exercise and heat). People with kidney or heart conditions should follow their doctor’s advice.',
 calc:x=>{const l=x.w*0.033+(x.ex||0)/30*0.35+(x.hot==='1'?0.5:0);return {big:N(l,1)+' litres per day',lines:[['Glasses (250 ml)',N(Math.ceil(l/0.25),0)],['Bottles (1 litre)',N(l,1)]]}}});

tool({g:'Health & Fitness',id:'heartrate',e:'❤️',t:'Heart Rate Zones',sub:'Target heart rate for training (Karvonen method).',
 inputs:[{id:'age',l:'Age',v:30},{id:'rhr',l:'Resting heart rate (bpm)',v:70}],
 calc:x=>{const mx=220-x.age,hr=mx-x.rhr,z=(a,b)=>N(x.rhr+hr*a,0)+'–'+N(x.rhr+hr*b,0)+' bpm';
  return {big:'Max heart rate: '+mx+' bpm',sub:'Tanaka formula: '+N(208-0.7*x.age,0)+' bpm',table:[['Zone','Heart rate'],['1 · Very light (50–60%)',z(.5,.6)],['2 · Fat burn (60–70%)',z(.6,.7)],['3 · Aerobic (70–80%)',z(.7,.8)],['4 · Anaerobic (80–90%)',z(.8,.9)],['5 · Maximum (90–100%)',z(.9,1)]],thead:1}}});

tool({g:'Health & Fitness',id:'sleep',e:'😴',t:'Sleep Cycle',sub:'Best times to sleep or wake, in 90-minute cycles.',
 inputs:[{id:'mode',l:'I want to',type:'select',opts:[['wake','Wake up at…'],['bed','Go to bed at…']],v:'wake'},{id:'t',l:'Time',type:'time',v:'06:30'}],
 note:'Assumes about 15 minutes to fall asleep. 5–6 cycles (7½–9 hours) suits most adults.',
 calc:x=>{const [h,m]=x.t.split(':').map(Number);if(isNaN(h))bad();const base=h*60+m;const f=mins=>{mins=((mins%1440)+1440)%1440;const d=new Date(2000,0,1,Math.floor(mins/60),mins%60);return d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})};
  const rows=[6,5,4,3].map(c=>[c+' cycles ('+c*1.5+' h)',x.mode==='wake'?f(base-c*90-15):f(base+15+c*90)]);
  return {big:(x.mode==='wake'?'Go to bed at ':'Wake up at ')+rows[0][1]+' or '+rows[1][1],table:[[x.mode==='wake'?'Sleep':'Sleep',x.mode==='wake'?'Bedtime':'Wake-up time'],...rows],thead:1}}});

const METS=[['Walking (normal)',3.5],['Brisk walking',4.3],['Running 8 km/h',8.3],['Running 10 km/h',9.8],['Running 12 km/h',11.5],['Cycling (moderate)',8],['Swimming',6],['Yoga',2.5],['Weight training',5],['Dancing',5],['Skipping rope',12.3],['Cricket',5],['Badminton',5.5],['Football',7],['Household chores',3.3]];
tool({g:'Health & Fitness',id:'calburn',e:'⚡',t:'Calories Burned',sub:'Calories burned during exercise (MET values).',
 inputs:[{id:'a',l:'Activity',type:'select',opts:METS.map(([n,m])=>[String(m),n]),v:'4.3'},{id:'w',l:'Weight (kg)',v:70},{id:'t',l:'Duration (minutes)',v:30}],
 calc:x=>{const k=+x.a*3.5*x.w/200*x.t;return {big:N(k,0)+' kcal burned',lines:[['Per hour',N(k/x.t*60,0)+' kcal'],['MET value',x.a]]}}});

/* =====================================================================
   MATH
   ===================================================================== */
const gcd2=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
tool({g:'Math',id:'fraction',e:'➗',t:'Fraction Calculator',sub:'Add, subtract, multiply and divide fractions.',
 inputs:[{id:'a',l:'Fraction 1: numerator',v:1},{id:'b',l:'Fraction 1: denominator',v:2},{id:'op',l:'Operation',type:'select',opts:['+','−','×','÷'],v:'+'},{id:'c',l:'Fraction 2: numerator',v:1},{id:'d',l:'Fraction 2: denominator',v:3}],
 calc:x=>{let {a,b,c,d}=x;if([a,b,c,d].some(v=>!Number.isInteger(v)))bad('Use whole numbers');if(!b||!d)bad('Denominator cannot be 0');let n,m;
  if(x.op==='+'){n=a*d+c*b;m=b*d}else if(x.op==='−'){n=a*d-c*b;m=b*d}else if(x.op==='×'){n=a*c;m=b*d}else{if(!c)bad('Cannot divide by 0');n=a*d;m=b*c}
  if(m<0){n=-n;m=-m}const g=gcd2(n,m)||1;n/=g;m/=g;const w=Math.trunc(n/m),r=Math.abs(n%m);
  return {big:`${a}/${b} ${x.op} ${c}/${d} = ${m===1?n:n+'/'+m}`,lines:[['Mixed number',m===1?String(n):(w?w+' '+r+'/'+m:n+'/'+m)],['Decimal',N(n/m,8)]]}}});

const nums=s=>s.split(/[\s,;]+/).filter(Boolean).map(Number);
tool({g:'Math',id:'stats',e:'📈',t:'Average & Statistics',sub:'Mean, median, mode, standard deviation and more.',
 inputs:[{id:'d',l:'Numbers (separated by commas or spaces)',type:'textarea',rows:3,v:'12, 15, 18, 22, 22, 30, 35'}],
 calc:x=>{const a=nums(x.d);if(!a.length||a.some(isNaN))bad('Enter numbers separated by commas');const n=a.length,s=a.reduce((p,c)=>p+c,0),mean=s/n,so=[...a].sort((p,q)=>p-q);
  const med=n%2?so[(n-1)/2]:(so[n/2-1]+so[n/2])/2;const cnt={};a.forEach(v=>cnt[v]=(cnt[v]||0)+1);const mx=Math.max(...Object.values(cnt));const mode=mx>1?Object.keys(cnt).filter(k=>cnt[k]===mx).join(', '):'none';
  const ss=a.reduce((p,c)=>p+(c-mean)**2,0);
  return {big:'Mean: '+N(mean,6),lines:[['Count',n],['Sum',N(s,6)],['Median',N(med,6)],['Mode',mode],['Min',N(so[0],6)],['Max',N(so[n-1],6)],['Range',N(so[n-1]-so[0],6)],['Std dev (population)',N(Math.sqrt(ss/n),6)],['Std dev (sample)',n>1?N(Math.sqrt(ss/(n-1)),6):'—'],['Variance (sample)',n>1?N(ss/(n-1),6):'—'],['Geometric mean',a.every(v=>v>0)?N(Math.exp(a.reduce((p,c)=>p+Math.log(c),0)/n),6):'—']]}}});

tool({g:'Math',id:'random',e:'🎲',t:'Random Number / Dice / Coin',sub:'Generate random numbers, roll dice or toss a coin.',button:'🎲 Generate again',
 inputs:[{id:'mode',l:'Type',type:'select',opts:[['num','Random numbers'],['dice','Roll dice'],['coin','Toss coin']],v:'num'},{id:'lo',l:'Minimum',v:1,show:x=>x.mode==='num'},{id:'hi',l:'Maximum',v:100,show:x=>x.mode==='num'},{id:'n',l:'How many',v:1},{id:'u',l:'Repeats',type:'select',opts:[['y','Allowed'],['n','No repeats']],v:'y',show:x=>x.mode==='num'}],
 calc:x=>{const rnd=k=>{const b=new Uint32Array(1);crypto.getRandomValues(b);return b[0]%k};const n=Math.min(Math.max(1,Math.round(x.n)||1),1000);
  if(x.mode==='coin'){const r=Array.from({length:n},()=>rnd(2)?'Heads':'Tails');return {big:r.length===1?r[0]:r.filter(v=>v==='Heads').length+' heads, '+r.filter(v=>v==='Tails').length+' tails',sub:r.length>1?r.join(', '):''}}
  if(x.mode==='dice'){const r=Array.from({length:Math.min(n,100)},()=>1+rnd(6));const face='⚀⚁⚂⚃⚄⚅';return {big:r.map(v=>face[v-1]).join(' '),sub:'Total: '+r.reduce((p,c)=>p+c,0)+'  ('+r.join(', ')+')'}}
  const lo=Math.ceil(Math.min(x.lo,x.hi)),hi=Math.floor(Math.max(x.lo,x.hi));if(!isFinite(lo)||!isFinite(hi))bad();const span=hi-lo+1;
  if(x.u==='n'&&n>span)bad('Range only has '+span+' numbers');const out=[],seen=new Set();while(out.length<n){const v=lo+rnd(span);if(x.u==='n'){if(seen.has(v))continue;seen.add(v)}out.push(v)}
  return {big:out.length===1?String(out[0]):out.slice(0,12).join(', ')+(out.length>12?' …':''),sub:out.length>12?out.join(', '):'',copy:out.join(', ')}}});

tool({g:'Math',id:'triangle',e:'🔺',t:'Triangle Solver',sub:'Area, angles and type from three sides.',
 inputs:[{id:'a',l:'Side a',v:3},{id:'b',l:'Side b',v:4},{id:'c',l:'Side c',v:5}],
 calc:x=>{const {a,b,c}=x;if(!(a>0&&b>0&&c>0)||a+b<=c||a+c<=b||b+c<=a)bad('These sides cannot make a triangle');const s=(a+b+c)/2,ar=Math.sqrt(s*(s-a)*(s-b)*(s-c));
  const ang=(p,q,r)=>Math.acos(Math.max(-1,Math.min(1,(q*q+r*r-p*p)/(2*q*r))))*180/Math.PI;const A=ang(a,b,c),B=ang(b,a,c),C=180-A-B;const mxA=Math.max(A,B,C);
  const type=(a===b&&b===c?'Equilateral':a===b||b===c||a===c?'Isosceles':'Scalene')+', '+(Math.abs(mxA-90)<1e-9?'right':mxA>90?'obtuse':'acute');
  return {big:'Area: '+N(ar,6),lines:[['Perimeter',N(a+b+c,6)],['Angle A',N(A,4)+'°'],['Angle B',N(B,4)+'°'],['Angle C',N(C,4)+'°'],['Type',type],['Height on side a',N(2*ar/a,6)]]}}});

const shapeOpts=[['square','Square'],['rect','Rectangle'],['circle','Circle'],['tri','Triangle (base × height)'],['para','Parallelogram'],['trap','Trapezium'],['ellipse','Ellipse'],['rhombus','Rhombus (diagonals)'],['sector','Circle sector']];
tool({g:'Math',id:'shapes',e:'⬜',t:'Area & Perimeter',sub:'Area and perimeter of common 2-D shapes.',
 inputs:[{id:'s',l:'Shape',type:'select',opts:shapeOpts,v:'rect'},
  {id:'a',l:'Side / length / base',v:10,show:x=>['square','rect','tri','para','trap'].includes(x.s)},
  {id:'b',l:'Width / second parallel side',v:5,show:x=>['rect','trap'].includes(x.s)},
  {id:'h',l:'Height',v:4,show:x=>['tri','para','trap'].includes(x.s)},
  {id:'r',l:'Radius / semi-axis 1',v:7,show:x=>['circle','ellipse','sector'].includes(x.s)},
  {id:'r2',l:'Semi-axis 2',v:4,show:x=>x.s==='ellipse'},
  {id:'d1',l:'Diagonal 1',v:8,show:x=>x.s==='rhombus'},{id:'d2',l:'Diagonal 2',v:6,show:x=>x.s==='rhombus'},
  {id:'ang',l:'Angle (degrees)',v:60,show:x=>x.s==='sector'}],
 calc:x=>{const P=Math.PI;let A,Pe='—';switch(x.s){case 'square':A=x.a*x.a;Pe=N(4*x.a,6);break;case 'rect':A=x.a*x.b;Pe=N(2*(x.a+x.b),6);break;case 'circle':A=P*x.r*x.r;Pe=N(2*P*x.r,6)+' (circumference)';break;
  case 'tri':A=x.a*x.h/2;break;case 'para':A=x.a*x.h;break;case 'trap':A=(x.a+x.b)/2*x.h;break;case 'ellipse':{A=P*x.r*x.r2;const a=x.r,b=x.r2;Pe='≈ '+N(P*(3*(a+b)-Math.sqrt((3*a+b)*(a+3*b))),6);break}
  case 'rhombus':A=x.d1*x.d2/2;Pe=N(2*Math.sqrt(x.d1*x.d1+x.d2*x.d2),6);break;case 'sector':A=P*x.r*x.r*x.ang/360;Pe=N(2*x.r+2*P*x.r*x.ang/360,6);break}
  return {big:'Area: '+N(A,6),lines:[['Perimeter',Pe]]}}});

tool({g:'Math',id:'volume3d',e:'🧊',t:'Volume & Surface Area',sub:'Volume and surface area of 3-D shapes.',
 inputs:[{id:'s',l:'Shape',type:'select',opts:[['cube','Cube'],['cuboid','Cuboid / box'],['sphere','Sphere'],['hemi','Hemisphere'],['cyl','Cylinder'],['cone','Cone'],['pyr','Square pyramid']],v:'cyl'},
  {id:'a',l:'Side / length',v:10,show:x=>['cube','cuboid','pyr'].includes(x.s)},{id:'b',l:'Width',v:5,show:x=>x.s==='cuboid'},
  {id:'r',l:'Radius',v:7,show:x=>['sphere','hemi','cyl','cone'].includes(x.s)},{id:'h',l:'Height',v:10,show:x=>['cuboid','cyl','cone','pyr'].includes(x.s)}],
 calc:x=>{const P=Math.PI;let V,S;switch(x.s){case 'cube':V=x.a**3;S=6*x.a*x.a;break;case 'cuboid':V=x.a*x.b*x.h;S=2*(x.a*x.b+x.b*x.h+x.a*x.h);break;case 'sphere':V=4/3*P*x.r**3;S=4*P*x.r*x.r;break;
  case 'hemi':V=2/3*P*x.r**3;S=3*P*x.r*x.r;break;case 'cyl':V=P*x.r*x.r*x.h;S=2*P*x.r*(x.r+x.h);break;case 'cone':{const l=Math.hypot(x.r,x.h);V=P*x.r*x.r*x.h/3;S=P*x.r*(x.r+l);break}
  case 'pyr':{const sl=Math.hypot(x.a/2,x.h);V=x.a*x.a*x.h/3;S=x.a*x.a+2*x.a*sl;break}}
  return {big:'Volume: '+N(V,6),lines:[['Total surface area',N(S,6)],['Volume in litres (if cm)',N(V/1000,6)+' L']]}}});

tool({g:'Math',id:'quadratic',e:'📐',t:'Quadratic Equation',sub:'Solve ax² + bx + c = 0.',
 inputs:[{id:'a',l:'a',v:1},{id:'b',l:'b',v:-3},{id:'c',l:'c',v:2}],
 calc:x=>{const {a,b,c}=x;if([a,b,c].some(isNaN))bad();if(a===0){if(b===0)bad('Not an equation');return {big:'x = '+N(-c/b,8),sub:'Linear equation (a = 0)'}}
  const D=b*b-4*a*c;const L=[['Discriminant (b² − 4ac)',N(D,8)],['Vertex',`(${N(-b/(2*a),6)}, ${N(c-b*b/(4*a),6)})`]];
  if(D>0)return {big:`x₁ = ${N((-b+Math.sqrt(D))/(2*a),8)},  x₂ = ${N((-b-Math.sqrt(D))/(2*a),8)}`,sub:'Two real roots',lines:L};
  if(D===0)return {big:'x = '+N(-b/(2*a),8),sub:'One repeated root',lines:L};
  const re=-b/(2*a),im=Math.sqrt(-D)/(2*Math.abs(a));return {big:`x = ${N(re,6)} ± ${N(im,6)}i`,sub:'Two complex roots',lines:L}}});

tool({g:'Math',id:'linear',e:'✳️',t:'Simultaneous Equations',sub:'Solve a₁x + b₁y = c₁ and a₂x + b₂y = c₂.',
 inputs:[{id:'a1',l:'a₁',v:2},{id:'b1',l:'b₁',v:3},{id:'c1',l:'c₁',v:13},{id:'a2',l:'a₂',v:1},{id:'b2',l:'b₂',v:-1},{id:'c2',l:'c₂',v:-1}],
 calc:x=>{const d=x.a1*x.b2-x.a2*x.b1;if(isNaN(d))bad();if(d===0)bad('No unique solution (lines are parallel or the same)');return {big:`x = ${N((x.c1*x.b2-x.c2*x.b1)/d,8)},  y = ${N((x.a1*x.c2-x.a2*x.c1)/d,8)}`}}});

tool({g:'Math',id:'gcdlcm',e:'🔗',t:'GCD (HCF) & LCM',sub:'Highest common factor and lowest common multiple.',
 inputs:[{id:'d',l:'Whole numbers (comma separated)',type:'text',v:'12, 18, 24',wide:1}],
 calc:x=>{const a=nums(x.d);if(a.length<2||a.some(v=>!Number.isInteger(v)||v===0))bad('Enter two or more non-zero whole numbers');const g=a.reduce(gcd2);const l=a.reduce((p,c)=>Math.abs(p*c)/gcd2(p,c));
  return {big:'HCF / GCD: '+g,lines:[['LCM',N(l,0)]]}}});

tool({g:'Math',id:'prime',e:'🔢',t:'Prime Number & Factors',sub:'Check if a number is prime and find its factors.',
 inputs:[{id:'n',l:'Whole number',v:360}],
 calc:x=>{const n=x.n;if(!Number.isInteger(n)||n<2||n>1e14)bad('Enter a whole number from 2 to 100,000,000,000,000');let m=n;const f=[];for(let p=2;p*p<=m;p+=(p===2?1:2)){while(m%p===0){f.push(p);m/=p}}if(m>1)f.push(m);
  const cnt={};f.forEach(p=>cnt[p]=(cnt[p]||0)+1);const fs=Object.entries(cnt).map(([p,e])=>e>1?p+'^'+e:p).join(' × ');const nd=Object.values(cnt).reduce((p,e)=>p*(e+1),1);
  const isP=f.length===1;let np=n+1;const ip=k=>{if(k<2)return false;if(k%2===0)return k===2;for(let d=3;d*d<=k;d+=2)if(k%d===0)return false;return true};while(!ip(np))np++;
  const L=[['Prime factorisation',fs],['Number of divisors',nd],['Next prime',N(np,0)]];
  if(n<=1e7&&nd<=200){const ds=[];for(let d=1;d*d<=n;d++)if(n%d===0){ds.push(d);if(d*d!==n)ds.push(n/d)}L.push(['All divisors',ds.sort((p,q)=>p-q).join(', ')])}
  return {big:n.toLocaleString('en-IN')+(isP?' is a prime number':' is not prime'),lines:L}}});

tool({g:'Math',id:'ratio',e:'⚖️',t:'Ratio & Proportion',sub:'Solve A : B = C : D and simplify ratios.',
 inputs:[{id:'a',l:'A',v:3},{id:'b',l:'B',v:4},{id:'c',l:'C',v:15}],
 calc:x=>{const d=x.b*x.c/x.a;const g=Number.isInteger(x.a)&&Number.isInteger(x.b)?gcd2(x.a,x.b):0;
  return {big:`${N(x.a,6)} : ${N(x.b,6)} = ${N(x.c,6)} : ${N(d,6)}`,lines:[['D',N(d,8)],['A : B simplified',g?(x.a/g)+' : '+(x.b/g):'—'],['As a decimal (A ÷ B)',N(x.a/x.b,8)],['A as % of total',pct(x.a/(x.a+x.b)*100)]]}}});

const ROM=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
tool({g:'Math',id:'roman',e:'🏛️',t:'Roman Numerals',sub:'Type a number or a Roman numeral (1 – 3999).',
 inputs:[{id:'v',l:'Number or Roman numeral',type:'text',v:'2026'}],
 calc:x=>{const s=x.v.trim().toUpperCase();if(/^\d+$/.test(s)){let n=+s;if(n<1||n>3999)bad('Use 1 to 3999');let o='';for(const [v,r] of ROM)while(n>=v){o+=r;n-=v}return {big:s+' = '+o,copy:o}}
  if(/^[MDCLXVI]+$/.test(s)){const val={M:1000,D:500,C:100,L:50,X:10,V:5,I:1};let n=0;for(let i=0;i<s.length;i++){const a=val[s[i]],b=val[s[i+1]]||0;n+=a<b?-a:a}
   let chk='',m=n;for(const [v,r] of ROM)while(m>=v){chk+=r;m-=v}if(chk!==s||n<1||n>3999)bad('Not a valid Roman numeral (did you mean '+chk+'?)');return {big:s+' = '+n}}
  bad('Enter digits (e.g. 2026) or Roman letters (e.g. MMXXVI)')}});

tool({g:'Math',id:'permcomb',e:'🔀',t:'Permutations & Combinations',sub:'nPr and nCr.',
 inputs:[{id:'n',l:'n (total items)',v:10},{id:'r',l:'r (items chosen)',v:3}],
 calc:x=>{const {n,r}=x;if(!Number.isInteger(n)||!Number.isInteger(r)||n<0||r<0||r>n||n>1000)bad('Need whole numbers with 0 ≤ r ≤ n ≤ 1000');let p=1;for(let k=0;k<r;k++)p*=n-k;let c=1;for(let k=1;k<=Math.min(r,n-r);k++)c=c*(n-Math.min(r,n-r)+k)/k;
  let cr=1;for(let k=1;k<=r;k++)cr=cr*(n+r-1-r+k)/k;return {big:'nCr = '+N(Math.round(c),0),lines:[['nPr',N(p,0)],['With repetition: nʳ',N(Math.pow(n,r),0)],['Combinations with repetition',N(Math.round(cr),0)]]}}});

tool({g:'Math',id:'coord',e:'📍',t:'Distance, Midpoint & Slope',sub:'Between two points (x₁, y₁) and (x₂, y₂).',
 inputs:[{id:'x1',l:'x₁',v:1},{id:'y1',l:'y₁',v:2},{id:'x2',l:'x₂',v:4},{id:'y2',l:'y₂',v:6}],
 calc:x=>{const dx=x.x2-x.x1,dy=x.y2-x.y1;const m=dx===0?null:dy/dx;const c=m===null?null:x.y1-m*x.x1;
  return {big:'Distance: '+N(Math.hypot(dx,dy),8),lines:[['Midpoint',`(${N((x.x1+x.x2)/2,6)}, ${N((x.y1+x.y2)/2,6)})`],['Slope',m===null?'vertical line':N(m,8)],['Line equation',m===null?'x = '+N(x.x1,6):`y = ${N(m,6)}x ${c<0?'−':'+'} ${N(Math.abs(c),6)}`],['Angle with x-axis',N(Math.atan2(dy,dx)*180/Math.PI,4)+'°']]}}});

/* =====================================================================
   DATE & TIME
   ===================================================================== */
tool({g:'Date & Time',id:'timecalc',e:'⏲️',t:'Time Add / Subtract',sub:'Add or subtract hours, minutes and seconds.',
 inputs:[{id:'h1',l:'Hours',v:2},{id:'m1',l:'Minutes',v:45},{id:'s1',l:'Seconds',v:0},{id:'op',l:'Operation',type:'select',opts:[['+','+ Add'],['-','− Subtract']],v:'+'},{id:'h2',l:'Hours',v:1},{id:'m2',l:'Minutes',v:30},{id:'s2',l:'Seconds',v:0}],
 calc:x=>{const t=v=>(v.h||0)*3600+(v.m||0)*60+(v.s||0);const a=t({h:x.h1,m:x.m1,s:x.s1}),b=t({h:x.h2,m:x.m2,s:x.s2}),r=x.op==='+'?a+b:a-b;
  return {big:hms(r),lines:[['Total minutes',N(r/60,4)],['Decimal hours',N(r/3600,4)],['Total seconds',N(r,0)]]}}});

tool({g:'Date & Time',id:'hoursworked',e:'🕘',t:'Work Hours & Pay',sub:'Hours between start and end time, minus breaks.',
 inputs:[{id:'a',l:'Start time',type:'time',v:'09:00'},{id:'b',l:'End time',type:'time',v:'18:00'},{id:'br',l:'Break (minutes)',v:60},{id:'d',l:'Days',v:1},{id:'r',l:'Hourly rate (₹, optional)',v:0}],
 calc:x=>{const tm=s=>{const [h,m]=s.split(':').map(Number);return h*60+m};let w=tm(x.b)-tm(x.a);if(isNaN(w))bad();if(w<0)w+=1440;w-=x.br||0;if(w<0)bad('Break is longer than the shift');const tot=w*(x.d||1);
  const L=[['Per day',Math.floor(w/60)+'h '+w%60+'m'],['Decimal hours (total)',N(tot/60,2)]];if(x.r>0)L.push(['Pay',R(tot/60*x.r)]);return {big:'Total: '+Math.floor(tot/60)+'h '+tot%60+'m',lines:L}}});

tool({g:'Date & Time',id:'weekday',e:'🗓️',t:'Day of the Week',sub:'Weekday, week number and day of the year for any date.',
 inputs:[{id:'d',l:'Date',type:'date',v:()=>isoToday()}],
 calc:x=>{const d=pd(x.d);if(!d)bad();const y=d.getFullYear(),doy=Math.round((d-new Date(y,0,1))/864e5)+1;const t=new Date(Date.UTC(y,d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);
  const wk=Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7);const diff=Math.round((d-pd(isoToday()))/864e5);const leap=(y%4===0&&y%100!==0)||y%400===0;
  return {big:d.toLocaleDateString('en-IN',{weekday:'long'}),sub:d.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}),lines:[['Day of year',ordinal(doy)+' of '+(leap?366:365)],['ISO week',wk],['Quarter','Q'+(Math.floor(d.getMonth()/3)+1)],['From today',diff===0?'Today':diff>0?'in '+diff.toLocaleString('en-IN')+' days':Math.abs(diff).toLocaleString('en-IN')+' days ago'],['Leap year',leap?'Yes':'No']]}}});

const ZONES=[['Asia/Kolkata','India (IST)'],['UTC','UTC / GMT'],['Europe/London','London'],['Europe/Paris','Paris / Berlin / Rome'],['Asia/Dubai','Dubai / Abu Dhabi'],['Asia/Riyadh','Riyadh / Kuwait / Doha'],['Asia/Karachi','Karachi'],['Asia/Kathmandu','Kathmandu'],['Asia/Dhaka','Dhaka'],['Asia/Colombo','Colombo'],['Asia/Bangkok','Bangkok / Jakarta'],['Asia/Singapore','Singapore / Kuala Lumpur'],['Asia/Shanghai','Beijing / Shanghai'],['Asia/Hong_Kong','Hong Kong'],['Asia/Tokyo','Tokyo'],['Asia/Seoul','Seoul'],['Australia/Sydney','Sydney / Melbourne'],['Pacific/Auckland','Auckland'],['America/New_York','New York / Toronto'],['America/Chicago','Chicago'],['America/Denver','Denver'],['America/Los_Angeles','Los Angeles / Vancouver'],['America/Sao_Paulo','São Paulo'],['Africa/Johannesburg','Johannesburg'],['Africa/Nairobi','Nairobi'],['Europe/Moscow','Moscow']];
function tzOff(zone,ms){const p=new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date(ms));const g=t=>+p.find(v=>v.type===t).value;return Date.UTC(g('year'),g('month')-1,g('day'),g('hour')%24,g('minute'),g('second'))-ms}
tool({g:'Date & Time',id:'timezone',e:'🌍',t:'Time Zone Converter',sub:'Convert a time between world cities.',
 inputs:[{id:'t',l:'Date & time',type:'datetime-local',v:nowLocal},{id:'f',l:'From',type:'select',opts:ZONES,v:'Asia/Kolkata'},{id:'z',l:'To',type:'select',opts:ZONES,v:'America/New_York'}],
 calc:x=>{const m=x.t.match(/^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/);if(!m)bad();const wall=Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5]);let u=wall-tzOff(x.f,wall);u=wall-tzOff(x.f,u);
  const f=z=>new Date(u).toLocaleString('en-IN',{timeZone:z,weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});const off=z=>{const o=tzOff(z,u)/6e4;return 'UTC'+(o>=0?'+':'−')+Math.floor(Math.abs(o)/60)+(Math.abs(o)%60?':'+String(Math.abs(o)%60).padStart(2,'0'):'')};
  const diff=(tzOff(x.z,u)-tzOff(x.f,u))/36e5;
  return {big:f(x.z),sub:(ZONES.find(z=>z[0]===x.z)||[])[1]+' · '+off(x.z),lines:[['Difference',(diff>=0?'+':'−')+N(Math.abs(diff),2)+' hours'],['From ('+off(x.f)+')',f(x.f)]],table:[['Other cities','Time'],...['Asia/Kolkata','UTC','Europe/London','Asia/Dubai','Asia/Singapore','America/New_York','America/Los_Angeles','Australia/Sydney'].filter(z=>z!==x.z&&z!==x.f).map(z=>[(ZONES.find(q=>q[0]===z)||[])[1],f(z)])],thead:1}}});

tool({g:'Date & Time',id:'unixtime',e:'🖥️',t:'Unix Timestamp',sub:'Convert between Unix time (epoch) and dates.',
 inputs:[{id:'ts',l:'Unix timestamp (seconds or milliseconds)',type:'text',v:()=>String(Math.floor(Date.now()/1000))},{id:'dt',l:'…or a date & time (your local time)',type:'datetime-local',v:nowLocal}],
 calc:x=>{const L=[];const n=parseFloat(x.ts);let big='';if(!isNaN(n)){const ms=Math.abs(n)>1e11?n:n*1000;const d=new Date(ms);if(!isNaN(d)){big=d.toLocaleString('en-IN',{dateStyle:'full',timeStyle:'medium'});L.push(['UTC',d.toISOString().replace('T',' ').replace('.000Z',' UTC')],['India (IST)',d.toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})])}}
  const d2=new Date(x.dt);if(!isNaN(d2))L.push(['Date → timestamp (s)',String(Math.floor(d2/1000))],['Date → timestamp (ms)',String(d2.getTime())]);
  return {big:big||'Enter a timestamp',lines:L}}});

/* =====================================================================
   SCIENCE & ELECTRICAL
   ===================================================================== */
const si=(v,u)=>{if(!isFinite(v))return '—';const a=Math.abs(v);const P=[[1e9,'G'],[1e6,'M'],[1e3,'k'],[1,''],[1e-3,'m'],[1e-6,'µ']];for(const [f,p] of P)if(a>=f||f===1e-6)return N(v/f,4)+' '+p+u;return N(v,4)+' '+u};
tool({g:'Science & Electrical',id:'ohm',e:'🔌',t:'Ohm’s Law',sub:'Fill in any two values; the other two are calculated.',
 inputs:[{id:'V',l:'Voltage V (volts)',v:12},{id:'I',l:'Current I (amps)',v:''},{id:'R',l:'Resistance R (ohms)',v:6},{id:'P',l:'Power P (watts)',v:''}],
 calc:x=>{let {V,I,R:Rr,P}=x;const k=['V','I','R','P'].filter(n=>isFinite({V,I,R:Rr,P}[n]));if(k.length!==2)bad('Fill in exactly two values and leave the other two empty');const has=s=>k.includes(s);
  if(has('V')&&has('I')){Rr=V/I;P=V*I}else if(has('V')&&has('R')){I=V/Rr;P=V*V/Rr}else if(has('V')&&has('P')){I=P/V;Rr=V*V/P}else if(has('I')&&has('R')){V=I*Rr;P=I*I*Rr}else if(has('I')&&has('P')){V=P/I;Rr=P/(I*I)}else{V=Math.sqrt(P*Rr);I=Math.sqrt(P/Rr)}
  return {big:`${si(V,'V')} · ${si(I,'A')}`,lines:[['Voltage',si(V,'V')],['Current',si(I,'A')],['Resistance',si(Rr,'Ω')],['Power',si(P,'W')]]}}});

tool({g:'Science & Electrical',id:'powercost',e:'💡',t:'Electricity Cost',sub:'Power use and bill for an appliance.',
 inputs:[{id:'w',l:'Power (watts)',v:1500},{id:'q',l:'Quantity',v:1},{id:'h',l:'Hours used per day',v:6},{id:'r',l:'Rate (₹ per unit / kWh)',v:8}],
 note:'Typical: LED bulb 9 W, fan 75 W, fridge ~150 W average, TV 100 W, 1.5-ton AC 1500 W, geyser 2000 W.',
 calc:x=>{const kd=x.w*(x.q||1)*x.h/1000;return {big:'Monthly cost: '+R(kd*30*x.r),lines:[['Units per day',N(kd,3)+' kWh'],['Units per month',N(kd*30,2)+' kWh'],['Cost per day',R(kd*x.r)],['Cost per year',R(kd*365*x.r)]]}}});

const COL=['Black','Brown','Red','Orange','Yellow','Green','Blue','Violet','Grey','White'];
const MUL=[...COL.map((c,i)=>[String(Math.pow(10,i)),c]),['0.1','Gold'],['0.01','Silver']];
const TOL=[['1','Brown ±1%'],['2','Red ±2%'],['0.5','Green ±0.5%'],['0.25','Blue ±0.25%'],['0.1','Violet ±0.1%'],['0.05','Grey ±0.05%'],['5','Gold ±5%'],['10','Silver ±10%'],['20','None ±20%']];
const digitSel=(id,l,v)=>({id,l,type:'select',opts:COL.map((c,i)=>[String(i),c]),v});
tool({g:'Science & Electrical',id:'resistor',e:'🌈',t:'Resistor Colour Code',sub:'Value of a 4- or 5-band resistor.',
 inputs:[{id:'n',l:'Bands',type:'select',opts:[['4','4 bands'],['5','5 bands']],v:'4'},digitSel('b1','Band 1','1'),digitSel('b2','Band 2','0'),{...digitSel('b3','Band 3','0'),show:x=>x.n==='5'},{id:'m',l:'Multiplier',type:'select',opts:MUL,v:'100'},{id:'t',l:'Tolerance',type:'select',opts:TOL,v:'5'}],
 calc:x=>{const d=x.n==='5'?+x.b1*100+ +x.b2*10+ +x.b3:+x.b1*10+ +x.b2;const v=d*+x.m;const t=+x.t;
  const sw=(c)=>`<span style="display:inline-block;width:18px;height:34px;border-radius:3px;margin-right:5px;background:${{Black:'#111',Brown:'#7b3f00',Red:'#d32f2f',Orange:'#f57c00',Yellow:'#fbc02d',Green:'#388e3c',Blue:'#1976d2',Violet:'#7b1fa2',Grey:'#9e9e9e',White:'#f5f5f5',Gold:'#c9a227',Silver:'#bdbdbd',None:'transparent'}[c]};border:1px solid var(--line)"></span>`;
  const bands=[COL[+x.b1],COL[+x.b2],...(x.n==='5'?[COL[+x.b3]]:[]),MUL.find(m=>m[0]===x.m)[1],TOL.find(q=>q[0]===x.t)[1].split(' ')[0]];
  return {big:si(v,'Ω')+' ±'+t+'%',lines:[['Minimum',si(v*(1-t/100),'Ω')],['Maximum',si(v*(1+t/100),'Ω')]],html:`<div style="margin-top:12px">${bands.map(sw).join('')}</div>`}}});

tool({g:'Science & Electrical',id:'vdivider',e:'🔋',t:'Voltage Divider',sub:'Output voltage of two resistors in series.',
 inputs:[{id:'v',l:'Input voltage (V)',v:12},{id:'r1',l:'R1 (ohms)',v:1000},{id:'r2',l:'R2 (ohms)',v:2000}],
 calc:x=>({big:'Vout = '+si(x.v*x.r2/(x.r1+x.r2),'V'),lines:[['Current',si(x.v/(x.r1+x.r2),'A')],['Power in R1',si((x.v/(x.r1+x.r2))**2*x.r1,'W')],['Power in R2',si((x.v/(x.r1+x.r2))**2*x.r2,'W')]]})});

tool({g:'Science & Electrical',id:'sdt',e:'🚄',t:'Speed, Distance & Time',sub:'Find any one from the other two.',
 inputs:[{id:'mode',l:'Find',type:'select',opts:[['s','Speed'],['d','Distance'],['t','Time']],v:'t'},{id:'d',l:'Distance (km)',v:120,show:x=>x.mode!=='d'},{id:'v',l:'Speed (km/h)',v:60,show:x=>x.mode!=='s'},{id:'h',l:'Time: hours',v:2,show:x=>x.mode!=='t'},{id:'m',l:'Time: minutes',v:0,show:x=>x.mode!=='t'}],
 calc:x=>{const t=(x.h||0)+(x.m||0)/60;if(x.mode==='s')return {big:'Speed: '+N(x.d/t,4)+' km/h',lines:[['In m/s',N(x.d/t/3.6,4)],['In mph',N(x.d/t/1.609344,4)]]};
  if(x.mode==='d')return {big:'Distance: '+N(x.v*t,4)+' km',lines:[['In miles',N(x.v*t/1.609344,4)]]};const tt=x.d/x.v;return {big:'Time: '+hms(tt*3600),lines:[['Decimal hours',N(tt,4)]]}}});

/* =====================================================================
   CONSTRUCTION & HOME
   ===================================================================== */
tool({g:'Construction & Home',id:'concrete',e:'🏗️',t:'Concrete (Cement, Sand, Aggregate)',sub:'Materials for a slab, footing or column.',
 inputs:[{id:'l',l:'Length (m)',v:5},{id:'w',l:'Width (m)',v:4},{id:'t',l:'Thickness (mm)',v:150},{id:'mix',l:'Grade / mix',type:'select',opts:[['1:3:6','M10 (1 : 3 : 6)'],['1:2:4','M15 (1 : 2 : 4)'],['1:1.5:3','M20 (1 : 1.5 : 3)'],['1:1:2','M25 (1 : 1 : 2)']],v:'1:1.5:3'}],
 note:'Dry volume = wet volume × 1.54. Cement density 1440 kg/m³, 50 kg bags. 1 m³ = 35.31 cft. Add 5–10% for wastage.',
 calc:x=>{const wet=x.l*x.w*x.t/1000,dry=wet*1.54,[c,s,a]=x.mix.split(':').map(Number),sum=c+s+a;const cv=dry*c/sum,sv=dry*s/sum,av=dry*a/sum;
  return {big:'Cement: '+N(Math.ceil(cv*1440/50),0)+' bags',lines:[['Concrete volume',N(wet,3)+' m³ ('+N(wet*35.3147,1)+' cft)'],['Sand',N(sv,2)+' m³ ('+N(sv*35.3147,1)+' cft)'],['Aggregate (gravel)',N(av,2)+' m³ ('+N(av*35.3147,1)+' cft)'],['Cement weight',N(cv*1440,0)+' kg']]}}});

const TILE=[['1x1','1 × 1 ft (300 × 300 mm)'],['2x2','2 × 2 ft (600 × 600 mm)'],['2x4','2 × 4 ft (600 × 1200 mm)'],['2.62x2.62','800 × 800 mm'],['1x1.5','1 × 1.5 ft (300 × 450 mm)'],['1x2','1 × 2 ft (300 × 600 mm)'],['0.5x0.5','6 × 6 in (150 × 150 mm)']];
tool({g:'Construction & Home',id:'tiles',e:'🔲',t:'Tiles',sub:'Number of tiles and boxes for a floor or wall.',
 inputs:[{id:'l',l:'Area length (ft)',v:12},{id:'w',l:'Area width / height (ft)',v:10},{id:'s',l:'Tile size',type:'select',opts:TILE,v:'2x2'},{id:'b',l:'Tiles per box',v:4},{id:'ws',l:'Wastage (%)',v:10},{id:'p',l:'Price per box (₹, optional)',v:0}],
 calc:x=>{const [a,b]=x.s.split('x').map(Number),area=x.l*x.w,n=Math.ceil(area/(a*b)*(1+(x.ws||0)/100)),bx=Math.ceil(n/(x.b||1));const L=[['Area',N(area,2)+' sq ft ('+N(area*0.092903,2)+' m²)'],['Boxes',bx]];if(x.p>0)L.push(['Cost',R(bx*x.p)]);
  return {big:n+' tiles',lines:L}}});

tool({g:'Construction & Home',id:'paint',e:'🎨',t:'Paint',sub:'Litres of paint for a room.',
 inputs:[{id:'l',l:'Room length (ft)',v:12},{id:'w',l:'Room width (ft)',v:10},{id:'h',l:'Wall height (ft)',v:10},{id:'d',l:'Doors',v:1},{id:'wn',l:'Windows',v:2},{id:'ce',l:'Paint ceiling too?',type:'select',opts:[['n','No'],['y','Yes']],v:'n'},{id:'c',l:'Coats',v:2},{id:'cov',l:'Coverage (sq ft per litre per coat)',v:100}],
 note:'Door ≈ 21 sq ft (3 × 7 ft), window ≈ 12 sq ft (4 × 3 ft). Emulsion covers roughly 80–120 sq ft per litre per coat.',
 calc:x=>{const area=Math.max(0,2*(x.l+x.w)*x.h-(x.d||0)*21-(x.wn||0)*12+(x.ce==='y'?x.l*x.w:0));const lit=area*(x.c||1)/x.cov;
  return {big:N(Math.ceil(lit*10)/10,1)+' litres',lines:[['Paintable area',N(area,1)+' sq ft'],['Buy (approx.)',lit<=1?'1 L':lit<=4?Math.ceil(lit)+' L':Math.ceil(lit/4)*4+' L ('+Math.ceil(lit/4)+' × 4 L)']]}}});

tool({g:'Construction & Home',id:'bricks',e:'🧱',t:'Bricks',sub:'Number of bricks for a wall.',
 inputs:[{id:'l',l:'Wall length (ft)',v:20},{id:'h',l:'Wall height (ft)',v:10},{id:'t',l:'Wall thickness',type:'select',opts:[['0.375','4.5 inch (half brick)'],['0.75','9 inch (full brick)']],v:'0.75'},{id:'ws',l:'Wastage (%)',v:5},{id:'p',l:'Price per brick (₹, optional)',v:0}],
 note:'Standard modular brick 190 × 90 × 90 mm with 10 mm mortar ≈ 500 bricks per m³ of wall. Subtract doors/windows from the length × height yourself.',
 calc:x=>{const v=x.l*x.h*x.t*0.0283168,n=Math.ceil(v*500*(1+(x.ws||0)/100));const L=[['Wall volume',N(v,3)+' m³ ('+N(v*35.3147,1)+' cft)']];if(x.p>0)L.push(['Cost',R(n*x.p)]);return {big:N(n,0)+' bricks',lines:L}}});

/* =====================================================================
   EVERYDAY & TECH
   ===================================================================== */
tool({g:'Everyday & Tech',id:'marks',e:'📝',t:'Marks % & CGPA',sub:'Percentage from marks, and CGPA ⇄ percentage.',
 inputs:[{id:'o',l:'Marks obtained',v:432},{id:'t',l:'Total marks',v:500},{id:'c',l:'CGPA (10-point)',v:8.2}],
 note:'CGPA to % uses the CBSE formula (× 9.5). Many universities use their own formula; check yours.',
 calc:x=>{const p=x.o/x.t*100;return {big:'Percentage: '+pct(p),lines:[['Equivalent CGPA (÷ 9.5)',N(p/9.5,2)],['CGPA '+N(x.c,2)+' as %',pct(x.c*9.5)]]}}});

const GP={O:10,'A+':9,A:8,'B+':7,B:6,C:5,P:4,F:0};
tool({g:'Everyday & Tech',id:'gpa',e:'🎓',t:'SGPA / CGPA',sub:'Grade point average weighted by credits.',
 inputs:[{id:'d',l:'One subject per line: grade point (or letter O, A+, A, B+, B, C, P, F), credits',type:'textarea',rows:6,v:'9, 4\nA+, 3\n8, 4\nO, 2\n7, 3'}],
 calc:x=>{const rows=x.d.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const [g,c]=l.split(/[,\s]+/);const gp=GP[g.toUpperCase()]!==undefined?GP[g.toUpperCase()]:parseFloat(g);return [gp,parseFloat(c)]});
  if(!rows.length||rows.some(([g,c])=>isNaN(g)||isNaN(c)))bad('Use one line per subject, like: 9, 4');const tc=rows.reduce((s,r)=>s+r[1],0),tp=rows.reduce((s,r)=>s+r[0]*r[1],0);
  return {big:'GPA: '+N(tp/tc,2),lines:[['Total credits',N(tc,2)],['Total grade points',N(tp,2)],['Percentage (× 9.5)',pct(tp/tc*9.5)]]}}});

tool({g:'Everyday & Tech',id:'password',e:'🔐',t:'Password Generator',sub:'Strong random passwords, generated on your phone.',button:'🔄 New password',
 inputs:[{id:'n',l:'Length',v:16},{id:'u',l:'Uppercase (A–Z)',type:'select',opts:[['y','Yes'],['n','No']],v:'y'},{id:'lw',l:'Lowercase (a–z)',type:'select',opts:[['y','Yes'],['n','No']],v:'y'},{id:'d',l:'Numbers (0–9)',type:'select',opts:[['y','Yes'],['n','No']],v:'y'},{id:'s',l:'Symbols (!@#…)',type:'select',opts:[['y','Yes'],['n','No']],v:'y'},{id:'a',l:'Avoid look-alikes (O0Il1)',type:'select',opts:[['n','No'],['y','Yes']],v:'n'}],
 calc:x=>{const sets=[];if(x.u==='y')sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');if(x.lw==='y')sets.push('abcdefghijklmnopqrstuvwxyz');if(x.d==='y')sets.push('0123456789');if(x.s==='y')sets.push('!@#$%^&*()-_=+[]{};:,.?/');
  if(!sets.length)bad('Choose at least one character type');const clean=s=>x.a==='y'?s.replace(/[O0Il1|]/g,''):s;const all=clean(sets.join(''));const n=Math.min(128,Math.max(4,Math.round(x.n)||16));
  const rnd=k=>{const b=new Uint32Array(1);let v;do{crypto.getRandomValues(b);v=b[0]}while(v>=Math.floor(4294967296/k)*k);return v%k};
  let pw;do{pw=Array.from({length:n},()=>all[rnd(all.length)]).join('')}while(n>=sets.length&&!sets.every(s=>[...clean(s)].some(c=>pw.includes(c))));
  const bits=n*Math.log2(all.length);return {big:pw,copy:pw,lines:[['Strength',bits<40?'Weak':bits<60?'Fair':bits<80?'Strong':'Very strong'],['Entropy',N(bits,0)+' bits']]}}});

tool({g:'Everyday & Tech',id:'unitprice',e:'🏷️',t:'Unit Price Compare',sub:'Which pack is cheaper per gram, ml or piece?',
 inputs:[{id:'pa',l:'Pack A price (₹)',v:120},{id:'qa',l:'Pack A quantity',v:500},{id:'pb',l:'Pack B price (₹)',v:210},{id:'qb',l:'Pack B quantity',v:1000},{id:'u',l:'Unit',type:'select',opts:['g','kg','ml','L','pieces'],v:'g'}],
 calc:x=>{const a=x.pa/x.qa,b=x.pb/x.qb;if(!isFinite(a)||!isFinite(b))bad();const ch=a<b?'A':b<a?'B':null;
  return {big:ch?'Pack '+ch+' is cheaper by '+pct(Math.abs(a-b)/Math.max(a,b)*100,1):'Same price per unit',lines:[['Pack A per '+x.u,'₹'+N(a,4)],['Pack B per '+x.u,'₹'+N(b,4)],['Pack A per 100 '+x.u,R(a*100)],['Pack B per 100 '+x.u,R(b*100)]]}}});

tool({g:'Everyday & Tech',id:'wordcount',e:'🔠',t:'Word & Character Counter',sub:'Count words, characters, sentences and reading time.',
 inputs:[{id:'t',l:'Text',type:'textarea',rows:8,v:'Paste or type your text here. CalcHub counts words, characters and sentences as you type.'}],
 calc:x=>{const t=x.t,w=(t.match(/\S+/g)||[]).length;return {big:w.toLocaleString('en-IN')+' words',lines:[['Characters',t.length.toLocaleString('en-IN')],['Without spaces',t.replace(/\s/g,'').length.toLocaleString('en-IN')],['Sentences',(t.match(/[^.!?।]+[.!?।]+/g)||(t.trim()?[t]:[])).length],['Paragraphs',t.split(/\n\s*\n/).filter(p=>p.trim()).length],['Reading time',Math.max(1,Math.round(w/200))+' min'],['Speaking time',Math.max(1,Math.round(w/130))+' min']]}}});

tool({g:'Everyday & Tech',id:'textenc',e:'🔣',t:'Text ⇄ Binary / Hex / Base64',sub:'Encode text, or decode it back.',
 inputs:[{id:'m',l:'Mode',type:'select',opts:[['enc','Text → codes'],['bin','Binary → text'],['hex','Hex → text'],['b64','Base64 → text']],v:'enc'},{id:'t',l:'Input',type:'textarea',rows:4,v:'Hello'}],
 calc:x=>{const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true});
  if(x.m==='enc'){const b=te.encode(x.t);const bin=[...b].map(v=>v.toString(2).padStart(8,'0')).join(' '),hex=[...b].map(v=>v.toString(16).padStart(2,'0')).join(' ');let b64='';try{b64=btoa(String.fromCharCode(...b))}catch(e){}
   return {big:b.length+' bytes',table:[['Format','Result'],['Binary',bin],['Hex',hex],['Decimal (bytes)',[...b].join(' ')],['Base64',b64],['URL encoded',encodeURIComponent(x.t)]],thead:1}}
  let bytes;try{if(x.m==='bin')bytes=x.t.trim().split(/\s+/).map(s=>{if(!/^[01]{1,8}$/.test(s))throw 0;return parseInt(s,2)});else if(x.m==='hex'){const h=x.t.replace(/0x|\s/gi,'');if(!/^([0-9a-f]{2})+$/i.test(h))throw 0;bytes=h.match(/../g).map(s=>parseInt(s,16))}else bytes=[...atob(x.t.trim())].map(c=>c.charCodeAt(0));
   const out=td.decode(new Uint8Array(bytes));return {big:out,copy:out}}catch(e){bad('Could not decode that input')}}});

function parseColor(s){s=s.trim().toLowerCase();let m;
  if(m=s.match(/^#?([0-9a-f]{3})$/))return m[1].split('').map(c=>parseInt(c+c,16));
  if(m=s.match(/^#?([0-9a-f]{6})$/))return [0,2,4].map(i=>parseInt(m[1].substr(i,2),16));
  if(m=s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/))return [m[1],m[2],m[3]].map(v=>Math.min(255,+v));
  return null}
tool({g:'Everyday & Tech',id:'color',e:'🖍️',t:'Colour Converter',sub:'HEX ⇄ RGB ⇄ HSL ⇄ CMYK.',
 inputs:[{id:'c',l:'Colour (e.g. #2f6fed, 2f6fed or rgb(47,111,237))',type:'text',v:'#2f6fed',wide:1}],
 calc:x=>{const c=parseColor(x.c);if(!c)bad('Enter a HEX code like #2f6fed or rgb(47, 111, 237)');const [r,g,b]=c,hex='#'+c.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
  const R1=r/255,G=g/255,B=b/255,mx=Math.max(R1,G,B),mn=Math.min(R1,G,B),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx===R1?((G-B)/d)%6:mx===G?(B-R1)/d+2:(R1-G)/d+4;h=Math.round(h*60);if(h<0)h+=360}
  const k=1-mx,cm=k===1?[0,0,0]:[(1-R1-k)/(1-k),(1-G-k)/(1-k),(1-B-k)/(1-k)];const lum=0.2126*R1+0.7152*G+0.0722*B;
  return {big:hex,copy:hex,lines:[['RGB',`rgb(${r}, ${g}, ${b})`],['HSL',`hsl(${h}, ${Math.round(s*100)}%, ${Math.round(l*100)}%)`],['CMYK',cm.map(v=>Math.round(v*100)).join('%, ')+'%, '+Math.round(k*100)+'%'],['Best text colour',lum>0.5?'Black':'White']],
   html:`<div style="margin-top:12px;height:70px;border-radius:12px;border:1px solid var(--line);background:${hex};display:flex;align-items:center;justify-content:center;color:${lum>0.5?'#000':'#fff'};font-weight:700">${hex}</div>`}}});

tool({g:'Everyday & Tech',id:'subnet',e:'🌐',t:'IP Subnet (IPv4)',sub:'Network, broadcast and host range from IP/CIDR.',
 inputs:[{id:'ip',l:'IP address / CIDR (e.g. 192.168.1.10/24)',type:'text',v:'192.168.1.10/24',wide:1}],
 calc:x=>{const m=x.ip.trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)(?:\/(\d+))?$/);if(!m)bad('Use the form 192.168.1.10/24');const o=m.slice(1,5).map(Number);if(o.some(v=>v>255))bad('Each part must be 0–255');const c=m[5]===undefined?24:+m[5];if(c>32)bad('CIDR must be 0–32');
  const ip=((o[0]<<24)>>>0)+(o[1]<<16)+(o[2]<<8)+o[3],mask=c===0?0:(0xFFFFFFFF<<(32-c))>>>0,net=(ip&mask)>>>0,bc=(net|(~mask>>>0))>>>0;const s=v=>[24,16,8,0].map(k=>(v>>>k)&255).join('.');
  const hosts=c>=31?(c===32?1:2):Math.pow(2,32-c)-2;const cls=o[0]<128?'A':o[0]<192?'B':o[0]<224?'C':o[0]<240?'D (multicast)':'E';const priv=o[0]===10||(o[0]===172&&o[1]>=16&&o[1]<=31)||(o[0]===192&&o[1]===168);
  return {big:s(net)+'/'+c,lines:[['Subnet mask',s(mask)],['Wildcard mask',s(~mask>>>0)],['Broadcast',s(bc)],['First host',c>=31?s(net):s(net+1)],['Last host',c>=31?s(bc):s(bc-1)],['Usable hosts',hosts.toLocaleString('en-IN')],['Class',cls],['Type',priv?'Private':'Public']]}}});

tool({g:'Everyday & Tech',id:'download',e:'⬇️',t:'Download Time',sub:'How long a file takes to download.',
 inputs:[{id:'s',l:'File size',v:5},{id:'su',l:'Size unit',type:'select',opts:[['1e6','MB'],['1e9','GB'],['1e12','TB']],v:'1e9'},{id:'v',l:'Internet speed',v:100},{id:'vu',l:'Speed unit',type:'select',opts:[['1e6','Mbps (megabits/s)'],['1e9','Gbps'],['8e6','MB/s (megabytes/s)']],v:'1e6'}],
 note:'Real speeds are usually 10–20% lower than the plan speed.',
 calc:x=>{const bits=x.s*+x.su*8,bps=x.v*+x.vu;const t=bits/bps;return {big:hms(t),lines:[['At 80% of plan speed',hms(t/0.8)],['Speed in MB/s',N(bps/8e6,2)]]}}});

/* =====================================================================
   MORE UNIT CONVERTERS
   ===================================================================== */
Object.assign(U,{
 frequency:{name:'Frequency',e:'〰️',units:{'Hertz (Hz)':1,'Kilohertz (kHz)':1e3,'Megahertz (MHz)':1e6,'Gigahertz (GHz)':1e9,'RPM (rev/min)':1/60},def:['Megahertz (MHz)','Kilohertz (kHz)']},
 force:{name:'Force',e:'💪',units:{'Newton (N)':1,'Kilonewton (kN)':1000,'Kilogram-force (kgf)':9.80665,'Pound-force (lbf)':4.4482216,'Dyne':1e-5},def:['Kilogram-force (kgf)','Newton (N)']},
 torque:{name:'Torque',e:'🔧',units:{'Newton-metre (N·m)':1,'Kilogram-force metre (kgf·m)':9.80665,'Pound-foot (lbf·ft)':1.3558179,'Pound-inch (lbf·in)':0.11298483},def:['Newton-metre (N·m)','Pound-foot (lbf·ft)']},
 flow:{name:'Flow Rate',e:'🚿',units:{'Litre/second':1,'Litre/minute':1/60,'Litre/hour':1/3600,'Cubic metre/hour':1/3.6,'Gallon (US)/minute':0.0630902,'Cubic foot/minute':0.4719474},def:['Litre/minute','Gallon (US)/minute']},
 datarate:{name:'Data Speed',e:'📶',units:{'bit/s':1,'Kilobit/s (kbps)':1e3,'Megabit/s (Mbps)':1e6,'Gigabit/s (Gbps)':1e9,'Kilobyte/s (KB/s)':8e3,'Megabyte/s (MB/s)':8e6,'Gigabyte/s (GB/s)':8e9},def:['Megabit/s (Mbps)','Megabyte/s (MB/s)']},
 density:{name:'Density',e:'🪨',units:{'kg/m³':1,'g/cm³':1000,'g/ml':1000,'kg/L':1000,'lb/ft³':16.018463,'lb/in³':27679.9},def:['g/cm³','kg/m³']}
});
['frequency','force','torque','flow','datarate','density'].forEach(k=>{TOOLS.push({g:'Converters',id:k,e:U[k].e,t:U[k].name});V[k]=()=>unitView(k)});

/* ---------- register, regroup, new home ---------- */
XT.forEach(d=>{if(TOOLS.some(t=>t.id===d.id))console.error('Duplicate tool id: '+d.id);TOOLS.push({g:d.g,id:d.id,e:d.e,t:d.t});V[d.id]=()=>formView(d)});
const KW={emi:'loan home car personal education housing mortgage',flatrate:'loan flat reducing interest',creditcard:'loan debt card interest',sip:'mutual fund investment step-up',interest:'loan deposit',fd:'bank deposit',
 incometax:'tax itr regime slab salary',salary:'ctc take home in-hand pay',hra:'rent tax',gst:'tax',xirr:'mutual fund return',cagr:'return growth',swp:'mutual fund withdrawal pension',
 ppf:'tax saving 80c',ssy:'girl child tax saving',nps:'retirement pension',epf:'pf provident',retire:'pension corpus',bmi:'weight health',calorie:'diet weight loss bmr tdee',
 duedate:'pregnancy baby',ovulation:'period fertile pregnancy',shapes:'circle rectangle square triangle',volume3d:'cylinder sphere cone cube',quadratic:'equation algebra',linear:'equation algebra',
 calculator:'math basic',percentage:'percent',currency:'dollar rupee exchange forex',words:'cheque lakh crore',concrete:'cement sand building',tiles:'flooring',bricks:'wall building',
 powercost:'electricity bill units kwh',ohm:'voltage current resistance',timezone:'world clock',unixtime:'epoch',gpa:'cgpa college grade',marks:'percentage exam cgpa',
 password:'security',subnet:'network ip',download:'internet speed',color:'colour hex rgb',random:'dice coin lottery',stats:'average mean median',datediff:'days between',fuelcost:'petrol diesel trip'};
TOOLS.forEach(t=>{t.k=KW[t.id]||''});
const REGROUP={bmi:'Health & Fitness',age:'Date & Time',datediff:'Date & Time',fuelcost:'Everyday & Tech',gst:'Tax & Salary',percentage:'Math',discount:'Calculators',tip:'Calculators'};
TOOLS.forEach(t=>{if(REGROUP[t.id])t.g=REGROUP[t.id]});
const GROUPS=['Calculators','Math','Finance','Tax & Salary','Health & Fitness','Date & Time','Science & Electrical','Construction & Home','Everyday & Tech','Converters'];
TOOLS.sort((a,b)=>GROUPS.indexOf(a.g)-GROUPS.indexOf(b.g));

const trackRecent=()=>{const id=location.hash.slice(1);if(!TOOLS.some(t=>t.id===id))return;const r=store.get('recent',[]).filter(x=>x!==id);r.unshift(id);store.set('recent',r.slice(0,8))};
window.addEventListener('hashchange',trackRecent);trackRecent();
V.home=()=>{
  const card=t=>`<a href="#${t.id}" data-t="${esc((t.t+' '+t.id+' '+t.g+' '+t.k).toLowerCase())}"><span class="e">${t.e}</span>${esc(t.t)}</a>`;
  const rec=store.get('recent',[]).map(id=>TOOLS.find(t=>t.id===id)).filter(Boolean);
  $('#view').innerHTML=`<div>${head('All-in-One Calculator & Converter',TOOLS.length+' tools. Everything works offline and updates as you type.')}
   <input id="hsearch" type="search" placeholder="🔍  Search ${TOOLS.length} tools…" autocomplete="off">
   ${rec.length?`<div class="hsec" data-sec="1"><div class="group">Recently used</div><div class="home-grid">${rec.map(card).join('')}</div></div>`:''}
   ${GROUPS.map(g=>{const ts=TOOLS.filter(t=>t.g===g);return ts.length?`<div class="hsec"><div class="group">${g} · ${ts.length}</div><div class="home-grid">${ts.map(card).join('')}</div></div>`:''}).join('')}
   <p class="note" id="hnone" style="display:none">No tool matches your search.</p></div>`;
  $('#hsearch').addEventListener('input',e=>{const q=e.target.value.toLowerCase().trim();let any=false;
    document.querySelectorAll('.hsec').forEach(sec=>{if(sec.dataset.sec){sec.style.display=q?'none':'';return}let vis=0;sec.querySelectorAll('a').forEach(a=>{const show=!q||q.split(/\s+/).every(w=>a.dataset.t.includes(w));a.style.display=show?'':'none';if(show)vis++});sec.style.display=vis?'':'none';if(vis)any=true});
    $('#hnone').style.display=any?'none':''});
};

/* ---------- About & privacy ---------- */
const APP_VERSION='2.1';
V.about=()=>{
  $('#view').innerHTML=`<div class="card">${head('About CalcHub','Version '+APP_VERSION+' · '+TOOLS.length+' calculators and converters')}
  <h3 style="margin:18px 0 6px;font-size:16px">🔒 Privacy</h3>
  <p style="margin:0">CalcHub works completely offline. It has no account or login, no ads and no trackers. It does not ask for any permissions, and it cannot use the internet.</p>
  <p>Your numbers, calculator history and settings are saved only on this phone. Nothing is sent anywhere. To delete them, clear the app's storage or uninstall the app.</p>
  <h3 style="margin:18px 0 6px;font-size:16px">⚠️ Disclaimer</h3>
  <p style="margin:0">Results are estimates for general information. Tax rules, interest rates and currency rates change, so check important numbers with your bank, a tax adviser or an official source before making decisions. Health tools are not medical advice; talk to a doctor about your health.</p>
  <h3 style="margin:18px 0 6px;font-size:16px">💛 Free for everyone</h3>
  <p style="margin:0">CalcHub is free, with no in-app purchases.</p>
  <button class="copy" id="clearall" style="margin-top:18px">Clear my saved data on this phone</button></div>`;
  $('#clearall').onclick=()=>{if(confirm('Delete calculator history, saved inputs and settings on this phone?')){try{localStorage.clear()}catch(e){}location.hash='';location.reload()}};
};
(()=>{const h=V.home;V.home=()=>{h();$('#view').insertAdjacentHTML('beforeend','<p class="note" style="margin-top:28px;text-align:center"><a href="#about" style="color:var(--accent)">About · Privacy · Disclaimer</a> · v'+APP_VERSION+'</p>')}})();

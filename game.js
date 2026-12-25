const names=['J. Mensah','S. Okafor','Lucas Silva','Mateo Costa','N. Williams','Theo Martin','O. Diallo','K. Suzuki','E. Petrov','L. Bennett','Marco Ruiz','A. Hassan'];
let state=JSON.parse(localStorage.getItem('footballAgent')||'null')||{budget:2400000,reputation:72,week:1,squad:[],deals:0,played:[],xp:1840};
let filter='All';
const market=[
 {id:1,name:'Jude Mensah',role:'FWD',age:21,rating:82,country:'🇬🇧',club:'Riverside FC',value:980000,pot:88,shirt:'FWD'},
 {id:2,name:'S. Okafor',role:'MID',age:24,rating:79,country:'🇳🇬',club:'Metro United',value:720000,pot:84,shirt:'MID'},
 {id:3,name:'Lucas Silva',role:'DEF',age:22,rating:77,country:'🇧🇷',club:'Atlético Norte',value:540000,pot:83,shirt:'DEF'},
 {id:4,name:'Mateo Costa',role:'GK',age:26,rating:80,country:'🇪🇸',club:'Valley Rovers',value:610000,pot:82,shirt:'GK'},
 {id:5,name:'N. Williams',role:'FWD',age:19,rating:74,country:'🇫🇷',club:'North Stars',value:390000,pot:86,shirt:'FWD'},
 {id:6,name:'Theo Martin',role:'DEF',age:28,rating:81,country:'🇫🇷',club:'Le Havre',value:760000,pot:82,shirt:'DEF'}
];
const fmt=v=>'£'+(v>=1000000?(v/1000000).toFixed(2)+'m':Math.round(v/1000)+'k');
function save(){localStorage.setItem('footballAgent',JSON.stringify(state));render();}
function render(){
 document.querySelector('#budget').textContent=fmt(state.budget);
 document.querySelector('#reputation').textContent=state.reputation;
 document.querySelector('#activeDeals').textContent=state.deals;
 document.querySelector('#week').textContent=state.week+' / 12';
 document.querySelector('#squadCount').textContent=state.squad.length;
 renderMarket();renderSquad();renderFixtures();
}
function card(p,signed=false){return `<article class="player-card ${signed?'signed':''}"><div class="portrait shirt-${p.shirt||p.role}"></div><div class="player-main"><h3>${p.name}</h3><div class="player-meta">${p.age} yrs · ${p.country||'🌍'} · ${p.role}</div>${signed?`<div class="player-meta" style="margin-top:7px">Potential <b>${p.pot}</b></div>`:''}</div>${signed?`<div class="rating">${p.rating}</div>`:`<div class="price"><div class="rating">${p.rating}</div><strong>${fmt(p.value)}</strong><button data-sign="${p.id}">Make offer</button></div>`}`}
function renderMarket(){const grid=document.querySelector('#playerGrid');grid.innerHTML=market.filter(p=>filter==='All'||p.role===filter).map(p=>card(p)).join('');}
function renderSquad(){const grid=document.querySelector('#squadGrid'),empty=document.querySelector('#squadEmpty');empty.style.display=state.squad.length?'none':'block';grid.style.display=state.squad.length?'grid':'none';grid.innerHTML=state.squad.map(p=>`<article class="player-card signed"><div class="portrait shirt-${p.shirt||p.role}"></div><div class="player-main"><h3>${p.name}</h3><div class="player-meta">${p.age} yrs · ${p.role} · ${p.club}</div><div class="player-meta" style="margin-top:7px">Potential <b>${p.pot}</b></div></div><div class="price"><div class="rating">${p.rating}</div><strong>${fmt(p.value)}</strong></div></article>`).join('');}
const fixtures=[
 {home:'Riverside FC',away:'Metro United',round:'Week '+state.week},
 {home:'North Stars',away:'Valley Rovers',round:'Week '+Math.min(state.week+1,12)},
 {home:'Le Havre',away:'Atlético Norte',round:'Week '+Math.min(state.week+2,12)}
];
function renderFixtures(){document.querySelector('#fixtures').innerHTML=fixtures.map((f,i)=>{const played=state.played.includes(i);return `<div class="fixture ${played?'played':''}"><div class="round">${played?'FULL TIME':f.round.toUpperCase()}</div><div class="teams"><span>${f.home}</span><div class="team-badge">${played?['2–1','3–2','1–1'][i]:'VS'}</div><span>${f.away}</span></div><button class="primary" ${played?'disabled':''} data-play="${i}">${played?'Complete':'Play match'}</button></div>`}).join('');}
function openDeal(p){document.querySelector('#modalContent').innerHTML=`<div class="deal-head"><div class="portrait shirt-${p.shirt}"></div><div><p style="font-size:10px;color:#98a4b2;margin:0 0 4px">TRANSFER NEGOTIATION</p><h2>${p.name}</h2><div class="player-meta">${p.age} years · ${p.role} · ${p.country}</div></div></div><div style="margin-top:18px"><div class="deal-row"><span>Asking price</span><b>${fmt(p.value)}</b></div><div class="deal-row"><span>Signing bonus</span><b>${fmt(Math.round(p.value*.04))}</b></div><div class="deal-row"><span>Your available budget</span><b>${fmt(state.budget)}</b></div></div><div class="deal-actions"><button class="secondary" id="walkAway">Walk away</button><button class="primary" id="confirmDeal">Sign player</button></div>`;document.querySelector('#modal').classList.add('open');document.querySelector('#walkAway').onclick=()=>document.querySelector('#modal').classList.remove('open');document.querySelector('#confirmDeal').onclick=()=>{
 const total=p.value+Math.round(p.value*.04);if(state.squad.some(x=>x.id===p.id))return toast('Player already signed');if(state.budget<total)return toast('Not enough budget');state.budget-=total;state.squad.push({...p,club:'Your Agency'});state.reputation=Math.min(99,state.reputation+2);state.deals++;state.xp+=120;document.querySelector('#modal').classList.remove('open');save();toast(`${p.name} signed to your agency!`);};}
function toast(t){const el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2200)}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab,.panel').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelector('#'+b.dataset.tab).classList.add('active')});
document.querySelectorAll('#filters button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#filters button').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.role;renderMarket()});
document.querySelector('#playerGrid').onclick=e=>{const b=e.target.closest('[data-sign]');if(b)openDeal(market.find(p=>p.id==b.dataset.sign))};
document.querySelector('#closeModal').onclick=()=>document.querySelector('#modal').classList.remove('open');document.querySelector('#modal').onclick=e=>{if(e.target.id==='modal')e.target.classList.remove('open')};
document.querySelector('#refresh').onclick=()=>toast('Scouting network updated');
document.querySelectorAll('.go-market').forEach(b=>b.onclick=()=>document.querySelector('[data-tab="market"]').click());
document.querySelector('#fixtures').onclick=e=>{const b=e.target.closest('[data-play]');if(!b)return;const i=+b.dataset.play;if(state.played.includes(i)||state.squad.length===0)return toast('Sign at least one player first');state.played.push(i);state.week=Math.min(12,state.week+(state.played.length===3?1:1));state.budget+=[180000,220000,150000][i];state.reputation=Math.min(99,state.reputation+3);const avg=state.squad.reduce((a,p)=>a+p.rating,0)/state.squad.length;state.squad.forEach(p=>{if(p.rating<88&&Math.random()<.28)p.rating++});save();toast('Match complete · prize money earned');};
render();

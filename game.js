const names=['J. Mensah','S. Okafor','Lucas Silva','Mateo Costa','N. Williams','Theo Martin','O. Diallo','K. Suzuki','E. Petrov','L. Bennett','Marco Ruiz','A. Hassan'];
let state=JSON.parse(localStorage.getItem('footballAgent')||'null')||{budget:2400000,reputation:72,week:1,squad:[],deals:0,played:[],xp:1840,ownedClubs:[],collectedIncome:0,life:{status:'single',girlfriend:'',love:0,married:false,children:0},properties:[]};
let filter='All';
let stateNeedsSave=false;
function ensureArray(key){if(!Array.isArray(state[key])){state[key]=[];stateNeedsSave=true}}
['squad','played','ownedClubs','properties','vehicles','shares'].forEach(ensureArray);
if(!state.life||typeof state.life!=='object'||Array.isArray(state.life)){state.life={};stateNeedsSave=true}
const lifeDefaults={status:'single',girlfriend:'',love:0,married:false,children:0,honeymoonTaken:false};
Object.entries(lifeDefaults).forEach(([key,value])=>{if(state.life[key]===undefined){state.life[key]=value;stateNeedsSave=true}});
if(!['single','dating'].includes(state.life.status)){state.life.status='single';stateNeedsSave=true}
if(typeof state.life.girlfriend!=='string'){state.life.girlfriend='';stateNeedsSave=true}
const normalizedLove=Math.max(0,Math.min(100,Number(state.life.love)||0));if(normalizedLove!==state.life.love){state.life.love=normalizedLove;stateNeedsSave=true}
if(typeof state.life.married!=='boolean'){state.life.married=Boolean(state.life.married);stateNeedsSave=true}
if(typeof state.life.honeymoonTaken!=='boolean'){state.life.honeymoonTaken=Boolean(state.life.honeymoonTaken);stateNeedsSave=true}
if(!Number.isFinite(Number(state.collectedIncome))){state.collectedIncome=0;stateNeedsSave=true}
if(!state.restaurantLevels||typeof state.restaurantLevels!=='object'||Array.isArray(state.restaurantLevels)){state.restaurantLevels={};stateNeedsSave=true}
Object.keys(state.restaurantLevels).forEach(id=>{const level=Math.max(0,Math.min(4,Math.floor(Number(state.restaurantLevels[id])||0)));if(level!==state.restaurantLevels[id])stateNeedsSave=true;state.restaurantLevels[id]=level});
['clubIncomeCollectedWeek','propertyIncomeCollectedWeek','dividendCollectedWeek'].forEach(key=>{if(!Number.isFinite(Number(state[key]))){state[key]=0;stateNeedsSave=true}});
const childNames=['Avery','Jordan','Riley','Casey','Taylor','Morgan'];
const childTalents=['Footballer','Musician','Artist','Scientist','Leader'];
const talentStages=['Curious','Promising','Gifted','Prodigy','Ultimate'];
const talentTrainingCost=25000;
function createChildProfile(index){
 const usedNames=state.life.childProfiles.map(child=>child.name);
 const availableNames=childNames.filter(name=>!usedNames.includes(name));
 return {id:'child-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7)+'-'+index,name:availableNames[Math.floor(Math.random()*availableNames.length)]||('Child '+(index+1)),talent:childTalents[Math.floor(Math.random()*childTalents.length)],progress:0};
}
const savedChildCount=Math.max(0,Math.min(3,Math.floor(Number(state.life.children)||0)));
if(savedChildCount!==state.life.children){state.life.children=savedChildCount;stateNeedsSave=true}
if(!Array.isArray(state.life.childProfiles)){state.life.childProfiles=[];stateNeedsSave=true}
while(state.life.childProfiles.length<savedChildCount){state.life.childProfiles.push(createChildProfile(state.life.childProfiles.length));stateNeedsSave=true}
state.life.childProfiles=state.life.childProfiles.slice(0,3).map((child,index)=>{
 const profile=child&&typeof child==='object'?child:{};
 const progress=Math.max(0,Math.min(4,Math.floor(Number(profile.progress)||0)));
 return {...profile,id:profile.id||'child-'+(index+1),name:profile.name||('Child '+(index+1)),talent:childTalents.includes(profile.talent)?profile.talent:childTalents[index%childTalents.length],progress};
});
if(state.life.children!==state.life.childProfiles.length){state.life.children=state.life.childProfiles.length;stateNeedsSave=true}
if(stateNeedsSave)localStorage.setItem('footballAgent',JSON.stringify(state));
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

document.querySelector('#life').addEventListener('change',e=>{const talentSelect=e.target.closest('[data-child-talent]');if(!talentSelect)return;const child=state.life.childProfiles.find(item=>item.id===talentSelect.dataset.childTalent);if(!child)return;child.talent=talentSelect.value;child.progress=0;save();toast(child.name+' is now exploring a '+child.talent+' path')});
document.querySelector('#life').addEventListener('click',e=>{const trainingButton=e.target.closest('[data-child-train]');if(trainingButton){const child=state.life.childProfiles.find(item=>item.id===trainingButton.dataset.childTrain);if(!child||child.progress>=4)return;if(state.budget<talentTrainingCost)return toast('Talent development needs £25k');state.budget-=talentTrainingCost;child.progress++;save();toast(child.progress===4?child.name+' reached Ultimate '+child.talent+' potential!':child.talent==='Footballer'?child.name+' advanced at the Football Academy':child.name+' developed their '+child.talent+' talent');return}const personButton=e.target.closest('[data-date-person]');if(personButton){const person=datingOptions.find(x=>x.name===personButton.dataset.datePerson);const life=state.life;if(!person)return;if(life.status==='single'){life.status='dating';life.girlfriend=person.name;life.love=25;toast('You asked '+person.name+' out · your relationship began')}else if(life.girlfriend===person.name){life.love=Math.min(100,life.love+12);toast('A lovely date with '+person.name)}else return toast('You are already seeing someone');save();return}const b=e.target.closest('[data-life]');if(!b)return;const action=b.dataset.life;const life=state.life;
 if(action==='date'){if(life.status==='single')return toast('Choose someone you like from the profiles below');life.love=Math.min(100,life.love+12);toast('A lovely date with '+life.girlfriend)}
 if(action==='propose'){if(life.married)return toast('You are already married');if(life.status==='dating'&&life.love>=70){if(state.budget<80000)return toast('An engagement needs £80k');state.budget-=80000;life.married=true;life.love=100;state.reputation=Math.min(99,state.reputation+8);toast('Married to '+life.girlfriend+'! Plan a honeymoon to celebrate.')}else toast(life.status==='single'?'Start dating someone first':'Build the relationship to 70% before proposing')}
 if(action==='romance'){if(life.status==='single')return toast('Start a relationship before planning a romantic evening');if(state.budget<15000)return toast('A romantic evening needs £15k');state.budget-=15000;life.love=Math.min(100,life.love+18);toast('A memorable romantic evening with '+life.girlfriend+' ♥')}
  if(action==='honeymoon'){if(!life.married)return toast('Get married before booking your honeymoon');if(life.honeymoonTaken)return toast('You have already enjoyed your honeymoon');if(state.budget<100000)return toast('A honeymoon getaway needs £100k');state.budget-=100000;life.honeymoonTaken=true;life.love=Math.min(100,life.love+15);state.reputation=Math.min(99,state.reputation+2);toast('A wonderful honeymoon with '+life.girlfriend+'! ♥')}
 if(action==='baby'){if(!life.married)return toast('Marriage is required to plan a family');if(life.children>=3)return toast('Your family is complete');if(state.budget<120000)return toast('Welcoming a baby requires £120k');state.budget-=120000;life.childProfiles.push(createChildProfile(life.childProfiles.length));life.children=life.childProfiles.length;life.love=Math.min(100,life.love+10);toast(life.children===1?'A baby joined the family!':'A new baby joined the family!')}
 if(action==='social'){life.love=Math.min(100,life.love+5);state.reputation=Math.min(99,state.reputation+1);toast('You enjoyed a social night')}
 if(action==='rest'){life.love=Math.min(100,life.love+8);toast('A free day brought balance')}
 save();});

function render(){
 document.querySelector('#budget').textContent=fmt(state.budget);
 document.querySelector('#reputation').textContent=state.reputation;
 document.querySelector('#activeDeals').textContent=state.deals;
 document.querySelector('#week').textContent=state.week+' / 12';
 document.querySelector('#squadCount').textContent=state.squad.length;
 renderMarket();renderSquad();renderFixtures();renderBusiness();renderLife();
}
function card(p,signed=false){return `<article class="player-card ${signed?'signed':''}"><div class="portrait shirt-${p.shirt||p.role}"></div><div class="player-main"><h3>${p.name}</h3><div class="player-meta">${p.age} yrs · ${p.country||'🌍'} · ${p.role}</div>${signed?`<div class="player-meta" style="margin-top:7px">Potential <b>${p.pot}</b></div>`:''}</div>${signed?`<div class="rating">${p.rating}</div>`:`<div class="price"><div class="rating">${p.rating}</div><strong>${fmt(p.value)}</strong><button data-sign="${p.id}">Make offer</button></div>`}`}
function renderMarket(){const grid=document.querySelector('#playerGrid');grid.innerHTML=market.filter(p=>filter==='All'||p.role===filter).map(p=>card(p)).join('');}
function renderSquad(){const grid=document.querySelector('#squadGrid'),empty=document.querySelector('#squadEmpty');empty.style.display=state.squad.length?'none':'block';grid.style.display=state.squad.length?'grid':'none';grid.innerHTML=state.squad.map(p=>`<article class="player-card signed"><div class="portrait shirt-${p.shirt||p.role}"></div><div class="player-main"><h3>${p.name}</h3><div class="player-meta">${p.age} yrs · ${p.role} · ${p.club}</div><div class="player-meta" style="margin-top:7px">Potential <b>${p.pot}</b></div></div><div class="price"><div class="rating">${p.rating}</div><strong>${fmt(p.value)}</strong></div></article>`).join('');}

const clubs=[
 {id:'rc',name:'Riverside City',mark:'RC',division:'Division 2',price:420000,weekly:48000,stars:68},
 {id:'ns',name:'North Stars',mark:'NS',division:'Division 2',price:680000,weekly:72000,stars:72},
 {id:'hn',name:'Harbour North',mark:'HN',division:'Division 1',price:1250000,weekly:128000,stars:76},
 {id:'vm',name:'Valley Metropolitan',mark:'VM',division:'Division 1',price:1800000,weekly:175000,stars:80}
];

function renderBusiness(){
 const grid=document.querySelector('#clubGrid');
 if(!grid)return;
 document.querySelector('#ownedCount').textContent=state.ownedClubs.length;
 const income=state.ownedClubs.reduce((sum,id)=>sum+(clubs.find(c=>c.id===id)?.weekly||0),0);
 document.querySelector('#weeklyIncome').textContent=fmt(income);
 document.querySelector('#fanbase').textContent=(12.4+state.ownedClubs.length*4.8).toFixed(1)+'k';
 grid.innerHTML=clubs.map(c=>{const owned=state.ownedClubs.includes(c.id);return `<article class="club-card ${owned?'owned':''}"><div class="club-mark">${c.mark}</div><h3>${c.name}</h3><p>${c.division}</p><div class="club-facts"><div>Club rating<b>${c.stars}</b></div><div>Weekly income<b>${fmt(c.weekly)}</b></div><div>Price<b>${fmt(c.price)}</b></div></div><button class="${owned?'owned-btn':''}" data-buy-club="${c.id}" ${owned?'disabled':''}>${owned?'Owned':'Buy Club'}</button></article>`}).join('');
}

const datingOptions=[
 {name:'Mia',age:27,career:'Sports journalist',interests:'Football · weekend trips',initials:'M'},
 {name:'Sophia',age:25,career:'Architect',interests:'Architecture · art galleries',initials:'S'},
 {name:'Isabella',age:26,career:'Chef',interests:'New restaurants · travel',initials:'I'},
 {name:'Nora',age:24,career:'Musician',interests:'Live music · cinema',initials:'N'}
];

function renderDatingOptions(){
 const grid=document.querySelector('#datingGrid');if(!grid)return;
 const life=state.life;
 grid.innerHTML=datingOptions.map(person=>{
  const current=life.girlfriend===person.name&&(life.status==='dating'||life.married);
  const unavailable=!current&&life.status!=='single';
  const label=current?'Go on a date':unavailable?'Unavailable':'Ask out';
  return `<article class="dating-card ${current?'current-date':''}"><div class="dating-avatar">${person.initials}</div><div class="dating-info"><span>${person.age} · ${person.career}</span><h3>${person.name}</h3><p>${person.interests}</p></div><button data-date-person="${person.name}" ${unavailable?'disabled':''}>${label}</button></article>`;
 }).join('');
}

function escapeHTML(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
function renderBabyRoster(life){
 const roster=document.querySelector('#babyRoster');if(!roster)return;
 roster.innerHTML=life.childProfiles.map(child=>{
  const progress=Math.max(0,Math.min(4,Number(child.progress)||0));
  const options=childTalents.map(talent=>`<option value="${talent}" ${child.talent===talent?'selected':''}>${talent}</option>`).join('');
  const stage=child.talent==='Footballer'?['New Trialist','Academy Trainee','Academy Prospect','Pro Prospect','Ultimate Player'][progress]:talentStages[progress];
  const buttonText=progress===4?'Ultimate potential reached':child.talent==='Footballer'?'Train at Football Academy · £25k':'Develop talent · £25k';
  return `<article class="baby-profile"><div class="baby-profile-head"><strong>${escapeHTML(child.name)}</strong><span>${escapeHTML(child.talent)} talent</span></div><label class="baby-talent-picker">Future path<select data-child-talent="${escapeHTML(child.id)}" aria-label="Choose ${escapeHTML(child.name)}'s talent">${options}</select></label><div class="talent-level"><span>${stage}</span><b>${progress} / 4</b></div><div class="talent-progress"><i style="width:${progress*25}%"></i></div><button class="baby-train" data-child-train="${escapeHTML(child.id)}" ${progress===4?'disabled':''}>${buttonText}</button></article>`;
 }).join('');
}
function renderLife(){
 const life=state.life;const r=document.querySelector('#relationshipName');if(!r)return;
 r.textContent=life.married?'Married to '+life.girlfriend:(life.status==='dating'?life.girlfriend:'Single');
 document.querySelector('#dateAction').textContent=life.status==='single'?'Choose someone to date':'Go on a date';
  document.querySelector('#proposeAction').disabled=life.married;
  document.querySelector('#proposeAction').textContent=life.married?'Married':'Propose · 70% love';
  document.querySelector('#honeymoonAction').disabled=!life.married||life.honeymoonTaken;
  document.querySelector('#honeymoonAction').textContent=life.honeymoonTaken?'✓ Honeymoon complete':'✈ Honeymoon getaway · £100k';
  const stage=life.married?'Married':life.status==='single'?'Meet someone and start dating.':life.love>=70?'Ready to propose · your bond is strong.':life.love>=40?'Growing closer · keep making time for each other.':'A new connection · go on dates to build your bond.';
  document.querySelector('#relationshipStage').textContent=life.honeymoonTaken?'Honeymoon complete · a memory to treasure.':stage;
 document.querySelector('#romanceAction').disabled=life.status==='single';
 document.querySelector('#loveMeter').style.width=life.love+'%';
 document.querySelector('#familyName').textContent=life.children?(life.children+(life.children===1?' child':' children')):'No children';
 document.querySelector('#familyText').textContent=life.children?'Your growing family is thriving.':(life.married?'Ready to welcome a baby.':'Build a loving relationship first.');
 document.querySelector('#planBaby').disabled=!life.married||life.children>=3;
 document.querySelector('#planBaby').textContent=life.children>=3?'Family complete':'Plan for a baby · £120k';
 renderBabyRoster(life);renderDatingOptions();renderProperties();renderVehicles();renderInvestments();
}

const investments=[
 {id:'green-sport',symbol:'GSP',name:'Green Sport Energy',sector:'Clean Energy',price:180000,weekly:9000,change:'+2.4%'},
 {id:'metro-media',symbol:'MMM',name:'Metro Media Group',sector:'Entertainment',price:320000,weekly:14500,change:'+1.8%'},
 {id:'urban-retail',symbol:'URB',name:'Urban Retail PLC',sector:'Consumer',price:500000,weekly:22000,change:'+3.1%'},
 {id:'nexus-tech',symbol:'NTC',name:'Nexus Tech',sector:'Technology',price:750000,weekly:33000,change:'+4.6%'}
];

function renderInvestments(){
 const grid=document.querySelector('#investmentGrid');if(!grid)return;
 const income=state.shares.reduce((sum,id)=>sum+(investments.find(s=>s.id===id)?.weekly||0),0);
 document.querySelector('#dividendIncome').textContent=fmt(income);
 grid.innerHTML=investments.map(s=>{const owned=state.shares.includes(s.id);return `<article class="investment-card ${owned?'owned':''}"><div class="share-symbol">${s.symbol}</div><span>${s.sector}</span><h3>${s.name}</h3><div class="investment-facts"><div>Share price<b>${fmt(s.price)}</b></div><div>Weekly dividend<b>${fmt(s.weekly)}</b></div></div><div class="share-change">${s.change} this week</div><button class="${owned?'owned-btn':''}" data-buy-share="${s.id}" ${owned?'disabled':''}>${owned?'Owned':'Buy Shares'}</button></article>`}).join('');
}

const properties=[
 {id:'city-flat',name:'City Apartment',type:'Personal Home',icon:'⌂',price:350000,weekly:0},
 {id:'riverside-house',name:'Riverside Villa',type:'Luxury House',icon:'⌂',price:950000,weekly:12000},
 {id:'high-street',name:'High Street Building',type:'Rental Building',icon:'▦',price:680000,weekly:56000},
 {id:'civic-block',name:'Civic Apartment Block',type:'Rental Building',icon:'▦',price:1450000,weekly:128000},
 {id:'corner-cafe',name:'Corner Café',type:'Restaurant',icon:'♨',price:420000,weekly:42000},
 {id:'metro-dining',name:'Metro Dining',type:'Restaurant',icon:'♨',price:1200000,weekly:98000},
 {id:'crown-table',name:'The Crown Table',type:'Restaurant',icon:'♨',price:1850000,weekly:165000},
 {id:'grand-orchid',name:'Grand Orchid',type:'Restaurant',icon:'♨',price:3250000,weekly:285000}
];
const restaurantTiers=['Independent','Local Favourite','City Landmark','Signature Dining','Ultimate Restaurant'];
const restaurantUpgradeCosts=[150000,350000,750000,1500000];
const restaurantIncomeMultipliers=[1,1.35,1.8,2.4,3.2];
function restaurantLevel(id){return Math.max(0,Math.min(4,Math.floor(Number(state.restaurantLevels[id])||0)))}
function propertyWeeklyIncome(property){if(!property)return 0;return property.type==='Restaurant'?Math.round(property.weekly*restaurantIncomeMultipliers[restaurantLevel(property.id)]/1000)*1000:property.weekly}

const vehicles=[
 {id:'porsche',name:'Porsche 911',brand:'Sports',icon:'◆',price:165000,prestige:4},
 {id:'range',name:'Range Rover',brand:'Luxury SUV',icon:'⬢',price:240000,prestige:5},
 {id:'bentley',name:'Bentley Continental',brand:'Grand Tourer',icon:'◇',price:310000,prestige:7},
 {id:'ferrari',name:'Ferrari Roma',brand:'Supercar',icon:'▲',price:580000,prestige:10}
];

function renderProperties(){
 const grid=document.querySelector('#propertyGrid');if(!grid)return;
 const income=state.properties.reduce((sum,id)=>sum+propertyWeeklyIncome(properties.find(p=>p.id===id)),0);
 document.querySelector('#propertyIncome').textContent=fmt(income);
 grid.innerHTML=properties.map(p=>{const owned=state.properties.includes(p.id),isRestaurant=p.type==='Restaurant',level=isRestaurant?restaurantLevel(p.id):0,tier=isRestaurant?restaurantTiers[level]:'';const incomeValue=propertyWeeklyIncome(p),upgradeButton=isRestaurant&&owned?(level===4?`<button class="restaurant-upgrade owned-btn" disabled>Ultimate Restaurant reached</button>`:`<button class="restaurant-upgrade" data-upgrade-restaurant="${p.id}">Upgrade · ${fmt(restaurantUpgradeCosts[level])}</button>`):`<button class="${owned?'owned-btn':''}" data-buy-property="${p.id}" ${owned?'disabled':''}>${owned?'Owned':'Buy '+p.type}</button>`;return `<article class="property-card ${owned?'owned':''}"><div class="property-icon ${isRestaurant?'restaurant':p.type==='Rental Building'?'building':'house'}">${p.icon}</div><span>${p.type}</span><h3>${p.name}</h3><div class="property-facts"><div>${owned&&isRestaurant?'Weekly income':'Purchase'}<b>${owned&&isRestaurant?fmt(incomeValue):fmt(p.price)}</b></div><div>${isRestaurant&&owned?'Restaurant tier':p.weekly?'Weekly income':'Lifestyle'}<b>${isRestaurant&&owned?tier:p.weekly?fmt(p.weekly):(owned?'Owned':'Personal')}</b></div></div>${upgradeButton}</article>`}).join('');
}

function renderVehicles(){
 const grid=document.querySelector('#vehicleGrid');if(!grid)return;
 const value=state.vehicles.reduce((sum,id)=>sum+(vehicles.find(v=>v.id===id)?.price||0),0);
 document.querySelector('#garageValue').textContent=fmt(value);
 grid.innerHTML=vehicles.map(v=>{const owned=state.vehicles.includes(v.id);return `<article class="vehicle-card ${owned?'owned':''}"><div class="vehicle-icon">${v.icon}</div><span>${v.brand}</span><h3>${v.name}</h3><div class="vehicle-facts"><div>Price<b>${fmt(v.price)}</b></div><div>Prestige<b>+${v.prestige}</b></div></div><button class="${owned?'owned-btn':''}" data-buy-vehicle="${v.id}" ${owned?'disabled':''}>${owned?'Owned':'Buy Car'}</button></article>`}).join('');
}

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


document.querySelector('#clubGrid').addEventListener('click',e=>{const b=e.target.closest('[data-buy-club]');if(!b)return;const c=clubs.find(x=>x.id===b.dataset.buyClub);if(state.ownedClubs.includes(c.id))return;if(state.budget<c.price)return toast('Not enough budget to buy '+c.name);state.budget-=c.price;state.ownedClubs.push(c.id);state.reputation=Math.min(99,state.reputation+5);save();toast(c.name+' is now under your ownership!')});
document.querySelector('#clubGrid').onclick=null;
document.querySelector('#business').addEventListener('click',e=>{if(e.target.id==='collectIncome'){const income=state.ownedClubs.reduce((sum,id)=>sum+(clubs.find(c=>c.id===id)?.weekly||0),0);if(!income)return toast('Buy a club to earn weekly income');if(state.clubIncomeCollectedWeek===state.week)return toast('This week’s club income has already been collected');state.budget+=income;state.collectedIncome=(state.collectedIncome||0)+income;state.clubIncomeCollectedWeek=state.week;save();toast('Collected '+fmt(income)+' from your clubs')}});

document.querySelector('#fixtures').onclick=e=>{const b=e.target.closest('[data-play]');if(!b)return;const i=+b.dataset.play;if(state.played.includes(i)||state.squad.length===0)return toast('Sign at least one player first');state.played.push(i);state.week=Math.min(12,state.week+1);const clubIncome=state.clubIncomeCollectedWeek===state.week?0:state.ownedClubs.reduce((sum,id)=>sum+(clubs.find(c=>c.id===id)?.weekly||0),0);if(clubIncome)state.clubIncomeCollectedWeek=state.week;state.budget+=[180000,220000,150000][i]+clubIncome;if(clubIncome)toast('Match prize and '+fmt(clubIncome)+' club income earned');else toast('Match complete · prize money earned');state.reputation=Math.min(99,state.reputation+3);const avg=state.squad.reduce((a,p)=>a+p.rating,0)/state.squad.length;state.squad.forEach(p=>{if(p.rating<88&&Math.random()<.28)p.rating++});save();};

document.querySelector('#life').addEventListener('click',e=>{
 const sb=e.target.closest('[data-buy-share]');if(sb){const share=investments.find(x=>x.id===sb.dataset.buyShare);if(!share||state.shares.includes(share.id))return;if(state.budget<share.price)return toast('Not enough budget to buy '+share.name);state.budget-=share.price;state.shares.push(share.id);save();renderLife();toast(share.symbol+' shares purchased!');return}
 const pb=e.target.closest('[data-buy-property]');if(pb){const p=properties.find(x=>x.id===pb.dataset.buyProperty);if(!p||state.properties.includes(p.id))return;if(state.budget<p.price)return toast('Not enough budget to buy '+p.name);state.budget-=p.price;state.properties.push(p.id);state.reputation=Math.min(99,state.reputation+(p.type==='Personal Home'?2:4));save();renderLife();toast(p.name+' purchased!');return}
 const vb=e.target.closest('[data-buy-vehicle]');if(vb){const v=vehicles.find(x=>x.id===vb.dataset.buyVehicle);if(!v||state.vehicles.includes(v.id))return;if(state.budget<v.price)return toast('Not enough budget to buy '+v.name);state.budget-=v.price;state.vehicles.push(v.id);state.reputation=Math.min(99,state.reputation+v.prestige);save();renderLife();toast(v.name+' added to your garage!');return}
 const ub=e.target.closest('[data-upgrade-restaurant]');if(ub){const p=properties.find(x=>x.id===ub.dataset.upgradeRestaurant);if(!p||p.type!=='Restaurant'||!state.properties.includes(p.id))return;const level=restaurantLevel(p.id);if(level>=4)return;if(state.budget<restaurantUpgradeCosts[level])return toast('Not enough budget to upgrade '+p.name);state.budget-=restaurantUpgradeCosts[level];state.restaurantLevels[p.id]=level+1;save();renderLife();toast(p.name+' upgraded to '+restaurantTiers[level+1]+'!');return}
  if(e.target.id==='collectPropertyIncome'){const income=state.properties.reduce((sum,id)=>sum+propertyWeeklyIncome(properties.find(p=>p.id===id)),0);if(!income)return toast('Buy a rental building or restaurant to earn weekly income');if(state.propertyIncomeCollectedWeek===state.week)return toast('This week’s property income has already been collected');state.budget+=income;state.propertyIncomeCollectedWeek=state.week;save();toast('Collected '+fmt(income)+' from your properties')}
 if(e.target.id==='collectDividends'){const income=state.shares.reduce((sum,id)=>sum+(investments.find(s=>s.id===id)?.weekly||0),0);if(!income)return toast('Buy shares to earn dividends');if(state.dividendCollectedWeek===state.week)return toast('This week’s dividends have already been collected');state.budget+=income;state.dividendCollectedWeek=state.week;save();toast('Collected '+fmt(income)+' in dividends')}
});
render();

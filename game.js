const $=s=>document.querySelector(s);
const canvas=$('#world'),ctx=canvas.getContext('2d');
const species={
  Mossjaw:{type:'Moss',color:'#75936a',light:'#b2c68c',dark:'#405d47',shape:'moss',moves:['Root Rumble','Barkskin']},
  Whisplet:{type:'Spirit',color:'#aaa4d0',light:'#e1dafa',dark:'#716a9d',shape:'ghost',moves:['Glimmer','Moonbeam']},
  Bramblebuck:{type:'Wild',color:'#b98964',light:'#dfbd8d',dark:'#795642',shape:'deer',moves:['Thorn Dash','Headbutt']},
  Moonmoth:{type:'Sky',color:'#86aeb2',light:'#d0e7dc',dark:'#4e787b',shape:'moth',moves:['Dust Puff','Wingbeat']},
  Rookling:{type:'Shadow',color:'#646f72',light:'#aeb8a9',dark:'#354044',shape:'bird',moves:['Peck','Night Call']},
  Glimmerfin:{type:'Water',color:'#7daab2',light:'#d3e6dc',dark:'#4d737b',shape:'fish',moves:['Ripple','Spritzy']}
};
const wildPool=['Whisplet','Bramblebuck','Moonmoth','Rookling','Glimmerfin'];
const defaults={team:[{name:'Mossjaw',hp:42,max:42,level:3,xp:0}],seen:['Mossjaw'],charms:5,tonics:3,day:1,x:12,y:10,steps:0,log:[],defeated:0};
let state;try{state={...defaults,...JSON.parse(localStorage.getItem('hollowwild-save')||'{}')};if(!Array.isArray(state.team)||!state.team.length)state.team=defaults.team.slice()}catch{state=structuredClone(defaults)}
state.team.forEach(c=>{const s=species[c.name];c.max ||= 32;c.hp=Math.min(c.hp??c.max,c.max);c.level ||= 2;c.xp ||=0});
let battle=null,toastTimer,tipIndex=0,worldSeed=240;
const tips=['Cryptids tire quickly. A gentle capture is easiest when their spirit is low.','Listen for a soft chime. Rare cryptids sometimes wander in after dusk.','Your companions share their courage. A little rest goes a long way.','The tall grass rustles when something unseen is watching.'];
function save(){localStorage.setItem('hollowwild-save',JSON.stringify(state))}
function rand(x,y,n=0){let a=Math.sin(x*127.1+y*311.7+n*74.7+worldSeed)*43758.5453;return a-Math.floor(a)}
function isPath(x,y){return (y>=9&&y<=11&&x>1&&x<25)||(x>=17&&x<=19&&y>2&&y<10)||(y>=5&&y<=7&&x>=17&&x<25)||(x>=5&&x<=8&&y>=2&&y<=7)}
function grassAt(x,y){return !isPath(x,y)&&x>0&&x<25&&y>0&&y<13&&rand(x,y)>0.42}
function drawWorld(){
 const s=32;ctx.clearRect(0,0,832,448);
 for(let y=0;y<14;y++)for(let x=0;x<26;x++){
  const r=rand(x,y);let base=r>.65?'#82966a':r>.26?'#87996d':'#7e9165';
  ctx.fillStyle=base;ctx.fillRect(x*s,y*s,s,s);
  ctx.fillStyle='rgba(227,226,174,.10)';ctx.fillRect(x*s+3+(r*17|0),y*s+4,2,2);
  if(isPath(x,y)){ctx.fillStyle=rand(x,y,3)>.5?'#b8ad89':'#b0a581';ctx.fillRect(x*s,y*s,s,s);for(let i=0;i<4;i++){ctx.fillStyle='#ded1a6';ctx.fillRect(x*s+rand(x,y,i+1)*29,y*s+rand(y,x,i)*28,2,2)}}
  if(grassAt(x,y)){ctx.fillStyle='#597850';for(let i=0;i<4;i++){let gx=x*s+5+i*6,gy=y*s+19+(rand(x,y,i)*8|0);ctx.beginPath();ctx.moveTo(gx-3,gy+9);ctx.lineTo(gx,gy-6-rand(y,x,i)*6);ctx.lineTo(gx+4,gy+9);ctx.fill()}ctx.fillStyle='#a1ae6d';ctx.fillRect(x*s+18,y*s+22,2,2)}
 }
 for(let y=2;y<9;y++)for(let x=10;x<15;x++){if(rand(x,y,11)>.18){ctx.fillStyle='#80936c';ctx.fillRect(x*s,y*s,s,s)}}
 for(let y=0;y<14;y++){let x=22+Math.sin(y*.7)*1.5|0;ctx.fillStyle='#738f8b';ctx.fillRect(x*s,y*s,s,s);ctx.fillStyle='#93aaa0';ctx.fillRect(x*s+5,y*s+4,4,2)}
 [[22,4],[22,5],[21,6],[22,7],[22,8]].forEach(([x,y])=>{ctx.fillStyle='#b9b08c';ctx.fillRect(x*s+5,y*s+7,20,17);ctx.fillStyle='#d5ccaa';ctx.fillRect(x*s+7,y*s+8,15,4)});
 for(let y=0;y<14;y++)for(let x=0;x<26;x++){
  const edge=x===0||x===25||y===0||y===13;const cluster=(x<3&&y<9)||(x>8&&x<15&&y<3)||(x>2&&x<5&&y>2&&y<8)||(x>18&&x<22&&y<3)||(x>8&&x<12&&y>11);
  if((edge||cluster)&&!isPath(x,y)&&rand(x,y,9)>.28){drawTree(x*s,y*s,rand(x,y,7))}
 }
 ctx.fillStyle='#654d39';ctx.fillRect(7*s,4*s,72,17);ctx.fillStyle='#a17c51';ctx.fillRect(7*s+3,4*s+3,65,6);ctx.fillStyle='#d3c28f';ctx.fillRect(17*s+6,3*s+4,20,22);ctx.fillStyle='#64785a';ctx.fillRect(17*s+3,3*s,26,6);ctx.fillRect(17*s+8,2*s+9,4,8);ctx.fillRect(17*s+20,2*s+9,4,8);ctx.fillStyle='#e7d9a8';ctx.fillRect(17*s+13,3*s+10,5,8);
 for(let i=0;i<25;i++){let x=(rand(i,9,13)*26)|0,y=(rand(i,4,17)*14)|0;if(!isPath(x,y)&&!grassAt(x,y)){ctx.fillStyle=['#e6d9aa','#d9c2a8','#d7d1ad'][i%3];ctx.fillRect(x*s+rand(i,y)*26,y*s+rand(x,i)*26,3,3)}}
 drawPlayer(state.x*s+16,state.y*s+18);
 $('#coords').textContent=String(state.x).padStart(2,'0')+', '+String(state.y).padStart(2,'0');
}
function drawTree(x,y,r){ctx.fillStyle='#354c3c';ctx.fillRect(x+11,y+17,10,14);ctx.fillStyle=r>.52?'#49644a':'#506a4b';ctx.beginPath();ctx.ellipse(x+16,y+12,17,14,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=r>.52?'#60794e':'#647c51';ctx.beginPath();ctx.ellipse(x+11,y+7,10,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#81905a';ctx.fillRect(x+7,y+6,3,3)}
function drawPlayer(x,y){ctx.fillStyle='#273d30';ctx.beginPath();ctx.ellipse(x,y+12,9,4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d6ac7d';ctx.fillRect(x-5,y-7,10,11);ctx.fillStyle='#7d5441';ctx.fillRect(x-7,y-10,14,5);ctx.fillStyle='#4c684e';ctx.fillRect(x-7,y+3,14,10);ctx.fillStyle='#dfd3b2';ctx.fillRect(x-3,y-3,2,2);ctx.fillRect(x+2,y-3,2,2);ctx.fillStyle='#695443';ctx.fillRect(x-6,y+12,4,3);ctx.fillRect(x+2,y+12,4,3)}
function svgCreature(name){const c=species[name]||species.Mossjaw;let body='';
 if(c.shape==='moss')body=`<ellipse cx="50" cy="69" rx="33" ry="25" fill="${c.color}"/><path d="M22 61Q7 48 18 32Q28 42 32 51M69 51Q77 29 91 28Q88 46 79 60" fill="${c.dark}"/><path d="M23 51Q18 20 38 25Q45 7 59 23Q81 13 79 43L71 54" fill="${c.light}"/><path d="M24 37Q37 44 43 31M58 31Q68 40 77 32" fill="none" stroke="${c.dark}" stroke-width="5"/><ellipse cx="39" cy="67" rx="3" ry="4" fill="#25352e"/><ellipse cx="62" cy="67" rx="3" ry="4" fill="#25352e"/><path d="M45 79Q51 84 57 78" stroke="${c.dark}" stroke-width="3" fill="none"/>`;
 if(c.shape==='ghost')body=`<path d="M22 79Q12 28 37 19Q65 9 78 31Q88 50 76 81L64 73L53 83L42 73L30 83Z" fill="${c.color}"/><path d="M31 46Q43 30 55 43Q64 31 74 45" fill="none" stroke="${c.light}" stroke-width="8"/><ellipse cx="40" cy="56" rx="4" ry="6" fill="#363451"/><ellipse cx="63" cy="56" rx="4" ry="6" fill="#363451"/><path d="M47 67Q52 72 57 67" stroke="${c.dark}" stroke-width="3" fill="none"/><circle cx="28" cy="28" r="5" fill="${c.light}"/>`;
 if(c.shape==='deer')body=`<ellipse cx="52" cy="65" rx="29" ry="23" fill="${c.color}"/><path d="M69 55Q74 34 65 28Q58 22 47 30L41 40Q54 40 57 51Z" fill="${c.light}"/><path d="M47 30L40 10M40 17L29 10M40 17L48 7M65 30L72 10M72 17L83 9M72 17L65 6" stroke="${c.dark}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M31 75L28 91M65 77L69 91" stroke="${c.dark}" stroke-width="7"/><ellipse cx="64" cy="35" rx="2.5" ry="3" fill="#302b26"/><path d="M75 41L84 45L74 49" fill="${c.dark}"/>`;
 if(c.shape==='moth')body=`<path d="M49 53Q22 12 11 31Q6 51 39 69Q18 78 24 92Q39 91 51 69Q70 95 84 85Q87 67 62 61Q92 49 81 30Q68 16 53 53Z" fill="${c.color}"/><path d="M46 51Q22 26 18 38Q21 54 43 62M57 55Q77 28 78 42Q75 55 59 64M46 71Q33 78 31 84M59 72Q69 82 78 82" stroke="${c.light}" stroke-width="5" fill="none"/><ellipse cx="52" cy="62" rx="8" ry="22" fill="${c.dark}"/><path d="M48 43Q41 29 35 32M56 43Q63 29 69 32" stroke="${c.dark}" stroke-width="3" fill="none"/>`;
 if(c.shape==='bird')body=`<path d="M21 57Q31 26 63 36Q77 39 86 31Q81 47 68 51Q72 73 47 82Q25 81 21 57Z" fill="${c.color}"/><path d="M36 58Q50 42 68 51Q56 74 35 72" fill="${c.light}"/><path d="M79 42L94 48L78 51" fill="#d5b875"/><path d="M40 79L37 91M58 78L61 91" stroke="${c.dark}" stroke-width="4"/><circle cx="69" cy="43" r="3" fill="#222c2a"/><path d="M25 51Q14 39 12 52Q16 65 25 63" fill="${c.dark}"/>`;
 if(c.shape==='fish')body=`<path d="M20 53Q40 20 73 44L91 30L87 53L94 74L72 63Q41 87 20 57Z" fill="${c.color}"/><path d="M43 40Q51 28 59 41M48 67Q57 81 67 64" stroke="${c.light}" stroke-width="6" fill="none"/><path d="M34 47Q47 52 63 48" stroke="${c.dark}" stroke-width="3" fill="none"/><circle cx="71" cy="48" r="3" fill="#263435"/><path d="M30 50L17 43L18 60L31 57" fill="${c.light}"/>`;
 return `<svg viewBox="0 0 100 100" role="img" aria-label="${name}"><ellipse cx="50" cy="89" rx="33" ry="5" fill="#445638" opacity=".18"/>${body}</svg>`}
function token(name){const c=species[name]||species.Mossjaw;return `<span class="creature-token" style="background:${c.light}44">${svgCreature(name)}</span>`}
function addLog(text){state.log.unshift({text,time:'NOW'});state.log=state.log.slice(0,4);save();renderLog()}
function renderLog(){$('#log-list').innerHTML=state.log.length?state.log.slice(0,3).map(e=>`<div class="log-entry"><i class="log-dot"></i><span>${e.text}</span><span class="log-time">${e.time}</span></div>`).join(''):'<div class="empty-log">Your first discovery is waiting out there.</div>'}
function render(){drawWorld();$('#team-count').textContent=String(state.team.length).padStart(2,'0');$('#team-list').innerHTML=state.team.map((c,i)=>`<div class="team-creature" data-member="${i}" title="Select ${c.name}">${token(c.name)}<span class="creature-info"><b>${c.name}</b><small>${species[c.name].type} spirit · Lv. ${c.level}</small><span class="hp-mini"><i style="width:${100*c.hp/c.max}%"></i></span></span>${i===0?'<span class="active-mark">✦</span>':''}</div>`).join('');$('#charm-count').textContent='× '+state.charms;$('#tonic-count').textContent='× '+state.tonics;$('#day-count').textContent=String(state.day).padStart(2,'0');$('#research-count').textContent=String(state.seen.length).padStart(2,'0');$('#progress-fill').style.width=Math.min(100,state.seen.length/6*100)+'%';$('#research-copy').textContent=state.seen.length>=6?'The preserve has shared many of its secrets.':'One curious friend found. Keep exploring.';$('#sightings').textContent=`${Math.max(3,6-state.seen.length+1)} KNOWN SIGHTINGS`;renderLog();save()}
function showToast(msg){let t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2100)}
function move(dx,dy){if(battle)return;let nx=Math.max(1,Math.min(24,state.x+dx)),ny=Math.max(1,Math.min(12,state.y+dy));if((nx===7&&ny===4)||(nx>=17&&nx<=18&&ny===3))return;state.x=nx;state.y=ny;state.steps++;drawWorld();if(state.steps%35===0){state.day++;$('#day-count').textContent=String(state.day).padStart(2,'0')}
 if(grassAt(nx,ny)&&Math.random()<.20){let name=wildPool[Math.floor(Math.random()*wildPool.length)];startBattle(name)}else if(Math.random()<.14)showToast(['The fern fronds sway.','A far-off owl calls.','Something watches from the mist.'][Math.floor(Math.random()*3)]);save()}
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();const dirs={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};if(dirs[k]){e.preventDefault();move(...dirs[k])}});
document.querySelectorAll('.touch-pad button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();let d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[b.dataset.dir];move(...d)}));
$('#camp-button').onclick=()=>{if(battle)return;state.team.forEach(c=>c.hp=c.max);state.day++;addLog('Your companions rested at Fernwake camp.');render();showToast('Rested up. Your whole team is feeling well.')};
$('#tip-next').onclick=()=>{$('#tip-text').textContent=tips[++tipIndex%tips.length]};
$('#sound-button').onclick=e=>{e.currentTarget.textContent=e.currentTarget.textContent==='♫'?'♪':'♫';showToast('The forest hums softly.')};
$('#reset-button').onclick=()=>openInfo('Begin a new expedition?','This will release your collected cryptids and start a fresh field trip.','Start over',()=>{localStorage.removeItem('hollowwild-save');location.reload()});
$('#team-info').onclick=()=>openInfo('Your field team','Your first companion, Mossjaw, is an old friend of the forest. Cryptids you befriend join your team, and the first one leads the way. Visit camp to restore everyone.','Got it');
$('#manage-team').onclick=showRoster;
$('#team-list').onclick=e=>{let row=e.target.closest('[data-member]');if(!row||+row.dataset.member===0)return;let i=+row.dataset.member;[state.team[0],state.team[i]]=[state.team[i],state.team[0]];addLog(`${state.team[0].name} is now leading the expedition.`);render();showToast(`${state.team[0].name} takes the lead.`)};
function openInfo(title,text,button='Okay',action){const root=$('#modal-root');root.innerHTML=`<div class="modal-backdrop"><div class="info-modal"><span class="section-kicker">FIELD JOURNAL</span><h2>${title}</h2><p>${text}</p><button id="info-action">${button}</button></div></div>`;root.querySelector('.modal-backdrop').onclick=e=>{if(e.target===e.currentTarget)root.innerHTML=''};$('#info-action').onclick=()=>{root.innerHTML='';action?.()}}
function showRoster(){let root=$('#modal-root');root.innerHTML=`<div class="modal-backdrop"><div class="info-modal"><span class="section-kicker">YOUR COMPANIONS</span><h2>Manage field team</h2><p>Choose who takes the lead. Your companions grow stronger together.</p><div class="manage-roster">${state.team.map((c,i)=>`<div class="roster-row">${token(c.name)}<span><b>${c.name}</b><small>${species[c.name].type} spirit · Lv. ${c.level} · ${c.hp}/${c.max} spirit</small></span><button data-lead="${i}" ${i===0?'disabled':''}>${i===0?'LEAD':'LEAD'}</button></div>`).join('')}</div><button id="roster-close">Close</button></div></div>`;root.querySelector('.modal-backdrop').onclick=e=>{if(e.target===e.currentTarget)root.innerHTML=''};root.querySelector('#roster-close').onclick=()=>root.innerHTML='';root.querySelectorAll('[data-lead]').forEach(b=>b.onclick=()=>{let i=+b.dataset.lead;if(i){[state.team[0],state.team[i]]=[state.team[i],state.team[0]];addLog(`${state.team[0].name} is now leading the expedition.`);render();showRoster()}})}

function startBattle(name){
 if(battle||!species[name])return;
 const level=Math.max(1,Math.min(8,1+Math.floor(state.day/3)+Math.floor(Math.random()*2)));
 const max=24+level*5;
 battle={name,level,max,hp:max,message:`A wild ${name} appeared in the fernwake!`};
 renderBattle();
}
function renderBattle(){
 if(!battle)return;
 const active=state.team[0];
 const root=$('#modal-root');
 const enemy=species[battle.name];
 root.innerHTML=`<div class="modal-backdrop"><section class="battle-modal" role="dialog" aria-modal="true" aria-label="Cryptid encounter">
  <div class="battle-head"><div><p class="eyebrow">A WILD SIGHTING</p><h2>Something stirs nearby</h2></div><button class="close-modal" data-action="retreat" aria-label="Retreat">×</button></div>
  <div class="battle-field"><div class="battle-creature enemy"><div class="battle-nameplate"><b>${battle.name}</b><small>${enemy.type} spirit · Lv. ${battle.level}</small><div class="health-line"><i style="width:${Math.max(0,100*battle.hp/battle.max)}%"></i></div></div>${svgCreature(battle.name)}</div>
   <div class="battle-creature player"><div class="battle-nameplate"><b>${active.name}</b><small>${species[active.name].type} spirit · Lv. ${active.level}</small><div class="health-line"><i style="width:${Math.max(0,100*active.hp/active.max)}%"></i></div></div>${svgCreature(active.name)}</div></div>
  <div class="battle-message" aria-live="polite">${battle.message}</div>
  <div class="battle-actions"><button data-action="attack"><span class="action-symbol">✦</span><b>Use ${species[active.name].moves[0]}</b><small>A steady spirit strike</small></button><button data-action="charm" ${state.charms<=0?'disabled':''}><span class="action-symbol">✧</span><b>Willow charm</b><small>${state.charms} remaining · befriend</small></button><button data-action="tonic" ${state.tonics<=0||active.hp>=active.max?'disabled':''}><span class="action-symbol">✚</span><b>Herbal tonic</b><small>${state.tonics} remaining · restore 30</small></button><button data-action="retreat"><span class="action-symbol">↶</span><b>Slip away</b><small>Return to the trail</small></button></div>
  <div class="modal-foot"><span>FIELD ENCOUNTER</span><span>WILD SPIRIT · ${battle.name.toUpperCase()}</span></div>
 </section></div>`;
 root.querySelector('.modal-backdrop').onclick=e=>{if(e.target===e.currentTarget)retreatBattle()};
 root.querySelectorAll('[data-action]').forEach(button=>button.onclick=()=>battleAction(button.dataset.action));
}
function battleAction(action){
 if(!battle)return;
 const active=state.team[0];
 if(action==='retreat'){retreatBattle();return}
 if(action==='attack'){
  const damage=7+active.level*2+Math.floor(Math.random()*7);
  battle.hp=Math.max(0,battle.hp-damage);
  battle.message=`${active.name} used ${species[active.name].moves[0]} for ${damage} spirit damage.`;
  if(battle.hp===0){winBattle(false);return}
 }else if(action==='charm'){
  if(state.charms<=0)return;
  state.charms--;
  const chance=.24+.62*(1-battle.hp/battle.max);
  if(Math.random()<chance){winBattle(true);return}
  battle.message=`${battle.name} slipped free of the willow charm!`;
 }else if(action==='tonic'){
  if(state.tonics<=0||active.hp>=active.max)return;
  state.tonics--;
  const restored=Math.min(30,active.max-active.hp);
  active.hp+=restored;
  battle.message=`${active.name} recovered ${restored} spirit with the herbal tonic.`;
 }
 enemyTurn();
}
function enemyTurn(){
 if(!battle)return;
 const active=state.team[0];
 const damage=5+battle.level+Math.floor(Math.random()*5);
 active.hp=Math.max(0,active.hp-damage);
 if(active.hp>0){battle.message+=` ${battle.name} answered with a wild rustle (${damage} damage).`;renderBattle();save();return}
 const next=state.team.findIndex((c,i)=>i>0&&c.hp>0);
 if(next>=0){[state.team[0],state.team[next]]=[state.team[next],state.team[0]];battle.message=`${active.name} needs a rest. ${state.team[0].name} takes the lead!`;renderBattle();save();return}
 state.team.forEach(c=>c.hp=Math.max(1,Math.ceil(c.max*.35)));
 finishBattle(`${battle.name} wandered off while your team caught its breath.`);
}
function winBattle(captured){
 const name=battle.name;
 if(captured){
  if(!state.seen.includes(name))state.seen.push(name);
  const existing=state.team.find(c=>c.name===name);
  if(existing){existing.xp=(existing.xp||0)+10;existing.hp=Math.min(existing.max,existing.hp+8);}
  else{const level=battle.level;state.team.push({name,hp:Math.ceil((24+level*5)*.65),max:24+level*5,level,xp:0});}
  state.log.unshift({text:`${name} joined your field team.`,time:'NOW'});
  finishBattle(`${name} trusted you and joined the expedition!`);
 }else{
  const active=state.team[0];active.xp=(active.xp||0)+8;
  if(active.xp>=active.level*12){active.xp-=active.level*12;active.level++;active.max+=4;active.hp=Math.min(active.max,active.hp+12);}
  state.defeated=(state.defeated||0)+1;
  state.log.unshift({text:`Your team befriended a wild ${name}.`,time:'NOW'});
  finishBattle(`${name} retreated into the mist. Your team learned from the encounter.`);
 }
}
function finishBattle(message){
 battle=null;$('#modal-root').innerHTML='';state.log=state.log.slice(0,4);save();render();showToast(message);
}
function retreatBattle(){if(!battle)return;const name=battle.name;battle=null;$('#modal-root').innerHTML='';render();showToast(`${name} slipped back into the Hollowwild.`);save()}
render();

(() => {
  const heroes = [
    { id:'kael', name:'카엘', initials:'K', role:'검의 맹세', className:'검사', rarity:'전설', element:'화염', color:'#b68b5b', hair:'#49382e', hp:142, attack:31, speed:92, story:'왕국이 무너지던 밤, 마지막 왕관을 지켜낸 젊은 기사. 꺼져가는 불씨를 되살리기 위해 북부로 향한다.', passive:'불굴의 맹세 · 체력이 30% 아래로 떨어지면 방어력이 상승한다.', skills:[{name:'파쇄 참격',desc:'적 하나에게 공격력의 170% 피해를 준다.',type:'strike',cooldown:2,glyph:'⚔'},{name:'불꽃 가르기',desc:'모든 적에게 공격력의 70% 피해를 준다.',type:'cleave',cooldown:3,glyph:'✦'}]},
    { id:'mira', name:'미라', initials:'M', role:'서리 마도사', className:'마도사', rarity:'영웅', element:'냉기', color:'#759eb7', hair:'#28333c', hp:98, attack:24, speed:86, story:'북쪽 설원에서 고대 정령의 목소리를 듣는 마도사. 잿빛 군단의 불길을 얼려 길을 연다.', passive:'서리의 지혜 · 스킬 사용 후 다음 공격의 피해가 증가한다.', skills:[{name:'서리 폭발',desc:'모든 적에게 공격력의 78% 마법 피해를 준다.',type:'frost',cooldown:3,glyph:'✧'},{name:'빙결 창',desc:'적 하나에게 공격력의 155% 피해를 준다.',type:'iceLance',cooldown:2,glyph:'❄'}]},
    { id:'brann', name:'브란', initials:'B', role:'철벽의 방패', className:'수호자', rarity:'영웅', element:'대지', color:'#8e9a78', hair:'#493f32', hp:178, attack:21, speed:72, story:'왕도 수비대의 늙은 방패병. 수많은 전투에서 동료를 지켜낸 경험이 있다.', passive:'수호자의 의지 · 전투 시작 시 아군 전체의 생명력이 소량 증가한다.', skills:[{name:'철벽 진형',desc:'아군 전체가 피해 22를 흡수하는 보호막을 얻는다.',type:'guard',cooldown:3,glyph:'⬡'},{name:'방패 강타',desc:'적 하나에게 공격력의 135% 피해를 준다.',type:'shieldBash',cooldown:2,glyph:'▰'}]},
    { id:'sera', name:'세라', initials:'S', role:'새벽의 빛', className:'치유사', rarity:'영웅', element:'빛', color:'#c5a46c', hair:'#78634c', hp:108, attack:20, speed:80, story:'폐허가 된 예배당에서 생존자들을 치료해 온 사제. 작은 빛이라도 모이면 밤을 물리칠 수 있다고 믿는다.', passive:'새벽의 기도 · 라운드가 끝날 때마다 가장 약한 아군을 조금 회복한다.', skills:[{name:'별빛 치유',desc:'체력이 가장 낮은 아군의 생명력을 28% 회복한다.',type:'heal',cooldown:3,glyph:'✦'},{name:'새벽의 은총',desc:'아군 전체의 생명력을 14% 회복한다.',type:'healAll',cooldown:4,glyph:'☼'}]},
    { id:'lio', name:'리오', initials:'L', role:'황혼의 궁수', className:'궁수', rarity:'희귀', element:'바람', color:'#9e7b70', hair:'#342f31', hp:112, attack:29, speed:101, story:'경계 숲의 길을 누구보다 잘 아는 정찰꾼. 빠른 화살로 적의 빈틈을 놓치지 않는다.', passive:'바람의 눈 · 전투에서 가장 먼저 행동할 확률이 높다.', skills:[{name:'관통 사격',desc:'적 하나를 꿰뚫어 공격력의 155% 피해를 준다.',type:'pierce',cooldown:2,glyph:'➶'},{name:'화살비',desc:'모든 적에게 공격력의 62% 피해를 준다.',type:'volley',cooldown:3,glyph:'⇣'}]}
  ];

  const baseWaves = [
    [
      {id:'gnoll',name:'잿빛 약탈자',initials:'G',role:'약탈자',color:'#875e4c',hair:'#423832',hp:82,attack:17,speed:79},
      {id:'hound',name:'그을린 사냥개',initials:'H',role:'사냥개',color:'#93664a',hair:'#43322b',hp:69,attack:15,speed:88},
      {id:'shaman',name:'재의 주술사',initials:'A',role:'주술사',color:'#8a6c69',hair:'#393336',hp:74,attack:19,speed:76}
    ],
    [
      {id:'brute',name:'협곡의 파수꾼',initials:'P',role:'파수꾼',color:'#93674e',hair:'#40332e',hp:112,attack:21,speed:70},
      {id:'stalker',name:'잿빛 추적자',initials:'S',role:'추적자',color:'#997150',hair:'#342e2a',hp:79,attack:19,speed:96},
      {id:'captain',name:'초소의 망령',initials:'W',role:'망령',color:'#786b73',hair:'#302c35',hp:100,attack:22,speed:84}
    ]
  ];
  const enemySets = {
    gold:[[{id:'mimic',name:'황금 상자 정령',initials:'M',role:'보물 수호자',color:'#a58445',hair:'#4a3d2b',hp:115,attack:18,speed:72},{id:'coinbat',name:'동전박쥐',initials:'C',role:'수호수',color:'#8f7550',hair:'#403629',hp:70,attack:14,speed:91},{id:'vault',name:'금고 파수병',initials:'V',role:'파수병',color:'#887356',hair:'#3c3630',hp:92,attack:17,speed:77}]],
    experience:[[{id:'scribe',name:'망각의 서기관',initials:'S',role:'고대 수호자',color:'#657f9d',hair:'#313949',hp:112,attack:18,speed:88},{id:'wisp',name:'기억의 불꽃',initials:'W',role:'정령',color:'#718ca1',hair:'#303946',hp:74,attack:15,speed:96},{id:'warden',name:'시간의 감시자',initials:'T',role:'감시자',color:'#6c7783',hair:'#30343a',hp:96,attack:19,speed:75}]],
    relic:[[{id:'rootguard',name:'뿌리 수호자',initials:'R',role:'정령 수호자',color:'#718262',hair:'#394536',hp:120,attack:19,speed:70},{id:'thorn',name:'가시 정령',initials:'T',role:'정령',color:'#82956b',hair:'#404c36',hp:75,attack:15,speed:92},{id:'stone',name:'깨어난 석상',initials:'S',role:'석상',color:'#88877b',hair:'#41413d',hp:95,attack:20,speed:68}]],
    arena:[[{id:'rival1',name:'붉은 매의 기사',initials:'R',role:'검투사',color:'#a25f55',hair:'#49312f',hp:100,attack:20,speed:92},{id:'rival2',name:'푸른 달의 마도사',initials:'M',role:'마도사',color:'#6989a0',hair:'#303844',hp:86,attack:19,speed:86},{id:'rival3',name:'철벽의 결투가',initials:'D',role:'수호자',color:'#829078',hair:'#394133',hp:130,attack:17,speed:72}]],
    tower:[[{id:'towerguard',name:'봉인의 파수꾼',initials:'G',role:'탑의 수호자',color:'#7f6f85',hair:'#302b3a',hp:135,attack:20,speed:80},{id:'shade',name:'탑의 그림자',initials:'S',role:'그림자',color:'#765f70',hair:'#2b2631',hp:95,attack:18,speed:96},{id:'sentinel',name:'고대 감시병',initials:'A',role:'감시병',color:'#858272',hair:'#3b3932',hp:115,attack:22,speed:74}]]
  };
  const modeInfo = {
    adventure:{screen:'adventure',eyebrow:'ADVENTURE · CHAPTER 01',title:'잿빛 협곡',subtitle:'잿빛 관문',stage:'STAGE 1-2',objective:'초소를 되찾아라',copy:'협곡을 점거한 잿빛 군단을 물리치고 북부 관문을 확보한다.',reward:120},
    gold:{screen:'dungeon',eyebrow:'DAILY DUNGEON · GOLD',title:'황금의 방',subtitle:'상단 보물고',stage:'DAILY · GOLD',objective:'보물 수호자를 돌파하라',copy:'황금의 방을 지키는 정령들을 물리치고 골드를 확보한다.',reward:100},
    experience:{screen:'dungeon',eyebrow:'DAILY DUNGEON · EXP',title:'경험의 전당',subtitle:'기억의 회랑',stage:'DAILY · EXP',objective:'고대 수호자를 물리쳐라',copy:'잊힌 기록을 지키는 수호자들을 쓰러뜨려라.',reward:70},
    relic:{screen:'dungeon',eyebrow:'DAILY DUNGEON · RELIC',title:'정령의 제단',subtitle:'뿌리의 성소',stage:'DAILY · RELIC',objective:'제단의 정령을 잠재워라',copy:'깨어난 정령 수호자를 물리치고 강화 재료를 획득한다.',reward:60},
    arena:{screen:'arena',eyebrow:'ARENA · SEASON 01',title:'결투장',subtitle:'붉은 매의 기사단',stage:'PVP · MATCH',objective:'상대 진형을 무너뜨려라',copy:'상대 영웅단을 격파하고 결투 점수를 획득한다.',reward:25},
    tower:{screen:'tower',eyebrow:'ENDLESS CHALLENGE',title:'무한의 탑',subtitle:'봉인의 파수꾼',stage:'INFINITE SPIRE',objective:'현재 층의 수호자를 쓰러뜨려라',copy:'층을 지키는 수호자를 쓰러뜨리고 다음 층으로 올라가자.',reward:80}
  };
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const els = {
    heroFormation:$('#hero-formation'),enemyFormation:$('#enemy-formation'),roster:$('#party-roster'),initiative:$('#initiative-list'),waveLabel:$('#wave-label'),waveTotal:$('#wave-total'),round:$('#round-count'),alive:$('#alive-count'),activeName:$('#active-name'),activeRole:$('#active-role'),turnHint:$('#turn-hint'),attack:$('#attack-button'),skills:[$('#skill-button-1'),$('#skill-button-2')],pass:$('#pass-button'),targetHint:$('#target-hint'),battleLog:$('#battle-log'),auto:$('#auto-button'),speed:$('#speed-button'),reset:$('#reset-button'),banner:$('#battle-banner'),overlay:$('#result-overlay'),resultEyebrow:$('#result-eyebrow'),resultTitle:$('#result-title'),resultCopy:$('#result-copy'),resultRewards:$('#result-rewards'),resultButton:$('#result-button'),objectiveDefeat:$('#objective-defeat'),objectiveProgress:$('#objective-progress'),gold:$('#gold-count'),crystals:$('#crystal-count'),stamina:$('#stamina-count')
  };
  let state;
  let activeScreen='lobby';
  let currentFilter='all';
  let selectedHero='kael';
  let selectedStage='1-2';
  let autoTimer=null;
  let speedIndex=0;
  const speeds=[1,2];

  function readSave(){try{return JSON.parse(localStorage.getItem('ashen-crown-save')||'{}')}catch{return {}}}
  function save(){localStorage.setItem('ashen-crown-save',JSON.stringify({gold:state.gold,crystals:state.crystals,stamina:state.stamina,clears:state.clears,towerFloor:state.towerFloor,arenaPoints:state.arenaPoints,arenaAttempts:state.arenaAttempts}))}
  function createBattleState(mode){
    const saved=readSave();
    const waves=mode==='adventure'?baseWaves:(enemySets[mode]||baseWaves);
    const floor=Number.isFinite(saved.towerFloor)?saved.towerFloor:1;
    return {mode,returnScreen:modeInfo[mode].screen,party:heroes.map(h=>({...h,hp:h.hp,maxHp:h.hp,shield:0,cooldowns:[0,0],team:'ally'})),enemies:waves.map(w=>w.map(e=>({...e,maxHp:e.hp,shield:0,team:'enemy'}))),wave:0,round:1,order:[],orderIndex:0,current:null,targetId:null,auto:false,ended:false,waveClears:0,log:[],gold:Number.isFinite(saved.gold)?saved.gold:240,crystals:Number.isFinite(saved.crystals)?saved.crystals:35,stamina:Number.isFinite(saved.stamina)?saved.stamina:18,clears:Number.isFinite(saved.clears)?saved.clears:0,towerFloor:floor,arenaPoints:Number.isFinite(saved.arenaPoints)?saved.arenaPoints:860,arenaAttempts:Number.isFinite(saved.arenaAttempts)?saved.arenaAttempts:5};
  }
  function setScreen(name){
    if(name==='battle') return;
    activeScreen=name;
    $$('.game-screen').forEach(screen=>screen.classList.toggle('active',screen.id===`screen-${name}`));
    $$('.bottom-nav-item').forEach(item=>item.classList.toggle('active',item.dataset.screen===name));
    if(name==='heroes') renderCodex();
    if(name==='lobby') renderLobby();
    updateModePanels();
  }
  function renderLobby(){
    $('#lobby-formation').innerHTML=heroes.map(h=>`<div class="formation-hero" style="--unit-accent:${h.color};--unit-hair:${h.hair}"><span class="mini-portrait"><b>${h.initials}</b></span><small>${h.name}</small><i class="formation-star">✦</i></div>`).join('');
    $('#lobby-hero-count').textContent=`${heroes.length}명의 영웅`;
    $('#power-score').textContent=heroes.reduce((n,h)=>n+h.hp*10+h.attack*12+h.speed*3,0).toLocaleString('ko-KR');
  }
  function updateModePanels(){
    $('#gold-count').textContent=state.gold.toLocaleString('ko-KR');
    $('#crystal-count').textContent=state.crystals;
    $('#stamina-count').textContent=state.stamina;
    $('#arena-points').textContent=state.arenaPoints;
    $('#arena-attempts').textContent=state.arenaAttempts;
    $('#tower-record').textContent=`${Math.max(1,state.towerFloor-1)}층`;
    $('#tower-floor-label').innerHTML=`${state.towerFloor}<span>F</span>`;
    $('#tower-challenge-title').textContent=`${state.towerFloor}층 · ${state.towerFloor%5===0?'잿빛 군주':'봉인의 파수꾼'}`;
    $('#tower-reward').textContent=`골드 ${80+state.towerFloor*5} · 탑의 파편 ${5+Math.floor(state.towerFloor/3)}`;
    $('#adventure-team').innerHTML=heroes.map(h=>`<span style="--unit-accent:${h.color}">${h.initials}</span>`).join('');
    updateBattleHeading();
  }
  function updateBattleHeading(){
    if(!state)return;
    const info=modeInfo[state.mode]||modeInfo.adventure;
    const floor=state.towerFloor;
    $('#battle-mode-eyebrow').textContent=info.eyebrow;
    $('#battle-page-title').innerHTML=`${info.title} <span>${state.mode==='tower'?'THE INFINITE SPIRE':state.mode==='adventure'?'ASHEN GORGE':'BATTLE MODE'}</span>`;
    $('#battle-stage-label').textContent=state.mode==='tower'?`${floor}층 · ${floor%5===0?'잿빛 군주':'봉인의 파수꾼'}`:`${info.stage} · ${info.subtitle}`;
    $('#battle-stage-chip').textContent=state.mode==='tower'?`FLOOR ${floor}`:info.stage;
    $('#battle-stage-subtitle').textContent=state.mode==='tower'?info.subtitle:info.subtitle;
    $('#objective-title').textContent=info.objective;
    $('#objective-copy').textContent=info.copy;
    $('#battle-reward-preview').textContent=`+${info.reward} 골드`;
  }
  function avatarMarkup(){return '<span class="unit-shadow"></span><span class="unit-aura"></span><span class="unit-cape"></span><span class="unit-cloak"></span><span class="unit-face"></span><span class="unit-hair"></span><span class="unit-shoulder"></span><span class="unit-weapon"></span>'}
  function renderUnit(unit,enemy){
    const current=state.current?.id===unit.id&&unit.hp>0;
    const target=enemy&&state.targetId===unit.id&&unit.hp>0;
    const pct=Math.max(0,unit.hp/unit.maxHp*100);
    return `<div class="unit ${enemy?'monster':'ally'} ${current?'active-turn':''} ${target?'selected':''} ${unit.hp<=0?'down':''}" data-unit="${unit.id}" style="--unit-accent:${unit.color};--unit-hair:${unit.hair||'#44342c'}" role="button" tabindex="${unit.hp>0?'0':'-1'}" aria-label="${unit.name} 체력 ${Math.max(0,unit.hp)} / ${unit.maxHp}"><span class="unit-tag">${unit.role}</span><span class="unit-hp"><i style="width:${pct}%"></i></span><span class="unit-art">${avatarMarkup()}</span><span class="unit-identity"><span class="unit-name">${unit.name}</span><span class="unit-level">${enemy?'LV. 3':'LV. 5'}</span></span>${target?'<span class="unit-target">▼</span>':''}</div>`;
  }
  function renderArena(){
    els.heroFormation.innerHTML=state.party.map(unit=>renderUnit(unit,false)).join('');
    els.enemyFormation.innerHTML=state.enemies[state.wave].map(unit=>renderUnit(unit,true)).join('');
    els.waveLabel.textContent=`WAVE ${state.wave+1}`;els.waveTotal.textContent=state.enemies.length;els.round.textContent=state.round;els.alive.textContent=state.party.filter(u=>u.hp>0).length;
    const defeated=state.waveClears;els.objectiveProgress.textContent=`${defeated} / ${state.enemies.length}`;els.objectiveDefeat.textContent=defeated>=state.enemies.length?'✓':'○';els.objectiveDefeat.classList.toggle('done',defeated>=state.enemies.length);
    $$('.enemy-formation .unit').forEach(node=>{node.onclick=()=>selectTarget(node.dataset.unit);node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectTarget(node.dataset.unit)}}});
  }
  function renderRoster(){
    els.roster.innerHTML=state.party.map(unit=>`<div class="party-card ${unit.hp<=0?'dead':''} ${state.current?.id===unit.id?'is-active':''}" style="--unit-accent:${unit.color};--unit-hair:${unit.hair}" title="${unit.name} · ${Math.max(0,unit.hp)} / ${unit.maxHp} HP"><span class="mini-portrait"><b>${unit.initials}</b></span><span class="party-name">${unit.name}</span><span class="party-hp"><i style="width:${Math.max(0,unit.hp/unit.maxHp*100)}%"></i></span></div>`).join('');
  }
  function renderInitiative(){
    const upcoming=state.order.slice(state.orderIndex).filter(x=>x.hp>0).slice(0,9);
    els.initiative.innerHTML=upcoming.length?upcoming.map((u,i)=>`<span class="initiative-token ${u.team==='enemy'?'enemy-token':'ally-token'} ${i===0?'current-token':''}" title="${u.name}">${u.initials}</span>${i<upcoming.length-1?'<span class="initiative-arrow">›</span>':''}`).join(''):'<span class="initiative-token current-token">·</span>';
  }
  function renderCommands(){
    const unit=state.current;const canAct=Boolean(unit&&unit.team==='ally'&&!state.ended&&!state.auto);
    const hero=unit?.team==='ally'?unit:null;
    $('#active-name').textContent=unit?unit.name:(state.ended?'전투 종료':'전투 준비');
    $('#active-role').textContent=unit?(unit.role||unit.className):'—';
    $('#turn-hint').textContent=!unit?'다음 행동':unit.team==='ally'?'행동할 영웅':'적 행동 중';
    els.attack.disabled=!canAct;els.pass.disabled=!canAct;
    els.skills.forEach((button,index)=>{
      const skill=hero?.skills[index];const cooldown=hero?.cooldowns[index]||0;
      button.querySelector('.command-text strong').textContent=skill?.name||`스킬 ${index+1}`;
      button.querySelector('.command-text small').textContent=skill?.desc||'아군 차례에 스킬을 선택해';
      button.querySelector('.skill-glyph').textContent=skill?.glyph||'✧';
      button.querySelector('.skill-cooldown').textContent=cooldown>0?`${cooldown} R`:'';
      button.disabled=!canAct||!skill||cooldown>0;
    });
    if(!unit)els.targetHint.textContent='전투를 준비하고 있어.';
    else if(unit.team==='enemy')els.targetHint.textContent=`${unit.name}의 행동을 기다리는 중.`;
    else if(hero?.skills[0].type==='heal')els.targetHint.textContent='회복 스킬은 가장 약한 아군에게 자동으로 향해.';
    else if(['guard','healAll'].includes(hero?.skills[0].type))els.targetHint.textContent='아군 전체에게 적용되는 스킬이야.';
    else els.targetHint.textContent=state.targetId?'선택한 적을 공격해.':'공격할 적을 눌러 대상을 선택해.';
  }
  function renderLog(){els.battleLog.innerHTML=state.log.length?state.log.slice(0,12).map(entry=>`<div class="log-entry ${entry.enemy?'enemy-entry':''}"><span class="log-time">${entry.time}</span><span>${entry.html}</span></div>`).join(''):'<div class="log-empty">전투가 시작되면 기록이 여기에 표시돼.</div>'}
  function render(){renderArena();renderRoster();renderInitiative();renderCommands();renderLog();updateModePanels()}
  function renderCodex(){
    const list=currentFilter==='all'?heroes:heroes.filter(hero=>hero.rarity===currentFilter);
    $('#hero-grid').innerHTML=list.map(hero=>`<button class="hero-codex-card ${hero.id===selectedHero?'selected':''}" data-hero="${hero.id}" style="--unit-accent:${hero.color};--unit-hair:${hero.hair}" type="button"><span class="codex-portrait"><i></i><b>${hero.initials}</b><em>${hero.element}</em></span><span class="codex-card-info"><small class="rarity rarity-${hero.rarity}">${hero.rarity} · ${hero.className}</small><strong>${hero.name}</strong><span>Lv. 5 <i>★ ★ ★</i></span></span><span class="owned-check">✓</span></button>`).join('');
    const hero=heroes.find(h=>h.id===selectedHero)||heroes[0];
    $('#hero-detail').innerHTML=`<div class="detail-hero-art" style="--unit-accent:${hero.color};--unit-hair:${hero.hair}"><div class="detail-halo"></div><div class="detail-cape"></div><div class="detail-body"></div><div class="detail-head"></div><div class="detail-hair"></div><span class="detail-initial">${hero.initials}</span></div><div class="detail-heading"><span class="rarity rarity-${hero.rarity}">${hero.rarity} · ${hero.element} 속성</span><h2>${hero.name}</h2><p>${hero.role}</p></div><div class="hero-story">${hero.story}</div><div class="hero-stats"><div><small>생명력</small><b>${hero.hp}</b></div><div><small>공격력</small><b>${hero.attack}</b></div><div><small>속공</small><b>${hero.speed}</b></div></div><div class="hero-skill-list"><div class="skill-list-title"><span>전투 스킬</span><small>스킬 설명</small></div>${hero.skills.map((skill,i)=>`<article class="hero-skill-card"><span class="skill-icon">${skill.glyph}</span><div><small>액티브 스킬 ${i+1} · 재사용 ${skill.cooldown}라운드</small><strong>${skill.name}</strong><p>${skill.desc}</p></div></article>`).join('')}<article class="hero-skill-card passive-skill"><span class="skill-icon">◇</span><div><small>고유 지속 효과</small><strong>${hero.passive.split(' · ')[0]}</strong><p>${hero.passive.split(' · ')[1]}</p></div></article></div><button class="formation-toggle" type="button" disabled>✓ 현재 출전 팀</button>`;
  }
  function selectTarget(id){const enemy=state.enemies[state.wave].find(u=>u.id===id&&u.hp>0);if(!enemy||state.ended)return;state.targetId=id;render()}
  function showBanner(text){$('#battle-banner').innerHTML=`<span>${text}</span>`;$('#battle-banner').classList.remove('show');void $('#battle-banner').offsetWidth;$('#battle-banner').classList.add('show')}
  function log(message,enemy=false){const now=new Date();state.log.unshift({time:`${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`,html:message,enemy});renderLog()}
  function floatNumber(unit,text,heal=false){const node=document.querySelector(`.unit[data-unit="${unit.id}"]`);if(!node)return;const number=document.createElement('span');number.className=`floating-number ${heal?'heal-number':''}`;number.textContent=text;number.style.left='50%';number.style.top='35%';node.appendChild(number);setTimeout(()=>number.remove(),900)}
  function damage(target,amount){let remaining=amount;if(target.shield>0){const absorbed=Math.min(target.shield,remaining);target.shield-=absorbed;remaining-=absorbed;if(absorbed>0)log(`<strong>${target.name}</strong>의 보호막이 <span class="damage">${absorbed}</span> 피해를 막았다.`)}const dealt=Math.min(target.hp,remaining);target.hp=Math.max(0,target.hp-remaining);floatNumber(target,`-${dealt}`);if(target.hp<=0)log(`<strong>${target.name}</strong>이(가) 전투 불능이 됐다.`,target.team==='enemy');return dealt}
  function livingEnemies(){return state.enemies[state.wave].filter(u=>u.hp>0)}
  function livingParty(){return state.party.filter(u=>u.hp>0)}
  function pickTarget(list,id){return list.find(u=>u.id===id&&u.hp>0)||list[0]}
  function animateUnit(id,flash=false){const node=document.querySelector(`.unit[data-unit="${id}"]`);if(!node)return;if(flash)node.classList.add('battle-flash');else node.animate([{transform:'translateY(0)'},{transform:'translateY(-13px)'},{transform:'translateY(0)'}],{duration:300,easing:'ease-out'});setTimeout(()=>node.classList.remove('battle-flash'),400)}
  function playerBasicAttack(){const actor=state.current;if(!actor||actor.team!=='ally'||state.ended)return;const target=pickTarget(livingEnemies(),state.targetId);if(!target)return;const amount=Math.round(actor.attack*(.88+Math.random()*.22));log(`<strong>${actor.name}</strong>의 기본 공격! <strong>${target.name}</strong>에게 <span class="damage">${amount}</span> 피해.`);damage(target,amount);animateUnit(target.id);finishAction(actor)}
  function useSkill(slot){const actor=state.current;if(!actor||actor.team!=='ally'||state.ended||actor.cooldowns[slot]>0)return;const skill=actor.skills[slot];const enemies=livingEnemies();const allies=livingParty();const one=()=>pickTarget(enemies,state.targetId);const applyHit=(target,multiplier)=>{const amount=Math.round(actor.attack*multiplier);damage(target,amount);animateUnit(target.id)};
    switch(skill.type){
      case 'strike':case 'iceLance':case 'shieldBash':case 'pierce':{const target=one();if(!target)return;const ratio={strike:1.72,iceLance:1.55,shieldBash:1.35,pierce:1.55}[skill.type];log(`<strong>${actor.name}</strong>의 <strong>${skill.name}</strong>! <strong>${target.name}</strong>에게 강한 피해.`);applyHit(target,ratio);break}
      case 'frost':case 'cleave':case 'volley':{const ratio={frost:.78,cleave:.7,volley:.62}[skill.type];log(`<strong>${actor.name}</strong>의 <strong>${skill.name}</strong>! 적 전체를 공격한다.`);enemies.forEach(target=>applyHit(target,ratio));break}
      case 'guard':{const shield=22;allies.forEach(ally=>ally.shield=Math.max(ally.shield,shield));log(`<strong>${actor.name}</strong>의 <strong>${skill.name}</strong>! 아군 전체가 보호막 ${shield}를 얻었다.`);break}
      case 'heal':{const target=allies.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];const amount=Math.min(Math.round(target.maxHp*.28),target.maxHp-target.hp);if(amount>0){target.hp+=amount;floatNumber(target,`+${amount}`,true)}log(`<strong>${actor.name}</strong>의 <strong>${skill.name}</strong>! <strong>${target.name}</strong>의 생명력을 <span class="heal">${amount}</span> 회복.`);break}
      case 'healAll':{let total=0;allies.forEach(ally=>{const amount=Math.min(Math.round(ally.maxHp*.14),ally.maxHp-ally.hp);ally.hp+=amount;total+=amount;if(amount)floatNumber(ally,`+${amount}`,true)});log(`<strong>${actor.name}</strong>의 <strong>${skill.name}</strong>! 아군 전체의 생명력을 회복한다.`);break}
    }
    actor.cooldowns[slot]=skill.cooldown;finishAction(actor)
  }
  function enemyAction(){const actor=state.current;if(!actor||actor.team!=='enemy'||state.ended)return;const target=livingParty().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(!target)return;const amount=Math.max(6,Math.round(actor.attack*(.78+Math.random()*.35)));log(`<strong>${actor.name}</strong>의 공격! <strong>${target.name}</strong>이(가) <span class="damage">${amount}</span> 피해를 받았다.`,true);damage(target,amount);animateUnit(target.id,true);finishAction(actor)}
  function formOrder(){state.order=[...state.party.filter(u=>u.hp>0).map(u=>({...u,team:'ally',refId:u.id})),...state.enemies[state.wave].filter(u=>u.hp>0).map(u=>({...u,team:'enemy',refId:u.id}))].sort((a,b)=>b.speed-a.speed);state.orderIndex=0;state.current=state.order[0]?resolveActor(state.order[0]):null}
  function resolveActor(snapshot){return snapshot.team==='ally'?state.party.find(u=>u.id===snapshot.refId):state.enemies[state.wave].find(u=>u.id===snapshot.refId)}
  function startBattle(mode){stopAuto();state=createBattleState(mode);if(mode!=='arena')state.stamina=Math.max(0,state.stamina-1);if(mode==='arena')state.arenaAttempts=Math.max(0,state.arenaAttempts-1);if(mode==='tower'&&state.towerFloor%5===0){state.enemies[0][0].name='잿빛 군주';state.enemies[0][0].hp*=1.5;state.enemies[0][0].maxHp=state.enemies[0][0].hp}state.targetId=state.enemies[0].find(u=>u.hp>0)?.id||null;formOrder();updateBattleHeading();$$('.game-screen').forEach(screen=>screen.classList.toggle('active',screen.id==='screen-battle'));activeScreen='battle';render();showBanner('전투 개시');log(`${modeInfo[mode].title}에 입장했다. <strong>행동 순서</strong>를 확인해.`);save();if(state.current?.team==='enemy')scheduleAutoEnemy()}
  function finishAction(actor){const prevWave=state.wave;if(checkEnd())return;if(state.wave!==prevWave){if(state.current?.team==='enemy')scheduleAutoEnemy();else if(state.auto&&state.current?.team==='ally')scheduleAutoPlayer();return}const idx=state.order.findIndex(u=>u.team===actor.team&&u.refId===actor.id);if(idx>=state.orderIndex)state.orderIndex=idx+1;state.current=null;while(state.orderIndex<state.order.length){const next=resolveActor(state.order[state.orderIndex]);if(next&&next.hp>0){state.current=next;break}state.orderIndex++}if(!state.current){state.round++;[...state.party,...state.enemies[state.wave]].forEach(unit=>{unit.cooldowns?.forEach((value,index)=>{if(value>0)unit.cooldowns[index]--})});formOrder();log(`라운드 ${state.round} 시작.`)}state.targetId=livingEnemies()[0]?.id||null;render();if(state.current?.team==='enemy')scheduleAutoEnemy();else if(state.auto&&state.current?.team==='ally')scheduleAutoPlayer()}
  function checkEnd(){if(livingEnemies().length===0){state.waveClears++;if(state.wave+1>=state.enemies.length){finishBattle(true);return true}state.wave++;state.round=1;state.party.forEach(h=>h.hp=Math.min(h.maxHp,h.hp+Math.round(h.maxHp*.1)));state.targetId=livingEnemies()[0]?.id||null;formOrder();render();showBanner('다음 전투가 시작된다');return false}if(livingParty().length===0){finishBattle(false);return true}return false}
  function finishBattle(victory){state.ended=true;stopAuto();if(victory){const info=modeInfo[state.mode];state.gold+=info.reward;state.clears++;if(state.mode==='arena')state.arenaPoints+=32;if(state.mode==='tower')state.towerFloor++;save();els.resultEyebrow.textContent='VICTORY';els.resultTitle.textContent=state.mode==='tower'?'층을 돌파했다':state.mode==='arena'?'결투 승리':'전투 승리';els.resultCopy.textContent=state.mode==='tower'?`${state.towerFloor-1}층을 돌파했다. 다음 층에 도전하자.`:'영웅들이 전장을 지켜냈어.';els.resultRewards.innerHTML=`<span class="reward-pill">✦ +${info.reward} 골드</span>${state.mode==='arena'?'<span class="reward-pill">VS +32 결투 점수</span>':''}${state.mode==='tower'?'<span class="reward-pill">⬡ 탑의 파편</span>':''}`;els.resultButton.innerHTML=state.mode==='tower'?'다음 층 확인 <span>→</span>':'계속하기 <span>→</span>'}else{els.resultEyebrow.textContent='DEFEAT';els.resultTitle.textContent='전투에서 패배했다';els.resultCopy.textContent='영웅을 정비하고 다시 도전해보자.';els.resultRewards.innerHTML='<span class="reward-pill">다시 도전할 수 있어</span>';els.resultButton.innerHTML='돌아가기 <span>→</span>'}els.overlay.hidden=false;render()}
  function scheduleAutoEnemy(){if(state.ended)return;if(autoTimer)clearTimeout(autoTimer);autoTimer=setTimeout(()=>{autoTimer=null;if(!state.ended&&state.current?.team==='enemy')enemyAction()},550/speeds[speedIndex])}
  function autoPlayerAction(){const actor=state.current;if(!actor||actor.team!=='ally'||state.ended||!state.auto)return;const ready=actor.cooldowns.findIndex(cd=>cd===0);if(ready>=0&&actor.skills[ready].type==='heal'&&livingParty().every(a=>a.hp===a.maxHp)){playerBasicAttack();return}if(ready>=0&&(actor.skills[ready].type==='guard'&&state.round===1||actor.skills[ready].type==='heal'&&livingParty().some(a=>a.hp/a.maxHp<.72)||['frost','cleave','volley'].includes(actor.skills[ready].type)&&livingEnemies().length>1||Math.random()<.35)){useSkill(ready);return}playerBasicAttack()}
  function scheduleAutoPlayer(){if(!state.auto||state.ended)return;if(autoTimer)clearTimeout(autoTimer);autoTimer=setTimeout(()=>{autoTimer=null;if(state.auto&&state.current?.team==='ally')autoPlayerAction()},520/speeds[speedIndex])}
  function startAuto(){if(state.ended)return;state.auto=true;els.auto.classList.add('active');els.auto.setAttribute('aria-pressed','true');renderCommands();if(state.current?.team==='ally')scheduleAutoPlayer();else if(state.current?.team==='enemy')scheduleAutoEnemy()}
  function stopAuto(){if(state)state.auto=false;if(els.auto){els.auto.classList.remove('active');els.auto.setAttribute('aria-pressed','false')}if(autoTimer)clearTimeout(autoTimer);autoTimer=null}

  document.addEventListener('click',event=>{
    const screenButton=event.target.closest('[data-screen]');if(screenButton){setScreen(screenButton.dataset.screen);return}
    const battleButton=event.target.closest('[data-start-battle]');if(battleButton){startBattle(battleButton.dataset.startBattle);return}
    const stage=event.target.closest('.stage-node[data-stage]');if(stage&&!stage.classList.contains('locked')){selectedStage=stage.dataset.stage;$$('.stage-node').forEach(n=>n.classList.toggle('current',n===stage));$('#selected-stage-label').textContent=`STAGE ${selectedStage}`;$('#selected-stage-name').textContent=stage.querySelector('em').textContent;$('#battle-stage-label').textContent=`STAGE ${selectedStage} · ${stage.querySelector('em').textContent}`;return}
    const heroCard=event.target.closest('[data-hero]');if(heroCard){selectedHero=heroCard.dataset.hero;renderCodex();return}
    const filter=event.target.closest('[data-rarity]');if(filter){currentFilter=filter.dataset.rarity;$$('.filter-chip').forEach(x=>x.classList.toggle('active',x===filter));renderCodex()}
  });
  els.attack.addEventListener('click',playerBasicAttack);
  els.skills.forEach((button,index)=>button.addEventListener('click',()=>useSkill(index)));
  els.pass.addEventListener('click',()=>{if(state.current?.team==='ally'){log(`<strong>${state.current.name}</strong>이(가) 행동을 넘겼다.`);finishAction(state.current)}});
  els.auto.addEventListener('click',()=>state.auto?stopAuto():startAuto());
  els.speed.addEventListener('click',()=>{speedIndex=(speedIndex+1)%speeds.length;els.speed.textContent=`×${speeds[speedIndex]}`});
  els.reset.addEventListener('click',()=>startBattle(state.mode));
  $('#battle-back').addEventListener('click',()=>{stopAuto();setScreen(state.returnScreen)});
  els.resultButton.addEventListener('click',()=>{els.overlay.hidden=true;setScreen(state.returnScreen)});
  $('#refresh-opponents').addEventListener('click',event=>{event.currentTarget.textContent='상대 갱신 완료 ✓';setTimeout(()=>event.currentTarget.textContent='상대 갱신 ↻',1200)});
  document.addEventListener('keydown',event=>{if(activeScreen!=='battle')return;if(event.key.toLowerCase()==='a'&&!els.attack.disabled)playerBasicAttack();if(event.key==='1'&&!els.skills[0].disabled)useSkill(0);if(event.key==='2'&&!els.skills[1].disabled)useSkill(1)});
  state=createBattleState('adventure');
  renderLobby();renderCodex();updateModePanels();
})();

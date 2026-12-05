(() => {
  const heroes = [
    { id: 'kael', name: '카엘', initials: 'K', role: '검의 맹세', className: '검사', color: '#b68b5b', hair: '#49382e', hp: 142, maxHp: 142, attack: 31, speed: 92, skillName: '파쇄 참격', skillDescription: '적 하나에게 강한 피해', skillType: 'strike', cooldown: 0, skillCooldown: 2, glyph: '⚔' },
    { id: 'mira', name: '미라', initials: 'M', role: '서리 마도사', className: '마도사', color: '#759eb7', hair: '#28333c', hp: 98, maxHp: 98, attack: 24, speed: 86, skillName: '서리 폭발', skillDescription: '모든 적에게 마법 피해', skillType: 'frost', cooldown: 0, skillCooldown: 3, glyph: '✧' },
    { id: 'brann', name: '브란', initials: 'B', role: '철벽의 방패', className: '수호자', color: '#8e9a78', hair: '#493f32', hp: 178, maxHp: 178, attack: 21, speed: 72, skillName: '철벽 진형', skillDescription: '아군 전체에 보호막', skillType: 'guard', cooldown: 0, skillCooldown: 3, glyph: '⬡' },
    { id: 'sera', name: '세라', initials: 'S', role: '새벽의 빛', className: '치유사', color: '#c5a46c', hair: '#78634c', hp: 108, maxHp: 108, attack: 20, speed: 80, skillName: '별빛 치유', skillDescription: '체력이 낮은 아군을 회복', skillType: 'heal', cooldown: 0, skillCooldown: 3, glyph: '✦' },
    { id: 'lio', name: '리오', initials: 'L', role: '황혼의 궁수', className: '궁수', color: '#9e7b70', hair: '#342f31', hp: 112, maxHp: 112, attack: 29, speed: 101, skillName: '관통 사격', skillDescription: '적 하나를 꿰뚫어 공격', skillType: 'pierce', cooldown: 0, skillCooldown: 2, glyph: '➶' }
  ];
  const enemyWaves = [
    [
      { id: 'gnoll', name: '잿빛 약탈자', initials: 'G', role: '약탈자', color: '#875e4c', hair: '#423832', hp: 82, maxHp: 82, attack: 17, speed: 79 },
      { id: 'hound', name: '그을린 사냥개', initials: 'H', role: '사냥개', color: '#93664a', hair: '#43322b', hp: 69, maxHp: 69, attack: 15, speed: 88 },
      { id: 'shaman', name: '재의 주술사', initials: 'A', role: '주술사', color: '#8a6c69', hair: '#393336', hp: 74, maxHp: 74, attack: 19, speed: 76 }
    ],
    [
      { id: 'brute', name: '협곡의 파수꾼', initials: 'P', role: '파수꾼', color: '#93674e', hair: '#40332e', hp: 112, maxHp: 112, attack: 21, speed: 70 },
      { id: 'stalker', name: '잿빛 추적자', initials: 'S', role: '추적자', color: '#997150', hair: '#342e2a', hp: 79, maxHp: 79, attack: 19, speed: 96 },
      { id: 'captain', name: '초소의 망령', initials: 'W', role: '망령', color: '#786b73', hair: '#302c35', hp: 100, maxHp: 100, attack: 22, speed: 84 }
    ]
  ];
  const $ = (selector) => document.querySelector(selector);
  const els = {
    heroFormation: $('#hero-formation'), enemyFormation: $('#enemy-formation'), roster: $('#party-roster'), initiative: $('#initiative-list'),
    waveLabel: $('#wave-label'), round: $('#round-count'), alive: $('#alive-count'), activeName: $('#active-name'), activeRole: $('#active-role'),
    turnHint: $('#turn-hint'), attack: $('#attack-button'), skill: $('#skill-button'), skillName: $('#skill-name'), skillDescription: $('#skill-description'),
    skillGlyph: $('#skill-glyph'), skillCooldown: $('#skill-cooldown'), pass: $('#pass-button'), targetHint: $('#target-hint'), battleLog: $('#battle-log'),
    auto: $('#auto-button'), speed: $('#speed-button'), reset: $('#reset-button'), banner: $('#battle-banner'), overlay: $('#result-overlay'),
    resultEyebrow: $('#result-eyebrow'), resultTitle: $('#result-title'), resultCopy: $('#result-copy'), resultRewards: $('#result-rewards'), resultButton: $('#result-button'),
    objectiveDefeat: $('#objective-defeat'), objectiveProgress: $('#objective-progress'), gold: $('#gold-count')
  };
  let state;
  let autoTimer = null;
  let speedIndex = 0;
  const speeds = [1, 2];

  const getSaved = () => {
    try { return JSON.parse(localStorage.getItem('ashen-crown-save') || '{}'); }
    catch { return {}; }
  };
  const save = () => localStorage.setItem('ashen-crown-save', JSON.stringify({ gold: state.gold, clears: state.clears }));

  function makeState() {
    const saved = getSaved();
    return {
      party: heroes.map(hero => ({ ...hero, hp: hero.maxHp, shield: 0 })),
      enemies: enemyWaves[0].map(enemy => ({ ...enemy })),
      wave: 0, round: 1, order: [], orderIndex: 0, current: null, targetId: null, auto: false, ended: false,
      waveClears: 0, gold: Number.isFinite(saved.gold) ? saved.gold : 240, clears: Number.isFinite(saved.clears) ? saved.clears : 0,
      log: [], playerActionPending: false
    };
  }

  function avatarMarkup(unit, enemy = false) {
    const accent = unit.color;
    const hair = unit.hair || '#44342c';
    return `<span class="unit-shadow"></span><span class="unit-aura"></span><span class="unit-cape"></span><span class="unit-cloak"></span><span class="unit-face"></span><span class="unit-hair"></span><span class="unit-shoulder"></span><span class="unit-weapon"></span>`;
  }

  function renderUnit(unit, enemy, index) {
    const isCurrent = state.current?.id === unit.id && unit.hp > 0;
    const isTarget = enemy && state.targetId === unit.id && unit.hp > 0;
    const pct = Math.max(0, unit.hp / unit.maxHp * 100);
    return `<div class="unit ${enemy ? 'monster' : 'ally'} ${isCurrent ? 'active-turn' : ''} ${isTarget ? 'selected' : ''} ${unit.hp <= 0 ? 'down' : ''}" data-unit="${unit.id}" style="--unit-accent:${unit.color};--unit-hair:${unit.hair || '#44342c'}" role="button" tabindex="${unit.hp > 0 ? '0' : '-1'}" aria-label="${unit.name} 체력 ${Math.max(0, unit.hp)} / ${unit.maxHp}">
      <span class="unit-tag">${unit.role}</span><span class="unit-hp"><i style="width:${pct}%"></i></span><span class="unit-art">${avatarMarkup(unit, enemy)}</span>
      <span class="unit-identity"><span class="unit-name">${unit.name}</span><span class="unit-level">${enemy ? 'LV. 3' : 'LV. 5'}</span></span>${isTarget ? '<span class="unit-target">▼</span>' : ''}
    </div>`;
  }

  function renderArena() {
    els.heroFormation.innerHTML = state.party.map((unit, i) => renderUnit(unit, false, i)).join('');
    els.enemyFormation.innerHTML = state.enemies.map((unit, i) => renderUnit(unit, true, i)).join('');
    els.waveLabel.textContent = `WAVE ${state.wave + 1}`;
    els.round.textContent = state.round;
    els.alive.textContent = state.party.filter(unit => unit.hp > 0).length;
    const defeated = state.waveClears;
    els.objectiveProgress.textContent = `${defeated} / 2`;
    els.objectiveDefeat.textContent = defeated >= 2 ? '✓' : '○';
    els.objectiveDefeat.classList.toggle('done', defeated >= 2);
    bindUnitClicks();
  }

  function renderRoster() {
    els.roster.innerHTML = state.party.map(unit => {
      const pct = Math.max(0, unit.hp / unit.maxHp * 100);
      const active = state.current?.id === unit.id;
      return `<div class="party-card ${unit.hp <= 0 ? 'dead' : ''} ${active ? 'is-active' : ''}" style="--unit-accent:${unit.color};--unit-hair:${unit.hair}" title="${unit.name} · ${Math.max(0, unit.hp)} / ${unit.maxHp} HP">
        <span class="mini-portrait"><b>${unit.initials}</b></span><span class="party-name">${unit.name}</span><span class="party-hp"><i style="width:${pct}%"></i></span>
      </div>`;
    }).join('');
  }

  function renderInitiative() {
    const living = state.order.slice(state.orderIndex).filter(unit => unit.hp > 0);
    const upcoming = living.slice(0, 9);
    els.initiative.innerHTML = upcoming.length ? upcoming.map((unit, i) => `<span class="initiative-token ${unit.team === 'enemy' ? 'enemy-token' : 'ally-token'} ${i === 0 ? 'current-token' : ''}" title="${unit.name}">${unit.initials}</span>${i < upcoming.length - 1 ? '<span class="initiative-arrow">›</span>' : ''}`).join('') : '<span class="initiative-token current-token">·</span>';
  }

  function renderCommands() {
    const unit = state.current;
    const canAct = Boolean(unit && unit.team === 'ally' && !state.ended && !state.auto);
    const controlledUnit = unit?.team === 'ally' ? state.party.find(hero => hero.id === unit.id) : null;
    els.activeName.textContent = unit ? unit.name : (state.ended ? '전투 종료' : '전투 준비');
    els.activeRole.textContent = unit ? (unit.role || unit.className) : '—';
    els.turnHint.textContent = !unit ? '다음 행동' : unit.team === 'ally' ? '행동할 영웅' : '적 행동 중';
    const skillReady = controlledUnit && controlledUnit.cooldown <= 0;
    els.skillName.textContent = controlledUnit?.skillName || '영웅 스킬';
    els.skillDescription.textContent = controlledUnit?.skillDescription || '아군 차례에 스킬을 선택해';
    els.skillGlyph.textContent = controlledUnit?.glyph || '✧';
    els.skillCooldown.textContent = controlledUnit && controlledUnit.cooldown > 0 ? `${controlledUnit.cooldown} R` : '';
    els.attack.disabled = !canAct;
    els.skill.disabled = !canAct || !skillReady;
    els.pass.disabled = !canAct;
    if (!unit) els.targetHint.textContent = '전투를 준비하고 있어.';
    else if (unit.team === 'enemy') els.targetHint.textContent = `${unit.name}의 행동을 기다리는 중.`;
    else if (controlledUnit?.skillType === 'heal') els.targetHint.textContent = '별빛 치유는 가장 약한 아군에게 자동으로 향해.';
    else if (controlledUnit?.skillType === 'guard' || controlledUnit?.skillType === 'frost') els.targetHint.textContent = '이 스킬은 전장을 넓게 휩쓸어.';
    else els.targetHint.textContent = state.targetId ? '선택한 적을 공격해.' : '공격할 적을 눌러 대상을 선택해.';
  }

  function renderLog() {
    els.battleLog.innerHTML = state.log.length ? state.log.slice(0, 12).map(entry => `<div class="log-entry ${entry.enemy ? 'enemy-entry' : ''}"><span class="log-time">${entry.time}</span><span>${entry.html}</span></div>`).join('') : '<div class="log-empty">전투가 시작되면 기록이 여기에 표시돼.</div>';
  }

  function render() {
    renderArena(); renderRoster(); renderInitiative(); renderCommands(); renderLog();
    els.gold.textContent = state.gold.toLocaleString('ko-KR');
  }

  function bindUnitClicks() {
    document.querySelectorAll('.enemy-formation .unit').forEach(node => {
      node.onclick = () => selectTarget(node.dataset.unit);
      node.onkeydown = (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectTarget(node.dataset.unit); } };
    });
  }

  function selectTarget(id) {
    const enemy = state.enemies.find(unit => unit.id === id && unit.hp > 0);
    if (!enemy || state.ended) return;
    state.targetId = id;
    render();
  }

  function showBanner(text) {
    els.banner.innerHTML = `<span>${text}</span>`;
    els.banner.classList.remove('show');
    void els.banner.offsetWidth;
    els.banner.classList.add('show');
  }

  function log(message, enemy = false) {
    const date = new Date();
    state.log.unshift({ time: `${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`, html: message, enemy });
    renderLog();
  }

  function floatNumber(unit, text, heal = false) {
    const selector = `.unit[data-unit="${unit.id}"]`;
    const node = document.querySelector(selector);
    if (!node) return;
    const number = document.createElement('span');
    number.className = `floating-number ${heal ? 'heal-number' : ''}`;
    number.textContent = text;
    number.style.left = '50%'; number.style.top = '35%';
    node.appendChild(number);
    window.setTimeout(() => number.remove(), 900);
  }

  function damage(target, amount, attacker) {
    let remaining = amount;
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, remaining);
      target.shield -= absorbed;
      remaining -= absorbed;
      if (absorbed > 0) log(`<strong>${target.name}</strong>의 보호막이 <span class="damage">${absorbed}</span> 피해를 막았다.`);
    }
    const dealt = Math.min(target.hp, remaining);
    target.hp = Math.max(0, target.hp - remaining);
    floatNumber(target, `-${dealt}`);
    if (target.hp <= 0) log(`<strong>${target.name}</strong>이(가) 전투 불능이 됐다.`, target.team === 'enemy');
    return dealt;
  }

  function currentLivingEnemies() { return state.enemies.filter(unit => unit.hp > 0); }
  function currentLivingParty() { return state.party.filter(unit => unit.hp > 0); }
  function pickTarget(list, id) { return list.find(unit => unit.id === id && unit.hp > 0) || list[0]; }

  function playerBasicAttack() {
    const actor = state.current;
    if (!actor || actor.team !== 'ally' || state.ended) return;
    const target = pickTarget(currentLivingEnemies(), state.targetId);
    if (!target) return;
    const amount = Math.round(actor.attack * (0.88 + Math.random() * 0.22));
    log(`<strong>${actor.name}</strong>의 기본 공격! <strong>${target.name}</strong>에게 <span class="damage">${amount}</span> 피해.`);
    damage(target, amount, actor);
    animateUnit(target.id);
    finishAction(actor);
  }

  function useSkill() {
    const actor = state.current;
    if (!actor || actor.team !== 'ally' || actor.cooldown > 0 || state.ended) return;
    const livingEnemies = currentLivingEnemies();
    const livingParty = currentLivingParty();
    let targets = [];
    let logLine = '';
    switch (actor.skillType) {
      case 'strike': {
        const target = pickTarget(livingEnemies, state.targetId);
        if (!target) return;
        const amount = Math.round(actor.attack * 1.72);
        logLine = `<strong>${actor.name}</strong>의 <strong>${actor.skillName}</strong>! <strong>${target.name}</strong>에게 <span class="damage">${amount}</span> 피해.`;
        log(logLine); damage(target, amount, actor); animateUnit(target.id); break;
      }
      case 'pierce': {
        const target = pickTarget(livingEnemies, state.targetId);
        if (!target) return;
        const amount = Math.round(actor.attack * 1.55);
        log(`<strong>${actor.name}</strong>의 <strong>${actor.skillName}</strong>! <strong>${target.name}</strong>에게 <span class="damage">${amount}</span> 피해.`);
        damage(target, amount, actor); animateUnit(target.id); break;
      }
      case 'frost': {
        targets = livingEnemies;
        log(`<strong>${actor.name}</strong>의 <strong>${actor.skillName}</strong>! 적 전체에게 냉기를 퍼뜨린다.`);
        targets.forEach(target => { const amount = Math.round(actor.attack * .78); damage(target, amount, actor); animateUnit(target.id); }); break;
      }
      case 'guard': {
        const shield = 22;
        livingParty.forEach(ally => { ally.shield = Math.max(ally.shield, shield); });
        log(`<strong>${actor.name}</strong>의 <strong>${actor.skillName}</strong>! 아군 전체가 보호막 ${shield}를 얻었다.`);
        break;
      }
      case 'heal': {
        const target = livingParty.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (!target || target.hp >= target.maxHp) {
          log(`<strong>${actor.name}</strong>의 <strong>${actor.skillName}</strong>! 모두 건강해 회복을 아꼈다.`);
        } else {
          const amount = Math.min(Math.round(target.maxHp * .28), target.maxHp - target.hp);
          target.hp += amount; floatNumber(target, `+${amount}`, true);
          log(`<strong>${actor.name}</strong>의 <strong>${actor.skillName}</strong>! <strong>${target.name}</strong>의 체력을 <span class="heal">${amount}</span> 회복.`);
        }
        break;
      }
    }
    actor.cooldown = actor.skillCooldown;
    finishAction(actor);
  }

  function enemyAction() {
    const actor = state.current;
    if (!actor || actor.team !== 'enemy' || state.ended) return;
    const target = currentLivingParty().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (!target) return;
    const amount = Math.max(6, Math.round(actor.attack * (.78 + Math.random() * .35)));
    log(`<strong>${actor.name}</strong>의 공격! <strong>${target.name}</strong>이(가) <span class="damage">${amount}</span> 피해를 받았다.`, true);
    damage(target, amount, actor); animateUnit(target.id, true);
    finishAction(actor);
  }

  function animateUnit(id, flash = false) {
    const node = document.querySelector(`.unit[data-unit="${id}"]`);
    if (!node) return;
    if (flash) node.classList.add('battle-flash');
    else node.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-13px)' }, { transform: 'translateY(0)' }], { duration: 300, easing: 'ease-out' });
    window.setTimeout(() => node.classList.remove('battle-flash'), 400);
  }

  function formOrder() {
    state.order = [
      ...state.party.filter(unit => unit.hp > 0).map(unit => ({ ...unit, team: 'ally', refId: unit.id })),
      ...state.enemies.filter(unit => unit.hp > 0).map(unit => ({ ...unit, team: 'enemy', refId: unit.id }))
    ].sort((a, b) => b.speed - a.speed);
    state.orderIndex = 0;
    state.current = state.order[0] ? resolveActor(state.order[0]) : null;
  }

  function resolveActor(snapshot) {
    return snapshot.team === 'ally' ? state.party.find(unit => unit.id === snapshot.refId) : state.enemies.find(unit => unit.id === snapshot.refId);
  }

  function beginBattle() {
    stopAuto();
    state = makeState();
    state.enemies = enemyWaves[0].map(enemy => ({ ...enemy, team: 'enemy' }));
    state.party.forEach(unit => { unit.team = 'ally'; });
    state.targetId = state.enemies.find(unit => unit.hp > 0)?.id || null;
    formOrder();
    render();
    showBanner('전투 개시');
    log('잿빛 협곡에 발을 들였다. <strong>행동 순서</strong>를 확인해.');
    if (state.current?.team === 'enemy') scheduleAutoEnemy();
  }

  function finishAction(actor) {
    const previousWave = state.wave;
    if (checkEnd()) { render(); return; }
    if (state.wave !== previousWave) {
      if (state.current?.team === 'enemy') scheduleAutoEnemy();
      else if (state.auto && state.current?.team === 'ally') scheduleAutoPlayer();
      return;
    }
    const actorSnapshotIndex = state.order.findIndex(unit => unit.team === actor.team && unit.refId === actor.id);
    if (actorSnapshotIndex >= state.orderIndex) state.orderIndex = actorSnapshotIndex + 1;
    state.current = null;
    while (state.orderIndex < state.order.length) {
      const next = resolveActor(state.order[state.orderIndex]);
      if (next && next.hp > 0) { state.current = next; break; }
      state.orderIndex += 1;
    }
    if (!state.current) {
      state.round += 1;
      [...state.party, ...state.enemies].forEach(unit => { if (unit.cooldown > 0) unit.cooldown -= 1; });
      formOrder();
      log(`라운드 ${state.round} 시작. 영웅들의 스킬이 재정비된다.`);
    }
    state.targetId = state.enemies.find(unit => unit.hp > 0)?.id || null;
    render();
    if (state.current?.team === 'enemy') scheduleAutoEnemy();
    else if (state.auto && state.current?.team === 'ally') scheduleAutoPlayer();
  }

  function checkEnd() {
    if (currentLivingEnemies().length === 0) {
      state.waveClears += 1;
      if (state.waveClears >= enemyWaves.length) {
        finishBattle(true); return true;
      }
      log('첫 무리를 물리쳤다. 협곡 안쪽에서 새로운 적이 다가온다.');
      state.wave = 1;
      state.round = 1;
      state.enemies = enemyWaves[1].map(enemy => ({ ...enemy, team: 'enemy' }));
      state.party.forEach(unit => { unit.hp = Math.min(unit.maxHp, unit.hp + Math.round(unit.maxHp * .1)); unit.team = 'ally'; });
      state.targetId = state.enemies[0].id;
      formOrder();
      render();
      showBanner('새로운 적이 나타났다');
      return false;
    }
    if (currentLivingParty().length === 0) { finishBattle(false); return true; }
    return false;
  }

  function finishBattle(victory) {
    state.ended = true;
    state.auto = false;
    stopAuto();
    if (victory) {
      state.gold += 120;
      state.clears += 1;
      save();
      els.resultEyebrow.textContent = 'VICTORY';
      els.resultTitle.textContent = '초소를 되찾았다';
      els.resultCopy.textContent = '협곡에 왕국의 깃발이 다시 올랐어.';
      els.resultRewards.innerHTML = '<span class="reward-pill">✦ +120 골드</span><span class="reward-pill">☼ 첫 승리</span>';
      els.resultButton.innerHTML = '다시 모험하기 <span>→</span>';
    } else {
      els.resultEyebrow.textContent = 'DEFEAT';
      els.resultTitle.textContent = '불씨를 지켜내지 못했다';
      els.resultCopy.textContent = '영웅을 정비하고 다시 도전해보자.';
      els.resultRewards.innerHTML = '<span class="reward-pill">다시 도전할 수 있어</span>';
      els.resultButton.innerHTML = '다시 도전하기 <span>→</span>';
    }
    els.overlay.hidden = false;
    render();
  }

  function scheduleAutoEnemy() {
    if (state.ended) return;
    if (autoTimer) window.clearTimeout(autoTimer);
    autoTimer = window.setTimeout(() => {
      autoTimer = null;
      if (!state.ended && state.current?.team === 'enemy') enemyAction();
    }, 550 / speeds[speedIndex]);
  }

  function autoPlayerAction() {
    const actor = state.current;
    if (!actor || actor.team !== 'ally' || state.ended || !state.auto) return;
    if (actor.cooldown <= 0 && ['frost', 'strike', 'pierce'].includes(actor.skillType) && currentLivingEnemies().length > 1) useSkill();
    else if (actor.cooldown <= 0 && actor.skillType === 'guard' && state.round === 1) useSkill();
    else if (actor.cooldown <= 0 && actor.skillType === 'heal' && currentLivingParty().some(ally => ally.hp / ally.maxHp < .72)) useSkill();
    else playerBasicAttack();
  }

  function scheduleAutoPlayer() {
    if (!state.auto || state.ended) return;
    if (autoTimer) window.clearTimeout(autoTimer);
    autoTimer = window.setTimeout(() => {
      autoTimer = null;
      if (state.auto && state.current?.team === 'ally') autoPlayerAction();
    }, 520 / speeds[speedIndex]);
  }

  function startAuto() {
    if (state.ended) return;
    state.auto = true;
    els.auto.classList.add('active');
    els.auto.setAttribute('aria-pressed', 'true');
    renderCommands();
    if (state.current?.team === 'ally') scheduleAutoPlayer();
    else if (state.current?.team === 'enemy') scheduleAutoEnemy();
  }

  function stopAuto() {
    if (state) state.auto = false;
    if (els.auto) { els.auto.classList.remove('active'); els.auto.setAttribute('aria-pressed', 'false'); }
    if (autoTimer) window.clearTimeout(autoTimer);
    autoTimer = null;
  }

  els.attack.addEventListener('click', playerBasicAttack);
  els.skill.addEventListener('click', useSkill);
  els.pass.addEventListener('click', () => { if (state.current?.team === 'ally') { log(`<strong>${state.current.name}</strong>이(가) 다음 기회를 기다린다.`); finishAction(state.current); } });
  els.auto.addEventListener('click', () => state.auto ? stopAuto() : startAuto());
  els.speed.addEventListener('click', () => { speedIndex = (speedIndex + 1) % speeds.length; els.speed.textContent = `×${speeds[speedIndex]}`; });
  els.reset.addEventListener('click', beginBattle);
  els.resultButton.addEventListener('click', () => { els.overlay.hidden = true; beginBattle(); });
  document.addEventListener('keydown', event => {
    if (event.key.toLowerCase() === 'a' && !els.attack.disabled) playerBasicAttack();
    if (event.key.toLowerCase() === 's' && !els.skill.disabled) useSkill();
  });
  beginBattle();
})();

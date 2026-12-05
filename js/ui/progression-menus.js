function statRowsHTML(includeCost){
  const s = player.stats;
  const cost = levelCost();
  const remain = player.echoes - cost;
  const wpnBonus = (player.weaponLevel * 8);
  let gemBonus = '';
  player.bloodGems.forEach((gem, i) => {
    if(gem) gemBonus += `<div class="stat-row"><span class="label">САМОЦВЕТ ${i+1}</span><span class="value">${gem.icon} ${gem.name}</span></div>`;
  });
  let html = `
    <div class="stat-row"><span class="label">УРОВЕНЬ</span><span class="value">${player.level}</span></div>
    <div class="stat-row"><span class="label">ДУШИ УМЕРШИХ</span><span class="value">${player.echoes}</span></div>
    <div class="stat-row"><span class="label">ПРОНИЦАТ.</span><span class="value">${player.insight}</span></div>
    <div class="stat-row"><span class="label">ОСКОЛКИ</span><span class="value">${player.bloodShards}</span></div>
    <div class="stat-row"><span class="label">ОРУЖИЕ</span><span class="value">+${player.weaponLevel} (+${wpnBonus}%)</span></div>
    <div class="stat-row"><span class="label">ПРОЧНОСТЬ</span><span class="value">${Math.round(player.weaponDurability)}%</span></div>
    <div class="stat-row"><span class="label">ЖИВУЧЕСТЬ</span><span class="value">${s.vig}</span></div>
    <div class="stat-row"><span class="label">ВЫНОСЛИВОСТЬ</span><span class="value">${s.end}</span></div>
    <div class="stat-row"><span class="label">СИЛА</span><span class="value">${s.str}</span></div>
    <div class="stat-row"><span class="label">МАСТЕРСТВО</span><span class="value">${s.skl}</span></div>
    <div class="stat-row"><span class="label">КРОВАВЫЙ</span><span class="value">${s.blt}</span></div>
    ${gemBonus}
  `;
  if(includeCost){
    const can = player.echoes >= cost;
    html += `
      <div class="stat-row cost-row"><span class="label">💰 СТОИМОСТЬ</span><span class="value ${can?'stat-affordable':'stat-unaffordable'}">${cost}</span></div>
      <div class="stat-row cost-row"><span class="label">➡ ОСТАНЕТСЯ</span><span class="value ${remain>=0?'stat-remaining':'stat-shortfall'}">${remain >= 0 ? remain : '— не хватает ' + (-remain)}</span></div>
    `;
  }
  return html;
}
function updateDreamUI(){
  $('dreamStats').innerHTML = statRowsHTML(true);
  const cost = levelCost();
  ['btnLevelVig','btnLevelEnd','btnLevelStr','btnLevelSkl','btnLevelBlt'].forEach(id=>{ $(id).disabled = player.echoes < cost; });
}
function updateStorageUI(){
  normalizeVialStorage();
  const carry=$('storageCarry'), stored=$('storageVials'), total=$('storageTotal');
  if(carry) carry.textContent=player.vials+' / '+MAX_VIAL_CARRY;
  if(stored) stored.textContent=player.storage.vials+' / '+MAX_VIAL_STORAGE;
  if(total) total.textContent=getTotalVials();
  const takeButtons=['btnTakeVial1','btnTakeVial5','btnTakeVialsAll'];
  takeButtons.forEach(id=>{const button=$(id);if(button)button.disabled=player.storage.vials<=0||player.vials>=MAX_VIAL_CARRY;});
  const storeButton=$('btnStoreVial1');
  if(storeButton)storeButton.disabled=player.vials<=0||player.storage.vials>=MAX_VIAL_STORAGE;
}
function openStorageMenu(){
  normalizeVialStorage();
  $('storageMenu').classList.add('active');
  updateStorageUI();
  sfx('menu');
}
function closeStorageMenu(){ $('storageMenu').classList.remove('active'); }
function transferVialsToInventory(amount){
  const moved=takeVialsFromStorage(amount);
  if(!moved) notify(player.vials>=MAX_VIAL_CARRY?'ИНВЕНТАРЬ ПОЛОН':'НА СКЛАДЕ НЕТ ФЛАКОНОВ');
  else notify('ЗАБРАНО СО СКЛАДА: '+moved+' ФЛАК.');
  updateStorageUI(); updateHUD(); SaveSystem.save(); sfx('pickup');
}
function transferVialToStorage(){
  const moved=storeVials(1);
  if(!moved) notify(player.storage.vials>=MAX_VIAL_STORAGE?'СКЛАД ПОЛОН':'В ИНВЕНТАРЕ НЕТ ФЛАКОНОВ');
  else notify('ПОЛОЖЕНО НА СКЛАД: 1 ФЛАК.');
  updateStorageUI(); updateHUD(); SaveSystem.save(); sfx('pickup');
}
function updateLanternUI(){
  $('lanternStats').innerHTML = statRowsHTML(true);
  const cost = levelCost();
  ['btnLantLevelVig','btnLantLevelEnd','btnLantLevelStr','btnLantLevelSkl','btnLantLevelBlt'].forEach(id=>{ $(id).disabled = player.echoes < cost; });
}
function levelCost(){ return Math.floor(500 + player.level*player.level*3); }
function levelUp(stat){
  const cost = levelCost();
  if(player.echoes < cost){ notify('НЕДОСТАТОЧНО ДУШ УМЕРШИХ'); return; }
  player.echoes -= cost;
  player.level++;
  player.stats[stat]++;
  if(stat==='vig'){ player.maxHp = 100+player.stats.vig*8; player.hp = player.maxHp; }
  else if(stat==='end'){ player.maxStamina = 100+player.stats.end*5; player.stamina = player.maxStamina; }
  else if(stat==='blt'){ player.maxBullets = 15 + player.stats.blt*2; player.bullets = player.maxBullets; }
  sfx('levelup');
  notify('УРОВЕНЬ '+player.level);
  updateDreamUI();
  updateLanternUI();
  updateHUD();
  SaveSystem.save();
}
function leaveDream(){
  $('dreamUI').classList.remove('active');
  $('controls').style.display = 'flex';
  $('gameHUD').style.display = 'block';
  $('toolHotbar').classList.add('show');
  loadLocation(currentLocation);
  updateHUD();
  startAmbient();
}

function openWeaponMenu(){ releaseDesktopPointerLock();$('weaponMenu').classList.add('active'); sfx('doll'); updateWeaponUI(); }
function closeWeaponMenu(){ $('weaponMenu').classList.remove('active'); }
function updateWeaponUI(){
  const lvl = player.weaponLevel;
  const wpnName = player.weaponMode === 1 ? 'ПИЛА-КОПЬЁ' : 'ПИЛА-ТЕСАК';
  $('weaponNameDisplay').innerHTML = wpnName + ' <span class="weapon-plus">+' + lvl + '</span>';
  $('weaponBarFill').style.width = (lvl / WEAPON_MAX_LEVEL * 100) + '%';
  $('weaponBarLabel').textContent = '+' + lvl + ' / +' + WEAPON_MAX_LEVEL;
  const dmgBonus = lvl * 8;
  const nextBonus = (lvl+1) * 8;
  const maxed = lvl >= WEAPON_MAX_LEVEL;
  const repairCost = weaponRepairCost();
  const damaged = player.weaponDurability < player.maxWeaponDurability;
  const canAffordRepair = damaged && player.echoes >= repairCost;
  const shardCost = maxed ? 0 : WEAPON_SHARD_COSTS[lvl];
  const can = !maxed && player.bloodShards >= shardCost;
  let html = `
    <div class="stat-row"><span class="label">УРОВЕНЬ ОРУЖИЯ</span><span class="value">+${lvl}</span></div>
    <div class="stat-row"><span class="label">БОНУС УРОНА</span><span class="value">+${dmgBonus}%</span></div>
    <div class="stat-row"><span class="label">ПРОЧНОСТЬ</span><span class="value ${damaged?'stat-damaged':'stat-affordable'}">${Math.round(player.weaponDurability)}%</span></div>
    <div class="stat-row"><span class="label">КРОВАВЫЕ ОСКОЛКИ</span><span class="value stat-shards">${player.bloodShards}</span></div>
  `;
  if(maxed){
    html += `<div class="stat-row cost-row"><span class="label">⭐ МАКСИМАЛЬНЫЙ УРОВЕНЬ</span><span class="value">+${WEAPON_MAX_LEVEL}</span></div>`;
  } else {
    html += `
      <div class="stat-row cost-row"><span class="label">💎 СТОИМОСТЬ</span><span class="value ${can?'stat-affordable':'stat-unaffordable'}">${shardCost} осколков</span></div>
      <div class="stat-row cost-row"><span class="label">➡ БОНУС ПОСЛЕ</span><span class="value">+${nextBonus}% <span class="stat-muted">(+8%)</span></span></div>
    `;
  }
  html += damaged
    ? `<div class="stat-row cost-row"><span class="label">⚒ РЕМОНТ</span><span class="value ${canAffordRepair?'stat-affordable':'stat-unaffordable'}">${repairCost} душ умерших</span></div>`
    : `<div class="stat-row cost-row"><span class="label">⚒ СОСТОЯНИЕ</span><span class="value stat-affordable">ПОЛНАЯ ПРОЧНОСТЬ</span></div>`;
  $('weaponStats').innerHTML = html;
  $('btnUpgradeWeapon').disabled = !can;
  $('btnRepairWeapon').disabled = !damaged;
  if(maxed) $('btnUpgradeWeapon').textContent = '⭐ МАКС. УРОВЕНЬ';
  else $('btnUpgradeWeapon').textContent = `⚒ УЛУЧШИТЬ (+${shardCost} 💎)`;
  $('btnRepairWeapon').textContent = damaged ? `⚒ ПОЧИНИТЬ (${repairCost} 💰)` : '✓ ПРОЧНОСТЬ ПОЛНАЯ';
}
function upgradeWeapon(){
  if(player.weaponLevel >= WEAPON_MAX_LEVEL){ notify('МАКСИМАЛЬНЫЙ УРОВЕНЬ'); return; }
  const cost = WEAPON_SHARD_COSTS[player.weaponLevel];
  if(player.bloodShards < cost){ notify('НУЖНО '+cost+' ОСКОЛКОВ'); return; }
  player.bloodShards -= cost;
  player.weaponLevel++;
  sfx('weaponup');
  notify('ОРУЖИЕ +'+player.weaponLevel);
  if(player.weaponLevel >= WEAPON_MAX_LEVEL) unlockAchievement('max_weapon');
  updateWeaponUI();
  updateHUD();
  SaveSystem.save();
}
function weaponRepairCost(){ return 100 + player.weaponLevel * 50; }
function repairWeapon(){
  if(player.weaponDurability >= player.maxWeaponDurability){ notify('ПРОЧНОСТЬ ПОЛНАЯ'); return; }
  const cost = weaponRepairCost();
  if(player.echoes < cost){ notify('НУЖНО '+cost+' ДУШ УМЕРШИХ'); return; }
  player.echoes -= cost;
  player.weaponDurability = player.maxWeaponDurability;
  sfx('weaponup');
  notify('ОРУЖИЕ ПОЛНОСТЬЮ ПОЧИНЕНО');
  updateWeaponUI();
  updateHUD();
  SaveSystem.save();
}
function openGemMenu(){ releaseDesktopPointerLock();$('gemMenu').classList.add('active'); sfx('gem'); updateGemUI(); }
function closeGemMenu(){ $('gemMenu').classList.remove('active'); }
function updateGemUI(){
  const slots = $('gemSlots'); slots.innerHTML = '';
  player.bloodGems.forEach((gem, i) => {
    const slot = document.createElement('div');
    slot.className = 'gem-slot' + (gem ? ' filled' : '');
    if(gem) { slot.innerHTML = `<div class="gem-icon">${gem.icon}</div>`; slot.title = gem.name; }
    slot.addEventListener('click', () => selectGemSlot(i));
    slots.appendChild(slot);
  });
  let html = `<div class="stat-row"><span class="label">ДОСТУПНЫЕ</span><span class="value">${player.availableGems.length}</span></div>`;
  player.availableGems.forEach(gem => {
    html += `<div class="stat-row"><span class="label">${gem.icon} ${gem.name}</span><span class="value" style="color:${gem.color}">${gem.desc}</span></div>`;
  });
  $('gemStats').innerHTML = html;
}
function selectGemSlot(slotIndex){
  if(player.availableGems.length === 0) { notify('НЕТ ДОСТУПНЫХ САМОЦВЕТОВ'); return; }
  const gem = player.availableGems[0];
  if(player.bloodGems[slotIndex]) player.availableGems.push(player.bloodGems[slotIndex]);
  player.bloodGems[slotIndex] = gem;
  player.availableGems.shift();
  sfx('gem');
  notify(`${gem.icon} ${gem.name} УСТАНОВЛЕН`);
  updateGemUI(); updateHUD();
  if(player.bloodGems.filter(g=>g).length === 3) unlockAchievement('collector');
  SaveSystem.save();
}
function openTeleportMenu(){
  if(window.devSandboxActive){notify('СЮЖЕТНЫЕ ПЕРЕХОДЫ ОТКЛЮЧЕНЫ В ТЕСТОВОЙ КАРТЕ');return;}
  releaseDesktopPointerLock();
  $('teleportMenu').classList.add('active');
  sfx('waystone');
  const list = $('teleportList'); list.innerHTML = '';
  LOCATIONS.forEach((name, i) => {
    const b = document.createElement('button');
    b.className = 'dream-action tp-btn';
    const unlocked = canEnterLocation(i);
    b.textContent = (unlocked ? '🕯 ' : '🔒 ') + name;
    if(i === currentLocation) b.style.borderColor = '#dd9a3a';
    b.disabled = !unlocked;
    b.addEventListener('click', () => {
      if(!canEnterLocation(i)){notify('СЮЖЕТНЫЙ ПУТЬ ЕЩЁ ЗАКРЫТ');return;}
      closeTeleportMenu();
      stageChoiceOpen = false;
      currentLocation = i;
      $('dreamUI').classList.remove('active');
      $('controls').style.display = 'flex';
      $('gameHUD').style.display = 'block';
      $('toolHotbar').classList.add('show');
      loadLocation(i);
      updateHUD();
      startAmbient();
      notify('ПЕРЕМЕЩЕНИЕ: ' + name);
    });
    list.appendChild(b);
  });
}
function closeTeleportMenu(){
  $('teleportMenu').classList.remove('active');
  if(stageChoiceOpen){ stageChoiceOpen=false; gameMode=GameMode.PLAYING; }
}
function openLanternMenu(){
  releaseDesktopPointerLock();
  $('lanternMenu').classList.add('active');
  updateLanternUI();
  sfx('lantern');
  if(nearbyLantern){
    player.respawnPoint = nearbyLantern.devRespawnPoint ? {...nearbyLantern.devRespawnPoint} : {
      x: nearbyLantern.mesh.position.x - 2.4,
      z: nearbyLantern.mesh.position.z - 1.0,
      y: nearbyLantern.mesh.position.y,
      floor: Math.abs(nearbyLantern.mesh.position.y-FLOOR_LEVELS[1])<FLOOR_HEIGHT/2?1:0,
      loc: currentLocation
    };
  }
  SaveSystem.save();
}
function closeLanternMenu(){ $('lanternMenu').classList.remove('active'); }
function teleportToDream(){ closeLanternMenu(); loadDream(); }

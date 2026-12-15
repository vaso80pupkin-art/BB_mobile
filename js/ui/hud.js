let fpsCounterLastTime=0;
let fpsCounterFrames=0;
function setFPSCounterEnabled(enabled){
  fpsCounterEnabled=!!enabled;
  fpsCounterLastTime=0;
  fpsCounterFrames=0;
  const counter=$('fpsCounter');
  if(!counter)return;
  counter.hidden=!fpsCounterEnabled;
  counter.setAttribute('aria-hidden',fpsCounterEnabled?'false':'true');
  if(!fpsCounterEnabled)counter.textContent='FPS —';
}
function updateFPSCounter(now=performance.now()){
  if(!fpsCounterEnabled)return;
  const counter=$('fpsCounter');
  if(!counter)return;
  if(!fpsCounterLastTime){fpsCounterLastTime=now;return;}
  fpsCounterFrames++;
  const elapsed=now-fpsCounterLastTime;
  if(elapsed<500)return;
  counter.textContent='FPS '+Math.round(fpsCounterFrames*1000/elapsed);
  fpsCounterLastTime=now;
  fpsCounterFrames=0;
}
function updateHUD(){
  if(!$('hpFill')) return;
  $('hpFill').style.width = (player.hp/player.maxHp*100)+'%';
  $('hpText').textContent = Math.round(player.hp)+'/'+player.maxHp;
  $('rallyFill').style.width = player.rallyMaxHp > 0 ? (player.rallyHp/player.maxHp*100)+'%' : '0%';
  $('beastFill').style.width = player.beastCharge+'%';
  $('stamFill').style.width = (player.stamina/player.maxStamina*100)+'%';
  $('frenzyFill').style.width = player.frenzy+'%';
  $('echoesNum').textContent = player.echoes;
  $('insightNum').textContent = player.insight;
  $('shardsNum').textContent = player.bloodShards;
  const totalVials = getTotalVials();
  $('vialNum').textContent = totalVials;
  const vialButton = $('btnVial');
  const vialButtonCount = $('vialBtnCount');
  if(vialButtonCount) vialButtonCount.textContent = player.vials;
  if(vialButton) vialButton.setAttribute('aria-label', 'Флаконы крови в инвентаре: ' + player.vials);
  $('bulletNum').textContent = player.bullets;
  const gunButton = $('btnGun');
  const gunAmmoCount = $('gunAmmoCount');
  const bulletsRemaining = player.bullets;
  const lowAmmoThreshold = Math.max(1, Math.ceil((player.maxBullets || 20) * 0.25));
  if(gunAmmoCount) gunAmmoCount.textContent = bulletsRemaining;
  if(gunButton){
    gunButton.classList.toggle('ammo-low', bulletsRemaining <= lowAmmoThreshold);
    gunButton.setAttribute('aria-label', 'Выстрел. Патронов: ' + bulletsRemaining);
  }
  $('levelBox').textContent = 'LV '+player.level + (player.ngPlus > 0 ? ' • NG+'+player.ngPlus : '');
  const dur = player.weaponDurability;
  const durabilityPercent = Math.max(0, Math.min(100, Math.round(dur)));
  $('durabilityNum').textContent = durabilityPercent+'%';
  const attackButton = $('btnAttack');
  const attackDurabilityPercent = $('weaponDurabilityPercent');
  const attackDurabilityBarFill = $('weaponDurabilityBarFill');
  if(attackDurabilityPercent) attackDurabilityPercent.textContent = durabilityPercent+'%';
  if(attackDurabilityBarFill) attackDurabilityBarFill.style.width = durabilityPercent+'%';
  if(attackButton){
    attackButton.classList.toggle('durability-high', durabilityPercent > 60);
    attackButton.classList.toggle('durability-medium', durabilityPercent > 25 && durabilityPercent <= 60);
    attackButton.classList.toggle('durability-low', durabilityPercent <= 25);
    attackButton.setAttribute('aria-label', 'Атака. Прочность оружия: ' + durabilityPercent + '%');
  }
  if(dur < 25) $('durabilityBox').classList.add('danger'); else $('durabilityBox').classList.remove('danger');
  if(player.ngPlus > 0) $('ngBox').classList.add('show'); else $('ngBox').classList.remove('show');

  const v = $('vignette');
  if(player.hp/player.maxHp < 0.3) v.classList.add('danger'); else v.classList.remove('danger');
  if(player.beastMode) v.classList.add('beast-mode'); else v.classList.remove('beast-mode');
  if(player.beastMode) $('beastBox').classList.add('show'); else $('beastBox').classList.remove('show');
  if(player.frenzyActive) $('frenzyOverlay').classList.add('active'); else $('frenzyOverlay').classList.remove('active');

  $('toolMolotovCount').textContent = player.tools.molotov;
  $('toolKnifeCount').textContent = player.tools.knife;
  $('toolFirepaperCount').textContent = player.tools.firepaper;
  if(player.firePaperTimer > 0) $('toolFirepaper').classList.add('fire-active');
  else $('toolFirepaper').classList.remove('fire-active');
}
function updateCombo(){
  if(player.comboCount > 1){
    $('comboBox').classList.add('show');
    $('comboNum').textContent = player.comboCount;
  } else $('comboBox').classList.remove('show');
  if(player.comboCount > player.maxCombo) player.maxCombo = player.comboCount;
  if(player.comboCount >= 10) unlockAchievement('combo_10');
}

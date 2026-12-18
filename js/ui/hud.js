let fpsCounterLastTime=0;
let fpsCounterFrames=0;
let hudRefs=null;
function getHUDRefs(){
  if(hudRefs&&hudRefs.hpFill)return hudRefs;
  const ids=['hpFill','hpText','rallyFill','beastFill','stamFill','frenzyFill','echoesNum','insightNum','shardsNum','vialNum','btnVial','vialBtnCount','bulletNum','btnGun','gunAmmoCount','levelBox','durabilityNum','btnAttack','weaponDurabilityPercent','weaponDurabilityBarFill','durabilityBox','ngBox','vignette','beastBox','frenzyOverlay','toolMolotovCount','toolKnifeCount','toolFirepaperCount','toolFirepaper'];
  const refs={};
  ids.forEach(id=>{refs[id]=$(id);});
  if(!refs.hpFill)return refs;
  hudRefs=refs;
  return refs;
}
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
  const h=getHUDRefs();
  if(!h.hpFill)return;
  h.hpFill.style.width = (player.hp/player.maxHp*100)+'%';
  h.hpText.textContent = Math.round(player.hp)+'/'+player.maxHp;
  h.rallyFill.style.width = player.rallyMaxHp > 0 ? (player.rallyHp/player.maxHp*100)+'%' : '0%';
  h.beastFill.style.width = player.beastCharge+'%';
  h.stamFill.style.width = (player.stamina/player.maxStamina*100)+'%';
  h.frenzyFill.style.width = player.frenzy+'%';
  h.echoesNum.textContent = player.echoes;
  h.insightNum.textContent = player.insight;
  h.shardsNum.textContent = player.bloodShards;
  const totalVials = getTotalVials();
  h.vialNum.textContent = totalVials;
  if(h.vialBtnCount) h.vialBtnCount.textContent = player.vials;
  if(h.btnVial) h.btnVial.setAttribute('aria-label', 'Флаконы крови в инвентаре: ' + player.vials);
  h.bulletNum.textContent = player.bullets;
  const gunButton = h.btnGun;
  const gunAmmoCount = h.gunAmmoCount;
  const bulletsRemaining = player.bullets;
  const lowAmmoThreshold = Math.max(1, Math.ceil((player.maxBullets || 20) * 0.25));
  if(gunAmmoCount) gunAmmoCount.textContent = bulletsRemaining;
  if(gunButton){
    gunButton.classList.toggle('ammo-low', bulletsRemaining <= lowAmmoThreshold);
    gunButton.setAttribute('aria-label', 'Выстрел. Патронов: ' + bulletsRemaining);
  }
  h.levelBox.textContent = 'LV '+player.level + (player.ngPlus > 0 ? ' • NG+'+player.ngPlus : '');
  const dur = player.weaponDurability;
  const durabilityPercent = Math.max(0, Math.min(100, Math.round(dur)));
  h.durabilityNum.textContent = durabilityPercent+'%';
  const attackButton = h.btnAttack;
  const attackDurabilityPercent = h.weaponDurabilityPercent;
  const attackDurabilityBarFill = h.weaponDurabilityBarFill;
  if(attackDurabilityPercent) attackDurabilityPercent.textContent = durabilityPercent+'%';
  if(attackDurabilityBarFill) attackDurabilityBarFill.style.width = durabilityPercent+'%';
  if(attackButton){
    attackButton.classList.toggle('durability-high', durabilityPercent > 60);
    attackButton.classList.toggle('durability-medium', durabilityPercent > 25 && durabilityPercent <= 60);
    attackButton.classList.toggle('durability-low', durabilityPercent <= 25);
    attackButton.setAttribute('aria-label', 'Атака. Прочность оружия: ' + durabilityPercent + '%');
  }
  if(dur < 25) h.durabilityBox.classList.add('danger'); else h.durabilityBox.classList.remove('danger');
  if(player.ngPlus > 0) h.ngBox.classList.add('show'); else h.ngBox.classList.remove('show');

  if(player.hp/player.maxHp < 0.3) h.vignette.classList.add('danger'); else h.vignette.classList.remove('danger');
  if(player.beastMode) h.vignette.classList.add('beast-mode'); else h.vignette.classList.remove('beast-mode');
  if(player.beastMode) h.beastBox.classList.add('show'); else h.beastBox.classList.remove('show');
  if(player.frenzyActive) h.frenzyOverlay.classList.add('active'); else h.frenzyOverlay.classList.remove('active');

  h.toolMolotovCount.textContent = player.tools.molotov;
  h.toolKnifeCount.textContent = player.tools.knife;
  h.toolFirepaperCount.textContent = player.tools.firepaper;
  if(player.firePaperTimer > 0) h.toolFirepaper.classList.add('fire-active');
  else h.toolFirepaper.classList.remove('fire-active');
}
function updateCombo(){
  if(player.comboCount > 1){
    $('comboBox').classList.add('show');
    $('comboNum').textContent = player.comboCount;
  } else $('comboBox').classList.remove('show');
  if(player.comboCount > player.maxCombo) player.maxCombo = player.comboCount;
  if(player.comboCount >= 10) unlockAchievement('combo_10');
}

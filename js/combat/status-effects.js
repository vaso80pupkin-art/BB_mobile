function addRally(amount){
  player.rallyHp = Math.min(player.maxHp, player.rallyHp + amount);
  player.rallyMaxHp = Math.max(player.rallyMaxHp, player.rallyHp);
  player.rallyTimer = 4.0;
}
function recoverFromRally(){
  if(player.rallyHp <= 0 || !hunter) return;
  const recover = Math.min(player.rallyHp, 15);
  player.hp = Math.min(player.maxHp, player.hp + recover);
  player.rallyHp -= recover;
  if(player.rallyHp <= 0.01){ player.rallyHp = 0; player.rallyMaxHp = 0; }
  sfx('rally');
  notify('RALLY +'+Math.round(recover),true);
  spawnDmg(hunter.position.clone().setY(2.5), recover, 'rally');
  updateHUD();
}
function activateBeastMode(){
  if(player.beastMode || player.beastCharge < 100) return;
  player.beastMode = true; player.beastTimer = 10; player.beastCharge = 0;
  sfx('beast');
  notify('⚡ BEAST MODE ACTIVATED ⚡',false,true);
  unlockAchievement('beast_mode');
  updateHUD();
}
function startFrenzy(){
  if(player.frenzyActive) return;
  player.frenzyActive = true;
  player.frenzyPulseTimer = 4.0;
  player.hp = Math.max(1, player.hp - player.maxHp * 0.3);
  sfx('frenzy');
  notify('⚠ FRENZY! БЕЗУМИЕ', false, false, true);
  showSpecialMessage('FRENZY', 2000);
  unlockAchievement('frenzy');
  updateHUD();
}


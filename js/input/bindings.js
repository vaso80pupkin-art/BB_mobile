let cancelActiveAttackCharge = null;

function setupButtons(){
  const atkBtn = $('btnAttack');
  let chargeStart = 0, chargeInterval = null;
  cancelActiveAttackCharge=()=>{
    if(chargeInterval){ clearInterval(chargeInterval);chargeInterval=null; }
    player.isCharging=false;
    if(atkBtn) atkBtn.classList.remove('charging');
    const indicator=$('chargeIndicator'),bar=$('chargeBar');
    if(indicator) indicator.classList.remove('show');
    if(bar) bar.style.width='0%';
  };
  const atkDown = (e)=>{
    e.preventDefault();e.stopPropagation();
    if(gameMode!==GameMode.PLAYING || stairFallAnimation) return;
    if(window.Tutorial&&!Tutorial.isInputAllowed('attack'))return;
    if(window.Tutorial)Tutorial.onAction('attack');
    initAudio();
    if(player.isAttacking){ player.attackBuffer = true; return; }
    if(player.isDodging){ player.dodgeBuffer = true; return; }
    if(player.stamina < 15) return;
    chargeStart = Date.now();
    player.isCharging = true;
    atkBtn.classList.add('charging');
    $('chargeIndicator').classList.add('show');
    chargeInterval = setInterval(() => {
      const chargeTime = (Date.now() - chargeStart) / 1000;
      const chargePercent = Math.min(chargeTime / 1.5, 1) * 100;
      $('chargeBar').style.width = chargePercent + '%';
    }, 50);
  };
  const atkUp = (e)=>{
    if(e){e.preventDefault();e.stopPropagation();}
    if(chargeInterval){ clearInterval(chargeInterval);chargeInterval=null; }
    if(!player.isCharging) return;
    const dur = (Date.now()-chargeStart)/1000;
    player.isCharging = false;
    atkBtn.classList.remove('charging');
    $('chargeIndicator').classList.remove('show');
    $('chargeBar').style.width = '0%';
    performAttack(dur);
  };
  if(atkBtn){
    atkBtn.addEventListener('touchstart',atkDown,{passive:false});
    atkBtn.addEventListener('touchend',atkUp,{passive:false});
    atkBtn.addEventListener('touchcancel',atkUp);
    atkBtn.addEventListener('mousedown',atkDown);
    atkBtn.addEventListener('mouseup',atkUp);
  }
  setupDesktopControls(atkDown,atkUp);
  const bind = (id,fn)=>{
    const el = $(id);
    if(!el) return;
    el.addEventListener('touchstart',(e)=>{e.preventDefault();e.stopPropagation();if(gameMode===GameMode.PLAYING&&!stairFallAnimation)fn();},{passive:false});
    el.addEventListener('mousedown',(e)=>{e.preventDefault();if(gameMode===GameMode.PLAYING&&!stairFallAnimation)fn();});
  };
  bind('btnGun',performPistolShot);
  bind('btnTransform',performTransform);
  bind('btnLockOn',toggleLockOn);
  bind('btnVial',useVial);
  bind('worldInteractPrompt',activateNearbyWorldObject);

  $('btnLevelVig').addEventListener('click',()=>levelUp('vig'));
  $('btnLevelEnd').addEventListener('click',()=>levelUp('end'));
  $('btnLevelStr').addEventListener('click',()=>levelUp('str'));
  $('btnLevelSkl').addEventListener('click',()=>levelUp('skl'));
  $('btnLevelBlt').addEventListener('click',()=>levelUp('blt'));
  $('btnLantLevelVig').addEventListener('click',()=>levelUp('vig'));
  $('btnLantLevelEnd').addEventListener('click',()=>levelUp('end'));
  $('btnLantLevelStr').addEventListener('click',()=>levelUp('str'));
  $('btnLantLevelSkl').addEventListener('click',()=>levelUp('skl'));
  $('btnLantLevelBlt').addEventListener('click',()=>levelUp('blt'));
  $('btnLeave').addEventListener('click',leaveDream);
  $('btnToDream').addEventListener('click',teleportToDream);
  $('btnCloseLantern').addEventListener('click',closeLanternMenu);
  $('btnOpenWeapon').addEventListener('click',openWeaponMenu);
  $('btnCloseWeapon').addEventListener('click',closeWeaponMenu);
  $('btnOpenStorage').addEventListener('click',openStorageMenu);
  $('btnCloseStorage').addEventListener('click',closeStorageMenu);
  $('btnTakeVial1').addEventListener('click',()=>transferVialsToInventory(1));
  $('btnTakeVial5').addEventListener('click',()=>transferVialsToInventory(5));
  $('btnTakeVialsAll').addEventListener('click',()=>transferVialsToInventory(MAX_VIAL_CARRY));
  $('btnStoreVial1').addEventListener('click',transferVialToStorage);
  $('btnUpgradeWeapon').addEventListener('click',upgradeWeapon);
  $('btnRepairWeapon').addEventListener('click',repairWeapon);
  $('btnOpenGems').addEventListener('click',openGemMenu);
  $('btnCloseGems').addEventListener('click',closeGemMenu);
  $('btnOpenTeleport').addEventListener('click',openTeleportMenu);
  $('btnCloseTeleport').addEventListener('click',closeTeleportMenu);

  const lp = $('lanternPrompt');
  lp.addEventListener('touchstart',(e)=>{e.preventDefault();e.stopPropagation();openLanternMenu();},{passive:false});
  lp.addEventListener('mousedown',(e)=>{e.preventDefault();openLanternMenu();});
  const dp = $('dollPrompt');
  dp.addEventListener('touchstart',(e)=>{e.preventDefault();e.stopPropagation();openWeaponMenu();},{passive:false});
  dp.addEventListener('mousedown',(e)=>{e.preventDefault();openWeaponMenu();});

  document.querySelectorAll('.tool-slot').forEach(slot => {
    const useTool = () => { if(gameMode !== GameMode.PLAYING || stairFallAnimation) return; useToolItem(slot.dataset.tool); };
    slot.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); useTool(); }, {passive:false});
    slot.addEventListener('mousedown', (e) => { e.preventDefault(); useTool(); });
  });

  $('pauseBtn').addEventListener('click', togglePause);
  document.querySelectorAll('.pause-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.pause-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderPauseTab(tab.dataset.tab);
    });
  });

  $('settingsBtn').addEventListener('click', openSettingsMenu);
  $('btnAboutProject').addEventListener('click', () => {
    openSettingsMenu();
    document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
    const aboutTab=document.querySelector('.settings-tab[data-stab="about"]');
    if(aboutTab) aboutTab.classList.add('active');
    renderSettingsTab('about');
  });
  $('btnCloseSettings').addEventListener('click', closeSettingsMenu);
  document.querySelectorAll('.settings-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderSettingsTab(tab.dataset.stab);
    });
  });

  setupCameraSwipe();
  setupStagePlanAtlas();
  if(typeof initializeLevelSandboxUI==='function') initializeLevelSandboxUI();
}


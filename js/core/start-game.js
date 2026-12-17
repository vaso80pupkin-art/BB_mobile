function startGame(loadSave,difficulty='easy'){
  weaponComboIndex=0;
  weaponComboLastTime=-Infinity;
  try {
    if(typeof hideCompletionSummary==='function')hideCompletionSummary();
    if(!loadSave){
      SaveSystem.clear();
      selectedDifficulty = isValidDifficulty(difficulty) ? difficulty : 'easy';
      gameTime = 0;
      completionTime = null;
      campaignProgress = {cityBoss:false,buildingBoss:false,mountainBoss:false,castleBoss:false,liftActivated:false,castleChainShot:false,brokenSecrets:{},stageBossRoutes:{},shortcutGates:{},chapelMoonBreachHits:0,chapelBossExitBreachHits:0};
      player.hp = 100; player.maxHp = 100;
      player.level = 10;
      player.stats = {vig:10,end:10,str:10,skl:10,blt:10};
      player.echoes = 0; player.vials = 5; player.storage = {vials:0}; player.bullets = 20; player.maxBullets = 20;
      player.weaponLevel = 0; player.weaponDurability = 100;
      player.insight = 0; player.bloodShards = 0;
      player.bloodGems = [null,null,null];
      player.availableGems = [...BLOOD_GEMS];
      player.ngPlus = 0;
      player.tools = {molotov:3, knife:5, firepaper:2};
      player.kills = 0; player.bossesKilled = 0; player.deaths = 0;
      player.maxCombo = 0;
      player.unlockedLocations = 1;
      player.seenBosses = {};
      currentLocation = 0;
      unlockedAchievements = {};
      discoveredBestiary = {};
      parryCount = 0;
      perfectDodgeCount = 0;
    }
    if(!sceneInitialized){ initScene(); }
    if(!hunter){ createHunter(); }
    setupStick($('leftStick'),$('leftKnob'),touchMoveData,65,true);
    $('mainMenu').classList.remove('active');
    $('gameHUD').style.display = 'block';
    $('controls').style.display = 'flex';
    $('toolHotbar').classList.add('show');
    loadLocation(currentLocation);
    updateHUD();
    startAmbient();
    SaveSystem.save();
    if(window.Tutorial)Tutorial.startIfNeeded();
    
  } catch(err){
    console.error('[BB] startGame error:', err);
    alert('Ошибка при запуске: ' + err.message);
  }
}

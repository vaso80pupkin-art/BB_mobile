const SaveSystem = {
  KEY: 'bloodborne_complete_v1',
  hasSave(){ try{ return !!localStorage.getItem(this.KEY); }catch(e){ return false; } },
  save(){
    if(window.devSandboxActive) return;
    try {
      const data = {
        player: {
          hp: player.hp, maxHp: player.maxHp, stamina: player.stamina, maxStamina: player.maxStamina,
          level: player.level, echoes: player.echoes, vials: player.vials, storage: {...player.storage}, bullets: player.bullets,
          maxBullets: player.maxBullets, insight: player.insight, bloodShards: player.bloodShards,
          weaponLevel: player.weaponLevel, weaponDurability: player.weaponDurability,
          stats: {...player.stats}, weaponMode: player.weaponMode,
          bloodGems: player.bloodGems, availableGems: player.availableGems,
          ngPlus: player.ngPlus, deaths: player.deaths, kills: player.kills, bossesKilled: player.bossesKilled,
          tools: {...player.tools}, unlockedLocations: player.unlockedLocations,
          seenBosses: {...player.seenBosses}, bestKills: player.bestKills, maxCombo: player.maxCombo
        },
        settings: { version: 13, sfxVolume, musicVolume, camSensitivity, verticalCamSensitivity, horizontalCamSensitivity, cameraDistanceOffset, invertY, autoLockOnEnabled, skyBrightness, gameBrightness, flameGlowBoost, currentMusicTrack, graphicsQuality, graphicsMode, fpsCounterEnabled },
        currentLocation, selectedDifficulty, gameTime, completionTime, campaignProgress, achievements: unlockedAchievements, bestiary: discoveredBestiary,
        parryCount, perfectDodgeCount, timestamp: Date.now()
      };
      localStorage.setItem(this.KEY, JSON.stringify(data));
    } catch(e) { console.warn('Save failed', e); }
  },
  load(){
    try {
      const raw = localStorage.getItem(this.KEY);
      if(!raw) return false;
      const d = JSON.parse(raw);
      Object.assign(player, d.player);
      player.stats = {...d.player.stats};
      player.bloodGems = d.player.bloodGems || [null,null,null];
      player.availableGems = d.player.availableGems || [];
      player.tools = d.player.tools || {molotov:3, knife:5, firepaper:2};
      normalizeVialStorage();
      player.seenBosses = d.player.seenBosses || {};
      if(d.settings){
        const savedSettings=d.settings;
        const migrateOldDefaults=(savedSettings.version??0)<2;
        const resetBrightnessDefaults=(savedSettings.version??0)<10;
        const resetFlameGlowDefault=(savedSettings.version??0)<13;
        sfxVolume = savedSettings.sfxVolume ?? sfxVolume;
        musicVolume = savedSettings.musicVolume ?? musicVolume;
        camSensitivity = savedSettings.camSensitivity ?? camSensitivity;
        verticalCamSensitivity = Math.max(0.25,Math.min(2,savedSettings.verticalCamSensitivity ?? verticalCamSensitivity));
        horizontalCamSensitivity = Math.max(0.25,Math.min(2,savedSettings.horizontalCamSensitivity ?? horizontalCamSensitivity));
        cameraDistanceOffset = Math.max(0,Math.min(CAMERA_DISTANCE_OFFSET_MAX,savedSettings.cameraDistanceOffset ?? cameraDistanceOffset));
        invertY = savedSettings.invertY ?? invertY;
        autoLockOnEnabled = savedSettings.autoLockOnEnabled !== false;
        autoLockOnSuspended = false;
        skyBrightness = savedSettings.skyBrightness ?? skyBrightness;
        gameBrightness = savedSettings.gameBrightness ?? gameBrightness;
        flameGlowBoost = Math.max(0,Math.min(200,savedSettings.flameGlowBoost ?? flameGlowBoost));
        currentMusicTrack = savedSettings.currentMusicTrack ?? 0;
        fpsCounterEnabled = savedSettings.fpsCounterEnabled === true || fpsCounterURLOverride;
        if(typeof setFPSCounterEnabled==='function') setFPSCounterEnabled(fpsCounterEnabled);
        if(GRAPHICS_MODES.includes(savedSettings.graphicsMode)){
          graphicsMode=savedSettings.graphicsMode;
          try{localStorage.setItem(GRAPHICS_MODE_KEY,graphicsMode);}catch(e){}
        }else if(!localStorage.getItem(GRAPHICS_MODE_KEY)&&GRAPHICS_MODES.includes(savedSettings.graphicsQuality)){
          graphicsMode=savedSettings.graphicsQuality;
          try{localStorage.setItem(GRAPHICS_MODE_KEY,graphicsMode);}catch(e){}
        }
        const loadedGraphicsQuality=graphicsMode==='auto'?'medium':graphicsMode;
        if(loadedGraphicsQuality!==graphicsQuality&&typeof applyGraphicsQuality==='function'){
          applyGraphicsQuality(loadedGraphicsQuality,{persist:false,saveGame:false});
        }else graphicsQuality=loadedGraphicsQuality;
        if(migrateOldDefaults){
          if(savedSettings.invertY===false) invertY=true;
        }
        if(resetBrightnessDefaults){
          skyBrightness=1.0;
          gameBrightness=1.0;
        }
        if(resetFlameGlowDefault)flameGlowBoost=75;
      }
      currentLocation = Number.isInteger(d.currentLocation) ? Math.max(0,Math.min(LOCATIONS.length-1,d.currentLocation)) : 0;
      selectedDifficulty = isValidDifficulty(d.selectedDifficulty) ? d.selectedDifficulty : 'easy';
      gameTime = Number.isFinite(d.gameTime) ? Math.max(0,d.gameTime) : 0;
      completionTime = Number.isFinite(d.completionTime) ? Math.max(0,d.completionTime) : null;
      campaignProgress = Object.assign({cityBoss:false,buildingBoss:false,mountainBoss:false,castleBoss:false,liftActivated:false,castleChainShot:false,brokenSecrets:{},stageBossRoutes:{},shortcutGates:{},chapelMoonBreachHits:0,chapelBossExitBreachHits:0},d.campaignProgress||{});
      campaignProgress.brokenSecrets = campaignProgress.brokenSecrets || {};
      campaignProgress.stageBossRoutes = campaignProgress.stageBossRoutes || {};
      campaignProgress.shortcutGates = campaignProgress.shortcutGates || {};
      campaignProgress.chapelMoonBreachHits=Math.max(0,Math.min(CHAPEL_MOON_BREACH_HITS_REQUIRED-1,Math.floor(Number(campaignProgress.chapelMoonBreachHits)||0)));
      campaignProgress.chapelBossExitBreachHits=Math.max(0,Math.min(CHAPEL_BOSS_EXIT_BREACH_HITS_REQUIRED-1,Math.floor(Number(campaignProgress.chapelBossExitBreachHits)||0)));
      if(!d.campaignProgress){
        // Legacy unlocks only imply boss victories; never infer lift activation or the chain shot.
        campaignProgress.cityBoss = (d.player.unlockedLocations||1)>=2;
        campaignProgress.buildingBoss = (d.player.unlockedLocations||1)>=3 && (d.player.bossesKilled||0)>=2;
        campaignProgress.mountainBoss = (d.player.unlockedLocations||1)>=4 && (d.player.bossesKilled||0)>=3;
      }
      unlockedAchievements = d.achievements || {};
      discoveredBestiary = d.bestiary || {};
      parryCount = d.parryCount || 0;
      perfectDodgeCount = d.perfectDodgeCount || 0;
      if(d.settings&&(d.settings.version??0)<13){
        d.settings.version=13;d.settings.skyBrightness=skyBrightness;d.settings.gameBrightness=gameBrightness;d.settings.flameGlowBoost=flameGlowBoost;
        try{localStorage.setItem(this.KEY,JSON.stringify(d));}catch(e){console.warn('Brightness defaults migration save failed',e);}
      }
      return true;
    } catch(e) { console.warn('Load failed', e); return false; }
  },
  clear(){ try{ localStorage.removeItem(this.KEY); }catch(e){} }
};

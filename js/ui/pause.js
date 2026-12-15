function togglePause(){
  if(gameMode === GameMode.PLAYING){
    releaseDesktopPointerLock();
    gameMode = GameMode.PAUSED;
    $('pauseMenu').classList.add('active');
    renderPauseTab('main');
    sfx('menu');
  } else if(gameMode === GameMode.PAUSED){
    gameMode = GameMode.PLAYING;
    $('pauseMenu').classList.remove('active');
  }
}

function savePausedGame(){
  SaveSystem.save();notify('💾 СОХРАНЕНО');renderPauseTab('main');
}
function returnToMainMenu(){
  if(!confirm('Вернуться в меню?'))return;
  SaveSystem.save();
  if(gameMode===GameMode.PAUSED)togglePause();
  gameMode=GameMode.MENU;
  $('mainMenu').classList.add('active');
  $('gameHUD').style.display='none';
  $('controls').style.display='none';
  $('toolHotbar').classList.remove('show');
  setupMenuScene();
}

function renderPauseTab(tab){
  const c = $('pauseContent');
  if(tab === 'main'){
    c.innerHTML = `
      <div class="dream-actions dream-actions-column">
        <button class="dream-action primary" data-pause-action="resume">▶ ПРОДОЛЖИТЬ</button>
        <button class="dream-action" data-pause-action="save">💾 СОХРАНИТЬ</button>
        <button class="dream-action" data-pause-action="main-menu">🏠 ГЛАВНОЕ МЕНЮ</button>
      </div>
    `;
    c.querySelector('[data-pause-action="resume"]').addEventListener('click',togglePause);
    c.querySelector('[data-pause-action="save"]').addEventListener('click',savePausedGame);
    c.querySelector('[data-pause-action="main-menu"]').addEventListener('click',returnToMainMenu);
  } else if(tab === 'stats'){
    c.innerHTML = `
      <div class="dream-stats">
        <div class="stat-row"><span class="label">УБИЙСТВ</span><span class="value">${player.kills}</span></div>
        <div class="stat-row"><span class="label">БОССОВ</span><span class="value">${player.bossesKilled}</span></div>
        <div class="stat-row"><span class="label">СМЕРТЕЙ</span><span class="value">${player.deaths}</span></div>
        <div class="stat-row"><span class="label">МАКС КОМБО</span><span class="value">${player.maxCombo}</span></div>
        <div class="stat-row"><span class="label">ПАРИРОВАНИЯ</span><span class="value">${parryCount}</span></div>
        <div class="stat-row"><span class="label">ИДЕАЛЬН. УКЛОН.</span><span class="value">${perfectDodgeCount}</span></div>
        <div class="stat-row"><span class="label">NG+</span><span class="value">${player.ngPlus}</span></div>
        <div class="stat-row"><span class="label">СЛОЖНОСТЬ</span><span class="value">${getDifficultyConfig().label}</span></div>
        <div class="stat-row"><span class="label">ВРЕМЯ ПРОХОЖДЕНИЯ</span><span class="value">${formatPlayTime(completionTime ?? gameTime)}</span></div>
      </div>
    `;
  } else if(tab === 'bestiary'){
    let html = '';
    BESTIARY.forEach(b => {
      if(discoveredBestiary[b.id]){
        const art = b.art ? `<img src="${b.art}" alt="">` : '';
        html += `<div class="bestiary-entry ${b.art?'with-art':''}">${art}<div><h4>${b.icon} ${b.name}</h4><p>${b.desc}</p></div></div>`;
      } else html += `<div class="bestiary-entry undiscovered"><h4>??? ???</h4><p>Не открыто</p></div>`;
    });
    c.innerHTML = html;
  } else if(tab === 'achievements'){
    let html = '';
    ACHIEVEMENTS.forEach(a => {
      const unlocked = unlockedAchievements[a.id];
      html += `<div class="ach-entry ${unlocked?'unlocked':''}"><div class="ach-icon">${a.icon}</div><div class="ach-info"><h4>${a.name}</h4><p>${a.desc}</p></div></div>`;
    });
    c.innerHTML = html;
  }
}

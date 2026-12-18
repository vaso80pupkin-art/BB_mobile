function openSettingsMenu(){
  releaseDesktopPointerLock();
  if(gameMode === GameMode.PLAYING){ gameMode = GameMode.PAUSED; }
  $('settingsMenu').classList.add('active');
  renderSettingsTab('sound');
  sfx('menu');
}
function closeSettingsMenu(){
  $('settingsMenu').classList.remove('active');
  if(gameMode === GameMode.PAUSED && !$('pauseMenu').classList.contains('active')){
    gameMode = GameMode.PLAYING;
  }
  SaveSystem.save();
}
function renderSettingsTab(tab){
  const c = $('settingsContent');
  document.querySelector('.settings-panel')?.classList.toggle('dev-editor-expanded',tab==='devmap');
  if(tab==='devmap'){
    if(window.devSandboxToolsEnabled&&typeof renderSandboxSettings==='function') renderSandboxSettings();
    return;
  }
  if(tab === 'sound'){
    let trackBtns = '';
    MUSIC_TRACKS.forEach((t, i) => {
      trackBtns += `<div class="track-btn ${i===currentMusicTrack?'active':''}" data-track="${i}">${t.name}</div>`;
    });
    c.innerHTML = `
      <div class="settings-row">
        <div class="sr-label"><b>🔊 ГРОМКОСТЬ SFX</b><span class="val" id="sfxVal">${Math.round(sfxVolume*100)}%</span></div>
        <input type="range" id="sfxSlider" min="0" max="100" value="${Math.round(sfxVolume*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🎵 ГРОМКОСТЬ МУЗЫКИ</b><span class="val" id="musicVal">${Math.round(musicVolume*100)}%</span></div>
        <input type="range" id="musicSlider" min="0" max="100" value="${Math.round(musicVolume*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🎼 МУЗЫКАЛЬНАЯ ТЕМА</b></div>
        <div class="track-picker" id="trackPicker">${trackBtns}</div>
      </div>
    `;
    $('sfxSlider').addEventListener('input', e => {
      sfxVolume = e.target.value / 100;
      $('sfxVal').textContent = e.target.value + '%';
      if(ambientNodes && ambientNodes.gain) ambientNodes.gain.gain.setTargetAtTime(0.13*sfxVolume,audioCtx.currentTime,0.08);
    });
    
    // === ИЗМЕНЕНИЕ: Обновление громкости MP3 ===
    $('musicSlider').addEventListener('input', e => {
      musicVolume = e.target.value / 100;
      $('musicVal').textContent = e.target.value + '%';
      if (musicAudio) musicAudio.volume = musicVolume;
    });
    
    c.querySelectorAll('.track-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.track);
        if (!setMusicTrack(idx)) return;
        c.querySelectorAll('.track-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        sfx('menu');
      });
    });
  } else if(tab === 'screen'){
    c.innerHTML = `
      <div class="settings-row graphics-quality-row">
        <div class="sr-label"><b>🎨 КАЧЕСТВО ГРАФИКИ</b></div>
        <div class="graphics-quality-toggle" role="group" aria-label="Качество графики">
          <button type="button" class="graphics-quality-btn" data-mode="auto">АВТО</button>
          <button type="button" class="graphics-quality-btn" data-mode="low">НИЗКИЕ</button>
          <button type="button" class="graphics-quality-btn" data-mode="medium">СРЕДНИЕ</button>
          <button type="button" class="graphics-quality-btn" data-mode="ultra">УЛЬТРА</button>
        </div>
        <div class="graphics-quality-note" id="graphicsQualityNote"></div>
      </div>
      <div class="settings-row">
        <label class="sr-label" for="fpsCounterCheck">
          <b>📈 СЧЁТЧИК FPS</b>
          <input type="checkbox" id="fpsCounterCheck" class="settings-checkbox-large" ${fpsCounterEnabled?'checked':''}>
        </label>
        <div class="settings-help">Показывает текущую частоту кадров в левом верхнем углу. Значение усредняется примерно за полсекунды.</div>
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🌌 ЯРКОСТЬ НЕБА</b><span class="val" id="skyVal">${Math.round(skyBrightness*100)}%</span></div>
        <input type="range" id="skySlider" min="-100" max="400" value="${Math.round(skyBrightness*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🖥 ЯРКОСТЬ ИГРЫ</b><span class="val" id="gameVal">${Math.round(gameBrightness*100)}%</span></div>
        <input type="range" id="gameSlider" min="-100" max="400" value="${Math.round(gameBrightness*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🔥 СВЕЧЕНИЕ ФАКЕЛОВ</b><span class="val" id="flameGlowVal">${Math.round(flameGlowBoost)}%</span></div>
        <input type="range" id="flameGlowSlider" min="0" max="200" value="${Math.round(flameGlowBoost)}">
        <div class="settings-help">50% — яркость и мерцание обычного фонаря. 0% — без комнатного свечения. 200% — максимальная яркость.</div>
      </div>
      <div class="settings-row settings-tip">
        <div class="sr-label"><b>💡 ПОДСКАЗКА</b></div>
        <div class="settings-tip-copy">Диапазон обеих шкал: −100–400%. По умолчанию небо и игра — 100%. «Небо» управляет фоном, туманом и луной; «Игра» — общим освещением сцены.</div>
      </div>
    `;
    document.querySelectorAll('.graphics-quality-btn').forEach(button=>button.addEventListener('click',()=>{
      setGraphicsMode(button.dataset.mode);
      sfx('menu');
    }));
    updateGraphicsQualityControls();
    $('fpsCounterCheck').addEventListener('change', e => {
      setFPSCounterEnabled(e.target.checked);
      SaveSystem.save();
    });
    $('skySlider').addEventListener('input', e => {
      skyBrightness = e.target.value / 100;
      $('skyVal').textContent = e.target.value + '%';
      applyBrightness();
    });
    $('gameSlider').addEventListener('input', e => {
      gameBrightness = e.target.value / 100;
      $('gameVal').textContent = e.target.value + '%';
      applyBrightness();
    });
    $('flameGlowSlider').addEventListener('input', e => {
      flameGlowBoost = Math.max(0,Math.min(200,Number(e.target.value)||0));
      $('flameGlowVal').textContent = Math.round(flameGlowBoost) + '%';
      SaveSystem.save();
    });
  } else if(tab === 'control'){
    c.innerHTML = `
      <div class="settings-row">
        <label class="sr-label auto-lock-row" for="autoLockOnCheck">
          <b>🎯 ЗАХВАТ ЦЕЛИ АВТОМАТИЧЕСКИ</b>
          <input type="checkbox" id="autoLockOnCheck" aria-label="Захват цели автоматически" ${autoLockOnEnabled?'checked':''}>
        </label>
        <div class="settings-help">При включении ближайший враг в радиусе захвата выбирается автоматически. Нажмите <b>C</b> или кнопку цели, чтобы временно приостановить автозахват; нажмите ещё раз, чтобы возобновить.</div>
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🎥 РАССТОЯНИЕ КАМЕРЫ</b><span class="val" id="cameraDistanceVal">+${Math.round(cameraDistanceOffset)}</span></div>
        <input type="range" id="cameraDistanceSlider" min="0" max="100" step="1" value="${Math.round(cameraDistanceOffset)}" aria-label="Расстояние камеры">
        <div class="settings-help">0 — текущее расстояние камеры. Чем выше значение, тем дальше камера от охотника.</div>
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🎥 ЧУВСТВИТЕЛЬНОСТЬ КАМЕРЫ</b><span class="val" id="camVal">${Math.round(camSensitivity*100)}%</span></div>
        <input type="range" id="camSlider" min="50" max="200" value="${Math.round(camSensitivity*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>↔ ГОРИЗОНТАЛЬНАЯ ЧУВСТВИТЕЛЬНОСТЬ</b><span class="val" id="horizontalCamVal">${Math.round(horizontalCamSensitivity*100)}%</span></div>
        <input type="range" id="horizontalCamSlider" min="25" max="200" value="${Math.round(horizontalCamSensitivity*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>↕ ВЕРТИКАЛЬНАЯ ЧУВСТВИТЕЛЬНОСТЬ</b><span class="val" id="verticalCamVal">${Math.round(verticalCamSensitivity*100)}%</span></div>
        <input type="range" id="verticalCamSlider" min="25" max="200" value="${Math.round(verticalCamSensitivity*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>⬇ ИНВЕРСИЯ Y</b><input type="checkbox" id="invertCheck" class="settings-checkbox-large" ${invertY?'checked':''}></div>
      </div>
      <div class="settings-row">
        <label class="sr-label" for="tutorialStartCheck">
          <b>📖 ПОКАЗЫВАТЬ ТУТОРИАЛ ПРИ СТАРТЕ</b>
          <input type="checkbox" id="tutorialStartCheck" class="settings-checkbox-large" ${window.Tutorial?.isShowOnStart()!==false?'checked':''}>
        </label>
        <div class="settings-help">Туториал запускается при начале охоты, если он ещё не был завершён. Настройка сохраняется на этом устройстве.</div>
        <button type="button" class="dream-action tutorial-repeat-btn" id="tutorialRepeatBtn">ПРОЙТИ ТУТОРИАЛ ЗАНОВО</button>
      </div>
      <div class="settings-row">
        <button type="button" class="coordinate-debug-toggle" id="coordinateDebugToggle" aria-pressed="${window.CoordinateDebug?.isEnabled()?'true':'false'}">
          <span>Режим координат / Разметка стен</span>
          <span class="coordinate-debug-toggle-state">${window.CoordinateDebug?.isEnabled()?'ВКЛЮЧЁН':'ВЫКЛЮЧЕН'}</span>
        </button>
        <div class="settings-help">Координаты игрока и параметры стены/объекта по короткому касанию. Перетаскивайте сцену для обзора. Режим действует только до перезагрузки страницы, не сохраняется и не редактирует локации.</div>
      </div>
    `;
    $('autoLockOnCheck').addEventListener('change', e => {
      autoLockOnEnabled = e.target.checked;
      autoLockOnSuspended = false;
      player.lockedTarget = null;
      SaveSystem.save();
      updateLockOnButton();
    });
    $('cameraDistanceSlider').addEventListener('input', e => {
      cameraDistanceOffset = Math.max(0,Math.min(CAMERA_DISTANCE_OFFSET_MAX,Number(e.target.value)||0));
      $('cameraDistanceVal').textContent = '+' + Math.round(cameraDistanceOffset);
      SaveSystem.save();
    });
    $('camSlider').addEventListener('input', e => {
      camSensitivity = e.target.value / 100;
      $('camVal').textContent = e.target.value + '%';
    });
    $('horizontalCamSlider').addEventListener('input', e => {
      horizontalCamSensitivity = e.target.value / 100;
      $('horizontalCamVal').textContent = e.target.value + '%';
    });
    $('verticalCamSlider').addEventListener('input', e => {
      verticalCamSensitivity = e.target.value / 100;
      $('verticalCamVal').textContent = e.target.value + '%';
    });
    $('invertCheck').addEventListener('change', e => { invertY = e.target.checked; });
    $('tutorialStartCheck').addEventListener('change', e => {
      if(window.Tutorial)Tutorial.setShowOnStart(e.target.checked);
      sfx('menu');
    });
    $('tutorialRepeatBtn').addEventListener('click', () => {
      if(window.Tutorial)Tutorial.resetCompletion();
      notify('ТУТОРИАЛ СБРОШЕН — НАЧНЁТСЯ ПРИ СЛЕДУЮЩЕМ СТАРТЕ');
      sfx('menu');
    });
    $('coordinateDebugToggle').addEventListener('click', e => {
      if(!window.CoordinateDebug)return;
      CoordinateDebug.setEnabled(!CoordinateDebug.isEnabled());
      const enabled=CoordinateDebug.isEnabled();
      e.currentTarget.setAttribute('aria-pressed',enabled?'true':'false');
      e.currentTarget.querySelector('.coordinate-debug-toggle-state').textContent=enabled?'ВКЛЮЧЁН':'ВЫКЛЮЧЕН';
    });
  } else if(tab === 'about'){
    renderAboutProject(c);
  }
}

function updateGraphicsQualityControls(){
  document.querySelectorAll('.graphics-quality-btn').forEach(button=>{
    const selected=button.dataset.mode===graphicsMode;
    button.classList.toggle('active',selected);
    button.setAttribute('aria-pressed',selected?'true':'false');
  });
  const note=$('graphicsQualityNote');
  if(note)note.textContent=graphicsMode==='auto'
    ?'Авто начинает со «Средних» и включает «Низкие», если игра несколько секунд работает медленно.'
    :graphicsMode==='low'
      ?'Самый лёгкий режим: меньше дождя, ниже разрешение, без теней и экранных эффектов.'
      :graphicsMode==='ultra'
        ?'Максимальные эффекты на компьютерах; на телефонах остаётся Bloom без SSAO и используются облегчённые тени.'
        :'Средний режим: Bloom сохранён на компьютерах; на телефонах отключён ради производительности. «Ультра» возвращает свечение.';
}

window.addEventListener('load', () => {
  const btnStart = $('btnStart');
  const btnContinue = $('btnContinue');
  const difficultyOverlay = $('difficultyOverlay');
  const difficultyCloseBtn = $('difficultyCloseBtn');
  const completionContinue = $('completionContinue');
  const btnLandscapeMode = $('btnLandscapeMode');
  if(btnLandscapeMode) btnLandscapeMode.addEventListener('click', requestLandscapeMode);
  if(completionContinue) completionContinue.addEventListener('click',hideCompletionSummary);
  window.addEventListener('orientationchange',requestFullscreenAfterRotation);
  if(screen.orientation&&typeof screen.orientation.addEventListener==='function') screen.orientation.addEventListener('change',requestFullscreenAfterRotation);
  function enableTapFallback(el){
    if(!el || el.dataset.tapFallbackBound==='1')return;
    el.dataset.tapFallbackBound='1';
    let syntheticClickPending=false;
    let lastTouchEndAt=0;
    el.addEventListener('touchend',event=>{
      if(!event.changedTouches||event.changedTouches.length!==1)return;
      syntheticClickPending=true;
      lastTouchEndAt=Date.now();
      event.preventDefault();
      el.click();
    },{passive:false});
    el.addEventListener('click',event=>{
      if(syntheticClickPending){syntheticClickPending=false;return;}
      if(Date.now()-lastTouchEndAt<800){event.preventDefault();event.stopImmediatePropagation();}
    },true);
  }
  document.querySelectorAll('.menu-btn,.menu-project-btn,.difficulty-option,.difficulty-close,#btnLandscapeMode').forEach(enableTapFallback);
  if(btnStart){
    btnStart.addEventListener('click', () => {
      try {
        if(difficultyOverlay){ difficultyOverlay.hidden=false; difficultyOverlay.classList.add('show'); }
      } catch(err){
        console.error('[BB] btnStart handler error:', err);
        alert('Ошибка: ' + err.message);
      }
    });
  }
  if(difficultyCloseBtn){
    difficultyCloseBtn.addEventListener('click',()=>{
      if(difficultyOverlay){ difficultyOverlay.hidden=true; difficultyOverlay.classList.remove('show'); }
      if(btnStart)btnStart.focus();
    });
  }
  document.querySelectorAll('[data-difficulty]').forEach(button=>button.addEventListener('click',()=>{
    const difficulty=button.dataset.difficulty;
    if(!isValidDifficulty(difficulty))return;
    if(difficultyOverlay){ difficultyOverlay.hidden=true; difficultyOverlay.classList.remove('show'); }
    try {
      requestLandscapeMode();
      initAudio();
      sfx('menu');
      playMusicFile(currentMusicTrack);
      loadVisualAssets();
      startGame(false,difficulty);
    } catch(err){ console.error('[BB] difficulty start error:', err); alert('Ошибка: ' + err.message); }
  }));
  if(btnContinue){
    btnContinue.addEventListener('click', () => {
      try {
        requestLandscapeMode();
        initAudio();
        SaveSystem.load();
        playMusicFile(currentMusicTrack);
        sfx('menu');
        loadVisualAssets();
        startGame(true);
      } catch(err){
        console.error('[BB] btnContinue handler error:', err);
        alert('Ошибка: ' + err.message);
      }
    });
  }
  if(typeof setFPSCounterEnabled==='function')setFPSCounterEnabled(fpsCounterEnabled);
  try { setupButtons(); } catch(err){ console.error('[BB] setupButtons:', err); }
  try { setupFullscreen(); } catch(err){ console.error('[BB] setupFullscreen:', err); }
  try { initScene(); } catch(err){ console.error('[BB] initScene:', err); }
  try { createHunter(); } catch(err){ console.error('[BB] createHunter:', err); }
  try { setupMenuScene(); } catch(err){ console.error('[BB] setupMenuScene:', err); }
  try { animate(); } catch(err){ console.error('[BB] animate:', err); }
  const loadMenuModels = () => {
    try { loadVisualAssets(); } catch(err){ console.error('[BB] loadVisualAssets:', err); }
    try { prepareMusicTrack(currentMusicTrack); } catch(err){ console.warn('[BB] Не удалось подготовить фоновую музыку:', err); }
  };
  if(window.requestIdleCallback) window.requestIdleCallback(loadMenuModels,{timeout:2500});
  else window.setTimeout(loadMenuModels,1400);
  if(SaveSystem.hasSave() && btnContinue) btnContinue.style.display = 'block';
});

function setupFullscreen(){
  const btn = $('btnFullscreen');
  if(!btn) return;
  if(btn._fsSetup) return;
  btn._fsSetup = true;
  const getFsElement = () =>
    document.fullscreenElement || document.webkitFullscreenElement ||
    document.mozFullScreenElement || document.msFullscreenElement || null;
  const isSupported = () => {
    const el = document.documentElement;
    return !!(el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen);
  };
  const toggleFullscreen = (e) => {
    if(e){ e.preventDefault(); e.stopPropagation(); }
    try {
      if(!getFsElement()){
        if(!isSupported()){ if(typeof notify === 'function') notify('⛶ ПОЛНЫЙ ЭКРАН НЕ ПОДДЕРЖИВАЕТСЯ'); return; }
        const el = document.documentElement;
        const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
        const result = req.call(el);
        if(result && result.catch) result.catch(err => console.warn('Fullscreen request failed:', err));
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
        if(exit){ const r = exit.call(document); if(r && r.catch) r.catch(err => console.warn('Exit fullscreen failed:', err)); }
      }
    } catch(err){ console.warn('Fullscreen toggle error:', err); }
  };
  btn.addEventListener('click', toggleFullscreen);
  const updateIcon = () => {
    const isFs = !!getFsElement();
    btn.classList.toggle('active', isFs);
    btn.textContent = isFs ? '⤢' : '⛶';
    btn.title = isFs ? 'Выйти из полноэкранного режима' : 'Полный экран';
  };
  document.addEventListener('fullscreenchange', updateIcon);
  document.addEventListener('webkitfullscreenchange', updateIcon);
  document.addEventListener('mozfullscreenchange', updateIcon);
  document.addEventListener('MSFullscreenChange', updateIcon);
  updateIcon();
}


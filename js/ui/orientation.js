function getFullscreenElement(){
  return document.fullscreenElement||document.webkitFullscreenElement||document.mozFullScreenElement||document.msFullscreenElement||null;
}
async function requestLandscapeMode(){
  const root=document.documentElement;
  if(!getFullscreenElement()){
    const request=root.requestFullscreen||root.webkitRequestFullscreen||root.mozRequestFullScreen||root.msRequestFullscreen;
    if(request){
      try{const result=request.call(root);if(result&&result.then) await result;}
      catch(err){
        console.warn('[BB] Не удалось включить полный экран автоматически.',err);
        if(window.matchMedia('(orientation: landscape)').matches) notify('НАЖМИТЕ ⛶ ДЛЯ ПОЛНОГО ЭКРАНА');
      }
    }
  }
  if(screen.orientation&&typeof screen.orientation.unlock==='function'){
    try{screen.orientation.unlock();}
    catch(err){console.warn('[BB] Не удалось снять блокировку ориентации экрана.',err);}
  }
}
function requestFullscreenAfterRotation(){
  if(window.matchMedia('(orientation: landscape)').matches&&!getFullscreenElement()) requestLandscapeMode();
}

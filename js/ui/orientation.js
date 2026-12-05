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
  if(window.matchMedia('(orientation: portrait)').matches&&screen.orientation&&typeof screen.orientation.lock==='function'){
    try{await screen.orientation.lock('landscape');}
    catch(err){console.warn('[BB] Не удалось автоматически заблокировать горизонтальную ориентацию; поверните устройство вручную.',err);}
  }
}
function requestFullscreenAfterRotation(){
  if(window.matchMedia('(orientation: landscape)').matches&&!getFullscreenElement()) requestLandscapeMode();
}


function setupStick(el,knob,data,maxRadius,isMove){
  if(!el || !knob) return;
  if(el._stickSetup) return;
  el._stickSetup = true;
  const syncMovement=()=>{if(data===touchMoveData)updateCombinedMovement();};
  let activeTouchId=null;
  const start = (cx,cy)=>{
    data.active = true;
    const r = el.getBoundingClientRect();
    data.origin.x = r.left+r.width/2;
    data.origin.y = r.top+r.height/2;
    move(cx,cy);
  };
  const move = (cx,cy)=>{
    let dx = cx-data.origin.x, dy = cy-data.origin.y;
    const d = Math.sqrt(dx*dx+dy*dy);
    if(d > maxRadius){ dx = (dx/d)*maxRadius; dy = (dy/d)*maxRadius; }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    data.x = dx/maxRadius;
    data.y = dy/maxRadius;
    if(isMove){
      const mag = Math.sqrt(data.x*data.x+data.y*data.y);
      if(mag > 0.75) knob.classList.add('sprint'); else knob.classList.remove('sprint');
    }
    syncMovement();
  };
  const end = ()=>{
    data.active = false; data.x = 0; data.y = 0;
    activeTouchId=null;
    knob.style.transform = 'translate(-50%,-50%)';
    knob.classList.remove('sprint');
    syncMovement();
  };
  data.cancel=end;
  el.addEventListener('touchstart',(e)=>{
    e.preventDefault();e.stopPropagation();
    if(data.active || !e.changedTouches.length) return;
    const touch=e.changedTouches[0];
    activeTouchId=touch.identifier;
    start(touch.clientX,touch.clientY);
  },{passive:false});
  el.addEventListener('touchmove',(e)=>{
    if(!data.active || activeTouchId===null) return;
    const touch=Array.from(e.changedTouches).find(t=>t.identifier===activeTouchId);
    if(!touch) return;
    e.preventDefault();move(touch.clientX,touch.clientY);
  },{passive:false});
  const endTouch=(e)=>{
    if(activeTouchId===null) return;
    const ended=Array.from(e.changedTouches).some(t=>t.identifier===activeTouchId);
    if(ended){ e.preventDefault();end(); }
  };
  el.addEventListener('touchend',endTouch,{passive:false});
  el.addEventListener('touchcancel',endTouch,{passive:false});
  el.addEventListener('mousedown',(e)=>{if(data.active)return;activeTouchId=null;e.preventDefault();start(e.clientX,e.clientY);});
  window.addEventListener('mousemove',(e)=>{if(data.active)move(e.clientX,e.clientY);});
  window.addEventListener('mouseup',()=>{if(data.active)end();});
}

function updateCombinedMovement(){
  const canMove=(gameMode===GameMode.PLAYING||gameMode===GameMode.DREAM)&&!player.isDead&&!stairFallAnimation&&(!window.Tutorial||Tutorial.isInputAllowed('move'));
  const keys=keyboardInput.keys;
  const keyX=canMove?((keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)):0;
  const keyY=canMove?((keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)):0;
  const touchX=canMove&&touchMoveData.active?touchMoveData.x:0;
  const touchY=canMove&&touchMoveData.active?touchMoveData.y:0;
  let x=touchX+keyX,y=touchY+keyY;
  const magnitude=Math.hypot(x,y);
  if(magnitude>1){x/=magnitude;y/=magnitude;}
  moveData.x=x;moveData.y=y;moveData.active=magnitude>0.03;
  const touchMagnitude=Math.hypot(touchX,touchY);
  const keyboardMoving=keyX!==0||keyY!==0;
  const sprintHeld=keys.has('ShiftLeft')||keys.has('ShiftRight');
  moveData.sprinting=moveData.active&&(touchMagnitude>0.75||(keyboardMoving&&sprintHeld));
  if(moveData.active&&window.Tutorial)Tutorial.onAction('move',magnitude);
}

function getPointerLockedElement(){
  return document.pointerLockElement||document.mozPointerLockElement||document.webkitPointerLockElement||null;
}
function releaseDesktopPointerLock(){
  if(!getPointerLockedElement())return;
  const exit=document.exitPointerLock||document.mozExitPointerLock||document.webkitExitPointerLock;
  if(exit){try{exit.call(document);}catch(e){}}
}
function desktopUiIsOpen(){
  return !!document.querySelector('#lanternMenu.active,#weaponMenu.active,#teleportMenu.active,#gemMenu.active,#pauseMenu.active,#settingsMenu.active,#stagePlanOverlay.show');
}
function isTextEntryTarget(target){
  return !!(target&&typeof target.closest==='function'&&target.closest('input,textarea,select,[contenteditable="true"]'));
}
function activateDesktopInteraction(){
  if(player.isDead||player.isAttacking||player.isDodging||stairFallAnimation||desktopUiIsOpen())return;
  if(gameMode===GameMode.PLAYING){
    if($('worldInteractPrompt').classList.contains('show'))activateNearbyWorldObject();
    else if($('lanternPrompt').classList.contains('show'))openLanternMenu();
  }else if(gameMode===GameMode.DREAM&&$('dollPrompt').classList.contains('show'))openWeaponMenu();
}
function setupDesktopControls(beginAttack,endAttack){
  if(setupDesktopControls._done)return;
  setupDesktopControls._done=true;
  desktopInputAvailable=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.documentElement.classList.toggle('desktop-input-available',desktopInputAvailable);
  const hint=$('desktopControlsHint'),lockStatus=$('mouseLockStatus');
  let desktopCharging=false;
  let pointerLockUnavailable=false;
  let fallbackMouseGesture=null;
  const canvas=()=>renderer&&renderer.domElement;
  const isLocked=()=>!!canvas()&&getPointerLockedElement()===canvas();
  const updateLockStatus=()=>{
    if(lockStatus)lockStatus.textContent=isLocked()?'Мышь захвачена — Esc освобождает курсор.':'Кликните по сцене для обзора мышью — Esc отпускает курсор.';
    if(hint)hint.classList.toggle('mouse-locked',isLocked());
    if(!isLocked()&&desktopCharging){desktopCharging=false;endAttack(null);}
  };
  const movementCodes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
  const supportsPointerLock=()=>{
    const element=canvas();
    return !pointerLockUnavailable&&!!element&&(element.requestPointerLock||element.mozRequestPointerLock||element.webkitRequestPointerLock);
  };
  const pointerLockFailed=()=>{
    pointerLockUnavailable=true;
    if(lockStatus)lockStatus.textContent='Pointer Lock недоступен — перетаскивайте сцену для обзора.';
  };

  const requestMouseLock=(e)=>{
    if(!desktopInputAvailable||pointerLockUnavailable||e.pointerType!=='mouse'||e.button!==0||gameMode!==GameMode.PLAYING)return;
    if(!e.target||typeof e.target.closest!=='function'||!e.target.closest('#canvas-container')||getPointerLockedElement())return;
    const element=canvas();
    const request=element&&(element.requestPointerLock||element.mozRequestPointerLock||element.webkitRequestPointerLock);
    if(!request){pointerLockFailed();return;}
    e.preventDefault();e.stopImmediatePropagation();
    try{
      const result=request.call(element);
      if(result&&typeof result.catch==='function')result.catch(pointerLockFailed);
    }catch(error){pointerLockFailed();}
  };
  document.addEventListener('pointerdown',requestMouseLock,true);
  document.addEventListener('pointerdown',e=>{
    if(!desktopInputAvailable||e.pointerType!=='mouse'||e.button!==0||gameMode!==GameMode.PLAYING||stairFallAnimation||isLocked()||supportsPointerLock())return;
    if(e.target&&typeof e.target.closest==='function'&&e.target.closest('#canvas-container'))fallbackMouseGesture={id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false};
  },true);
  document.addEventListener('pointermove',e=>{
    if(!fallbackMouseGesture||fallbackMouseGesture.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-fallbackMouseGesture.x,e.clientY-fallbackMouseGesture.y)>5)fallbackMouseGesture.dragged=true;
  },true);
  document.addEventListener('pointerup',e=>{
    if(!fallbackMouseGesture||fallbackMouseGesture.id!==e.pointerId)return;
    const gesture=fallbackMouseGesture;fallbackMouseGesture=null;
    if(!gesture.dragged&&gameMode===GameMode.PLAYING&&!stairFallAnimation){const syntheticEvent={preventDefault(){},stopPropagation(){}};beginAttack(syntheticEvent);endAttack(syntheticEvent);}
  },true);
  document.addEventListener('pointercancel',e=>{if(fallbackMouseGesture&&fallbackMouseGesture.id===e.pointerId)fallbackMouseGesture=null;},true);
  document.addEventListener('pointerlockchange',updateLockStatus);
  document.addEventListener('mozpointerlockchange',updateLockStatus);
  document.addEventListener('webkitpointerlockchange',updateLockStatus);
  document.addEventListener('pointerlockerror',pointerLockFailed);
  document.addEventListener('mozpointerlockerror',pointerLockFailed);
  document.addEventListener('webkitpointerlockerror',pointerLockFailed);
  document.addEventListener('mousemove',e=>{
    if(!desktopInputAvailable||!isLocked()||gameMode!==GameMode.PLAYING)return;
    if(window.Tutorial&&!Tutorial.isInputAllowed('camera'))return;
    if(window.Tutorial)Tutorial.onAction('camera',Math.hypot(e.movementX||0,e.movementY||0));
    cameraAngle-=(e.movementX||0)*MOUSE_LOOK_SENSITIVITY*camSensitivity*horizontalCamSensitivity;
    const movementY=e.movementY||0;
    const yDir=invertY?movementY:-movementY;
    cameraHeight=Math.max(0.75,Math.min(16,cameraHeight+yDir*MOUSE_LOOK_VERTICAL_SENSITIVITY*camSensitivity*verticalCamSensitivity));
  });
  document.addEventListener('mousedown',e=>{
    if(!desktopInputAvailable||gameMode!==GameMode.PLAYING||stairFallAnimation)return;
    const locked=isLocked();
    const onGameSurface=!!(e.target&&typeof e.target.closest==='function'&&e.target.closest('#canvas-container'));
    if(!locked&&supportsPointerLock())return;
    if(!locked&&!onGameSurface)return;
    if(!locked&&!supportsPointerLock()&&e.button===0)return;
    if(e.button===0){e.preventDefault();beginAttack(e);desktopCharging=player.isCharging;}
    else if(e.button===2){e.preventDefault();performPistolShot();}
  },true);
  document.addEventListener('mouseup',e=>{
    if(e.button===0&&desktopCharging){desktopCharging=false;endAttack(e);}
  },true);
  document.addEventListener('contextmenu',e=>{
    if(desktopInputAvailable&&(isLocked()||(e.target&&typeof e.target.closest==='function'&&e.target.closest('#canvas-container'))))e.preventDefault();
  });
  document.addEventListener('keydown',e=>{
    if(isTextEntryTarget(e.target))return;
    if(e.code==='Space'&&e.target&&typeof e.target.closest==='function'&&e.target.closest('button,[role="button"]'))return;
    const activeMode=gameMode===GameMode.PLAYING||gameMode===GameMode.DREAM;
    if(!activeMode||desktopUiIsOpen())return;
    if(movementCodes.has(e.code)){
      if(e.code.startsWith('Arrow')||e.code==='ShiftLeft'||e.code==='ShiftRight')e.preventDefault();
      keyboardInput.keys.add(e.code);updateCombinedMovement();return;
    }
    if(e.repeat)return;
    if(e.code==='Space'){
      e.preventDefault();
      if(gameMode===GameMode.PLAYING){initAudio();performDodge();}
    }else if(e.code==='KeyE'){
      e.preventDefault();initAudio();activateDesktopInteraction();
    }else if(gameMode===GameMode.PLAYING&&e.code==='KeyQ'){
      e.preventDefault();initAudio();useVial();
    }else if(gameMode===GameMode.PLAYING&&e.code==='KeyF'){
      e.preventDefault();initAudio();performTransform();
    }else if(gameMode===GameMode.PLAYING&&e.code==='KeyC'){
      e.preventDefault();initAudio();toggleLockOn();
    }else if(gameMode===GameMode.PLAYING&&['Digit1','Digit2','Digit3'].includes(e.code)){
      e.preventDefault();initAudio();useToolItem(({Digit1:'molotov',Digit2:'knife',Digit3:'firepaper'})[e.code]);
    }
  });
  document.addEventListener('keyup',e=>{
    if(keyboardInput.keys.delete(e.code))updateCombinedMovement();
  });
  const clearKeyboardInput=()=>{fallbackMouseGesture=null;keyboardInput.keys.clear();updateCombinedMovement();if(desktopCharging){desktopCharging=false;endAttack(null);}};
  window.addEventListener('blur',clearKeyboardInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeyboardInput();});
  moveData.cancel=()=>{
    if(typeof touchMoveData.cancel==='function')touchMoveData.cancel();
    else{touchMoveData.active=false;touchMoveData.x=0;touchMoveData.y=0;updateCombinedMovement();}
  };
  updateLockStatus();
}

function setupCameraSwipe(){
  if(setupCameraSwipe._done) return;
  setupCameraSwipe._done = true;

  let cameraPointerId = null;
  let moved = false;
  let lastX = 0, lastY = 0;
  let lastTapTime = 0, lastTapX = 0, lastTapY = 0;

  const isInteractive = (el) => {
    if(!el || typeof el.closest !== 'function') return false;
    return !!(
      el.closest('.act-btn') ||
      el.closest('.vial-btn') ||
      el.closest('.left-stick') ||
      el.closest('.tool-slot') ||
      el.closest('#lanternPrompt') ||
      el.closest('#dollPrompt') ||
      el.closest('#worldInteractPrompt') ||
      el.closest('.pause-btn') ||
      el.closest('.fullscreen-btn') ||
      el.closest('.settings-btn') ||
      el.closest('.dev-constructor-btn') ||
      el.closest('.dream-panel') ||
      el.closest('.pause-panel') ||
      el.closest('.settings-panel') ||
      el.closest('.lantern-panel')
    );
  };

  const start = (cx, cy, target, pointerId) => {
    if(gameMode !== GameMode.PLAYING || stairFallAnimation){ lastTapTime=0; return; }
    if(window.Tutorial&&!Tutorial.isInputAllowed('camera')){lastTapTime=0;return;}
    if(isInteractive(target)){ lastTapTime=0; return; }
    if(getPointerLockedElement()){ lastTapTime=0; return; }
    if(cameraPointerId !== null){ lastTapTime=0; return; }
    cameraPointerId = pointerId;
    moved = false;
    lastX = cx;
    lastY = cy;
  };

  const move = (cx, cy, pointerId) => {
    if(cameraPointerId !== pointerId) return;
    if(window.Tutorial&&!Tutorial.isInputAllowed('camera')){cameraPointerId=null;lastTapTime=0;return;}
    if(stairFallAnimation){ cameraPointerId=null;lastTapTime=0;return; }
    const dx = cx - lastX;
    const dy = cy - lastY;
    if(window.Tutorial)Tutorial.onAction('camera',Math.hypot(dx,dy));
    if(Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
    cameraAngle -= dx * 0.005 * camSensitivity * horizontalCamSensitivity;
    const yDir = invertY ? dy : -dy;
    cameraHeight = Math.max(0.75, Math.min(16, cameraHeight + yDir * 0.015 * camSensitivity * verticalCamSensitivity));
    lastX = cx;
    lastY = cy;
  };

  const end = (cx, cy, pointerId, allowDoubleTapDodge=true) => {
    if(cameraPointerId !== pointerId) return;
    cameraPointerId = null;
    if(window.Tutorial&&!Tutorial.isInputAllowed('dodge')){lastTapTime=0;return;}
    if(!moved){
      if(!allowDoubleTapDodge){lastTapTime=0;return;}
      const now = Date.now();
      const tapDist = Math.hypot(cx - lastTapX, cy - lastTapY);
      if(now - lastTapTime < 300 && tapDist < 50){
        performDodge();
        lastTapTime = 0;
      } else {
        lastTapTime = now;
        lastTapX = cx;
        lastTapY = cy;
      }
    } else lastTapTime=0;
  };

  document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse' && e.button!==0) return;
    start(e.clientX,e.clientY,e.target,e.pointerId);
  });
  document.addEventListener('pointermove',e=>{
    if(cameraPointerId!==e.pointerId) return;
    if(e.cancelable) e.preventDefault();
    move(e.clientX,e.clientY,e.pointerId);
  },{passive:false});
  document.addEventListener('pointerup',e=>end(e.clientX,e.clientY,e.pointerId,e.pointerType!=='mouse'));
  document.addEventListener('pointercancel',e=>{
    if(cameraPointerId===e.pointerId){ cameraPointerId=null; lastTapTime=0; }
  });
  const cancelCameraPointer=()=>{cameraPointerId=null;lastTapTime=0;};
  window.addEventListener('blur',cancelCameraPointer);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelCameraPointer();});
}


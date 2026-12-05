/* Независимый адаптивный туториал. Игровые правила и физику не изменяет. */
(()=>{
  'use strict';
  const STORAGE_KEY='bb_tutorial_completed_v1';
  const SHOW_ON_START_KEY='bb_tutorial_show_on_start_v1';
  const STEP_ACTIONS=['move','camera','attack',null,'heal','map','lockon'];
  const state={active:false,adapting:false,step:0,cameraMotion:0,timer:null,started:false,mapOpened:false};
  let overlay,card,focus,headline,detail,status,skipButton;

  const coarsePointer=()=>{
    try{return window.matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints||0)>0;}
    catch(error){return (navigator.maxTouchPoints||0)>0;}
  };
  const deviceLabel=()=>coarsePointer()?'mobile':'desktop';
  const currentAction=()=>state.active&&!state.adapting?STEP_ACTIONS[state.step]:null;
  const allowed=(action)=>!state.active||state.adapting||currentAction()===action;
  const isSkipTarget=(target)=>!!(target&&target.closest&&target.closest('#tutorialSkip'));
  const targetIs=(target,selector)=>!!(target&&target.closest&&target.closest(selector));
  const stagePointAllowed=(event)=>{
    if(!targetIs(event.target,'#canvas-container'))return false;
    if(deviceLabel()==='mobile' && event.pointerType!=='mouse')return event.clientX>=window.innerWidth*0.5;
    return true;
  };
  function stopEvent(event){
    if(event.cancelable)event.preventDefault();
    event.stopImmediatePropagation();
  }
  function clearTimer(){
    if(state.timer!==null){clearInterval(state.timer);clearTimeout(state.timer);state.timer=null;}
  }
  function readShowOnStart(){
    try{return localStorage.getItem(SHOW_ON_START_KEY)!=='0';}
    catch(error){return true;}
  }
  function writeShowOnStart(enabled){
    try{localStorage.setItem(SHOW_ON_START_KEY,enabled?'1':'0');}
    catch(error){console.warn('[BB] Не удалось сохранить настройку туториала:',error);}
  }
  function nextStep(){
    if(!state.active)return;
    clearTimer();state.step+=1;renderStep();
  }
  function installInputGate(){
    document.addEventListener('keydown',event=>{
      if(!state.active||state.adapting||isSkipTarget(event.target))return;
      const action=currentAction();
      const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code);
      if(action==='move'&&movement)return;
      if(action==='heal'&&event.code==='KeyQ'){completeAction('heal');return;}
      if(action==='lockon'&&event.code==='KeyC'){completeAction('lockon');return;}
      stopEvent(event);
    },true);
    ['pointerdown','mousedown','touchstart','click'].forEach(type=>document.addEventListener(type,event=>{
      if(!state.active||state.adapting||isSkipTarget(event.target))return;
      if(state.step===3){nextStep();stopEvent(event);return;}
      const action=currentAction();
      let pass=false,triggeredAction=null;
      if(action==='move')pass=targetIs(event.target,'#leftStick');
      else if(action==='camera')pass=stagePointAllowed(event);
      else if(action==='attack'){
        pass=targetIs(event.target,'#btnAttack') ||
          (targetIs(event.target,'#canvas-container')&&event.button===0&&event.pointerType!=='touch');
      }else if(action==='heal'){
        pass=targetIs(event.target,'#btnVial');if(pass)triggeredAction='heal';
      }else if(action==='map'){
        if(state.mapOpened){
          const mapOverlay=document.getElementById('stagePlanOverlay');
          pass=targetIs(event.target,'#stagePlanClose')||!!(mapOverlay&&event.target===mapOverlay);
        }else pass=targetIs(event.target,'#minimapCanvas');
      }else if(action==='lockon'){
        pass=targetIs(event.target,'#btnLockOn');if(pass)triggeredAction='lockon';
      }
      if(!pass){stopEvent(event);return;}
      if(triggeredAction)completeAction(triggeredAction);
    },true));
    document.addEventListener('contextmenu',event=>{
      if(state.active&&!state.adapting)stopEvent(event);
    },true);
  }

  function watchStagePlan(){
    const mapOverlay=document.getElementById('stagePlanOverlay');
    if(!mapOverlay||typeof MutationObserver==='undefined')return;
    state.mapOpened=mapOverlay.classList.contains('show');
    const observer=new MutationObserver(()=>{
      const isOpen=mapOverlay.classList.contains('show');
      const wasOpen=state.mapOpened;state.mapOpened=isOpen;
      if(wasOpen&&!isOpen&&state.active&&state.step===5&&!state.adapting)completeAction('map');
      else if(isOpen&&state.active&&state.step===5&&!state.adapting){
        headline.textContent='Карта. Нажмите крестик ×, чтобы закрыть карту и продолжить.';
        positionFocus();requestAnimationFrame(positionFocus);
      }
    });
    observer.observe(mapOverlay,{attributes:true,attributeFilter:['class']});
  }

  function ensureUi(){
    if(overlay)return;
    const style=document.createElement('style');
    style.textContent=`
      #tutorialOverlay{position:fixed;inset:0;z-index:8000;display:none;pointer-events:none;opacity:0;transition:opacity .32s ease;font-family:'Cinzel',serif;color:#f1d88c}
      #tutorialOverlay.active{display:block;opacity:1}
      #tutorialOverlay .tutorial-focus{position:fixed;left:50%;top:50%;width:160px;height:100px;transform:translate(-50%,-50%);border:2px solid rgba(255,218,125,.96);border-radius:16px;box-shadow:0 0 22px rgba(255,190,75,.8),0 0 0 150vmax rgba(0,0,0,.58);transition:left .42s ease,top .42s ease,width .42s ease,height .42s ease,border-radius .42s ease,opacity .25s ease;animation:tutorialPulse 1.4s ease-in-out infinite;}
      #tutorialOverlay.adapting .tutorial-focus{opacity:0;box-shadow:none;animation:none}
      #tutorialCard{position:fixed;top:max(18px,6vh);left:50%;transform:translateX(-50%);width:min(560px,calc(100vw - 28px));padding:15px 20px 13px;text-align:center;background:linear-gradient(145deg,rgba(15,9,7,.97),rgba(4,4,7,.97));border:1px solid rgba(220,177,83,.8);border-radius:8px;box-shadow:0 10px 34px rgba(0,0,0,.62),inset 0 0 22px rgba(125,74,18,.12);pointer-events:auto;}
      #tutorialHeadline{font:700 clamp(15px,2.4vw,21px) 'Cinzel Decorative','Cinzel',serif;letter-spacing:1.4px;color:#f1d88c;text-shadow:0 0 13px rgba(219,169,68,.3)}
      #tutorialDetail{margin-top:7px;font:500 13px/1.45 'Cinzel',serif;color:#d3c5a0;letter-spacing:.25px}
      #tutorialStatus{min-height:16px;margin-top:8px;color:#bca56c;font:11px 'Cinzel',serif;letter-spacing:1.2px}
      #tutorialSkip{margin-top:8px;padding:7px 13px;background:rgba(33,23,13,.9);border:1px solid rgba(184,148,71,.6);border-radius:4px;color:#c5b17c;font:700 10px 'Cinzel',serif;letter-spacing:1.5px;cursor:pointer;pointer-events:auto;touch-action:manipulation;}
      #tutorialSkip:hover,#tutorialSkip:focus-visible{border-color:#f1d88c;color:#fff1c1;outline:none;box-shadow:0 0 12px rgba(225,182,88,.25)}
      #tutorialOverlay.adapting #tutorialCard{border-color:rgba(155,185,126,.75)}
      #tutorialOverlay.adapting #tutorialHeadline{color:#d3e3b9}
      .tutorial-proxy-label{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);font:700 14px 'Cinzel',serif;letter-spacing:2px;color:#ffe8a8;text-shadow:0 2px 8px #000;white-space:nowrap}
      #tutorialOverlay.adapting .tutorial-proxy-label{opacity:0}
      @keyframes tutorialPulse{0%,100%{filter:brightness(.9);box-shadow:0 0 16px rgba(255,190,75,.65),0 0 0 150vmax rgba(0,0,0,.58)}50%{filter:brightness(1.18);box-shadow:0 0 28px rgba(255,214,110,.96),0 0 0 150vmax rgba(0,0,0,.58)}}
      @media(max-width:700px),(pointer:coarse){#tutorialCard{top:max(8px,2vh);width:min(280px,calc(100vw - 20px));padding:8px 9px 7px}#tutorialHeadline{font-size:clamp(11px,4vw,14px);letter-spacing:.7px}#tutorialDetail{margin-top:4px;font-size:10px;line-height:1.3}#tutorialStatus{min-height:12px;margin-top:5px;font-size:9px;letter-spacing:.6px}#tutorialSkip{margin-top:5px;padding:5px 8px;font-size:8px;letter-spacing:.8px}}
      @media(prefers-reduced-motion:reduce){#tutorialOverlay,#tutorialOverlay *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
    `;
    document.head.appendChild(style);
    overlay=document.createElement('div');overlay.id='tutorialOverlay';overlay.setAttribute('aria-live','polite');
    overlay.innerHTML='<div class="tutorial-focus" aria-hidden="true"></div><div class="tutorial-proxy-label" aria-hidden="true"></div><section id="tutorialCard" role="status"><div id="tutorialHeadline"></div><div id="tutorialDetail"></div><div id="tutorialStatus"></div><button id="tutorialSkip" type="button">Пропустить обучение</button></section>';
    document.body.appendChild(overlay);
    status=document.createElement('div');status.id='tutorialAdaptNotice';
    status.style.cssText="position:fixed;z-index:7999;top:18px;left:50%;transform:translateX(-50%);display:none;max-width:calc(100vw - 24px);padding:9px 16px;border:1px solid rgba(155,185,126,.68);border-radius:6px;background:rgba(8,12,8,.88);color:#d3e3b9;text-align:center;font:600 12px 'Cinzel',serif;letter-spacing:.6px;pointer-events:none;opacity:0;transition:opacity .28s;";
    document.body.appendChild(status);
    card=overlay.querySelector('#tutorialCard');focus=overlay.querySelector('.tutorial-focus');headline=overlay.querySelector('#tutorialHeadline');detail=overlay.querySelector('#tutorialDetail');skipButton=overlay.querySelector('#tutorialSkip');
    skipButton.addEventListener('click',skip);
    window.addEventListener('resize',positionFocus);
    window.addEventListener('orientationchange',positionFocus);
    watchStagePlan();
  }

  function focusBox(){
    const mobile=deviceLabel()==='mobile';
    let rect=null,label='';
    if(state.step===0){
      if(mobile){const el=document.getElementById('leftStick');if(el)rect=el.getBoundingClientRect();label='ЛЕВЫЙ СТИК';}
      else{rect={left:window.innerWidth*.5-90,top:window.innerHeight*.7,width:180,height:96};label='W  A  S  D';}
    }else if(state.step===1){
      if(mobile){rect={left:window.innerWidth*.72-70,top:window.innerHeight*.52-65,width:140,height:130};label='ОБЗОР: ПРОВЕДИТЕ СПРАВА';}
      else{rect={left:window.innerWidth*.76-78,top:window.innerHeight*.48-58,width:156,height:116};label='ПОВЕРНИТЕ МЫШЬ';}
    }else if(state.step===2){
      if(mobile){const el=document.getElementById('btnAttack');if(el)rect=el.getBoundingClientRect();label='АТАКА';}
      else{rect={left:window.innerWidth*.5-80,top:window.innerHeight*.68,width:160,height:94};label='ЛКМ';}
    }else if(state.step===3){
      const el=document.querySelector('.hp-wrap .hp-bg')||document.getElementById('hpFill');
      if(el)rect=el.getBoundingClientRect();label='ЗДОРОВЬЕ';
    }else if(state.step===4){
      const el=mobile?document.getElementById('btnVial'):document.querySelector('#desktopControlsHint .desktop-hint-line:nth-child(2)');
      if(el)rect=el.getBoundingClientRect();label=mobile?'КНОПКА ЛЕЧЕНИЯ':'Q · ЛЕЧЕНИЕ';
    }else if(state.step===5){
      const el=document.getElementById(state.mapOpened?'stagePlanClose':'minimapCanvas');
      if(el)rect=el.getBoundingClientRect();
      label=state.mapOpened?'':(mobile?'МИНИ-КАРТА':'КЛИКНИТЕ ПО МИНИ-КАРТЕ');
    }else{
      const el=mobile?document.getElementById('btnLockOn'):document.querySelector('#desktopControlsHint .desktop-hint-line:nth-child(2)');
      if(el)rect=el.getBoundingClientRect();label=mobile?'ЗАХВАТ ЦЕЛИ':'C · ЗАХВАТ ЦЕЛИ';
    }
    return {rect,label};
  }
  function positionFocus(){
    if(!focus||!state.active)return;
    const {rect,label}=focusBox();if(!rect)return;
    const compact=state.step===5&&state.mapOpened;
    const pad=compact?6:(deviceLabel()==='mobile'?12:10);
    focus.style.left=`${rect.left+rect.width/2}px`;focus.style.top=`${rect.top+rect.height/2}px`;
    focus.style.width=`${Math.max(compact?44:64,rect.width+pad*2)}px`;focus.style.height=`${Math.max(compact?44:56,rect.height+pad*2)}px`;
    focus.style.borderRadius=(state.step===1&&deviceLabel()==='mobile')?'24px':'16px';
    overlay.querySelector('.tutorial-proxy-label').textContent=label;
    overlay.querySelector('.tutorial-proxy-label').style.left=`${rect.left+rect.width/2}px`;
    overlay.querySelector('.tutorial-proxy-label').style.top=`${rect.top+rect.height/2}px`;
  }
  function checkLockOnTarget(){
    if(!state.active||state.adapting||state.step!==6)return false;
    if(typeof getNearestLockOnTarget!=='function'||!getNearestLockOnTarget()){
      finish();return false;
    }
    return true;
  }
  function renderStep(){
    ensureUi();state.active=true;state.adapting=false;state.cameraMotion=0;
    clearHeldInput();status.style.display='none';status.style.opacity='0';
    overlay.classList.remove('adapting');overlay.classList.add('active');
    if(state.step===6){
      if(!checkLockOnTarget())return;
      if(typeof updateLockOnButton==='function')updateLockOnButton();
    }
    const mobile=deviceLabel()==='mobile';
    const autoLock=typeof autoLockOnEnabled!=='undefined'&&autoLockOnEnabled;
    const content=[
      {title:'Движение',body:mobile?'Используйте левый стик, чтобы начать идти.':'Используйте WASD, чтобы начать идти.'},
      {title:'Обзор',body:mobile?'Проведите пальцем по правой части экрана.':'Поверните камеру мышью.'},
      {title:'Атака',body:mobile?'Нажмите кнопку атаки.':'Нажмите ЛКМ.'},
      {title:'Здоровье',body:'Следите за уровнем жизни в бою.'},
      {title:'Лечение',body:mobile?'Нажмите кнопку лечения, чтобы восстановить здоровье.':'Нажмите Q, чтобы восстановить здоровье.'},
      {title:'Карта',body:state.mapOpened?'Нажмите крестик ×, чтобы закрыть карту и продолжить.':(mobile?'Нажмите на мини-карту, чтобы ориентироваться на местности.':'Кликните по мини-карте, чтобы ориентироваться на местности.')},
      {title:'Захват цели',body:autoLock?(mobile?'Автозахват включён. Нажмите кнопку, чтобы приостановить его; повторное нажатие возобновляет автозахват.':'Автозахват включён. Нажмите C, чтобы приостановить его; повторное нажатие возобновляет автозахват.'):(mobile?'Нажмите кнопку захвата цели, чтобы зафиксировать камеру на враге.':'Нажмите C, чтобы зафиксировать камеру на враге.')}
    ][state.step];
    headline.textContent=`${content.title}. ${content.body}`;
    if(state.step===3){
      detail.textContent='Шаг 4 из 7 · коснитесь экрана или дождитесь перехода';
      status.style.display='block';status.style.opacity='1';status.textContent='Продолжим автоматически через 3 секунды.';
      state.timer=setTimeout(nextStep,3000);
    }else detail.textContent=`Шаг ${state.step+1} из 7 · Выполните действие, чтобы продолжить`;
    skipButton.style.display='';positionFocus();
    requestAnimationFrame(positionFocus);
    if(state.step===6)state.timer=setInterval(()=>{
      if(!checkLockOnTarget())return;
      if(typeof updateLockOnButton==='function')updateLockOnButton();
      positionFocus();
    },200);
  }
  function finish(){
    state.active=false;state.adapting=false;state.started=true;clearTimer();
    clearHeldInput();
    try{localStorage.setItem(STORAGE_KEY,'1');}catch(error){}
    if(overlay){overlay.classList.remove('adapting');overlay.classList.remove('active');}
    if(status){status.style.opacity='0';window.setTimeout(()=>{if(status)status.style.display='none';},300);}
  }
  function cancel(){
    state.active=false;state.adapting=false;clearTimer();clearHeldInput();
    if(overlay){overlay.classList.remove('adapting');overlay.classList.remove('active');}
    if(status){status.style.opacity='0';status.style.display='none';}
  }
  function skip(){finish();}
  function resetCompletion(){
    try{localStorage.removeItem(STORAGE_KEY);}catch(error){console.warn('[BB] Не удалось сбросить прохождение туториала:',error);}
    state.started=false;state.step=0;state.cameraMotion=0;
    if(state.active)cancel();
  }
  function completeAction(action){
    if(!state.active||state.adapting||currentAction()!==action)return;
    if(action==='lockon'){finish();return;}
    state.adapting=true;state.cameraMotion=0;overlay.classList.add('adapting');overlay.classList.remove('active');
    status.style.display='block';status.style.opacity='1';
    const deadline=Date.now()+3000;
    let remaining=3;
    status.textContent=`Свободная практика · следующий шаг через ${remaining.toFixed(1)} сек.`;
    clearTimer();
    state.timer=setInterval(()=>{
      remaining=Math.max(0,(deadline-Date.now())/1000);
      if(remaining<=0){clearTimer();state.step+=1;renderStep();return;}
      status.textContent=`Свободная практика · следующий шаг через ${remaining.toFixed(1)} сек.`;
    },50);
  }
  function clearHeldInput(){
    try{if(typeof keyboardInput!=='undefined'&&keyboardInput.keys)keyboardInput.keys.clear();}catch(error){}
    try{if(typeof moveData!=='undefined'&&typeof moveData.cancel==='function')moveData.cancel();}catch(error){}
    try{if(typeof touchMoveData!=='undefined'&&typeof touchMoveData.cancel==='function')touchMoveData.cancel();}catch(error){}
  }

  const api={
    startIfNeeded(){
      if(state.started||state.active||gameMode!==GameMode.PLAYING)return;
      if(!readShowOnStart()){state.started=true;return;}
      let completed=false;try{completed=localStorage.getItem(STORAGE_KEY)==='1';}catch(error){}
      if(completed){state.started=true;return;}
      state.started=true;state.step=0;ensureUi();renderStep();
    },
    isShowOnStart:readShowOnStart,
    setShowOnStart(enabled){
      const show=!!enabled;writeShowOnStart(show);
      if(!show&&state.active)cancel();
    },
    resetCompletion,
    isInputAllowed:allowed,
    onAction(action,amount=1){
      if(!state.active||state.adapting||currentAction()!==action)return;
      if(action==='camera'){
        state.cameraMotion+=Math.max(0,Number(amount)||0);
        if(state.cameraMotion<10)return;
      }else if(action==='move'&&amount<0.03)return;
      completeAction(action);
    },
    getState(){return {active:state.active,adapting:state.adapting,step:state.step,device:deviceLabel()};}
  };
  window.Tutorial=api;
  installInputGate();
})();

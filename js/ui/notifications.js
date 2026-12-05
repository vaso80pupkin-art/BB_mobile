function unlockAchievement(id){
  if(unlockedAchievements[id]) return;
  const ach = ACHIEVEMENTS.find(a => a.id === id);
  if(!ach) return;
  unlockedAchievements[id] = true;
  sfx('ach');
  const popup = $('achPopup');
  if(!popup) return;
  $('achIcon').textContent = ach.icon;
  $('achName').textContent = ach.name;
  popup.classList.add('show');
  clearTimeout(popup._t);
  popup._t = setTimeout(()=>popup.classList.remove('show'), 3500);
  SaveSystem.save();
}
function discoverBestiary(id){
  if(discoveredBestiary[id]) return;
  discoveredBestiary[id] = true;
  SaveSystem.save();
}
function notify(t, rally, beast, frenzy){
  const n = $('notif');
  if(!n) return;
  n.classList.remove('show','notif-long');
  n.style.removeProperty('top');
  n.style.removeProperty('left');
  n.style.removeProperty('right');
  n.textContent = t;
  n.classList.toggle('rally',!!rally);
  n.classList.toggle('beast',!!beast);
  n.classList.toggle('frenzy',!!frenzy);
  const messageRect=n.getBoundingClientRect();
  const bars=Array.from(document.querySelectorAll('.stam-bg,.frenzy-bg')).map(bar=>bar.getBoundingClientRect()).filter(rect=>rect.width>0&&rect.height>0);
  const overlapsBars=String(t).length>28&&bars.some(rect=>{
    return messageRect.left<rect.right&&messageRect.right>rect.left&&messageRect.top<rect.bottom&&messageRect.bottom>rect.top;
  });
  n.classList.toggle('notif-long',overlapsBars);
  if(overlapsBars){
    const minimap=document.querySelector('.minimap'), mapRect=minimap&&minimap.getBoundingClientRect();
    n.style.left=Math.ceil(mapRect&&mapRect.width?mapRect.right+10:135)+'px';
    n.style.right='12px';
    n.style.top=Math.ceil(Math.max(...bars.map(rect=>rect.bottom))+8)+'px';
  }
  n.classList.add('show');
  clearTimeout(n._t);
  n._t = setTimeout(()=>n.classList.remove('show'),1800);
}
function showSpecialMessage(text, dur=2800){
  const ov = $('preyOverlay'), tx = $('preyText');
  if(!ov || !tx) return;
  tx.textContent = text;
  tx.style.animation = 'none'; void tx.offsetWidth;
  tx.style.animation = 'preyPulse 0.8s ease-out';
  ov.classList.add('show');
  clearTimeout(ov._t);
  ov._t = setTimeout(()=>ov.classList.remove('show'), dur);
}
function showTutorial(t,dur=2500){
  const el = $('tutorial');
  if(!el) return;
  el.textContent = t; el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(()=>el.classList.remove('show'),dur);
}
function showBloodstainHint(text, dur=1800){
  const el = $('bloodstainHint');
  if(!el) return;
  el.textContent = text; el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(()=>el.classList.remove('show'), dur);
}


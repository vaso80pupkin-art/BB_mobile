function checkLanternProximity(){
  nearbyLantern = null;
  let minD = 3.5;
  lanterns.forEach(l=>{
    const d = hunter.position.distanceTo(l.mesh.position);
    if(d < minD){ minD = d; nearbyLantern = l; }
  });
  const prompt = $('lanternPrompt');
  const menuOpen = $('lanternMenu').classList.contains('active');
  const settingsOpen = $('settingsMenu').classList.contains('active');
  if(nearbyLantern && !player.isAttacking && !player.isDodging && !menuOpen && !settingsOpen && gameMode === GameMode.PLAYING){
    prompt.classList.add('show');
  } else prompt.classList.remove('show');
}
function checkDollProximity(){
  nearbyDoll = false;
  if(!doll || !hunter) return;
  const d = hunter.position.distanceTo(doll.position);
  if(d < 3.5) nearbyDoll = true;
  const prompt = $('dollPrompt');
  const menuOpen = $('weaponMenu').classList.contains('active');
  if(nearbyDoll && !menuOpen && gameMode === GameMode.DREAM){
    prompt.classList.add('show');
  } else prompt.classList.remove('show');
}


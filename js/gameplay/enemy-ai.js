const enemyUpdateBuffer=[];
function updateEnemies(dt,time){
  const combatTime = gameTime;
  enemyUpdateBuffer.length=0;
  for(let i=0;i<enemies.length;i++)enemyUpdateBuffer.push(enemies[i]);
  for(let i=0;i<enemyUpdateBuffer.length;i++){
    const e=enemyUpdateBuffer[i];
    const earlyDx=hunter.position.x-e.mesh.position.x;
    const earlyDz=hunter.position.z-e.mesh.position.z;
    const earlyVertical=hunter.position.y-e.floorY;
    const earlyDistanceSq=earlyDx*earlyDx+earlyDz*earlyDz+earlyVertical*earlyVertical;
    const visibilityDistance=e.type==='boss'?112:66;
    const isSameFloor=Math.abs(earlyVertical)<FLOOR_HEIGHT*0.4;
    const shouldHibernate=!isSameFloor||earlyDistanceSq>visibilityDistance*visibilityDistance;
    if(shouldHibernate&&!e.detected&&e.state==='idle'){
      e.mesh.visible=false;
      if(e.hpBar){e.hpBar.bg.visible=false;e.hpBar.fill.visible=false;}
      if(e.attackTelegraph)e.attackTelegraph.visible=false;
      continue;
    }
    e.mesh.visible=true;
    const lodInterval=isSameFloor&&earlyDistanceSq<18*18?0:(e.type==='boss'?0.08:0.18);
    if(lodInterval>0&&e.state!=='attack'&&e.stunned<=0){
      e.lodAccumulator=(e.lodAccumulator||0)+dt;
      if(e.lodAccumulator<lodInterval)continue;
      e.lodAccumulator=0;
    }else e.lodAccumulator=0;
    e.stateTime += dt;
    updateEnemyVisual(e, dt, time);
    if(e.burning > 0){
      e.burning -= dt;
      e.hp -= dt * 10;
      if(Math.random() < 0.1) spawnBlood(e.mesh.position.clone().setY(e.floorY+1.5), 3, 0xdd3300);
      if(e.hp <= 0){ killEnemy(e); continue; }
    }
    if(e.stunned>0){
      e.stunned -= dt;
      updateEnemyAttackTelegraph(e);
      e.mesh.position.y = e.floorY + (e.type==='spider' ? 0 : Math.sin(time*15)*0.15);
      animateEnemyLimbs(e, dt, time);
      continue;
    }
    const dx = hunter.position.x - e.mesh.position.x;
    const dz = hunter.position.z - e.mesh.position.z;
    const vertical = hunter.position.y-e.floorY;
    const distanceSq = dx*dx+dz*dz+vertical*vertical;
    const angleToHunter = Math.atan2(dx,dz);
    const enemyAngle = e.mesh.rotation.y;
    let angDiff = angleToHunter - enemyAngle;
    while(angDiff>Math.PI) angDiff -= Math.PI*2;
    while(angDiff<-Math.PI) angDiff += Math.PI*2;
    const canDetect = Math.abs(vertical)<FLOOR_HEIGHT*0.4 && distanceSq < e.detectionRange*e.detectionRange &&
      (e.omnidirectionalDetection || Math.abs(angDiff) < e.detectionHalfAngle);
    if(e.ceilingAmbush&&!e.ambushTriggered){
      e.mesh.position.y=e.floorY+8;
      if(Math.hypot(dx,dz)<e.ambushRange){e.ambushTriggered=true;e.ambushDrop=0.45;e.state='alert';e.detected=true;notify('ПАУК ПАДАЕТ С ПОТОЛКА!');}
      else continue;
    }
    if(e.ambushDrop>0){e.ambushDrop=Math.max(0,e.ambushDrop-dt);e.mesh.position.y=e.floorY+1+7*(e.ambushDrop/0.45);continue;}
    switch(e.state){
      case 'idle':
        e.mesh.position.y = e.floorY + (e.type==='spider' ? 0 : Math.sin(time*2+e.homeX)*0.05);
        if(canDetect){
          e.state = 'alert'; e.stateTime = 0; e.detected = true;
          if(e.visualModelKey==='paladin')e.modelAwakened=true;
          if(e.type==='boss'){
            $('bossWrap').classList.add('show');
            $('bossName').textContent = e.name;
            notify(e.name+' ОБНАРУЖИЛ ВАС!');
          }
        }
        break;
      case 'alert':
        e.mesh.rotation.y = lerp(e.mesh.rotation.y,angleToHunter,0.1);
        if(e.stateTime > 0.4){ e.state = 'chase'; e.stateTime = 0; }
        break;
      case 'chase': {
        const d = Math.sqrt(distanceSq);
        if(d>Math.max(1.2,e.radius*0.9)){
          if(typeof getFloorHeightAt==='function'){
            const routeFloor=getFloorHeightAt(e.mesh.position.x,e.mesh.position.z,e.floorY,e.mesh.position.z);
            if(Math.abs(routeFloor-e.floorY)<2.4)e.floorY=routeFloor;
          }
          const spd = e.speed*(e.phase2?1.5:1);
          const nx = e.mesh.position.x + (dx/d)*spd;
          const nz = e.mesh.position.z + (dz/d)*spd;
          if(!checkWall(nx,e.mesh.position.z,e.radius,e.floorY,e.type==='boss'?9:5)) e.mesh.position.x = nx;
          if(!checkWall(e.mesh.position.x,nz,e.radius,e.floorY,e.type==='boss'?9:5)) e.mesh.position.z = nz;
          e.mesh.rotation.y = Math.atan2(dx,dz);
          if(e.type==='spider') e.mesh.position.y = e.floorY;
          else if(e.type==='boss') e.mesh.position.y = e.floorY + Math.sin(time*2.8)*0.3;
          else e.mesh.position.y = e.floorY + Math.sin(time*5)*0.2;
        }
        if(Math.abs(vertical)<FLOOR_HEIGHT*0.4&&dx*dx+dz*dz<e.attackRange*e.attackRange && combatTime - e.lastAttack > e.cooldown){
          e.state = 'attack'; e.stateTime = 0; e.lastAttack = combatTime;
          e.lastAttackStartTime = combatTime;
          sfx('enemyAttack');
        }
        if(d > e.detectionRange*1.5){ e.state = 'returning'; e.stateTime = 0; }
        break;
      }
      case 'attack':
        if(e.stateTime >= e.attackWindup && e.stateTime < e.attackWindup + 0.15 && !e._dealt){
          e._dealt = true;
          if(!player.invincible && !player.isDodging && enemyAttackHitsHunter(e,dx,dz,vertical)){
            const dmg = e.damage*(e.phase2?1.4:1);
            player.hp = Math.max(0,player.hp-dmg);
            addRally(dmg * 0.4);
            updateHUD();
            damageFlash();
            player.screenShake = Math.max(player.screenShake,0.3);
            sfx('hit');
            if(!player.beastMode && player.hp / player.maxHp < 0.3) {
              player.beastCharge = Math.min(100, player.beastCharge + 25);
              if(player.beastCharge >= 100) activateBeastMode();
            }
            player.frenzy += 5;
            if(player.frenzy >= 100){ player.frenzy = 0; startFrenzy(); }
            if(player.hp<=0 && !player.isDead) die();
          }
        } else if(e.stateTime > e.attackWindup + 0.15){
          if(e.stateTime > e.attackWindup + 0.5){
            e._dealt = false;
            e.state = 'chase'; e.stateTime = 0;
          }
        }
        break;
      case 'returning':
        e.mesh.position.y=e.floorY;
        const homeDx=e.homeX-e.mesh.position.x,homeDz=e.homeZ-e.mesh.position.z;
        const distFromHomeSq=homeDx*homeDx+homeDz*homeDz;
        if(distFromHomeSq > 1){
          const hd = Math.sqrt(distFromHomeSq);
          e.mesh.position.x += (homeDx/hd)*e.speed*0.7;
          e.mesh.position.z += (homeDz/hd)*e.speed*0.7;
          e.mesh.rotation.y = Math.atan2(homeDx,homeDz);
        } else {
          e.state = 'idle'; e.stateTime = 0; e.detected = false;
          if(e.type==='boss') $('bossWrap').classList.remove('show');
        }
        if(canDetect){ e.state = 'alert'; e.stateTime = 0; }
        break;
    }
    updateEnemyAttackTelegraph(e);
    animateEnemyLimbs(e, dt, time);
    if(e.hpBar){
      const pct = Math.max(0,e.hp/e.maxHp);
      e.hpBar.fill.scale.x = pct;
      e.hpBar.fill.position.x = -(1-pct)*e.hpBar.baseSize/2;
      const visible = e.detected && e.hp < e.maxHp;
      e.hpBar.bg.visible = visible;
      e.hpBar.fill.visible = visible;
      if(visible){
        e.hpBar.bg.quaternion.copy(camera.quaternion);
        e.hpBar.fill.quaternion.copy(camera.quaternion);
      }
    }
  }
  chests.forEach(c=>{
    if(c.opened) return;
    const dx=hunter.position.x-c.mesh.position.x,dz=hunter.position.z-c.mesh.position.z;
    if(dx*dx+dz*dz<2.4*2.4){
      c.opened = true;
      sfx('chest');
      const loot = c.loot;
      if(loot.type==='vial'){
        const vialGain=addVials(loot.amount);
        if(vialGain.rejected) notify('СКЛАД ПЕРЕПОЛНЕН — ЧАСТЬ ФЛАКОНОВ НЕ ПРИНЯТА');
        else if(vialGain.stored) notify('+'+loot.amount+' ЗЕЛИЙ · '+vialGain.stored+' НА СКЛАД');
        else notify('+'+loot.amount+' ЗЕЛИЙ');
      }
      else if(loot.type==='bullet'){ player.bullets += loot.amount; notify('+'+loot.amount+' ПАТРОНОВ'); }
      else if(loot.type==='shards'){ player.bloodShards += loot.amount; notify('+'+loot.amount+' 💎 ОСКОЛКОВ'); sfx('shard'); }
      else if(loot.type==='gem'){ player.availableGems.push(loot.gem); notify('💎 ПОЛУЧЕН САМОЦВЕТ: ' + loot.gem.name); sfx('gem'); }
      else if(loot.type==='tool'){ player.tools[loot.tool] += loot.amount; notify('+'+loot.amount+' ' + loot.tool.toUpperCase()); }
      else if(loot.type==='hp'){
        const oldHp=player.hp;player.hp=Math.min(player.maxHp,player.hp+loot.amount);
        const healed=player.hp-oldHp;
        if(healed>0){notify('+'+healed+' HP');spawnDmg(hunter.position.clone().setY(hunter.position.y+2),healed,'heal');}
        else notify('ЗДОРОВЬЕ ПОЛНОЕ');
      }
      else { player.echoes += loot.amount*100; notify('+'+(loot.amount*100)+' ДУШ УМЕРШИХ'); }
      if(c.uniqueRewardKey){campaignProgress.brokenSecrets[c.uniqueRewardKey]=true;SaveSystem.save();}
      updateHUD();
      if(loot.type==='hp'){
        scene.remove(c.mesh);disposeTransientEffectResources(c.mesh);chests=chests.filter(chest=>chest!==c);
      }else{
        const lid = c.mesh.children[1];
        lid.rotation.x = -Math.PI/2; lid.position.y = 0.95;
      }
    }
  });
}

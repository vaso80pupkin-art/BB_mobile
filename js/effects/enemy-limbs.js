function animateEnemyLimbs(e, dt, time){
  if(!e.legs || e.legs.length === 0) return;
  const isWalking = (e.state === 'chase' || e.state === 'returning');
  const isAttacking = (e.state === 'attack');

  if(e.type === 'spider'){
    /* --- ПОХОДКА ПАУКА (8 лап, две группы по 4) --- */
    const animTime = time * 16 + (e.animPhase||0);
    e.legs.forEach((leg, index) => {
      const gaitOffset = (index % 2 === 0) ? 0 : Math.PI;
      if(isWalking){
        const phase = Math.sin(animTime + gaitOffset);
        leg.hip.rotation.y = phase * 0.55;
        leg.knee.rotation.z = leg.side * (-Math.PI / 2.6 + Math.max(0, phase) * 0.7);
      } else if(isAttacking){
        const atk = Math.sin(time * 20 + gaitOffset);
        leg.hip.rotation.y = atk * 0.3;
        leg.knee.rotation.z = leg.side * (-Math.PI / 2.6 + 0.4);
      } else {
        const idleTime = time * 2;
        leg.hip.rotation.y = Math.sin(idleTime + index) * 0.12;
        leg.knee.rotation.z = leg.side * (-Math.PI / 2.6 + Math.sin(idleTime * 1.5 + index) * 0.08);
      }
    });
  } else if(e.type === 'beast'){
    /* --- ПОХОДКА ЗВЕРЯ (4 лапы, трот: перед+зад крест-накрест) --- */
    const animTime = time * 10 + (e.animPhase||0);
    e.legs.forEach((leg, index) => {
      const isFront = leg.isFront;
      const gaitOffset = (leg.side > 0) === (isFront) ? 0 : Math.PI;
      if(isWalking){
        const phase = Math.sin(animTime + gaitOffset);
        leg.hip.rotation.x = phase * 0.55;
        leg.knee.rotation.x = Math.max(0, phase) * 0.6;
      } else if(isAttacking){
        const atk = Math.sin(time * 18 + gaitOffset);
        leg.hip.rotation.x = atk * 0.3;
        leg.knee.rotation.x = 0.3 + atk * 0.2;
      } else {
        leg.hip.rotation.x *= 0.9;
        leg.knee.rotation.x *= 0.9;
      }
    });
  } else if(e.type === 'hunter'){
    /* --- РУКИ ОХОТНИКА --- */
    const animTime = time * 8 + (e.animPhase||0);
    e.legs.forEach((leg, index) => {
      const isRight = leg.side > 0;
      const gaitOffset = isRight ? 0 : Math.PI;
      if(isWalking){
        const phase = Math.sin(animTime + gaitOffset);
        leg.hip.rotation.x = phase * 0.35;
        leg.knee.rotation.x = Math.max(0, phase) * 0.3;
      } else if(isAttacking){
        const atk = Math.sin(time * 12);
        if(isRight){
          leg.hip.rotation.x = -Math.PI/3 - Math.max(0, atk) * 0.8;
          leg.knee.rotation.x = Math.max(0, atk) * 0.5;
        } else {
          leg.hip.rotation.x = atk * 0.2;
          leg.knee.rotation.x = atk * 0.2;
        }
      } else {
        leg.hip.rotation.x = Math.sin(animTime * 0.5 + gaitOffset) * 0.08;
        leg.knee.rotation.x = Math.sin(animTime * 0.5 + gaitOffset) * 0.05;
      }
    });
  } else if(e.type === 'boss'){
    /* --- ЛАПЫ БОССА (4 лапы, тяжелая поступь) --- */
    const animTime = time * 6 + (e.animPhase||0);
    e.legs.forEach((leg, index) => {
      const isFront = leg.isFront;
      const gaitOffset = (leg.side > 0) === (isFront) ? 0 : Math.PI;
      if(isWalking){
        const phase = Math.sin(animTime + gaitOffset);
        leg.hip.rotation.x = phase * 0.25;
        leg.knee.rotation.x = Math.max(0, phase) * 0.3;
      } else {
        leg.hip.rotation.x *= 0.95;
        leg.knee.rotation.x *= 0.95;
      }
    });
  }
}


/* Lightweight, isolated weapon previews. These renderers never touch campaign state or SaveSystem. */
(function(){
  'use strict';

  const weaponKeys=['musket','sword','dagger'];
  const labels={musket:'МУШКЕТ',sword:'МЕЧ',dagger:'КИНЖАЛ'};
  const actionLabels={
    musket:'Мушкет выбран. Кнопка атаки выполняет выстрел; используется существующий запас пуль.',
    sword:'Меч выбран. Кнопка атаки выполняет обычную ближнюю атаку текущей формы оружия.',
    dagger:'Кинжал выбран. Кнопка атаки бросает нож из существующего запаса предметов.'
  };
  let activeWeapon='sword';
  let startTime=null;
  let previewInstances=[];
  let previewInitialized=false;
  let woodTexture=null,flashTexture=null,smokeTexture=null;
  let drawCallTotal=0;

  function getSelectedCombatWeapon(){return activeWeapon;}
  window.getSelectedCombatWeapon=getSelectedCombatWeapon;
  window.bbSelectedCombatWeapon=activeWeapon;

  function makeCanvasTexture(paint){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=128;
    const ctx=canvas.getContext('2d');
    paint(ctx,canvas.width,canvas.height);
    const texture=new THREE.CanvasTexture(canvas);
    if(THREE.sRGBEncoding!==undefined)texture.encoding=THREE.sRGBEncoding;
    texture.needsUpdate=true;
    return texture;
  }

  function getWoodTexture(){
    if(woodTexture)return woodTexture;
    woodTexture=makeCanvasTexture((ctx,w,h)=>{
      const base=ctx.createLinearGradient(0,0,w,h);
      base.addColorStop(0,'#765033');base.addColorStop(.52,'#4c2e1d');base.addColorStop(1,'#2d1c14');
      ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
      for(let i=0;i<24;i++){
        const y=i*6+(i%3)*1.2;
        ctx.strokeStyle=i%4===0?'rgba(194,142,87,.26)':'rgba(17,11,9,.27)';
        ctx.lineWidth=i%5===0?2:1;ctx.beginPath();ctx.moveTo(0,y);
        ctx.bezierCurveTo(35,y-3,86,y+4,w,y-1);ctx.stroke();
      }
      ctx.strokeStyle='rgba(24,13,8,.34)';ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(86,48,19,8,-.16,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.ellipse(86,48,11,4,-.16,0,Math.PI*2);ctx.stroke();
    });
    woodTexture.wrapS=woodTexture.wrapT=THREE.RepeatWrapping;
    return woodTexture;
  }

  function getFlashTexture(){
    if(flashTexture)return flashTexture;
    flashTexture=makeCanvasTexture((ctx,w,h)=>{
      const g=ctx.createRadialGradient(w/2,h/2,2,w/2,h/2,w*.49);
      g.addColorStop(0,'rgba(255,255,235,1)');g.addColorStop(.14,'rgba(255,238,157,.98)');
      g.addColorStop(.36,'rgba(255,151,43,.78)');g.addColorStop(.7,'rgba(228,63,17,.24)');g.addColorStop(1,'rgba(140,20,4,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      ctx.save();ctx.translate(w/2,h/2);ctx.fillStyle='rgba(255,246,188,.72)';
      for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.ellipse(0,-22,5,33,0,0,Math.PI*2);ctx.fill();}
      ctx.restore();
    });
    return flashTexture;
  }

  function getSmokeTexture(){
    if(smokeTexture)return smokeTexture;
    smokeTexture=makeCanvasTexture((ctx,w,h)=>{
      const g=ctx.createRadialGradient(w/2,h/2,3,w/2,h/2,w*.49);
      g.addColorStop(0,'rgba(214,214,207,.72)');g.addColorStop(.38,'rgba(158,164,165,.48)');
      g.addColorStop(.72,'rgba(102,111,118,.18)');g.addColorStop(1,'rgba(66,72,82,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    });
    return smokeTexture;
  }

  function makeWeaponScene(canvas){
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power',premultipliedAlpha:true});
    renderer.setPixelRatio(1);
    renderer.setSize(canvas.width||72,canvas.height||72,false);
    renderer.setClearColor(0x000000,0);
    renderer.shadowMap.enabled=false;
    renderer.toneMapping=THREE.NoToneMapping;
    if(THREE.sRGBEncoding!==undefined)renderer.outputEncoding=THREE.sRGBEncoding;
    const scene=new THREE.Scene();
    const camera=new THREE.OrthographicCamera(-1.45,1.45,1.45,-1.45,.1,20);
    camera.position.set(2.1,1.35,5.8);camera.lookAt(0,0,0);
    scene.add(new THREE.HemisphereLight(0xdbe6ff,0x22120b,1.45));
    const key=new THREE.DirectionalLight(0xffd59b,1.7);key.position.set(-2,4,5);scene.add(key);
    const rim=new THREE.DirectionalLight(0x74aaff,.7);rim.position.set(3,1,-4);scene.add(rim);
    return {renderer,scene,camera};
  }

  function addMesh(parent,geometry,material,x=0,y=0,z=0,rz=0){
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(x,y,z);mesh.rotation.z=rz;parent.add(mesh);return mesh;
  }

  function buildMusket(preview){
    const {scene}=preview;
    const wood=new THREE.MeshStandardMaterial({color:0xffffff,map:getWoodTexture(),roughness:.76,metalness:.08});
    const darkWood=new THREE.MeshStandardMaterial({color:0x57351f,map:getWoodTexture(),roughness:.83,metalness:.05});
    const iron=new THREE.MeshStandardMaterial({color:0x58606a,metalness:.78,roughness:.3});
    const brass=new THREE.MeshStandardMaterial({color:0xa98446,metalness:.72,roughness:.28});
    const weapon=new THREE.Group();scene.add(weapon);preview.weapon=weapon;
    addMesh(weapon,new THREE.BoxGeometry(.86,.22,.18),wood,-.12,-.1,0,-.12);
    addMesh(weapon,new THREE.BoxGeometry(.18,.38,.17),darkWood,-.39,-.31,.01,.28);
    const barrel=addMesh(weapon,new THREE.CylinderGeometry(.052,.075,.99,8),iron,.38,.04,0,-Math.PI/2);
    barrel.rotation.z=-Math.PI/2;
    addMesh(weapon,new THREE.CylinderGeometry(.087,.087,.1,8),brass,.82,.04,0,-Math.PI/2);
    addMesh(weapon,new THREE.BoxGeometry(.08,.2,.07),iron,-.28,.17,.015,-.34);
    const trigger=new THREE.Mesh(new THREE.TorusGeometry(.105,.018,4,10,Math.PI),brass);
    trigger.position.set(-.07,-.22,.1);trigger.rotation.z=Math.PI;weapon.add(trigger);
    addMesh(weapon,new THREE.BoxGeometry(.08,.035,.2),brass,.28,.17,0,0);

    const flash=new THREE.Sprite(new THREE.SpriteMaterial({map:getFlashTexture(),color:0xffd181,transparent:true,opacity:1,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
    flash.position.set(.95,.04,.06);flash.scale.set(.63,.48,1);flash.visible=false;weapon.add(flash);
    const flashLight=new THREE.PointLight(0xffa23a,0,2.7,2);flashLight.position.set(.93,.05,.14);weapon.add(flashLight);

    const smokeGeometry=new THREE.BufferGeometry();
    const particleCount=13;const positions=new Float32Array(particleCount*3);
    const velocities=[];
    for(let i=0;i<particleCount;i++){
      positions[i*3]=positions[i*3+1]=positions[i*3+2]=0;
      velocities.push({x:(Math.random()-.5)*.42,y:.26+Math.random()*.4,z:(Math.random()-.5)*.25});
    }
    smokeGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const smokeMaterial=new THREE.PointsMaterial({map:getSmokeTexture(),color:0xc4c7c9,size:.22,transparent:true,opacity:0,depthWrite:false,sizeAttenuation:true});
    const smoke=new THREE.Points(smokeGeometry,smokeMaterial);smoke.position.set(.88,.02,.02);smoke.visible=false;scene.add(smoke);

    const casing=addMesh(scene,new THREE.CylinderGeometry(.035,.035,.12,6),new THREE.MeshStandardMaterial({color:0xb98941,metalness:.62,roughness:.35}),0,0,.2,Math.PI/2);
    casing.visible=false;
    preview.flash=flash;preview.flashLight=flashLight;preview.smoke=smoke;preview.smokeVelocities=velocities;
    preview.casing=casing;preview.lastShot=-1;preview.smokeStart=-Infinity;preview.casingStart=-Infinity;preview.recoilUntil=0;
  }

  function makeBladeGeometry(length,width){
    const shape=new THREE.Shape();
    shape.moveTo(-width*.5,0);shape.lineTo(width*.5,0);shape.lineTo(width*.36,length*.78);
    shape.lineTo(0,length);shape.lineTo(-width*.36,length*.78);shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:.06,bevelEnabled:false,steps:1,curveSegments:1});
    geometry.translate(0,0,-.03);return geometry;
  }

  function buildSword(preview){
    const {scene}=preview;const sword=new THREE.Group();sword.scale.setScalar(1.18);scene.add(sword);preview.weapon=sword;
    const bladeMat=new THREE.MeshStandardMaterial({color:0x6ccaff,metalness:.52,roughness:.24,emissive:0x168bff,emissiveIntensity:.82});
    const steel=new THREE.MeshStandardMaterial({color:0x9ba8b5,metalness:.84,roughness:.27});
    const hilt=new THREE.MeshStandardMaterial({color:0x39261d,roughness:.72,metalness:.12});
    addMesh(sword,makeBladeGeometry(1.12,.25),bladeMat,0,-.02,.02);
    addMesh(sword,new THREE.BoxGeometry(.56,.075,.14),steel,0,-.13,.04,0);
    const grip=addMesh(sword,new THREE.CylinderGeometry(.065,.07,.39,7),hilt,0,-.37,.02,0);grip.rotation.z=0;
    addMesh(sword,new THREE.SphereGeometry(.09,7,5),steel,0,-.59,.02);
    const guardEnd=addMesh(sword,new THREE.SphereGeometry(.055,6,4),steel,-.25,-.13,.05);
    const guardEnd2=addMesh(sword,new THREE.SphereGeometry(.055,6,4),steel,.25,-.13,.05);
    preview.guardEnds=[guardEnd,guardEnd2];
  }

  function buildDagger(preview){
    const {scene}=preview;const dagger=new THREE.Group();scene.add(dagger);preview.weapon=dagger;
    const steel=new THREE.MeshStandardMaterial({color:0xb7bec8,metalness:.86,roughness:.28});
    const darkSteel=new THREE.MeshStandardMaterial({color:0x666e79,metalness:.68,roughness:.35});
    const handle=new THREE.MeshStandardMaterial({color:0x3b251b,map:getWoodTexture(),roughness:.8,metalness:.04});
    addMesh(dagger,makeBladeGeometry(.78,.18),steel,0,.0,.02);
    addMesh(dagger,new THREE.BoxGeometry(.39,.065,.12),darkSteel,0,-.08,.03,0);
    const grip=addMesh(dagger,new THREE.CylinderGeometry(.055,.07,.36,7),handle,0,-.29,.01,0);grip.rotation.z=0;
    addMesh(dagger,new THREE.SphereGeometry(.075,7,5),darkSteel,0,-.51,.02);
    addMesh(dagger,new THREE.BoxGeometry(.1,.09,.08),darkSteel,0,-.15,.08,0);
  }

  function selectWeapon(key){
    if(!weaponKeys.includes(key))return;
    activeWeapon=key;window.bbSelectedCombatWeapon=key;
    document.querySelectorAll('.weapon-choice').forEach(button=>{
      const selected=button.dataset.weapon===key;
      button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',selected?'true':'false');
    });
    const attack=document.getElementById('btnAttack');
    if(attack){attack.dataset.activeWeapon=key;attack.setAttribute('aria-label',actionLabels[key]+' Прочность оружия: '+Math.round(player&&player.weaponDurability||100)+'%.');}
  }

  function initializeWeaponPreviews(){
    if(previewInitialized||typeof THREE==='undefined')return;
    const buttons=Array.from(document.querySelectorAll('.weapon-choice'));
    if(buttons.length!==3)return;
    const builders={musket:buildMusket,sword:buildSword,dagger:buildDagger};
    buttons.forEach(button=>{
      const key=button.dataset.weapon,canvas=button.querySelector('canvas');
      if(!canvas||!builders[key])return;
      const size=key==='sword'?78:68;canvas.width=size;canvas.height=size;
      const preview=makeWeaponScene(canvas);preview.key=key;
      builders[key](preview);previewInstances.push(preview);
      button.addEventListener('click',()=>selectWeapon(key));
    });
    const swordLabel=document.getElementById('weaponStaminaValue');
    if(swordLabel)swordLabel.textContent='⚡ 100%';
    previewInitialized=previewInstances.length===3;
    selectWeapon(activeWeapon);
  }

  function beginMusketShot(preview,time,shotIndex){
    if(preview.lastShot===shotIndex)return;
    preview.lastShot=shotIndex;preview.smokeStart=time;preview.casingStart=time;preview.recoilUntil=time+.17;
    preview.flash.visible=true;preview.flashLight.intensity=2.8;
    preview.smoke.visible=true;preview.smoke.material.opacity=.58;
    const positions=preview.smoke.geometry.attributes.position.array;
    preview.smokeVelocities.forEach((v,i)=>{
      positions[i*3]=(Math.random()-.5)*.08;positions[i*3+1]=(Math.random()-.5)*.08;positions[i*3+2]=(Math.random()-.5)*.06;
      v.x=(Math.random()-.5)*.48;v.y=.22+Math.random()*.4;v.z=(Math.random()-.5)*.24;
    });
    preview.smoke.geometry.attributes.position.needsUpdate=true;
    preview.casing.visible=true;preview.casing.position.set(.14,.16,.18);
  }

  function updateMusket(preview,time,elapsed){
    const cycle=elapsed%4;const shotIndex=Math.floor(elapsed/4);
    beginMusketShot(preview,time,shotIndex);
    const flashAge=time-(preview.smokeStart||time);
    preview.flash.visible=flashAge>=0&&flashAge<.1;
    preview.flashLight.intensity=preview.flash.visible?2.8*(1-flashAge/.1):0;
    const recoil=time<preview.recoilUntil?Math.sin((preview.recoilUntil-time)/.17*Math.PI/2)*.075:0;
    preview.weapon.position.set(-recoil,Math.sin(time*2.2)*.018,0);
    preview.weapon.rotation.z=.045*Math.sin(time*1.6);
    const smokeAge=time-preview.smokeStart;
    if(smokeAge>=0&&smokeAge<1){
      const p=preview.smoke.geometry.attributes.position.array;
      preview.smokeVelocities.forEach((v,i)=>{
        p[i*3]+=(v.x*.012);p[i*3+1]+=(v.y*.012+.002);p[i*3+2]+=v.z*.012;
      });
      preview.smoke.geometry.attributes.position.needsUpdate=true;
      preview.smoke.material.opacity=.58*(1-smokeAge);
      preview.smoke.material.size=.16+smokeAge*.16;
    }else{preview.smoke.visible=false;preview.smoke.material.opacity=0;}
    const casingAge=time-preview.casingStart;
    if(casingAge>=0&&casingAge<.82){
      preview.casing.visible=true;
      preview.casing.position.set(.14+casingAge*.48,.16+casingAge*.48-1.7*casingAge*casingAge,.18+casingAge*.12);
      preview.casing.rotation.x=casingAge*9;preview.casing.rotation.z=casingAge*7;
    }else preview.casing.visible=false;
    // A soft idle sway remains visible between the four-second firing cycles.
    preview.weapon.rotation.y=.025*Math.sin(cycle*Math.PI/2);
  }

  function updateStaminaRing(){
    const ring=document.getElementById('swordStaminaFill'),label=document.getElementById('weaponStaminaValue');
    if(!ring||!label)return;
    const hasPlayer=typeof player!=='undefined';
    const max=(hasPlayer&&Number.isFinite(player.maxStamina)&&player.maxStamina>0)?player.maxStamina:100;
    const value=(hasPlayer&&Number.isFinite(player.stamina))?Math.max(0,Math.min(1,player.stamina/max)):1;
    const circumference=132;ring.style.strokeDasharray=String(circumference);ring.style.strokeDashoffset=String(circumference*(1-value));
    label.textContent='⚡ '+Math.round(value*100)+'%';
  }

  function updateWeaponPreviews(time){
    initializeWeaponPreviews();
    if(!previewInitialized||document.visibilityState==='hidden')return;
    const controls=document.getElementById('controls');
    if(!controls)return;
    const style=getComputedStyle(controls);
    if(style.display==='none'||style.visibility==='hidden')return;
    if(startTime===null)startTime=time;
    const elapsed=Math.max(0,time-startTime);
    drawCallTotal=0;
    for(const preview of previewInstances){
      if(preview.key==='musket')updateMusket(preview,time,elapsed);
      else if(preview.key==='sword')preview.weapon.rotation.y=(elapsed/3.5)*Math.PI*2;
      else if(preview.key==='dagger')preview.weapon.rotation.y=Math.sin(elapsed*1.2)*Math.PI/36;
      preview.renderer.render(preview.scene,preview.camera);
      drawCallTotal+=preview.renderer.info.render.calls;
    }
    window.bbWeaponPreviewDrawCalls=drawCallTotal;
    updateStaminaRing();
  }
  window.updateWeaponPreviews=updateWeaponPreviews;

  window.addEventListener('resize',()=>{
    previewInstances.forEach(preview=>{
      const button=document.querySelector('.weapon-choice[data-weapon="'+preview.key+'"]');
      const size=preview.key==='sword'?78:68;
      const canvas=button&&button.querySelector('canvas');
      if(canvas){canvas.width=size;canvas.height=size;preview.renderer.setSize(size,size,false);}
    });
  },{passive:true});
})();

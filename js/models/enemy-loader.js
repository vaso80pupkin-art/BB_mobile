function setEnemyModelLayers(enemy,keepProceduralLimbs){
  const limbs=new Set(keepProceduralLimbs?(enemy.legs||[]).map(part=>part.hip):[]);
  enemy.mesh.children.forEach(child=>{
    const isHud=child===enemy.hpBar.bg || child===enemy.hpBar.fill;
    child.visible=isHud || limbs.has(child) || (child===enemy.attackTelegraph && child.visible);
  });
}

const SPIDER_PLAYER_REFERENCE_HEIGHT=1.95*2;
const SPIDER_MATRIARCH_TARGET_HEIGHT=SPIDER_PLAYER_REFERENCE_HEIGHT*2;
function isPrimarySpiderModelTarget(enemy){
  return !!enemy&&((enemy.type==='spider'&&!enemy.useDarkSpiderModel)||
    (enemy.type==='boss'&&enemy.visualModelKey==='spiderBoss'));
}

function disposeSpiderPlaceholderVisuals(enemy,keepRoot){
  if(!enemy || !enemy.mesh) return;
  const keep=new Set([enemy.hpBar&&enemy.hpBar.bg,enemy.hpBar&&enemy.hpBar.fill,enemy.attackTelegraph,keepRoot]);
  enemy.mesh.children.slice().forEach(child=>{
    if(keep.has(child)) return;
    child.traverse(node=>{
      if(!node.isMesh) return;
      if(node.geometry) node.geometry.dispose();
      const materials=Array.isArray(node.material)?node.material:(node.material?[node.material]:[]);
      materials.forEach(material=>material.dispose());
    });
    enemy.mesh.remove(child);
  });
  enemy.legs=null;
}

function attachSpiderModel(enemy){
  if(!isPrimarySpiderModelTarget(enemy)) return;
  const bundle = spiderModelBundle || spiderFallbackBundle;
  if(!bundle || (enemy.modelRoot && enemy.modelBundle === bundle)) return;
  queueEnemyModelAttachment(enemy,enemy.visualModelKey==='spiderBoss'?'spiderBoss':'spider');
}

function attachSpiderModelNow(enemy){
  if(!isPrimarySpiderModelTarget(enemy)) return;
  const bundle = spiderModelBundle || spiderFallbackBundle;
  if(!bundle || (enemy.modelRoot && enemy.modelBundle === bundle)) return;
  const isBoss=enemy.type==='boss'&&enemy.visualModelKey==='spiderBoss';
  const targetHeight=isBoss?SPIDER_MATRIARCH_TARGET_HEIGHT:4.35;
  const maxFootprint=isBoss?SPIDER_MATRIARCH_TARGET_HEIGHT*2:8.4;
  const previousContainer = enemy.modelContainer || enemy.modelRoot;
  if(previousContainer){
    if(enemy.modelMixer){ enemy.modelMixer.stopAllAction(); enemy.modelMixer.uncacheRoot(previousContainer); }
    enemy.mesh.remove(previousContainer);
    disposeWorldObjectResources(previousContainer,collectSharedWorldResources(),{geometries:new Set(),materials:new Set()});
  }
  const clips = bundle.animations || [];
  const visual = fitVisualModel(bundle.scene,targetHeight,maxFootprint,true,isBoss);
  if(!visual) return;
  // У скелетного MOB/spider.glb анимированные лапы уже стоят на Y=0.
  // fitVisualModel сдвигает меш вниз по статической геометрической границе;
  // убираем только этот лишний вертикальный сдвиг, не меняя оси и анимации.
  if(bundle === spiderModelBundle) visual.position.y = 0;
  const modelContainer = visual;
  // GLB использует штатную систему координат Y-up; не наклоняем и не разворачиваем модель.
  setEnemyModelLayers(enemy,false);
  enemy.mesh.add(modelContainer);
  visual.traverse(node=>{
    if(node.isMesh){ node.castShadow=false; node.receiveShadow=false; }
  });
  if(isBoss||clips.length) disposeSpiderPlaceholderVisuals(enemy,modelContainer);
  enemy.proceduralRig=clips.length?null:createProceduralSkeleton(visual,'spider');
  if(!clips.length && !enemy.proceduralRig && !isBoss) setEnemyModelLayers(enemy,true);
  enemy.modelRoot = visual;
  enemy.modelContainer = modelContainer;
  enemy.modelBaseY = visual.position.y;
  enemy.modelBaseZ = visual.position.z;
  enemy.modelBaseRotationX = visual.rotation.x;
  enemy.modelBaseScaleY = visual.scale.y;
  enemy.modelVisualHeight = visual.userData.visualHeight || targetHeight;
  enemy.visualModelKey = isBoss?'spiderBoss':'spider';
  enemy.hpBar.bg.position.y = enemy.modelVisualHeight + (isBoss?0.85:0.6);
  enemy.hpBar.fill.position.y = enemy.modelVisualHeight + (isBoss?0.85:0.6);
  enemy.modelBundle = bundle;
  enemy.modelClips = clips;
  enemy.modelMixer = clips.length ? new THREE.AnimationMixer(visual) : null;
  enemy.modelCurrentAction = null;
  enemy.modelActionName = '';
  if(isBoss){
    enemy.material=findEmissiveMaterial(visual);
    if(enemy.phase2&&enemy.material)enemy.material.emissive.setHex(0x440000);
  }
  setSpiderAnimation(enemy, true);
}

function attachDarkSpiderModel(enemy){
  if(!enemy || enemy.type!=='spider' || !enemy.useDarkSpiderModel) return;
  if(!darkSpiderModelBundle){
    loadPrimarySpiderModel();
    return;
  }
  queueEnemyModelAttachment(enemy,'darkSpider');
}

function attachDarkSpiderModelNow(enemy){
  if(!enemy || enemy.type!=='spider' || !enemy.useDarkSpiderModel || !darkSpiderModelBundle) return;
  const bundle=darkSpiderModelBundle;
  if(enemy.modelRoot && enemy.modelBundle===bundle) return;
  const previousContainer=enemy.modelContainer||enemy.modelRoot;
  if(previousContainer){
    if(enemy.modelMixer){ enemy.modelMixer.stopAllAction(); enemy.modelMixer.uncacheRoot(previousContainer); }
    enemy.mesh.remove(previousContainer);
    disposeWorldObjectResources(previousContainer,collectSharedWorldResources(),{geometries:new Set(),materials:new Set()});
  }
  const visual=fitVisualModel(bundle.scene,SPIDER_PLAYER_REFERENCE_HEIGHT,SPIDER_PLAYER_REFERENCE_HEIGHT*2,true);
  if(!visual) return;
  setEnemyModelLayers(enemy,false);
  enemy.mesh.add(visual);
  visual.traverse(node=>{
    if(node.isMesh){node.castShadow=false;node.receiveShadow=false;}
  });
  disposeSpiderPlaceholderVisuals(enemy,visual);
  enemy.proceduralRig=createProceduralSpiderRigFromSkinnedModel(visual);
  if(!enemy.proceduralRig) enemy.proceduralRig=createProceduralSkeleton(visual,'spider');
  enemy.modelRoot=visual;
  enemy.modelContainer=visual;
  enemy.modelBaseY=visual.position.y;
  enemy.modelBaseZ=visual.position.z;
  enemy.modelBaseRotationX=visual.rotation.x;
  enemy.modelBaseScaleY=visual.scale.y;
  enemy.modelVisualHeight=visual.userData.visualHeight || SPIDER_PLAYER_REFERENCE_HEIGHT;
  enemy.visualModelKey='darkSpider';
  enemy.hpBar.bg.position.y=enemy.modelVisualHeight+0.6;
  enemy.hpBar.fill.position.y=enemy.modelVisualHeight+0.6;
  enemy.modelBundle=bundle;
  // Собственные клипы тёмной модели не подменяют анимацию игрового паука.
  // Используется существующий процедурный восьмилапый цикл проекта.
  enemy.modelClips=[];
  enemy.modelMixer=null;
  enemy.modelCurrentAction=null;
  enemy.modelActionName='';
}

function attachHunterEnemyModel(enemy){
  if(!enemy || enemy.modelRoot) return;
  const bundle = hunterEnemyBundle || extraModelBundles.skullHunter;
  if(!bundle){ requestEnemyVisualModel('skullHunter'); return; }
  const isShadowBoss = enemy.type === 'boss';
  const visual = fitVisualModel(bundle.scene, isShadowBoss ? 6.4 : 2.75, isShadowBoss ? 6.8 : 1.85, false, isShadowBoss);
  if(!visual) return;
  setEnemyModelLayers(enemy,false);
  enemy.mesh.add(visual);
  enemy.proceduralRig=createProceduralSkeleton(visual,'humanoid');
  if(!enemy.proceduralRig) setEnemyModelLayers(enemy,true);
  enemy.modelRoot = visual;
  enemy.modelBaseY = visual.position.y;
  enemy.modelBaseZ = visual.position.z;
  enemy.modelBaseScaleY = visual.scale.y;
  enemy.modelVisualHeight = visual.userData.visualHeight || (isShadowBoss ? 6.4 : 2.75);
  enemy.visualModelKey = 'skullHunter';
  enemy.hpBar.bg.position.y = enemy.modelVisualHeight + 0.65;
  enemy.hpBar.fill.position.y = enemy.modelVisualHeight + 0.65;
  if(isShadowBoss){
    enemy.material = findEmissiveMaterial(visual);
    if(enemy.phase2 && enemy.material) enemy.material.emissive.setHex(0x440000);
  }
}

let enemyModelAttachQueue=[];
let enemyModelAttachScheduled=false;
function scheduleEnemyModelAttachment(){
  if(enemyModelAttachScheduled||!enemyModelAttachQueue.length) return;
  enemyModelAttachScheduled=true;
  window.setTimeout(processEnemyModelAttachment,16);
}
function queueEnemyModelAttachment(enemy,key){
  if(!enemy||!key||!enemies.includes(enemy)||enemyModelAttachQueue.some(item=>item.enemy===enemy)) return;
  if(key==='spider'||key==='spiderBoss'){
    const bundle=spiderModelBundle||spiderFallbackBundle;
    if(!bundle||(enemy.modelRoot&&enemy.modelBundle===bundle)) return;
  } else if(key==='darkSpider'){
    const bundle=darkSpiderModelBundle;
    if(!bundle||(enemy.modelRoot&&enemy.modelBundle===bundle)) return;
  } else if(enemy.modelRoot) return;
  enemyModelAttachQueue.push({enemy,key});
  scheduleEnemyModelAttachment();
}
function queueEnemyModelAttachments(key){
  enemies.forEach(enemy=>{if(enemy.visualModelKey===key) queueEnemyModelAttachment(enemy,key);});
}
function processEnemyModelAttachment(){
  enemyModelAttachScheduled=false;
  while(enemyModelAttachQueue.length){
    const item=enemyModelAttachQueue.shift(),enemy=item&&item.enemy,key=item&&item.key;
    if(!enemy||!key||!enemies.includes(enemy)) continue;
    if(key==='spider'||key==='spiderBoss'){
      const bundle=spiderModelBundle||spiderFallbackBundle;
      if(!bundle||(enemy.modelRoot&&enemy.modelBundle===bundle)) continue;
    } else if(key==='darkSpider'){
      const bundle=darkSpiderModelBundle;
      if(!bundle||(enemy.modelRoot&&enemy.modelBundle===bundle)) continue;
    } else if(enemy.modelRoot) continue;
    try{
      if(key==='spider'||key==='spiderBoss') attachSpiderModelNow(enemy);
      else if(key==='darkSpider') attachDarkSpiderModelNow(enemy);
      else if(key==='skullHunter') attachHunterEnemyModel(enemy);
      else attachConfiguredEnemyModel(enemy,key);
    }
    catch(error){
      setEnemyModelLayers(enemy,true);
      console.warn('[BB] Не удалось подключить модель врага '+key+'; оставлена процедурная модель.',error);
    }
    break;
  }
  scheduleEnemyModelAttachment();
}
function clearEnemyModelAttachQueue(){enemyModelAttachQueue.length=0;}

const ENEMY_MODEL_ASSETS = {
  goblin: {path:assetUrl(GameAssets.models.goblin),height:7.0,footprint:6.0},
  paladin: {path:assetUrl(GameAssets.models.beast),height:4.4,footprint:5.4},
  moonPresence: {height:8.5,footprint:11.5,fallback:'paladin'}
};
let hunterPlayerRetryPending=false,spiderModelLoadStarted=false;

function registerHunterModel(gltf){
  const enemyScene=gltf.scene.clone(true);
  hunterRig=typeof HunterRig!=='undefined'?HunterRig.build(gltf.scene):null;
  hunterModelSource=hunterRig?enemyScene:gltf.scene;
  hunterModelClips=gltf.animations||[];
  hunterRigActionState=null;
  hunterEnemyBundle=hunterRig?{scene:enemyScene,animations:hunterModelClips}:gltf;
  extraModelBundles.skullHunter=hunterEnemyBundle;
  extraModelLoads.skullHunter=true;
  hunterEnemyLoadStarted=false;
  hunterPlayerRetryPending=false;
  mountHunterModel();
  queueEnemyModelAttachments('skullHunter');
}

function loadHunterPlayerModel(attempt=0){
  if(!modelLoader||hunterEnemyLoadStarted||hunterPlayerRetryPending||hunterModelSource)return;
  hunterEnemyLoadStarted=true;
  modelLoader.load(assetUrl(GameAssets.models.hunter),registerHunterModel,undefined,error=>{
    hunterEnemyLoadStarted=false;
    if(attempt<1){
      hunterPlayerRetryPending=true;
      console.warn('[BB] Не удалось загрузить модель охотника; повторная попытка через 800 мс.',error);
      window.setTimeout(()=>{
        hunterPlayerRetryPending=false;
        loadHunterPlayerModel(attempt+1);
      },800);
      return;
    }
    console.warn('[BB] Не удалось загрузить 3D-модель охотника после повторной попытки; используется запасная модель.',error);
  });
}

function findEmissiveMaterial(root){
  let found=null;
  root.traverse(node=>{
    if(found || !node.isMesh || !node.material) return;
    const materials=Array.isArray(node.material)?node.material:[node.material];
    found=materials.find(material=>material && material.emissive) || null;
  });
  return found;
}

function getPaladinFootBoneY(root){
  let lowest=Infinity;
  const point=new THREE.Vector3();
  root.traverse(node=>{
    if(!node.isBone)return;
    const name=(node.name||'').toLowerCase().replace(/[^a-z0-9]/g,'');
    if(!/(left|right)(foot|toebase|toeend)/.test(name))return;
    node.getWorldPosition(point);
    lowest=Math.min(lowest,point.y);
  });
  return lowest;
}

function attachConfiguredEnemyModel(enemy,key){
  if(!enemy || enemy.modelRoot) return;
  const asset=ENEMY_MODEL_ASSETS[key], bundle=extraModelBundles[key];
  if(!asset || !bundle) return;
  const boss=enemy.type==='boss';
  let height=asset.height, footprint=asset.footprint;
  if(key==='paladin' && boss){ height=8.2; footprint=9.8; }
  const clips=(bundle.animations||[]).filter(clip=>key!=='paladin'||!/death[_ ]from[_ ]right/i.test(clip.name));
  const visual=fitVisualModel(bundle.scene,height,footprint,clips.length>0,boss,key==='goblin');
  if(!visual) return;
  setEnemyModelLayers(enemy,false);
  enemy.mesh.add(visual);
  const rigType=key==='moonPresence'?'spider':'humanoid';
  enemy.proceduralRig=clips.length?null:createProceduralSkeleton(visual,rigType);
  if(!clips.length&&!enemy.proceduralRig) setEnemyModelLayers(enemy,true);
  enemy.modelRoot=visual;
  enemy.modelBaseY=visual.position.y;
  enemy.modelBaseZ=visual.position.z;
  enemy.modelBaseScaleY=visual.scale.y;
  enemy.modelVisualHeight=visual.userData.visualHeight || height;
  enemy.visualModelKey=key;
  enemy.hpBar.bg.position.y=enemy.modelVisualHeight+(boss?0.85:0.55);
  enemy.hpBar.fill.position.y=enemy.modelVisualHeight+(boss?0.85:0.55);
  enemy.modelClips=clips;
  enemy.modelMixer=clips.length?new THREE.AnimationMixer(visual):null;
  enemy.modelCurrentAction=null;
  enemy.modelActionName='';
  if(key==='goblin'){
    enemy.goblinMotionBones=collectGoblinMotionBones(visual);
    enemy.goblinHasStoodOnce=false;
    enemy.goblinProceduralMotion=null;
  }
  if(key==='paladin'){
    enemy.paladinMotionBones=collectPaladinMotionBones(visual);
    enemy.paladinWalkPoseCaptured=false;
  }
  if(enemy.modelMixer){
    if(key==='goblin')setGoblinAnimation(enemy,true);
    else if(key==='paladin')setPaladinAnimation(enemy,true);
    else setSpiderAnimation(enemy,true);
  }
  if(boss){
    enemy.material=findEmissiveMaterial(visual);
    if(enemy.phase2 && enemy.material) enemy.material.emissive.setHex(0x440000);
  }
}

function requestEnemyVisualModel(key,attempt=0){
  if(!modelLoader) return;
  if(key==='skullHunter'){
    if(!enemies.some(enemy=>enemy.visualModelKey==='skullHunter')) return;
    if(hunterEnemyBundle){ queueEnemyModelAttachments('skullHunter'); return; }
    if(hunterModelSource){
      hunterEnemyBundle={scene:hunterModelSource,animations:hunterModelClips||[]};
      extraModelBundles.skullHunter=hunterEnemyBundle;
      queueEnemyModelAttachments('skullHunter');
      return;
    }
    if(hunterEnemyLoadStarted||hunterPlayerRetryPending||extraModelLoads.skullHunter) return;
    extraModelLoads.skullHunter=true;
    hunterEnemyLoadStarted=true;
    modelLoader.load(assetUrl(GameAssets.models.hunter),registerHunterModel,undefined,error=>{
      if(attempt<1){
        console.warn('[BB] Не удалось загрузить модель охотника/Тени Ярнама; повторная попытка через 800 мс.',error);
        window.setTimeout(()=>{
          hunterEnemyLoadStarted=false;
          extraModelLoads.skullHunter=false;
          requestEnemyVisualModel('skullHunter',attempt+1);
        },800);
        return;
      }
      hunterEnemyLoadStarted=false;
      extraModelLoads.skullHunter='failed';
      console.warn('[BB] Не удалось загрузить модель охотника/Тени Ярнама после повторной попытки.',error);
    });
    return;
  }
  if(key==='spiderBoss'){
    if(spiderModelBundle||spiderFallbackBundle) queueEnemyModelAttachments('spiderBoss');
    else loadPrimarySpiderModel();
    return;
  }
  if(key==='moonPresence'){
    const fallbackKey=ENEMY_MODEL_ASSETS.moonPresence.fallback;
    if(extraModelBundles[fallbackKey]){
      extraModelBundles.moonPresence=extraModelBundles[fallbackKey];
      queueEnemyModelAttachments('moonPresence');
    } else {
      const waiting=extraModelFallbacks[fallbackKey]||(extraModelFallbacks[fallbackKey]=[]);
      if(!waiting.includes('moonPresence')) waiting.push('moonPresence');
      requestEnemyVisualModel(fallbackKey);
    }
    return;
  }
  const asset=ENEMY_MODEL_ASSETS[key];
  if(!asset) return;
  if(extraModelBundles[key]){
    queueEnemyModelAttachments(key);
    return;
  }
  if(extraModelLoads[key]) return;
  extraModelLoads[key]=true;
  modelLoader.load(asset.path,gltf=>{
    extraModelBundles[key]=gltf;
    extraModelLoads[key]=true;
    queueEnemyModelAttachments(key);
    (extraModelFallbacks[key]||[]).forEach(alias=>{
      extraModelBundles[alias]=gltf;
      queueEnemyModelAttachments(alias);
    });
  },undefined,error=>{
    if(attempt<1){
      console.warn('[BB] Не удалось загрузить модель врага '+key+'; повторная попытка через 800 мс.',error);
      window.setTimeout(()=>{
        extraModelLoads[key]=false;
        requestEnemyVisualModel(key,attempt+1);
      },800);
      return;
    }
    extraModelLoads[key]='failed';
    console.warn('[BB] Не удалось загрузить модель врага '+key+' после повторной попытки.',error);
    if(asset.fallback){
      const fallbackKey=asset.fallback;
      if(extraModelBundles[fallbackKey]){
        extraModelBundles[key]=extraModelBundles[fallbackKey];
        queueEnemyModelAttachments(key);
      } else {
        const waiting=extraModelFallbacks[fallbackKey]||(extraModelFallbacks[fallbackKey]=[]);
        if(!waiting.includes(key)) waiting.push(key);
        requestEnemyVisualModel(fallbackKey);
      }
    }
  });
}

function updateEnemyVisual(enemy, dt, time){
  if(enemy.proceduralRig){
    const moving=enemy.state==='chase'||enemy.state==='returning';
    const pose=enemy.stunned>0?'hit':(enemy.state==='attack'?'attack':(moving?(enemy.speed>0.09?'run':'walk'):'idle'));
    const rollProgress=enemy.state==='roll'?Math.min(1,enemy.stateTime/0.7):0;
    animateProceduralSkeleton(enemy.proceduralRig,pose,time+(enemy.animPhase||0),enemy.stateTime,Math.floor((enemy.lastAttackStartTime||0)*2)%2,rollProgress);
  }
  if(enemy.modelMixer){
    if(enemy.type==='goblin'){
      clearGoblinProceduralMotion(enemy);
      setGoblinAnimation(enemy);
    } else if(enemy.visualModelKey==='paladin') setPaladinAnimation(enemy);
    else setSpiderAnimation(enemy);
    let mixerDt=dt;
    if(enemy.type==='spider'&&hunter){
      const dx=enemy.mesh.position.x-hunter.position.x,dy=enemy.mesh.position.y-hunter.position.y,dz=enemy.mesh.position.z-hunter.position.z;
      const distanceSq=dx*dx+dy*dy+dz*dz;
      const interval=distanceSq>32*32?1/12:(distanceSq>14*14?1/30:0);
      if(interval){
        enemy.modelUpdateAccumulator=(enemy.modelUpdateAccumulator||0)+dt;
        if(enemy.modelUpdateAccumulator<interval) return;
        mixerDt=enemy.modelUpdateAccumulator;
        enemy.modelUpdateAccumulator=0;
      }else enemy.modelUpdateAccumulator=0;
    }
    enemy.modelMixer.timeScale = enemy.type==='goblin'?1:(enemy.stunned > 0 ? 0.15 : 1);
    enemy.modelMixer.update(mixerDt);
    if(enemy.visualModelKey==='paladin'){
      const action=enemy.modelCurrentAction;
      if(action&&/standing[_ ]up/i.test(action.getClip().name)&&action.time>=action.getClip().duration-0.04){
        enemy.modelHasStoodOnce=true;
        if(!enemy.paladinWalkPoseCaptured&&enemy.paladinMotionBones){
          Object.keys(enemy.paladinMotionBones).forEach(key=>{
            const bone=enemy.paladinMotionBones[key];
            bone.userData.paladinWalkPoseRotation=bone.rotation.clone();
          });
          enemy.paladinWalkPoseCaptured=true;
        }
      }
      applyPaladinWalkMotion(enemy,time);
    }
    if(enemy.visualModelKey==='paladin'&&!enemy.floorAligned){
      const footBefore=getPaladinFootBoneY(enemy.modelRoot);
      if(Number.isFinite(footBefore)){
        enemy.modelRoot.position.y+=enemy.floorY-footBefore;
        enemy.floorAligned=true;
      }
    }
    if(enemy.type==='goblin'){
      const action=enemy.modelCurrentAction;
      if(action&&/standing up/i.test(action.getClip().name)&&action.time>=action.getClip().duration-0.04)enemy.goblinHasStoodOnce=true;
      applyGoblinProceduralMotion(enemy,time);
    }
    return;
  }
  if(!enemy.modelRoot) return;
  const moving = enemy.state === 'chase' || enemy.state === 'returning';
  const gait = time * (enemy.type === 'hunter' ? 10 : 12) + (enemy.animPhase || 0);
  const isLarge = enemy.type==='boss' || enemy.type==='beast';
  const breath=Math.sin(time*(isLarge?1.15:1.8)+(enemy.animPhase||0));
  const stride=Math.sin(gait);
  const bob = moving ? Math.abs(stride)*(isLarge?0.19:0.14) : breath*(isLarge?0.11:0.07);
  enemy.modelRoot.position.y = enemy.modelBaseY + bob;
  const attacking=enemy.state==='attack';
  const attackPhase=attacking?(enemy.stateTime<enemy.attackWindup?-0.12:(enemy.stateTime<enemy.attackWindup+0.2?0.16:-0.025)):0;
  const attackLean=attacking?(enemy.type==='boss'?-0.025:-0.07)+attackPhase:(moving&&isLarge?0.025:0);
  enemy.modelRoot.rotation.x = lerp(enemy.modelRoot.rotation.x, (enemy.modelBaseRotationX || 0) + attackLean, 0.2);
  const sway=moving?stride*(isLarge?0.026:0.038):breath*0.014;
  enemy.modelRoot.rotation.z=lerp(enemy.modelRoot.rotation.z,sway,0.14);
  enemy.modelRoot.rotation.y=lerp(enemy.modelRoot.rotation.y,attacking?Math.sin(enemy.stateTime*8)*0.035:0,0.14);
  const pulse=attacking?1.02:1+breath*(moving?0.006:0.012);
  enemy.modelRoot.scale.y=enemy.modelBaseScaleY*pulse;
  enemy.modelRoot.position.z=enemy.modelBaseZ+(attacking?(enemy.stateTime<enemy.attackWindup?-0.10:0.18):-0.08*Math.max(0,stride));
}

function loadVisualAssets(){
  if(visualAssetsStarted) return;
  if(typeof THREE==='undefined'||!THREE.GLTFLoader){
    console.warn('[BB] GLTFLoader недоступен; модели GLB не будут загружены. Проверьте загрузку библиотек Three.js/CDN.');
    return;
  }
  visualAssetsStarted = true;
  modelLoader = new THREE.GLTFLoader();
  if(typeof MeshoptDecoder !== 'undefined' && modelLoader.setMeshoptDecoder){
    modelLoader.setMeshoptDecoder(MeshoptDecoder);
  }else console.warn('[BB] MeshoptDecoder недоступен; сжатые GLB-модели могут не загрузиться.');
  loadHunterPlayerModel();
  loadPrimarySpiderModel();
  const queuedKeys=new Set(enemies.map(enemy=>enemy.visualModelKey).filter(key=>key&&key!=='spider'));
  queuedKeys.forEach(requestEnemyVisualModel);
}

function loadPrimarySpiderModel(attempt=0){
  if(spiderModelLoadStarted||spiderModelBundle||!modelLoader)return;
  spiderModelLoadStarted=true;
  modelLoader.load(assetUrl(GameAssets.models.spider),gltf=>{
    spiderModelBundle=gltf;
    darkSpiderModelBundle=gltf;
    spiderModelLoadStarted=false;
    enemies.filter(isPrimarySpiderModelTarget).forEach(attachSpiderModel);
    enemies.filter(enemy=>enemy.type==='spider'&&enemy.useDarkSpiderModel).forEach(attachDarkSpiderModel);
  },undefined,error=>{
    if(attempt<1){
      console.warn('[BB] Не удалось загрузить анимированную модель паука; повторная попытка через 800 мс.',error);
      window.setTimeout(()=>{spiderModelLoadStarted=false;loadPrimarySpiderModel(attempt+1);},800);
      return;
    }
    spiderModelLoadStarted=false;
    console.warn('[BB] Не удалось загрузить анимированную модель паука после повторной попытки; загружается fallback.',error);
    loadSpiderFallbackModel();
  });
}

function loadSpiderFallbackModel(attempt=0){
  if(spiderFallbackLoadStarted || spiderModelBundle || !modelLoader) return;
  spiderFallbackLoadStarted = true;
  modelLoader.load(assetUrl(GameAssets.models.spiderFallback), gltf=>{
    spiderFallbackBundle = gltf;
    darkSpiderModelBundle=gltf;
    spiderFallbackLoadStarted=false;
    enemies.filter(isPrimarySpiderModelTarget).forEach(attachSpiderModel);
    enemies.filter(enemy=>enemy.type==='spider'&&enemy.useDarkSpiderModel).forEach(attachDarkSpiderModel);
  }, undefined, error=>{
    if(attempt<1){
      console.warn('[BB] Не удалось загрузить запасную модель паука; повторная попытка через 800 мс.',error);
      window.setTimeout(()=>{spiderFallbackLoadStarted=false;loadSpiderFallbackModel(attempt+1);},800);
      return;
    }
    spiderFallbackLoadStarted=false;
    console.warn('[BB] Не удалось загрузить запасную модель паука после повторной попытки; остаётся процедурная модель.',error);
  });
}

function loadHunterEnemyModel(){
  requestEnemyVisualModel('skullHunter');
}

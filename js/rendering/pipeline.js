function getRendererViewportSize(){
  const container=document.getElementById('canvas-container');
  const bounds=container?container.getBoundingClientRect():null;
  return {
    width:Math.max(1,Math.round((bounds&&bounds.width)||window.innerWidth||1)),
    height:Math.max(1,Math.round((bounds&&bounds.height)||window.innerHeight||1))
  };
}

function initScene(){
  if(sceneInitialized) return;
  sceneInitialized = true;
  const c = $('canvas-container');
  if(!c){ console.error('[BB] canvas-container not found'); return; }

  scene = new THREE.Scene();
  scene.background = new THREE.Color(BASE_SKY_LANDSCAPE);
  scene.fog = new THREE.FogExp2(BASE_SKY_LANDSCAPE, 0.028);

  const viewport=getRendererViewportSize();
  camera = new THREE.PerspectiveCamera(62, viewport.width/viewport.height, 0.1, 1000);
  camera.position.set(0, 4, 8);

  renderer = new THREE.WebGLRenderer({antialias:false, powerPreference:'high-performance'});
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  if(THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
  c.appendChild(renderer.domElement);

  lightingRefs.ambient = new THREE.AmbientLight(0x223344, 0.22);
  scene.add(lightingRefs.ambient);
  lightingRefs.hemi = new THREE.HemisphereLight(0x334455, 0x0a0510, 0.32);
  scene.add(lightingRefs.hemi);

  lightingRefs.moon = new THREE.DirectionalLight(0x7088bb, 0.55);
  lightingRefs.moon.position.set(-20, 40, -50);
  lightingRefs.moon.castShadow = true;
  lightingRefs.moon.shadow.camera.left = -34; lightingRefs.moon.shadow.camera.right = 34;
  lightingRefs.moon.shadow.camera.top = 34; lightingRefs.moon.shadow.camera.bottom = -34;
  lightingRefs.moon.shadow.camera.near = 0.5; lightingRefs.moon.shadow.camera.far = 130;
  lightingRefs.moon.shadow.bias = -0.0005;
  lightingRefs.moon.shadow.normalBias = 0.025;
  lightingRefs.moon.shadow.radius = 3.5;
  scene.add(lightingRefs.moon.target);
  scene.add(lightingRefs.moon);

  lightingRefs.rim = new THREE.DirectionalLight(0x9aa9c4, 0.28);
  lightingRefs.rim.position.set(10, 15, -20);
  scene.add(lightingRefs.rim.target);
  scene.add(lightingRefs.rim);

  lightingRefs.fill = new THREE.DirectionalLight(0x445577, 0.18);
  lightingRefs.fill.position.set(5, 10, 25);
  scene.add(lightingRefs.fill);

  lightingRefs.moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(34, 64, 48),
    new THREE.MeshBasicMaterial({color:0xd9e4f1, map:createMoonTexture(), fog:false})
  );
  lightingRefs.moonMesh.position.set(-30, 80, -200);
  scene.add(lightingRefs.moonMesh);
  lightingRefs.glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map:createMoonGlowTexture(), color:0xc8d8ee, transparent:true, opacity:0.28,
    depthWrite:false, fog:false, blending:THREE.AdditiveBlending
  }));
  lightingRefs.glow.scale.set(126,126,1);
  lightingRefs.glow.position.copy(lightingRefs.moonMesh.position);
  scene.add(lightingRefs.glow);

  applyGraphicsQuality(graphicsQuality,{persist:false,saveGame:false});
  addEventListener('resize', handleRendererResize);
  addEventListener('orientationchange', handleRendererResize);
  if(window.visualViewport) window.visualViewport.addEventListener('resize',handleRendererResize);

  createRain();
  minimapCtx = $('minimapCanvas').getContext('2d');
  if(player.availableGems.length === 0) player.availableGems = [...BLOOD_GEMS];
  applyBrightness();
}

let graphicsComposer=null,graphicsSSAOPass=null,graphicsBloomPass=null,graphicsFXAAPass=null;
let graphicsPipelineBroken=false;
let graphicsShadowAnchor=null;
let graphicsLightSelectionCell='',graphicsLightSelectionDirty=true;
const graphicsLightWorldPosition=new THREE.Vector3();

function isMobileGraphicsDevice(){
  return (window.matchMedia&&window.matchMedia('(pointer: coarse)').matches)||Math.min(innerWidth,innerHeight)<600;
}
let graphicsProfileCacheKey='',graphicsProfileCache=null;
function getGraphicsProfile(){
  const mobile=isMobileGraphicsDevice(),key=(mobile?'mobile':'desktop')+':'+graphicsQuality;
  if(key===graphicsProfileCacheKey&&graphicsProfileCache)return graphicsProfileCache;
  const low=graphicsQuality==='low',ultra=graphicsQuality==='ultra';
  graphicsProfileCacheKey=key;
  return graphicsProfileCache={
    mobile,low,ultra,
    pixelRatioLimit:low?(mobile?0.65:0.85):ultra?(mobile?1.2:2.0):(mobile?0.8:1.25),
    shadowMapSize:low?512:ultra?(mobile?1024:2048):(mobile?512:1024),
    pointShadowMapSize:mobile?512:768,
    anisotropy:ultra?(mobile?4:16):4,
    shadowsEnabled:!low,
    dustMoteLimit:low?12:(mobile?32:80),
    useSSAO:ultra&&!mobile,
    useBloom:!low&&(!mobile||ultra),
    ssaoKernelRadius:mobile?8:11,
    bloomStrength:ultra?(mobile?0.34:0.52):(mobile?0.14:0.24)
  };
}
function getGraphicsPixelRatio(profile=getGraphicsProfile()){
  return Math.max(0.65,Math.min(window.devicePixelRatio||1,profile.pixelRatioLimit));
}

const cinematicGradeShader={
  uniforms:{tDiffuse:{value:null}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 source=texture2D(tDiffuse,vUv);vec3 color=max(source.rgb,vec3(0.0));float luminance=dot(color,vec3(0.2126,0.7152,0.0722));vec3 coolShadows=vec3(0.91,0.96,1.08);vec3 warmHighlights=vec3(1.07,0.98,0.88);vec3 tint=mix(coolShadows,warmHighlights,smoothstep(0.08,0.78,luminance));color*=mix(vec3(1.0),tint,0.16);float gradedLuma=dot(color,vec3(0.2126,0.7152,0.0722));color=mix(vec3(gradedLuma),color,1.06);gl_FragColor=vec4(color,source.a);}`
};

function disposeGraphicsPipeline(){
  if(!graphicsComposer)return;
  const composer=graphicsComposer,disposedMaterials=new Set();
  composer.passes.forEach(pass=>{
    if(pass&&typeof pass.dispose==='function')pass.dispose();
    if(!pass)return;
    Object.keys(pass).forEach(key=>{
      const value=pass[key],list=Array.isArray(value)?value:[value];
      list.forEach(item=>{
        if(item&&item.isMaterial&&!disposedMaterials.has(item)){
          disposedMaterials.add(item);item.dispose();
        }
      });
    });
  });
  if(composer.copyPass&&composer.copyPass.material&&!disposedMaterials.has(composer.copyPass.material))composer.copyPass.material.dispose();
  if(composer.renderTarget1)composer.renderTarget1.dispose();
  if(composer.renderTarget2)composer.renderTarget2.dispose();
  graphicsComposer=null;graphicsSSAOPass=null;graphicsBloomPass=null;graphicsFXAAPass=null;
}

function updateFXAAResolution(){
  if(!renderer||!graphicsFXAAPass)return;
  const size=renderer.getDrawingBufferSize(new THREE.Vector2());
  graphicsFXAAPass.uniforms.resolution.value.set(1/Math.max(1,size.x),1/Math.max(1,size.y));
}

function buildGraphicsPipeline(){
  if(!renderer||!scene||!camera)return;
  disposeGraphicsPipeline();graphicsPipelineBroken=false;
  const profile=getGraphicsProfile();
  if(profile.low)return;
  try{
    if(!THREE.EffectComposer||!THREE.RenderPass||!THREE.ShaderPass||!THREE.FXAAShader||!THREE.GammaCorrectionShader){
      throw new Error('Не загружены необходимые postprocessing addons Three.js r128.');
    }
    const composer=new THREE.EffectComposer(renderer);
    const viewport=getRendererViewportSize();
    if(profile.useSSAO&&THREE.SSAOPass&&THREE.SSAOShader&&THREE.SimplexNoise){
      const ssao=new THREE.SSAOPass(scene,camera,viewport.width,viewport.height);
      ssao.kernelRadius=profile.ssaoKernelRadius;
      ssao.minDistance=0.003;
      ssao.maxDistance=0.13;
      composer.addPass(ssao);graphicsSSAOPass=ssao;
    }else{
      if(profile.useSSAO)console.warn('[BB] SSAO недоступен; используется безопасный render pass.');
      composer.addPass(new THREE.RenderPass(scene,camera));
    }
    if(profile.useBloom&&THREE.UnrealBloomPass&&THREE.LuminosityHighPassShader){
      const bloom=new THREE.UnrealBloomPass(new THREE.Vector2(viewport.width,viewport.height),profile.bloomStrength,0.55,0.72);
      composer.addPass(bloom);graphicsBloomPass=bloom;
    }
    composer.addPass(new THREE.ShaderPass(cinematicGradeShader));
    const fxaa=new THREE.ShaderPass(THREE.FXAAShader);
    composer.addPass(fxaa);graphicsFXAAPass=fxaa;
    composer.addPass(new THREE.ShaderPass(THREE.GammaCorrectionShader));
    graphicsComposer=composer;
    updateFXAAResolution();
  }catch(error){
    disposeGraphicsPipeline();graphicsPipelineBroken=true;
    console.warn('[BB] Postprocessing отключён; используется прямой WebGL render.',error);
  }
}

let rendererResizePending=false;
function applyRendererResize(){
  rendererResizePending=false;
  if(!renderer||!camera)return;
  const viewport=getRendererViewportSize();
  camera.aspect=viewport.width/viewport.height;camera.updateProjectionMatrix();
  const ratio=getGraphicsPixelRatio();
  renderer.setPixelRatio(ratio);renderer.setSize(viewport.width,viewport.height,false);
  if(graphicsComposer){graphicsComposer.setPixelRatio(ratio);graphicsComposer.setSize(viewport.width,viewport.height);}
  updateFXAAResolution();
}
function handleRendererResize(){
  if(rendererResizePending)return;
  rendererResizePending=true;
  requestAnimationFrame(applyRendererResize);
}

function applyGraphicsQuality(quality,options={}){
  const next=quality==='ultra'?'ultra':quality==='low'?'low':'medium',changed=graphicsQuality!==next;
  graphicsQuality=next;
  if(options.persist!==false){try{localStorage.setItem(GRAPHICS_QUALITY_KEY,next);}catch(e){}}
  if(renderer){
    const profile=getGraphicsProfile(),ratio=getGraphicsPixelRatio(profile),viewport=getRendererViewportSize();
    camera.aspect=viewport.width/viewport.height;camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio);renderer.setSize(viewport.width,viewport.height,false);
    renderer.shadowMap.enabled=profile.shadowsEnabled;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    if(lightingRefs.moon){
      const shadow=lightingRefs.moon.shadow;
      lightingRefs.moon.castShadow=profile.shadowsEnabled;
      if(shadow.map){shadow.map.dispose();shadow.map=null;}
      shadow.mapSize.set(profile.shadowMapSize,profile.shadowMapSize);
      shadow.radius=profile.ultra?3.5:2.2;shadow.needsUpdate=true;
      shadow.camera.updateProjectionMatrix();
    }
    graphicsPointLights.forEach(light=>{
      light.castShadow=false;
      if(light.shadow.map){light.shadow.map.dispose();light.shadow.map=null;}
      light.shadow.mapSize.set(profile.pointShadowMapSize,profile.pointShadowMapSize);
      light.shadow.radius=profile.ultra?2.5:1.5;
    });
    activeGraphicsShadowPointLight=null;graphicsLightSelectionDirty=true;graphicsLightSelectionCell='';
    buildGraphicsPipeline();
    if(window._rainMesh)createRain();
    if(profile.low&&Array.isArray(dustMotes)){
      while(dustMotes.length>profile.dustMoteLimit){
        const mote=dustMotes.pop();
        if(mote&&mote.mesh){scene.remove(mote.mesh);mote.mesh.geometry?.dispose();mote.mesh.material?.dispose();}
      }
    }
    if(typeof applyBrightness==='function')applyBrightness();
  }
  if(options.saveGame!==false&&changed&&typeof SaveSystem!=='undefined')SaveSystem.save();
  if(typeof updateGraphicsQualityControls==='function')updateGraphicsQualityControls();
  return changed;
}

function setGraphicsMode(mode,options={}){
  if(!GRAPHICS_MODES.includes(mode))return false;
  graphicsMode=mode;
  try{
    localStorage.setItem(GRAPHICS_MODE_KEY,mode);
    if(mode!=='auto')localStorage.setItem(GRAPHICS_QUALITY_KEY,mode);
  }catch(e){}
  const targetQuality=mode==='auto'?'medium':mode;
  if(graphicsQuality!==targetQuality)applyGraphicsQuality(targetQuality,{persist:false,saveGame:false});
  else if(typeof updateGraphicsQualityControls==='function')updateGraphicsQualityControls();
  graphicsAutoResetMonitor();
  if(mode!=='auto')hideGraphicsAutoNotice();
  if(options.saveGame!==false&&typeof SaveSystem!=='undefined')SaveSystem.save();
  return true;
}

let graphicsAutoLastTime=0,graphicsAutoWindowMs=0,graphicsAutoWindowFrames=0,graphicsAutoSlowWindows=0,graphicsAutoStartAt=0;
function graphicsAutoResetMonitor(){graphicsAutoLastTime=0;graphicsAutoWindowMs=0;graphicsAutoWindowFrames=0;graphicsAutoSlowWindows=0;graphicsAutoStartAt=0;}
function hideGraphicsAutoNotice(){
  const notice=document.getElementById('autoQualityNotice');
  if(notice)notice.classList.remove('show');
  if(notice&&notice._hideTimer){clearTimeout(notice._hideTimer);notice._hideTimer=0;}
}
function showGraphicsAutoNotice(){
  const notice=document.getElementById('autoQualityNotice');
  if(!notice)return;
  notice.classList.add('show');
  if(notice._hideTimer)clearTimeout(notice._hideTimer);
  notice._hideTimer=setTimeout(()=>notice.classList.remove('show'),12000);
  const restore=document.getElementById('autoQualityRestoreBtn');
  if(restore&&!restore._autoQualitySetup){
    restore._autoQualitySetup=true;
    restore.addEventListener('click',()=>setGraphicsMode('medium'));
  }
}
function updateGraphicsAutoQuality(){
  if(graphicsMode!=='auto'||gameMode!==GameMode.PLAYING||document.visibilityState==='hidden'){
    graphicsAutoResetMonitor();return;
  }
  const now=performance.now();
  if(!graphicsAutoStartAt){graphicsAutoStartAt=now+5000;graphicsAutoLastTime=0;return;}
  if(now<graphicsAutoStartAt)return;
  if(!graphicsAutoLastTime){graphicsAutoLastTime=now;return;}
  const elapsed=now-graphicsAutoLastTime;graphicsAutoLastTime=now;
  if(elapsed>2500){graphicsAutoWindowMs=0;graphicsAutoWindowFrames=0;graphicsAutoSlowWindows=0;return;}
  graphicsAutoWindowMs+=elapsed;graphicsAutoWindowFrames++;
  if(graphicsAutoWindowMs<2000)return;
  const fps=graphicsAutoWindowFrames*1000/graphicsAutoWindowMs;
  graphicsAutoSlowWindows=fps<22?graphicsAutoSlowWindows+1:0;
  graphicsAutoWindowMs=0;graphicsAutoWindowFrames=0;
  if(graphicsAutoSlowWindows>=2&&graphicsQuality!=='low'){
    graphicsAutoSlowWindows=0;
    applyGraphicsQuality('low',{persist:false,saveGame:false});
    showGraphicsAutoNotice();
  }
}

function registerGraphicsPointLight(light){
  if(!light||!light.isPointLight)return;
  light.castShadow=false;
  if(!graphicsPointLights.includes(light)){graphicsPointLights.push(light);graphicsLightSelectionDirty=true;}
}
function clearGraphicsPointLights(){
  if(activeGraphicsShadowPointLight){
    activeGraphicsShadowPointLight.castShadow=false;
    if(activeGraphicsShadowPointLight.shadow.map){activeGraphicsShadowPointLight.shadow.map.dispose();activeGraphicsShadowPointLight.shadow.map=null;}
  }
  graphicsPointLights.length=0;activeGraphicsShadowPointLight=null;graphicsLightSelectionDirty=true;graphicsLightSelectionCell='';
}
function updateGraphicsLighting(){
  if(!hunter||!lightingRefs.moon)return;
  const x=Math.round(hunter.position.x/8)*8,z=Math.round(hunter.position.z/8)*8,y=hunter.position.y;
  if(!graphicsShadowAnchor||graphicsShadowAnchor.x!==x||graphicsShadowAnchor.y!==y||graphicsShadowAnchor.z!==z){
    if(!graphicsShadowAnchor)graphicsShadowAnchor=new THREE.Vector3();
    graphicsShadowAnchor.set(x,y,z);
    lightingRefs.moon.target.position.set(x,y+1.4,z);
    lightingRefs.moon.position.set(x-27,y+48,z-34);
    lightingRefs.moon.target.updateMatrixWorld();
    lightingRefs.moon.shadow.camera.updateProjectionMatrix();
    lightingRefs.moon.shadow.needsUpdate=true;
    if(lightingRefs.rim){
      lightingRefs.rim.position.set(x+15,y+19,z-24);
      lightingRefs.rim.target.position.set(x,y+1.2,z);
      lightingRefs.rim.target.updateMatrixWorld();
    }
  }
  const shouldCast=graphicsQuality==='ultra'&&gameMode===GameMode.PLAYING;
  const lightCell=`${Math.floor(hunter.position.x/8)}:${Math.floor(hunter.position.z/8)}:${Math.floor(hunter.position.y/8)}`;
  const activeLightUnavailable=activeGraphicsShadowPointLight&&(!activeGraphicsShadowPointLight.parent||activeGraphicsShadowPointLight.intensity<=0.04);
  const shouldRefreshLight=graphicsLightSelectionDirty||graphicsLightSelectionCell!==lightCell||activeLightUnavailable||(shouldCast&&!activeGraphicsShadowPointLight);
  if(shouldRefreshLight)graphicsLightSelectionCell=lightCell;
  let nearest=null,nearestDistance=18*18;
  if(shouldCast&&shouldRefreshLight){
    for(const light of graphicsPointLights){
      if(!light||!light.parent||light.intensity<=0.04)continue;
      light.getWorldPosition(graphicsLightWorldPosition);
      const distance=graphicsLightWorldPosition.distanceToSquared(hunter.position);
      if(distance<nearestDistance){nearestDistance=distance;nearest=light;}
    }
  }
  if(nearest!==activeGraphicsShadowPointLight){
    if(activeGraphicsShadowPointLight){
      activeGraphicsShadowPointLight.castShadow=false;
      if(activeGraphicsShadowPointLight.shadow.map){activeGraphicsShadowPointLight.shadow.map.dispose();activeGraphicsShadowPointLight.shadow.map=null;}
    }
    activeGraphicsShadowPointLight=nearest;
    graphicsLightSelectionDirty=false;
    if(nearest){
      nearest.shadow.mapSize.set(getGraphicsProfile().pointShadowMapSize,getGraphicsProfile().pointShadowMapSize);
      nearest.shadow.camera.near=0.15;nearest.shadow.camera.far=Math.max(12,nearest.distance||22);
      nearest.shadow.camera.updateProjectionMatrix();
      nearest.shadow.bias=-0.0007;nearest.shadow.normalBias=0.035;nearest.shadow.radius=2.5;
      nearest.castShadow=true;
    }
  }
  if(shouldRefreshLight)graphicsLightSelectionDirty=false;
}

function renderGameFrame(){
  updateGraphicsLighting();
  if(graphicsComposer&&!graphicsPipelineBroken){
    try{graphicsComposer.render();return;}
    catch(error){
      graphicsPipelineBroken=true;disposeGraphicsPipeline();
      console.warn('[BB] Сбой postprocessing; переключение на прямой рендер.',error);
    }
  }
  renderer.render(scene,camera);
}

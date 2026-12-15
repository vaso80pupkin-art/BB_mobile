let audioCtx = null, ambientNodes = null, lastFootstepTime = 0, sfxLoadPromise=null, sfxReverb=null, sfxLoadDone=false;
const sfxBuffers=Object.create(null);
let sfxNoiseBuffer=null;
const SFX_FILES={};
const SFX_TYPES={
  slash:['swingLight',0.64,0.10],heavy:['swingHeavy',0.72,0.22],gun:['pistol',0.82,0.2],hit:['impact',0.76,0.10],
  crit:['impactHeavy',0.85,0.22],visceral:['impactHeavy',0.95,0.26],alert:['lantern',0.34,0.16],vial:['pickup',0.50,0.18],
  chest:['wood',0.65,0.18],levelup:['pickup',0.67,0.3],roar:['growl',0.85,0.34],break:['impactHeavy',0.65,0.18],
  menu:['menu',0.35,0.06],dream:['pickup',0.40,0.32],transform:['transform',0.7,0.20],rally:['impact',0.32,0.12],
  perfect:['parry',0.68,0.36],lantern:['lantern',0.58,0.28],weaponup:['transform',0.65,0.34],shard:['pickup',0.42,0.24],
  insight:['pickup',0.54,0.35],waystone:['pickup',0.48,0.38],doll:['pickup',0.35,0.28],parry:['parry',0.8,0.42],
  beast:['growl',0.64,0.24],gem:['pickup',0.50,0.28],frenzy:['growl',0.65,0.16],molotov:['swingHeavy',0.42,0.12],
  throw:['swingLight',0.38,0.08],empty:['dryFire',0.45,0.02],firepaper:['transform',0.40,0.12],ach:['pickup',0.72,0.4],bloop:['menu',0.26,0.03],lock:['menu',0.32,0.04],
  enemyAttack:['enemyAttack',0.58,0.08],lever:['lever',0.64,0.18],gateOpen:['gateOpen',0.78,0.28],liftStart:['liftStart',0.66,0.14],liftStop:['liftStop',0.58,0.2]
};
const SFX_SYNTH={
  step1:['triangle',112,48,0.09,0.42,0.10,560],step2:['triangle',94,42,0.10,0.40,0.12,460],
  step3:['triangle',126,54,0.08,0.40,0.09,620],step4:['triangle',102,46,0.10,0.42,0.11,500],
  swingLight:['sawtooth',470,105,0.19,0.28,0.30,1500],swingHeavy:['sawtooth',230,42,0.36,0.38,0.40,850],
  impact:['sine',145,48,0.17,0.62,0.55,800],impactHeavy:['sine',96,30,0.31,0.72,0.62,520],
  parry:['triangle',1380,460,0.24,0.46,0.16,3200],pistol:['square',180,52,0.16,0.48,0.74,1300],dryFire:['square',700,180,0.055,0.24,0.15,3600],
  dodge:['sawtooth',560,110,0.22,0.20,0.38,1800],growl:['sawtooth',92,38,0.44,0.34,0.18,420],
  menu:['sine',620,380,0.08,0.26,0.02,1800],pickup:['triangle',480,980,0.24,0.35,0.05,2400],
  lantern:['triangle',1120,540,0.30,0.40,0.10,3200],wood:['triangle',205,82,0.22,0.28,0.28,620],
  transform:['sawtooth',210,690,0.34,0.26,0.18,1500],enemyAttack:['sawtooth',300,72,0.24,0.38,0.32,1100],
  lever:['triangle',360,145,0.25,0.40,0.20,1500],gateOpen:['sawtooth',72,220,1.35,0.34,0.36,720],liftStart:['sawtooth',62,108,0.42,0.30,0.32,500],
  liftStop:['triangle',190,54,0.20,0.48,0.34,1400]
};
let _lastRainTime = 0;

function initAudio(){
  if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended') audioCtx.resume();
  if(!sfxLoadPromise) preloadSoundEffects();
  if(!sfxReverb){
    const length=Math.floor(audioCtx.sampleRate*1.65),impulse=audioCtx.createBuffer(2,length,audioCtx.sampleRate);
    for(let ch=0;ch<2;ch++){
      const data=impulse.getChannelData(ch);
      for(let i=0;i<length;i++) data[i]=(Math.random()*2-1)*Math.pow(1-i/length,2.8)*0.32;
    }
    sfxReverb=audioCtx.createConvolver(); sfxReverb.buffer=impulse;
    const wet=audioCtx.createGain(); wet.gain.value=0.22;
    sfxReverb.connect(wet); wet.connect(audioCtx.destination);
  }
}
function preloadSoundEffects(){
  sfxLoadPromise=Promise.all(Object.entries(SFX_FILES).map(([key,file])=>
    fetch(assetUrl('assets/audio/sfx/'+file)).then(response=>{if(!response.ok) throw new Error('HTTP '+response.status);return response.arrayBuffer();})
      .then(data=>audioCtx.decodeAudioData(data)).then(buffer=>{sfxBuffers[key]=buffer;})
      .catch(error=>console.warn('[BB] Sound effect unavailable: '+file,error))
  )).then(()=>{
    sfxLoadDone=true;
    if(ambientNodes && ambientNodes.pending){ambientNodes=null;startAmbient();}
  });
  return sfxLoadPromise;
}
function playSfxSample(key,volume=0.6,reverb=0.12,rate=1){
  if(!audioCtx) return false;
  if(!sfxBuffers[key]) return playProceduralSfx(key,volume,reverb,rate);
  try{
    const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
    source.buffer=sfxBuffers[key]; source.playbackRate.value=rate;
    gain.gain.setValueAtTime(Math.max(0.0001,volume*sfxVolume),audioCtx.currentTime);
    source.connect(gain); gain.connect(audioCtx.destination);
    if(sfxReverb && reverb>0){const send=audioCtx.createGain();send.gain.value=reverb*volume*sfxVolume;source.connect(send);send.connect(sfxReverb);}
    source.start(); return true;
  }catch(e){return false;}
}
function playProceduralSfx(key,volume,reverb,rate){
  const preset=SFX_SYNTH[key];
  if(!audioCtx||!preset) return false;
  try{
    const [wave,startHz,endHz,duration,toneLevel,noiseLevel,cutoff]=preset;
    const now=audioCtx.currentTime,dur=duration/Math.max(0.5,rate||1);
    const output=audioCtx.createGain();
    output.gain.value=Math.max(0.0001,volume*sfxVolume);
    output.connect(audioCtx.destination);
    if(sfxReverb&&reverb>0){const send=audioCtx.createGain();send.gain.value=reverb*volume*sfxVolume;output.connect(send);send.connect(sfxReverb);}
    const envelope=(gain,peak)=>{
      gain.gain.setValueAtTime(0.0001,now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001,peak),now+0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001,now+dur);
    };
    if(toneLevel>0){
      const oscillator=audioCtx.createOscillator(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();
      oscillator.type=wave;oscillator.frequency.setValueAtTime(startHz*(rate||1),now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1,endHz*(rate||1)),now+dur);
      filter.type='lowpass';filter.frequency.setValueAtTime(cutoff,now);filter.frequency.exponentialRampToValueAtTime(Math.max(120,cutoff*0.35),now+dur);
      envelope(gain,toneLevel);oscillator.connect(filter);filter.connect(gain);gain.connect(output);oscillator.start(now);oscillator.stop(now+dur+0.01);
    }
    if(noiseLevel>0){
      if(!sfxNoiseBuffer){
        const length=Math.floor(audioCtx.sampleRate*0.5);sfxNoiseBuffer=audioCtx.createBuffer(1,length,audioCtx.sampleRate);
        const data=sfxNoiseBuffer.getChannelData(0);for(let i=0;i<length;i++) data[i]=(Math.random()*2-1)*(1-i/length*0.18);
      }
      const noise=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();
      noise.buffer=sfxNoiseBuffer;filter.type='lowpass';filter.frequency.setValueAtTime(cutoff,now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(100,cutoff*0.25),now+dur);
      envelope(gain,noiseLevel);noise.connect(filter);filter.connect(gain);gain.connect(output);noise.start(now);noise.stop(now+dur+0.01);
    }
    return true;
  }catch(e){console.warn('[BB] Procedural sound failed:',key,e);return false;}
}
function sfx(type){
  const cfg=SFX_TYPES[type];
  if(!audioCtx || !cfg) return;
  const rate=0.96+Math.random()*0.08;
  playSfxSample(cfg[0],cfg[1],cfg[2],rate);
}
function footstep(running){
  if(!audioCtx) return;
  const now = performance.now();
  if(now - lastFootstepTime < (running ? 200 : 320)) return;
  lastFootstepTime = now;
  const stair=stairs.find(step=>Math.abs(hunter.position.x-step.x)<=step.width/2+0.8&&hunter.position.z>=step.z&&hunter.position.z<=step.z+step.run);
  if(stair && stair.style!=='stone'){
    playSfxSample('wood',running?0.27:0.22,0.16,0.84+Math.random()*0.18);
    return;
  }
  const key='step'+(1+Math.floor(Math.random()*4));
  playSfxSample(key,running?0.52:0.39,0.12,running?1.06:0.94+Math.random()*0.08);
}
function rollSound(){
  playSfxSample('dodge',0.55,0.18,0.95+Math.random()*0.1);
}
function startAmbient(){
  if(!audioCtx || ambientNodes) return;
  if(!sfxBuffers.ambient){
    if(!sfxLoadDone) ambientNodes={pending:true};
    return;
  }
  try{
    const src=audioCtx.createBufferSource(),gain=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();
    src.buffer=sfxBuffers.ambient;src.loop=true;filter.type='lowpass';filter.frequency.value=320;filter.Q.value=.65;
    gain.gain.value=.13*sfxVolume;src.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);src.start();
    ambientNodes={src,gain,filter};
  }catch(e){}
}
function stopAmbient(){
  if(!ambientNodes)return;
  const nodes=ambientNodes;
  ambientNodes=null;
  if(nodes.pending)return;
  try{nodes.src?.stop();}catch(e){}
  [nodes.src,nodes.gain,nodes.filter].forEach(node=>{try{node?.disconnect();}catch(e){}});
}

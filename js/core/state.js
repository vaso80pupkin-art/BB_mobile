/* =========================================================================
   BLOODBORNE: HUNTER'S NIGHTMARE — COMPLETE EDITION
   ========================================================================= */

const GameMode = { MENU:0, DREAM:1, PLAYING:2, DEAD:3, PAUSED:4 };
const DIFFICULTY_CONFIGS = Object.freeze({
  easy:   {label:'ЛЕГКО', enemyMultiplier:1, enemyCountMultiplier:1, bossMultiplier:1, detectionMultiplier:1, detectionAngle:144, omnidirectionalDetection:false},
  normal: {label:'НОРМАЛЬНО', enemyMultiplier:1, enemyCountMultiplier:2, bossMultiplier:2, detectionMultiplier:1, detectionAngle:240, omnidirectionalDetection:false},
  hard:   {label:'ТЯЖЕЛО', enemyMultiplier:4, enemyCountMultiplier:2, bossMultiplier:5, detectionMultiplier:2.5, detectionAngle:360, omnidirectionalDetection:true}
});
let selectedDifficulty = 'easy';
function getDifficultyConfig(){ return DIFFICULTY_CONFIGS[selectedDifficulty] || DIFFICULTY_CONFIGS.easy; }
function isValidDifficulty(value){ return Object.prototype.hasOwnProperty.call(DIFFICULTY_CONFIGS,value); }
let gameMode = GameMode.MENU;
let sfxVolume = 0.7;
let musicVolume = 0.35;
let camSensitivity = 1.0;
let verticalCamSensitivity = 1.0;
let horizontalCamSensitivity = 1.0;
let cameraDistanceOffset = 0;
let invertY = true;
let autoLockOnEnabled = true;
let autoLockOnSuspended = false;
// Mouse look uses the existing camera-sensitivity setting as a multiplier.
const MOUSE_LOOK_SENSITIVITY = 0.0025;
const MOUSE_LOOK_VERTICAL_SENSITIVITY = 0.008;
let skyBrightness = 1.0;
let gameBrightness = 1.0;
let flameGlowBoost = 75;
const GRAPHICS_QUALITY_KEY = 'bloodborne_graphics_quality_v1';
const GRAPHICS_MODE_KEY = 'bloodborne_graphics_mode_v1';
const GRAPHICS_MODES = ['auto','low','medium','ultra'];
function detectInitialGraphicsMode(){
  try{
    const mode=localStorage.getItem(GRAPHICS_MODE_KEY);
    if(GRAPHICS_MODES.includes(mode))return mode;
    const saved=localStorage.getItem(GRAPHICS_QUALITY_KEY);
    if(GRAPHICS_MODES.includes(saved))return saved;
  }catch(e){}
  return 'auto';
}
let graphicsMode = detectInitialGraphicsMode();
function detectInitialGraphicsQuality(){
  return graphicsMode==='auto'?'medium':graphicsMode;
}
let graphicsQuality = detectInitialGraphicsQuality();
const fpsCounterURLOverride = new URLSearchParams(window.location.search).get('fps') === '1';
let fpsCounterEnabled = fpsCounterURLOverride;
let stairFallAnimation = null;
const MAX_VIAL_CARRY = 5;
const MAX_VIAL_STORAGE = 99;

/* === ИЗМЕНЕНИЕ: Аудио объект для фоновой музыки === */
let musicAudio = new Audio();
let currentMusicTrack = 0;
let musicActive = false;

const player = {
  hp:100, maxHp:100, stamina:100, maxStamina:100,
  level:10, echoes:0, vials:5, bullets:20, maxBullets:20,
  storage: { vials: 0 },
  insight: 0, bloodShards: 0, weaponLevel: 0,
  weaponDurability: 100, maxWeaponDurability: 100,
  stats:{vig:10,end:10,str:10,skl:10,blt:10},
  weaponMode:0, isAttacking:false, isDodging:false, isDead:false, isCharging:false,
  attackTime:0, dodgeTime:0, dodgeAngle:0, walkTime:0, invincible:false,
  attackFacing:0, attackHand:1, gunRecoil:0,
  attackBuffer:false, transformBuffer:false, dodgeBuffer:false, currentAttack:null,
  hitStop:0, screenShake:0, timeScale:1, lockedTarget:null,
  dodgeType:'roll', lastAction:null, lastActionTime:0, sprintTime:0,
  comboCount:0, comboTimer:0, rallyHp:0, rallyMaxHp:0, rallyTimer:0,
  transformAttackBuffer:0, respawnPoint:null, seenBosses: {},
  beastMode: false, beastTimer: 0, beastCharge: 0,
  bloodGems: [null, null, null], availableGems: [],
  frenzy: 0, frenzyActive: false, frenzyPulseTimer: 0,
  ngPlus: 0, firePaperTimer: 0,
  deaths: 0, kills: 0, bossesKilled: 0,
  tools: { molotov: 3, knife: 5, firepaper: 2 },
  unlockedLocations: 1, bestKills: 0, maxCombo: 0
};

function normalizeVialStorage(){
  if(!player.storage || typeof player.storage !== 'object') player.storage = {};
  const rawCarry = Math.max(0, Number.isFinite(Number(player.vials)) ? Math.floor(Number(player.vials)) : 0);
  const rawStorage = Math.max(0, Number.isFinite(Number(player.storage.vials)) ? Math.floor(Number(player.storage.vials)) : 0);
  const overflow = Math.max(0, rawCarry - MAX_VIAL_CARRY);
  player.vials = Math.min(MAX_VIAL_CARRY, rawCarry);
  player.storage.vials = Math.min(MAX_VIAL_STORAGE, rawStorage + overflow);
}
function getTotalVials(){
  normalizeVialStorage();
  return player.vials + player.storage.vials;
}
function addVials(amount){
  normalizeVialStorage();
  const requested = Math.max(0, Math.floor(Number(amount) || 0));
  const carried = Math.min(requested, MAX_VIAL_CARRY - player.vials);
  player.vials += carried;
  const remaining = requested - carried;
  const stored = Math.min(remaining, MAX_VIAL_STORAGE - player.storage.vials);
  player.storage.vials += stored;
  return {requested, carried, stored, rejected: remaining - stored};
}
function takeVialsFromStorage(amount){
  normalizeVialStorage();
  const requested = Math.max(0, Math.floor(Number(amount) || 0));
  const moved = Math.min(requested, player.storage.vials, MAX_VIAL_CARRY - player.vials);
  player.storage.vials -= moved;
  player.vials += moved;
  return moved;
}
function storeVials(amount){
  normalizeVialStorage();
  const requested = Math.max(0, Math.floor(Number(amount) || 0));
  const moved = Math.min(requested, player.vials, MAX_VIAL_STORAGE - player.storage.vials);
  player.vials -= moved;
  player.storage.vials += moved;
  return moved;
}

let bloodStain = null;
const WEAPON_SHARD_COSTS = [1,1,2,2,3,3,4,5,6,8];
const WEAPON_MAX_LEVEL = 10;
const BLOOD_GEMS = [
  {id:'damage', name:'Руна Силы', icon:'⚔', desc:'+20% урона', color:'#dd3838'},
  {id:'speed',  name:'Руна Скорости', icon:'⚡', desc:'+30% скорости', color:'#3888dd'},
  {id:'crit',   name:'Руна Крови', icon:'💀', desc:'+50% крит. урона', color:'#dd38dd'}
];
const ACHIEVEMENTS = [
  {id:'first_kill', name:'Первая кровь', desc:'Убейте первого врага', icon:'🗡'},
  {id:'first_boss', name:'Охотник на чудовищ', desc:'Победите первого босса', icon:'⚔'},
  {id:'beast_mode', name:'Зверь внутри', desc:'Активируйте Beast Mode', icon:'🐺'},
  {id:'parry_king', name:'Мастер парирования', desc:'10 парирований', icon:'🛡'},
  {id:'collector', name:'Коллекционер', desc:'Соберите все 3 самоцвета', icon:'💎'},
  {id:'max_weapon', name:'Мастер оружейник', desc:'Улучшите оружие до +10', icon:'⚒'},
  {id:'insight_5', name:'Прозрение', desc:'Достигните 5 Insight', icon:'👁'},
  {id:'frenzy', name:'Безумие', desc:'Испытайте Frenzy', icon:'🌀'},
  {id:'ng_plus', name:'Новая охота', desc:'Начните NG+', icon:'🌑'},
  {id:'slayer', name:'Кровавый путь', desc:'Убейте 50 врагов', icon:'💀'},
  {id:'combo_10', name:'Серия ударов', desc:'Комбо 10 ударов', icon:'🔥'},
  {id:'perfect_dodge', name:'Тень смерти', desc:'10 идеальных уклонений', icon:'✨'},
  {id:'complete_normal', name:'Закалённый охотник', desc:'Завершите игру на уровне «Нормально»', icon:'🏆'},
  {id:'complete_hard', name:'Кошмарный охотник', desc:'Завершите игру на уровне «Тяжело»', icon:'👑'}
];
const BESTIARY = [
  {id:'goblin', name:'Гоблин-бродяга', desc:'Хитрый гуманоид, который охотится на путников в забытых комнатах.', icon:'👹'},
  {id:'spider', name:'Паук Ярнама', desc:'Мерзкое существо из подземелий. Быстрое и ядовитое.', icon:'🕷'},
  {id:'beast', name:'Зверь-оборотень', desc:'Бывший человек, обращённый в чудовище. Очень сильный.', icon:'🐺'},
  {id:'hunter', name:'Павший охотник', desc:'Охотник, потерявший рассудок. Опасный противник.', icon:'🗡', art:assetUrl(GameAssets.images.skullHunter)},
  {id:'CLERIC BEAST', name:'Зверь-Клерик', desc:'Бывший служитель церкви, превращённый в ужасного зверя.', icon:'⛪'},
  {id:'BLOOD-STARVED BEAST', name:'Зверь, жаждущий крови', desc:'Неистовое чудовище из глубин собора.', icon:'🩸'},
  {id:'SHADOW OF YHARNAM', name:'Тень Ярнама', desc:'Мистические существа, охраняющие запретные места.', icon:'👥'},
  {id:'MOON PRESENCE', name:'Лунное Присутствие', desc:'Внешний бог, управляющий охотой.', icon:'🌕'}
];
let unlockedAchievements = {};
let discoveredBestiary = {};
let perfectDodgeCount = 0;

let scene = null, camera = null, renderer = null, hunter = null, hunterParts = {};
let hunterMotionPivot = null, hunterVisualRoot = null, hunterModelRig = null;
let modelLoader = null, hunterModelSource = null, spiderModelBundle = null;
let spiderFallbackBundle = null, hunterEnemyBundle = null;
let spiderFallbackLoadStarted = false, hunterEnemyLoadStarted = false;
let extraModelBundles = Object.create(null), extraModelLoads = Object.create(null), extraModelFallbacks = Object.create(null);
let hunterVisual = null, hunterVisualBaseY = 0, hunterVisualHeight = 2.8, visualAssetsStarted = false;
let hunterYawGroup = null, hunterMixer = null, hunterModelClips = [], hunterClipMap = null, hunterCurrentAction = null;
let hunterAnimMode = 'none';            // 'none' | 'clips' | 'parts' | 'body'
let hunterPoseState = '', hunterLastAttackT = 0, hunterAttackCombo = 0;
let hunterSwingAxis = null, hunterFwdAxis = null;
let modelFlip = new URLSearchParams(window.location.search).get('flip') === '1';
let hunterModelYaw = null;              // поворот GLB-модели, чтобы «перёд» смотрел по ходу движения
try{ const v = localStorage.getItem('bb_hunter_yaw'); if(v !== null && !isNaN(parseFloat(v))) hunterModelYaw = parseFloat(v); }catch(e){}
if(!modelFlip && hunterModelYaw !== null){
  const normalizedYaw=((hunterModelYaw%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
  modelFlip=Math.abs(normalizedYaw-Math.PI)<0.001;
}
if(modelFlip) hunterModelYaw = Math.PI;
let sceneInitialized = false;
let enemies = [], wallMeshes = [], wallColliders = [], floorMeshes = [], stairs = [], chests = [], hiddenChestRecords = [], lanterns = [], envObjects = [];
let graphicsPointLights = [], activeGraphicsShadowPointLight = null;
let bloodParticles = [], dustMotes = [], rainDrops = [];
let attackTrails = [], parryIndicators = [], toolProjectiles = [];
let ambientCreatures = [], cryptAtmosphereAssets = null;
let breakableBarrels = [];
let mountainWalkableSurfaces = [], mountainFallZones = [], mountainFloorVoids = [];
let shortcutGates = [], stageElevators = [], worldInteractables = [], nearbyWorldInteractable = null;
let bloodStainMesh = null;
let doll = null, workshop = null, waystone = null;
const cellSize = 6;
const mazeSize = 9;
const ROOM_COLS = 5, ROOM_ROWS = 2, ROOMS_PER_FLOOR = ROOM_COLS * ROOM_ROWS;
const FLOOR_HEIGHT = 17, FLOOR_LEVELS = [0, FLOOR_HEIGHT], ROOM_WORLD_SIZE = mazeSize * cellSize;
const STAGE_WORLD_WIDTH = ROOM_COLS * ROOM_WORLD_SIZE, STAGE_WORLD_DEPTH = ROOM_ROWS * ROOM_WORLD_SIZE;
const CHAPEL_MOON_BREACH_KEY = 'chapel-moon-breach';
const CHAPEL_BOSS_EXIT_BREACH_KEY = 'chapel-boss-exit-breach';
const CHAPEL_MOON_BREACH_HITS_REQUIRED = 3;
const CHAPEL_BOSS_EXIT_BREACH_HITS_REQUIRED = 5;
const CHAPEL_MOON_GAP_GUARD_BOTTOM = 4.7;
const CHAPEL_MOON_GAP_BOTTOMS = [5.8,5.25,5.95,4.92,5.58,5.12];
const CHAPEL_MOON_GAP_TOPS = [10.48,9.88,10.3,9.72,10.46,9.96];
const CHAPEL_MOON_GAP_CUTS = [0,0.13,0.36,0.54,0.69,0.88,1];
function getChapelMoonGap(roomX){
  const windowCenter=roomX+cellSize*6.75;
  return {start:windowCenter+2.48,end:windowCenter+4.18,center:windowCenter+3.33};
}
const STAGE_COORDINATE_X_OFFSETS = [0,600,1100,1700];
function getStageCoordinateOffset(locationIndex){return STAGE_COORDINATE_X_OFFSETS[locationIndex]||0;}
let stageBounds = {minX:-STAGE_WORLD_WIDTH/2,minZ:-STAGE_WORLD_DEPTH/2,maxX:STAGE_WORLD_WIDTH/2,maxZ:STAGE_WORLD_DEPTH/2};
let currentFloorIndex = 0, lastRoomNotice = '';
let currentLocation = 0;
let stageSpawnExclusionsByFloor = [[], []];
let stageSpawnFacingTargets = Object.create(null);
let campaignProgress = { cityBoss:false, buildingBoss:false, mountainBoss:false, castleBoss:false, liftActivated:false, castleChainShot:false, brokenSecrets:{}, stageBossRoutes:{}, chapelMoonBreachHits:0, chapelBossExitBreachHits:0 };
let stageBossRoutesEnabled=true, stageRouteBranch=null, stageRoutePreviousRoom=null, stageRouteRooms=null;
let stageRouteExit=null;
const LOCATIONS = ['ЦЕНТРАЛЬНЫЙ ЯРНАМ','КАФЕДРАЛЬНЫЙ КВАРТАЛ','ГОРНЫЙ ПЕРЕВАЛ','ПАУЧИЙ ЗАМОК'];
const STAGE_ROUTE_PLANS = [
  {
    title:'Центральный Ярнам',
    floors:[
      {edges:[[0,1],[1,2],[2,3],[3,4],[0,5],[2,7],[4,9],[5,6],[6,7],[7,8],[8,9]],labels:{0:'фонарь',2:'развилка',5:'переулок',7:'shortcut',8:'лифтовый обход',9:'нижний путь'}},
      {edges:[[0,1],[1,6],[2,3],[2,7],[3,8],[5,6],[6,7],[7,8],[8,9]],labels:{3:'опасный проход',8:'арена лифтового пути',9:'короткая арена'}}
    ],
    landmarks:[['фонарь',0,0],['развилка',2,0],['короткий путь',5,0],['выход',9,1]]
  },
  {
    title:'Кафедральный квартал',
    floors:[
      {edges:[[0,1],[1,2],[2,3],[3,4],[0,5],[2,7],[4,9],[5,6],[6,7],[7,8],[8,9]],labels:{0:'вход',2:'развилка',5:'подвал',7:'shortcut',8:'лифт',9:'нижний путь'}},
      {edges:[[0,1],[1,6],[2,3],[2,7],[3,8],[5,6],[6,7],[7,8],[8,9]],labels:{3:'опасный проход',8:'арена лифтового пути',9:'короткая арена'}}
    ],
    landmarks:[['вход',0,0],['лифт',9,0],['служебная комната',7,0],['зал босса',8,1],['выход',9,1]]
  },
  {
    title:'Горный перевал',
    floors:[
      {edges:[[0,1],[1,2],[2,3],[3,4],[0,5],[2,7],[4,9],[5,6],[6,7],[7,8],[8,9]],labels:{0:'нижний вход',2:'развилка',5:'фонарь',6:'цепной подъём',7:'shortcut',8:'лифт',9:'нижний путь'}},
      {edges:[[0,1],[1,6],[2,3],[2,7],[3,8],[5,6],[6,7],[7,8],[8,9]],labels:{1:'верхний виадук',3:'опасный проход',7:'лестница / shortcut',8:'арена лифтового пути',9:'короткая арена'}}
    ],
    landmarks:[['нижний мост',0,0],['цепь / лифт',6,0],['средняя галерея',2,0],['верхний виадук',1,1],['башни',3,1],['ворота',9,1]]
  },
  {
    title:'Паучий замок',
    floors:[
      {edges:[[0,1],[1,2],[2,3],[3,4],[0,5],[2,7],[4,9],[5,6],[6,7],[7,8],[8,9]],labels:{0:'ворота',2:'развилка',5:'нижний путь',7:'shortcut',8:'подъёмник',9:'нижний обход'}},
      {edges:[[0,1],[1,6],[2,3],[2,7],[3,4],[3,8],[4,9],[5,6],[6,7],[7,8],[8,9]],labels:{3:'опасный проход',7:'shortcut',8:'арена лифтового пути',9:'короткая арена'}}
    ],
    landmarks:[['ворота',0,0],['коконы',2,0],['подъёмник',9,0],['зал паука',8,1],['выход',9,1]]
  }
];
function canEnterLocation(index){
  if(index===0) return true;
  if(index===1) return !!campaignProgress.cityBoss;
  if(index===2) return !!campaignProgress.cityBoss && !!campaignProgress.buildingBoss && !!campaignProgress.liftActivated;
  if(index===3) return !!campaignProgress.cityBoss && !!campaignProgress.buildingBoss && !!campaignProgress.liftActivated && !!campaignProgress.mountainBoss && !!campaignProgress.castleChainShot;
  return false;
}
let cameraAngle = 0, cameraDistance = 10, cameraHeight = 6;
const CAMERA_MIN_DISTANCE = 4.5;
const CAMERA_COLLISION_PADDING = 0.4;
const CAMERA_DISTANCE_OFFSET_MAX = 100;
function getCameraDistance(baseDistance=cameraDistance){
  const offset=Math.max(0,Math.min(CAMERA_DISTANCE_OFFSET_MAX,Number(cameraDistanceOffset)||0))/100;
  return Math.max(CAMERA_MIN_DISTANCE,baseDistance*(1+offset));
}
let gameTime = 0, completionTime = null, parryCount = 0;
function formatPlayTime(seconds){
  const total=Math.max(0,Math.floor(Number(seconds)||0));
  const hours=Math.floor(total/3600),minutes=Math.floor((total%3600)/60),secs=total%60;
  return hours>0?`${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(secs).padStart(2,'0')}`:`${String(minutes).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
}
let minimapCtx = null;
let menuOrbitTime = 0;
let nearbyLantern = null;
let nearbyDoll = false;
let stageChoiceOpen = false;
let moveData = {x:0,y:0,active:false,sprinting:false,origin:{x:0,y:0}};
let touchMoveData = {x:0,y:0,active:false,origin:{x:0,y:0}};
const keyboardInput = {keys:new Set()};
let desktopInputAvailable = false;

const lightingRefs = {};
const $ = id => document.getElementById(id);
const lerp = (a,b,t) => a + (b-a)*t;

const BASE_SKY_LANDSCAPE = 0x0a0812;
const BASE_SKY_MENU      = 0x0a0812;
const BASE_SKY_DREAM     = 0x18142a;
const BASE_WALL_COLOR    = 0x282534;
const BASE_FLOOR_COLOR   = 0x161420;
const LOCATION_MOODS = [
  {sky:0x0a0d15, fog:0.029, brightness:0.5, lighting:{ambient:0x223344,hemiSky:0x334455,hemiGround:0x0a0510,moon:0x7088bb,rim:0x9aa9c4,fill:0x445577}},
  {sky:0x17120f, fog:0.025, lighting:{ambient:0x5c5148,hemiSky:0x9b8c7d,hemiGround:0x211613,moon:0x9aabc5,rim:0xc29a72,fill:0x695447}},
  {sky:0x0b121a, fog:0.024, brightness:0.38, lighting:{ambient:0x2d4350,hemiSky:0x6f8da1,hemiGround:0x080d13,moon:0x7898bb,rim:0x8eaabd,fill:0x304b60}},
  {sky:0x130e1e, fog:0.030, lighting:{ambient:0x5d4c6b,hemiSky:0xa08db8,hemiGround:0x180f22,moon:0x9685b5,rim:0xc5a7d2,fill:0x584271}}
];
let currentSkyColor = BASE_SKY_LANDSCAPE;
let currentFogDensity = 0.029;
let surfaceTextures = null;
let lanternGlowMaterial = null;
let horizonAssets = null;

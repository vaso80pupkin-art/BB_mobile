/* Сгенерировано tools/build.py. Правьте исходные модули, не этот файл. */
const ASSET_VERSION="chapel-wall-moon-20261217-1";

/* --- js/core/asset-paths.js --- */
/* Единый каталог активных ресурсов. ASSET_VERSION задаётся tools/build.py.
   URL вычисляются от index.html: размещение модулей не меняет пути ассетов. */
const GameAssets = Object.freeze({
  models: Object.freeze({
    hunter: 'MOB/hunter/hunter-light.glb',
    goblin: 'MOB/goblin_enemy.glb',
    beast: 'MOB/optimized/beast_low.glb',
    spider: 'MOB/spider.glb',
    darkSpider: 'MOB/spider.glb',
    spiderFallback: 'MOB/spider/Spider_Model.glb',
    chapelReferenceWindow: 'assets/windows/reference_window_tall_narrow_mobile.glb'
  }),
  music: Object.freeze({
    hunt: 'assets/audio/music/2Pac.mp3',
    bloodMoon: 'assets/audio/music/BloodMoon.mp3',
    hunter: 'assets/audio/music/hunter.mp3'
  }),
  images: Object.freeze({skullHunter: 'assets/ui/CherepKinjalMob.png'}),
  textures: Object.freeze({chapelDirectory: 'assets/chapel/',puddleWater: 'assets/textures/puddle-water.jpg'}),
  levels: Object.freeze({
    cathedralSlice: 'assets/levels/cathedral/vertical-slice/cathedral_ground_slice.glb',
    dungeon: 'assets/levels/spider-castle/generated/bb_gothic_dungeon.glb',
    dungeonAO: 'assets/levels/spider-castle/generated/textures/stone_ao.png',
    dungeonPreset2: 'assets/levels/spider-castle/generated/dungeon-layout-preset2.json'
  }),
  editor: Object.freeze({
    document: 'tools/level-editor/index.html',
    baseMap: 'assets/maps/editor/level.json'
  })
});

function assetUrl(path){
  const url=new URL(path,document.baseURI);
  url.searchParams.set('v',ASSET_VERSION);
  return url.href;
}

;

/* --- js/world/puddle-texture.js --- */
let puddleWaterTexture=null;

function getPuddleWaterTexture(){
  if(puddleWaterTexture)return puddleWaterTexture;
  puddleWaterTexture=new THREE.TextureLoader().load(assetUrl(GameAssets.textures.puddleWater));
  puddleWaterTexture.wrapS=THREE.RepeatWrapping;
  puddleWaterTexture.wrapT=THREE.RepeatWrapping;
  if(typeof THREE.sRGBEncoding!=='undefined')puddleWaterTexture.encoding=THREE.sRGBEncoding;
  return puddleWaterTexture;
}

;

/* --- js/data/dungeon-layout.js --- */
window.BB_GENERATED_DUNGEON_LAYOUT={"schema":"bb-dungeon-layout/1","seed":8042026,"visual_mode":"procedural","world":{"origin_x":-135.0,"origin_z":-54.0,"cell_size":6.0,"width_cells":45,"depth_cells":18,"room_cols":5,"room_rows":2,"room_size":9,"wall_height":10.5,"floor_levels":[0.0,17.0]},"layers":[{"index":0,"y":0.0,"grid":[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,1,0,1,1,0,0,0,1,0,0,0,1,1,0,1,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,0,0,1,1,0,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,1,1,1,1,0,1],[1,0,0,0,0,0,0,0,1,0,0,1,0,1,0,0,0,1,1,0,0,0,0,0,1,0,1,1,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1,1,0,1,0,1,1,0,0,1,1,0,0,0,1,1,1,0,1,1,0,1,1,1,0,0,0,1,1,0,1,1,0,1,1,0,1],[1,0,0,0,0,0,0,0,1,1,0,1,0,1,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,1,1,0,1,0,0,0,1,0,1],[1,0,0,1,0,0,0,0,1,1,0,1,0,1,0,0,0,0,0,0,0,0,1,1,1,0,0,0,1,1,0,1,0,0,0,1,1,0,0,0,1,0,0,0,1],[1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1],[1,1,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,0,1,1,1,1],[1,1,1,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,0,1,1,1,1],[1,0,1,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,1,0,1],[1,0,1,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,1,1,1,0,1,1,0,1,0,1,1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,1,1,0,0,0,1,0,0,0,1,1,0,0,0,0,0,1,0,1,1,0,1,0,0,0,1,0,1],[1,1,1,1,0,1,1,0,1,1,0,1,0,1,0,1,0,1,1,1,1,0,1,0,0,0,0,1,0,0,0,0,0,1,0,1,1,0,1,0,0,1,1,0,1],[1,0,0,0,0,0,0,0,1,1,0,1,0,1,0,0,0,1,1,0,0,0,1,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1,0,1,0,0,0,1],[1,0,0,0,0,0,0,0,1,0,0,0,0,1,1,0,0,1,1,0,1,1,1,0,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1],[1,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,1,1,0,0,0,0,0,1,0,1,1,0,1,0,0,0,0,0,1,1,0,0,0,0,0,1,0,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],"room_graph":[[0,1],[0,5],[1,2],[1,6],[2,3],[2,7],[3,4],[3,8],[5,6],[6,7],[7,8],[8,9]]},{"index":1,"y":17.0,"grid":[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,0,0,0,0,0,0,0,1,1,0,1,0,1,0,0,0,1,1,0,0,0,0,0,1,0,1,1,0,1,0,1,0,0,0,0,0,0,1,0,0,0,0,0,1],[1,1,1,0,0,0,0,0,1,1,0,0,0,1,0,1,0,1,1,0,0,0,0,0,0,0,1,1,0,1,0,1,0,0,0,1,1,0,1,0,1,1,1,0,1],[1,0,1,0,0,0,1,0,0,0,0,1,0,0,0,1,0,1,1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,0,0,1,1,0,1,0,1,0,0,0,1],[1,0,1,0,0,1,1,0,1,0,0,1,0,1,0,1,0,1,1,0,1,0,0,1,1,0,1,1,0,1,0,1,1,1,0,1,1,0,1,0,1,1,1,0,1],[1,0,0,0,0,0,0,0,1,1,0,1,0,1,0,0,0,0,0,0,1,0,0,0,0,0,1,1,0,1,0,0,0,1,0,1,1,0,1,0,0,0,1,0,1],[1,0,0,1,0,0,1,0,1,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1,1,1,1,0,1,1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,1,0,1,1,1,0,0,0,0,0,0,1,1,0,0,0,1,0,1,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1,1],[1,1,1,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,0,1],[1,1,1,0,0,1,1,1,1,1,0,0,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,0,0,1,1,1,1,1,1,1,1,0,0,1],[1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1],[1,0,0,0,0,0,0,0,1,1,0,1,0,1,1,1,0,1,1,1,0,0,0,0,0,0,1,0,0,1,0,1,1,0,0,0,0,1,0,0,0,0,0,0,1],[1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,1,0,1,1,0,1,0,0,0,1,0,1,1,0,1,0,0,0,1,0,1,1,0,0,0,0,0,0,0,1],[1,0,0,1,0,1,1,0,1,1,0,0,1,1,0,1,0,1,0,0,1,0,0,1,1,0,1,1,0,1,0,0,0,1,0,1,1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,1,0,1,1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,0,0,1],[1,1,0,0,0,0,1,0,1,1,1,0,0,0,0,0,0,1,1,0,0,1,1,0,1,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1,1],[1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],"room_graph":[[0,1],[0,5],[1,2],[1,6],[2,3],[3,4],[3,8],[4,9],[5,6],[6,7],[7,8],[8,9]]}],"rooms":[[{"room":0,"row":0,"col":0,"grid":[[1,1,1,1,1,1,1,1,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,1,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,1,1,0,1,1,1,1,1]]},{"room":1,"row":0,"col":1,"grid":[[1,1,1,1,1,1,1,1,1],[1,0,0,0,0,0,1,0,1],[0,0,0,0,0,0,0,0,1],[0,0,1,0,1,0,0,0,1],[1,0,1,0,1,1,0,0,1],[1,0,1,0,1,0,0,0,1],[1,0,1,0,1,0,0,0,0],[1,0,0,0,0,0,0,0,1],[1,1,0,1,1,1,1,1,1]]},{"room":2,"row":0,"col":2,"grid":[[1,1,1,1,1,1,1,1,1],[1,0,0,0,0,0,1,0,1],[1,0,0,1,1,0,0,0,1],[1,0,0,0,0,0,1,0,1],[1,0,0,0,1,1,1,0,1],[1,0,0,0,1,0,0,0,0],[0,0,0,0,1,1,1,0,0],[1,0,0,0,0,0,0,0,1],[1,1,1,1,1,1,0,1,1]]},{"room":3,"row":0,"col":3,"grid":[[1,1,1,1,1,1,1,1,1],[1,0,0,0,1,0,0,0,1],[1,0,0,0,0,1,0,0,0],[1,0,0,0,1,0,0,0,0],[1,0,1,1,1,0,0,0,1],[0,0,0,0,1,0,0,0,1],[0,1,1,0,1,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,1,1,1,1,0,1,1,1]]},{"room":4,"row":0,"col":4,"grid":[[1,1,1,1,1,1,1,1,1],[1,0,1,0,0,0,0,0,1],[0,0,1,1,1,1,1,0,1],[1,0,0,0,0,0,0,0,1],[1,0,1,1,0,1,1,0,1],[1,0,1,0,0,0,1,0,1],[1,0,0,0,1,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,1,1,1,0,1,1,1,1]]},{"room":5,"row":1,"col":0,"grid":[[1,1,1,0,0,1,1,1,1],[1,0,1,0,0,0,0,0,1],[1,0,1,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,1,1,1,0,1,1,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,1,0,0],[1,1,1,1,1,1,1,1,1]]},{"room":6,"row":1,"col":1,"grid":[[1,1,0,0,1,1,1,1,1],[1,0,0,0,0,0,0,0,1],[1,1,0,0,0,0,0,0,0],[1,0,0,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,0,1,0,1,0,0,0,1],[0,0,0,0,1,1,0,0,1],[0,0,1,0,0,0,0,0,1],[1,1,1,1,1,1,1,1,1]]},{"room":7,"row":1,"col":2,"grid":[[1,1,1,1,1,1,0,1,1],[0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,1,0,1],[1,0,0,0,1,0,0,0,1],[1,1,1,0,1,0,0,0,0],[1,0,0,0,1,0,0,0,0],[1,0,1,1,1,0,0,0,1],[1,0,0,0,0,0,1,0,1],[1,1,1,1,1,1,1,1,1]]},{"room":8,"row":1,"col":3,"grid":[[1,1,1,1,0,1,1,1,1],[1,0,0,0,0,0,1,0,1],[1,1,0,1,1,0,1,0,1],[1,0,0,0,0,0,1,0,1],[1,0,0,0,0,0,1,0,1],[1,0,0,0,0,0,1,0,0],[1,0,0,0,0,1,0,0,0],[1,0,1,0,0,0,0,0,1],[1,1,1,1,1,1,1,1,1]]},{"room":9,"row":1,"col":4,"grid":[[1,1,1,1,0,1,1,1,1],[1,0,0,0,0,0,1,0,1],[1,0,0,0,0,0,0,0,1],[1,0,1,0,0,0,1,0,1],[1,0,1,0,0,1,1,0,1],[0,0,1,0,1,0,0,0,1],[0,0,1,0,1,0,1,0,1],[1,0,0,0,0,0,1,0,1],[1,1,1,1,1,1,1,1,1]]}],[{"room":0,"row":0,"col":0,"grid":[[1,1,1,1,1,1,1,1,1],[1,0,0,0,0,0,0,0,1],[1,1,1,0,0,0,0,0,1],[1,0,1,0,0,0,1,0,0],[1,0,1,0,0,1,1,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,1,0,0,1,0,1],[1,0,0,0,0,0,1,0,1],[1,1,1,0,1,1,1,1,1]]},{"room":1,"row":0,"col":1,"grid":[[1,1,1,1,1,1,1,1,1],[1,0,1,0,1,0,0,0,1],[1,0,0,0,1,0,1,0,1],[0,0,1,0,0,0,1,0,1],[0,0,1,0,1,0,1,0,1],[1,0,1,0,1,0,0,0,0],[1,0,0,0,0,0,0,1,0],[1,1,0,0,0,0,0,0,1],[1,0,0,1,1,1,1,1,1]]},{"room":2,"row":0,"col":2,"grid":[[1,1,1,1,1,1,1,1,1],[1,0,0,0,0,0,1,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,1,0,1],[1,0,1,0,0,1,1,0,1],[0,0,1,0,0,0,0,0,1],[0,0,0,0,0,0,1,0,0],[1,0,0,0,1,0,1,0,1],[1,1,1,1,0,1,1,1,1]]},{"room":3,"row":0,"col":3,"grid":[[1,1,1,1,1,1,1,1,1],[1,0,1,0,1,0,0,0,0],[1,0,1,0,1,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,0,1,0,1,1,1,0,1],[1,0,1,0,0,0,1,0,1],[0,0,0,1,1,1,1,0,1],[1,0,0,0,0,0,0,0,1],[1,1,1,1,1,1,0,1,1]]},{"room":4,"row":0,"col":4,"grid":[[1,1,1,1,1,1,1,1,1],[0,0,1,0,0,0,0,0,1],[1,0,1,0,1,1,1,0,1],[1,0,1,0,1,0,0,0,1],[1,0,1,0,1,1,1,0,1],[1,0,1,0,0,0,1,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,1,1],[1,1,1,1,1,1,1,0,1]]},{"room":5,"row":1,"col":0,"grid":[[1,1,1,0,0,1,1,1,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,1,0,1],[1,0,0,1,0,1,1,0,1],[1,0,0,0,0,0,1,0,0],[1,1,0,0,0,0,1,0,1],[1,0,0,0,0,0,1,0,1],[1,1,1,1,1,1,1,1,1]]},{"room":6,"row":1,"col":1,"grid":[[1,0,0,1,1,1,1,1,1],[1,0,0,0,0,0,0,0,1],[1,0,1,0,1,1,1,0,1],[1,0,0,0,0,0,1,0,1],[1,0,0,1,1,0,1,0,1],[0,0,0,0,0,0,1,0,0],[1,1,0,0,0,0,0,0,1],[1,0,0,0,0,0,1,0,1],[1,1,1,1,1,1,1,1,1]]},{"room":7,"row":1,"col":2,"grid":[[1,1,1,1,0,1,1,1,1],[1,0,0,0,0,1,0,0,0],[1,1,0,0,0,0,0,0,1],[1,0,1,0,0,0,1,0,1],[0,0,1,0,0,1,1,0,1],[0,0,1,0,0,0,1,0,1],[1,0,0,1,1,0,1,0,1],[1,0,0,0,0,0,0,0,1],[1,1,1,1,1,1,1,1,1]]},{"room":8,"row":1,"col":3,"grid":[[1,1,1,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,1,0,1,1,0,0,0],[1,0,1,0,0,0,1,0,1],[1,0,1,0,0,0,1,0,1],[1,0,0,0,0,0,1,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,1,1,1,1,1,1,1,1]]},{"room":9,"row":1,"col":4,"grid":[[1,1,1,1,1,1,0,0,1],[0,0,0,0,1,0,0,0,1],[0,1,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,1,1],[1,0,1,0,0,0,0,0,1],[1,1,1,1,1,1,1,1,1]]}]],"bridge_cells":[],"crossings":[],"staircases":[{"id":"stair_1","x":-108.0,"z":-48.0,"lower_y":0.0,"upper_y":17.0,"run":28.0,"width":4.8,"axis":"z"},{"id":"stair_2","x":-108.0,"z":6.0,"lower_y":0.0,"upper_y":17.0,"run":28.0,"width":4.8,"axis":"z"},{"id":"stair_3","x":126.0,"z":-48.0,"lower_y":0.0,"upper_y":17.0,"run":28.0,"width":4.8,"axis":"z"}],"lift":{"x":54.0,"z":27.0,"lower_y":0.0,"upper_y":17.0},"shortcuts":[{"id":"shortcut_f0","floor":0,"rooms":[4,9],"side":"south","locked":true,"opens_from":"far_side","axis":"z","grid_x":40,"grid_z":9,"world_x":108.0,"world_z":0.0},{"id":"shortcut_f1","floor":1,"rooms":[2,7],"side":"south","locked":true,"opens_from":"far_side","axis":"z","grid_x":22,"grid_z":9,"world_x":0.0,"world_z":0.0}],"dead_end_candidates":[[0,16,1],[0,25,1],[0,32,1],[0,37,1],[0,39,1],[0,31,2],[0,23,5],[0,28,7],[0,32,8],[0,31,9],[0,1,10],[0,10,10],[0,18,10],[0,28,10],[0,34,10],[0,43,10],[0,17,11],[0,25,16],[0,28,16],[0,43,16],[1,1,1],[1,10,1],[1,12,1],[1,25,1],[1,28,1],[1,30,1],[1,1,3],[1,41,3],[1,32,5],[1,7,7],[1,16,7],[1,23,7],[1,25,7],[1,22,8],[1,43,8],[1,19,10],[1,19,12],[1,1,16],[1,7,16],[1,10,16],[1,16,16],[1,37,16],[1,43,16]],"notes":"Deterministic DFS room mazes with graph cycles, staggered dogleg portals, retained dead ends, safe straight-run breaks, and three exterior stair bypasses; no global cross corridor."};

;

/* --- js/core/state.js --- */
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

;

/* --- js/world/stage-routes.js --- */
const STAGE_BOSS_ARENA_INNER_CELLS={min:2,max:6};

function classifyStageRouteTransition(previous,next,visited=new Set()){
  if(!previous||!next)return null;
  if(next.floor===1&&next.room===8&&visited.has('0:5'))return 'safe';
  if(next.floor===1&&next.room===9)return 'short';
  return null;
}

function resetStageRouteTracking(enabled=true){
  stageBossRoutesEnabled=!!enabled;stageRouteBranch=null;stageRoutePreviousRoom=null;
  stageRouteRooms=new Set();stageRouteExit=null;
}

function getStageBossArenaCandidates(locationIndex=currentLocation){
  return [{floor:1,room:ROOMS_PER_FLOOR-1}];
}

function getStageBossArena(branch=stageRouteBranch,arrival=null){
  return branch?{floor:1,room:ROOMS_PER_FLOOR-1}:null;
}

function recordStageRouteRoom(){
  if(!stageBossRoutesEnabled||!hunter||typeof roomAtWorldPosition!=='function')return;
  const next={floor:currentFloorIndex,room:roomAtWorldPosition(hunter.position.x,hunter.position.z)};
  const key=`${next.floor}:${next.room}`;
  if(!stageRouteRooms)stageRouteRooms=new Set();
  const previous=stageRoutePreviousRoom;
  if(previous&&(previous.floor!==next.floor||previous.room!==next.room)&&!stageRouteBranch){
    const branch=classifyStageRouteTransition(previous,next,stageRouteRooms);
    if(branch&&typeof activateStageBossArena==='function')activateStageBossArena(branch,getStageBossArena(branch,next));
  }
  stageRouteRooms.add(key);stageRoutePreviousRoom=next;
}

function markStageShortcutRoute(gate){
  if(!stageBossRoutesEnabled||!gate||stageRouteBranch)return false;
  return typeof activateStageBossArena==='function'&&activateStageBossArena('secret',getStageBossArena('secret'));
}

function getStageBossArenaBounds(floor,room,margin=0){
  const col=room%ROOM_COLS,row=Math.floor(room/ROOM_COLS);
  const roomX=stageBounds.minX+col*ROOM_WORLD_SIZE,roomZ=stageBounds.minZ+row*ROOM_WORLD_SIZE;
  const cellMin=STAGE_BOSS_ARENA_INNER_CELLS.min*cellSize-margin;
  const cellMax=(STAGE_BOSS_ARENA_INNER_CELLS.max+1)*cellSize+margin;
  return {minX:roomX+cellMin,maxX:roomX+cellMax,minZ:roomZ+cellMin,maxZ:roomZ+cellMax,
    minY:FLOOR_LEVELS[floor]-0.2,maxY:FLOOR_LEVELS[floor]+10.8,floor,room};
}

function isStageBossArenaPoint(x,z,y){
  return getStageBossArenaCandidates(currentLocation).some(candidate=>{
    const bounds=getStageBossArenaBounds(candidate.floor,candidate.room,0);
    return x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ&&y>=bounds.minY&&y<=bounds.maxY;
  });
}

function carveStageBossArenaGrid(grid,floor,room){
  if(!stageBossRoutesEnabled||!getStageBossArenaCandidates(currentLocation).some(candidate=>candidate.floor===floor&&candidate.room===room))return;
  const {min,max}=STAGE_BOSS_ARENA_INNER_CELLS;
  for(let z=min;z<=max;z++)for(let x=min;x<=max;x++)grid[z][x]=0;
  if(currentLocation===0&&floor===1&&room===ROOMS_PER_FLOOR-1){
    const exitColumn=Math.floor(mazeSize/2);
    for(let z=max;z<mazeSize;z++)grid[z][exitColumn]=0;
  }
  const layout=currentLocation===3?window.BB_GENERATED_DUNGEON_LAYOUT:null;
  if(!layout)return;
  const row=Math.floor(room/ROOM_COLS),col=room%ROOM_COLS,globalGrid=layout.layers?.[floor]?.grid;
  if(globalGrid)for(let z=min;z<=max;z++)for(let x=min;x<=max;x++)if(globalGrid[row*mazeSize+z])globalGrid[row*mazeSize+z][col*mazeSize+x]=0;
  const authored=layout.rooms?.[floor]?.[room]?.grid;
  if(authored)for(let z=min;z<=max;z++)for(let x=min;x<=max;x++)authored[z][x]=0;
}

function carveStageBossArenaVisuals(root){
  if(!stageBossRoutesEnabled||currentLocation!==3||!root)return;
  root.updateMatrixWorld(true);
  const bounds=getStageBossArenaCandidates(currentLocation).map(candidate=>getStageBossArenaBounds(candidate.floor,candidate.room,0));
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),normal=new THREE.Vector3(),edge=new THREE.Vector3();
  root.traverse(object=>{
    if(!object.isMesh||!object.geometry?.attributes?.position)return;
    const source=object.geometry;
    if(!source.boundingBox)source.computeBoundingBox();
    const worldBox=source.boundingBox.clone().applyMatrix4(object.matrixWorld);
    if(!bounds.some(arena=>worldBox.max.x>=arena.minX&&worldBox.min.x<=arena.maxX&&worldBox.max.z>=arena.minZ&&worldBox.min.z<=arena.maxZ&&worldBox.max.y>=arena.minY&&worldBox.min.y<=arena.maxY))return;
    const index=source.index,position=source.attributes.position,count=index?index.count:position.count;
    const ranges=source.groups.length?source.groups:[{start:0,count,materialIndex:0}],kept=[],newGroups=[];
    ranges.forEach(group=>{
      const start=kept.length,end=Math.min(count,group.start+group.count);
      for(let i=group.start;i+2<end;i+=3){
        const ia=index?index.getX(i):i,ib=index?index.getX(i+1):i+1,ic=index?index.getX(i+2):i+2;
        a.fromBufferAttribute(position,ia).applyMatrix4(object.matrixWorld);
        b.fromBufferAttribute(position,ib).applyMatrix4(object.matrixWorld);
        c.fromBufferAttribute(position,ic).applyMatrix4(object.matrixWorld);
        normal.subVectors(b,a).cross(edge.subVectors(c,a)).normalize();
        const mx=(a.x+b.x+c.x)/3,my=(a.y+b.y+c.y)/3,mz=(a.z+b.z+c.z)/3;
        const cut=Math.abs(normal.y)<0.58&&bounds.some(arena=>mx>=arena.minX&&mx<=arena.maxX&&mz>=arena.minZ&&mz<=arena.maxZ&&my>=arena.minY&&my<=arena.maxY);
        if(cut)continue;
        kept.push(ia,ib,ic);
      }
      if(kept.length>start)newGroups.push({start,count:kept.length-start,materialIndex:group.materialIndex||0});
    });
    if(kept.length===count)return;
    const carved=source.clone();carved.setIndex(kept);carved.clearGroups();
    newGroups.forEach(group=>carved.addGroup(group.start,group.count,group.materialIndex));
    object.geometry=carved;
  });
}

;

/* --- js/audio/sfx.js --- */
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

;

/* --- js/audio/music.js --- */
/* === ИЗМЕНЕНИЕ: Список треков теперь ссылается на MP3 файлы === */
const MUSIC_TRACKS = [
  { name:'Hunter', file: GameAssets.music.hunter },
  { name:'BloodMoon', file: GameAssets.music.bloodMoon },
  { name:'2Pac', file: GameAssets.music.hunt }
];

// Только последний запрос может менять состояние проигрывателя.
let musicPlayRequestId = 0;
let musicPlaybackWanted = false;

function prepareMusicTrack(trackIdx=currentMusicTrack) {
    if (!Number.isInteger(trackIdx) || trackIdx < 0 || trackIdx >= MUSIC_TRACKS.length) return false;
    if (!musicAudio) musicAudio = new Audio();
    const trackUrl = assetUrl(MUSIC_TRACKS[trackIdx].file);
    musicAudio.preload = 'auto';
    musicAudio.loop = true;
    musicAudio.volume = musicVolume;
    if (musicAudio.src !== trackUrl) {
        musicPlayRequestId++;
        musicActive = false;
        musicAudio.pause();
        musicAudio.src = trackUrl;
        musicAudio.load();
    }
    return true;
}

function playMusicFile(trackIdx) {
    // MP3 играет через HTMLAudioElement, независимо от AudioContext звуков SFX.
    if (!Number.isInteger(trackIdx) || trackIdx < 0 || trackIdx >= MUSIC_TRACKS.length) return false;
    musicPlayRequestId++;
    musicPlaybackWanted = true;
    musicActive = false;
    try {
        // Остановить старый поток до смены src/load, даже если его play() ещё ожидает.
        if (musicAudio) musicAudio.pause();
        if (!prepareMusicTrack(trackIdx)) return false;
        const activeRequestId = musicPlayRequestId;
        const audio = musicAudio;
        const trackUrl = audio.src;
        currentMusicTrack = trackIdx;
        if (audio.readyState > 0) audio.currentTime = 0;
        // Без await: сохранить пользовательский жест для мобильного Chrome.
        const playRequest = audio.play();
        const isCurrent = () => activeRequestId === musicPlayRequestId && musicAudio === audio && audio.src === trackUrl;
        if (playRequest && typeof playRequest.then === 'function') {
            playRequest.then(() => {
                if (isCurrent()) musicActive = !audio.paused;
            }).catch(error => {
                if (!isCurrent()) return;
                if (error && error.name === 'AbortError') {
                    window.setTimeout(() => {
                        if (!isCurrent() || !musicPlaybackWanted) return;
                        const retry = audio.play();
                        if (retry && typeof retry.catch === 'function') retry.catch(() => {});
                    },0);
                    return;
                }
                musicActive = false;
                console.warn('[BB] Не удалось запустить фоновую музыку:', error);
            });
        } else {
            musicActive = !audio.paused;
        }
        return true;
    } catch(error) {
        // Синхронная ошибка загрузки/seek/play не должна прерывать обработчик меню.
        musicActive = false;
        console.warn('[BB] Не удалось переключить фоновую музыку:', error);
        return false;
    }
}

function stopMusic() {
    musicPlayRequestId++;
    musicPlaybackWanted = false;
    musicActive = false;
    if (musicAudio) {
        musicAudio.pause();
        if (musicAudio.readyState > 0) musicAudio.currentTime = 0;
    }
}

function setMusicTrack(idx) {
    // Выбор темы запускает её и при pending/ошибке предыдущего play().
    return playMusicFile(idx);
}

;

/* --- js/core/save-system.js --- */
const SaveSystem = {
  KEY: 'bloodborne_complete_v1',
  hasSave(){ try{ return !!localStorage.getItem(this.KEY); }catch(e){ return false; } },
  save(){
    if(window.devSandboxActive) return;
    try {
      const data = {
        player: {
          hp: player.hp, maxHp: player.maxHp, stamina: player.stamina, maxStamina: player.maxStamina,
          level: player.level, echoes: player.echoes, vials: player.vials, storage: {...player.storage}, bullets: player.bullets,
          maxBullets: player.maxBullets, insight: player.insight, bloodShards: player.bloodShards,
          weaponLevel: player.weaponLevel, weaponDurability: player.weaponDurability,
          stats: {...player.stats}, weaponMode: player.weaponMode,
          bloodGems: player.bloodGems, availableGems: player.availableGems,
          ngPlus: player.ngPlus, deaths: player.deaths, kills: player.kills, bossesKilled: player.bossesKilled,
          tools: {...player.tools}, unlockedLocations: player.unlockedLocations,
          seenBosses: {...player.seenBosses}, bestKills: player.bestKills, maxCombo: player.maxCombo
        },
        settings: { version: 13, sfxVolume, musicVolume, camSensitivity, verticalCamSensitivity, horizontalCamSensitivity, cameraDistanceOffset, invertY, autoLockOnEnabled, skyBrightness, gameBrightness, flameGlowBoost, currentMusicTrack, graphicsQuality, graphicsMode, fpsCounterEnabled },
        currentLocation, selectedDifficulty, gameTime, completionTime, campaignProgress, achievements: unlockedAchievements, bestiary: discoveredBestiary,
        parryCount, perfectDodgeCount, timestamp: Date.now()
      };
      localStorage.setItem(this.KEY, JSON.stringify(data));
    } catch(e) { console.warn('Save failed', e); }
  },
  load(){
    try {
      const raw = localStorage.getItem(this.KEY);
      if(!raw) return false;
      const d = JSON.parse(raw);
      Object.assign(player, d.player);
      player.stats = {...d.player.stats};
      player.bloodGems = d.player.bloodGems || [null,null,null];
      player.availableGems = d.player.availableGems || [];
      player.tools = d.player.tools || {molotov:3, knife:5, firepaper:2};
      normalizeVialStorage();
      player.seenBosses = d.player.seenBosses || {};
      if(d.settings){
        const savedSettings=d.settings;
        const migrateOldDefaults=(savedSettings.version??0)<2;
        const resetBrightnessDefaults=(savedSettings.version??0)<10;
        const resetFlameGlowDefault=(savedSettings.version??0)<13;
        sfxVolume = savedSettings.sfxVolume ?? sfxVolume;
        musicVolume = savedSettings.musicVolume ?? musicVolume;
        camSensitivity = savedSettings.camSensitivity ?? camSensitivity;
        verticalCamSensitivity = Math.max(0.25,Math.min(2,savedSettings.verticalCamSensitivity ?? verticalCamSensitivity));
        horizontalCamSensitivity = Math.max(0.25,Math.min(2,savedSettings.horizontalCamSensitivity ?? horizontalCamSensitivity));
        cameraDistanceOffset = Math.max(0,Math.min(CAMERA_DISTANCE_OFFSET_MAX,savedSettings.cameraDistanceOffset ?? cameraDistanceOffset));
        invertY = savedSettings.invertY ?? invertY;
        autoLockOnEnabled = savedSettings.autoLockOnEnabled !== false;
        autoLockOnSuspended = false;
        skyBrightness = savedSettings.skyBrightness ?? skyBrightness;
        gameBrightness = savedSettings.gameBrightness ?? gameBrightness;
        flameGlowBoost = Math.max(0,Math.min(200,savedSettings.flameGlowBoost ?? flameGlowBoost));
        currentMusicTrack = savedSettings.currentMusicTrack ?? 0;
        fpsCounterEnabled = savedSettings.fpsCounterEnabled === true || fpsCounterURLOverride;
        if(typeof setFPSCounterEnabled==='function') setFPSCounterEnabled(fpsCounterEnabled);
        if(GRAPHICS_MODES.includes(savedSettings.graphicsMode)){
          graphicsMode=savedSettings.graphicsMode;
          try{localStorage.setItem(GRAPHICS_MODE_KEY,graphicsMode);}catch(e){}
        }else if(!localStorage.getItem(GRAPHICS_MODE_KEY)&&GRAPHICS_MODES.includes(savedSettings.graphicsQuality)){
          graphicsMode=savedSettings.graphicsQuality;
          try{localStorage.setItem(GRAPHICS_MODE_KEY,graphicsMode);}catch(e){}
        }
        const loadedGraphicsQuality=graphicsMode==='auto'?'medium':graphicsMode;
        if(loadedGraphicsQuality!==graphicsQuality&&typeof applyGraphicsQuality==='function'){
          applyGraphicsQuality(loadedGraphicsQuality,{persist:false,saveGame:false});
        }else graphicsQuality=loadedGraphicsQuality;
        if(migrateOldDefaults){
          if(savedSettings.invertY===false) invertY=true;
        }
        if(resetBrightnessDefaults){
          skyBrightness=1.0;
          gameBrightness=1.0;
        }
        if(resetFlameGlowDefault)flameGlowBoost=75;
      }
      currentLocation = Number.isInteger(d.currentLocation) ? Math.max(0,Math.min(LOCATIONS.length-1,d.currentLocation)) : 0;
      selectedDifficulty = isValidDifficulty(d.selectedDifficulty) ? d.selectedDifficulty : 'easy';
      gameTime = Number.isFinite(d.gameTime) ? Math.max(0,d.gameTime) : 0;
      completionTime = Number.isFinite(d.completionTime) ? Math.max(0,d.completionTime) : null;
      campaignProgress = Object.assign({cityBoss:false,buildingBoss:false,mountainBoss:false,castleBoss:false,liftActivated:false,castleChainShot:false,brokenSecrets:{},stageBossRoutes:{},shortcutGates:{},chapelMoonBreachHits:0,chapelBossExitBreachHits:0},d.campaignProgress||{});
      campaignProgress.brokenSecrets = campaignProgress.brokenSecrets || {};
      campaignProgress.stageBossRoutes = campaignProgress.stageBossRoutes || {};
      campaignProgress.shortcutGates = campaignProgress.shortcutGates || {};
      campaignProgress.chapelMoonBreachHits=Math.max(0,Math.min(CHAPEL_MOON_BREACH_HITS_REQUIRED-1,Math.floor(Number(campaignProgress.chapelMoonBreachHits)||0)));
      campaignProgress.chapelBossExitBreachHits=Math.max(0,Math.min(CHAPEL_BOSS_EXIT_BREACH_HITS_REQUIRED-1,Math.floor(Number(campaignProgress.chapelBossExitBreachHits)||0)));
      if(!d.campaignProgress){
        // Legacy unlocks only imply boss victories; never infer lift activation or the chain shot.
        campaignProgress.cityBoss = (d.player.unlockedLocations||1)>=2;
        campaignProgress.buildingBoss = (d.player.unlockedLocations||1)>=3 && (d.player.bossesKilled||0)>=2;
        campaignProgress.mountainBoss = (d.player.unlockedLocations||1)>=4 && (d.player.bossesKilled||0)>=3;
      }
      unlockedAchievements = d.achievements || {};
      discoveredBestiary = d.bestiary || {};
      parryCount = d.parryCount || 0;
      perfectDodgeCount = d.perfectDodgeCount || 0;
      if(d.settings&&(d.settings.version??0)<13){
        d.settings.version=13;d.settings.skyBrightness=skyBrightness;d.settings.gameBrightness=gameBrightness;d.settings.flameGlowBoost=flameGlowBoost;
        try{localStorage.setItem(this.KEY,JSON.stringify(d));}catch(e){console.warn('Brightness defaults migration save failed',e);}
      }
      return true;
    } catch(e) { console.warn('Load failed', e); return false; }
  },
  clear(){ try{ localStorage.removeItem(this.KEY); }catch(e){} }
};

;

/* --- js/ui/notifications.js --- */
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


;

/* --- js/ui/hud.js --- */
let fpsCounterLastTime=0;
let fpsCounterFrames=0;
let hudRefs=null;
function getHUDRefs(){
  if(hudRefs&&hudRefs.hpFill)return hudRefs;
  const ids=['hpFill','hpText','rallyFill','beastFill','stamFill','frenzyFill','echoesNum','insightNum','shardsNum','vialNum','btnVial','vialBtnCount','bulletNum','btnGun','gunAmmoCount','levelBox','durabilityNum','btnAttack','weaponDurabilityPercent','weaponDurabilityBarFill','durabilityBox','ngBox','vignette','beastBox','frenzyOverlay','toolMolotovCount','toolKnifeCount','toolFirepaperCount','toolFirepaper'];
  const refs={};
  ids.forEach(id=>{refs[id]=$(id);});
  if(!refs.hpFill)return refs;
  hudRefs=refs;
  return refs;
}
function setFPSCounterEnabled(enabled){
  fpsCounterEnabled=!!enabled;
  fpsCounterLastTime=0;
  fpsCounterFrames=0;
  const counter=$('fpsCounter');
  if(!counter)return;
  counter.hidden=!fpsCounterEnabled;
  counter.setAttribute('aria-hidden',fpsCounterEnabled?'false':'true');
  if(!fpsCounterEnabled)counter.textContent='FPS —';
}
function updateFPSCounter(now=performance.now()){
  if(!fpsCounterEnabled)return;
  const counter=$('fpsCounter');
  if(!counter)return;
  if(!fpsCounterLastTime){fpsCounterLastTime=now;return;}
  fpsCounterFrames++;
  const elapsed=now-fpsCounterLastTime;
  if(elapsed<500)return;
  counter.textContent='FPS '+Math.round(fpsCounterFrames*1000/elapsed);
  fpsCounterLastTime=now;
  fpsCounterFrames=0;
}
function updateHUD(){
  const h=getHUDRefs();
  if(!h.hpFill)return;
  h.hpFill.style.width = (player.hp/player.maxHp*100)+'%';
  h.hpText.textContent = Math.round(player.hp)+'/'+player.maxHp;
  h.rallyFill.style.width = player.rallyMaxHp > 0 ? (player.rallyHp/player.maxHp*100)+'%' : '0%';
  h.beastFill.style.width = player.beastCharge+'%';
  h.stamFill.style.width = (player.stamina/player.maxStamina*100)+'%';
  h.frenzyFill.style.width = player.frenzy+'%';
  h.echoesNum.textContent = player.echoes;
  h.insightNum.textContent = player.insight;
  h.shardsNum.textContent = player.bloodShards;
  const totalVials = getTotalVials();
  h.vialNum.textContent = totalVials;
  if(h.vialBtnCount) h.vialBtnCount.textContent = player.vials;
  if(h.btnVial) h.btnVial.setAttribute('aria-label', 'Флаконы крови в инвентаре: ' + player.vials);
  h.bulletNum.textContent = player.bullets;
  const gunButton = h.btnGun;
  const gunAmmoCount = h.gunAmmoCount;
  const bulletsRemaining = player.bullets;
  const lowAmmoThreshold = Math.max(1, Math.ceil((player.maxBullets || 20) * 0.25));
  if(gunAmmoCount) gunAmmoCount.textContent = bulletsRemaining;
  if(gunButton){
    gunButton.classList.toggle('ammo-low', bulletsRemaining <= lowAmmoThreshold);
    gunButton.setAttribute('aria-label', 'Выстрел. Патронов: ' + bulletsRemaining);
  }
  h.levelBox.textContent = 'LV '+player.level + (player.ngPlus > 0 ? ' • NG+'+player.ngPlus : '');
  const dur = player.weaponDurability;
  const durabilityPercent = Math.max(0, Math.min(100, Math.round(dur)));
  h.durabilityNum.textContent = durabilityPercent+'%';
  const attackButton = h.btnAttack;
  const attackDurabilityPercent = h.weaponDurabilityPercent;
  const attackDurabilityBarFill = h.weaponDurabilityBarFill;
  if(attackDurabilityPercent) attackDurabilityPercent.textContent = durabilityPercent+'%';
  if(attackDurabilityBarFill) attackDurabilityBarFill.style.width = durabilityPercent+'%';
  if(attackButton){
    attackButton.classList.toggle('durability-high', durabilityPercent > 60);
    attackButton.classList.toggle('durability-medium', durabilityPercent > 25 && durabilityPercent <= 60);
    attackButton.classList.toggle('durability-low', durabilityPercent <= 25);
    attackButton.setAttribute('aria-label', 'Атака. Прочность оружия: ' + durabilityPercent + '%');
  }
  if(dur < 25) h.durabilityBox.classList.add('danger'); else h.durabilityBox.classList.remove('danger');
  if(player.ngPlus > 0) h.ngBox.classList.add('show'); else h.ngBox.classList.remove('show');

  if(player.hp/player.maxHp < 0.3) h.vignette.classList.add('danger'); else h.vignette.classList.remove('danger');
  if(player.beastMode) h.vignette.classList.add('beast-mode'); else h.vignette.classList.remove('beast-mode');
  if(player.beastMode) h.beastBox.classList.add('show'); else h.beastBox.classList.remove('show');
  if(player.frenzyActive) h.frenzyOverlay.classList.add('active'); else h.frenzyOverlay.classList.remove('active');

  h.toolMolotovCount.textContent = player.tools.molotov;
  h.toolKnifeCount.textContent = player.tools.knife;
  h.toolFirepaperCount.textContent = player.tools.firepaper;
  if(player.firePaperTimer > 0) h.toolFirepaper.classList.add('fire-active');
  else h.toolFirepaper.classList.remove('fire-active');
}
function updateCombo(){
  if(player.comboCount > 1){
    $('comboBox').classList.add('show');
    $('comboNum').textContent = player.comboCount;
  } else $('comboBox').classList.remove('show');
  if(player.comboCount > player.maxCombo) player.maxCombo = player.comboCount;
  if(player.comboCount >= 10) unlockAchievement('combo_10');
}

;

/* --- js/effects/transient.js --- */
function spawnDmg(pos, value, type='normal'){
  if(!camera) return;
  const v = pos.clone(); v.project(camera);
  const x = (v.x*0.5+0.5)*innerWidth;
  const y = (-v.y*0.5+0.5)*innerHeight;
  const el = document.createElement('div');
  el.className = 'dmg'+(type!=='normal'?' '+type:'');
  el.textContent = (type==='heal'||type==='rally'?'+':'')+Math.round(value);
  el.style.left = x+'px'; el.style.top = y+'px';
  $('dmgContainer').appendChild(el);
  setTimeout(()=>el.remove(),1200);
}
function disposeTransientEffectResources(root){
  if(!root) return;
  const geometries=new Set(),materials=new Set();
  const disposeNode=node=>{
    if(node.geometry&&!geometries.has(node.geometry)){geometries.add(node.geometry);node.geometry.dispose();}
    if(node.material){
      const list=Array.isArray(node.material)?node.material:[node.material];
      list.forEach(material=>{if(material&&!materials.has(material)){materials.add(material);material.dispose();}});
    }
  };
  if(typeof root.traverse==='function') root.traverse(disposeNode);
  else disposeNode(root);
}
function spawnBlood(pos,count=15,color=0x880000){
  if(!scene) return;
  const geo = new THREE.BufferGeometry();
  const p = new Float32Array(count*3);
  const v = [];
  for(let i=0;i<count;i++){
    p[i*3]=pos.x; p[i*3+1]=pos.y; p[i*3+2]=pos.z;
    v.push({x:(Math.random()-0.5)*0.4,y:Math.random()*0.5+0.1,z:(Math.random()-0.5)*0.4});
  }
  geo.setAttribute('position',new THREE.BufferAttribute(p,3));
  const mat = new THREE.PointsMaterial({color,size:0.2,transparent:true,opacity:1,depthWrite:false});
  const pts = new THREE.Points(geo,mat);
  scene.add(pts);
  bloodParticles.push({mesh:pts,velocities:v,life:1,maxLife:1});
}
function spawnRockFragments(pos,count=8,options={}){
  if(!scene)return;
  const group=new THREE.Group(),fragments=[];
  const geometry=new THREE.DodecahedronGeometry(0.18,0);
  const material=new THREE.MeshStandardMaterial({color:0x74797b,roughness:0.96,flatShading:true,transparent:true,opacity:1,depthWrite:false});
  const collapse=options.collapse,duration=options.duration||1.2;
  for(let i=0;i<count;i++){
    const mesh=new THREE.Mesh(geometry,material);
    if(collapse)mesh.position.set((Math.random()-0.5)*collapse.width,0.2+Math.random()*collapse.height,(Math.random()-0.5)*collapse.depth);
    else mesh.position.set((Math.random()-0.5)*0.55,Math.random()*0.35,(Math.random()-0.5)*0.55);
    mesh.scale.set(0.65+Math.random()*0.75,0.65+Math.random()*0.75,0.65+Math.random()*0.75);
    mesh.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI);
    const velocity=collapse
      ?new THREE.Vector3((Math.random()-0.5)*1.8,-0.5+Math.random()*1.5,(collapse.outwardZ||0)*(0.4+Math.random()*2.2)+(Math.random()-0.5)*0.7)
      :new THREE.Vector3((Math.random()-0.5)*3.4,2.2+Math.random()*3.2,(Math.random()-0.5)*3.4);
    fragments.push({mesh,velocity,spin:new THREE.Vector3((Math.random()-0.5)*12,(Math.random()-0.5)*12,(Math.random()-0.5)*12)});
    group.add(mesh);
  }
  group.position.copy(pos);
  scene.add(group);
  bloodParticles.push({mesh:group,fragments,material,life:duration,maxLife:duration});
}
function damageFlash(){
  const f = $('dmgFlash');
  if(!f) return;
  f.classList.add('show');
  setTimeout(()=>f.classList.remove('show'),130);
}
function perfectDodgeFlash(){
  const f = $('perfectDodge');
  if(!f) return;
  f.classList.add('show');
  setTimeout(()=>f.classList.remove('show'),250);
}

;

/* --- js/gameplay/bloodstain.js --- */
function createBloodStain(x, z, echoes, loc, floorY=0){
  if(!scene) return;
  removeBloodStain();
  bloodStain = { x, z, echoes, loc, floorY };
  const g = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 16),
    new THREE.MeshBasicMaterial({color:0x660000, transparent:true, opacity:0.85, depthWrite:false})
  );
  disc.rotation.x = -Math.PI/2;
  disc.position.y = 0.02;
  g.add(disc);
  const light = new THREE.PointLight(0xdd2222, 1.2, 6, 2);
  light.position.y = 0.5;
  g.add(light);
  g.position.set(x, floorY, z);
  g.rotation.y=Math.PI;
  scene.add(g);
  bloodStainMesh = g;
  const pulse = new THREE.Mesh(
    new THREE.RingGeometry(0.12,0.2,32),
    new THREE.MeshBasicMaterial({color:0xff2838,transparent:true,opacity:0.9,depthWrite:false,depthTest:false,side:THREE.DoubleSide})
  );
  pulse.rotation.x=-Math.PI/2;
  pulse.rotation.y=Math.PI;
  pulse.position.set(x,floorY+0.045,z);
  pulse.renderOrder=102;
  scene.add(pulse);
  bloodParticles.push({mesh:pulse,pulse:true,life:0.9,maxLife:0.9});
}
function removeBloodStain(){
  if(bloodStainMesh && scene){ scene.remove(bloodStainMesh); disposeTransientEffectResources(bloodStainMesh); }
  bloodStainMesh = null;
  bloodStain = null;
}
function checkBloodStainPickup(){
  if(!bloodStain || !bloodStainMesh || !hunter) return;
  if(player.isDead || gameMode !== GameMode.PLAYING) return;
  if(bloodStain.loc !== currentLocation) return;
  const d = hunter.position.distanceTo(new THREE.Vector3(bloodStain.x,bloodStain.floorY||0,bloodStain.z));
  if(d < 2.2){
    player.echoes += bloodStain.echoes;
    showBloodstainHint('+'+bloodStain.echoes+' 💀 ДУШ УМЕРШИХ ВОЗВРАЩЕНО');
    sfx('insight');
    removeBloodStain();
    updateHUD();
    SaveSystem.save();
  }
}

;

/* --- js/combat/status-effects.js --- */
function addRally(amount){
  player.rallyHp = Math.min(player.maxHp, player.rallyHp + amount);
  player.rallyMaxHp = Math.max(player.rallyMaxHp, player.rallyHp);
  player.rallyTimer = 4.0;
}
function recoverFromRally(){
  if(player.rallyHp <= 0 || !hunter) return;
  const recover = Math.min(player.rallyHp, 15);
  player.hp = Math.min(player.maxHp, player.hp + recover);
  player.rallyHp -= recover;
  if(player.rallyHp <= 0.01){ player.rallyHp = 0; player.rallyMaxHp = 0; }
  sfx('rally');
  notify('RALLY +'+Math.round(recover),true);
  spawnDmg(hunter.position.clone().setY(2.5), recover, 'rally');
  updateHUD();
}
function activateBeastMode(){
  if(player.beastMode || player.beastCharge < 100) return;
  player.beastMode = true; player.beastTimer = 10; player.beastCharge = 0;
  sfx('beast');
  notify('⚡ BEAST MODE ACTIVATED ⚡',false,true);
  unlockAchievement('beast_mode');
  updateHUD();
}
function startFrenzy(){
  if(player.frenzyActive) return;
  player.frenzyActive = true;
  player.frenzyPulseTimer = 4.0;
  player.hp = Math.max(1, player.hp - player.maxHp * 0.3);
  sfx('frenzy');
  notify('⚠ FRENZY! БЕЗУМИЕ', false, false, true);
  showSpecialMessage('FRENZY', 2000);
  unlockAchievement('frenzy');
  updateHUD();
}


;

/* --- js/effects/attack.js --- */
function spawnAttackTrail(){
  if(!hunter || !scene) return;
  const geo = new THREE.RingGeometry(1.8, 7.5, 24, 1, -Math.PI*0.55, Math.PI*1.1);
  let color = 0xddbb55;
  if(player.firePaperTimer > 0) color = 0xdd5522;
  const mat = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.85,
    side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI/2;
  m.position.copy(hunter.position);
  m.position.y += 1.5;
  m.rotation.y = hunter.rotation.y - Math.PI/2;
  scene.add(m);
  attackTrails.push({mesh:m, life:0.35, maxLife:0.35});
}
function spawnParryIndicator(enemy){
  if(!scene) return;
  const geo = new THREE.RingGeometry(enemy.radius*1.3, enemy.radius*1.5, 24);
  const mat = new THREE.MeshBasicMaterial({color: 0xdddd33, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false});
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI/2;
  m.position.copy(enemy.mesh.position);
  m.position.y += 0.1;
  scene.add(m);
  parryIndicators.push({mesh:m, enemy, life:0.4, maxLife:0.4});
}


;

/* --- js/ui/minimap.js --- */
let minimapLastDrawAt=0,minimapLastState='';
function updateMinimap(){
  if(!minimapCtx || !hunter) return;
  const now=typeof performance!=='undefined'&&performance.now?performance.now():Date.now();
  const stateKey=[currentFloorIndex,currentLocation,Math.round(hunter.position.x*2),Math.round(hunter.position.z*2),Math.round(hunter.rotation.y*20),enemies.length,lanterns.length,bloodStain?.x||''].join('|');
  if(now-minimapLastDrawAt<80&&stateKey===minimapLastState)return;
  minimapLastDrawAt=now;minimapLastState=stateKey;
  if(window.devSandboxActive&&typeof drawDevSandboxMinimap==='function'&&drawDevSandboxMinimap(minimapCtx,minimapCtx.canvas))return;
  const mapWidth=minimapCtx.canvas.width,mapHeight=minimapCtx.canvas.height;
  minimapCtx.fillStyle = 'rgba(0,0,0,0.35)';
  minimapCtx.fillRect(0,0,mapWidth,mapHeight);
  const scale = Math.max(1,mapHeight-30)/STAGE_WORLD_DEPTH;
  const mapCenterX=mapWidth/2,mapCenterY=mapHeight/2;
  const offsetX = mapCenterX - hunter.position.x*scale;
  const offsetY = mapCenterY - hunter.position.z*scale;
  minimapCtx.fillStyle = '#686c75';
  wallColliders.forEach(w => {
    if(Math.abs((w.minY||0)-FLOOR_LEVELS[currentFloorIndex])>0.1) return;
    const x = w.minX * scale + offsetX;
    const y = w.minZ * scale + offsetY;
    minimapCtx.fillRect(x,y,Math.max(1,(w.maxX-w.minX)*scale),Math.max(1,(w.maxZ-w.minZ)*scale));
  });
  enemies.forEach(e => {
    if(Math.abs(e.mesh.position.y-FLOOR_LEVELS[currentFloorIndex])>FLOOR_HEIGHT*0.4) return;
    minimapCtx.fillStyle = e.type === 'boss' ? '#dd3333' : '#dd7733';
    const x = e.mesh.position.x * scale + offsetX;
    const y = e.mesh.position.z * scale + offsetY;
    minimapCtx.beginPath();
    minimapCtx.arc(x, y, e.type === 'boss' ? 4 : 2, 0, Math.PI * 2);
    minimapCtx.fill();
  });
  lanterns.forEach(l => {
    if(Math.abs(l.mesh.position.y-FLOOR_LEVELS[currentFloorIndex])>FLOOR_HEIGHT*0.4) return;
    minimapCtx.fillStyle = '#ddbb55';
    const x = l.mesh.position.x * scale + offsetX;
    const y = l.mesh.position.z * scale + offsetY;
    minimapCtx.beginPath();
    minimapCtx.arc(x, y, 3, 0, Math.PI * 2);
    minimapCtx.fill();
  });
  if(bloodStain && bloodStain.loc === currentLocation && Math.abs((bloodStain.floorY||0)-FLOOR_LEVELS[currentFloorIndex])<=FLOOR_HEIGHT*0.4){
    minimapCtx.fillStyle = '#dd2222';
    const x = bloodStain.x * scale + offsetX;
    const y = bloodStain.z * scale + offsetY;
    minimapCtx.beginPath();
    minimapCtx.arc(x, y, 4, 0, Math.PI * 2);
    minimapCtx.fill();
  }
  minimapCtx.fillStyle = '#33dd33';
  minimapCtx.beginPath();
  minimapCtx.arc(mapCenterX, mapCenterY, 4, 0, Math.PI * 2);
  minimapCtx.fill();
  minimapCtx.strokeStyle = '#33dd33'; minimapCtx.lineWidth = 2;
  minimapCtx.beginPath();
  const dirX = mapCenterX + Math.sin(hunter.rotation.y) * 8;
  const dirY = mapCenterY + Math.cos(hunter.rotation.y) * 8;
  minimapCtx.moveTo(mapCenterX, mapCenterY);
  minimapCtx.lineTo(dirX, dirY);
  minimapCtx.stroke();
  minimapCtx.fillStyle='#c9b983';
  minimapCtx.font='bold 10px Cinzel,serif';
  minimapCtx.textAlign='center';
  minimapCtx.fillText('ЭТАЖ '+(currentFloorIndex+1)+'/2',mapCenterX,mapHeight-5);
}

;

/* --- js/rendering/brightness.js --- */
function applyBrightness(){
  if(!scene || !renderer) return;
  const skyBase = gameMode === GameMode.MENU ? BASE_SKY_MENU : (gameMode === GameMode.DREAM ? BASE_SKY_DREAM : currentSkyColor);
  const sky = new THREE.Color(skyBase).multiplyScalar(Math.max(0, skyBrightness));
  scene.background = sky;
  if(scene.fog){
    scene.fog.color.copy(sky);
    if(gameMode === GameMode.PLAYING) scene.fog.density = currentFogDensity;
  }
  const mood = LOCATION_MOODS[currentLocation] || LOCATION_MOODS[0];
  const moodLight = gameMode === GameMode.PLAYING ? (mood.brightness ?? 1) : 1;
  const lightMood = (gameMode === GameMode.PLAYING ? mood : LOCATION_MOODS[0]).lighting || LOCATION_MOODS[0].lighting;
  const gb = Math.max(0, gameBrightness) * moodLight;
  if(lightingRefs.ambient){lightingRefs.ambient.color.setHex(lightMood.ambient);lightingRefs.ambient.intensity = 0.27 * gb;}
  if(lightingRefs.hemi){lightingRefs.hemi.color.setHex(lightMood.hemiSky);lightingRefs.hemi.groundColor.setHex(lightMood.hemiGround);lightingRefs.hemi.intensity = 0.36 * gb;}
  if(lightingRefs.moon){lightingRefs.moon.color.setHex(lightMood.moon);lightingRefs.moon.intensity = 0.62 * gb;}
  if(lightingRefs.rim){lightingRefs.rim.color.setHex(lightMood.rim);lightingRefs.rim.intensity = 0.37 * gb;}
  if(lightingRefs.fill){lightingRefs.fill.color.setHex(lightMood.fill);lightingRefs.fill.intensity = 0.20 * gb;}
  if(lightingRefs.moonMesh) lightingRefs.moonMesh.material.color.copy(new THREE.Color(0xd9e4f1).multiplyScalar(Math.max(0, skyBrightness)));
  if(lightingRefs.glow)     lightingRefs.glow.material.opacity = Math.max(0, Math.min(1, 0.28 * skyBrightness));
  renderer.toneMappingExposure = 0.96 * gb;
}


;

/* --- js/ui/stage-plan.js --- */
let stagePlanOpenedFromPlaying=false;
function getStagePlanNodePosition(index,floor,canvas){
  const col=index%ROOM_COLS,row=Math.floor(index/ROOM_COLS);
  return {x:155+col*((canvas.width-250)/(ROOM_COLS-1)),y:floor===0?canvas.height-150-row*58:150+row*58};
}
function drawStagePlan(){
  const canvas=$('stagePlanCanvas'),ctx=canvas&&canvas.getContext('2d');
  if(!ctx)return;
  const plan=STAGE_ROUTE_PLANS[currentLocation]||STAGE_ROUTE_PLANS[0];
  const width=canvas.width,height=canvas.height;
  ctx.clearRect(0,0,width,height);
  const sky=ctx.createLinearGradient(0,0,0,height);sky.addColorStop(0,'#182832');sky.addColorStop(0.48,'#0d1820');sky.addColorStop(1,'#11151b');ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  ctx.strokeStyle='rgba(137,166,176,.10)';ctx.lineWidth=1;
  for(let x=35;x<width;x+=45){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,height);ctx.stroke();}
  for(let y=25;y<height;y+=45){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y);ctx.stroke();}
  ctx.font='bold 13px Arial,sans-serif';ctx.fillStyle='#8ea4ad';ctx.textAlign='left';ctx.fillText('ВЕРХНИЙ ЯРУС · +17',32,34);ctx.fillText('НИЖНИЙ ЯРУС · 0',32,height-24);
  if(currentLocation===2){ctx.fillStyle='#9eb5bb';ctx.fillText('СРЕДНЯЯ ГАЛЕРЕЯ · +8 (визуальный подъярус)',32,height/2+4);ctx.strokeStyle='rgba(145,175,184,.34)';ctx.lineWidth=2;ctx.setLineDash([12,8]);ctx.beginPath();ctx.moveTo(28,height/2);ctx.lineTo(width-28,height/2);ctx.stroke();ctx.setLineDash([]);}
  const drawEdge=(a,b,floor,index)=>{
    const p1=getStagePlanNodePosition(a,floor,canvas),p2=getStagePlanNodePosition(b,floor,canvas),primary=index<4;
    ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.strokeStyle=primary?'#d7bd78':'#6da3b8';ctx.lineWidth=primary?7:3;ctx.lineCap='round';ctx.setLineDash(primary?[]:[9,7]);ctx.stroke();ctx.setLineDash([]);
  };
  plan.floors.forEach((floorPlan,floor)=>floorPlan.edges.forEach((edge,index)=>drawEdge(edge[0],edge[1],floor,index)));
  [[0,0,0,1],[2,0,2,1],[4,0,4,1]].forEach(([a,f1,b,f2],index)=>{
    const p1=getStagePlanNodePosition(a,f1,canvas),p2=getStagePlanNodePosition(b,f2,canvas);
    ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.strokeStyle=index===1?'#bc594f':'#b99568';ctx.lineWidth=3;ctx.setLineDash([5,6]);ctx.stroke();ctx.setLineDash([]);
  });
  for(let floor=0;floor<2;floor++){
    for(let index=0;index<ROOMS_PER_FLOOR;index++){
      const p=getStagePlanNodePosition(index,floor,canvas),label=(plan.floors[floor].labels||{})[index]||`комната ${String(index+1).padStart(2,'0')}`;
      const active=floor===currentFloorIndex&&index===roomAtWorldPosition(hunter?.position.x||0,hunter?.position.z||0);
      ctx.beginPath();ctx.arc(p.x,p.y,active?17:13,0,Math.PI*2);ctx.fillStyle=active?'#9de073':floor===currentFloorIndex?'#d7bd78':'#51636d';ctx.fill();ctx.strokeStyle=active?'#e9ffd1':'#dbe2e2';ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle='#071016';ctx.font='bold 10px Arial,sans-serif';ctx.textAlign='center';ctx.fillText(String(index+1),p.x,p.y+3.5);
      ctx.fillStyle=active?'#e8f6db':'#b9c5ca';ctx.font='11px Arial,sans-serif';ctx.textAlign='center';ctx.fillText(label,p.x,p.y+(floor===0?30:-22));
    }
  }
  ctx.fillStyle='#bc594f';ctx.font='bold 12px Arial,sans-serif';ctx.textAlign='left';ctx.fillText('обязательный вертикальный гейт',width-275,height/2-10);ctx.fillStyle='#a7b7be';ctx.font='11px Arial,sans-serif';ctx.fillText('лестницы / лифт / переход',width-275,height/2+10);
  (plan.landmarks||[]).forEach(([label,node,floor],index)=>{const p=getStagePlanNodePosition(node,floor,canvas);ctx.fillStyle=index%2?'#d5a36f':'#d98566';ctx.beginPath();ctx.arc(p.x+(index%2?19:-19),p.y-((floor?1:-1)*16),4,0,Math.PI*2);ctx.fill();});
}
function openStagePlan(){
  const overlay=$('stagePlanOverlay');if(!overlay)return;
  stagePlanOpenedFromPlaying=gameMode===GameMode.PLAYING;
  if(stagePlanOpenedFromPlaying)gameMode=GameMode.PAUSED;
  $('stagePlanTitle').textContent=(STAGE_ROUTE_PLANS[currentLocation]||STAGE_ROUTE_PLANS[0]).title;
  $('stagePlanSubtitle').textContent=currentLocation===2?'2 игровых этажа · 3 визуальных яруса · мосты, лестницы, цепь и ветвления':`Этаж ${currentFloorIndex+1}/2 · ветки, вертикальные связи и обязательные гейты`;
  drawStagePlan();overlay.classList.add('show');overlay.setAttribute('aria-hidden','false');
}
function closeStagePlan(){
  const overlay=$('stagePlanOverlay');if(!overlay)return;
  overlay.classList.remove('show');overlay.setAttribute('aria-hidden','true');
  if(stagePlanOpenedFromPlaying&&gameMode===GameMode.PAUSED)gameMode=GameMode.PLAYING;
  stagePlanOpenedFromPlaying=false;
}
function setupStagePlanAtlas(){
  if(setupStagePlanAtlas._done)return;setupStagePlanAtlas._done=true;
  const minimap=$('minimapCanvas'),close=$('stagePlanClose'),overlay=$('stagePlanOverlay');
  if(minimap)minimap.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openStagePlan();});
  if(close)close.addEventListener('click',closeStagePlan);
  if(overlay)overlay.addEventListener('click',e=>{if(e.target===overlay)closeStagePlan();});
  window.addEventListener('resize',()=>{if(overlay&&overlay.classList.contains('show'))drawStagePlan();});
}

;

/* --- js/rendering/pipeline.js --- */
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

;

/* --- js/rendering/moon.js --- */
function createMoonTexture(){
  const canvas=document.createElement('canvas'); canvas.width=1024; canvas.height=512;
  const ctx=canvas.getContext('2d');
  const base=ctx.createLinearGradient(0,0,1024,512);
  base.addColorStop(0,'#aeb9c8'); base.addColorStop(0.48,'#e0e5e9'); base.addColorStop(1,'#929eaf');
  ctx.fillStyle=base; ctx.fillRect(0,0,1024,512);
  let seed=918273;
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0; return seed/4294967296;};
  for(let i=0;i<5200;i++){
    const x=rand()*1024,y=rand()*512,r=.35+rand()*2.2;
    ctx.fillStyle=rand()>.52?'rgba(49,60,76,0.075)':'rgba(255,255,255,0.11)';
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  }
  for(let i=0;i<74;i++){
    const x=rand()*1024,y=34+rand()*444,r=4+Math.pow(rand(),1.7)*29,shade=80+Math.floor(rand()*42);
    const crater=ctx.createRadialGradient(x-r*.2,y-r*.22,r*.06,x,y,r);
    crater.addColorStop(0,`rgba(${shade-14},${shade-7},${shade+5},0.36)`);
    crater.addColorStop(.66,`rgba(${shade},${shade+7},${shade+17},0.25)`);
    crater.addColorStop(.82,'rgba(247,249,251,0.38)'); crater.addColorStop(1,'rgba(62,72,88,0.26)');
    ctx.fillStyle=crater; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(245,248,252,0.28)'; ctx.lineWidth=Math.max(1,r*.055);
    ctx.beginPath(); ctx.arc(x-r*.05,y-r*.05,r*.78,Math.PI*1.03,Math.PI*1.84); ctx.stroke();
  }
  const texture=new THREE.CanvasTexture(canvas);
  if(THREE.sRGBEncoding!==undefined) texture.encoding=THREE.sRGBEncoding;
  return texture;
}

function createMoonGlowTexture(){
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  const glow=ctx.createRadialGradient(128,128,16,128,128,128);
  glow.addColorStop(0,'rgba(215,229,248,0.55)'); glow.addColorStop(.22,'rgba(190,210,240,0.28)');
  glow.addColorStop(.55,'rgba(150,180,220,0.09)'); glow.addColorStop(1,'rgba(120,155,205,0)');
  ctx.fillStyle=glow; ctx.fillRect(0,0,256,256);
  const texture=new THREE.CanvasTexture(canvas);
  if(THREE.sRGBEncoding!==undefined) texture.encoding=THREE.sRGBEncoding;
  return texture;
}


;

/* --- js/effects/atmosphere.js --- */
function createRain(){
  if(!scene) return;
  if(window._rainMesh){
    scene.remove(window._rainMesh);
    window._rainMesh.geometry.dispose();
    window._rainMesh.material.dispose();
    window._rainMesh=null;
  }
  const rainGeo = new THREE.BufferGeometry();
  const profile=getGraphicsProfile();
  const rainCount = profile.low?(profile.mobile?100:300):(profile.mobile?300:1000);
  const positions = new Float32Array(rainCount * 6);
  rainDrops = [];
  for(let i=0;i<rainCount;i++){
    const k = i*6;
    const x = (Math.random()-0.5) * 100;
    const y = Math.random() * 50;
    const z = (Math.random()-0.5) * 100;
    const length = 0.35 + Math.random()*0.65;
    positions[k] = x; positions[k+1] = y; positions[k+2] = z;
    positions[k+3] = x+0.08; positions[k+4] = y-length; positions[k+5] = z+0.03;
    rainDrops.push({velocity:-1.4-Math.random()*0.8,length});
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const rainMat = new THREE.LineBasicMaterial({color:0x91a1b2,transparent:true,opacity:0.24,depthWrite:false});
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  rain.visible=currentLocation!==2;
  scene.add(rain);
  window._rainMesh = rain;
}
function spawnDustMotes(count=80){
  if(!scene) return;
  const profile=getGraphicsProfile();
  const moteCount = Math.min(count,profile.dustMoteLimit);
  for(let i=0;i<moteCount;i++){
    const geo = new THREE.SphereGeometry(0.02+Math.random()*0.035, 4, 4);
    const mat = new THREE.MeshBasicMaterial({color:0xaeb3bd, transparent:true, opacity:0.20});
    const m = new THREE.Mesh(geo, mat);
    const floorY=FLOOR_LEVELS[Math.floor(Math.random()*FLOOR_LEVELS.length)];
    m.position.set(stageBounds.minX+Math.random()*STAGE_WORLD_WIDTH,floorY+0.5+Math.random()*9,stageBounds.minZ+Math.random()*STAGE_WORLD_DEPTH);
    scene.add(m);
    dustMotes.push({mesh:m, vy:0.05+Math.random()*0.1, vx:(Math.random()-0.5)*0.08, vz:(Math.random()-0.5)*0.08, phase:Math.random()*Math.PI*2});
  }
}

;

/* --- js/models/player-placeholder.js --- */
function createHunter(){
  if(hunter || !scene) return;
  hunter = new THREE.Group();
  hunterMotionPivot = new THREE.Group();
  hunterMotionPivot.position.y = 1.4;
  hunter.add(hunterMotionPivot);
  hunterVisualRoot = new THREE.Group();
  hunterVisualRoot.position.y = -1.4;
  hunterMotionPivot.add(hunterVisualRoot);
  const coatMat = new THREE.MeshStandardMaterial({color:0x3a2818, roughness:0.8, metalness:0.15});
  const leatherMat = new THREE.MeshStandardMaterial({color:0x4a3e30, roughness:0.85, metalness:0.1});
  const metalMat = new THREE.MeshStandardMaterial({color:0xc8c8d0, metalness:0.9, roughness:0.2});
  const clothMat = new THREE.MeshStandardMaterial({color:0x1e1408, roughness:0.95});

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.5,1.3,16),coatMat);
  torso.position.y = 1.25; torso.castShadow = true; hunterVisualRoot.add(torso);
  hunterParts.torso = torso;
  const coatBack = new THREE.Mesh(new THREE.BoxGeometry(0.95,1.7,0.2),coatMat);
  coatBack.position.set(0,0.65,-0.6); coatBack.rotation.x = 0.3; coatBack.castShadow = true;
  hunterVisualRoot.add(coatBack); hunterParts.coatBack = coatBack;
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12,1.1,0.05),clothMat);
  strap.position.set(0.12,1.45,0.45); strap.rotation.z = 0.5; hunterVisualRoot.add(strap);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.15,0.15,0.08),metalMat);
  buckle.position.set(0.12,1.45,0.49); buckle.rotation.z = 0.5; hunterVisualRoot.add(buckle);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.52,0.52,0.15,16),leatherMat);
  belt.position.y = 0.72; hunterVisualRoot.add(belt);
  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.08),metalMat);
  beltBuckle.position.set(0,0.72,0.5); hunterVisualRoot.add(beltBuckle);
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.28,0.35,0.2),leatherMat);
  pouch.position.set(-0.45,0.58,0.22); pouch.rotation.y = -0.3; hunterVisualRoot.add(pouch);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.26,0.26,0.45,16), new THREE.MeshStandardMaterial({color:0x8a7868, roughness:0.85}));
  head.position.y = 2.15; head.castShadow = true; hunterVisualRoot.add(head);
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.85,0.85,0.08,20),leatherMat);
  hatBrim.scale.set(1,1,0.9); hatBrim.position.y = 2.42; hatBrim.castShadow = true; hunterVisualRoot.add(hatBrim);
  const hatTop = new THREE.Mesh(new THREE.ConeGeometry(0.45,0.55,16),leatherMat);
  hatTop.position.y = 2.72; hatTop.castShadow = true; hunterVisualRoot.add(hatTop);
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.12,0.62,14),coatMat);
  rightArm.position.set(0.48,1.75,0.25); rightArm.rotation.x = -0.35; rightArm.castShadow = true;
  hunterVisualRoot.add(rightArm); hunterParts.rightArm = rightArm;

  const weapon = new THREE.Group();
  weapon.position.set(0.52,1.38,0.48); weapon.rotation.x = -Math.PI/3;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.065,0.75,14),leatherMat);
  handle.rotation.x = Math.PI/2; weapon.add(handle);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.07,0.12),metalMat);
  guard.position.set(0,0.38,0); weapon.add(guard);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22,1.2,0.07),metalMat);
  blade.position.set(0,0.95,0); blade.rotation.x = Math.PI/2; blade.castShadow = true; weapon.add(blade);
  for(let i=0;i<10;i++){
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.055,0.18,8),metalMat);
    t.position.set(-0.035,0.58+i*0.12,0.09); t.rotation.z = Math.PI/2.5; t.castShadow = true; weapon.add(t);
  }
  hunterParts.weaponBlade = blade;
  hunterVisualRoot.add(weapon); hunterParts.weapon = weapon;
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.12,0.62,14),coatMat);
  leftArm.position.set(-0.48,1.75,0.25); leftArm.rotation.x = -0.35; leftArm.castShadow = true;
  hunterVisualRoot.add(leftArm); hunterParts.leftArm = leftArm;
  const gun = new THREE.Group();
  gun.position.set(-0.52,1.38,0.48); gun.rotation.x = -Math.PI/2;
  const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.14,0.16,0.42),metalMat);
  gunBody.castShadow = true; gun.add(gunBody);
  const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,0.55,14),metalMat);
  gunBarrel.rotation.x = Math.PI/2; gunBarrel.position.z = 0.48; gunBarrel.castShadow = true; gun.add(gunBarrel);
  hunterVisualRoot.add(gun); hunterParts.gun = gun;
  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.14,1.15,14),leatherMat);
  leftLeg.position.set(-0.22,0.52,0); leftLeg.castShadow = true; hunterVisualRoot.add(leftLeg);
  hunterParts.leftLeg = leftLeg;
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.14,1.15,14),leatherMat);
  rightLeg.position.set(0.22,0.52,0); rightLeg.castShadow = true; hunterVisualRoot.add(rightLeg);
  hunterParts.rightLeg = rightLeg;
  scene.add(hunter);
  if(player.weaponMode === 1){
    blade.geometry.dispose();
    blade.geometry = new THREE.BoxGeometry(0.1,1.6,0.06);
    blade.position.y = 1.15;
    $('btnTransform').classList.add('active');
  }
}

;

/* --- js/models/hunter-rig.js --- */
/* hunter-rig.js
 * Анимация охотника ПО ЧАСТЯМ для hunter_light.glb (в модели нет скелета).
 * Модель: один узел, один меш, 11 примитивов. Роли частей (по порядку примитивов):
 *   0 туловище+плащ   1 правая рука (+Z)   2 левая рука (-Z)   3 голова+шляпа
 *   4 правая нога     5 пистолет (в левой) 6 левая нога        7 задняя деталь/лямка
 *   8 пила-тесак (в правой)  9 левая кисть  10 правая кисть
 * Оси модели: вперёд = -X, вверх = +Y, боковая = Z.
 * Поворот вокруг Z: ПОЛОЖИТЕЛЬНЫЙ = назад для свисающих вниз конечностей, для корпуса = наклон вперёд.
 *
 * Использование:
 *   const rig = HunterRig.build(gltf.scene);   // null, если структура не 11 частей
 *   modelRoot.add(rig.root);                   // modelRoot уже повёрнут так, что -X модели смотрит вперёд (+Z игры)
 *   каждый кадр: rig.update(dt, { speed, action, t });
 *     speed  — скорость героя в единицах игры в секунду
 *     action — 'idle' | 'attack' | 'shoot' | 'dodge' | 'heal'
 *     t      — прогресс действия 0..1 (для idle игнорируется)
 * Высота модели нормируется до 1.95, ноги на y = 0.
 */
const HunterRig = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

  function build(scene) {
    const parts = [];
    scene.traverse(o => { if (o.isMesh) parts.push(o); });
    if (parts.length !== 11) return null;

    // Трансформ узла (квантованные позиции + масштаб узла)
    const node = parts[0].parent;
    const S = node.scale.x, T = node.position;
    let minY = Infinity, maxY = -Infinity;
    for (const m of parts) {
      m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox;
      minY = Math.min(minY, b.min.y * S + T.y);
      maxY = Math.max(maxY, b.max.y * S + T.y);
    }
    const K = 1.95 / (maxY - minY);
    const off = [T.x * K, (T.y - minY) * K, T.z * K]; // положение начала мешей в единицах игры

    // Держатель в суставе J (координаты в единицах игры, ноги на y=0), PJ — сустав родителя
    function mk(ids, J, parent, PJ) {
      const h = new THREE.Group();
      h.position.set(J[0] - PJ[0], J[1] - PJ[1], J[2] - PJ[2]);
      for (const i of ids) {
        const m = parts[i];
        if (m.parent) m.parent.remove(m);
        h.add(m);
        m.position.set(off[0] - J[0], off[1] - J[1], off[2] - J[2]);
        m.rotation.set(0, 0, 0);
        m.scale.setScalar(S * K);
        m.frustumCulled = false;
      }
      parent.add(h);
      return h;
    }

    const PIV_Y = 0.95;                         // центр масс для переката
    const pivot = new THREE.Group();
    pivot.position.y = PIV_Y;
    const rig = new THREE.Group();
    rig.position.y = -PIV_Y;
    pivot.add(rig);

    const B = [0, 1.0, 0];                      // поясница: корпус наклоняется и скручивается вокруг неё
    const body = mk([0, 7], B, rig, [0, 0, 0]);
    const head = mk([3], [-0.10, 1.55, 0.105], body, B);
    const armR = mk([1, 10, 8], [0.01, 1.50, 0.30], body, B);   // рука с пилой-тесаком
    const armL = mk([2, 9, 5], [0.01, 1.55, -0.28], body, B);   // рука с пистолетом
    const legR = mk([4], [-0.02, 1.02, 0.105], rig, [0, 0, 0]);
    const legL = mk([6], [-0.08, 1.05, -0.085], rig, [0, 0, 0]);

    // Текущие значения (сглаживаются к целевым)
    const cur = { lr: 0, ll: 0, ar: 0, al: 0, lean: 0, twist: 0, head: 0, y: PIV_Y };
    let ph = 0, time = 0, roll = 0;

    function update(dt, s) {
      time += dt;
      const sp = clamp((s.speed || 0) / 6, 0, 1);
      if (sp > 0.05) ph += dt * (5 + sp * 7);
      const sw = Math.sin(ph);
      const act = s.action || 'idle';
      const t = clamp(s.t || 0, 0, 1);

      // Базовая поза: стоим / идём / бежим
      const tg = {
        lr: sw * 0.9 * sp, ll: -sw * 0.9 * sp,
        ar: -sw * 0.30 * sp, al: sw * 0.40 * sp,
        lean: 0.04 + 0.22 * sp + Math.sin(time * 1.6) * 0.012,
        twist: sw * 0.10 * sp,
        y: PIV_Y + Math.abs(sw) * 0.05 * sp + Math.sin(time * 1.6) * 0.006
      };
      let rate = 16, rolling = false;

      if (act === 'attack') {
        rate = 30;
        if (t < 0.41) {                                   // замах
          const u = smooth(t / 0.41);
          tg.ar = -2.7 * u; tg.lean = -0.15 * u + 0.04 * (1 - u); tg.twist = 0.5 * u;
          tg.ll = 0.3 * u; tg.lr = -0.2 * u;
        } else if (t < 0.65) {                            // удар
          const v = smooth((t - 0.41) / 0.24);
          tg.ar = -2.7 + 1.7 * v; tg.lean = -0.15 + 0.6 * v; tg.twist = 0.5 - 0.95 * v;
          tg.ll = -0.5 * v + 0.3 * (1 - v); tg.lr = 0.4 * v - 0.2 * (1 - v);
        } else {                                          // возврат
          const w = smooth((t - 0.65) / 0.35);
          tg.ar = -1.0 * (1 - w); tg.lean = 0.45 * (1 - w) + 0.1 * w; tg.twist = -0.45 * (1 - w);
          tg.ll = -0.5 * (1 - w); tg.lr = 0.4 * (1 - w);
        }
      } else if (act === 'shoot') {
        rate = 30;
        const up = smooth(t * 5), down = smooth((t - 0.7) / 0.3);
        const recoil = t > 0.25 ? 0.28 * Math.exp(-(t - 0.25) * 14) : 0;
        tg.al = -1.5 * up * (1 - down) + recoil;
        tg.lean = 0.04 - recoil * 0.3; tg.twist = -0.15 * up * (1 - down);
        tg.head = -0.05;
      } else if (act === 'heal') {
        rate = 12;
        tg.al = -2.1 * smooth(t * 4) * (1 - smooth((t - 0.85) / 0.15));
        tg.lean = -0.08; tg.head = -0.25 * smooth(t * 4);
      } else if (act === 'dodge') {
        rate = 25; rolling = true;
        roll = t * Math.PI * 2;                           // кувырок вперёд
        tg.lr = -1.3; tg.ll = -1.3; tg.ar = -0.6; tg.al = -0.9; tg.lean = 0.5;
        tg.y = PIV_Y - 0.1;
      }
      if (!rolling) roll = 0;

      const a = 1 - Math.exp(-dt * rate);
      for (const k in tg) cur[k] += (tg[k] - cur[k]) * a;
      if (!('head' in tg)) cur.head += (0 - cur.head) * a;

      legR.rotation.z = cur.lr;
      legL.rotation.z = cur.ll;
      armR.rotation.z = cur.ar;
      armL.rotation.z = cur.al;
      body.rotation.z = cur.lean;
      body.rotation.y = cur.twist;
      head.rotation.z = -cur.lean * 0.6 + cur.head;
      head.rotation.y = -cur.twist * 0.7;
      pivot.rotation.z = roll;
      pivot.position.y = cur.y;
    }

    return { root: pivot, update, parts, height: 1.95 };
  }

  return { build };
})();

;

/* --- js/models/normalization.js --- */
let darkSpiderModelBundle = null;

function fitVisualModel(source, targetHeight, maxFootprint, cloneSkinned=false, cloneMaterials=false, skinnedBounds=false){
  if(!source) return null;
  const clone = cloneSkinned && THREE.SkeletonUtils && THREE.SkeletonUtils.clone
    ? THREE.SkeletonUtils.clone(source)
    : source.clone(true);
  clone.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  if(skinnedBounds){
    const vertex = new THREE.Vector3();
    clone.traverse(node=>{
      if(!node.isMesh || !node.geometry) return;
      if(node.isSkinnedMesh && typeof node.boneTransform === 'function'){
        const positions = node.geometry.attributes.position;
        for(let i=0;i<positions.count;i++){
          vertex.fromBufferAttribute(positions,i);
          node.boneTransform(i,vertex);
          vertex.applyMatrix4(node.matrixWorld);
          bounds.expandByPoint(vertex);
        }
      }else bounds.expandByObject(node);
    });
  }else bounds.setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bounds.getSize(size);
  bounds.getCenter(center);
  const byHeight = targetHeight / Math.max(size.y, 0.001);
  const byFootprint = maxFootprint > 0
    ? maxFootprint / Math.max(size.x, size.z, 0.001)
    : Infinity;
  const scale = Math.min(byHeight, byFootprint);
  clone.scale.setScalar(scale);
  clone.position.set(-center.x*scale, -bounds.min.y*scale, -center.z*scale);
  if(cloneMaterials) clone.traverse(node=>{
    if(node.isMesh && node.material){
      node.material = Array.isArray(node.material) ? node.material.map(material=>material.clone()) : node.material.clone();
    }
  });
  clone.traverse(node=>{
    if(node.isMesh){ node.castShadow = true; node.receiveShadow = true; }
  });
  clone.userData.visualHeight = size.y*scale;
  clone.updateMatrixWorld(true);
  return clone;
}

;

/* --- js/models/hunter-animation.js --- */
function updateHunterAxes(){
  // Оси качания в системе координат самой модели (с учётом её поворота)
  const up = new THREE.Vector3(0,1,0);
  const yaw = hunterModelYaw || 0;
  hunterSwingAxis = new THREE.Vector3(-1,0,0).applyAxisAngle(up,-yaw); // + угол = конечность идёт вперёд
  hunterFwdAxis   = new THREE.Vector3(0,0,1).applyAxisAngle(up,-yaw);
}

function rotateHunterModel(){
  hunterModelYaw = (((hunterModelYaw || 0) + Math.PI/2) % (Math.PI*2));
  try{ localStorage.setItem('bb_hunter_yaw', String(hunterModelYaw)); }catch(e){}
  if(hunterYawGroup) hunterYawGroup.rotation.y = hunterModelYaw;
  updateHunterAxes();
}

window.addEventListener('keydown',event=>{
  if(!event.repeat && event.key && event.key.toLowerCase()==='t'){
    modelFlip=!modelFlip;
    hunterModelYaw=hunterRig?Math.PI/2+(modelFlip?Math.PI:0):(modelFlip?Math.PI:0);
    try{ localStorage.setItem('bb_hunter_yaw',String(hunterModelYaw)); }catch(e){}
    if(hunterYawGroup) hunterYawGroup.rotation.y=hunterModelYaw;
    updateHunterAxes();
  }
});

function setupHunterClips(){
  const clips = hunterModelClips || [];
  const find = re => clips.find(c => re.test(c.name)) || null;
  hunterClipMap = {
    idle: find(/idle|stand|breath|wait/i),
    walk: find(/walk/i),
    run: find(/run|sprint|jog/i),
    dodge: find(/dodge|roll|evade|step|jump/i),
    attacks: clips.filter(c => /attack|slash|swing|strike|chop|hit|combat|saw/i.test(c.name))
  };
  if(!hunterClipMap.idle) hunterClipMap.idle = clips.find(c => c !== hunterClipMap.walk && c !== hunterClipMap.run) || clips[0] || null;
}

function playHunterClip(clip, once=false, timeScale=1, fade=0.15){
  if(!clip || !hunterMixer) return;
  const next = hunterMixer.clipAction(clip);
  const prev = hunterCurrentAction;
  if(prev === next && !once){ next.timeScale = timeScale; return; }
  next.reset();
  next.enabled = true;
  next.timeScale = timeScale;
  next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
  next.clampWhenFinished = once;
  next.play();
  if(prev && prev !== next) prev.crossFadeTo(next, fade, false);
  hunterCurrentAction = next;
}

let hunterRig = null;
let hunterRigActionState = null;
function startHunterRigAction(action,duration){
  if(!hunterRig || (action!=='shoot' && action!=='heal')) return;
  const actionDuration=Number.isFinite(duration)&&duration>0?duration:(action==='shoot'?0.3:0.6);
  hunterRigActionState={action,elapsed:0,duration:actionDuration};
}
function updateHunterRig(dt,speed=0){
  if(!hunterRig) return;
  const step=Number.isFinite(dt)?Math.max(0,dt):0;
  let action='idle',t=0;
  if(player.isDodging){
    hunterRigActionState=null;
    action='dodge';
    t=Math.min(1,Math.max(0,player.dodgeTime/0.2));
  }else if(player.isAttacking){
    hunterRigActionState=null;
    action='attack';
    t=Math.min(1,Math.max(0,player.attackTime/0.34));
  }else if(hunterRigActionState){
    const state=hunterRigActionState;
    state.elapsed=Math.min(state.duration,state.elapsed+step);
    action=state.action;
    t=state.duration?state.elapsed/state.duration:1;
    if(state.elapsed>=state.duration) hunterRigActionState=null;
  }
  hunterRig.update(step,{speed:Number.isFinite(speed)?Math.max(0,speed):0,action,t});
}

function mountHunterModel(){
  if(!hunter || !hunterModelSource || hunterVisual) return;
  // cloneSkinned=true: корректно клонирует модели со скелетом
  const modelRoot = new THREE.Group();
  modelRoot.name = 'hunter-model-root';
  let model = null;
  if(hunterRig){
    modelRoot.scale.setScalar(2);
    modelRoot.add(hunterRig.root);
    hunterRig.root.updateMatrixWorld(true);
    const rigBounds=new THREE.Box3().setFromObject(hunterRig.parts[0]);
    const rigCenter=rigBounds.getCenter(new THREE.Vector3());
    hunterRig.root.position.x-=rigCenter.x;
    hunterRig.root.position.z-=rigCenter.z;
    model = modelRoot;
  }else{
    model = fitVisualModel(hunterModelSource, 10.5, 5.8, true);
    if(!model) return;
    modelRoot.add(model);
  }
  const height = hunterRig ? hunterRig.height : (model.userData.visualHeight || 10.5);

  // Автоподбор поворота, если игрок ещё не выбирал его вручную:
  // у человека в обычной позе ширина (плечи) больше глубины. Если модель вытянута по Z — она смотрит вбок.
  if(hunterModelYaw === null){
    if(hunterRig){
      // В rig локальный перед модели направлен по -X, поэтому +90° совмещает его с +Z игры.
      hunterModelYaw = Math.PI/2 + (modelFlip ? Math.PI : 0);
    }else{
      const box = new THREE.Box3().setFromObject(model), sz = new THREE.Vector3();
      box.getSize(sz);
      hunterModelYaw = sz.z > sz.x*1.15 ? -Math.PI/2 : 0;
      console.log('[BB] Размер модели охотника', sz.x.toFixed(2), sz.y.toFixed(2), sz.z.toFixed(2), '→ поворот', hunterModelYaw);
    }
  }
  updateHunterAxes();

  hunterMotionPivot.position.y = height * 0.5;
  hunterVisualRoot.position.y = -height * 0.5;
  hunterVisualRoot.children.forEach(child=>{ child.visible = false; });
  if(hunterRig){
    if(hunterParts.weapon) hunterParts.weapon.visible = false;
    if(hunterParts.gun) hunterParts.gun.visible = false;
  }

  // hunterVisual (наклоны/покачивание из цикла) → hunterYawGroup (поворот «лицом вперёд») → model
  hunterYawGroup = new THREE.Group();
  hunterYawGroup.rotation.y = hunterModelYaw;
  hunterYawGroup.add(modelRoot);
  const visual = new THREE.Group();
  visual.add(hunterYawGroup);
  visual.userData.visualHeight = height;
  hunterVisualRoot.add(visual);
  hunterVisual = visual;
  hunterVisualBaseY = 0;
  hunterVisualHeight = height;

  let hasSkin = false;
  model.traverse(n => { if(n.isSkinnedMesh) hasSkin = true; });
  console.log('[BB] Анимации в hunter.glb:', (hunterModelClips||[]).map(c=>c.name), '| skinned:', hasSkin);

  if(hunterRig){
    hunterMixer=null;
    hunterModelRig=null;
    hunterAnimMode='none';
  }else if(hunterModelClips && hunterModelClips.length){
    hunterMixer = new THREE.AnimationMixer(model);
    setupHunterClips();
    hunterAnimMode = (hunterClipMap.walk || hunterClipMap.run) ? 'clips' : 'body';
    if(hunterAnimMode === 'body') playHunterClip(hunterClipMap.idle);
  } else if(hasSkin){
    hunterAnimMode = 'body';     // скелет есть, а клипов нет — не трогаем кости, анимируем тело целиком
  } else {
    hunterModelRig = buildHunterModelRig(model, height);
    const r = hunterModelRig;
    hunterAnimMode = (r.legs.length || r.arms.length) ? 'parts' : 'body';
  }
  console.log('[BB] Режим анимации охотника:', hunterAnimMode);
  cameraDistance = 11.5;
  cameraHeight = 7.8;
  camera.fov = 58;
  camera.updateProjectionMatrix();
}

function buildHunterModelRig(root,height){
  const rig={arms:[],legs:[],torso:[],head:[],static:[],bones:[],skeleton:null};
  if(!root || !hunterVisualRoot) return rig;
  root.updateWorldMatrix(true,true);
  const modelParts=root.children.slice();
  const skeletonRoot=new THREE.Bone();
  skeletonRoot.name='hunter-rig-root';
  root.add(skeletonRoot);
  rig.bones.push(skeletonRoot);
  const parts=modelParts.map((node,index)=>{
    if(!node.isMesh && !node.children.some(child=>child.isMesh)) return null;
    const bounds=new THREE.Box3().setFromObject(node);
    if(bounds.isEmpty()) return null;
    const worldCenter=bounds.getCenter(new THREE.Vector3());
    const worldSize=bounds.getSize(new THREE.Vector3());
    return {
      node,index,bounds,worldCenter,worldSize,
      localCenter:root.worldToLocal(worldCenter.clone()),
      actorCenter:hunterVisualRoot.worldToLocal(worldCenter.clone())
    };
  }).filter(Boolean);
  parts.forEach(part=>{
    const h=part.worldSize.y, ratio=part.actorCenter.y/height;
    let kind='static';
    if(part.index===0) kind='torso';
    else if(part.index===3 || (ratio>0.79 && h>height*0.075)) kind='head';
    else if(part.index===4 || part.index===6) kind='legs';
    else if(part.index===1 || part.index===2) kind='arms';
    const pivotPoint=part.localCenter.clone();
    if(kind==='arms' || kind==='legs'){
      const jointWorld=new THREE.Vector3(part.worldCenter.x,kind==='arms'?part.bounds.max.y:part.bounds.max.y,part.worldCenter.z);
      pivotPoint.copy(root.worldToLocal(jointWorld));
    } else if(kind==='head'){
      const jointWorld=new THREE.Vector3(part.worldCenter.x,part.bounds.min.y,part.worldCenter.z);
      pivotPoint.copy(root.worldToLocal(jointWorld));
    }
    const pivot=new THREE.Bone();
    pivot.name=`hunter-${kind}-joint-${part.index}`;
    skeletonRoot.add(pivot);
    pivot.position.copy(pivotPoint);
    part.node.position.sub(pivotPoint);
    pivot.add(part.node);
    rig.bones.push(pivot);
    const entry={pivot,index:part.index,side:Math.sign(part.actorCenter.x)||((part.index%2)?1:-1)};
    rig[kind].push(entry);
  });
  root.updateMatrixWorld(true);
  rig.skeleton=new THREE.Skeleton(rig.bones);
  rig.skeleton.calculateInverses();
  return rig;
}

function setPivotAngle(pivot, axis, angle, k){
  const a = lerp(pivot.userData.ang || 0, angle, k);
  pivot.userData.ang = a;
  pivot.quaternion.setFromAxisAngle(axis, a);
}

// Наклон/покачивание тела целиком (в системе координат «лицом по Z»)
function applyHunterBodyLean(pose, phase, attackTime, scale){
  if(!hunterYawGroup) return;
  let lean = 0, roll = 0;
  if(pose === 'walk'){ lean = 0.10; roll = Math.sin(phase)*0.05; }
  else if(pose === 'run'){ lean = 0.24; roll = Math.sin(phase)*0.08; }
  else if(pose === 'dodge'){ lean = 0.45; }
  else if(pose === 'attack'){
    if(attackTime < 0.25) lean = lerp(0, -0.28, attackTime/0.25);               // замах — откинулся назад
    else if(attackTime < 0.55) lean = lerp(-0.28, 0.50, (attackTime-0.25)/0.3); // удар — рывок вперёд
    else lean = lerp(0.50, 0, Math.min(1,(attackTime-0.55)/0.30));              // возврат
    roll = (attackTime < 0.55 ? -1 : 1) * 0.06;
  } else { lean = Math.sin(phase*0.4)*0.012; }
  hunterYawGroup.rotation.x = lerp(hunterYawGroup.rotation.x, lean*scale, 0.18);
  hunterYawGroup.rotation.z = lerp(hunterYawGroup.rotation.z, roll*scale, 0.18);
}

function poseHunterModel(pose,time=0,attackTime=0){
  if(hunterAnimMode === 'none' || !hunterVisual) return;
  const phase = player.walkTime*1.25;
  const changed = pose !== hunterPoseState;

  // ---- 1. Клипы из самого GLB ----
  if(hunterAnimMode === 'clips' && hunterClipMap){
    const m = hunterClipMap;
    if(pose === 'walk') playHunterClip(m.walk || m.run || m.idle, false, 1);
    else if(pose === 'run') playHunterClip(m.run || m.walk || m.idle, false, m.run ? 1 : 1.5);
    else if(pose === 'dodge'){
      if(changed) playHunterClip(m.dodge || m.run || m.walk || m.idle, !!m.dodge, m.dodge ? Math.max(0.5, m.dodge.duration/0.5) : 1.6, 0.08);
    } else if(pose === 'attack'){
      const restart = changed || attackTime < hunterLastAttackT - 0.001;
      if(restart){
        if(m.attacks.length){
          const clip = m.attacks[hunterAttackCombo++ % m.attacks.length];
          playHunterClip(clip, true, Math.max(0.4, clip.duration/0.85), 0.08);
        } else {
          playHunterClip(m.run || m.walk || m.idle, false, 1.6, 0.08);
        }
      }
    } else playHunterClip(m.idle, false, 1);
    if(!(pose === 'attack' && !m.attacks.length)) applyHunterBodyLean(pose, phase, attackTime, pose === 'attack' ? 0.35 : 0);
    else applyHunterBodyLean(pose, phase, attackTime, 1);
    hunterPoseState = pose; hunterLastAttackT = pose === 'attack' ? attackTime : 0;
    return;
  }

  // ---- 2. Модель, разобранная на части (ноги / руки / торс / голова) ----
  if(hunterAnimMode === 'parts' && hunterModelRig){
    const sw = hunterSwingAxis, fw = hunterFwdAxis;
    const gaitLeg = pose==='run' ? 0.85 : (pose==='walk' ? 0.55 : 0);
    const gaitArm = pose==='run' ? 0.70 : (pose==='walk' ? 0.35 : 0);
    hunterModelRig.legs.forEach((part,i)=>{
      const sgn = (i%2) ? -1 : 1;
      let target = Math.sin(phase)*sgn*gaitLeg;
      if(pose==='dodge') target = sgn*0.7;
      if(pose==='attack'){ target = sgn*(attackTime<0.55 ? 0.30 : 0.10); }
      setPivotAngle(part.pivot, sw, target, 0.22);
    });
    const strikingIdx = (player.currentAttack?.attackHand ?? player.attackHand ?? 0) % Math.max(1,hunterModelRig.arms.length);
    hunterModelRig.arms.forEach((part,i)=>{
      const sgn = (i%2) ? 1 : -1;
      let target = Math.sin(phase)*sgn*gaitArm;
      if(pose==='dodge') target = -0.5;
      if(pose==='attack'){
        const striking = i === strikingIdx;
        const back = striking ? -1.0 : -0.25, fwd = striking ? 1.7 : 0.45;
        if(attackTime < 0.25)      target = lerp(0, back, attackTime/0.25);
        else if(attackTime < 0.55) target = lerp(back, fwd, (attackTime-0.25)/0.3);
        else                       target = lerp(fwd, 0, Math.min(1,(attackTime-0.55)/0.30));
      }
      if(player.gunRecoil>0 && i===0) target = 1.3*Math.sin(Math.min(1,player.gunRecoil/0.22)*Math.PI*0.5) + 0.2;
      setPivotAngle(part.pivot, sw, target, pose==='attack' ? 0.35 : 0.18);
    });
    hunterModelRig.torso.forEach(part=>{
      let twist = pose==='run' ? Math.sin(phase)*0.05 : (pose==='walk' ? Math.sin(phase)*0.03 : Math.sin(time*1.4)*0.006);
      if(pose==='attack') twist = attackTime<0.25 ? 0.05 : -0.05;
      setPivotAngle(part.pivot, fw, twist, 0.15);
    });
    hunterModelRig.head.forEach(part=>{
      const look = pose==='attack' ? 0 : Math.sin(time*0.7)*0.04;
      part.pivot.rotation.y = lerp(part.pivot.rotation.y, look, 0.06);
    });
    applyHunterBodyLean(pose, phase, attackTime, 0.5);
    hunterPoseState = pose; hunterLastAttackT = pose === 'attack' ? attackTime : 0;
    return;
  }

  // ---- 3. Запасной вариант: анимируем модель целиком ----
  applyHunterBodyLean(pose, phase, attackTime, 1);
  hunterPoseState = pose; hunterLastAttackT = pose === 'attack' ? attackTime : 0;
}

function poseFallbackHunterAttack(attackTime){
  const active=player.currentAttack?.attackHand===1?hunterParts.leftArm:hunterParts.rightArm;
  const support=active===hunterParts.leftArm?hunterParts.rightArm:hunterParts.leftArm;
  if(!active || !support) return;
  if(attackTime<0.25){
    const p=attackTime/0.25;
    active.rotation.x=lerp(-0.35,-0.12,p);
    support.rotation.x=lerp(-0.35,-0.24,p);
  } else if(attackTime<0.55){
    const p=(attackTime-0.25)/0.3;
    active.rotation.x=lerp(-0.12,0.92,p);
    support.rotation.x=lerp(-0.24,-0.12,p);
  } else {
    const p=Math.min(1,(attackTime-0.55)/0.3);
    active.rotation.x=lerp(0.92,-0.35,p);
    support.rotation.x=lerp(-0.12,-0.35,p);
  }
}


;

/* --- js/models/procedural-skeleton.js --- */
const proceduralSkinGeometryCache=new WeakMap();

function makeProceduralBoneDefs(geometry,archetype){
  if(!geometry.boundingBox) geometry.computeBoundingBox();
  const box=geometry.boundingBox, size=box.getSize(new THREE.Vector3()), center=box.getCenter(new THREE.Vector3());
  const w=Math.max(size.x,0.001), h=Math.max(size.y,0.001), d=Math.max(size.z,0.001);
  const defs=[];
  const add=(name,parent,x,y,z)=>defs.push({name,parent,point:new THREE.Vector3(x,y,z)});
  add('root',null,center.x,center.y,center.z);

  if(archetype==='spider'){
    add('abdomen','root',center.x,box.min.y+h*0.48,center.z);
    add('head','abdomen',center.x,box.min.y+h*0.58,center.z+d*0.12);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4, dx=Math.cos(a), dz=Math.sin(a);
      const hip=`spider${i}Upper`, knee=`spider${i}Lower`;
      add(hip,'abdomen',center.x+dx*w*0.16,box.min.y+h*0.50,center.z+dz*d*0.16);
      add(knee,hip,center.x+dx*w*0.34,box.min.y+h*0.43,center.z+dz*d*0.34);
    }
  } else if(archetype==='quadruped'){
    add('pelvis','root',center.x,box.min.y+h*0.56,center.z-d*0.10);
    add('spine','pelvis',center.x,box.min.y+h*0.65,center.z);
    add('neck','spine',center.x,box.min.y+h*0.70,center.z+d*0.23);
    add('head','neck',center.x,box.min.y+h*0.77,center.z+d*0.39);
    for(const front of [true,false]) for(const side of [-1,1]){
      const name=`${front?'front':'hind'}${side>0?'Right':'Left'}`;
      const parent=front?'spine':'pelvis', z= center.z+(front?d*0.28:-d*0.27);
      add(`${name}Upper`,parent,center.x+side*w*0.30,box.min.y+h*0.52,z);
      add(`${name}Lower`,`${name}Upper`,center.x+side*w*0.34,box.min.y+h*0.27,z+(front?d*0.06:-d*0.05));
      add(`${name}Foot`,`${name}Lower`,center.x+side*w*0.36,box.min.y+h*0.035,z+(front?d*0.09:-d*0.08));
    }
  } else {
    add('pelvis','root',center.x,box.min.y+h*0.50,center.z);
    add('spine','pelvis',center.x,box.min.y+h*0.62,center.z);
    add('chest','spine',center.x,box.min.y+h*0.73,center.z);
    add('neck','chest',center.x,box.min.y+h*0.85,center.z);
    add('head','neck',center.x,box.min.y+h*0.94,center.z);
    for(const side of [-1,1]){
      const name=side>0?'right':'left';
      add(`${name}Shoulder`,'chest',center.x+side*w*0.20,box.min.y+h*0.72,center.z);
      add(`${name}Elbow`,`${name}Shoulder`,center.x+side*w*0.38,box.min.y+h*0.59,center.z+d*0.015);
      add(`${name}Hand`,`${name}Elbow`,center.x+side*w*0.44,box.min.y+h*0.46,center.z+d*0.025);
      add(`${name}Thigh`,'pelvis',center.x+side*w*0.14,box.min.y+h*0.47,center.z);
      add(`${name}Shin`,`${name}Thigh`,center.x+side*w*0.15,box.min.y+h*0.25,center.z);
      add(`${name}Foot`,`${name}Shin`,center.x+side*w*0.16,box.min.y+h*0.035,center.z+d*0.04);
    }
  }
  const indices=new Map(defs.map((def,index)=>[def.name,index]));
  defs.forEach(def=>{ def.parentIndex=def.parent===null?-1:indices.get(def.parent); });
  return {defs,box,size,center,indices};
}

function proceduralSkinGeometry(sourceGeometry,archetype){
  let cache=proceduralSkinGeometryCache.get(sourceGeometry);
  if(!cache){ cache=new Map(); proceduralSkinGeometryCache.set(sourceGeometry,cache); }
  if(cache.has(archetype)) return cache.get(archetype);
  const geometry=sourceGeometry;
  const blueprint=makeProceduralBoneDefs(geometry,archetype);
  const position=geometry.attributes.position;
  const count=position.count, skinIndices=new Uint8Array(count*4), skinWeights=new Uint8Array(count*4);
  const {box,size,center,indices}=blueprint;
  const w=Math.max(size.x,0.001),h=Math.max(size.y,0.001),d=Math.max(size.z,0.001);
  const clamp01=v=>Math.max(0,Math.min(1,v));
  const setPair=(i,a,b,t)=>{
    const o=i*4, ia=indices.get(a)??0, ib=indices.get(b)??ia, blend=clamp01(t);
    skinIndices[o]=ia; skinIndices[o+1]=ib; skinWeights[o]=Math.round((1-blend)*255); skinWeights[o+1]=Math.round(blend*255);
    skinWeights[o+2]=0; skinWeights[o+3]=0;
  };
  for(let i=0;i<count;i++){
    const p=position.getX(i), y=position.getY(i), z=position.getZ(i);
    const ny=clamp01((y-box.min.y)/h);
    if(archetype==='spider'){
      const nx=(p-center.x)/(w*0.5), nz=(z-center.z)/(d*0.5);
      const radius=Math.sqrt(nx*nx+nz*nz);
      if(radius>0.31){
        let angle=Math.atan2(nz,nx); if(angle<0) angle+=Math.PI*2;
        const leg=Math.round(angle/(Math.PI/4))%8;
        setPair(i,`spider${leg}Upper`,`spider${leg}Lower`,(radius-0.28)/0.38);
      } else if(ny>0.58) setPair(i,'abdomen','head',(ny-0.58)/0.22);
      else setPair(i,'root','abdomen',ny/0.7);
    } else if(archetype==='quadruped'){
      const nx=(p-center.x)/(w*0.5), nz=(z-center.z)/d;
      if(ny<0.53 && (Math.abs(nx)>0.30 || Math.abs(nz)>0.30)){
        const front=nz>0.02, side=nx>0?'Right':'Left', limb=`${front?'front':'hind'}${side}`;
        if(ny>0.25) setPair(i,`${limb}Upper`,`${limb}Lower`,(0.53-ny)/0.28);
        else setPair(i,`${limb}Lower`,`${limb}Foot`,(0.25-ny)/0.22);
      } else if(ny>0.68 && nz>0.12) setPair(i,'neck','head',(ny-0.68)/0.18);
      else if(ny>0.57) setPair(i,'spine','neck',(ny-0.57)/0.18);
      else setPair(i,'pelvis','spine',(ny-0.40)/0.25);
    } else {
      const nx=(p-center.x)/(w*0.5), side=nx>=0?'right':'left';
      if(ny>0.84) setPair(i,'neck','head',(ny-0.84)/0.13);
      else if(ny>0.48 && Math.abs(nx)>0.28){
        if(ny>0.65) setPair(i,'chest',`${side}Shoulder`,Math.abs(nx));
        else if(ny>0.57) setPair(i,`${side}Shoulder`,`${side}Elbow`,(0.66-ny)/0.10);
        else setPair(i,`${side}Elbow`,`${side}Hand`,(0.57-ny)/0.10);
      } else if(ny<0.50 && Math.abs(nx)>0.13){
        if(ny>0.26) setPair(i,`${side}Thigh`,`${side}Shin`,(0.50-ny)/0.24);
        else setPair(i,`${side}Shin`,`${side}Foot`,(0.26-ny)/0.22);
      } else if(ny<0.55) setPair(i,'pelvis','spine',(ny-0.38)/0.22);
      else if(ny<0.77) setPair(i,'spine','chest',(ny-0.55)/0.22);
      else setPair(i,'chest','neck',(ny-0.75)/0.12);
    }
  }
  geometry.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(skinIndices,4));
  geometry.setAttribute('skinWeight',new THREE.Uint8BufferAttribute(skinWeights,4,true));
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  const result={geometry,blueprint};
  cache.set(archetype,result);
  return result;
}

function createProceduralSkeleton(visual,archetype){
  if(!visual) return null;
  const meshes=[];
  visual.traverse(node=>{if(node.isMesh && !node.isSkinnedMesh) meshes.push(node);});
  const rigs=[];
  meshes.forEach(source=>{
    if(!source.geometry || !source.geometry.attributes.position) return;
    const cached=proceduralSkinGeometry(source.geometry,archetype);
    const parent=source.parent;
    const skinMaterial=Array.isArray(source.material)
      ? source.material.map(material=>{const clone=material.clone();clone.skinning=true;return clone;})
      : source.material.clone();
    if(!Array.isArray(skinMaterial)) skinMaterial.skinning=true;
    const skin=new THREE.SkinnedMesh(cached.geometry,skinMaterial);
    skin.name=source.name; skin.position.copy(source.position); skin.quaternion.copy(source.quaternion); skin.scale.copy(source.scale);
    skin.castShadow=source.castShadow; skin.receiveShadow=source.receiveShadow; skin.renderOrder=source.renderOrder;
    skin.frustumCulled=false;
    const {defs}=cached.blueprint, bones=[], byName=new Map();
    defs.forEach((def,index)=>{
      const bone=new THREE.Bone(); bone.name=def.name;
      if(def.parentIndex>=0){
        bones[def.parentIndex].add(bone);
        bone.position.copy(def.point).sub(defs[def.parentIndex].point);
      } else bone.position.copy(def.point);
      bones.push(bone); byName.set(def.name,bone);
    });
    parent.add(skin); parent.remove(source);
    skin.add(bones[0]); skin.updateMatrixWorld(true);
    const skeleton=new THREE.Skeleton(bones); skeleton.calculateInverses();
    skin.bind(skeleton,skin.matrixWorld);
    rigs.push({root:bones[0],bones,byName,skeleton,archetype,baseRootPosition:bones[0].position.clone(),phase:Math.random()*Math.PI*2});
  });
  return rigs.length?{archetype,meshes:rigs}:null;
}

function createProceduralSpiderRigFromSkinnedModel(visual){
  if(!visual) return null;
  const sources=[];
  visual.traverse(node=>{
    if(node.isSkinnedMesh && node.geometry && node.geometry.attributes.position) sources.push(node);
  });
  const rigs=[];
  sources.forEach(source=>{
    const parent=source.parent;
    if(!parent) return;
    const geometry=source.geometry.clone();
    const cached=proceduralSkinGeometry(geometry,'spider');
    const skinMaterial=Array.isArray(source.material)
      ? source.material.map(material=>{const clone=material.clone();clone.skinning=true;return clone;})
      : source.material.clone();
    if(!Array.isArray(skinMaterial)) skinMaterial.skinning=true;
    const skin=new THREE.SkinnedMesh(cached.geometry,skinMaterial);
    skin.name=source.name;
    skin.position.copy(source.position);
    skin.quaternion.copy(source.quaternion);
    skin.scale.copy(source.scale);
    skin.castShadow=source.castShadow;
    skin.receiveShadow=source.receiveShadow;
    skin.renderOrder=source.renderOrder;
    skin.frustumCulled=false;
    const {defs}=cached.blueprint,bones=[],byName=new Map();
    defs.forEach((def,index)=>{
      const bone=new THREE.Bone();
      bone.name=def.name;
      if(def.parentIndex>=0){
        bones[def.parentIndex].add(bone);
        bone.position.copy(def.point).sub(defs[def.parentIndex].point);
      }else bone.position.copy(def.point);
      bones.push(bone);
      byName.set(def.name,bone);
    });
    parent.add(skin);
    parent.remove(source);
    skin.add(bones[0]);
    skin.updateMatrixWorld(true);
    const skeleton=new THREE.Skeleton(bones);
    skeleton.calculateInverses();
    skin.bind(skeleton,skin.matrixWorld);
    rigs.push({root:bones[0],bones,byName,skeleton,archetype:'spider',baseRootPosition:bones[0].position.clone(),phase:Math.random()*Math.PI*2});
  });
  return rigs.length?{archetype:'spider',meshes:rigs}:null;
}

function animateProceduralSkeleton(modelRig,pose,time,attackTime=0,attackHand=0,rollProgress=0){
  if(!modelRig) return;
  const clamp01=v=>Math.max(0,Math.min(1,v));
  modelRig.meshes.forEach(rig=>{
    const bones=rig.byName, set=(name,x=0,y=0,z=0,blend=0.24)=>{
      const bone=bones.get(name); if(!bone) return;
      bone.rotation.x=lerp(bone.rotation.x,x,blend);
      bone.rotation.y=lerp(bone.rotation.y,y,blend);
      bone.rotation.z=lerp(bone.rotation.z,z,blend);
    };
    const moving=pose==='walk'||pose==='run', running=pose==='run';
    const phase=time*(running?13:8.5)+rig.phase;
    const amp=running?0.82:0.52;
    rig.bones.forEach(bone=>{
      if(bone!==rig.root){ set(bone.name,0,0,0,0.15); }
    });
    if(rig.archetype==='spider'){
      for(let i=0;i<8;i++){
        const gait=moving?Math.sin(phase+(i%2?Math.PI:0))*amp*0.55:Math.sin(time*1.6+i+rig.phase)*0.07;
        set(`spider${i}Upper`,0,gait,0.08*Math.sin(phase+i),0.30);
        set(`spider${i}Lower`,0,-gait*0.65,0.12+Math.max(0,gait)*0.45,0.30);
        if(pose==='attack') set(`spider${i}Upper`,0,Math.sin(time*15+i)*0.35,0.32,0.32);
      }
      set('head',pose==='attack'?-0.10:Math.sin(time*1.4)*0.015,0,0,0.12);
    } else if(rig.archetype==='quadruped'){
      for(const front of [true,false]) for(const side of ['Left','Right']){
        const name=`${front?'front':'hind'}${side}`;
        const offset=(front===(side==='Right'))?0:Math.PI;
        const gait=moving?Math.sin(phase+offset)*amp:0;
        set(`${name}Upper`,gait,0,0,0.28);
        set(`${name}Lower`,Math.max(0,-gait)*0.65+(pose==='attack'&&front?0.4:0),0,0,0.28);
        set(`${name}Foot`,-Math.max(0,gait)*0.25,0,0,0.20);
      }
      set('head',pose==='attack'?-0.30:(moving?0.04:0),0,moving?Math.sin(phase)*0.025:0,0.22);
      set('spine',0,0,moving?Math.sin(phase*2)*0.025:0,0.18);
    } else {
      const leftPhase=Math.sin(phase), rightPhase=Math.sin(phase+Math.PI);
      set('leftThigh',moving?leftPhase*amp:0); set('rightThigh',moving?rightPhase*amp:0);
      set('leftShin',moving?Math.max(0,-leftPhase)*amp*0.8:0); set('rightShin',moving?Math.max(0,-rightPhase)*amp*0.8:0);
      set('leftFoot',moving?-Math.max(0,leftPhase)*0.18:0); set('rightFoot',moving?-Math.max(0,rightPhase)*0.18:0);
      set('leftShoulder',moving?-rightPhase*amp*0.65:0); set('rightShoulder',moving?-leftPhase*amp*0.65:0);
      set('leftElbow',moving?0.12+Math.max(0,leftPhase)*0.18:0); set('rightElbow',moving?0.12+Math.max(0,rightPhase)*0.18:0);
      if(pose==='attack'){
        const side=attackHand===0?'right':'left', other=side==='right'?'left':'right';
        const swing=attackTime<0.28?lerp(0,-1.05,clamp01(attackTime/0.28)):attackTime<0.62?lerp(-1.05,1.38,(attackTime-0.28)/0.34):lerp(1.38,0,clamp01((attackTime-0.62)/0.28));
        set(`${side}Shoulder`,swing,0,0,0.48); set(`${side}Elbow`,attackTime<0.35?0.2:-0.38,0,0,0.42);
        set(`${other}Shoulder`,-swing*0.22,0,0,0.35); set('chest',0,side==='right'?-0.16:0.16,0,0.28);
      }
      set('spine',0,moving?Math.sin(phase)*0.025:0,pose==='hit'?0.16:0,0.15);
    }
    if(pose==='hit') set('root',0,0,0.12,0.35);
    if(pose==='roll'){
      const root=rig.root, target=-Math.PI*2*clamp01(rollProgress);
      root.rotation.x=lerp(root.rotation.x,target,0.85);
      set('leftThigh',0.75); set('rightThigh',0.75); set('leftShoulder',-0.8); set('rightShoulder',-0.8);
    } else {
      rig.root.rotation.x=lerp(rig.root.rotation.x,0,0.25);
      rig.root.position.y=rig.baseRootPosition.y+(moving?Math.abs(Math.sin(phase*2))*(running?0.018:0.009):Math.sin(time*1.5+rig.phase)*0.003);
    }
  });
}


;

/* --- js/models/enemy-animation.js --- */
function spiderClipForState(enemy){
  const clips = enemy.modelClips || [];
  if(!clips.length) return null;
  const find = pattern=>clips.find(clip=>pattern.test(clip.name));
  if(enemy.state === 'attack') return find(/attack|action|hit/i) || find(/idle/i) || clips[0];
  if(enemy.state === 'chase' || enemy.state === 'returning') return find(/walk/i) || find(/run|move/i) || find(/idle/i) || clips[0];
  return find(/idle|stand/i) || clips[0];
}

function setSpiderAnimation(enemy, force=false){
  if(!enemy.modelMixer || !enemy.modelClips) return;
  const clip = spiderClipForState(enemy);
  if(!clip || (!force && enemy.modelActionName === clip.name)) return;
  const next = enemy.modelMixer.clipAction(clip);
  const previous = enemy.modelCurrentAction;
  const attackClip = /attack|action|hit/i.test(clip.name);
  const distance = hunter && enemy.mesh ? enemy.mesh.position.distanceTo(hunter.position) : (enemy.attackRange || 0);
  const proximity = Math.max(0, Math.min(1, 1 - distance / Math.max(enemy.attackRange || 1, 0.001)));
  next.reset();
  next.enabled = true;
  if(attackClip){
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
    const attackWindow = (enemy.attackWindup || 0.4) + 0.5;
    next.timeScale = Math.min(1.5, Math.max(0.75, clip.duration / Math.max(attackWindow, 0.25)));
  } else {
    next.setLoop(THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = false;
    next.timeScale = /walk/i.test(clip.name) ? Math.min(1.5, Math.max(0.75, (enemy.speed || 0.08) / 0.08)) : 1;
  }
  next.play();
  if(previous && previous !== next){
    const previousWasAttack = /attack|action|hit/i.test(previous.getClip().name);
    const fadeDuration = attackClip ? lerp(0.2, 0.1, proximity) : (previousWasAttack ? lerp(0.14, 0.2, proximity) : 0.18);
    previous.crossFadeTo(next, fadeDuration, false);
  }
  enemy.modelCurrentAction = next;
  enemy.modelActionName = clip.name;
}

function setPaladinAnimation(enemy, force=false){
  if(!enemy.modelMixer||!enemy.modelClips||!enemy.modelClips.length)return;
  const standing=enemy.modelClips.find(clip=>/standing[_ ]up/i.test(clip.name));
  const attack=enemy.modelClips.find(clip=>/great[_ ]sword.*attack/i.test(clip.name));
  if(!standing)return;
  let clip=standing,key=enemy.modelAwakened?(enemy.modelHasStoodOnce?'stand':'stand_up'):'sit';
  let duration=standing.duration;
  if(enemy.state==='attack'&&attack){
    clip=attack;key='attack:'+enemy.lastAttackStartTime;duration=(enemy.attackWindup||0.55)+0.6;
  }
  if(!force&&enemy.modelActionKey===key)return;
  const next=enemy.modelMixer.clipAction(clip),previous=enemy.modelCurrentAction;
  next.reset();next.enabled=true;next.setLoop(THREE.LoopOnce,1);next.clampWhenFinished=true;
  if(key==='sit'){next.time=0;next.paused=true;}
  else if(key==='stand'){next.time=clip.duration;next.paused=true;}
  else {next.paused=false;next.timeScale=Math.max(0.1,clip.duration/Math.max(duration,0.25));}
  next.play();
  if(previous&&previous!==next)previous.crossFadeTo(next,key.indexOf('attack:')===0?0.1:0.16,false);
  enemy.modelCurrentAction=next;enemy.modelActionKey=key;enemy.modelActionName=clip.name;
}

function collectPaladinMotionBones(root){
  const bones={};
  root.traverse(node=>{
    if(!node.isBone)return;
    const name=(node.name||'').toLowerCase().replace(/^mixamorig/,'').replace(/[^a-z0-9]/g,'');
    if(name==='leftupleg')bones.leftThigh=node;
    else if(name==='rightupleg')bones.rightThigh=node;
    else if(name==='leftleg')bones.leftShin=node;
    else if(name==='rightleg')bones.rightShin=node;
    else if(name==='leftfoot')bones.leftFoot=node;
    else if(name==='rightfoot')bones.rightFoot=node;
    else if(name==='leftarm')bones.leftArm=node;
    else if(name==='rightarm')bones.rightArm=node;
  });
  Object.keys(bones).forEach(key=>{bones[key].userData.paladinWalkBaseRotation=bones[key].rotation.clone();});
  return bones;
}

function applyPaladinWalkMotion(enemy,time){
  const bones=enemy.paladinMotionBones;
  if(!bones||!enemy.modelHasStoodOnce||enemy.state==='attack')return;
  const moving=enemy.state==='chase'||enemy.state==='returning';
  Object.keys(bones).forEach(key=>bones[key].rotation.copy(bones[key].userData.paladinWalkPoseRotation||bones[key].userData.paladinWalkBaseRotation));
  if(!moving)return;
  const phase=time*7.5+(enemy.animPhase||0),swing=Math.sin(phase),opposite=-swing;
  if(bones.leftThigh)bones.leftThigh.rotation.x+=0.22*swing;
  if(bones.rightThigh)bones.rightThigh.rotation.x+=0.22*opposite;
  if(bones.leftShin)bones.leftShin.rotation.x+=0.18*Math.max(0,-swing);
  if(bones.rightShin)bones.rightShin.rotation.x+=0.18*Math.max(0,-opposite);
  if(bones.leftFoot)bones.leftFoot.rotation.x-=0.08*swing;
  if(bones.rightFoot)bones.rightFoot.rotation.x-=0.08*opposite;
  if(bones.leftArm)bones.leftArm.rotation.x-=0.10*swing;
  if(bones.rightArm)bones.rightArm.rotation.x-=0.10*opposite;
}

function setGoblinAnimation(enemy, force=false){
  if(!enemy.modelMixer||!enemy.modelClips||!enemy.modelClips.length)return;
  const clips=enemy.modelClips;
  const find=pattern=>clips.find(clip=>pattern.test(clip.name));
  const standing=find(/standing up/i)||clips[0];
  const fight=find(/fist fight/i)||clips.find(clip=>clip!==standing)||standing;
  const breakdance=find(/breakdance ending/i)||fight;
  let clip=standing,key='stand',duration=1.8;
  if(enemy.stunned>0){
    key='recover';duration=Math.max(0.65,enemy.stunned);
  }else if(enemy.state==='attack'){
    const attackStart=enemy.lastAttackStartTime||0;
    if(enemy.goblinLastAttackStartTime!==attackStart){
      enemy.goblinLastAttackStartTime=attackStart;
      enemy.goblinAttackCount=(enemy.goblinAttackCount||0)+1;
    }
    const attackIndex=enemy.goblinAttackCount||1;
    clip=attackIndex%2===0?breakdance:fight;
    key='attack:'+attackIndex;
    duration=(enemy.attackWindup||0.4)+0.5;
  }
  if(!force&&enemy.goblinActionKey===key)return;
  const next=enemy.modelMixer.clipAction(clip);
  const previous=enemy.modelCurrentAction;
  next.reset();next.enabled=true;
  const holdStanding=key==='stand'&&enemy.goblinHasStoodOnce;
  if(holdStanding){next.time=clip.duration;next.paused=true;next.timeScale=1;}
  else{next.paused=false;next.timeScale=Math.max(0.1,clip.duration/Math.max(duration,0.25));}
  next.setLoop(THREE.LoopOnce,1);next.clampWhenFinished=true;next.play();
  if(previous&&previous!==next)previous.crossFadeTo(next,key.indexOf('attack:')===0?0.1:0.16,false);
  enemy.modelCurrentAction=next;enemy.modelActionName=clip.name;enemy.goblinActionKey=key;
}

function collectGoblinMotionBones(visual){
  const bones={spine:[]};
  visual.traverse(node=>{
    if(!node.isBone)return;
    const name=(node.name||'').toLowerCase().replace(/^mixamorig/,'').replace(/[^a-z0-9]/g,'');
    if(name==='leftupleg'||name==='leftthigh')bones.leftThigh=node;
    else if(name==='rightupleg'||name==='rightthigh')bones.rightThigh=node;
    else if(name==='leftleg'||name==='leftshin')bones.leftShin=node;
    else if(name==='rightleg'||name==='rightshin')bones.rightShin=node;
    else if(name==='leftarm')bones.leftArm=node;
    else if(name==='rightarm')bones.rightArm=node;
    else if(name==='spine'||name==='spine1'||name==='spine2')bones.spine.push(node);
    else if(name==='head')bones.head=node;
  });
  return bones;
}

function clearGoblinProceduralMotion(enemy){
  const pose=enemy.goblinProceduralMotion;
  if(!pose)return;
  pose.boneOffsets.forEach(({bone,x,y,z})=>{
    bone.rotation.x-=x;bone.rotation.y-=y;bone.rotation.z-=z;
  });
  if(enemy.modelRoot){
    enemy.modelRoot.position.y-=pose.rootY;
    enemy.modelRoot.rotation.z-=pose.rootRoll;
  }
  enemy.goblinProceduralMotion=null;
}

function applyGoblinProceduralMotion(enemy,time){
  const root=enemy.modelRoot;
  if(!root)return;
  const action=enemy.modelCurrentAction;
  const actionKey=enemy.goblinActionKey||'';
  if(enemy.state==='attack'||enemy.state==='dead'||enemy.stunned>0||actionKey==='recover'||actionKey.indexOf('attack:')===0||(actionKey==='stand'&&action&&action.isRunning()))return;

  const bones=enemy.goblinMotionBones||{};
  const phaseOffset=enemy.animPhase||0;
  const moving=enemy.state==='chase'||enemy.state==='returning';
  const running=moving&&(enemy.speed||0)>0.16;
  const phase=time*(running?11.5:8.2)+phaseOffset;
  const stride=Math.sin(phase);
  const amplitude=moving?(running?0.5:0.34):0;
  const breath=Math.sin(time*1.65+phaseOffset);
  const offsets=[];
  const addRotation=(bone,x=0,y=0,z=0)=>{
    if(!bone)return;
    bone.rotation.x+=x;bone.rotation.y+=y;bone.rotation.z+=z;
    offsets.push({bone,x,y,z});
  };

  if(moving){
    addRotation(bones.leftThigh,stride*amplitude);
    addRotation(bones.rightThigh,-stride*amplitude);
    addRotation(bones.leftShin,Math.max(0,-stride)*amplitude*0.72);
    addRotation(bones.rightShin,Math.max(0,stride)*amplitude*0.72);
    addRotation(bones.leftArm,stride*amplitude*0.52);
    addRotation(bones.rightArm,-stride*amplitude*0.52);
  }
  (bones.spine||[]).forEach((bone,index)=>{
    const layer=1/(index+1);
    addRotation(bone,breath*0.018*layer,0,Math.sin(time*0.8+phaseOffset)*0.008*layer);
  });
  addRotation(bones.head,breath*0.008,Math.sin(time*0.55+phaseOffset)*0.012,0);

  const rootY=moving?Math.abs(Math.sin(phase*2))*0.035:breath*0.012;
  const rootRoll=moving?stride*(running?0.026:0.018):Math.sin(time*0.8+phaseOffset)*0.008;
  root.position.y+=rootY;
  root.rotation.z+=rootRoll;
  enemy.goblinProceduralMotion={boneOffsets:offsets,rootY,rootRoll};
}

;

/* --- js/models/enemy-loader.js --- */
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

;

/* --- js/world/materials/surfaces.js --- */
function createSurfaceTextures(){
  if(surfaceTextures) return surfaceTextures;
  const makeSurfaceSet=kind=>{
    const size=256,wall=kind==='wall',stoneW=wall?64:32,stoneH=32;
    const albedoCanvas=document.createElement('canvas'),heightCanvas=document.createElement('canvas'),roughnessCanvas=document.createElement('canvas');
    [albedoCanvas,heightCanvas,roughnessCanvas].forEach(canvas=>{canvas.width=canvas.height=size;});
    const albedo=albedoCanvas.getContext('2d'),height=heightCanvas.getContext('2d'),roughness=roughnessCanvas.getContext('2d');
    albedo.fillStyle=wall?'#202024':'#1d2023';albedo.fillRect(0,0,size,size);
    height.fillStyle='#454545';height.fillRect(0,0,size,size);
    roughness.fillStyle='#eeeeee';roughness.fillRect(0,0,size,size);
    let seed=wall?0x48a17d:0x91c63b;
    const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    for(let row=0;row<8;row++){
      const offset=row%2?stoneW/2:0;
      for(let x=-stoneW;x<size+stoneW;x+=stoneW){
        const sx=x+offset,inset=wall?3:2,sw=stoneW-inset*2,sh=stoneH-inset*2,shade=Math.floor(random()*18);
        const base=wall?42+shade:46+shade,tint=wall?[base,base-2,base+2]:[base,base+1,base+2];
        const stone=albedo.createLinearGradient(sx+inset,row*stoneH+inset,sx+stoneW-inset,row*stoneH+stoneH-inset);
        stone.addColorStop(0,`rgb(${tint[0]+11},${tint[1]+10},${tint[2]+12})`);
        stone.addColorStop(0.48,`rgb(${tint[0]},${tint[1]},${tint[2]})`);
        stone.addColorStop(1,`rgb(${tint[0]-8},${tint[1]-7},${tint[2]-6})`);
        albedo.fillStyle=stone;albedo.fillRect(sx+inset,row*stoneH+inset,sw,sh);
        const relief=157+shade;
        const bevel=height.createLinearGradient(sx+inset,row*stoneH+inset,sx+stoneW-inset,row*stoneH+stoneH-inset);
        bevel.addColorStop(0,`rgb(${Math.min(220,relief+34)},${Math.min(220,relief+34)},${Math.min(220,relief+34)})`);
        bevel.addColorStop(0.18,`rgb(${relief},${relief},${relief})`);
        bevel.addColorStop(1,`rgb(${relief-45},${relief-45},${relief-45})`);
        height.fillStyle=bevel;height.fillRect(sx+inset,row*stoneH+inset,sw,sh);
        const rough=194+Math.floor(random()*50);roughness.fillStyle=`rgb(${rough},${rough},${rough})`;roughness.fillRect(sx+inset,row*stoneH+inset,sw,sh);
        albedo.strokeStyle='rgba(115,109,102,.28)';albedo.lineWidth=1;albedo.strokeRect(sx+inset+0.5,row*stoneH+inset+0.5,sw-1,sh-1);
        height.strokeStyle='rgba(76,76,76,.92)';height.lineWidth=1;height.strokeRect(sx+inset+0.5,row*stoneH+inset+0.5,sw-1,sh-1);
        for(let pit=0;pit<7;pit++){
          const px=sx+inset+3+random()*Math.max(1,sw-6),py=row*stoneH+inset+3+random()*Math.max(1,sh-6),pitSize=1+random()*2.5;
          albedo.fillStyle='rgba(4,5,7,.3)';albedo.fillRect(px,py,pitSize,pitSize);
          height.fillStyle='rgba(45,45,45,.78)';height.fillRect(px,py,pitSize,pitSize);
          roughness.fillStyle='rgba(255,255,255,.9)';roughness.fillRect(px,py,pitSize,pitSize);
        }
      }
    }
    const heightPixels=height.getImageData(0,0,size,size).data,normalCanvas=document.createElement('canvas');
    normalCanvas.width=normalCanvas.height=size;
    const normalContext=normalCanvas.getContext('2d'),normalPixels=normalContext.createImageData(size,size),strength=wall?1.25:1.7;
    const sample=(x,y)=>heightPixels[((Math.max(0,Math.min(size-1,y))*size)+Math.max(0,Math.min(size-1,x)))*4]/255;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const dx=(sample(x+1,y)-sample(x-1,y))*strength,dy=(sample(x,y+1)-sample(x,y-1))*strength;
      let nx=-dx,ny=-dy,nz=1;const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=inv;ny*=inv;nz*=inv;
      const index=(y*size+x)*4;normalPixels.data[index]=Math.round((nx*0.5+0.5)*255);normalPixels.data[index+1]=Math.round((ny*0.5+0.5)*255);normalPixels.data[index+2]=Math.round((nz*0.5+0.5)*255);normalPixels.data[index+3]=255;
    }
    normalContext.putImageData(normalPixels,0,0);
    const makeTexture=(canvas,isColor=false)=>{
      const texture=new THREE.CanvasTexture(canvas);texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
      texture.anisotropy=renderer?Math.min(getGraphicsProfile().anisotropy,renderer.capabilities.getMaxAnisotropy()):1;
      if(isColor&&THREE.sRGBEncoding!==undefined)texture.encoding=THREE.sRGBEncoding;
      return texture;
    };
    return {map:makeTexture(albedoCanvas,true),bumpMap:makeTexture(heightCanvas),normalMap:makeTexture(normalCanvas),roughnessMap:makeTexture(roughnessCanvas)};
  };
  const wall=makeSurfaceSet('wall'),floor=makeSurfaceSet('floor');
  surfaceTextures={wall:wall.map,wallBump:wall.bumpMap,wallNormal:wall.normalMap,wallRoughness:wall.roughnessMap,
    floor:floor.map,floorBump:floor.bumpMap,floorNormal:floor.normalMap,floorRoughness:floor.roughnessMap};
  return surfaceTextures;
}

let cathedralPbrTextureSets=null;
let cathedralPbrMaterials=null;
function createCathedralPbrTextureSet(kind){
  const size=512,isWall=kind==='wall';
  const canvases=Array.from({length:4},()=>document.createElement('canvas'));
  canvases.forEach(canvas=>{canvas.width=canvas.height=size;});
  const [albedoCanvas,heightCanvas,roughnessCanvas,metalnessCanvas]=canvases;
  const [albedo,height,roughness,metalness]=canvases.map(canvas=>canvas.getContext('2d'));
  albedo.fillStyle=isWall?'#181a20':'#25252c';albedo.fillRect(0,0,size,size);
  height.fillStyle='#808080';height.fillRect(0,0,size,size);
  roughness.fillStyle=isWall?'#d9d9d9':'#808080';roughness.fillRect(0,0,size,size);
  metalness.fillStyle='#000000';metalness.fillRect(0,0,size,size);
  const cellW=128,cellH=isWall?64:128,rows=size/cellH;
  const seed=isWall?0x74a91d:0x3c8f25;
  const randomForCell=(column,row)=>{
    const wrappedColumn=((column%4)+4)%4,wrappedRow=((row%rows)+rows)%rows;
    let state=(seed^Math.imul(wrappedColumn+1,0x45d9f3b)^Math.imul(wrappedRow+1,0x119de1f3))>>>0;
    return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  };
  for(let row=0;row<rows;row++){
    const offset=isWall&&row%2?cellW/2:0;
    for(let x=-cellW;x<size+cellW;x+=cellW){
      const localRandom=randomForCell(Math.round(x/cellW),row),sx=x+offset,sy=row*cellH,gap=isWall?4:7,inset=gap/2;
      const shade=Math.floor(localRandom()*15),x0=sx+inset,y0=sy+inset,w=cellW-gap,h=cellH-gap;
      const palette=isWall?[35+shade,34+shade,40+shade]:((Math.floor((x+128)/cellW)+row)%4===0?[63+shade,44+shade,52+shade]:[51+shade,53+shade,61+shade]);
      const stone=albedo.createLinearGradient(x0,y0,x0+w,y0+h);
      stone.addColorStop(0,`rgb(${palette[0]+12},${palette[1]+11},${palette[2]+12})`);
      stone.addColorStop(.5,`rgb(${palette[0]},${palette[1]},${palette[2]})`);
      stone.addColorStop(1,`rgb(${Math.max(0,palette[0]-10)},${Math.max(0,palette[1]-10)},${Math.max(0,palette[2]-9)})`);
      albedo.fillStyle=stone;albedo.fillRect(x0,y0,w,h);
      const relief=150+shade;
      const bevel=height.createLinearGradient(x0,y0,x0+w,y0+h);
      bevel.addColorStop(0,`rgb(${Math.min(225,relief+45)},${Math.min(225,relief+45)},${Math.min(225,relief+45)})`);
      bevel.addColorStop(.16,`rgb(${relief},${relief},${relief})`);
      bevel.addColorStop(1,`rgb(${relief-42},${relief-42},${relief-42})`);
      height.fillStyle=bevel;height.fillRect(x0,y0,w,h);
      const roughValue=isWall?217+Math.floor(localRandom()*18):122+Math.floor(localRandom()*20);
      roughness.fillStyle=`rgb(${roughValue},${roughValue},${roughValue})`;roughness.fillRect(x0,y0,w,h);
      albedo.strokeStyle=isWall?'rgba(7,8,11,.82)':'rgba(9,9,13,.9)';albedo.lineWidth=gap;albedo.strokeRect(sx+inset,sy+inset,w,h);
      height.strokeStyle='rgba(62,62,62,.95)';height.lineWidth=2;height.strokeRect(x0+.5,y0+.5,w-1,h-1);
      const pits=isWall?12:20;
      for(let i=0;i<pits;i++){
        const px=x0+4+localRandom()*Math.max(1,w-8),py=y0+4+localRandom()*Math.max(1,h-8),r=.7+localRandom()*2.2;
        albedo.fillStyle=localRandom()<.55?'rgba(5,6,8,.32)':'rgba(153,146,137,.12)';albedo.fillRect(px,py,r*1.7,r);
        height.fillStyle='rgba(48,48,48,.7)';height.fillRect(px,py,r*1.7,r);
      }
      if(!isWall){
        albedo.strokeStyle='rgba(151,111,55,.72)';albedo.lineWidth=2;albedo.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
        albedo.strokeStyle='rgba(207,164,92,.35)';albedo.lineWidth=1;albedo.strokeRect(sx+15.5,sy+15.5,cellW-31,cellH-31);
        height.strokeStyle='rgba(205,205,205,.95)';height.lineWidth=2;height.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
        roughness.strokeStyle='rgb(102,102,102)';roughness.lineWidth=2;roughness.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
        metalness.strokeStyle='rgb(210,210,210)';metalness.lineWidth=2;metalness.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
      }
    }
  }
  const drawGear=(cx,cy,r)=>{
    const trace=ctx=>{
      ctx.beginPath();
      for(let i=0;i<48;i++){
        const angle=i/48*Math.PI*2,phase=i%4,rad=r*(phase===1||phase===2?1.12:1);
        const px=cx+Math.cos(angle)*rad,py=cy+Math.sin(angle)*rad;
        if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.closePath();
    };
    trace(albedo);
    const bronze=albedo.createRadialGradient(cx-r*.4,cy-r*.45,r*.08,cx,cy,r*1.12);
    bronze.addColorStop(0,'#c2a06a');bronze.addColorStop(.35,'#907047');bronze.addColorStop(1,'#473421');
    albedo.fillStyle=bronze;albedo.fill();albedo.strokeStyle='#d0ad72';albedo.lineWidth=2;albedo.stroke();
    trace(height);height.fillStyle='#e1e1e1';height.fill();height.strokeStyle='#a6a6a6';height.lineWidth=2;height.stroke();
    trace(roughness);roughness.fillStyle='rgb(102,102,102)';roughness.fill();
    trace(metalness);metalness.fillStyle='rgb(220,220,220)';metalness.fill();
    for(let spoke=0;spoke<8;spoke++){
      const angle=spoke*Math.PI/4,x1=cx+Math.cos(angle)*r*.38,y1=cy+Math.sin(angle)*r*.38,x2=cx+Math.cos(angle)*r*.86,y2=cy+Math.sin(angle)*r*.86;
      albedo.beginPath();albedo.moveTo(x1,y1);albedo.lineTo(x2,y2);albedo.strokeStyle='#d2b17a';albedo.lineWidth=3;albedo.stroke();
      height.beginPath();height.moveTo(x1,y1);height.lineTo(x2,y2);height.strokeStyle='#e8e8e8';height.lineWidth=3;height.stroke();
      roughness.beginPath();roughness.moveTo(x1,y1);roughness.lineTo(x2,y2);roughness.strokeStyle='rgb(102,102,102)';roughness.lineWidth=3;roughness.stroke();
      metalness.beginPath();metalness.moveTo(x1,y1);metalness.lineTo(x2,y2);metalness.strokeStyle='rgb(220,220,220)';metalness.lineWidth=3;metalness.stroke();
    }
    [albedo,height,roughness,metalness].forEach(ctx=>{ctx.beginPath();ctx.arc(cx,cy,r*.27,0,Math.PI*2);});
    albedo.beginPath();albedo.arc(cx,cy,r*.27,0,Math.PI*2);albedo.fillStyle='#282321';albedo.fill();
    height.beginPath();height.arc(cx,cy,r*.27,0,Math.PI*2);height.fillStyle='#777777';height.fill();
    roughness.beginPath();roughness.arc(cx,cy,r*.27,0,Math.PI*2);roughness.fillStyle='rgb(217,217,217)';roughness.fill();
    metalness.beginPath();metalness.arc(cx,cy,r*.27,0,Math.PI*2);metalness.fillStyle='#000000';metalness.fill();
    albedo.beginPath();albedo.arc(cx,cy,r*.11,0,Math.PI*2);albedo.fillStyle='#b58c52';albedo.fill();
    height.beginPath();height.arc(cx,cy,r*.11,0,Math.PI*2);height.fillStyle='#d0d0d0';height.fill();
    roughness.beginPath();roughness.arc(cx,cy,r*.11,0,Math.PI*2);roughness.fillStyle='rgb(102,102,102)';roughness.fill();
    metalness.beginPath();metalness.arc(cx,cy,r*.11,0,Math.PI*2);metalness.fillStyle='rgb(220,220,220)';metalness.fill();
  };
  [[128,128],[384,128],[128,384],[384,384]].forEach(([x,y])=>drawGear(x,y,isWall?25:28));
  const heightPixels=height.getImageData(0,0,size,size).data,normalCanvas=document.createElement('canvas');
  normalCanvas.width=normalCanvas.height=size;
  const normalContext=normalCanvas.getContext('2d'),normalPixels=normalContext.createImageData(size,size),strength=isWall?1.05:1.2;
  const sample=(x,y)=>heightPixels[((((y+size)%size)*size)+((x+size)%size))*4]/255;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const dx=(sample(x+1,y)-sample(x-1,y))*strength,dy=(sample(x,y+1)-sample(x,y-1))*strength;
    let nx=-dx,ny=-dy,nz=1;const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=inv;ny*=inv;nz*=inv;
    const i=(y*size+x)*4;normalPixels.data[i]=Math.round((nx*.5+.5)*255);normalPixels.data[i+1]=Math.round((ny*.5+.5)*255);normalPixels.data[i+2]=Math.round((nz*.5+.5)*255);normalPixels.data[i+3]=255;
  }
  normalContext.putImageData(normalPixels,0,0);
  const makeTexture=(canvas,color=false)=>{
    const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;
    const maxAnisotropy=renderer&&renderer.capabilities?renderer.capabilities.getMaxAnisotropy():1;
    const profile=typeof getGraphicsProfile==='function'?getGraphicsProfile():null;
    texture.anisotropy=Math.max(1,Math.min(profile&&profile.anisotropy||1,maxAnisotropy||1));
    if(color&&THREE.sRGBEncoding!==undefined)texture.encoding=THREE.sRGBEncoding;
    else if(THREE.LinearEncoding!==undefined)texture.encoding=THREE.LinearEncoding;
    return texture;
  };
  return {map:makeTexture(albedoCanvas,true),normalMap:makeTexture(normalCanvas),roughnessMap:makeTexture(roughnessCanvas),metalnessMap:makeTexture(metalnessCanvas)};
}
function createCathedralPbrTextures(){
  if(!cathedralPbrTextureSets)cathedralPbrTextureSets={wall:createCathedralPbrTextureSet('wall'),floor:createCathedralPbrTextureSet('floor')};
  return cathedralPbrTextureSets;
}
function getCathedralPbrMaterials(){
  if(cathedralPbrMaterials)return cathedralPbrMaterials;
  const textures=createCathedralPbrTextures();
  const wall=new THREE.MeshStandardMaterial({color:0xffffff,map:textures.wall.map,normalMap:textures.wall.normalMap,
    normalScale:new THREE.Vector2(.58,.58),roughnessMap:textures.wall.roughnessMap,roughness:1,
    metalnessMap:textures.wall.metalnessMap,metalness:1});
  const floor=new THREE.MeshStandardMaterial({color:0xffffff,map:textures.floor.map,normalMap:textures.floor.normalMap,
    normalScale:new THREE.Vector2(.62,.62),roughnessMap:textures.floor.roughnessMap,roughness:1,
    metalnessMap:textures.floor.metalnessMap,metalness:1,side:THREE.DoubleSide});
  cathedralPbrMaterials={wall,floor};
  return cathedralPbrMaterials;
}
function releaseCathedralPbrSurfaceResources(){
  if(cathedralPbrTextureSets)Object.values(cathedralPbrTextureSets).forEach(set=>Object.values(set).forEach(texture=>texture&&texture.dispose()));
  cathedralPbrTextureSets=null;cathedralPbrMaterials=null;
}

function getLanternGlowMaterial(){
  if(lanternGlowMaterial) return lanternGlowMaterial;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(64,64,2,64,64,64);
  glow.addColorStop(0,'rgba(255,248,205,1)');
  glow.addColorStop(0.12,'rgba(255,205,112,.88)');
  glow.addColorStop(0.38,'rgba(214,111,39,.28)');
  glow.addColorStop(1,'rgba(132,45,14,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0,0,128,128);
  const texture = new THREE.CanvasTexture(canvas);
  if(THREE.sRGBEncoding !== undefined) texture.encoding = THREE.sRGBEncoding;
  lanternGlowMaterial = new THREE.SpriteMaterial({map:texture,color:0xffedc6,transparent:true,opacity:0.66,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  return lanternGlowMaterial;
}

function addCobblePatch(width,depth,cx,cz,y,ceiling=false,segmentSpacing=3,surfaceData=null){
  if(width<0.5 || depth<0.5) return;
  const surfaces=createSurfaceTextures();
  const palette=getLocationVisualPalette(currentLocation);
  const geo=new THREE.PlaneGeometry(width,depth,Math.max(1,Math.min(96,Math.ceil(width/segmentSpacing))),Math.max(1,Math.min(72,Math.ceil(depth/segmentSpacing))));
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++) pos.setZ(i,(Math.random()-0.5)*0.035);
  geo.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({
    color:ceiling?palette.ceiling:palette.floor,map:surfaces.floor,normalMap:surfaces.floorNormal,
    normalScale:new THREE.Vector2(0.52,0.52),roughnessMap:surfaces.floorRoughness,
    roughness:ceiling?0.93:0.84,metalness:ceiling?0.015:0.025,
    side:ceiling?THREE.DoubleSide:THREE.FrontSide
  });
  const floor=new THREE.Mesh(geo,mat);
  floor.rotation.x=-Math.PI/2;
  floor.position.set(cx,y,cz);
  floor.receiveShadow=true;
  floor.userData={isCeiling:ceiling,surfaceY:y,bounds:{minX:cx-width/2,maxX:cx+width/2,minZ:cz-depth/2,maxZ:cz+depth/2}};
  if(surfaceData)Object.assign(floor.userData,surfaceData);
  scene.add(floor); floorMeshes.push(floor);
}

;

/* --- js/world/surfaces.js --- */
let altarFireRefs=[];
let altarFireLight=null;
let altarEmberRefs=[];
let roomFlameGlowRefs=[];
let torchParticleSystems=[];
let flameGlowLightRefs=[];
let flameGlowAnchors=[];
let flameGlowLightSlots=[];
let flameGlowLastSelectionTime=null;
const flameGlowNearest=[null,null,null,null];
const flameGlowNearestDistances=[Infinity,Infinity,Infinity,Infinity];
const _flameGlowWorldPosition=new THREE.Vector3();
function createAltarFlameGeometry(){
  const profile=[[0,0.27,0],[0.1,0.36,-0.025],[0.24,0.37,0.015],[0.4,0.31,0.075],[0.57,0.25,0.13],[0.72,0.19,0.17],[0.85,0.13,0.105],[0.94,0.07,0.025],[1,0.012,-0.065]];
  const segments=16,vertices=[],indices=[];
  profile.forEach(([y,r,shift])=>{
    for(let i=0;i<segments;i++){
      const angle=i/segments*Math.PI*2;
      const uneven=1+Math.sin(angle*3+y*8)*0.055+Math.cos(angle*5-y*6)*0.025;
      const radius=r*uneven;
      vertices.push(Math.cos(angle)*radius+shift+Math.sin(y*9+angle*2)*0.018,y,Math.sin(angle)*radius*0.82);
    }
  });
  for(let row=0;row<profile.length-1;row++)for(let i=0;i<segments;i++){
    const a=row*segments+i,b=row*segments+(i+1)%segments,c=(row+1)*segments+i,d=(row+1)*segments+(i+1)%segments;
    indices.push(a,b,c,b,d,c);
  }
  const tip=vertices.length/3;vertices.push(0.12,1.08,0.02);
  const last=(profile.length-1)*segments;
  for(let i=0;i<segments;i++)indices.push(last+i,last+(i+1)%segments,tip);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  return geometry;
}
function createCandleFlameMesh(geometry,{x,y,z,scaleX=0.1,scaleY=0.27,scaleZ=0.1,phase=0,opacity=0.88,material=null,glow=true}){
  material=material||new THREE.MeshBasicMaterial({color:0xffbd5a,transparent:true,opacity,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const flame=new THREE.Mesh(geometry,material);
  flame.position.set(x,y,z);flame.scale.set(scaleX,scaleY,scaleZ);flame.renderOrder=4;
  flame.userData={baseX:x,baseY:y,baseZ:z,baseScaleX:scaleX,baseScaleY:scaleY,baseScaleZ:scaleZ,baseRotation:0,phase,baseOpacity:opacity};
  if(glow)flameGlowAnchors.push(flame);
  return flame;
}
function addColumnCandleFlames(group,columns,phaseOffset=0){
  if(!group||!Array.isArray(columns)||!columns.length)return;
  const geometry=createAltarFlameGeometry(),material=new THREE.MeshBasicMaterial({color:0xffbd5a,transparent:true,opacity:0.88,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const bronze=new THREE.MeshStandardMaterial({color:0x55432e,metalness:0.66,roughness:0.42});
  const bracket=new THREE.InstancedMesh(new THREE.BoxGeometry(0.68,0.13,0.16),bronze,columns.length*4);
  const stem=new THREE.InstancedMesh(new THREE.BoxGeometry(0.13,0.52,0.13),bronze,columns.length*4);
  const transform=new THREE.Object3D(),particleSites=[];let mountIndex=0;
  columns.forEach((column,columnIndex)=>{
    for(let side=0;side<4;side++){
      const angle=side*Math.PI/2+Math.PI/4;
      const x=column.x+Math.cos(angle)*column.radius,z=column.z+Math.sin(angle)*column.radius,y=column.floorY+4.82;
      particleSites.push({x,y,z,phase:phaseOffset+columnIndex*0.71+side*0.43});
      transform.position.set(x,y-0.16,z);transform.rotation.set(0,angle,0);transform.scale.set(1,1,1);transform.updateMatrix();bracket.setMatrixAt(mountIndex,transform.matrix);
      transform.position.set(x,y-0.31,z);transform.updateMatrix();stem.setMatrixAt(mountIndex,transform.matrix);
      const flame=createCandleFlameMesh(geometry,{x,y,z,scaleX:0.16,scaleY:0.34,scaleZ:0.16,phase:phaseOffset+columnIndex*0.71+side*0.43,material});
      altarFireRefs.push(flame);group.add(flame);
      mountIndex++;
    }
  });
  bracket.instanceMatrix.needsUpdate=true;stem.instanceMatrix.needsUpdate=true;
  bracket.castShadow=false;bracket.receiveShadow=false;stem.castShadow=false;stem.receiveShadow=false;group.add(bracket,stem);
  addTorchAtmosphereParticles(group,particleSites,phaseOffset);
}
function addTorchAtmosphereParticles(group,sites,phaseOffset=0){
  // Искры и дым отключены для снижения числа draw calls и обновлений матриц.
}
function addRoomFlameGlowLights(group,rooms){
  if(!group||!Array.isArray(rooms))return;
  rooms.forEach((room,index)=>{
    const light=new THREE.PointLight(0xdd9933,2.8,ROOM_WORLD_SIZE*1.4,1);
    light.position.set(room.roomX+ROOM_WORLD_SIZE/2,room.floorY+4.9,room.roomZ+ROOM_WORLD_SIZE/2);
    light.userData.baseIntensity=2.8;light.userData.flickerPhase=room.roomX*1.7+room.roomZ*0.8+index*0.37;
    light.castShadow=false;registerGraphicsPointLight(light);group.add(light);
    roomFlameGlowRefs.push(light);
  });
}
function updateAltarFire(time){
  if(!altarFireRefs.length&&!roomFlameGlowRefs.length&&!torchParticleSystems.length&&!flameGlowAnchors.length)return;
  if(flameGlowAnchors.length){
    if(!flameGlowLightSlots.length&&typeof scene!=='undefined'&&scene){
      for(let index=0;index<4;index++){
        const light=new THREE.PointLight(0xdd9933,0,18,2);light.castShadow=false;light.visible=false;
        light.userData={targetAnchor:null,targetPosition:new THREE.Vector3(),flickerPhase:index,initialized:false};
        registerGraphicsPointLight(light);scene.add(light);flameGlowLightSlots.push(light);
      }
    }
    const sourcePosition=typeof hunter!=='undefined'&&hunter?hunter.position:null;
    if(flameGlowLastSelectionTime===null||time-flameGlowLastSelectionTime>=0.08){
      flameGlowLastSelectionTime=time;
      for(let index=0;index<4;index++){flameGlowNearest[index]=null;flameGlowNearestDistances[index]=Infinity;}
      flameGlowAnchors.forEach(flame=>{
        if(!flame||!flame.parent)return;
        let distance=0;
        if(sourcePosition){flame.getWorldPosition(_flameGlowWorldPosition);distance=_flameGlowWorldPosition.distanceToSquared(sourcePosition);}
        for(let index=0;index<4;index++){
          if(distance>=flameGlowNearestDistances[index])continue;
          for(let shift=3;shift>index;shift--){flameGlowNearest[shift]=flameGlowNearest[shift-1];flameGlowNearestDistances[shift]=flameGlowNearestDistances[shift-1];}
          flameGlowNearest[index]=flame;flameGlowNearestDistances[index]=distance;break;
        }
      });
    }
    flameGlowLightSlots.forEach((light,index)=>{
      const entry=flameGlowNearest[index];
      const data=light.userData;
      if(entry){
        entry.getWorldPosition(_flameGlowWorldPosition);data.targetPosition.copy(_flameGlowWorldPosition);data.targetPosition.y+=0.25;
        light.position.copy(data.targetPosition);data.initialized=true;
        data.targetAnchor=entry;data.flickerPhase=entry.userData.phase||index;
      }else data.targetAnchor=null;
      const level=Math.max(0,Math.min(200,Number(flameGlowBoost)||0)),scale=level/50;
      const targetIntensity=data.targetAnchor?(2.8+Math.sin(time*8+(data.flickerPhase||index))*0.85)*scale:0;
      light.intensity=targetIntensity>0?targetIntensity:0;
      light.visible=!!data.targetAnchor&&light.intensity>0.01;
    });
  }
  altarFireRefs.forEach(flame=>{
    const data=flame.userData,phase=data.phase;
    const pulse=0.92+Math.sin(time*8.5+phase)*0.1+Math.sin(time*17.3+phase*0.63)*0.055;
    flame.scale.set(data.baseScaleX*(1+Math.sin(time*7.8+phase)*0.055),data.baseScaleY*pulse,data.baseScaleZ*(1+Math.sin(time*11.2+phase)*0.07));
    flame.position.set(data.baseX+Math.sin(time*4.8+phase)*0.045,data.baseY+Math.sin(time*12+phase)*0.025,data.baseZ+Math.cos(time*4.1+phase)*0.035);
    flame.rotation.z=data.baseRotation+Math.sin(time*6.2+phase)*0.095;
    if(flame.material&&data.baseOpacity!==undefined)flame.material.opacity=data.baseOpacity*(0.86+Math.sin(time*13.1+phase)*0.1+Math.sin(time*21+phase)*0.04);
  });
  altarEmberRefs.forEach(ember=>{
    const data=ember.userData,p=(time*data.speed+data.phase)%1;
    ember.position.set(data.baseX+Math.sin(time*4+data.phase)*0.11,data.baseY+p*data.rise,data.baseZ+Math.cos(time*3.2+data.phase)*0.08);
    ember.material.opacity=(1-p)*(data.baseOpacity===undefined?0.76:data.baseOpacity);ember.scale.setScalar(data.baseSize*(1-p*0.38));
  });
  if(roomFlameGlowRefs.length){
    roomFlameGlowRefs=roomFlameGlowRefs.filter(light=>light&&light.parent);
    roomFlameGlowRefs.forEach(light=>{
      const data=light.userData,phase=data.flickerPhase||0;
      const level=Math.max(0,Math.min(200,Number(flameGlowBoost)||0)),scale=level/50;
      light.intensity=data.baseIntensity*scale+Math.sin(time*8+phase)*0.85*scale;
    });
  }
  flameGlowLightSlots.forEach((light,index)=>{
    if(!light.userData.targetAnchor&&light.intensity<=0.01)light.visible=false;
  });
  if(altarFireLight){const flicker=0.9+Math.sin(time*9.1)*0.09+Math.sin(time*17.7+0.7)*0.06;altarFireLight.intensity=2.15*flicker;altarFireLight.position.y=altarFireLight.userData.baseY+Math.sin(time*7.2)*0.045;}
}

function splitSurfaceRegionAroundRect(region,bounds){
  const x0=Math.max(region.x0,bounds.minX),x1=Math.min(region.x1,bounds.maxX),z0=Math.max(region.z0,bounds.minZ),z1=Math.min(region.z1,bounds.maxZ);
  if(x0>=x1||z0>=z1)return [region];
  const pieces=[];
  if(z0>region.z0)pieces.push({x0:region.x0,x1:region.x1,z0:region.z0,z1:z0});
  if(z1<region.z1)pieces.push({x0:region.x0,x1:region.x1,z0:z1,z1:region.z1});
  if(x0>region.x0)pieces.push({x0:region.x0,x1,z0,z1});
  if(x1<region.x1)pieces.push({x0:x1,x1:region.x1,z0,z1});
  pieces.push({x0,x1,z0,z1,preserveCathedralEntry:true});
  return pieces;
}

function createCobblestoneFloor(width,ox,oz,depth=width,levelY=0,holes=[],ceiling=false,segmentSpacing=3){
  if(!scene) return;
  const surfaces=createSurfaceTextures();
  surfaces.floor.repeat.set(Math.max(1,width/4.5),Math.max(1,depth/4.5));
  surfaces.floorBump.repeat.set(Math.max(1,width/4.5),Math.max(1,depth/4.5));
  surfaces.floorNormal.repeat.copy(surfaces.floor.repeat);
  surfaces.floorRoughness.repeat.copy(surfaces.floor.repeat);
  let regions=[{x0:ox,x1:ox+width,z0:oz,z1:oz+depth}];
  holes.forEach(hole=>{
    const next=[];
    regions.forEach(region=>{
      const x0=Math.max(region.x0,hole.x0),x1=Math.min(region.x1,hole.x1),z0=Math.max(region.z0,hole.z0),z1=Math.min(region.z1,hole.z1);
      if(x0>=x1||z0>=z1){next.push(region);return;}
      if(z0>region.z0) next.push({x0:region.x0,x1:region.x1,z0:region.z0,z1:z0});
      if(z1<region.z1) next.push({x0:region.x0,x1:region.x1,z0:z1,z1:region.z1});
      if(x0>region.x0) next.push({x0:region.x0,x1:x0,z0:z0,z1:z1});
      if(x1<region.x1) next.push({x0:x1,x1:region.x1,z0:z0,z1:z1});
    });
    regions=next;
  });
  const preserveStartRoom=currentLocation===1&&((!ceiling&&Math.abs(levelY-FLOOR_LEVELS[0])<0.01)||(ceiling&&Math.abs(levelY-15.5)<0.01));
  if(preserveStartRoom){
    const startBounds={minX:stageBounds.minX,maxX:stageBounds.minX+ROOM_WORLD_SIZE,minZ:stageBounds.minZ,maxZ:stageBounds.minZ+ROOM_WORLD_SIZE};
    regions=regions.flatMap(region=>splitSurfaceRegionAroundRect(region,startBounds));
  }
  regions.forEach(r=>addCobblePatch(r.x1-r.x0,r.z1-r.z0,(r.x0+r.x1)/2,(r.z0+r.z1)/2,levelY,ceiling,segmentSpacing,r.preserveCathedralEntry?{preserveCathedralEntry:true}:null));
}

let roomWallUnitGeometry=null;
function addRoomWallBatch(boxes,roomBounds,floorY,locationIndex=currentLocation){
  if(!boxes.length) return;
  if(!roomWallUnitGeometry) roomWallUnitGeometry=new THREE.BoxGeometry(1,1,1);
  const p=roomWallUnitGeometry.attributes.position.array,n=roomWallUnitGeometry.attributes.normal.array,u=roomWallUnitGeometry.attributes.uv.array,idx=roomWallUnitGeometry.index.array;
  const positions=[],normals=[],uvs=[],indices=[];
  boxes.forEach(box=>{
    const width=box.maxX-box.minX,height=box.maxY-box.minY,depth=box.maxZ-box.minZ,base=positions.length/3;
    for(let i=0;i<p.length;i+=3) positions.push(p[i]*width+box.cx,p[i+1]*height+box.cy,p[i+2]*depth+box.cz);
    for(let i=0;i<n.length;i++) normals.push(n[i]);
    for(let i=0;i<u.length;i+=2){
      const normalX=n[(i/2)*3];
      const faceWidth=Math.abs(normalX)>0.5?box.maxZ-box.minZ:(box.maxX-box.minX);
      uvs.push(u[i]*Math.max(0.5,faceWidth/4.5),u[i+1]*Math.max(0.5,box.h/4.5));
    }
    for(let i=0;i<idx.length;i++) indices.push(base+idx[i]);
  });
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices); geometry.computeBoundingSphere();
  const tex=createSurfaceTextures(),palette=getLocationVisualPalette(locationIndex);
  const material=new THREE.MeshStandardMaterial({color:palette.wall,map:tex.wall,normalMap:tex.wallNormal,normalScale:new THREE.Vector2(0.62,0.62),roughnessMap:tex.wallRoughness,roughness:0.92,metalness:0.02});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.castShadow=true; mesh.receiveShadow=true;
  mesh.userData={isRoomBatch:true,colliders:boxes,cx:(roomBounds.minX+roomBounds.maxX)/2,cy:floorY+5.25,cz:(roomBounds.minZ+roomBounds.maxZ)/2,minX:roomBounds.minX,maxX:roomBounds.maxX,minZ:roomBounds.minZ,maxZ:roomBounds.maxZ,w:roomBounds.maxX-roomBounds.minX,h:10.5,d:roomBounds.maxZ-roomBounds.minZ,floorY};
  scene.add(mesh); wallMeshes.push(mesh); wallColliders.push(...boxes);
}

;

/* --- js/world/stairs.js --- */
function addWalkableStaircase(x,z,lowerY,upperY,run=28,width=4.8,style='stone',options={}){
  const rise=upperY-lowerY, count=Math.ceil(run/1.05), tread=run/count, stepRise=rise/count;
  const group=new THREE.Group();
  const isStone=style==='stone',isRope=style==='rope';
  const stairAxis=options.axis==='x'?'x':'z',stairRotation=stairAxis==='x'?Math.PI/2:0;
  const chapelMaps=options.chapelWall&&typeof getChapelTextureAssets==='function'?getChapelTextureAssets():null;
  const treadMaterial=new THREE.MeshStandardMaterial({color:isStone?(chapelMaps?0x55545b:0x27252a):(isRope?0x513a24:0x4d3020),map:chapelMaps?.wallDamaged,normalMap:chapelMaps?.wallDamagedNormal,roughnessMap:chapelMaps?.wallDamagedRoughness,roughness:isStone?0.94:0.82,bumpMap:createSurfaceTextures().wallBump,bumpScale:0.11});
  const edge=new THREE.MeshStandardMaterial({color:isStone?0x4a454b:(isRope?0x39281c:0x31231c),map:chapelMaps?.wall,roughness:0.9,metalness:isStone?0.05:0.02});
  const fenceMaterial=new THREE.MeshStandardMaterial({color:isStone?(chapelMaps?0x55545b:0x625e67):(isRope?0x59432e:0x68482f),map:chapelMaps?.wallDamaged,normalMap:chapelMaps?.wallDamagedNormal,roughnessMap:chapelMaps?.wallDamagedRoughness,roughness:0.94,metalness:isStone?0.03:0.02});
  if(isRope){
    const rungCount=Math.floor(run/1.15);
    const rungGeometry=new THREE.CylinderGeometry(0.12,0.12,width,8);
    for(let i=0;i<=rungCount;i++){
      const t=i/rungCount, rung=new THREE.Mesh(rungGeometry,treadMaterial);
      rung.rotation.z=Math.PI/2; rung.position.set(0,lowerY+t*rise,zOffset(t,run)); rung.castShadow=true; group.add(rung);
    }
    const ropeLength=Math.sqrt(run*run+rise*rise),ropeAngle=Math.atan2(run,rise);
    const ropeGeometry=new THREE.CylinderGeometry(0.075,0.075,ropeLength,8),anchorGeometry=new THREE.SphereGeometry(0.18,10,8);
    for(const side of [-1,1]){
      const rope=new THREE.Mesh(ropeGeometry,edge);
      rope.position.set(side*(width/2+0.1),(lowerY+upperY)/2,run/2);rope.rotation.x=ropeAngle;group.add(rope);
      const anchor=new THREE.Mesh(anchorGeometry,edge);
      anchor.position.set(side*(width/2+0.1),upperY,run);group.add(anchor);
      const railX=x+side*(width/2+0.1),railHalfWidth=0.18;
      wallColliders.push({minX:railX-railHalfWidth,maxX:railX+railHalfWidth,minY:lowerY,maxY:upperY+0.4,minZ:z-0.2,maxZ:z+run+0.2,cx:railX,cy:(lowerY+upperY)/2,cz:z+run/2,w:railHalfWidth*2,h:upperY-lowerY+0.4,d:run+0.4,floorY:lowerY,stairGuard:true,stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run});
    }
  } else {
    const boxGeometry=new THREE.BoxGeometry(1,1,1);
    for(let i=0;i<count;i++){
      const treadSlab=new THREE.Mesh(boxGeometry,treadMaterial);treadSlab.scale.set(width,0.2,Math.max(0.45,tread-0.08));
      treadSlab.position.set(0,lowerY+(i+1)*stepRise-0.1,(i+0.5)*tread);treadSlab.castShadow=true;treadSlab.receiveShadow=true;group.add(treadSlab);
      const riser=new THREE.Mesh(boxGeometry,edge);riser.scale.set(width,Math.max(0.2,stepRise-0.16),0.15);
      riser.position.set(0,lowerY+(i+0.5)*stepRise,i*tread);riser.castShadow=true;group.add(riser);
    }
    for(const side of [-1,1]){
      if(options.openSide===side)continue;
      const railX=x+side*(width/2+0.12),railHalfWidth=isStone?0.24:0.18;
      const box=stairAxis==='x'?{minX:x-0.2,maxX:x+run+0.2,minZ:railX-railHalfWidth,maxZ:railX+railHalfWidth,cx:x+run/2,cz:railX}:{minX:railX-railHalfWidth,maxX:railX+railHalfWidth,minZ:z-0.2,maxZ:z+run+0.2,cx:railX,cz:z+run/2};
      wallColliders.push({...box,minY:lowerY,maxY:upperY+1.4,cy:(lowerY+upperY)/2,w:stairAxis==='x'?run+0.4:railHalfWidth*2,h:upperY-lowerY+1.4,d:stairAxis==='x'?railHalfWidth*2:run+0.4,floorY:lowerY,stairGuard:true,stairAxis,stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run});
    }
  }
  addStairBodyColliders(x,z,lowerY,upperY,run,width,isRope,stairAxis);
  addStairSideFence(group,width,lowerY,upperY,run,fenceMaterial,options.openSide);
  if(options.upperPassageFenceLength>0)addStairUpperPassageFence(x,z+run,width,upperY,options.upperPassageFenceLength);
  else addStairLandingSideFence(group,x,z,width,upperY,run,fenceMaterial,options.openSide,stairAxis);
  group.position.set(x,0,z);group.rotation.y=stairRotation;scene.add(group);envObjects.push({mesh:group});
  stairs.push({x,z,lowerY,upperY,run,width,style,axis:stairAxis});
  return stairAxis==='x'?{x0:x-0.8,x1:x+run+0.8,z0:z-width/2-0.65,z1:z+width/2+0.65}:{x0:x-width/2-0.65,x1:x+width/2+0.65,z0:z-0.8,z1:z+run+0.8};
}

function getChapelExteriorBossStairSpec(ox,oz){
  const roomX=ox+(ROOM_COLS-1)*ROOM_WORLD_SIZE,wallZ=oz+STAGE_WORLD_DEPTH-cellSize;
  const lowerX=roomX+3,upperX=roomX+ROOM_WORLD_SIZE/2,stairOffsetFromWall=11.0;
  return {x:lowerX,z:wallZ+stairOffsetFromWall,lowerY:FLOOR_LEVELS[0],upperY:FLOOR_LEVELS[1],run:upperX-lowerX,width:5.2,style:'stone',axis:'x',openSide:1,chapelWall:true,lowerDoorX:lowerX,upperDoorX:upperX,wallZ};
}

function addWalkableSpiralStaircase(x,z,lowerY,upperY,radius=7.2,width=3.8,turns=1.22,options={}){
  const group=new THREE.Group(),count=72;
  // Нижний вход оставляем свободным, верхний участок поручня доводим до последней ступени.
  const endpointClearanceSteps=12;
  const stone=new THREE.MeshStandardMaterial({color:0x3b3940,roughness:0.92,metalness:0.08,bumpMap:createSurfaceTextures().wallBump,bumpScale:0.08});
  const edge=new THREE.MeshStandardMaterial({color:0x68636b,roughness:0.84,metalness:0.12});
  const points=[];
  for(let i=0;i<count;i++){
    const t=i/(count-1),angle=-Math.PI*0.5+turns*Math.PI*2*t;
    const px=Math.cos(angle)*radius,pz=Math.sin(angle)*radius,py=lowerY+(upperY-lowerY)*t;
    points.push({x:x+px,z:z+pz,y:py});
    const tread=new THREE.Mesh(new THREE.BoxGeometry(width,0.22,Math.max(0.8,radius*turns*Math.PI*2/count+0.18)),stone);
    tread.position.set(x+px,py-0.1,z+pz);tread.rotation.y=angle+Math.PI/2;tread.castShadow=true;tread.receiveShadow=true;group.add(tread);
    addStairBodyCollider(x,py-0.01,z+pz,width,0.24,Math.max(0.8,radius*turns*Math.PI*2/count+0.18),{stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairWidth:width,stairStepTopY:py,spiralRouteBody:true,stairRadius:radius});
  }
  const topLanding=options.topLanding;
  if(topLanding){
    const landingDx=topLanding.to.x-topLanding.from.x,landingDz=topLanding.to.z-topLanding.from.z;
    const landingDepth=Math.hypot(landingDx,landingDz),landingAngle=Math.atan2(landingDx,landingDz);
    const landingX=(topLanding.from.x+topLanding.to.x)/2,landingZ=(topLanding.from.z+topLanding.to.z)/2;
    const landing=new THREE.Mesh(new THREE.BoxGeometry(width,0.2,landingDepth),stone);
    landing.position.set(landingX,upperY-0.1,landingZ);landing.rotation.y=landingAngle;landing.castShadow=true;landing.receiveShadow=true;group.add(landing);
    addStairBodyCollider(landingX,upperY-0.1,landingZ,width,0.2,landingDepth,{stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairWidth:width,stairStepTopY:upperY,spiralRouteBody:true},landingAngle);
    points.push({x:landingX,z:landingZ,y:upperY});
  }
  const postGeometry=new THREE.BoxGeometry(0.22,2.35,0.22),railGeometry=new THREE.BoxGeometry(0.16,1,0.18);
  const addRailCollider=(start,end)=>{
    const thickness=0.18;
    const horizontalLength=Math.max(0.2,Math.hypot(end.x-start.x,end.z-start.z));
    const rotationY=Math.atan2(end.x-start.x,end.z-start.z)||1e-9;
    const minX=Math.min(start.x,end.x)-thickness,maxX=Math.max(start.x,end.x)+thickness;
    const minY=Math.min(start.y,end.y)-thickness,maxY=Math.max(start.y,end.y)+thickness;
    const minZ=Math.min(start.z,end.z)-thickness,maxZ=Math.max(start.z,end.z)+thickness;
    wallColliders.push({minX,maxX,minY,maxY,minZ,maxZ,cx:(start.x+end.x)/2,cy:(minY+maxY)/2,cz:(start.z+end.z)/2,w:thickness*2,h:maxY-minY,d:horizontalLength,rotationY,stairStepBody:true,floorY:Math.min(start.y,end.y),stairGuard:true,stairRailing:true,stairX:x,stairZ:z,stairRadius:radius,stairWidth:width,stairLowerY:lowerY,stairUpperY:upperY});
  };
  for(const side of [-1,1]){
    for(let i=0;i<count;i+=6){
      if(i<endpointClearanceSteps)continue;
      const p=points[i],angle=Math.atan2(p.z-z,p.x-x),px=p.x+Math.cos(angle)*side*(width/2+0.1),pz=p.z+Math.sin(angle)*side*(width/2+0.1);
      const post=new THREE.Mesh(postGeometry,edge);post.position.set(px,p.y+1.15,pz);post.castShadow=true;group.add(post);
      wallColliders.push({minX:px-0.16,maxX:px+0.16,minY:p.y,maxY:p.y+2.35,minZ:pz-0.16,maxZ:pz+0.16,cx:px,cy:p.y+1.15,cz:pz,w:0.32,h:2.35,d:0.32,floorY:p.y,stairGuard:true,stairRailing:true,stairX:x,stairZ:z,stairRadius:radius,stairWidth:width,stairLowerY:lowerY,stairUpperY:upperY});
    }
    for(let i=0;i<count-1;i+=2){
      if(i<endpointClearanceSteps)continue;
      const a=points[i],b=points[Math.min(count-1,i+2)],aa=Math.atan2(a.z-z,a.x-x),bb=Math.atan2(b.z-z,b.x-x);
      const start=new THREE.Vector3(a.x+Math.cos(aa)*side*(width/2+0.1),a.y+2.0,a.z+Math.sin(aa)*side*(width/2+0.1));
      const end=new THREE.Vector3(b.x+Math.cos(bb)*side*(width/2+0.1),b.y+2.0,b.z+Math.sin(bb)*side*(width/2+0.1));
      const dir=end.clone().sub(start),rail=new THREE.Mesh(railGeometry,edge);
      rail.position.copy(start).add(end).multiplyScalar(0.5);rail.scale.y=dir.length();rail.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());rail.castShadow=true;group.add(rail);
      addRailCollider(start,end);
    }
  }
  scene.add(group);envObjects.push({mesh:group});
  stairs.push({type:'spiral',x,z,lowerY,upperY,width,radius,turns,points,style:'stone'});
  return {x0:x-radius-width/2-1,x1:x+radius+width/2+1,z0:z-radius-width/2-1,z1:z+radius+width/2+1};
}

function getSpiralStairHeight(stair,x,z,currentY){
  let best=null,bestScore=Infinity;
  stair.points.forEach(point=>{
    const horizontal=Math.hypot(x-point.x,z-point.z);
    if(horizontal>stair.width/2+1.6)return;
    const score=horizontal+Math.abs(currentY-point.y)*0.22;
    if(score<bestScore){bestScore=score;best=point.y;}
  });
  return best;
}

function registerGeneratedDungeonStaircase(stair){
  const {x,z,lower_y:lowerY,upper_y:upperY,run,width}=stair;
  stairs.push({x,z,lowerY,upperY,run,width,style:'stone'});
  addStairBodyColliders(x,z,lowerY,upperY,run,width,false);
  for(const side of [-1,1]){
    const railX=x+side*(width/2+0.25),halfWidth=0.225;
    wallColliders.push({minX:railX-halfWidth,maxX:railX+halfWidth,minY:lowerY,maxY:upperY,
      minZ:z-0.2,maxZ:z+run+0.2,cx:railX,cy:(lowerY+upperY)/2,cz:z+run/2,
      w:halfWidth*2,h:upperY-lowerY,d:run+0.4,floorY:lowerY,stairGuard:true,
      stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run});
  }
}

function addStairBodyCollider(cx,cy,cz,width,height,depth,stairData={},rotationY=0){
  const cos=Math.abs(Math.cos(rotationY)),sin=Math.abs(Math.sin(rotationY));
  const halfX=(width*cos+depth*sin)/2,halfZ=(width*sin+depth*cos)/2;
  wallColliders.push({minX:cx-halfX,maxX:cx+halfX,minY:cy-height/2,maxY:cy+height/2,minZ:cz-halfZ,maxZ:cz+halfZ,
    cx,cy,cz,w:width,h:height,d:depth,rotationY,...stairData,stairStepBody:true});
}

function addStairBodyColliders(x,z,lowerY,upperY,run,width,isRope=false,axis='z'){
  const rise=upperY-lowerY,rotationY=axis==='x'?Math.PI/2:0,axisData={stairAxis:axis};
  if(isRope){
    const rungCount=Math.max(1,Math.floor(run/1.15));
    for(let i=0;i<=rungCount;i++){
      const t=i/rungCount,cy=lowerY+t*rise,cx=axis==='x'?x+t*run:x,cz=axis==='x'?z:z+t*run;
      addStairBodyCollider(cx,cy,cz,width,0.24,0.24,{...axisData,stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run,stairWidth:width,stairStepTopY:cy+0.12},rotationY);
    }
    return;
  }
  const count=Math.ceil(run/1.05),tread=run/count,stepRise=rise/count;
  for(let i=0;i<count;i++){
    const treadY=lowerY+(i+1)*stepRise-0.1,alongTread=axis==='x'?x+(i+0.5)*tread:z+(i+0.5)*tread;
    addStairBodyCollider(axis==='x'?alongTread:x,treadY,axis==='x'?z:alongTread,width,0.2,Math.max(0.45,tread-0.08),
      {...axisData,stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run,stairWidth:width,stairStepTopY:treadY+0.1},rotationY);
    const riserHeight=Math.max(0.2,stepRise-0.16),riserY=lowerY+(i+0.5)*stepRise,alongRiser=axis==='x'?x+i*tread:z+i*tread;
    addStairBodyCollider(axis==='x'?alongRiser:x,riserY,axis==='x'?z:alongRiser,width,riserHeight,0.15,
      {...axisData,stairX:x,stairZ:z,stairLowerY:lowerY,stairUpperY:upperY,stairRun:run,stairWidth:width,stairStepTopY:riserY+riserHeight/2},rotationY);
  }
}

function addStairUpperPassageFence(x,startZ,width,upperY,length){
  const group=new THREE.Group(),material=new THREE.MeshStandardMaterial({color:0x4b5860,roughness:0.48,metalness:0.78});
  const postHeight=2.4,sideOffset=width/2+0.14,postCount=Math.max(2,Math.ceil(length/3.5));
  const postGeometry=new THREE.BoxGeometry(0.2,postHeight,0.2),posts=new THREE.InstancedMesh(postGeometry,material,(postCount+1)*2),marker=new THREE.Object3D();
  let postIndex=0;
  for(const side of [-1,1])for(let i=0;i<=postCount;i++){
    const t=i/postCount;marker.position.set(side*sideOffset,upperY+postHeight/2,t*length);marker.rotation.set(0,0,0);marker.scale.set(1,1,1);marker.updateMatrix();posts.setMatrixAt(postIndex++,marker.matrix);
  }
  posts.instanceMatrix.needsUpdate=true;posts.name='stair-upper-metal-passage-fence-posts';posts.castShadow=true;posts.receiveShadow=true;posts.frustumCulled=false;group.add(posts);
  const railGeometry=new THREE.BoxGeometry(0.14,0.14,length),rails=new THREE.InstancedMesh(railGeometry,material,4);let railIndex=0;
  for(const side of [-1,1])for(const height of [upperY+postHeight*0.48,upperY+postHeight*0.96]){
    marker.position.set(side*sideOffset,height,length/2);marker.rotation.set(0,0,0);marker.scale.set(1,1,1);marker.updateMatrix();rails.setMatrixAt(railIndex++,marker.matrix);
  }
  rails.instanceMatrix.needsUpdate=true;rails.name='stair-upper-metal-passage-fence-rails';rails.castShadow=true;rails.receiveShadow=true;rails.frustumCulled=false;group.add(rails);
  group.position.set(x,0,startZ);scene.add(group);envObjects.push({mesh:group});
  for(const side of [-1,1]){
    const railX=x+side*sideOffset,halfWidth=0.14;
    wallColliders.push({minX:railX-halfWidth,maxX:railX+halfWidth,minY:upperY,maxY:upperY+postHeight,minZ:startZ,maxZ:startZ+length,
      cx:railX,cy:upperY+postHeight/2,cz:startZ+length/2,w:halfWidth*2,h:postHeight,d:length,floorY:upperY,stairUpperPassageFence:true});
  }
}

function addStairSideFence(group,width,lowerY,upperY,run,material,openSide=null){
  const rise=upperY-lowerY;
  const fenceHeight=3.8;
  const sideOffset=width/2+0.14;
  const postCount=Math.max(2,Math.ceil(run/3.5));
  const postGeometry=new THREE.BoxGeometry(0.24,fenceHeight,0.24);
  const sideCount=openSide===null?2:1,posts=new THREE.InstancedMesh(postGeometry,material,(postCount+1)*sideCount);
  const marker=new THREE.Object3D();
  let postIndex=0;
  for(const side of [-1,1])if(side!==openSide)for(let i=0;i<=postCount;i++){
    const t=i/postCount;
    marker.position.set(side*sideOffset,lowerY+rise*t+fenceHeight/2,run*t);
    marker.rotation.set(0,0,0);marker.scale.set(1,1,1);marker.updateMatrix();
    posts.setMatrixAt(postIndex++,marker.matrix);
  }
  posts.instanceMatrix.needsUpdate=true;posts.name='stair-waist-fence-posts';
  posts.castShadow=true;posts.receiveShadow=true;posts.frustumCulled=false;group.add(posts);

  const railLength=Math.sqrt(run*run+rise*rise),railAngle=Math.atan2(run,rise);
  const railGeometry=new THREE.BoxGeometry(0.18,railLength,0.24);
  const rails=new THREE.InstancedMesh(railGeometry,material,sideCount*2);
  let railIndex=0;
  for(const side of [-1,1])if(side!==openSide)for(const heightRatio of [0.5,0.98]){
    marker.position.set(side*sideOffset,lowerY+rise/2+fenceHeight*heightRatio,run/2);
    marker.rotation.set(railAngle,0,0);marker.scale.set(1,1,1);marker.updateMatrix();
    rails.setMatrixAt(railIndex++,marker.matrix);
  }
  rails.instanceMatrix.needsUpdate=true;rails.name='stair-waist-fence-rails';
  rails.castShadow=true;rails.receiveShadow=true;rails.frustumCulled=false;group.add(rails);
}

function addStairLandingSideFence(group,x,z,width,upperY,run,material,openSide=null,axis='z'){
  const landingDepth=3.5,fenceHeight=3.8,sideOffset=width/2+0.14;
  const marker=new THREE.Object3D();
  const postGeometry=new THREE.BoxGeometry(0.24,fenceHeight,0.24);
  const sideCount=openSide===null?2:1,posts=new THREE.InstancedMesh(postGeometry,material,sideCount);
  let postIndex=0;
  for(const side of [-1,1])if(side!==openSide){
    marker.position.set(side*sideOffset,upperY+fenceHeight/2,run+landingDepth);
    marker.rotation.set(0,0,0);marker.scale.set(1,1,1);marker.updateMatrix();
    posts.setMatrixAt(postIndex++,marker.matrix);
  }
  posts.instanceMatrix.needsUpdate=true;posts.name='stair-landing-fence-posts';
  posts.castShadow=true;posts.receiveShadow=true;posts.frustumCulled=false;group.add(posts);

  const railGeometry=new THREE.BoxGeometry(0.24,0.18,landingDepth);
  const rails=new THREE.InstancedMesh(railGeometry,material,sideCount*2);
  let railIndex=0;
  for(const side of [-1,1])if(side!==openSide)for(const heightRatio of [0.5,0.98]){
    marker.position.set(side*sideOffset,upperY+fenceHeight*heightRatio,run+landingDepth/2);
    marker.rotation.set(0,0,0);marker.scale.set(1,1,1);marker.updateMatrix();
    rails.setMatrixAt(railIndex++,marker.matrix);
  }
  rails.instanceMatrix.needsUpdate=true;rails.name='stair-landing-fence-rails';
  rails.castShadow=true;rails.receiveShadow=true;rails.frustumCulled=false;group.add(rails);

  const halfWidth=0.18;
  for(const side of [-1,1])if(side!==openSide){
    if(axis==='x'){
      const railZ=z-side*sideOffset,minX=x+run-0.12,maxX=x+run+landingDepth+0.12;
      wallColliders.push({minX,maxX,minY:upperY,maxY:upperY+fenceHeight,minZ:railZ-halfWidth,maxZ:railZ+halfWidth,
        cx:(minX+maxX)/2,cy:upperY+fenceHeight/2,cz:railZ,w:maxX-minX,h:fenceHeight,d:halfWidth*2,floorY:upperY,stairLandingFence:true});
    }else{
      const railX=x+side*sideOffset,minZ=z+run-0.12,maxZ=z+run+landingDepth+0.12;
      wallColliders.push({minX:railX-halfWidth,maxX:railX+halfWidth,minY:upperY,maxY:upperY+fenceHeight,
        minZ,maxZ,cx:railX,cy:upperY+fenceHeight/2,cz:(minZ+maxZ)/2,
        w:halfWidth*2,h:fenceHeight,d:maxZ-minZ,floorY:upperY,stairLandingFence:true});
    }
  }
}

function zOffset(t,run){return t*run;}

;

/* --- js/world/generation/random.js --- */
function seededRandom(seed){
  let state=(seed>>>0)||1;
  return ()=>{state=(state*1664525+1013904223)>>>0; return state/4294967296;};
}

function carveMazeRoute(grid,edge){
  const last=grid.length-1,mid=Math.floor(last/2),open=(x,y)=>{grid[y][x]=0;};
  if(edge==='west'||edge==='east'){
    const x=edge==='west'?0:last,doorRow=Math.max(1,mid-2),innerX=edge==='west'?mid-1:mid+1;
    for(let xx=Math.min(x,innerX);xx<=Math.max(x,innerX);xx++)open(xx,doorRow);
    for(let yy=doorRow;yy<=mid;yy++)open(innerX,yy);
  } else {
    const y=edge==='north'?0:last,doorCol=Math.min(last-1,mid+2),innerY=edge==='north'?mid-1:mid+1;
    for(let yy=Math.min(y,innerY);yy<=Math.max(y,innerY);yy++)open(doorCol,yy);
    for(let xx=doorCol;xx>=mid;xx--)open(xx,innerY);
  }
}

;

/* --- js/world/chapel.js --- */
function makeLancetShape(width,height){
  const half=width/2,shape=new THREE.Shape();
  shape.moveTo(-half,0);shape.lineTo(half,0);shape.lineTo(half,height*0.62);
  shape.quadraticCurveTo(half,height*0.82,0,height);
  shape.quadraticCurveTo(-half,height*0.82,-half,height*0.62);shape.closePath();
  return shape;
}

let chapelTextureAssets=null;
let chapelReferenceWindowLoadToken=0;
function getChapelTextureAssets(){
  if(chapelTextureAssets) return chapelTextureAssets;
  const loader=new THREE.TextureLoader();
  const load=(file,repeatX=1,repeatY=1,isColor=false)=>{
    const texture=loader.load(assetUrl(GameAssets.textures.chapelDirectory+file),undefined,undefined,error=>console.warn('[BB] Не удалось загрузить текстуру часовни:',file,error));
    texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(repeatX,repeatY);
    texture.anisotropy=renderer?Math.min(8,renderer.capabilities.getMaxAnisotropy()):1;
    if(isColor&&THREE.sRGBEncoding!==undefined) texture.encoding=THREE.sRGBEncoding;
    return texture;
  };
  chapelTextureAssets={
    wall:load('wall-albedo.webp',1,1,true),
    wallDamaged:load('wall-damaged-albedo.webp',1,1,true),
    wallDamagedNormal:load('wall-damaged-normal.webp',1,1),
    wallDamagedRoughness:load('wall-damaged-roughness.webp',1,1),
    floor:load('floor-albedo.webp',6,6,true),
    floorNormal:load('floor-normal.webp',6,6),
    floorRoughness:load('floor-roughness.webp',6,6),
    floorRubble:load('floor-rubble-albedo.webp',1,1,true),
    floorRubbleNormal:load('floor-rubble-normal.webp',1,1),
    floorRubbleRoughness:load('floor-rubble-roughness.webp',1,1),
    glass:load('stained-glass.webp',1,1,true)
  };
  return chapelTextureAssets;
}

let chapelWindowRayTexture=null;
function getChapelWindowRayTexture(){
  if(chapelWindowRayTexture)return chapelWindowRayTexture;
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
  const context=canvas.getContext('2d');
  const lengthFade=context.createLinearGradient(0,0,0,512);
  lengthFade.addColorStop(0,'rgba(255,255,255,0.18)');lengthFade.addColorStop(0.32,'rgba(255,255,255,0.22)');
  lengthFade.addColorStop(0.78,'rgba(255,255,255,0.11)');lengthFade.addColorStop(1,'rgba(255,255,255,0.02)');
  context.fillStyle=lengthFade;context.fillRect(0,0,256,512);context.globalCompositeOperation='destination-in';
  const edgeFade=context.createLinearGradient(0,0,256,0);
  edgeFade.addColorStop(0,'rgba(255,255,255,0)');edgeFade.addColorStop(0.18,'rgba(255,255,255,0.55)');
  edgeFade.addColorStop(0.5,'rgba(255,255,255,0.88)');edgeFade.addColorStop(0.82,'rgba(255,255,255,0.55)');edgeFade.addColorStop(1,'rgba(255,255,255,0)');
  context.fillStyle=edgeFade;context.fillRect(0,0,256,512);context.globalCompositeOperation='source-over';
  chapelWindowRayTexture=new THREE.CanvasTexture(canvas);
  chapelWindowRayTexture.wrapS=THREE.ClampToEdgeWrapping;chapelWindowRayTexture.wrapT=THREE.ClampToEdgeWrapping;
  chapelWindowRayTexture.minFilter=THREE.LinearFilter;chapelWindowRayTexture.magFilter=THREE.LinearFilter;chapelWindowRayTexture.generateMipmaps=false;
  if(THREE.sRGBEncoding!==undefined)chapelWindowRayTexture.encoding=THREE.sRGBEncoding;
  return chapelWindowRayTexture;
}

function createChapelMoonBreachGeometry(boxes){
  const unit=new THREE.BoxGeometry(1,1,1),p=unit.attributes.position.array,n=unit.attributes.normal.array,u=unit.attributes.uv.array,idx=unit.index.array;
  const positions=[],normals=[],uvs=[],indices=[];
  boxes.forEach(box=>{
    const width=box.maxX-box.minX,height=box.maxY-box.minY,depth=box.maxZ-box.minZ,cx=(box.minX+box.maxX)/2,cy=(box.minY+box.maxY)/2,cz=(box.minZ+box.maxZ)/2,base=positions.length/3;
    for(let i=0;i<p.length;i+=3)positions.push(p[i]*width+cx,p[i+1]*height+cy,p[i+2]*depth+cz);
    for(let i=0;i<n.length;i++)normals.push(n[i]);
    for(let i=0;i<u.length;i+=2){
      const faceWidth=Math.abs(n[(i/2)*3])>0.5?depth:width;
      uvs.push(u[i]*Math.max(0.5,faceWidth/4.5),u[i+1]*Math.max(0.5,height/4.5));
    }
    for(let i=0;i<idx.length;i++)indices.push(base+idx[i]);
  });
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);geometry.computeBoundingSphere();unit.dispose();
  return geometry;
}

function addChapelMoonBreachBarrier(group,room,floorY,material){
  const gap=getChapelMoonGap(room.roomX),width=gap.end-gap.start,depth=0.72,boxes=[];
  const addBox=(minX,maxX,bottom,top)=>{
    const minY=floorY+bottom,maxY=floorY+top,minZ=room.roomZ-depth/2,maxZ=room.roomZ+depth/2;
    boxes.push({minX,maxX,minY,maxY,minZ,maxZ,cx:(minX+maxX)/2,cy:(minY+maxY)/2,cz:room.roomZ,w:maxX-minX,h:maxY-minY,d:depth,floorY,isChapelMoonBreach:true});
  };
  addBox(gap.start,gap.end,0,CHAPEL_MOON_GAP_GUARD_BOTTOM);
  for(let slice=0;slice<CHAPEL_MOON_GAP_BOTTOMS.length;slice++){
    const x0=gap.start+width*CHAPEL_MOON_GAP_CUTS[slice],x1=gap.start+width*CHAPEL_MOON_GAP_CUTS[slice+1];
    addBox(x0,x1,CHAPEL_MOON_GAP_GUARD_BOTTOM,CHAPEL_MOON_GAP_BOTTOMS[slice]);
  }
  const mesh=new THREE.Mesh(createChapelMoonBreachGeometry(boxes),material);
  mesh.name='chapel-moon-breach-barrier';mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={isChapelMoonBreach:true,colliders:boxes};
  group.add(mesh);wallColliders.push(...boxes);
  return {mesh,colliders:boxes};
}

function addChapelMoonBreachRubble(group,breach){
  if(!group||!breach||breach.rubbleAdded)return;
  const random=seededRandom(0x6d6f6f6e),transform=new THREE.Object3D();
  const blocks=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),breach.stoneMaterial,20);
  for(let i=0;i<14;i++){
    const side=i%2===0?-1:1,width=0.32+random()*0.48,height=0.18+random()*0.28,depth=0.3+random()*0.48;
    const outside=i%4===0;
    transform.position.set(breach.centerX+side*(0.72+random()*0.88),breach.floorY+height/2,breach.wallZ+(outside?-1:1)*(0.55+random()*(outside?1.1:2.0)));
    transform.rotation.set((random()-0.5)*0.32,random()*Math.PI*2,(random()-0.5)*0.28);
    transform.scale.set(width,height,depth);transform.updateMatrix();blocks.setMatrixAt(i,transform.matrix);
  }
  // Rough remnants along both lower corners; keep the central 1.2 m route unobstructed.
  for(let i=0;i<6;i++){
    const side=i<3?-1:1,width=0.16+random()*0.08,height=0.12+random()*0.19,depth=0.22+random()*0.2;
    transform.position.set(breach.centerX+side*(0.77+random()*0.04),breach.floorY+height/2,breach.wallZ+0.12+random()*0.28);
    transform.rotation.set((random()-0.5)*0.3,random()*Math.PI*2,(random()-0.5)*0.24);
    transform.scale.set(width,height,depth);transform.updateMatrix();blocks.setMatrixAt(14+i,transform.matrix);
  }
  blocks.name='chapel-moon-breach-floor-rubble-and-jagged-bottom-edge';blocks.instanceMatrix.needsUpdate=true;blocks.castShadow=true;blocks.receiveShadow=true;blocks.frustumCulled=false;
  const chips=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.34,0),breach.rubbleMaterial,20);
  for(let i=0;i<20;i++){
    const side=i%2===0?-1:1,size=0.24+random()*0.42,outside=i%5===0;
    transform.position.set(breach.centerX+side*(0.55+random()*1.15),breach.floorY+0.08+random()*0.1,breach.wallZ+(outside?-1:1)*(0.35+random()*2.35));
    transform.rotation.set(random()*Math.PI,random()*Math.PI,random()*Math.PI);transform.scale.set(size,0.55+random()*0.7,size*0.8);transform.updateMatrix();chips.setMatrixAt(i,transform.matrix);
  }
  chips.name='chapel-moon-breach-stone-chips';chips.instanceMatrix.needsUpdate=true;chips.castShadow=true;chips.receiveShadow=true;chips.frustumCulled=false;
  group.add(blocks,chips);breach.rubbleAdded=true;
}

function addChapelBossExitRubble(breach){
  if(!breach||breach.rubbleAdded)return;
  const random=seededRandom(0xb055e17),transform=new THREE.Object3D();
  const blocks=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),breach.stoneMaterial,14);
  for(let i=0;i<14;i++){
    const side=i%2?1:-1,height=0.16+random()*0.34,width=0.35+random()*0.58,depth=0.3+random()*0.5;
    transform.position.set(breach.centerX+side*(1.5+random()*1.15),breach.floorY+height/2,breach.wallZ+0.35+random()*1.6);
    transform.rotation.set((random()-0.5)*0.3,random()*Math.PI*2,(random()-0.5)*0.26);
    transform.scale.set(width,height,depth);transform.updateMatrix();blocks.setMatrixAt(i,transform.matrix);
  }
  const chips=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.34,0),breach.rubbleMaterial,18);
  for(let i=0;i<18;i++){
    const side=i%2?1:-1,size=0.2+random()*0.36;
    transform.position.set(breach.centerX+side*(0.95+random()*1.75),breach.floorY+0.08+random()*0.1,breach.wallZ+0.3+random()*2.1);
    transform.rotation.set(random()*Math.PI,random()*Math.PI,random()*Math.PI);transform.scale.set(size,0.5+random()*0.8,size*0.82);transform.updateMatrix();chips.setMatrixAt(i,transform.matrix);
  }
  blocks.name='chapel-boss-exit-masonry-rubble';blocks.instanceMatrix.needsUpdate=true;blocks.castShadow=true;blocks.receiveShadow=true;blocks.frustumCulled=false;
  chips.name='chapel-boss-exit-stone-chips';chips.instanceMatrix.needsUpdate=true;chips.castShadow=true;chips.receiveShadow=true;chips.frustumCulled=false;
  breach.group.add(blocks,chips);breach.rubbleAdded=true;
}

function buildChapelBossExitBreach(room){
  if(!room||!scene)return null;
  const maps=getChapelTextureAssets(),group=new THREE.Group(),centerX=room.roomX+ROOM_WORLD_SIZE/2,wallZ=room.roomZ+ROOM_WORLD_SIZE-cellSize;
  const halfWidth=2.4,depth=0.72,baseTop=5.15,topHeights=[6.1,7.15,6.65,7.4,6.55,7.05],boxes=[];
  const addBox=(minX,maxX,bottom,top)=>{
    const minY=room.floorY+bottom,maxY=room.floorY+top,minZ=wallZ-depth/2,maxZ=wallZ+depth/2;
    boxes.push({minX,maxX,minY,maxY,minZ,maxZ,cx:(minX+maxX)/2,cy:(minY+maxY)/2,cz:wallZ,w:maxX-minX,h:maxY-minY,d:depth,floorY:room.floorY,isChapelBossExitBreach:true});
  };
  addBox(centerX-halfWidth,centerX+halfWidth,0,baseTop);
  for(let i=0;i<topHeights.length;i++){
    const x0=centerX-halfWidth+(2*halfWidth)*i/topHeights.length,x1=centerX-halfWidth+(2*halfWidth)*(i+1)/topHeights.length;
    addBox(x0,x1,baseTop,topHeights[i]);
  }
  const breach={group,mesh:null,colliders:[],centerX,wallZ,floorY:room.floorY,stoneMaterial:maps.wallDamaged,rubbleMaterial:maps.wall,rubbleAdded:false};
  group.userData.isChapelBossExitBreach=true;group.userData.chapelBossExitBreach=breach;
  if(campaignProgress.brokenSecrets[CHAPEL_BOSS_EXIT_BREACH_KEY])addChapelBossExitRubble(breach);
  else{
    const material=new THREE.MeshStandardMaterial({color:0x5c5e66,map:maps.wallDamaged,normalMap:maps.wallDamagedNormal,roughnessMap:maps.wallDamagedRoughness,roughness:0.97});
    const mesh=new THREE.Mesh(createChapelMoonBreachGeometry(boxes),material);
    mesh.name='chapel-boss-exit-breakable-masonry';mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={isChapelBossExitBreach:true,colliders:boxes};
    group.add(mesh);wallColliders.push(...boxes);breach.mesh=mesh;breach.colliders=boxes;
  }
  scene.add(group);envObjects.push({mesh:group});
  return breach;
}

function buildOedonChapelFoyer(room,floorY){
  if(!room||!scene) return;
  const group=new THREE.Group(),cx=room.roomX+ROOM_WORLD_SIZE/2,cz=room.roomZ+ROOM_WORLD_SIZE/2;
  const chapelMaps=getChapelTextureAssets();
  const surfaces=createSurfaceTextures();
  const stone=new THREE.MeshStandardMaterial({color:0x5c5e66,map:chapelMaps.wall,normalMap:surfaces.wallNormal,normalScale:new THREE.Vector2(0.48,0.48),roughnessMap:surfaces.wallRoughness,roughness:0.97});
  const darkStone=new THREE.MeshStandardMaterial({color:0x2e3038,map:chapelMaps.wall,normalMap:surfaces.wallNormal,normalScale:new THREE.Vector2(0.42,0.42),roughnessMap:surfaces.wallRoughness,roughness:0.97,metalness:0.01});
  const brass=new THREE.MeshStandardMaterial({color:0x463d34,roughness:0.84,metalness:0.28});
  const stainedGlass=new THREE.MeshBasicMaterial({color:0xffffff,map:chapelMaps.glass,side:THREE.DoubleSide,toneMapped:false});
  const makeBox=(w,h,d,material,x,y,z)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;};
  const makeBeam=(a,b,width,depth,material)=>{
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),direction=end.clone().sub(start);
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,direction.length(),depth),material);
    mesh.position.copy(start.add(end).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
    mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
  };
  const addBrokenFloor=()=>{
    const random=seededRandom(0x0ed04),clusters=[[cx-19,cz-15,3.35,2.55],[cx+19,cz-14.5,3.1,2.3],[cx-19.5,cz+15,3.35,2.5],[cx+18.5,cz+15.5,3.05,2.45]];
    const brokenSurface=new THREE.MeshStandardMaterial({color:0xffffff,map:chapelMaps.floorRubble,normalMap:chapelMaps.floorRubbleNormal,normalScale:new THREE.Vector2(0.82,0.82),roughnessMap:chapelMaps.floorRubbleRoughness,roughness:0.96,metalness:0.01,side:THREE.DoubleSide});
    const makeShape=(radiusX,radiusZ,points)=>{
      const shape=new THREE.Shape();
      for(let i=0;i<points;i++){
        const angle=i/points*Math.PI*2+(random()-0.5)*0.2,scale=0.58+random()*0.58;
        const px=Math.cos(angle)*radiusX*scale,pz=Math.sin(angle)*radiusZ*scale;
        if(i===0)shape.moveTo(px,pz);else shape.lineTo(px,pz);
      }
      shape.closePath();return shape;
    };
    const mapShapeUvs=(geometry,rx,rz)=>{
      const positions=geometry.getAttribute('position'),uvs=geometry.getAttribute('uv'),angle=random()*Math.PI*2,cos=Math.cos(angle),sin=Math.sin(angle),offsetU=random(),offsetV=random();
      for(let i=0;i<uvs.count;i++){
        const px=positions.getX(i)/(rx*2),py=positions.getY(i)/(rz*2);
        uvs.setXY(i,0.5+cos*px-sin*py+offsetU,0.5+sin*px+cos*py+offsetV);
      }
      uvs.needsUpdate=true;
    };
    const shardShape=new THREE.Shape();
    shardShape.moveTo(-0.55,-0.34);shardShape.lineTo(-0.18,-0.54);shardShape.lineTo(0.39,-0.43);shardShape.lineTo(0.58,-0.04);
    shardShape.lineTo(0.28,0.46);shardShape.lineTo(-0.14,0.52);shardShape.lineTo(-0.52,0.22);shardShape.closePath();
    const shardGeometry=new THREE.ExtrudeGeometry(shardShape,{depth:0.2,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:0.025,bevelThickness:0.018});
    shardGeometry.rotateX(-Math.PI/2);
    const chipGeometry=new THREE.IcosahedronGeometry(0.2,0);
    const shards=new THREE.InstancedMesh(shardGeometry,brokenSurface,clusters.length*12);
    const chips=new THREE.InstancedMesh(chipGeometry,brokenSurface,clusters.length*24);
    const transform=new THREE.Object3D();let shardIndex=0,chipIndex=0;
    clusters.forEach(([px,pz,rx,rz])=>{
      const damageGeometry=new THREE.ShapeGeometry(makeShape(rx,rz,15),1);mapShapeUvs(damageGeometry,rx,rz);damageGeometry.rotateX(-Math.PI/2);
      const damage=new THREE.Mesh(damageGeometry,brokenSurface);damage.position.set(px,floorY+0.028,pz);damage.receiveShadow=true;group.add(damage);
      for(let i=0;i<12;i++){
        const angle=random()*Math.PI*2,dist=0.72+random()*0.72,stretch=0.62+random()*0.6;
        transform.position.set(px+Math.cos(angle)*rx*dist,floorY+0.035+random()*0.08,pz+Math.sin(angle)*rz*dist);
        transform.rotation.set((random()-0.5)*0.38,random()*Math.PI*2,(random()-0.5)*0.3);
        transform.scale.set(stretch,0.55+random()*1.15,0.45+random()*0.72);transform.updateMatrix();shards.setMatrixAt(shardIndex++,transform.matrix);
      }
      for(let i=0;i<24;i++){
        const angle=random()*Math.PI*2,dist=Math.sqrt(random())*0.92;
        transform.position.set(px+Math.cos(angle)*rx*dist,floorY+0.045+random()*0.13,pz+Math.sin(angle)*rz*dist);
        transform.rotation.set(random()*Math.PI,random()*Math.PI,random()*Math.PI);
        transform.scale.set(0.35+random()*0.9,0.3+random()*0.72,0.35+random()*0.88);transform.updateMatrix();chips.setMatrixAt(chipIndex++,transform.matrix);
      }
    });
    shards.count=shardIndex;chips.count=chipIndex;shards.instanceMatrix.needsUpdate=true;chips.instanceMatrix.needsUpdate=true;
    shards.castShadow=false;shards.receiveShadow=true;chips.castShadow=false;chips.receiveShadow=true;
    group.add(shards,chips);
  };

  const chapelWall=wallMeshes.find(wall=>wall.userData&&wall.userData.isRoomBatch&&Math.abs(wall.userData.minX-room.roomX)<0.01&&Math.abs(wall.userData.minZ-room.roomZ)<0.01&&Math.abs(wall.userData.floorY-floorY)<0.01);
  if(chapelWall){
    chapelWall.material.map=chapelMaps.wallDamaged;chapelWall.material.normalMap=chapelMaps.wallDamagedNormal;chapelWall.material.roughnessMap=chapelMaps.wallDamagedRoughness;
    chapelWall.material.normalScale.set(0.62,0.62);chapelWall.material.color.setHex(0x5c5e66);chapelWall.material.roughness=0.97;chapelWall.material.metalness=0;
    chapelWall.material.needsUpdate=true;
  }
  const floorWash=new THREE.Mesh(new THREE.PlaneGeometry(cellSize*mazeSize,cellSize*mazeSize),new THREE.MeshStandardMaterial({color:0x8f9299,map:chapelMaps.floor,normalMap:chapelMaps.floorNormal,normalScale:new THREE.Vector2(0.72,0.72),roughnessMap:chapelMaps.floorRoughness,roughness:0.95,metalness:0.01}));
  floorWash.rotation.x=-Math.PI/2;floorWash.position.set(cx,floorY+0.018,cz);floorWash.receiveShadow=true;group.add(floorWash);addBrokenFloor();
  const medallionGeometry=new THREE.CircleGeometry(5.06,64),medallionUv=medallionGeometry.getAttribute('uv');
  for(let i=0;i<medallionUv.count;i++){medallionUv.setXY(i,0.5+(medallionUv.getX(i)-0.5)*0.2,0.5+(medallionUv.getY(i)-0.5)*0.2);}
  medallionUv.needsUpdate=true;
  const medallion=new THREE.Mesh(medallionGeometry,new THREE.MeshStandardMaterial({color:0x858890,map:chapelMaps.floor,normalMap:chapelMaps.floorNormal,normalScale:new THREE.Vector2(0.64,0.64),roughnessMap:chapelMaps.floorRoughness,roughness:0.97,metalness:0.01}));
  medallion.rotation.x=-Math.PI/2;medallion.position.set(cx,floorY+0.023,cz);medallion.receiveShadow=true;group.add(medallion);
  const medallionRim=new THREE.Mesh(new THREE.RingGeometry(4.84,5.06,64),new THREE.MeshStandardMaterial({color:0x4b4c52,roughness:0.98,metalness:0.01,side:THREE.DoubleSide}));
  medallionRim.rotation.x=-Math.PI/2;medallionRim.position.set(cx,floorY+0.045,cz);group.add(medallionRim);

  const columnXs=[room.roomX+6.5,room.roomX+ROOM_WORLD_SIZE-6.5],columnZs=[room.roomZ+9.5,cz,room.roomZ+ROOM_WORLD_SIZE-9.5];
  const springY=floorY+10.0,vaultY=floorY+14.35;
  const addPointedRib=(left,peak,right,radius=0.18)=>{
    const apex=new THREE.Vector3(...peak);
    [left,right].forEach(startValues=>{
      const start=new THREE.Vector3(...startValues),control=start.clone().lerp(apex,0.62);control.y=apex.y-1.15;
      const curve=new THREE.QuadraticBezierCurve3(start,control,apex);
      const rib=new THREE.Mesh(new THREE.TubeGeometry(curve,28,radius,8,false),stone);
      rib.castShadow=true;rib.receiveShadow=true;group.add(rib);
    });
  };
  columnZs.forEach(z=>addPointedRib([columnXs[0],springY,z],[cx,vaultY,z],[columnXs[1],springY,z],0.22));
  columnXs.forEach(x=>addPointedRib([x,springY,columnZs[0]],[x,vaultY,cz],[x,springY,columnZs[2]],0.19));
  const columnAccentGeometry=new THREE.TorusGeometry(0.72,0.045,7,18);
  const fluteGeometry=new THREE.CylinderGeometry(0.045,0.045,7.9,6);
  const columnFlutes=new THREE.InstancedMesh(fluteGeometry,darkStone,columnXs.length*columnZs.length*8),fluteTransform=new THREE.Object3D();
  let fluteIndex=0;
  const chapelColumnCandleSites=[];
  columnXs.forEach(x=>columnZs.forEach(z=>{
    makeBox(1.9,0.48,1.9,darkStone,x,floorY+0.24,z);
    const lower=new THREE.Mesh(new THREE.CylinderGeometry(0.86,0.98,0.38,16),stone);lower.position.set(x,floorY+0.68,z);lower.castShadow=true;group.add(lower);
    const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.66,0.82,7.55,16),stone);shaft.position.set(x,floorY+4.64,z);shaft.castShadow=true;shaft.receiveShadow=true;group.add(shaft);
    const capital=new THREE.Mesh(new THREE.CylinderGeometry(0.98,0.72,0.64,16),darkStone);capital.position.set(x,floorY+8.86,z);capital.castShadow=true;group.add(capital);
    makeBox(1.72,0.32,1.72,stone,x,floorY+9.34,z);
    const capTop=new THREE.Mesh(new THREE.CylinderGeometry(1.08,0.92,0.26,16),darkStone);capTop.position.set(x,floorY+9.63,z);group.add(capTop);
    for(const y of [floorY+0.92,floorY+9.78]){
      const accent=new THREE.Mesh(columnAccentGeometry,brass);accent.rotation.x=Math.PI/2;accent.position.set(x,y,z);group.add(accent);
    }
    wallColliders.push({minX:x-1.02,maxX:x+1.02,minZ:z-1.02,maxZ:z+1.02,minY:floorY,maxY:floorY+10.1,cx:x,cy:floorY+5.05,cz:z,w:2.04,h:10.1,d:2.04,floorY});
    chapelColumnCandleSites.push({x,z,floorY,radius:1.02});
    for(let i=0;i<8;i++){
      const angle=i/8*Math.PI*2;
      fluteTransform.position.set(x+Math.cos(angle)*0.69,floorY+4.72,z+Math.sin(angle)*0.69);
      fluteTransform.updateMatrix();columnFlutes.setMatrixAt(fluteIndex++,fluteTransform.matrix);
    }
  }));
  columnFlutes.instanceMatrix.needsUpdate=true;columnFlutes.castShadow=true;columnFlutes.receiveShadow=true;group.add(columnFlutes);
  addColumnCandleFlames(group,chapelColumnCandleSites,1.2);

  const addDoorArch=(side,along)=>{
    const width=cellSize,height=8.9,plane=side==='east'?room.roomX+ROOM_WORLD_SIZE-0.24:room.roomZ+ROOM_WORLD_SIZE-0.24;
    const points=side==='east'
      ?[[plane,floorY+0.08,along-width/2],[plane,floorY+height*0.58,along-width*0.48],[plane,floorY+height,along],[plane,floorY+height*0.58,along+width*0.48],[plane,floorY+0.08,along+width/2]]
      :[[along-width/2,floorY+0.08,plane],[along-width*0.48,floorY+height*0.58,plane],[along,floorY+height,plane],[along+width*0.48,floorY+height*0.58,plane],[along+width/2,floorY+0.08,plane]];
    const curve=new THREE.CatmullRomCurve3(points.map(point=>new THREE.Vector3(...point)),false,'centripetal',0.45);
    const arch=new THREE.Mesh(new THREE.TubeGeometry(curve,36,0.22,8,false),stone);arch.castShadow=true;arch.receiveShadow=true;group.add(arch);
    for(const sideSign of [-1,1]){
      const offset=sideSign*width/2;
      if(side==='east')makeBox(0.58,7.9,0.58,stone,plane,floorY+3.95,along+offset);
      else makeBox(0.58,7.9,0.58,stone,along+offset,floorY+3.95,plane);
    }
  };
  const startEdges=getStageRoomEdges(0,0);
  if(startEdges.has(stageEdgeKey(0,1)))addDoorArch('east',room.roomZ+cellSize*2.5);
  if(startEdges.has(stageEdgeKey(0,ROOM_COLS)))addDoorArch('south',room.roomX+cellSize*6.5);

  const windowColors=[0x9bb9e5,0xaabde2,0x91add8],windowZ=room.roomZ+0.22;
  [room.roomX+cellSize*2.25,room.roomX+cellSize*4.5,room.roomX+cellSize*6.75].forEach((x,windowIndex)=>{
    const window=new THREE.Group();
    const frame=new THREE.Mesh(new THREE.ExtrudeGeometry(makeLancetShape(4.2,7.25),{depth:0.24,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:0.09,bevelThickness:0.07}),stone);
    frame.position.z=0.02;window.add(frame);
    const archPoints=[[-2.55,0],[-2.55,4.3],[-2.1,5.75],[-1.35,6.85],[0,7.5],[1.35,6.85],[2.1,5.75],[2.55,4.3],[2.55,0]].map(([px,py])=>new THREE.Vector3(px,py,0.3));
    const archCurve=new THREE.CatmullRomCurve3(archPoints,false,'centripetal',0.45);
    const archRib=new THREE.Mesh(new THREE.TubeGeometry(archCurve,48,0.15,8,false),new THREE.MeshStandardMaterial({color:0x42414a,roughness:0.96,metalness:0.01}));
    archRib.castShadow=true;archRib.receiveShadow=true;window.add(archRib);
    const glassWidth=3.55,glassHeight=6.65;
    const glassGeometry=new THREE.ShapeGeometry(makeLancetShape(glassWidth,glassHeight)),glassUv=glassGeometry.attributes.uv,glassPositions=glassGeometry.attributes.position;
    for(let i=0;i<glassUv.count;i++) glassUv.setXY(i,(glassPositions.getX(i)+glassWidth/2)/glassWidth,glassPositions.getY(i)/glassHeight);
    glassUv.needsUpdate=true;
    const glass=new THREE.Mesh(glassGeometry,stainedGlass);
    glass.position.set(0,0,0.34);window.add(glass);
    const leadMat=new THREE.MeshStandardMaterial({color:0x20232c,roughness:0.62,metalness:0.18});
    const addLeadStroke=(points,radius=0.045)=>{
      const curve=new THREE.CatmullRomCurve3(points.map(([px,py])=>new THREE.Vector3(px,py,0.47)));
      const stroke=new THREE.Mesh(new THREE.TubeGeometry(curve,20,radius,5,false),leadMat);stroke.castShadow=false;stroke.receiveShadow=false;window.add(stroke);
    };
    const mullion=new THREE.Mesh(new THREE.BoxGeometry(0.085,6.2,0.055),leadMat);mullion.position.set(0,3.05,0.42);window.add(mullion);
    for(const xSide of [-0.92,0.92]){const bar=new THREE.Mesh(new THREE.BoxGeometry(0.055,5.6,0.05),leadMat);bar.position.set(xSide,2.85,0.42);window.add(bar);}
    for(const y of [0.92,1.8,3.75,5.25,6.12]){const bar=new THREE.Mesh(new THREE.BoxGeometry(3.1,0.07,0.05),leadMat);bar.position.set(0,y,0.42);window.add(bar);}
    for(const side of [-1,1]){
      const c=side*1.34;
      addLeadStroke([[c-0.38,0.35],[c-0.38,3.85],[c-0.32,4.52],[c,5.18],[c+0.32,4.52],[c+0.38,3.85],[c+0.38,0.35]],0.038);
      const lancetBar=new THREE.Mesh(new THREE.BoxGeometry(0.045,3.35,0.04),leadMat);lancetBar.position.set(c,2.0,0.46);window.add(lancetBar);
    }
    const rose=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.035,6,20),brass);rose.position.set(0,4.75,0.43);window.add(rose);
    const roseInner=new THREE.Mesh(new THREE.TorusGeometry(0.22,0.028,5,18),leadMat);roseInner.position.set(0,4.75,0.455);window.add(roseInner);
    for(let spoke=0;spoke<4;spoke++){
      const ray=new THREE.Mesh(new THREE.BoxGeometry(0.045,0.76,0.045),leadMat);ray.position.set(0,4.75,0.44);ray.rotation.z=spoke*Math.PI/4;window.add(ray);
    }
    const roseGem=new THREE.Mesh(new THREE.SphereGeometry(0.075,8,6),new THREE.MeshBasicMaterial({color:0xd94d56,toneMapped:false}));roseGem.position.set(0,4.75,0.49);window.add(roseGem);
    addLeadStroke([[-1.72,0.36],[-1.72,4.1],[-1.58,5.25],[-1.12,6.35],[0,6.72],[1.12,6.35],[1.58,5.25],[1.72,4.1],[1.72,0.36]],0.045);
    const poolTargetX=x+(cx-x)*0.6,poolTargetZ=room.roomZ+cellSize*2.4;
    window.position.set(x,floorY+1.9,windowZ);
    const windowLight=new THREE.DirectionalLight(windowColors[windowIndex],0.62);
    windowLight.position.set(0,5.8,-4.8);windowLight.target.position.set(poolTargetX-x,-1.84,poolTargetZ-windowZ);
    window.add(windowLight,windowLight.target);
    const beamStart=new THREE.Vector3(x,floorY+7.15,windowZ+0.62),beamEnd=new THREE.Vector3(poolTargetX,floorY+0.035,poolTargetZ);
    const beamDirection=beamEnd.clone().sub(beamStart),beamSide=new THREE.Vector3(-beamDirection.z,0,beamDirection.x).normalize();
    const beamNearLeft=beamStart.clone().addScaledVector(beamSide,-1.1),beamNearRight=beamStart.clone().addScaledVector(beamSide,1.1);
    const beamFarLeft=beamEnd.clone().addScaledVector(beamSide,-3.55),beamFarRight=beamEnd.clone().addScaledVector(beamSide,3.55);
    const beamGeometry=new THREE.BufferGeometry();
    beamGeometry.setAttribute('position',new THREE.Float32BufferAttribute([
      beamNearLeft.x,beamNearLeft.y,beamNearLeft.z,beamNearRight.x,beamNearRight.y,beamNearRight.z,
      beamFarLeft.x,beamFarLeft.y,beamFarLeft.z,beamFarRight.x,beamFarRight.y,beamFarRight.z
    ],3));
    beamGeometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));beamGeometry.setIndex([0,1,2,2,1,3]);beamGeometry.computeVertexNormals();
    const shaft=new THREE.Mesh(beamGeometry,new THREE.MeshBasicMaterial({map:getChapelWindowRayTexture(),color:windowColors[windowIndex],transparent:true,opacity:0.44,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:true}));
    shaft.frustumCulled=false;shaft.renderOrder=1;group.add(shaft);
    const landing=new THREE.Mesh(new THREE.PlaneGeometry(7.4,10.8),new THREE.MeshBasicMaterial({map:getChapelWindowRayTexture(),color:windowColors[windowIndex],transparent:true,opacity:0.2,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));
    landing.rotation.x=-Math.PI/2;landing.position.set(poolTargetX,floorY+0.032,poolTargetZ+1.3);landing.renderOrder=2;group.add(landing);
    group.add(window);
  });

  // Reference window on the left exterior wall: when facing the three
  // existing stained-glass windows, this is the wall to the left.
  if(THREE.GLTFLoader&&GameAssets.models.chapelReferenceWindow){
    const loadToken=++chapelReferenceWindowLoadToken,generation=worldLoadGeneration;
    new THREE.GLTFLoader().load(assetUrl(GameAssets.models.chapelReferenceWindow),gltf=>{
      if(loadToken!==chapelReferenceWindowLoadToken||!isWorldLoadCurrent(generation,0)){
        disposeDetachedWorldAsset(gltf.scene);return;
      }
      const root=gltf.scene;
      ownWorldAssetResources(root);
      root.name='chapel-reference-window-left-wall';
      root.position.set(room.roomX+0.36,floorY+1.9,room.roomZ+ROOM_WORLD_SIZE/2);
      root.userData={isChapelReferenceWindow:true,baseHeight:7,width:3.92,depth:0.72,floorY};
      root.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}});
      group.add(root);
    },undefined,error=>console.warn('[BB] Не удалось загрузить окно стартовой комнаты:',error));
  }

  const moonGap=getChapelMoonGap(room.roomX),moonGapCenterX=moonGap.center,moonColor=windowColors[2];
  const breachState={mesh:null,colliders:[],centerX:moonGapCenterX,wallZ:room.roomZ,floorY,group,stoneMaterial:chapelWall?chapelWall.material:stone,rubbleMaterial:darkStone,rubbleAdded:false};
  group.userData.isOedonChapelFoyer=true;group.userData.moonBreach=breachState;
  if(!campaignProgress.brokenSecrets[CHAPEL_MOON_BREACH_KEY])Object.assign(breachState,addChapelMoonBreachBarrier(group,room,floorY,breachState.stoneMaterial));
  else addChapelMoonBreachRubble(group,breachState);
  const moonTargetX=moonGapCenterX+(cx-moonGapCenterX)*0.55,moonTargetZ=room.roomZ+cellSize*2.25;
  const moonLight=new THREE.DirectionalLight(moonColor,0.38);
  moonLight.position.set(moonGapCenterX,floorY+9.3,room.roomZ+0.5);
  moonLight.target.position.set(moonTargetX,floorY+0.05,moonTargetZ);group.add(moonLight,moonLight.target);
  const moonBeamStart=new THREE.Vector3(moonGapCenterX,floorY+9.3,room.roomZ+0.62);
  const moonBeamEnd=new THREE.Vector3(moonTargetX,floorY+0.035,moonTargetZ);
  const moonBeamDirection=moonBeamEnd.clone().sub(moonBeamStart),moonBeamSide=new THREE.Vector3(-moonBeamDirection.z,0,moonBeamDirection.x).normalize();
  const moonNearLeft=moonBeamStart.clone().addScaledVector(moonBeamSide,-0.42),moonNearRight=moonBeamStart.clone().addScaledVector(moonBeamSide,0.42);
  const moonFarLeft=moonBeamEnd.clone().addScaledVector(moonBeamSide,-2.3),moonFarRight=moonBeamEnd.clone().addScaledVector(moonBeamSide,2.3);
  const moonBeamGeometry=new THREE.BufferGeometry();
  moonBeamGeometry.setAttribute('position',new THREE.Float32BufferAttribute([
    moonNearLeft.x,moonNearLeft.y,moonNearLeft.z,moonNearRight.x,moonNearRight.y,moonNearRight.z,
    moonFarLeft.x,moonFarLeft.y,moonFarLeft.z,moonFarRight.x,moonFarRight.y,moonFarRight.z
  ],3));
  moonBeamGeometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));moonBeamGeometry.setIndex([0,1,2,2,1,3]);moonBeamGeometry.computeVertexNormals();
  const moonShaft=new THREE.Mesh(moonBeamGeometry,new THREE.MeshBasicMaterial({map:getChapelWindowRayTexture(),color:moonColor,transparent:true,opacity:0.38,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:true}));
  moonShaft.frustumCulled=false;moonShaft.renderOrder=1;group.add(moonShaft);
  const moonLanding=new THREE.Mesh(new THREE.PlaneGeometry(4.8,6.4),new THREE.MeshBasicMaterial({map:getChapelWindowRayTexture(),color:moonColor,transparent:true,opacity:0.18,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));
  moonLanding.rotation.x=-Math.PI/2;moonLanding.position.set(moonTargetX,floorY+0.032,moonTargetZ+0.8);moonLanding.renderOrder=2;group.add(moonLanding);

  const rubbleRandom=seededRandom(0x4d4f4f4e),rubbleTransform=new THREE.Object3D();
  const rubbleBlocks=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),stone,11);
  for(let i=0;i<11;i++){
    const width=0.42+rubbleRandom()*0.58,height=0.22+rubbleRandom()*0.28,depth=0.34+rubbleRandom()*0.5;
    rubbleTransform.position.set(moonGapCenterX+(rubbleRandom()-0.5)*3.0,floorY+height/2,room.roomZ+0.65+rubbleRandom()*2.65);
    rubbleTransform.rotation.set((rubbleRandom()-0.5)*0.34,rubbleRandom()*Math.PI,(rubbleRandom()-0.5)*0.3);
    rubbleTransform.scale.set(width,height,depth);rubbleTransform.updateMatrix();rubbleBlocks.setMatrixAt(i,rubbleTransform.matrix);
  }
  rubbleBlocks.instanceMatrix.needsUpdate=true;rubbleBlocks.castShadow=true;rubbleBlocks.receiveShadow=true;rubbleBlocks.frustumCulled=false;group.add(rubbleBlocks);
  const rubbleChips=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.4,0),darkStone,17);
  for(let i=0;i<17;i++){
    const sx=0.5+rubbleRandom()*0.7,sy=0.35+rubbleRandom()*0.55,sz=0.45+rubbleRandom()*0.65;
    rubbleTransform.position.set(moonGapCenterX+(rubbleRandom()-0.5)*3.5,floorY+sy*0.2,room.roomZ+0.55+rubbleRandom()*3.0);
    rubbleTransform.rotation.set(rubbleRandom()*Math.PI,rubbleRandom()*Math.PI,rubbleRandom()*Math.PI);
    rubbleTransform.scale.set(sx,sy,sz);rubbleTransform.updateMatrix();rubbleChips.setMatrixAt(i,rubbleTransform.matrix);
  }
  rubbleChips.instanceMatrix.needsUpdate=true;rubbleChips.castShadow=true;rubbleChips.receiveShadow=true;rubbleChips.frustumCulled=false;group.add(rubbleChips);

  // Visual-only broken masonry around the moon opening; the wall and its colliders stay unchanged.
  const breachRandom=seededRandom(0x6d6f6f6e),breachTransform=new THREE.Object3D(),breachHalfWidth=0.85;
  const breachLeft=moonGapCenterX-breachHalfWidth,breachRight=moonGapCenterX+breachHalfWidth;
  const breachStones=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.42,0),stone,28);
  let breachIndex=0;
  const addBreachStone=(x,y,vertical)=>{
    breachTransform.position.set(x+(breachRandom()-0.5)*0.3,y+(breachRandom()-0.5)*0.24,room.roomZ+0.4+breachRandom()*0.12);
    breachTransform.rotation.set((breachRandom()-0.5)*0.75,breachRandom()*Math.PI*2,(breachRandom()-0.5)*0.75);
    breachTransform.scale.set(vertical?0.58+breachRandom()*0.5:1.0+breachRandom()*0.55,
      vertical?1.0+breachRandom()*0.65:0.52+breachRandom()*0.45,0.8+breachRandom()*0.55);
    breachTransform.updateMatrix();breachStones.setMatrixAt(breachIndex++,breachTransform.matrix);
  };
  for(let i=0;i<7;i++){
    const y=floorY+5.15+i*0.72;
    addBreachStone(breachLeft,y,true);addBreachStone(breachRight,y,true);
  }
  for(let i=0;i<7;i++){
    const x=breachLeft+0.06+(breachRight-breachLeft-0.12)*(i+0.5)/7;
    addBreachStone(x,floorY+5.36,false);addBreachStone(x,floorY+10.12,false);
  }
  breachStones.instanceMatrix.needsUpdate=true;breachStones.castShadow=true;breachStones.receiveShadow=true;breachStones.frustumCulled=false;group.add(breachStones);

  const altarZ=room.roomZ+cellSize*2.85;
  makeBox(5.6,0.46,3.2,darkStone,cx,floorY+0.23,altarZ);
  makeBox(4.7,0.72,2.8,stone,cx,floorY+0.82,altarZ);
  makeBox(4.2,0.22,2.6,darkStone,cx,floorY+1.29,altarZ);
  wallColliders.push({minX:cx-2.8,maxX:cx+2.8,minY:floorY,maxY:floorY+1.4,minZ:altarZ-1.6,maxZ:altarZ+1.6,
    cx,cy:floorY+0.7,cz:altarZ,w:5.6,h:1.4,d:3.2,floorY,isChapelAltar:true});
  const brazierMaterial=new THREE.MeshStandardMaterial({color:0x292a30,roughness:0.84,metalness:0.28});
  const brazier=new THREE.Mesh(new THREE.CylinderGeometry(0.76,0.98,0.34,18,1,true),brazierMaterial);brazier.position.set(cx,floorY+1.56,altarZ);brazier.castShadow=true;group.add(brazier);
  const brazierFoot=new THREE.Mesh(new THREE.CylinderGeometry(0.46,0.58,0.25,12),darkStone);brazierFoot.position.set(cx,floorY+1.515,altarZ);brazierFoot.castShadow=true;group.add(brazierFoot);
  const brazierRim=new THREE.Mesh(new THREE.TorusGeometry(0.82,0.055,8,24),brass);brazierRim.rotation.x=Math.PI/2;brazierRim.position.set(cx,floorY+1.73,altarZ);group.add(brazierRim);
  const emberBed=new THREE.Mesh(new THREE.CircleGeometry(0.68,24),new THREE.MeshBasicMaterial({color:0x6a1b08,toneMapped:false}));emberBed.rotation.x=-Math.PI/2;emberBed.position.set(cx,floorY+1.735,altarZ);group.add(emberBed);
  const emberGlow=new THREE.Mesh(new THREE.CircleGeometry(0.52,24),new THREE.MeshBasicMaterial({color:0xff4b12,transparent:true,opacity:0.36,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));emberGlow.rotation.x=-Math.PI/2;emberGlow.position.set(cx,floorY+1.75,altarZ);group.add(emberGlow);
  const flameGeometry=createAltarFlameGeometry();
  const flameLayers=[
    {x:-0.28,z:0.06,sx:0.58,sy:1.34,sz:0.58,rz:-0.2,color:0xff4710,opacity:0.5},
    {x:0.2,z:-0.08,sx:0.62,sy:1.52,sz:0.62,rz:0.18,color:0xff5b11,opacity:0.54},
    {x:0,z:0.04,sx:0.75,sy:1.86,sz:0.72,rz:0.01,color:0xff7620,opacity:0.57},
    {x:-0.04,z:-0.12,sx:0.49,sy:1.54,sz:0.47,rz:-0.04,color:0xffaa31,opacity:0.77},
    {x:0.03,z:-0.16,sx:0.27,sy:1.12,sz:0.3,rz:0.05,color:0xffe49a,opacity:0.88}
  ];
  flameLayers.forEach((layer,index)=>{
    const material=new THREE.MeshBasicMaterial({color:layer.color,transparent:true,opacity:layer.opacity,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
    const flame=new THREE.Mesh(flameGeometry,material);
    flame.position.set(cx+layer.x,floorY+1.72,altarZ+layer.z);flame.scale.set(layer.sx,layer.sy,layer.sz);flame.rotation.z=layer.rz;flame.renderOrder=4;
    flame.userData={baseX:flame.position.x,baseY:flame.position.y,baseZ:flame.position.z,baseScaleX:layer.sx,baseScaleY:layer.sy,baseScaleZ:layer.sz,baseRotation:layer.rz,phase:index*1.31+0.4,baseOpacity:layer.opacity};
    altarFireRefs.push(flame);group.add(flame);
  });
  altarFireLight=new THREE.PointLight(0xff8734,2.15,16,2);altarFireLight.position.set(cx,floorY+2.35,altarZ);altarFireLight.userData.baseY=altarFireLight.position.y;registerGraphicsPointLight(altarFireLight);group.add(altarFireLight);

  const candleMat=new THREE.MeshStandardMaterial({color:0xa79c88,roughness:0.98});
  const holderMat=new THREE.MeshStandardMaterial({color:0x4a4034,roughness:0.86,metalness:0.16});
  const candleSites=[
    [cx-1.45,altarZ-0.78,0.72],[cx-1.45,altarZ,0.84],[cx-1.45,altarZ+0.78,0.68],
    [cx+1.45,altarZ-0.78,0.68],[cx+1.45,altarZ,0.84],[cx+1.45,altarZ+0.78,0.72]
  ];
  candleSites.forEach(([x,z,height],index)=>{
    const holder=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.21,0.08,10),holderMat);holder.position.set(x,floorY+1.44,z);holder.castShadow=true;group.add(holder);
    const candleBase=floorY+1.48,candle=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.11,height,10),candleMat);
    candle.position.set(x,candleBase+height/2,z);candle.castShadow=true;group.add(candle);
    const flameHeight=0.27+(index%2)*0.035,candleFlame=createCandleFlameMesh(flameGeometry,{x,y:candleBase+height+0.015,z,scaleX:0.1,scaleY:flameHeight,scaleZ:0.1,phase:index*0.91+x*0.13});
    altarFireRefs.push(candleFlame);group.add(candleFlame);
  });
  const emberGeometry=new THREE.SphereGeometry(1,7,6);
  for(let i=0;i<6;i++){
    const phase=(i*0.23)%1,speed=0.22+(i%3)*0.055,baseSize=0.035+(i%3)*0.012;
    const ember=new THREE.Mesh(emberGeometry,new THREE.MeshBasicMaterial({color:i%2?0xffa438:0xffd477,transparent:true,opacity:0.72,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
    ember.position.set(cx,floorY+1.9,altarZ);ember.scale.setScalar(baseSize);ember.renderOrder=5;
    ember.userData={baseX:cx+Math.sin(i*2.2)*0.42,baseY:floorY+1.88,baseZ:altarZ+Math.cos(i*2.2)*0.38,phase,speed,rise:0.72+(i%3)*0.24,baseSize,baseOpacity:0.72};
    altarEmberRefs.push(ember);group.add(ember);
  }
  for(const x of [cx-1.45,cx+1.45]){
    const light=new THREE.PointLight(0xffc98b,0.38,5.5,2);light.position.set(x,floorY+2.1,altarZ);group.add(light);
  }

  scene.add(group);envObjects.push({mesh:group});
}

;

/* --- js/world/generation/stage-floor.js --- */
function stageEdgeKey(a,b){ return a<b ? `${a}-${b}` : `${b}-${a}`; }
function getGeneratedDungeonWallColliders(layout){
  if(!layout||!layout.world||!Array.isArray(layout.layers)) return [];
  const {world}=layout,cell=world.cell_size,width=world.width_cells,depth=world.depth_cells;
  const ox=world.origin_x,oz=world.origin_z,wallHeight=world.wall_height;
  const bridgeCells=new Set((layout.bridge_cells||[]).map(([x,z])=>`${x}:${z}`));
  const boxes=[];
  layout.layers.forEach((layer,floorIndex)=>{
    const grid=layer.grid,floorY=layer.y;
    for(let z=0;z<depth;z++) for(let x=0;x<width;x++){
      if(grid[z][x]!==0) continue;
      const wx=ox+(x+0.5)*cell,wz=oz+(z+0.5)*cell,isBridge=floorIndex===1&&bridgeCells.has(`${x}:${z}`);
      for(const [dx,dz] of [[0,-1],[0,1],[-1,0],[1,0]]){
        const nx=x+dx,nz=z+dz;
        if(nx>=0&&nx<width&&nz>=0&&nz<depth&&grid[nz][nx]===0) continue;
        let cx,cz,w,d,h;
        if(isBridge){
          h=1.1;
          if(dx===0){cx=wx;cz=wz+dz*(cell*0.5-0.2);w=cell;d=0.4;}
          else{cx=wx+dx*(cell*0.5-0.2);cz=wz;w=0.4;d=cell;}
        }else{
          h=wallHeight;
          if(dx===0){cx=wx;cz=wz+dz*(cell*0.5-0.12);w=cell+0.12;d=0.48;}
          else{cx=wx+dx*(cell*0.5-0.12);cz=wz;w=0.48;d=cell+0.12;}
        }
        boxes.push({minX:cx-w/2,maxX:cx+w/2,minY:floorY,maxY:floorY+h,minZ:cz-d/2,maxZ:cz+d/2,cx,cy:floorY+h/2,cz,w,h,d,floorY,isBridge});
      }
    }
  });
  (layout.staircases||[]).forEach(stair=>{
    const landingDepth=3.5,halfWidth=0.18,sideOffset=stair.width/2+0.25;
    for(const side of [-1,1]){
      const cx=stair.x+side*sideOffset,minZ=stair.z+stair.run-0.12,maxZ=stair.z+stair.run+landingDepth+0.12;
      boxes.push({minX:cx-halfWidth,maxX:cx+halfWidth,minY:stair.upper_y,maxY:stair.upper_y+3.8,
        minZ,maxZ,cx,cy:stair.upper_y+1.9,cz:(minZ+maxZ)/2,
        w:halfWidth*2,h:3.8,d:maxZ-minZ,floorY:stair.upper_y,stairLandingFence:true});
    }
  });
  return boxes;
}
function buildGeneratedDungeonBridgeRailings(layout){
  if(!scene||!layout)return 0;
  const boxes=getGeneratedDungeonWallColliders(layout).filter(box=>box.isBridge);
  if(!boxes.length)return 0;
  const geometry=new THREE.BoxGeometry(1,1,1);
  const material=new THREE.MeshStandardMaterial({color:0x655b4c,roughness:0.96,metalness:0.02});
  const railings=new THREE.InstancedMesh(geometry,material,boxes.length),marker=new THREE.Object3D();
  boxes.forEach((box,index)=>{
    marker.position.set(box.cx,box.cy,box.cz);marker.scale.set(box.w,box.h,box.d);marker.updateMatrix();
    railings.setMatrixAt(index,marker.matrix);
  });
  railings.instanceMatrix.needsUpdate=true;railings.castShadow=true;railings.receiveShadow=true;
  railings.name='generated-dungeon-bridge-railings';scene.add(railings);envObjects.push({mesh:railings});wallColliders.push(...boxes);
  return boxes.length;
}
function getStageRoomEdges(locationIndex,floorIndex){
  const plan=STAGE_ROUTE_PLANS[locationIndex]||STAGE_ROUTE_PLANS[0];
  const floorPlan=plan.floors[floorIndex]||plan.floors[0];
  return new Set(floorPlan.edges.map(([a,b])=>stageEdgeKey(a,b)));
}

function buildStageFloor(locationIndex,floorIndex,ox,oz){
  const floorY=FLOOR_LEVELS[floorIndex],rooms=[],openEdges=getStageRoomEdges(locationIndex,floorIndex);
  const generatedLayout=locationIndex===3?window.BB_GENERATED_DUNGEON_LAYOUT:null;
  const alternateLayout=locationIndex===3&&window.BB_ACTIVE_DUNGEON_PRESET===2?generatedLayout:null;
  const bridgeCells=new Set((generatedLayout?.bridge_cells||[]).map(([x,z])=>`${x}:${z}`));
  for(let row=0;row<ROOM_ROWS;row++) for(let col=0;col<ROOM_COLS;col++){
    const roomIndex=row*ROOM_COLS+col;
    const isStartingChapelRoom=locationIndex===0&&floorIndex===0&&roomIndex===0;
    const seed=(locationIndex+1)*7919+(floorIndex+1)*104729+(roomIndex+1)*31337;
    const authored=generatedLayout&&generatedLayout.rooms?.[floorIndex]?.[roomIndex]?.grid;
    // Both the canonical route and preset 2 must use the global mask here.  The
    // canonical rooms also have authored local grids, but using only those grids
    // makes blocked() return false outside each room and removes all inter-room
    // walls/colliders, effectively merging the whole floor into one corridor.
    const globalGrid=generatedLayout?.layers?.[floorIndex]?.grid;
    const grid=globalGrid
      ?Array.from({length:mazeSize},(_,localZ)=>globalGrid[row*mazeSize+localZ].slice(col*mazeSize,(col+1)*mazeSize))
      :authored?authored.map(line=>line.slice()):generateMaze(mazeSize,seed);
    if(!authored){
      if(col>0&&openEdges.has(stageEdgeKey(roomIndex,roomIndex-1))) carveMazeRoute(grid,'west');
      if(col<ROOM_COLS-1&&openEdges.has(stageEdgeKey(roomIndex,roomIndex+1))) carveMazeRoute(grid,'east');
      if(row>0&&openEdges.has(stageEdgeKey(roomIndex,roomIndex-ROOM_COLS))) carveMazeRoute(grid,'north');
      if(row<ROOM_ROWS-1&&openEdges.has(stageEdgeKey(roomIndex,roomIndex+ROOM_COLS))) carveMazeRoute(grid,'south');
      const stairwell=(row===0&&(col===2||col===4))||(row===1&&col===0);
      if(stairwell){
        const stairCol=Math.floor(mazeSize/2);
        for(let y=1;y<mazeSize-1;y++) grid[y][stairCol]=0;
        for(let y=1;y<mazeSize-1;y++) if(stairCol>1&&stairCol<mazeSize-2) grid[y][stairCol-1]=0;
      }
      if(row===1&&col===3){
        const mid=Math.floor(mazeSize/2);
        for(let i=1;i<mazeSize-1;i++){ grid[mid][i]=0; grid[i][mid]=0; }
        for(let y=mid-1;y<=mid+1;y++) for(let x=mid-1;x<=mid+1;x++) grid[y][x]=0;
      }
      if(locationIndex===0 && floorIndex===0 && roomIndex===0){
        for(let y=0;y<mazeSize;y++)for(let x=0;x<mazeSize;x++)grid[y][x]=0;
      }
      if(floorIndex===1 && roomIndex===ROOMS_PER_FLOOR-1){
        const mid=Math.floor(mazeSize/2);
        for(let y=mid-2;y<=mid+2;y++) for(let x=mid-2;x<=mid+2;x++) grid[y][x]=0;
        for(let y=mid-1;y<=mid+1;y++) for(let x=0;x<=mid;x++) grid[y][x]=0;
        if(locationIndex===1)for(let y=mid;y<mazeSize;y++)grid[y][mid]=0;
      }
    }
    if(locationIndex===0&&floorIndex===0&&roomIndex===ROOMS_PER_FLOOR-1){
      const mid=Math.floor(mazeSize/2),doorColumn=0,doorRow=mazeSize-2;
      // Connect the existing west-entry corridor to a south-facing lower-floor exit.
      for(let y=mid;y<=doorRow;y++)grid[y][mid-1]=0;
      for(let x=doorColumn;x<=mid-1;x++)grid[doorRow][x]=0;
      grid[mazeSize-1][doorColumn]=0;
    }
    carveStageBossArenaGrid(grid,floorIndex,roomIndex);
    const roomX=ox+col*ROOM_WORLD_SIZE,roomZ=oz+row*ROOM_WORLD_SIZE;
    const bounds={minX:roomX,minZ:roomZ,maxX:roomX+ROOM_WORLD_SIZE,maxZ:roomZ+ROOM_WORLD_SIZE};
    const boxes=[],windowGlassColliders=[],wallHeight=10.5,wallThickness=0.72;
    const blocked=(x,y)=>{
      if(x>=0&&y>=0&&x<mazeSize&&y<mazeSize)return grid[y][x]===1;
      if(!globalGrid)return false;
      const gx=col*mazeSize+x,gz=row*mazeSize+y;
      return gx<0||gz<0||gx>=globalGrid[0].length||gz>=globalGrid.length||globalGrid[gz][gx]===1;
    };
    const addSegment=(minX,maxX,minZ,maxZ,height=wallHeight,bottom=0)=>{
      const minY=floorY+bottom,maxY=floorY+height;
      if(maxY<=minY||maxX<=minX||maxZ<=minZ)return;
      boxes.push({minX,maxX,minZ,maxZ,minY,maxY,cx:(minX+maxX)/2,cy:(minY+maxY)/2,cz:(minZ+maxZ)/2,w:maxX-minX,h:maxY-minY,d:maxZ-minZ,floorY});
    };
    for(let y=0;y<mazeSize;y++) for(let x=0;x<mazeSize;x++) if(grid[y][x]===0){
      const wx=roomX+x*cellSize+cellSize/2,wz=roomZ+y*cellSize+cellSize/2;
      const isBridge=floorIndex===1&&bridgeCells.has(`${col*mazeSize+x}:${row*mazeSize+y}`);
      if(!isBridge&&!isStartingChapelRoom){
        if(alternateLayout){
          if(blocked(x-1,y)){const cx=wx-(cellSize/2-0.12);addSegment(cx-0.24,cx+0.24,wz-(cellSize+0.12)/2,wz+(cellSize+0.12)/2);}
          if(blocked(x+1,y)){const cx=wx+(cellSize/2-0.12);addSegment(cx-0.24,cx+0.24,wz-(cellSize+0.12)/2,wz+(cellSize+0.12)/2);}
          if(blocked(x,y-1)){const cz=wz-(cellSize/2-0.12);addSegment(wx-(cellSize+0.12)/2,wx+(cellSize+0.12)/2,cz-0.24,cz+0.24);}
          if(blocked(x,y+1)){const cz=wz+(cellSize/2-0.12);addSegment(wx-(cellSize+0.12)/2,wx+(cellSize+0.12)/2,cz-0.24,cz+0.24);}
        }else{
          if(blocked(x-1,y)){const edgeX=wx-cellSize/2;addSegment(edgeX-wallThickness/2,edgeX+wallThickness/2,wz-cellSize/2,wz+cellSize/2);}
          if(blocked(x+1,y)){const edgeX=wx+cellSize/2;addSegment(edgeX-wallThickness/2,edgeX+wallThickness/2,wz-cellSize/2,wz+cellSize/2);}
          if(blocked(x,y-1)){const edgeZ=wz-cellSize/2;addSegment(wx-cellSize/2,wx+cellSize/2,edgeZ-wallThickness/2,edgeZ+wallThickness/2);}
          if(blocked(x,y+1)){const edgeZ=wz+cellSize/2;addSegment(wx-cellSize/2,wx+cellSize/2,edgeZ-wallThickness/2,edgeZ+wallThickness/2);}
          if(locationIndex===0&&floorIndex===0&&roomIndex===ROOMS_PER_FLOOR-1&&x===0&&y===mazeSize-1){
            const edgeX=roomX,edgeZ0=roomZ+y*cellSize,edgeZ1=edgeZ0+cellSize;
            addSegment(edgeX-wallThickness/2,edgeX+wallThickness/2,edgeZ0,edgeZ1);
          }
        }
      }
    }
    if(isStartingChapelRoom){
      const half=wallThickness/2,edges=getStageRoomEdges(locationIndex,floorIndex);
      const addNorth=(x0,x1,height=wallHeight,bottom=0)=>addSegment(x0,x1,roomZ-half,roomZ+half,height,bottom);
      const addSouth=(x0,x1)=>addSegment(x0,x1,roomZ+ROOM_WORLD_SIZE-half,roomZ+ROOM_WORLD_SIZE+half);
      const addWest=(z0,z1,height=wallHeight,bottom=0)=>addSegment(roomX-half,roomX+half,z0,z1,height,bottom);
      const addEast=(z0,z1)=>addSegment(roomX+ROOM_WORLD_SIZE-half,roomX+ROOM_WORLD_SIZE+half,z0,z1);
      const openingHalf=2.15,openingBottom=1.9,openingTop=9.2;
      const windowCenters=[roomX+cellSize*2.25,roomX+cellSize*4.5,roomX+cellSize*6.75];
      let northCursor=roomX;
      windowCenters.forEach(windowX=>{
        const openingLeft=windowX-openingHalf,openingRight=windowX+openingHalf;
        addNorth(northCursor,openingLeft);
        addNorth(openingLeft,openingRight,openingBottom,0);
        addNorth(openingLeft,openingRight,wallHeight,openingTop);
        windowGlassColliders.push({minX:openingLeft,maxX:openingRight,minY:floorY+openingBottom,maxY:floorY+openingTop,
          minZ:roomZ+0.44,maxZ:roomZ+0.62,cx:windowX,cy:floorY+(openingBottom+openingTop)/2,cz:roomZ+0.53,
          w:openingRight-openingLeft,h:openingTop-openingBottom,d:0.18,floorY,isChapelGlass:true});
        northCursor=openingRight;
      });
      const moonGap=getChapelMoonGap(roomX),moonGapStart=moonGap.start,moonGapEnd=moonGap.end;
      addNorth(northCursor,moonGapStart);
      const gapWidth=moonGapEnd-moonGapStart;
      // Keep the jagged upper edge in the room batch; the lower wall is a separate
      // charged-attack barrier built with the chapel so its mesh and colliders can be removed alone.
      for(let slice=0;slice<CHAPEL_MOON_GAP_BOTTOMS.length;slice++){
        const x0=moonGapStart+gapWidth*CHAPEL_MOON_GAP_CUTS[slice],x1=moonGapStart+gapWidth*CHAPEL_MOON_GAP_CUTS[slice+1];
        addNorth(x0,x1,wallHeight,CHAPEL_MOON_GAP_TOPS[slice]);
      }
      addNorth(moonGapEnd,roomX+ROOM_WORLD_SIZE);
      const sideWindowCenter=roomZ+ROOM_WORLD_SIZE/2,sideWindowHalf=3.92/2,sideOpeningBottom=1.9,sideOpeningTop=8.9;
      addWest(roomZ,sideWindowCenter-sideWindowHalf);
      addWest(sideWindowCenter-sideWindowHalf,sideWindowCenter+sideWindowHalf,sideOpeningBottom,0);
      // Match the pointed/gothic upper silhouette of the reference window.
      const archSlices=12,archShoulder=sideOpeningBottom+4.25;
      for(let slice=0;slice<archSlices;slice++){
        const z0=sideWindowCenter-sideWindowHalf+(slice/archSlices)*(sideWindowHalf*2);
        const z1=sideWindowCenter-sideWindowHalf+((slice+1)/archSlices)*(sideWindowHalf*2);
        const mid=(slice+0.5)/archSlices*2-1;
        const archBottom=archShoulder+(sideOpeningTop-archShoulder)*(1-Math.pow(Math.abs(mid),1.65));
        addWest(z0,z1,wallHeight,archBottom);
      }
      addWest(sideWindowCenter+sideWindowHalf,roomZ+ROOM_WORLD_SIZE);
      windowGlassColliders.push({minX:roomX-0.12,maxX:roomX+0.12,minY:floorY+sideOpeningBottom,maxY:floorY+sideOpeningTop,
        minZ:sideWindowCenter-sideWindowHalf,maxZ:sideWindowCenter+sideWindowHalf,cx:roomX,cy:floorY+(sideOpeningBottom+sideOpeningTop)/2,cz:sideWindowCenter,
        w:0.24,h:sideOpeningTop-sideOpeningBottom,d:sideWindowHalf*2,floorY,isChapelReferenceWindowGlass:true});
      if(edges.has(stageEdgeKey(roomIndex,roomIndex+1))){
        const doorCenter=roomZ+cellSize*2.5,doorHalf=cellSize/2;
        addEast(roomZ,doorCenter-doorHalf);addEast(doorCenter+doorHalf,roomZ+ROOM_WORLD_SIZE);
      }else addEast(roomZ,roomZ+ROOM_WORLD_SIZE);
      if(edges.has(stageEdgeKey(roomIndex,roomIndex+ROOM_COLS))){
        const doorCenter=roomX+cellSize*6.5,doorHalf=cellSize/2;
        addSouth(roomX,doorCenter-doorHalf);addSouth(doorCenter+doorHalf,roomX+ROOM_WORLD_SIZE);
      }else addSouth(roomX,roomX+ROOM_WORLD_SIZE);
    }
    addRoomWallBatch(boxes,bounds,floorY,locationIndex);
    if(windowGlassColliders.length)wallColliders.push(...windowGlassColliders);
    rooms.push({floorIndex,roomIndex,row,col,grid,roomX,roomZ,floorY,bounds});
  }
  return rooms;
}

;

/* --- js/world/ambient/crypt.js --- */
function getCryptAtmosphereAssets(){
  if(cryptAtmosphereAssets) return cryptAtmosphereAssets;
  const puddleShape=new THREE.Shape();
  const puddlePoints=[];
  for(let i=0;i<18;i++){
    const a=i/18*Math.PI*2, r=0.78+0.12*Math.sin(i*2.31)+0.07*Math.cos(i*4.7);
    puddlePoints.push(new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r));
  }
  puddleShape.moveTo(puddlePoints[0].x,puddlePoints[0].y);
  for(let i=1;i<puddlePoints.length;i++) puddleShape.lineTo(puddlePoints[i].x,puddlePoints[i].y);
  puddleShape.closePath();
  const wingShape=new THREE.Shape();
  wingShape.moveTo(0,0);wingShape.lineTo(0.22,0.17);wingShape.lineTo(0.76,0.34);
  wingShape.lineTo(0.57,0.10);wingShape.lineTo(0.94,-0.02);wingShape.lineTo(0.66,-0.22);
  wingShape.lineTo(0.39,-0.29);wingShape.lineTo(0.13,-0.12);wingShape.closePath();
  cryptAtmosphereAssets={
    puddleGeometry:new THREE.ShapeGeometry(puddleShape,1),
    batWingGeometry:new THREE.ShapeGeometry(wingShape,1),
    skullGeometry:new THREE.SphereGeometry(0.36,12,10),
    jawGeometry:new THREE.SphereGeometry(0.23,10,8),
    socketGeometry:new THREE.SphereGeometry(0.115,8,6),
    noseGeometry:new THREE.SphereGeometry(0.055,6,5),
    batBodyGeometry:new THREE.SphereGeometry(0.18,9,7),
    batHeadGeometry:new THREE.SphereGeometry(0.105,8,6),
    batEarGeometry:new THREE.ConeGeometry(0.055,0.16,5),
    batEyeGeometry:new THREE.SphereGeometry(0.025,6,4),
    flyBodyGeometry:new THREE.SphereGeometry(0.045,6,4),
    flyWingGeometry:new THREE.PlaneGeometry(0.085,0.05),
    skullMaterial:new THREE.MeshStandardMaterial({color:0xaaa08a,roughness:0.96}),
    socketMaterial:new THREE.MeshStandardMaterial({color:0x100e12,roughness:1}),
    slimeMaterial:new THREE.MeshStandardMaterial({color:0x271317,roughness:0.2,metalness:0.18,transparent:true,opacity:0.88,side:THREE.DoubleSide,depthWrite:false}),
    stainMaterial:new THREE.MeshStandardMaterial({color:0x3b1c1b,roughness:0.72,transparent:true,opacity:0.75,side:THREE.DoubleSide,depthWrite:false}),
    batMaterial:new THREE.MeshStandardMaterial({color:0x111116,roughness:0.88,side:THREE.DoubleSide}),
    batEyeMaterial:new THREE.MeshBasicMaterial({color:0x8e1d27}),
    flyMaterial:new THREE.MeshStandardMaterial({color:0x09090b,roughness:0.5}),
    flyWingMaterial:new THREE.MeshBasicMaterial({color:0x66615c,transparent:true,opacity:0.64,side:THREE.DoubleSide,depthWrite:false})
  };
  return cryptAtmosphereAssets;
}

function makeCryptSkull(x,z,floorY,random,group){
  const a=getCryptAtmosphereAssets(),skull=new THREE.Group();
  const cranium=new THREE.Mesh(a.skullGeometry,a.skullMaterial);
  cranium.scale.set(0.94,0.83,1.06);cranium.castShadow=true;skull.add(cranium);
  const jaw=new THREE.Mesh(a.jawGeometry,a.skullMaterial);jaw.position.set(0,-0.2,0.13);jaw.scale.set(1,0.7,0.9);skull.add(jaw);
  for(const side of [-1,1]){
    const socket=new THREE.Mesh(a.socketGeometry,a.socketMaterial);socket.position.set(side*0.135,0.035,0.3);socket.scale.set(1,1,0.45);skull.add(socket);
  }
  skull.position.set(x,floorY+0.34,z);skull.rotation.set((random()-0.5)*0.55,random()*Math.PI*2,(random()-0.5)*0.7);
  const scale=0.72+random()*0.46;skull.scale.setScalar(scale);group.add(skull);
}

function makeCryptPuddle(x,z,floorY,random,group){
  const a=getCryptAtmosphereAssets(),puddle=new THREE.Mesh(a.puddleGeometry,random()<0.32?a.stainMaterial:a.slimeMaterial);
  puddle.rotation.x=-Math.PI/2;puddle.rotation.z=random()*Math.PI*2;
  const size=0.62+random()*0.58;puddle.scale.set(size,1,size*(0.55+random()*0.45));
  puddle.position.set(x,floorY+0.055,z);group.add(puddle);
  if(random()<0.58){
    const stain=new THREE.Mesh(a.puddleGeometry,a.stainMaterial);
    stain.rotation.x=-Math.PI/2;stain.rotation.z=random()*Math.PI*2;
    stain.scale.set(size*(0.42+random()*0.2),1,size*(0.3+random()*0.22));
    stain.position.set(x+(random()-0.5)*0.7,floorY+0.061,z+(random()-0.5)*0.7);group.add(stain);
  }
  return {x,z};
}

function makeBatVisual(){
  const a=getCryptAtmosphereAssets(),bat=new THREE.Group();
  const body=new THREE.Mesh(a.batBodyGeometry,a.batMaterial);body.scale.set(0.8,0.8,1.25);body.castShadow=true;bat.add(body);
  const head=new THREE.Mesh(a.batHeadGeometry,a.batMaterial);head.position.z=0.19;bat.add(head);
  for(const side of [-1,1]){
    const ear=new THREE.Mesh(a.batEarGeometry,a.batMaterial);ear.position.set(side*0.065,0.12,0.16);ear.rotation.z=side*-0.22;bat.add(ear);
    const eye=new THREE.Mesh(a.batEyeGeometry,a.batEyeMaterial);eye.position.set(side*0.045,0.015,0.282);bat.add(eye);
  }
  const left=new THREE.Group(),right=new THREE.Group();left.position.x=-0.1;right.position.x=0.1;left.scale.x=-1;
  const leftMembrane=new THREE.Mesh(a.batWingGeometry,a.batMaterial),rightMembrane=new THREE.Mesh(a.batWingGeometry,a.batMaterial);
  leftMembrane.castShadow=rightMembrane.castShadow=true;left.add(leftMembrane);right.add(rightMembrane);bat.add(left,right);
  return {mesh:bat,leftWing:left,rightWing:right};
}

function addBatSwarm(room,x,z,random){
  for(let i=0;i<4;i++){
    const bat=makeBatVisual();bat.mesh.scale.setScalar(0.78+random()*0.22);scene.add(bat.mesh);
    ambientCreatures.push({type:'bat',mesh:bat.mesh,leftWing:bat.leftWing,rightWing:bat.rightWing,
      centerX:x,centerZ:z,floorY:room.floorY,phase:random()*Math.PI*2,speed:0.48+random()*0.24,
      radius:0.65+random()*0.75,altitude:5.6+random()*1.5,offset:i*Math.PI*0.5});
  }
}

function addFlySwarm(x,z,floorY,random){
  const a=getCryptAtmosphereAssets();
  for(let i=0;i<3;i++){
    const fly=new THREE.Group(),body=new THREE.Mesh(a.flyBodyGeometry,a.flyMaterial);body.scale.set(1,0.8,1.1);fly.add(body);
    const wings=[];
    for(const side of [-1,1]){
      const wing=new THREE.Mesh(a.flyWingGeometry,a.flyWingMaterial);wing.position.set(side*0.035,0.035,0);wing.rotation.z=side*0.32;fly.add(wing);wings.push(wing);
    }
    scene.add(fly);ambientCreatures.push({type:'fly',mesh:fly,wings,centerX:x,centerZ:z,floorY,phase:random()*Math.PI*2,radius:0.28+random()*0.5,speed:1.5+random()*1.4});
  }
}

function scatterCryptAtmosphere(floorRooms,locationIndex){
  if(locationIndex!==3){
    if(locationIndex===0||locationIndex===2) floorRooms.flat().forEach(room=>{
      const selected=locationIndex===0?(room.floorIndex===0&&[2,7].includes(room.roomIndex)):(room.floorIndex===0&&[2,7].includes(room.roomIndex))||(room.floorIndex===1&&room.roomIndex===3);
      if(selected){const random=seededRandom((locationIndex+11)*65537+(room.floorIndex+1)*7919+(room.roomIndex+1)*31337);addBatSwarm(room,room.roomX+ROOM_WORLD_SIZE/2,room.roomZ+ROOM_WORLD_SIZE/2,random);}
    });
    return;
  }
  floorRooms.flat().forEach(room=>{
    if(room.floorIndex===0&&room.roomIndex===0) return;
    const random=seededRandom((locationIndex+11)*65537+(room.floorIndex+1)*7919+(room.roomIndex+1)*31337);
    const openCells=[];
    for(let row=1;row<mazeSize-1;row++) for(let col=1;col<mazeSize-1;col++) if(room.grid[row][col]===0) openCells.push({row,col});
    if(!openCells.length) return;
    const group=new THREE.Group();
    const pick=()=>openCells[Math.floor(random()*openCells.length)];
    const positionFor=cell=>({x:room.roomX+(cell.col+0.5)*cellSize,z:room.roomZ+(cell.row+0.5)*cellSize});
    let flyAt=null;
    if(random()<0.72){
      const pos=positionFor(pick());flyAt=makeCryptPuddle(pos.x,pos.z,room.floorY,random,group);
      if(random()<0.56){const skullPos=positionFor(pick());makeCryptSkull(skullPos.x,skullPos.z,room.floorY,random,group);}
    } else if(random()<0.64){
      const pos=positionFor(pick());makeCryptSkull(pos.x,pos.z,room.floorY,random,group);
    }
    if(flyAt&&random()<0.5) addFlySwarm(flyAt.x,flyAt.z,room.floorY,random);
    const hasBats=(room.floorIndex===0&&(room.roomIndex===2||room.roomIndex===7))||
      (room.floorIndex===1&&(room.roomIndex===3||room.roomIndex===8));
    if(hasBats){const pos=positionFor(pick());addBatSwarm(room,pos.x,pos.z,random);}
    if(group.children.length){scene.add(group);envObjects.push({mesh:group});}
  });
}

let _ambientUpdateTime=0;
function updateAmbientCreatures(time){
  if(time-_ambientUpdateTime<0.05) return;
  _ambientUpdateTime=time;
  ambientCreatures.forEach(creature=>{
    if(creature.type==='bat'){
      const orbit=time*creature.speed+creature.phase+creature.offset;
      creature.mesh.position.set(creature.centerX+Math.cos(orbit)*creature.radius,
        creature.floorY+creature.altitude+Math.sin(time*1.7+creature.phase)*0.42,
        creature.centerZ+Math.sin(orbit)*creature.radius);
      creature.mesh.rotation.y=Math.atan2(-Math.sin(orbit),Math.cos(orbit));
      const flap=Math.sin(time*18+creature.phase)*0.72;
      creature.leftWing.rotation.z=-flap;creature.rightWing.rotation.z=flap;
      creature.mesh.rotation.z=Math.sin(time*2.3+creature.phase)*0.08;
    } else {
      const orbit=time*creature.speed+creature.phase;
      creature.mesh.position.set(creature.centerX+Math.cos(orbit)*creature.radius,
        creature.floorY+0.4+Math.sin(time*5+creature.phase)*0.18,
        creature.centerZ+Math.sin(orbit)*creature.radius);
      creature.mesh.rotation.y=-orbit;
      const flap=Math.sin(time*31+creature.phase)*0.62;
      creature.wings[0].rotation.z=0.32+flap;creature.wings[1].rotation.z=-0.32-flap;
    }
  });
}


;

/* --- js/world/spawn-placement.js --- */
function roomSpawnRadius(type='hunter'){
  return type==='boss'?4.2:(type==='spider'?2.35:(type==='beast'?1.65:1.05));
}

function isInsideSpawnExclusion(x,z,exclusion,padding=0){
  return x>exclusion.x0-padding&&x<exclusion.x1+padding&&z>exclusion.z0-padding&&z<exclusion.z1+padding;
}

function roomSpawnPoint(room,seed,options={}){
  const random=seededRandom(seed),grid=room.grid,cells=[];
  const radius=Number.isFinite(options.radius)?options.radius:roomSpawnRadius(options.type||'hunter');
  const bodyHeight=Number.isFinite(options.bodyHeight)?options.bodyHeight:(options.type==='boss'?9:5);
  const exclusions=stageSpawnExclusionsByFloor[room.floorIndex]||[];
  const avoidPoints=options.avoidPoints||[];
  for(let y=1;y<mazeSize-1;y++) for(let x=1;x<mazeSize-1;x++) if(grid[y][x]===0){
    const wx=room.roomX+(x+0.5)*cellSize,wz=room.roomZ+(y+0.5)*cellSize;
    const sx=room.roomX+ROOM_WORLD_SIZE/2,sz=room.roomZ+ROOM_WORLD_SIZE/2;
    if(Math.hypot(wx-sx,wz-sz)<=10) continue;
    if(exclusions.some(exclusion=>isInsideSpawnExclusion(wx,wz,exclusion,radius+0.35))) continue;
    if(avoidPoints.some(point=>Math.hypot(wx-point.x,wz-point.z)<radius+(point.radius||0)+0.7)) continue;
    if(typeof checkWall==='function'&&checkWall(wx,wz,radius,room.floorY,bodyHeight)) continue;
    cells.push({x:wx,z:wz});
  }
  if(!cells.length){
    const fallback={x:room.roomX+ROOM_WORLD_SIZE/2,z:room.roomZ+ROOM_WORLD_SIZE/2};
    const safe=cells.find(point=>point);
    return safe||fallback;
  }
  return cells[Math.floor(random()*cells.length)];
}

function roomPrimaryFacingTarget(room){
  const anchor=stageSpawnFacingTargets[`${room.floorIndex}:${room.roomIndex}`];
  if(anchor) return anchor;
  const edges=getStageRoomEdges(currentLocation,room.floorIndex);
  const neighbors=[];
  edges.forEach(edge=>{
    const [a,b]=edge;
    if(a!==room.roomIndex&&b!==room.roomIndex)return;
    const neighbor=a===room.roomIndex?b:a;
    neighbors.push(neighbor);
  });
  const targetRoom=ROOMS_PER_FLOOR-1;
  if(neighbors.length){
    const distanceFromTarget=new Map([[targetRoom,0]]),queue=[targetRoom];
    while(queue.length){
      const current=queue.shift();
      edges.forEach(edge=>{
        const [a,b]=edge;if(a!==current&&b!==current)return;
        const next=a===current?b:a;
        if(!distanceFromTarget.has(next)){distanceFromTarget.set(next,distanceFromTarget.get(current)+1);queue.push(next);}
      });
    }
    neighbors.sort((a,b)=>(distanceFromTarget.get(a)??999)-(distanceFromTarget.get(b)??999));
    const next=neighbors[0],col=next%ROOM_COLS,row=Math.floor(next/ROOM_COLS);
    return {x:stageBounds.minX+(col+0.5)*ROOM_WORLD_SIZE,z:stageBounds.minZ+(row+0.5)*ROOM_WORLD_SIZE};
  }
  return {x:room.roomX+ROOM_WORLD_SIZE/2,z:room.roomZ+ROOM_WORLD_SIZE/2};
}

function roomSpawnRotation(room,point){
  const target=roomPrimaryFacingTarget(room);
  const dx=target.x-point.x,dz=target.z-point.z;
  return Math.abs(dx)+Math.abs(dz)>0.001?Math.atan2(dx,dz):0;
}

function roomAtWorldPosition(x,z){
  const col=Math.max(0,Math.min(ROOM_COLS-1,Math.floor((x-stageBounds.minX)/ROOM_WORLD_SIZE)));
  const row=Math.max(0,Math.min(ROOM_ROWS-1,Math.floor((z-stageBounds.minZ)/ROOM_WORLD_SIZE)));
  return row*ROOM_COLS+col;
}


;

/* --- js/world/interactables.js --- */
function createGateLever(parent,gate,localX,localZ,floorY,side,worldX,worldZ){
  const group=new THREE.Group();
  const metal=new THREE.MeshStandardMaterial({color:0x534631,metalness:0.78,roughness:0.36});
  const brass=new THREE.MeshStandardMaterial({color:0x9b783f,metalness:0.82,roughness:0.3,emissive:0x241605});
  const base=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.34,0.25,10),metal);
  base.position.y=0.13;group.add(base);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,0.92,8),metal);
  post.position.y=0.68;group.add(post);
  const handle=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.72,0.18),brass);
  handle.position.set(0.22,0.88,0);handle.rotation.z=-0.48;group.add(handle);
  group.position.set(localX,0,localZ);parent.add(group);
  const interactable={type:'gateLever',gate,group,handle,x:worldX,z:worldZ,y:floorY,side};
  gate.levers.push(interactable);worldInteractables.push(interactable);
}

function addShortcutGate(x,z,floorY,locationIndex,floorIndex,options={}){
  const group=new THREE.Group();
  const normalAxisX=options.normalAxis==='x';
  const frameMat=new THREE.MeshStandardMaterial({color:0x302b2e,metalness:0.48,roughness:0.7});
  const panelMat=new THREE.MeshStandardMaterial({color:0x4a292a,metalness:0.38,roughness:0.68});
  const width=5.45,height=10.6,thickness=0.46;
  const gateSpan=width+2*0.26+0.42,gateDepth=Math.max(thickness,0.62);
  const gateX=Number.isFinite(options.postTargetX)?options.postTargetX-(width/2+0.26):x;
  const gateZ=Number.isFinite(options.postTargetZ)?options.postTargetZ:z;
  group.position.set(gateX,floorY,gateZ);group.rotation.y=normalAxisX?Math.PI/2:0;
  const postGeo=new THREE.BoxGeometry(0.42,height+0.5,0.62);
  for(const side of [-1,1]){
    const post=new THREE.Mesh(postGeo,frameMat);post.position.set(side*(width/2+0.26),(height+0.5)/2,0);post.castShadow=true;group.add(post);
  }
  const lintel=new THREE.Mesh(new THREE.BoxGeometry(width+0.95,0.55,0.72),frameMat);
  lintel.position.set(0,height+0.16,0);lintel.castShadow=true;group.add(lintel);
  const panel=new THREE.Mesh(new THREE.BoxGeometry(width,height,thickness),panelMat);
  panel.position.set(0,height/2,0);panel.castShadow=true;panel.receiveShadow=true;group.add(panel);
  const collider=normalAxisX
    ?{minX:gateX-gateDepth/2,maxX:gateX+gateDepth/2,minY:floorY,maxY:floorY+height,minZ:gateZ-gateSpan/2,maxZ:gateZ+gateSpan/2,cx:gateX,cy:floorY+height/2,cz:gateZ,w:gateDepth,h:height,d:gateSpan,floorY}
    :{minX:gateX-gateSpan/2,maxX:gateX+gateSpan/2,minY:floorY,maxY:floorY+height,minZ:gateZ-gateDepth/2,maxZ:gateZ+gateDepth/2,cx:gateX,cy:floorY+height/2,cz:gateZ,w:gateSpan,h:height,d:gateDepth,floorY};
  scene.add(group);envObjects.push({mesh:group});wallColliders.push(collider);
  const gate={group,panel,collider,levers:[],opened:false,opening:false,openElapsed:0,panelStartY:panel.position.y,panelRise:height+0.7,locationIndex,floorIndex,routeRooms:options.routeRooms||[]};
  shortcutGates.push(gate);
  const addLever=(localZ,side)=>createGateLever(group,gate,0,localZ,floorY,side,normalAxisX?gateX+localZ:gateX,normalAxisX?gateZ:gateZ+localZ);
  if(options.farSideOnly) addLever(3.45,normalAxisX?'east':'north');
  else{
    addLever(-3.45,normalAxisX?'west':'south');
    addLever(3.45,normalAxisX?'east':'north');
  }
  const savedGateKey=`${locationIndex}:${floorIndex}`;
  if(campaignProgress?.shortcutGates?.[savedGateKey]){
    gate.opened=true;
    gate.panel.position.y=gate.panelStartY+gate.panelRise;
    wallColliders=wallColliders.filter(box=>box!==gate.collider);
    worldInteractables=worldInteractables.filter(entry=>entry.gate!==gate);
    rebuildWallCollisionGrid();
  }
  return gate;
}

function addStageElevator(x,z,lowerY,upperY,coverUpperShaft=true){
  const group=new THREE.Group();
  const chapelMaps=typeof getChapelTextureAssets==='function'?getChapelTextureAssets():null;
  const surfaces=typeof createSurfaceTextures==='function'?createSurfaceTextures():null;
  const stone=new THREE.MeshStandardMaterial({color:0x5c5e66,map:chapelMaps?.wall,normalMap:surfaces?.wallNormal,normalScale:new THREE.Vector2(0.48,0.48),roughnessMap:surfaces?.wallRoughness,roughness:0.97,metalness:0.02});
  const brass=new THREE.MeshStandardMaterial({color:0x8b6e3e,metalness:0.78,roughness:0.34});
  const shaftHeight=upperY-lowerY+5;
  const railColliders=[];
  const addPlatformRail=(width,height,depth,localX,localZ)=>{
    const rail=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),stone);
    rail.position.set(localX,0.9,localZ);cabin.add(rail);
    const collider={minX:x+localX-width/2,maxX:x+localX+width/2,minY:lowerY+0.475,maxY:lowerY+1.325,minZ:z+localZ-depth/2,maxZ:z+localZ+depth/2,cx:x+localX,cy:lowerY+0.9,cz:z+localZ,w:width,h:height,d:depth,floorY:lowerY,elevatorRail:true};
    railColliders.push(collider);wallColliders.push(collider);
  };
  for(const sx of [-2.85,2.85]) for(const sz of [-2.85,2.85]){
    const beam=new THREE.Mesh(new THREE.BoxGeometry(0.28,shaftHeight,0.28),stone);
    beam.position.set(x+sx,lowerY+shaftHeight/2-0.3,z+sz);beam.castShadow=true;group.add(beam);
  }
  for(const y of [lowerY+0.25,upperY+0.25]){
    for(const side of [-1,1]){
      const across=new THREE.Mesh(new THREE.BoxGeometry(5.9,0.22,0.22),stone);
      across.position.set(x,y,z+side*2.95);group.add(across);
      const along=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.22,5.9),stone);
      along.position.set(x+side*2.95,y,z);group.add(along);
    }
  }
  const cabin=new THREE.Group();
  const platform=new THREE.Mesh(new THREE.BoxGeometry(5.25,0.45,5.25),stone);
  platform.position.y=0.22;platform.castShadow=true;platform.receiveShadow=true;cabin.add(platform);
  const deck=new THREE.Mesh(new THREE.BoxGeometry(4.85,0.08,4.85),stone);
  deck.position.y=0.48;deck.receiveShadow=true;cabin.add(deck);
  for(const side of [-1,1])addPlatformRail(4.7,0.85,0.14,0,side*2.35);
  addPlatformRail(0.14,0.85,4.7,-2.35,0);
  addPlatformRail(0.14,0.85,3.0,2.35,-0.85);
  let topCover=null;
  if(coverUpperShaft){
    topCover=new THREE.Mesh(new THREE.BoxGeometry(6.5,0.14,6.5),stone);
    topCover.position.set(x,upperY-0.07,z);topCover.castShadow=false;topCover.receiveShadow=true;
    topCover.visible=lowerY<upperY-0.7;group.add(topCover);
  }
  cabin.position.set(x,lowerY,z);group.add(cabin);
  scene.add(group);envObjects.push({mesh:group});
  const rideButton=new THREE.Group();
  const button=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.24,0.12,10),brass);button.position.y=0.64;rideButton.add(button);cabin.add(rideButton);
  const elevator={x,z,lowerY,upperY,currentY:lowerY,targetY:lowerY,moving:false,rider:false,group,cabin,topCover,speed:8.5,plateButton:button,plateBaseY:0.64,plateArmed:true,platePressed:false,railColliders};
  stageElevators.push(elevator);
  for(let floorIndex=0;floorIndex<2;floorIndex++){
    const floorY=FLOOR_LEVELS[floorIndex],panelGroup=new THREE.Group(),panelX=x+3.45,panelZ=z+2.95;
    const base=new THREE.Mesh(new THREE.BoxGeometry(0.68,1.25,0.4),stone);base.position.y=0.63;panelGroup.add(base);
    const callButton=new THREE.Mesh(new THREE.SphereGeometry(0.14,10,8),brass);callButton.position.set(0,0.82,0.24);panelGroup.add(callButton);
    panelGroup.position.set(panelX,floorY,panelZ);group.add(panelGroup);
    worldInteractables.push({type:'elevatorCall',elevator,group:panelGroup,x:panelX,z:panelZ,y:floorY,floorIndex});
  }
  return elevator;
}
function addCampaignExit(destination,x,z,floorY){
  const group=new THREE.Group();
  const stone=new THREE.MeshStandardMaterial({color:0x403943,roughness:0.84,metalness:0.12});
  const trim=new THREE.MeshStandardMaterial({color:0x806343,roughness:0.58,metalness:0.62});
  const glow=new THREE.MeshBasicMaterial({color:0x49304f,transparent:true,opacity:0.44,side:THREE.DoubleSide,depthWrite:false});
  for(const side of [-1,1]){
    const post=new THREE.Mesh(new THREE.BoxGeometry(0.42,4.2,0.52),stone);
    post.position.set(side*1.72,2.1,0);post.castShadow=true;group.add(post);
  }
  const lintel=new THREE.Mesh(new THREE.BoxGeometry(4.05,0.5,0.58),trim);
  lintel.position.set(0,4.3,0);lintel.castShadow=true;group.add(lintel);
  const portal=new THREE.Mesh(new THREE.PlaneGeometry(2.75,3.35),glow);
  portal.position.set(0,1.9,0.08);group.add(portal);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.48,0.075,8,24),trim);
  ring.position.set(0,2.05,0.18);group.add(ring);
  group.position.set(x,floorY,z);scene.add(group);envObjects.push({mesh:group});
  const exit={type:'campaignExit',destination,x,z,y:floorY,group};
  worldInteractables.push(exit);
  return exit;
}
function campaignExitPrompt(destination){
  if(destination===0&&currentLocation===LOCATIONS.length-1&&campaignProgress.castleBoss)return 'ВЫХОД — НАЧАТЬ NG+';
  if(destination===1&&!campaignProgress.cityBoss)return 'ВЫХОД ЗАКРЫТ — ПОБЕДИТЕ БОССА';
  if(destination===2){
    if(!campaignProgress.buildingBoss)return 'ВЫХОД ЗАКРЫТ — ПОБЕДИТЕ БОССА';
    if(!campaignProgress.liftActivated)return 'ВЫХОД ЗАКРЫТ — СНАЧАЛА АКТИВИРУЙТЕ ЛИФТ';
  }
  if(destination===3){
    if(!campaignProgress.mountainBoss)return 'ВЫХОД ЗАКРЫТ — ПОБЕДИТЕ БОССА';
    if(!campaignProgress.castleChainShot)return 'ВЫХОД ЗАКРЫТ — СТРЕЛЯЙТЕ ПО ЦЕПИ';
  }
  return 'ПЕРЕЙТИ: '+LOCATIONS[destination];
}

function setElevatorPlatePressed(elevator,pressed){
  if(elevator.platePressed===pressed)return;
  elevator.platePressed=pressed;
  if(elevator.plateButton?.material?.emissive)elevator.plateButton.material.emissive.setHex(pressed?0x38220a:0x241605);
}

function updateStageMechanics(dt){
  if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET)return;
  if(gameMode===GameMode.PLAYING&&hunter&&!stairFallAnimation){
    for(const elevator of stageElevators){
      const overShaft=Math.abs(hunter.position.x-elevator.x)<=3.25&&Math.abs(hunter.position.z-elevator.z)<=3.25;
      const atUpperShaft=Math.abs(hunter.position.y-elevator.upperY)<1.35;
      const covered=!!elevator.topCover?.visible;
      const onPlatform=Math.abs(hunter.position.x-elevator.x)<=2.35&&Math.abs(hunter.position.z-elevator.z)<=2.35&&Math.abs(hunter.position.y-(elevator.currentY+0.4))<2.8;
      const atUpperLanding=!elevator.moving&&!elevator.rider&&Math.abs(elevator.currentY-elevator.upperY)<0.05;
      if(overShaft&&atUpperShaft&&!covered&&!onPlatform&&!atUpperLanding){
        elevator.rider=false;
        startStairFallAnimation(elevator.lowerY,{damageOnLanding:true,damage:50});
        break;
      }
    }
  }
  shortcutGates.forEach(gate=>{
    if(!gate.opening) return;
    gate.openElapsed+=dt;
    const t=Math.min(1,gate.openElapsed/1.5),eased=t*t*(3-2*t);
    gate.panel.position.y=gate.panelStartY+gate.panelRise*eased;
    if(t>=1){
      gate.opening=false;gate.opened=true;
      wallColliders=wallColliders.filter(box=>box!==gate.collider);
      rebuildWallCollisionGrid();
      notify('КОРОТКИЙ ПУТЬ ОТКРЫТ');SaveSystem.save();
    }
  });
  stageElevators.forEach(elevator=>{
    elevator.railColliders.forEach(collider=>{
      collider.minY=elevator.currentY+0.475;collider.maxY=elevator.currentY+1.325;collider.cy=elevator.currentY+0.9;collider.floorY=elevator.currentY;
    });
    const onPlate=gameMode===GameMode.PLAYING&&hunter&&Math.hypot(hunter.position.x-elevator.x,hunter.position.z-elevator.z)<0.78&&Math.abs(hunter.position.y-(elevator.currentY+0.4))<1.25;
    if(!onPlate&&!elevator.moving)elevator.plateArmed=true;
    if(onPlate&&!elevator.moving&&elevator.plateArmed){
      elevator.plateArmed=false;
      elevator.targetY=elevator.currentY<(elevator.lowerY+elevator.upperY)/2?elevator.upperY:elevator.lowerY;
      elevator.rider=true;elevator.moving=true;setElevatorPlatePressed(elevator,true);sfx('liftStart');
    }
    const buttonBlend=Math.min(1,dt*18),buttonY=elevator.plateBaseY+(elevator.platePressed?-0.055:0);
    elevator.plateButton.position.y+=(buttonY-elevator.plateButton.position.y)*buttonBlend;
    const buttonScale=elevator.platePressed?0.72:1;
    elevator.plateButton.scale.y+=(buttonScale-elevator.plateButton.scale.y)*buttonBlend;
    const coverVisible=!elevator.rider&&elevator.currentY<elevator.upperY-0.7;
    if(elevator.topCover&&elevator.topCover.visible!==coverVisible)elevator.topCover.visible=coverVisible;
    if(!elevator.moving) return;
    const direction=Math.sign(elevator.targetY-elevator.currentY);
    elevator.currentY+=direction*elevator.speed*dt;
    if((direction>0&&elevator.currentY>=elevator.targetY)||(direction<0&&elevator.currentY<=elevator.targetY)){
      elevator.currentY=elevator.targetY;elevator.moving=false;
      if(elevator.rider){
        hunter.position.y=elevator.currentY+0.4;
        if(currentLocation===1&&!campaignProgress.liftActivated){campaignProgress.liftActivated=true;SaveSystem.save();notify('ЛИФТ АКТИВИРОВАН — ВЕРХНИЙ ВЫХОД ДОСТУПЕН');}
        currentFloorIndex=elevator.currentY>=(elevator.lowerY+elevator.upperY)/2?1:0;
        updateStageLocationLabel(true);
      }
      elevator.rider=false;
      setElevatorPlatePressed(elevator,false);
      sfx('liftStop');
      notify('ЛИФТ ПРИБЫЛ');
    }
    elevator.cabin.position.y=elevator.currentY;
    if(elevator.rider) hunter.position.y=elevator.currentY+0.4;
  });
}

function setElevatorCallPromptLayout(prompt){
  const buttonRect=prompt.getBoundingClientRect();
  const range=document.createRange();
  range.selectNodeContents(prompt);
  const textRect=range.getBoundingClientRect();
  if(!buttonRect.width||!buttonRect.height||!textRect.width)return;
  const scaledTextLeft=buttonRect.left+(textRect.left-buttonRect.left)*0.5;
  prompt.style.setProperty('--elevator-call-shift-x',`${textRect.right-scaledTextLeft}px`);
  prompt.style.setProperty('--elevator-call-shift-y',`${-buttonRect.height}px`);
  prompt.classList.add('elevator-call-prompt');
}

function resetElevatorCallPromptLayout(prompt){
  prompt.classList.remove('elevator-call-prompt');
  prompt.style.removeProperty('--elevator-call-shift-x');
  prompt.style.removeProperty('--elevator-call-shift-y');
}

function checkWorldInteractableProximity(){
  nearbyWorldInteractable=null;
  if(!hunter||gameMode!==GameMode.PLAYING) return;
  const prompt=$('worldInteractPrompt');
  const menuOpen=['lanternMenu','weaponMenu','gemMenu','teleportMenu','pauseMenu','settingsMenu'].some(id=>$(id)?.classList.contains('active'));
  let nearestSq=4.0*4.0;
  if(!menuOpen&&!player.isAttacking&&!player.isDodging){
    worldInteractables.forEach(item=>{
      if(item.type==='secretWall')return;
      const dx=hunter.position.x-item.x,dz=hunter.position.z-item.z;
      const distanceSq=dx*dx+dz*dz;
      if(distanceSq<nearestSq&&Math.abs(hunter.position.y-item.y)<2.8){nearestSq=distanceSq;nearbyWorldInteractable=item;}
    });
  }
  if(nearbyWorldInteractable){
    if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET&&typeof handleDevSandboxInteraction==='function'){
      const labels={devTravel:nearbyWorldInteractable.label,devShortcut:nearbyWorldInteractable.label,devBossExit:nearbyWorldInteractable.label,devItem:'ПОДОБРАТЬ: '+nearbyWorldInteractable.label,devObject:nearbyWorldInteractable.used?'УЖЕ ИСПОЛЬЗОВАНО':nearbyWorldInteractable.label};
      resetElevatorCallPromptLayout(prompt);
      prompt.textContent=labels[nearbyWorldInteractable.type]||'ИСПОЛЬЗОВАТЬ';
      prompt.classList.add('show');
      return;
    }
    const isElevatorCall=nearbyWorldInteractable.type==='elevatorCall';
    const needsElevatorLayout=isElevatorCall&&!prompt.classList.contains('elevator-call-prompt');
    if(!isElevatorCall)resetElevatorCallPromptLayout(prompt);
    prompt.textContent=nearbyWorldInteractable.type==='gateLever'?'РЫЧАГ — ОТКРЫТЬ КОРОТКИЙ ПУТЬ':
      nearbyWorldInteractable.type==='campaignExit'?campaignExitPrompt(nearbyWorldInteractable.destination):
      nearbyWorldInteractable.type==='elevatorCall'?'ВЫЗВАТЬ ЛИФТ':
      nearbyWorldInteractable.elevator.moving?'ЛИФТ ДВИЖЕТСЯ':'ЛИФТ — ПОДЪЁМ / СПУСК';
    prompt.classList.add('show');
    if(needsElevatorLayout)setElevatorCallPromptLayout(prompt);
  } else {
    resetElevatorCallPromptLayout(prompt);
    prompt.classList.remove('show');
  }
}

function activateNearbyWorldObject(){
  const item=nearbyWorldInteractable;
  if(!item||gameMode!==GameMode.PLAYING) return;
  if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET&&typeof handleDevSandboxInteraction==='function'){
    if(handleDevSandboxInteraction(item))return;
  }
  if(item.type==='secretWall')return;
  if(item.type==='gateLever'){
    const gate=item.gate;
    if(gate.opened||gate.opening){notify('ВОРОТА УЖЕ ОТКРЫВАЮТСЯ');return;}
    if(typeof markStageShortcutRoute==='function')markStageShortcutRoute(gate);
    gate.opening=true;gate.openElapsed=0;
    if(!campaignProgress.shortcutGates)campaignProgress.shortcutGates={};
    campaignProgress.shortcutGates[`${gate.locationIndex}:${gate.floorIndex}`]=true;
    gate.levers.forEach(lever=>lever.handle.material.color.setHex(0x44bb66));
    worldInteractables=worldInteractables.filter(entry=>entry.gate!==gate);
    sfx('lever');sfx('gateOpen');notify('ВОРОТА ОТКРЫВАЮТСЯ');SaveSystem.save();
    return;
  }
  if(item.type==='campaignExit'){
    if(!canEnterLocation(item.destination)){notify(campaignExitPrompt(item.destination));return;}
    const destinationName=LOCATIONS[item.destination];
    if(item.destination===0&&currentLocation===LOCATIONS.length-1){player.ngPlus++;unlockAchievement('ng_plus');notify('NG+'+player.ngPlus+' НАЧИНАЕТСЯ');}
    loadLocation(item.destination);SaveSystem.save();updateHUD();startAmbient();
    notify('ПЕРЕХОД: '+destinationName);
    return;
  }
  if(item.type!=='elevatorCall')return;
  const elevator=item.elevator;
  if(elevator.moving){notify('ЛИФТ УЖЕ ДВИЖЕТСЯ');return;}
  const onPlatform=Math.hypot(hunter.position.x-elevator.x,hunter.position.z-elevator.z)<2.1&&Math.abs(hunter.position.y-(elevator.currentY+0.4))<1.4;
  if(item.type==='elevatorCall'){
    const requestedY=FLOOR_LEVELS[item.floorIndex];
    if(Math.abs(elevator.currentY-requestedY)<0.8){
      if(onPlatform){
        elevator.targetY=item.floorIndex===0?elevator.upperY:elevator.lowerY;
        elevator.rider=true;
      } else {notify('ЛИФТ УЖЕ НА ЭТАЖЕ — ВСТАНЬТЕ НА ПЛАТФОРМУ');return;}
    } else {elevator.targetY=requestedY;elevator.rider=false;}
  }
  elevator.plateArmed=false;elevator.moving=true;sfx('liftStart');
}

;

/* --- js/world/floor-collision.js --- */
function getFloorHeightAt(x,z,currentY=0,previousZ=z,previousX=x){
  if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET&&typeof getDevSandboxFloorHeightAt==='function'){
    const sandboxFloor=getDevSandboxFloorHeightAt(x,z,currentY,previousZ);
    if(sandboxFloor!==null)return sandboxFloor;
  }
  for(const elevator of stageElevators){
    if(elevator.topCover?.visible&&Math.abs(x-elevator.x)<=3.25&&Math.abs(z-elevator.z)<=3.25&&Math.abs(currentY-elevator.upperY)<2.8) return elevator.upperY;
    if(Math.abs(x-elevator.x)<=2.35&&Math.abs(z-elevator.z)<=2.35&&Math.abs(currentY-(elevator.currentY+0.4))<2.8) return elevator.currentY+0.4;
  }
  if(currentLocation===1&&typeof getCathedralExteriorFloorAt==='function'){
    const exteriorFloor=getCathedralExteriorFloorAt(x,z,currentY);
    if(exteriorFloor!==null)return exteriorFloor;
  }
  let inLowerVoid=false;
  if(currentLocation===2){
    for(let i=0;i<mountainFloorVoids.length;i++){
      const hole=mountainFloorVoids[i];
      if(x>=hole.x0&&x<=hole.x1&&z>=hole.z0&&z<=hole.z1){inLowerVoid=true;break;}
    }
  }
  let hasReachable=false,highestReachable=-Infinity;
  for(let i=0;i<FLOOR_LEVELS.length;i++){
    const y=FLOOR_LEVELS[i];
    if(y>currentY+0.6||y<currentY-1.35||(y===0&&inLowerVoid))continue;
    let excludedByStair=false;
    for(let j=0;j<stairs.length;j++){
      const stair=stairs[j];
      if(stair.type==='spiral'){
        const distance=Math.hypot(x-stair.x,z-stair.z);
        if(distance<=stair.radius+stair.width/2+1.8&&Math.abs(y-stair.upperY)<0.001){excludedByStair=true;break;}
        continue;
      }
      const side=stair.axis==='x'?Math.abs(z-stair.z):Math.abs(x-stair.x),along=(stair.axis==='x'?x-stair.x:z-stair.z);
      if(side<=stair.width/2+0.8&&along>=-1&&along<=stair.run+1&&Math.abs(y-stair.upperY)<0.001){excludedByStair=true;break;}
    }
    if(!excludedByStair&&(!hasReachable||y>highestReachable)){hasReachable=true;highestReachable=y;}
  }
  for(let i=0;i<stairs.length;i++){
    const stair=stairs[i];
    if(stair.type==='spiral'){
      if(Math.hypot(x-stair.x,z-stair.z)>stair.radius+stair.width/2+1.8)continue;
      const spiralY=getSpiralStairHeight(stair,x,z,currentY);
      if(spiralY!==null&&spiralY<=currentY+0.8&&spiralY>=currentY-2.0&&(!hasReachable||spiralY>highestReachable)){hasReachable=true;highestReachable=spiralY;}
      continue;
    }
    const side=stair.axis==='x'?Math.abs(z-stair.z):Math.abs(x-stair.x),along=(stair.axis==='x'?x-stair.x:z-stair.z);
    if(side>stair.width/2+0.8||along< -1||along>stair.run+1)continue;
    const previousAlong=stair.axis==='x'?previousX-stair.x:previousZ-stair.z;
    const t=Math.max(0,Math.min(1,along/stair.run));
    const stairY=stair.lowerY+(stair.upperY-stair.lowerY)*t;
    if((stairY<=currentY+0.6&&stairY>=currentY-1.35&&(stairY<=currentY+0.0001||along>previousAlong+0.0001))||stairY<currentY-1.35){
      if(!hasReachable||stairY>highestReachable){hasReachable=true;highestReachable=stairY;}
    }
  }
  if(currentLocation===2){
    for(let i=0;i<mountainWalkableSurfaces.length;i++){
      const surface=mountainWalkableSurfaces[i];
      if(x>=surface.minX&&x<=surface.maxX&&z>=surface.minZ&&z<=surface.maxZ&&surface.y<=currentY+0.6&&surface.y>=currentY-1.35&&(!hasReachable||surface.y>highestReachable)){
        hasReachable=true;highestReachable=surface.y;
      }
    }
  }
  if(hasReachable)return highestReachable;
  if(inLowerVoid&&currentY>=-0.6) return -0.7;
  if(currentLocation===2&&currentY<0) return currentY;
  let closest=FLOOR_LEVELS[0],closestDistance=Math.abs(closest-currentY);
  for(let i=1;i<FLOOR_LEVELS.length;i++){
    const y=FLOOR_LEVELS[i],distance=Math.abs(y-currentY);
    if(distance<closestDistance){closest=y;closestDistance=distance;}
  }
  return closest;
}

function startStairFallAnimation(targetY,options={}){
  if(!hunter||stairFallAnimation)return false;
  stairFallAnimation={startY:hunter.position.y,targetY,elapsed:0,duration:1,...options};
  player.isAttacking=false;player.isDodging=false;
  player.currentAttack=null;player.attackBuffer=false;player.dodgeBuffer=false;player.invincible=false;
  if(typeof cancelActiveAttackCharge==='function')cancelActiveAttackCharge();
  else player.isCharging=false;
  if(typeof moveData.cancel==='function')moveData.cancel();
  else{moveData.active=false;moveData.x=0;moveData.y=0;}
  player.sprintTime=0;
  return true;
}

function updateHunterFloor(previousZ,previousX=hunter?hunter.position.x:0){
  if(!hunter) return;
  if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET){
    hunter.position.y=getFloorHeightAt(hunter.position.x,hunter.position.z,hunter.position.y,previousZ,previousX);
    if(typeof updateDevSandboxLocationLabel==='function')updateDevSandboxLocationLabel(false);
    return;
  }
  if(currentLocation===1&&!stairFallAnimation&&typeof getCathedralFatalFallAt==='function'){
    const fall=getCathedralFatalFallAt(hunter.position.x,hunter.position.z,hunter.position.y);
    if(fall){
      stairFallAnimation={startY:hunter.position.y,targetY:fall.targetY,elapsed:0,duration:1,fatalFall:true,bloodStainPosition:fall.bloodStainPosition};
      player.isAttacking=false;player.isDodging=false;player.currentAttack=null;player.attackBuffer=false;player.dodgeBuffer=false;player.invincible=false;
      if(typeof cancelActiveAttackCharge==='function')cancelActiveAttackCharge();else player.isCharging=false;
      if(typeof moveData.cancel==='function')moveData.cancel();else{moveData.active=false;moveData.x=0;moveData.y=0;}
      player.sprintTime=0;return;
    }
  }
  if(currentLocation===2){
    const fall=mountainFallZones.find(zone=>hunter.position.x>=zone.minX&&hunter.position.x<=zone.maxX&&hunter.position.z>=zone.minZ&&hunter.position.z<=zone.maxZ&&
      (!zone.centerX||Math.hypot(hunter.position.x-zone.centerX,hunter.position.z-zone.centerZ)>=zone.minRadius)&&hunter.position.y>=zone.minY&&hunter.position.y<=zone.maxY);
    if(fall){
      const checkpoint=player.respawnPoint&&(player.respawnPoint.loc===undefined||player.respawnPoint.loc===currentLocation)?player.respawnPoint:null;
      const respawn=checkpoint||{x:stageBounds.minX+cellSize*1.5,z:stageBounds.minZ+cellSize*1.5,y:0};
      player.hp=Math.max(1,player.hp-(fall.damage||25));
      hunter.position.set(respawn.x,respawn.y||0,respawn.z);
      player.screenShake=0.55;
      if(typeof damageFlash==='function') damageFlash();
      sfx('hit');updateHUD();notify('СОРВАЛИСЬ С ОБРЫВА — ВОЗВРАЩЕНИЕ К ПОСЛЕДНЕМУ ФОНАРЮ');
    }
  }
  const x=hunter.position.x,z=hunter.position.z,previousY=hunter.position.y;
  const floorY=getFloorHeightAt(x,z,previousY,Number.isFinite(previousZ)?previousZ:z,Number.isFinite(previousX)?previousX:x);
  let landedOnStair=false;
  for(let i=0;i<stairs.length;i++){
    const stair=stairs[i];
    if(stair.type==='spiral'){
      const spiralY=getSpiralStairHeight(stair,x,z,previousY);
      if(Math.hypot(x-stair.x,z-stair.z)<=stair.radius+stair.width/2+1.8&&spiralY!==null&&Math.abs(floorY-spiralY)<0.35){landedOnStair=true;break;}
      continue;
    }
    const along=stair.axis==='x'?x-stair.x:z-stair.z,side=stair.axis==='x'?Math.abs(z-stair.z):Math.abs(x-stair.x);
    if(side>stair.width/2+0.8||along<0.25||along>stair.run+0.8)continue;
    const stairY=stair.lowerY+(stair.upperY-stair.lowerY)*Math.max(0,Math.min(1,along/stair.run));
    if(stairY>stair.lowerY+0.15&&Math.abs(floorY-stairY)<0.2){landedOnStair=true;break;}
  }
  if(previousY-floorY>1.35&&!stairFallAnimation){
    const damageOnLanding = previousY>=FLOOR_LEVELS[1]-1.35
      && Math.abs(floorY-FLOOR_LEVELS[0])<0.05 && !landedOnStair;
    startStairFallAnimation(floorY,{damageOnLanding});
    return;
  }
  hunter.position.y=floorY;
  const nextFloor=Math.abs(hunter.position.y-FLOOR_LEVELS[1])<FLOOR_HEIGHT/2?1:0;
  if(nextFloor!==currentFloorIndex){ currentFloorIndex=nextFloor; updateStageLocationLabel(true); }
}

function updateStairFallAnimation(dt){
  const fall=stairFallAnimation;
  if(!fall||!hunter) return false;
  fall.elapsed=Math.min(fall.duration,fall.elapsed+Math.max(0,dt));
  const t=fall.duration>0?fall.elapsed/fall.duration:1;
  const eased=t*t*(3-2*t);
  hunter.position.y=fall.startY+(fall.targetY-fall.startY)*eased;
  if(t<1) return true;
  hunter.position.y=fall.targetY;
  stairFallAnimation=null;
  if(fall.fatalFall){die({respawnAtCheckpoint:true,bloodStainPosition:fall.bloodStainPosition});return true;}
  if(fall.damageOnLanding){
    player.hp=Math.max(0,player.hp-(Number.isFinite(fall.damage)?fall.damage:10));
    player.screenShake=Math.max(player.screenShake,0.2);
    if(typeof damageFlash==='function') damageFlash();
    sfx('hit');updateHUD();
  }
  const nextFloor=Math.abs(hunter.position.y-FLOOR_LEVELS[1])<FLOOR_HEIGHT/2?1:0;
  if(nextFloor!==currentFloorIndex){ currentFloorIndex=nextFloor; updateStageLocationLabel(true); }
  if(player.hp<=0&&!player.isDead) die();
  return true;
}

function updateStageLocationLabel(show=false){
  if(!scene || gameMode!==GameMode.PLAYING || !hunter) return;
  if(window.devSandboxActive&&!window.BB_ACTIVE_DUNGEON_PRESET&&typeof updateDevSandboxLocationLabel==='function'){
    updateDevSandboxLocationLabel(show);
    return;
  }
  recordStageRouteRoom();
  const room=roomAtWorldPosition(hunter.position.x,hunter.position.z),label=currentLocation+'-'+currentFloorIndex+'-'+room;
  if(label===lastRoomNotice) return;
  lastRoomNotice=label;
  $('locName').textContent=LOCATIONS[currentLocation]+' · ЭТАЖ '+(currentFloorIndex+1)+' · КОМНАТА '+String(room+1).padStart(2,'0');
  if(show){ $('locName').classList.remove('show'); void $('locName').offsetWidth; $('locName').classList.add('show'); }
}

;

/* --- js/world/architecture.js --- */
function createGothicWall(worldX,worldY,worldZ,w,h,d,isBoundary){
  if(!scene) return null;
  const surfaces = createSurfaceTextures();
  const mat = new THREE.MeshStandardMaterial({color:getLocationVisualPalette(currentLocation).wall,map:surfaces.wall,normalMap:surfaces.wallNormal,normalScale:new THREE.Vector2(0.62,0.62),roughnessMap:surfaces.wallRoughness,roughness:0.92,metalness:0.02});
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  wall.position.set(worldX,worldY,worldZ);
  wall.castShadow = false; wall.receiveShadow = true;
  wall.userData = { minX: worldX - w/2, maxX: worldX + w/2, minY:worldY-h/2, maxY:worldY+h/2, minZ: worldZ - d/2, maxZ: worldZ + d/2, isBoundary, cx: worldX, cy: worldY, cz: worldZ, w, h, d };
  scene.add(wall);
  wallMeshes.push(wall);
  wallColliders.push(wall.userData);

  if(h < 4.5 && !isBoundary){
    const archMat = new THREE.MeshStandardMaterial({color:0x1e1a28, roughness:0.9});
    const arch = new THREE.Mesh(new THREE.BoxGeometry(w*0.7, 0.5, d*0.7), archMat);
    arch.position.set(worldX, worldY+h/2+0.15, worldZ);
    arch.castShadow = true;
    scene.add(arch);
    const deco = {mesh:arch,userData:{cx:worldX, cy:h+0.15, cz:worldZ, minX:1, maxX:-1, minZ:1, maxZ:-1}, material:archMat, visible:true, isDeco:true, isMesh:true, remove(){ scene.remove(arch); }};
    wallMeshes.push(deco);
  }
  return wall;
}
function buildLocationLandmarks(locationIndex,ox,oz){
  if(!scene) return;
  if(locationIndex===2) return;
  const rng=seededRandom(0x51a7+locationIndex*7919),trees=[],rocks=[],props=[];
  const treeGeo=new THREE.CylinderGeometry(0.35,0.62,5,6),pineGeo=new THREE.ConeGeometry(2.2,6,6);
  const rockGeo=new THREE.DodecahedronGeometry(1.25,0),treeMat=new THREE.MeshStandardMaterial({color:0x211c1b,roughness:1});
  const pineMat=new THREE.MeshStandardMaterial({color:0x26362d,roughness:1}),rockMat=new THREE.MeshStandardMaterial({color:locationIndex===3?0x312931:0x4a4643,roughness:0.96});
  const nearStartingChapel=(x,z,padding)=>locationIndex===0&&x>=ox-padding&&x<=ox+ROOM_WORLD_SIZE+padding&&z>=oz-padding&&z<=oz+ROOM_WORLD_SIZE+padding;
  const addInstances=(geometry,material,items)=>{
    if(!items.length)return;const mesh=new THREE.InstancedMesh(geometry,material,items.length),dummy=new THREE.Object3D();
    items.forEach((o,index)=>{dummy.position.set(o.x,o.y,o.z);dummy.rotation.set(o.rx||0,o.ry||0,o.rz||0);dummy.scale.set(o.sx||1,o.sy||1,o.sz||1);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);});
    mesh.castShadow=false;mesh.receiveShadow=true;scene.add(mesh);envObjects.push({mesh});
  };
  // Visually dress route edges and open courtyards with instanced scenery, not hundreds of standalone meshes.
  for(let i=0;i<44;i++){
    const x=ox+8+rng()*(STAGE_WORLD_WIDTH-16),z=oz+8+rng()*(STAGE_WORLD_DEPTH-16);
    if(Math.hypot(x-(ox+12),z-(oz+12))<18)continue;
    const p=rng()<0.5?-1:1;
    if(locationIndex===0){
      const propRotation=rng()*Math.PI*2;
      if(!nearStartingChapel(x,z,2))props.push({x,y:0.45,z,ry:propRotation,sx:1.6,sy:0.9,sz:0.8});
      const treeX=x+p*2,treeZ=z+p*2;
      if(i%2===0&&!nearStartingChapel(treeX,treeZ,14))trees.push({x:treeX,y:2.4,z:treeZ,sy:1.2});
    }
    else if(locationIndex===3&&i<28){props.push({x,y:0.35,z,ry:rng()*Math.PI*2,sx:1.1,sy:0.8,sz:1.4});}
  }
  if(locationIndex===0){
    addInstances(treeGeo,treeMat,trees);addInstances(pineGeo,pineMat,trees.map(t=>({x:t.x,y:t.y+5.1,z:t.z,sx:t.sy,sy:t.sy,sz:t.sy})));
  }
  addInstances(rockGeo,rockMat,rocks);
  if(props.length)addInstances(rockGeo,locationIndex===3?rockMat:new THREE.MeshStandardMaterial({color:0x493b36,roughness:1}),props);
  if(locationIndex===3){
    const webMat=new THREE.LineBasicMaterial({color:0xb9b1a6,transparent:true,opacity:0.22});
    for(let i=0;i<10;i++){
      const x=ox+12+(i%5)*ROOM_WORLD_SIZE,z=oz+12+Math.floor(i/5)*ROOM_WORLD_SIZE;
      const points=[];for(let j=0;j<7;j++)points.push(new THREE.Vector3(x-3+j,8+Math.sin(j/6*Math.PI)*2,z));
      const web=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),webMat);scene.add(web);envObjects.push({mesh:web});
    }
  }
}

;

/* --- js/world/routes/mountain.js --- */
function addBreakableStoneWall(id,x,z,floorY){
  if(campaignProgress.brokenSecrets[id])return;
  const group=new THREE.Group(),stone=new THREE.MeshStandardMaterial({color:0x514b47,roughness:1}),crack=new THREE.MeshBasicMaterial({color:0x181719});
  for(let i=0;i<7;i++){const b=new THREE.Mesh(new THREE.DodecahedronGeometry(0.75+(i%3)*0.12,0),stone);b.position.set((i%3-1)*0.8,0.6+Math.floor(i/3)*0.68,(i%2)*0.2);b.castShadow=false;group.add(b);}
  const fissure=new THREE.Mesh(new THREE.BoxGeometry(0.07,1.1,0.08),crack);fissure.position.set(0,1,0.4);group.add(fissure);
  group.position.set(x,floorY,z);scene.add(group);envObjects.push({mesh:group});
  const collider={minX:x-1.35,maxX:x+1.35,minY:floorY,maxY:floorY+2.2,minZ:z-0.55,maxZ:z+0.55,cx:x,cy:floorY+1.1,cz:z,w:2.7,h:2.2,d:1.1,floorY};wallColliders.push(collider);
  const barrier={id,x,z,y:floorY,group,collider,hp:2};breakableBarriers.push(barrier);
  const interactable={type:'secretWall',x,z,y:floorY,barrier};worldInteractables.push(interactable);
}
function getMountainRouteLayout(ox,oz){
  const bridgeX=ox+3.5*ROOM_WORLD_SIZE,bridgeZ=oz+ROOM_WORLD_SIZE/2;
  const wellX=ox+1.5*ROOM_WORLD_SIZE,wellZ=oz+ROOM_WORLD_SIZE+7;
  const spiralX=ox+3*ROOM_WORLD_SIZE+8,spiralZ=oz+ROOM_WORLD_SIZE*1.5;
  const fallOpenings=[
    {x0:bridgeX-16,x1:bridgeX+16,z0:bridgeZ-5.4,z1:bridgeZ-2.55},
    {x0:bridgeX-16,x1:bridgeX+16,z0:bridgeZ+2.55,z1:bridgeZ+5.4}
  ];
  return {
    bridgeX,bridgeZ,wellX,wellZ,spiralX,spiralZ,
    valleyX:ox+ROOM_WORLD_SIZE/2,valleyZ:oz+ROOM_WORLD_SIZE*1.5,
    lookoutX:bridgeX,lookoutZ:bridgeZ,
    gateX:ox+3.5*ROOM_WORLD_SIZE,gateZ:oz+ROOM_WORLD_SIZE+42,
    wellOpening:{x0:wellX-3.1,x1:wellX+3.1,z0:wellZ-1,z1:wellZ+22},
    spiralOpening:{x0:spiralX-6.8,x1:spiralX+6.8,z0:spiralZ-6.8,z1:spiralZ+6.8},
    fallOpenings,
    fallZones:[
      ...fallOpenings.map(hole=>({minX:hole.x0,maxX:hole.x1,minZ:hole.z0,maxZ:hole.z1,minY:8,maxY:23,damage:25})),
      {minX:spiralX-6.8,maxX:spiralX+6.8,minZ:spiralZ-6.8,maxZ:spiralZ-5.4,minY:-0.5,maxY:1.5,damage:25},
      {minX:spiralX-6.8,maxX:spiralX+6.8,minZ:spiralZ+5.4,maxZ:spiralZ+6.8,minY:-0.5,maxY:1.5,damage:25},
      {minX:spiralX-6.8,maxX:spiralX-5.4,minZ:spiralZ-5.4,maxZ:spiralZ+5.4,minY:-0.5,maxY:1.5,damage:25},
      {minX:spiralX+5.4,maxX:spiralX+6.8,minZ:spiralZ-5.4,maxZ:spiralZ+5.4,minY:-0.5,maxY:1.5,damage:25},
      {minX:ox+119,maxX:ox+149,minZ:oz+70,maxZ:oz+79,minY:-8.5,maxY:-6.4,damage:25},
      {minX:ox+119,maxX:ox+149,minZ:oz+83,maxZ:oz+92,minY:-8.5,maxY:-6.4,damage:25}
    ]
  };
}

function addMountainFloorPatch(x,z,width,depth,floorY,material){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,0.2,depth),material);
  mesh.position.set(x,floorY-0.1,z);mesh.receiveShadow=true;scene.add(mesh);envObjects.push({mesh});
  mountainWalkableSurfaces.push({minX:x-width/2,maxX:x+width/2,minZ:z-depth/2,maxZ:z+depth/2,y:floorY});
  return mesh;
}

function addMountainCliffWall(group,x,y,z,width,height,depth,material){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),material);
  mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
  wallColliders.push({minX:x-width/2,maxX:x+width/2,minY:y-height/2,maxY:y+height/2,minZ:z-depth/2,maxZ:z+depth/2,cx:x,cy:y,cz:z,w:width,h:height,d:depth,floorY:y-height/2});
  return mesh;
}

function addMountainSpiralStair(x,z,lowerY=-8,upperY=0){
  const group=new THREE.Group(),stone=new THREE.MeshStandardMaterial({color:0x55504a,roughness:0.92,bumpMap:createSurfaceTextures().wallBump,bumpScale:0.08});
  const treadGeometry=new THREE.BoxGeometry(1.9,0.2,1.45),steps=40,radius=4.5;
  for(let i=0;i<steps;i++){
    const t=(i+1)/steps,angle=-Math.PI/2+t*Math.PI*3,y=lowerY+(upperY-lowerY)*t;
    const px=x+Math.cos(angle)*radius,pz=z+Math.sin(angle)*radius;
    const tread=new THREE.Mesh(treadGeometry,stone);tread.position.set(px,y-0.1,pz);tread.rotation.y=-angle;tread.castShadow=true;tread.receiveShadow=true;group.add(tread);
    addStairBodyCollider(px,y-0.1,pz,1.9,0.2,1.45,{stairStepTopY:y,spiralStairBody:true},-angle);
    mountainWalkableSurfaces.push({minX:px-1.05,maxX:px+1.05,minZ:pz-0.85,maxZ:pz+0.85,y,spiralStairSurface:true});
  }
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.58,8.4,10),stone);pole.position.set(x,-3.8,z);pole.castShadow=true;group.add(pole);
  wallColliders.push({minX:x-0.58,maxX:x+0.58,minY:lowerY,maxY:upperY,minZ:z-0.58,maxZ:z+0.58,cx:x,cy:(lowerY+upperY)/2,cz:z,w:1.16,h:upperY-lowerY,d:1.16,floorY:lowerY,stairCylinderRadius:0.58});
  scene.add(group);envObjects.push({mesh:group});
}

function buildMountainBridge(x,z,floorY,width,length,material,underground=false){
  const group=new THREE.Group(),plankGeometry=new THREE.BoxGeometry(1.85,0.18,width),count=Math.floor(length/1.72);
  for(let i=0;i<count;i++){
    const px=x-length/2+0.9+i*1.72,plank=new THREE.Mesh(plankGeometry,material);
    plank.position.set(px,floorY-0.09,z);plank.rotation.y=(i%4===0?0.025:0);plank.castShadow=true;plank.receiveShadow=true;group.add(plank);
    mountainWalkableSurfaces.push({minX:px-1.05,maxX:px+1.05,minZ:z-width/2-0.12,maxZ:z+width/2+0.12,y:floorY});
  }
  if(underground){
    const support=new THREE.Mesh(new THREE.BoxGeometry(0.42,3.8,0.42),material);support.position.set(x-length/2+2,floorY-2,z);group.add(support);
    const support2=support.clone();support2.position.x=x+length/2-2;group.add(support2);
  } else {
    const rope=new THREE.MeshStandardMaterial({color:0x44342b,roughness:1});
    for(const side of [-1,1]){
      const rail=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,length,7),rope);rail.rotation.z=Math.PI/2;rail.position.set(x,floorY+1.15,z+side*(width/2+0.25));group.add(rail);
      for(let i=0;i<=count;i+=3){const post=new THREE.Mesh(new THREE.BoxGeometry(0.12,1.25,0.12),rope);post.position.set(x-length/2+i*1.72,floorY+0.62,z+side*(width/2+0.25));group.add(post);}
    }
  }
  scene.add(group);envObjects.push({mesh:group});
}

function buildMountainRoute(ox,oz){
  const route=getMountainRouteLayout(ox,oz),floorY=-8;
  const mx=x=>x+ox+135,mz=z=>z+oz+54;
  mountainFallZones.push(...route.fallZones);
  const rock=new THREE.MeshStandardMaterial({color:0x202a31,roughness:0.98,bumpMap:createSurfaceTextures().wallBump,bumpScale:0.1});
  const wetRock=new THREE.MeshStandardMaterial({color:0x17262b,roughness:0.72,metalness:0.08,emissive:0x061112,emissiveIntensity:0.18});
  const wood=new THREE.MeshStandardMaterial({color:0x49362a,roughness:0.9});
  const cave=new THREE.Group();
  addMountainFloorPatch(mx(-48),mz(27),64,26,floorY,rock);
  addMountainFloorPatch(mx(-22),mz(27),26,26,floorY,wetRock);
  addMountainFloorPatch(mx(24),mz(27),20,26,floorY,rock);
  addMountainFloorPatch(route.spiralX,route.spiralZ,22,24,floorY,rock);
  addMountainCliffWall(cave,mx(-70),-4.9,mz(14.2),24,6,0.6,rock);
  addMountainCliffWall(cave,mx(-33.8),-4.9,mz(14.2),33,6,0.6,rock);
  addMountainCliffWall(cave,mx(-49),-4.9,mz(39.8),65,6,0.6,rock);
  addMountainCliffWall(cave,mx(-81),-4.9,mz(27),0.6,6,26,rock);
  addMountainCliffWall(cave,mx(45),-4.9,mz(27),0.6,6,26,rock);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(35,0.35,26),rock);roof.position.set(mx(-23.5),-2.4,mz(27));cave.add(roof);
  const campRoof=new THREE.Mesh(new THREE.BoxGeometry(20,0.35,26),rock);campRoof.position.set(mx(24),-2.4,mz(27));cave.add(campRoof);
  for(let i=0;i<9;i++){
    const spike=new THREE.Mesh(new THREE.ConeGeometry(0.38+(i%3)*0.12,1.8+(i%2)*0.7,7),rock);
    spike.position.set(mx(-39+(i%5)*6),-3.15,mz(17+Math.floor(i/5)*15));spike.rotation.x=Math.PI;spike.castShadow=true;cave.add(spike);
  }
  scene.add(cave);envObjects.push({mesh:cave});

  addWalkableStaircase(route.wellX,route.wellZ,0,floorY,21,4.8,'stone');
  buildMountainBridge(mx(-1),mz(27),floorY,3.7,30,wood,true);
  addMountainSpiralStair(route.spiralX,route.spiralZ,floorY,0);
  buildMountainBridge(route.bridgeX,route.bridgeZ,FLOOR_HEIGHT,5.1,31,wood,false);

  const trailMaterial=new THREE.MeshStandardMaterial({color:0x565047,roughness:0.95});
  addMountainFloorPatch(route.spiralX,route.spiralZ,10.8,10.8,0,trailMaterial);
  for(let i=0;i<7;i++){
    const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(0.72+(i%3)*0.14,0),trailMaterial);
    stone.position.set(route.valleyX+7+i*6,0.15,route.valleyZ-5-i*2.3);stone.scale.set(1.45,0.45,0.85);stone.rotation.y=i*0.43;stone.receiveShadow=true;cave.add(stone);
  }

  const sceneDress=new THREE.Group(),boulderGeo=new THREE.DodecahedronGeometry(1.4,0),pineGeo=new THREE.ConeGeometry(1.8,5.5,6);
  const pineMat=new THREE.MeshStandardMaterial({color:0x24342b,roughness:1}),trunkMat=new THREE.MeshStandardMaterial({color:0x34281f,roughness:1});
  for(let i=0;i<8;i++){
    const px=route.valleyX-11+(i%4)*7,pz=route.valleyZ-5+Math.floor(i/4)*9;
    const boulder=new THREE.Mesh(boulderGeo,rock);boulder.position.set(px,0.55,pz);boulder.scale.set(1.4+0.2*(i%3),0.8,1.1);boulder.rotation.y=i*0.68;sceneDress.add(boulder);
  }
  for(const [tx,tz] of [[route.valleyX-12,route.valleyZ+8],[route.valleyX+12,route.valleyZ-8],[route.valleyX+20,route.valleyZ+3]]){
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.45,3.6,6),trunkMat);trunk.position.set(tx,1.8,tz);sceneDress.add(trunk);
    const pine=new THREE.Mesh(pineGeo,pineMat);pine.position.set(tx,5.5,tz);pine.castShadow=false;sceneDress.add(pine);
  }
  const tentMat=new THREE.MeshStandardMaterial({color:0x473b36,roughness:1,side:THREE.DoubleSide});
  for(const [tx,tz] of [[route.valleyX+2,route.valleyZ+5],[route.valleyX+10,route.valleyZ+4]]){
    const tent=new THREE.Mesh(new THREE.ConeGeometry(3.2,3.7,4),tentMat);tent.position.set(tx,1.85,tz);tent.rotation.y=Math.PI/4;sceneDress.add(tent);
  }
  const fire=new THREE.Group();
  for(let i=0;i<5;i++){const log=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,1.55,7),wood);log.rotation.z=Math.PI/2;log.rotation.y=i*Math.PI/5;log.position.set(route.valleyX+7,0.22,route.valleyZ+1);fire.add(log);}
  const glow=new THREE.PointLight(0xc05c24,1.3,13,2);glow.position.set(route.valleyX+7,1.2,route.valleyZ+1);fire.add(glow);sceneDress.add(fire);
  scene.add(sceneDress);envObjects.push({mesh:sceneDress});
  const cloudMat=new THREE.MeshBasicMaterial({color:0x4f6270,transparent:true,opacity:0.12,depthWrite:false,side:THREE.DoubleSide});
  for(const [cx,cy,cz,sx,sy] of [[-12,18,-42,92,13],[28,23,-68,120,17],[-42,30,-92,150,20],[0,2,-16,70,8],[-24,5,-34,54,7]]){
    const cloud=new THREE.Mesh(new THREE.PlaneGeometry(sx,sy),cloudMat);cloud.position.set(mx(cx),cy,mz(cz));cloud.rotation.z=0.08;scene.add(cloud);envObjects.push({mesh:cloud});
  }

  const puddle=new THREE.Mesh(new THREE.CircleGeometry(2.8,24),new THREE.MeshStandardMaterial({map:getPuddleWaterTexture(),color:0x839aa3,roughness:0.25,metalness:0.2,transparent:true,opacity:0.72}));
  puddle.scale.setScalar(3);
  puddle.rotation.x=-Math.PI/2;puddle.position.set(mx(-33),floorY+0.015,mz(27));cave.add(puddle);
  const slime=new THREE.Mesh(new THREE.CircleGeometry(1.6,20),new THREE.MeshStandardMaterial({color:0x3b5936,roughness:0.35,transparent:true,opacity:0.62,emissive:0x17220c}));
  slime.rotation.x=-Math.PI/2;slime.position.set(mx(22),floorY+0.02,mz(31));cave.add(slime);
  const torchMat=new THREE.MeshStandardMaterial({color:0x6f5231,emissive:0x321706,emissiveIntensity:0.45});
  for(const [tx,tz] of [[-40,18],[-19,36],[21,18]]){
    const x=mx(tx),z=mz(tz);
    const torch=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.18,1.2,7),torchMat);torch.position.set(x,-5.8,z);cave.add(torch);
    const light=new THREE.PointLight(0x8a4624,0.55,9,2);light.position.set(x,-4.9,z);cave.add(light);
  }
  const random=seededRandom(0x4d4f554e);
  addBatSwarm({floorY},mx(-28),mz(27),random);addBatSwarm({floorY},mx(-47),mz(27),random);
  spawnEnemy('spider',mx(-35),mz(23),floorY);spawnEnemy('spider',mx(-22),mz(31),floorY);
  spawnEnemy('hunter',mx(20),mz(23),floorY);spawnEnemy('hunter',mx(28),mz(32),floorY);
  spawnChest(route.lookoutX+6,route.lookoutZ+5,FLOOR_HEIGHT);
  if(!campaignProgress.brokenSecrets['mountain-cave-reward']){
    const secretX=ox+ROOM_WORLD_SIZE*3.7+7,secretZ=oz+ROOM_WORLD_SIZE*0.8-9;
    const secretLight=new THREE.PointLight(0x5a78b8,0.85,10,2);secretLight.position.set(secretX,2,secretZ);scene.add(secretLight);envObjects.push({mesh:secretLight});
    spawnChest(secretX,secretZ,0);
    const chest=chests[chests.length-1];chest.uniqueRewardKey='mountain-cave-reward';chest.loot={type:'gem',gem:BLOOD_GEMS[2]};
    const crystalMat=new THREE.MeshStandardMaterial({color:0x586da3,emissive:0x182a57,emissiveIntensity:0.7,roughness:0.35,metalness:0.35});
    const crystalGeo=new THREE.OctahedronGeometry(0.72,0),crystals=new THREE.Group();
    for(let i=0;i<4;i++){const crystal=new THREE.Mesh(crystalGeo,crystalMat);crystal.position.set(secretX-3+i*1.8,0.8+(i%2)*0.5,secretZ-3);crystal.rotation.z=0.2*(i%2?1:-1);crystals.add(crystal);}
    scene.add(crystals);envObjects.push({mesh:crystals});
  }
  for(let i=0;i<9;i++){
    const t=i/8,px=route.spiralX+(route.gateX-route.spiralX)*t,pz=route.spiralZ+(route.gateZ-route.spiralZ)*t;
    const trailStone=new THREE.Mesh(new THREE.DodecahedronGeometry(0.62,0),trailMaterial);
    trailStone.position.set(px,0.08,pz);trailStone.scale.set(1.65,0.16,1.05);trailStone.rotation.y=t*1.4;trailStone.receiveShadow=true;scene.add(trailStone);envObjects.push({mesh:trailStone});
  }
}

;

/* --- js/world/routes/chasm.js --- */
function getGothicChasmLayout(ox,oz){
  const centerX=ox+STAGE_WORLD_WIDTH/2,centerZ=oz+STAGE_WORLD_DEPTH/2;
  return {centerX,centerZ,void:{x0:centerX-38,x1:centerX+38,z0:centerZ-26,z1:centerZ+26},lowerZ:centerZ-4,upperZ:centerZ+17};
}
function addGothicChasmDeck(x,z,y,length,width,axis,stone){
  const alongX=axis==='x',deck=new THREE.Mesh(new THREE.BoxGeometry(alongX?length:width,0.42,alongX?width:length),stone);
  deck.position.set(x,y-0.21,z);deck.castShadow=true;deck.receiveShadow=true;scene.add(deck);envObjects.push({mesh:deck});
  mountainWalkableSurfaces.push({minX:x-(alongX?length:width)/2,maxX:x+(alongX?length:width)/2,minZ:z-(alongX?width:length)/2,maxZ:z+(alongX?width:length)/2,y});
  const railMat=new THREE.MeshStandardMaterial({color:0x25282d,roughness:0.88,metalness:0.14});
  const railOffset=(alongX?width:length)/2+0.35;
  for(const side of [-1,1]){
    const rail=new THREE.Mesh(new THREE.BoxGeometry(alongX?length:0.22,1.25,alongX?0.22:length),railMat);rail.position.set(x+(alongX?0:side*railOffset),y+0.62,z+(alongX?side*railOffset:0));rail.castShadow=true;scene.add(rail);envObjects.push({mesh:rail});
    for(let i=0;i<=Math.floor(length/6);i++){
      const t=-length/2+i*6,post=new THREE.Mesh(new THREE.BoxGeometry(alongX?0.22:0.22,1.35,alongX?0.22:0.22),railMat);post.position.set(x+(alongX?t:side*railOffset),y+0.67,z+(alongX?side*railOffset:t));post.castShadow=true;scene.add(post);envObjects.push({mesh:post});
    }
  }
}
function addGothicChasmArch(x,y,z,span,height,depth,material,axis='x'){
  const curve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(-span/2,0,0),new THREE.Vector3(-span*0.43,height*0.58,0),new THREE.Vector3(-span*0.22,height*0.94,0),
    new THREE.Vector3(0,height,0),new THREE.Vector3(span*0.22,height*0.94,0),new THREE.Vector3(span*0.43,height*0.58,0),new THREE.Vector3(span/2,0,0)
  ]);
  const arch=new THREE.Mesh(new THREE.TubeGeometry(curve,28,0.72,8,false),material);arch.position.set(x,y,z);arch.rotation.y=axis==='x'?0:Math.PI/2;arch.castShadow=true;arch.receiveShadow=true;scene.add(arch);envObjects.push({mesh:arch});
  const pillarGeo=new THREE.BoxGeometry(1.65,height,1.65);
  for(const side of [-1,1]){const pillar=new THREE.Mesh(pillarGeo,material);pillar.position.set(x+(axis==='x'?side*span/2:0),y-height/2,z+(axis==='x'?0:side*span/2));pillar.castShadow=true;pillar.receiveShadow=true;scene.add(pillar);envObjects.push({mesh:pillar});}
}
function buildGothicChasmRoute(ox,oz){
  const layout=getGothicChasmLayout(ox,oz),{centerX,centerZ}=layout;
  const surfaces=createSurfaceTextures(),stone=new THREE.MeshStandardMaterial({color:0x101820,map:surfaces.wall,normalMap:surfaces.wallNormal,normalScale:new THREE.Vector2(0.72,0.72),roughnessMap:surfaces.wallRoughness,roughness:0.99,metalness:0.03}),darkStone=new THREE.MeshStandardMaterial({color:0x080d12,roughness:0.99,metalness:0.02});
  const abyss=new THREE.Mesh(new THREE.BoxGeometry(76,0.4,52),new THREE.MeshBasicMaterial({color:0x05090e,transparent:true,opacity:0.86,depthWrite:false}));abyss.position.set(centerX,-24,centerZ);scene.add(abyss);envObjects.push({mesh:abyss});
  const hallFloor=new THREE.Mesh(new THREE.BoxGeometry(58,0.28,58),new THREE.MeshStandardMaterial({color:0x202a31,map:surfaces.floor,normalMap:surfaces.floorNormal,normalScale:new THREE.Vector2(0.5,0.5),roughnessMap:surfaces.floorRoughness,roughness:0.92,metalness:0.08}));
  hallFloor.position.set(centerX,-0.14,layout.lowerZ);hallFloor.receiveShadow=true;scene.add(hallFloor);envObjects.push({mesh:hallFloor});
  mountainWalkableSurfaces.push({minX:centerX-28,maxX:centerX+28,minZ:layout.lowerZ-28,maxZ:layout.lowerZ+28,y:0});
  addGothicChasmDeck(centerX,layout.lowerZ,0,150,7,'x',stone);
  addGothicChasmDeck(centerX,layout.upperZ,FLOOR_HEIGHT,138,6.2,'x',stone);
  addGothicChasmDeck(centerX-26,centerZ,FLOOR_HEIGHT,46,5.4,'z',stone);
  // The lower level is an enclosed cathedral hall; its vault is supplied by the Blender slice.
  // Keep only two distant skyline arches outside the hall sightline.
  addGothicChasmArch(centerX-55,-2,centerZ+38,29,20,6,stone,'x');
  addGothicChasmArch(centerX+48,-3,centerZ-42,32,23,6,stone,'z');
  for(const x of [centerX-58,centerX-34,centerX+34,centerX+58]){
    const pillar=new THREE.Mesh(new THREE.BoxGeometry(3.2,29,3.2),darkStone);pillar.position.set(x,-6,centerZ+8);pillar.castShadow=true;pillar.receiveShadow=true;scene.add(pillar);envObjects.push({mesh:pillar});
  }
  addWalkableStaircase(centerX-49,layout.lowerZ-1,0,FLOOR_HEIGHT,27,5.2,'stone');
  addWalkableStaircase(centerX+42,layout.lowerZ+18,0,FLOOR_HEIGHT,24,4.6,'stone');
  const lanternMat=new THREE.MeshStandardMaterial({color:0x5b4028,roughness:0.82}),flameMat=new THREE.MeshBasicMaterial({color:0xffad55,toneMapped:false});
  [[centerX-63,layout.lowerZ,0xff994d],[centerX-15,layout.lowerZ,0xffb05e],[centerX+35,layout.upperZ,0xff9a4d],[centerX+61,layout.upperZ,0xffb66a]].forEach(([x,z,color])=>{
    const post=new THREE.Mesh(new THREE.BoxGeometry(0.24,2.2,0.24),lanternMat);post.position.set(x,1.1,z);scene.add(post);envObjects.push({mesh:post});
    const flame=new THREE.Mesh(new THREE.SphereGeometry(0.22,8,6),flameMat);flame.position.set(x,2.35,z);scene.add(flame);envObjects.push({mesh:flame});
    const light=new THREE.PointLight(color,1.15,17,2);light.position.set(x,2.3,z);registerGraphicsPointLight(light);scene.add(light);envObjects.push({mesh:light});
  });
  const hallLamp=new THREE.Group(),lampPost=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.18,4.2,8),lanternMat);
  lampPost.position.set(centerX+7,2.1,layout.lowerZ+9);hallLamp.add(lampPost);
  const lampFlame=new THREE.Mesh(new THREE.SphereGeometry(0.28,10,8),flameMat);lampFlame.position.set(centerX+7,4.35,layout.lowerZ+9);hallLamp.add(lampFlame);
  const hallLight=new THREE.PointLight(0xffae62,2.1,24,2);hallLight.position.copy(lampFlame.position);registerGraphicsPointLight(hallLight);hallLamp.add(hallLight);
  scene.add(hallLamp);envObjects.push({mesh:hallLamp});
  const windowFill=new THREE.PointLight(0x6c9bd0,0.82,30,2);windowFill.position.set(centerX,7,layout.lowerZ-25);registerGraphicsPointLight(windowFill);scene.add(windowFill);envObjects.push({mesh:windowFill});
  const fog=new THREE.Mesh(new THREE.PlaneGeometry(110,34),new THREE.MeshBasicMaterial({color:0x8198a8,transparent:true,opacity:0.075,depthWrite:false,side:THREE.DoubleSide}));fog.rotation.x=Math.PI/2;fog.position.set(centerX,-9,centerZ);scene.add(fog);envObjects.push({mesh:fog});
  mountainFallZones.push({minX:layout.void.x0,maxX:layout.void.x1,minZ:layout.void.z0,maxZ:layout.void.z1,minY:-1,maxY:FLOOR_HEIGHT+2,damage:25});
  return layout;
}


;

/* --- js/world/campaign-targets.js --- */
let worldTutorialTimers=[];
let chainTarget=null;
let breakableBarriers=[];
const STREET_COURT_ROCK_REWARD_KEY='street-court-rock-vials';

function buildCampaignTargets(locationIndex,ox,oz){
  if(locationIndex===0){
    if(campaignProgress.brokenSecrets['street-court'])spawnStreetCourtRockRewardChest();
    else addBreakableStoneWall('street-court',ox+ROOM_WORLD_SIZE*2.5,oz+ROOM_WORLD_SIZE*0.55,0);
  }
  if(locationIndex===2){
    addBreakableStoneWall('mountain-cave',ox+ROOM_WORLD_SIZE*3.7,oz+ROOM_WORLD_SIZE*0.8,0);
    const route=getMountainRouteLayout(ox,oz),x=route.gateX,z=route.gateZ,y=0;
    const frame=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0x343039,metalness:0.65,roughness:0.56}),gold=new THREE.MeshStandardMaterial({color:0x80613b,metalness:0.8,roughness:0.35});
    for(const side of [-1,1]){const post=new THREE.Mesh(new THREE.BoxGeometry(0.8,8,0.8),mat);post.position.set(side*4,4,0);frame.add(post);}
    const lintel=new THREE.Mesh(new THREE.BoxGeometry(8.8,0.8,0.8),mat);lintel.position.y=8;frame.add(lintel);
    const bars=new THREE.Mesh(new THREE.BoxGeometry(7.2,6.5,0.35),mat);bars.position.set(0,3.5,0);frame.add(bars);
    const chain=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.11,5.5,8),gold);chain.position.set(0,6.5,0.28);frame.add(chain);frame.position.set(x,y,z);scene.add(frame);envObjects.push({mesh:frame});
    const gateCollider={minX:x-3.6,maxX:x+3.6,minY:y,maxY:y+6.5,minZ:z-0.2,maxZ:z+0.2,cx:x,cy:y+3.25,cz:z,w:7.2,h:6.5,d:0.4,floorY:y};
    const gateOpen=!!campaignProgress.castleChainShot;bars.visible=!gateOpen;chain.visible=!gateOpen;
    if(!gateOpen)wallColliders.push(gateCollider);
    chainTarget={x,y:y+6.5,z:z+0.3,mesh:chain,gate:bars,collider:gateCollider};
    worldInteractables.push({type:'campaignExit',destination:3,x,z:z-2,y});
  }
}
function isStreetCourtRockBarrier(wall){
  return wall?.id==='street-court'&&Math.hypot(wall.x,wall.z+24.1)<=1.5;
}
function spawnStreetCourtRockRewardChest(){
  if(campaignProgress.brokenSecrets[STREET_COURT_ROCK_REWARD_KEY]||chests.some(chest=>chest.uniqueRewardKey===STREET_COURT_ROCK_REWARD_KEY))return null;
  spawnChest(0,-24.1,0,{type:'vial',amount:10});
  const chest=chests[chests.length-1];
  if(chest)chest.uniqueRewardKey=STREET_COURT_ROCK_REWARD_KEY;
  return chest||null;
}
function destroyStreetCourtRockBarrier(wall){
  if(!isStreetCourtRockBarrier(wall)||campaignProgress.brokenSecrets[wall.id])return false;
  campaignProgress.brokenSecrets[wall.id]=true;wall.hp=0;
  if(wall.group.parent)wall.group.parent.remove(wall.group);
  wallColliders=wallColliders.filter(collider=>collider!==wall.collider);
  worldInteractables=worldInteractables.filter(item=>item.barrier!==wall);
  rebuildWallCollisionGrid();
  const debrisPoint=new THREE.Vector3(0,0.6,-24.1);
  spawnRockFragments(debrisPoint,8);spawnBlood(debrisPoint,10,0x68747a);sfx('break');
  spawnStreetCourtRockRewardChest();
  player.screenShake=Math.max(player.screenShake,0.3);
  notify('КАМНИ РАЗРУШЕНЫ — НАЙДЕН СУНДУК');
  SaveSystem.save();
  return true;
}
function breakStreetCourtRockBarrierFromPistol(pAng){
  if(gameMode!==GameMode.PLAYING||currentLocation!==0||!scene||!hunter)return false;
  const wall=breakableBarriers.find(isStreetCourtRockBarrier);
  if(!wall||campaignProgress.brokenSecrets[wall.id])return false;
  const dx=-hunter.position.x,dz=-24.1-hunter.position.z;
  const dy=0.6-(hunter.position.y+0.6),sin=Math.sin(pAng),cos=Math.cos(pAng);
  const along=dx*sin+dz*cos,missX=dx-sin*along,missZ=dz-cos*along;
  if(along<=0||along>22||missX*missX+dy*dy+missZ*missZ>2.25)return false;
  return destroyStreetCourtRockBarrier(wall);
}
function buildCastleInterior(floorRooms,bossRoom){
  const bossY=bossRoom.floorY;
  const webMat=new THREE.MeshBasicMaterial({color:0xb8b2b7,transparent:true,opacity:0.28,side:THREE.DoubleSide,depthWrite:false});
  const webGeo=new THREE.BufferGeometry(),points=[];
  for(let i=0;i<7;i++){const a=i*Math.PI/3;points.push(0,0,0,Math.cos(a)*3,Math.sin(a)*3,0);}
  for(let r=1;r<=3;r++)for(let i=0;i<6;i++){const a=i*Math.PI/3,b=(i+1)*Math.PI/3;points.push(Math.cos(a)*r,Math.sin(a)*r,0,Math.cos(b)*r,Math.sin(b)*r,0);}
  webGeo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const webs=new THREE.Group();
  [[bossRoom.roomX+1,bossRoom.roomZ+1,Math.PI/2],[bossRoom.roomX+ROOM_WORLD_SIZE-1,bossRoom.roomZ+1,Math.PI/2],[bossRoom.roomX+1,bossRoom.roomZ+ROOM_WORLD_SIZE-1,0],[bossRoom.roomX+ROOM_WORLD_SIZE-1,bossRoom.roomZ+ROOM_WORLD_SIZE-1,0]].forEach(([x,z,yaw])=>{
    const web=new THREE.LineSegments(webGeo,webMat);web.position.set(x,bossY+7,z);web.rotation.y=yaw;webs.add(web);
  });
  const cocoonMat=new THREE.MeshStandardMaterial({color:0x665b5c,roughness:0.95});
  [[bossRoom.roomX+12,bossRoom.roomZ+13],[bossRoom.roomX+ROOM_WORLD_SIZE-13,bossRoom.roomZ+ROOM_WORLD_SIZE-12]].forEach(([x,z])=>{
    const cocoon=new THREE.Mesh(new THREE.SphereGeometry(0.75,10,8),cocoonMat);cocoon.position.set(x,bossY+1.6,z);cocoon.scale.y=2.1;cocoon.castShadow=true;webs.add(cocoon);
    const bone=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,1.4,6),cocoonMat);bone.position.set(x+1,bossY+0.3,z+1);bone.rotation.z=0.7;webs.add(bone);
  });
  scene.add(webs);envObjects.push({mesh:webs});
  [floorRooms[0][2],floorRooms[0][7]].filter(room=>room&&(room.floorIndex!==bossRoom.floorIndex||room.roomIndex!==bossRoom.roomIndex)).forEach(room=>{
    const point=roomSpawnPoint(room,room.roomIndex+4901,{type:'spider'});
    const secondPoint=roomSpawnPoint(room,room.roomIndex+5901,{type:'spider',avoidPoints:[{x:point.x,z:point.z,radius:roomSpawnRadius('spider')}]});
    [point,secondPoint].forEach(spawnPoint=>{
      const before=enemies.length;spawnEnemy('spider',spawnPoint.x,spawnPoint.z,room.floorY,roomSpawnRotation(room,spawnPoint));
      const ambush=enemies[before];if(ambush){ambush.ceilingAmbush=true;ambush.ambushRange=8;ambush.ambushDrop=0;}
    });
  });
}
function damageBreakableBarrier(attack){
  if(!hunter)return;
  for(const wall of breakableBarriers){
    if(campaignProgress.brokenSecrets[wall.id]||attack.hitEnv.has(wall.id))continue;
    const dx=wall.x-hunter.position.x,dz=wall.z-hunter.position.z,d=Math.hypot(dx,dz);
    let a=Math.atan2(dx,dz)-attack.facingAngle;while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;
    if(d<attack.attackRange+1.8&&Math.abs(a)<Math.max(attack.attackAngle/2,0.6)&&Math.abs(hunter.position.y-wall.y)<2.5){
      if(isStreetCourtRockBarrier(wall)){attack.hitEnv.add(wall.id);destroyStreetCourtRockBarrier(wall);continue;}
      attack.hitEnv.add(wall.id);wall.hp--;wall.group.children.forEach((piece,i)=>{piece.rotation.z+=(i%2?1:-1)*0.06;});
      if(wall.hp<=0){campaignProgress.brokenSecrets[wall.id]=true;wallColliders=wallColliders.filter(c=>c!==wall.collider);rebuildWallCollisionGrid();wall.group.children.forEach((piece,i)=>{piece.position.y-=0.18+(i%3)*0.12;});sfx('break');player.screenShake=0.3;notify('КАМЕННЫЙ ЗАВАЛ РАЗРУШЕН — СЕКРЕТНЫЙ ПРОХОД ОТКРЫТ');SaveSystem.save();}
    }
  }
}

function damageChapelMoonBreach(attack){
  if(!attack||!hunter||currentLocation!==0||campaignProgress.brokenSecrets[CHAPEL_MOON_BREACH_KEY])return false;
  const chapel=envObjects.find(entry=>entry.mesh&&entry.mesh.userData&&entry.mesh.userData.isOedonChapelFoyer)?.mesh;
  const breach=chapel?.userData?.moonBreach;
  if(!breach?.mesh||!breach.mesh.parent)return false;
  attack.hitEnv=attack.hitEnv||new Set();
  if(attack.hitEnv.has(CHAPEL_MOON_BREACH_KEY)||hunter.position.z<breach.wallZ+0.2)return false;
  if(Math.abs(hunter.position.y-breach.floorY)>1.6)return false;
  const dx=breach.centerX-hunter.position.x,dz=breach.wallZ-hunter.position.z,distance=Math.hypot(dx,dz);
  if(distance>attack.attackRange+1.0)return false;
  let angle=Math.atan2(dx,dz)-attack.facingAngle;
  while(angle>Math.PI)angle-=Math.PI*2;
  while(angle<-Math.PI)angle+=Math.PI*2;
  if(Math.abs(angle)>attack.attackAngle/2)return false;
  if(!attack.isCharged){
    attack.hitEnv.add(CHAPEL_MOON_BREACH_KEY);
    return false;
  }
  attack.hitEnv.add(CHAPEL_MOON_BREACH_KEY);
  const savedHits=Number(campaignProgress.chapelMoonBreachHits),hits=Math.max(0,Math.min(CHAPEL_MOON_BREACH_HITS_REQUIRED-1,Number.isFinite(savedHits)?Math.floor(savedHits):0))+1;
  campaignProgress.chapelMoonBreachHits=hits;
  if(hits<CHAPEL_MOON_BREACH_HITS_REQUIRED){
    sfx('hit');player.screenShake=Math.max(player.screenShake||0,0.2);breach.hits=hits;
    spawnRockFragments(new THREE.Vector3(breach.centerX,breach.floorY+2.3,breach.wallZ),5);
    SaveSystem.save();
    return true;
  }

  campaignProgress.brokenSecrets[CHAPEL_MOON_BREACH_KEY]=true;
  const barrier=breach.mesh,removedColliders=new Set(breach.colliders);
  if(barrier.parent)barrier.parent.remove(barrier);
  barrier.geometry.dispose();
  wallColliders=wallColliders.filter(collider=>!removedColliders.has(collider));
  breach.mesh=null;breach.colliders=[];rebuildWallCollisionGrid();
  addChapelMoonBreachRubble(chapel,breach);
  spawnRockFragments(new THREE.Vector3(breach.centerX,breach.floorY,breach.wallZ),28,{duration:1.6,collapse:{width:1.7,height:5.95,depth:0.72,outwardZ:-1}});
  sfx('break');player.screenShake=Math.max(player.screenShake||0,0.48);
  SaveSystem.save();
  return true;
}

function damageChapelBossExitBreach(attack){
  if(!attack||!hunter||currentLocation!==0||campaignProgress.brokenSecrets[CHAPEL_BOSS_EXIT_BREACH_KEY])return false;
  const group=envObjects.find(entry=>entry.mesh?.userData?.isChapelBossExitBreach)?.mesh;
  const breach=group?.userData?.chapelBossExitBreach;
  if(!breach?.mesh||!breach.mesh.parent)return false;
  attack.hitEnv=attack.hitEnv||new Set();
  // Facing is measured toward the breach, so attacks from either side are valid.
  if(attack.hitEnv.has(CHAPEL_BOSS_EXIT_BREACH_KEY))return false;
  if(Math.abs(hunter.position.y-breach.floorY)>1.6)return false;
  const dx=breach.centerX-hunter.position.x,dz=breach.wallZ-hunter.position.z,distance=Math.hypot(dx,dz);
  if(distance>attack.attackRange+1.0)return false;
  let angle=Math.atan2(dx,dz)-attack.facingAngle;
  while(angle>Math.PI)angle-=Math.PI*2;
  while(angle<-Math.PI)angle+=Math.PI*2;
  if(Math.abs(angle)>attack.attackAngle/2)return false;
  if(!attack.isCharged){attack.hitEnv.add(CHAPEL_BOSS_EXIT_BREACH_KEY);return false;}
  attack.hitEnv.add(CHAPEL_BOSS_EXIT_BREACH_KEY);
  const savedHits=Number(campaignProgress.chapelBossExitBreachHits),hits=Math.max(0,Math.min(CHAPEL_BOSS_EXIT_BREACH_HITS_REQUIRED-1,Number.isFinite(savedHits)?Math.floor(savedHits):0))+1;
  campaignProgress.chapelBossExitBreachHits=hits;
  if(hits<CHAPEL_BOSS_EXIT_BREACH_HITS_REQUIRED){
    sfx('hit');player.screenShake=Math.max(player.screenShake||0,0.2);breach.hits=hits;
    spawnRockFragments(new THREE.Vector3(breach.centerX,breach.floorY+2.5,breach.wallZ),5);
    SaveSystem.save();return true;
  }
  campaignProgress.brokenSecrets[CHAPEL_BOSS_EXIT_BREACH_KEY]=true;
  const barrier=breach.mesh,removedColliders=new Set(breach.colliders);
  if(barrier.parent)barrier.parent.remove(barrier);
  barrier.geometry.dispose();wallColliders=wallColliders.filter(collider=>!removedColliders.has(collider));
  breach.mesh=null;breach.colliders=[];rebuildWallCollisionGrid();addChapelBossExitRubble(breach);
  spawnRockFragments(new THREE.Vector3(breach.centerX,breach.floorY,breach.wallZ),28,{duration:1.6,collapse:{width:4.8,height:7.4,depth:0.72,outwardZ:1}});
  sfx('break');player.screenShake=Math.max(player.screenShake||0,0.48);SaveSystem.save();
  return true;
}

;

/* --- js/world/horizon.js --- */
function createDistantHorizon(locationIndex){
  if(!scene) return;
  if(locationIndex===2) return;
  if(!horizonAssets){
    horizonAssets = {
      house:new THREE.MeshStandardMaterial({color:0x19171b,roughness:1,metalness:0}),
      cathedral:new THREE.MeshStandardMaterial({color:0x211b22,roughness:1,metalness:0}),
      castle:new THREE.MeshStandardMaterial({color:0x15131d,roughness:1,metalness:0}),
      block:new THREE.BoxGeometry(1,1,1),
      roof:new THREE.ConeGeometry(0.55,1,4),
      finial:new THREE.ConeGeometry(0.12,1,6),
    };
  }
  const extent = Math.max(STAGE_WORLD_WIDTH,STAGE_WORLD_DEPTH)/2 + 24;
  const centerX=(stageBounds.minX+stageBounds.maxX)/2,centerZ=(stageBounds.minZ+stageBounds.maxZ)/2;

  for(let side=0;side<4;side++){
    for(let i=0;i<6;i++){
      const along = -extent+4+i*((extent-4)*2/5);
      const x = centerX+(side<2 ? along : (side===2 ? -extent : extent));
      const z = centerZ+(side<2 ? (side===0 ? -extent : extent) : along);
      const group = new THREE.Group();
      const width = 5+Math.random()*4;
      const depth = 5+Math.random()*4;
      const height = locationIndex===1 ? 14+Math.random()*14 : (locationIndex===3 ? 12+Math.random()*14 : 9+Math.random()*13);
      const material = locationIndex===1 ? horizonAssets.cathedral : (locationIndex===3 ? horizonAssets.castle : horizonAssets.house);
      const addPart = (geometry,mat,px,py,pz,sx,sy,sz) => {
        const mesh = new THREE.Mesh(geometry,mat);
        mesh.position.set(px,py,pz);
        mesh.scale.set(sx,sy,sz);
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        group.add(mesh);
      };
      addPart(horizonAssets.block,material,0,height/2,0,width,height,depth);
      const roofH = locationIndex===1 ? height*0.46 : (locationIndex===3 ? height*0.5 : height*0.34);
      addPart(horizonAssets.roof,material,0,height+roofH/2,0,width*0.88,roofH,width*0.88);
      if(locationIndex===1 || i%2===0){
        const spireH = locationIndex===1 ? 6+Math.random()*6 : (locationIndex===3 ? 7+Math.random()*8 : 3+Math.random()*4);
        addPart(horizonAssets.finial,material,0,height+roofH+spireH/2,0,width*0.2,spireH,width*0.2);
      }
      group.position.set(x,0,z);
      scene.add(group);
      envObjects.push({mesh:group});
    }
  }
}

;

/* --- js/world/generation/maze.js --- */
function generateMaze(size,seed){
  const random=seed===undefined?Math.random:seededRandom(seed);
  const grid = [];
  for(let y=0;y<size;y++){grid[y]=[];for(let x=0;x<size;x++)grid[y][x]=1;}
  function carve(x,y){
    grid[y][x] = 0;
    const dirs = [[0,-2],[0,2],[-2,0],[2,0]];
    for(let i=dirs.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[dirs[i],dirs[j]]=[dirs[j],dirs[i]];}
    for(const [dx,dy] of dirs){
      const nx = x+dx, ny = y+dy;
      if(nx>0&&nx<size-1&&ny>0&&ny<size-1&&grid[ny][nx]===1){
        grid[y+dy/2][x+dx/2]=0; carve(nx,ny);
      }
    }
  }
  carve(1,1);
  for(let i=0;i<size*6;i++){
    const x = 1+Math.floor(random()*(size-2));
    const y = 1+Math.floor(random()*(size-2));
    if(grid[y][x]===1){
      const n = [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([nx,ny])=>nx>0&&nx<size-1&&ny>0&&ny<size-1&&grid[ny][nx]===0);
      if(n.length>=2) grid[y][x]=0;
    }
  }
  return grid;
}

;

/* --- js/rendering/world-visibility.js --- */
const _cameraSafeOffsetScratch=new THREE.Vector3();
const _cameraCutoutRaycaster=new THREE.Raycaster();
const _cameraCutoutDirection=new THREE.Vector3();
const _cameraCutoutScreen=new THREE.Vector3();
const _cameraCutoutViewport=new THREE.Vector2();
let _cameraCutoutMesh=null,_cameraCutoutOriginalMaterial=null,_cameraCutoutPatchedMaterial=null,_cameraCutoutLastRaycast=0;
const HUNTER_CAMERA_FADE_START=5.2,HUNTER_CAMERA_FADE_HIDDEN=3.2,HUNTER_CAMERA_FADE_SECONDS=0.24;
const _hunterCameraFadeStates=new Map();
let _hunterCameraFadeAmount=0,_hunterCameraFadeTime=0;

function clearCameraWallCutout(){
  if(_cameraCutoutMesh&&_cameraCutoutPatchedMaterial){
    if(_cameraCutoutMesh.material===_cameraCutoutPatchedMaterial)_cameraCutoutMesh.material=_cameraCutoutOriginalMaterial;
    _cameraCutoutPatchedMaterial.dispose();
  }
  _cameraCutoutMesh=null;_cameraCutoutOriginalMaterial=null;_cameraCutoutPatchedMaterial=null;
}

function restoreHunterCameraFade(){
  _hunterCameraFadeStates.forEach(state=>{
    if(state.mesh.material===state.patched)state.mesh.material=state.original;
    state.patchedMaterials.forEach((material,index)=>{if(material&&material!==state.sourceMaterials[index])material.dispose();});
  });
  _hunterCameraFadeStates.clear();_hunterCameraFadeAmount=0;_hunterCameraFadeTime=0;
}

function ensureHunterCameraFadeMaterials(mesh){
  if(_hunterCameraFadeStates.has(mesh))return _hunterCameraFadeStates.get(mesh);
  const original=mesh.material,sourceMaterials=Array.isArray(original)?original:[original];
  if(!sourceMaterials.some(material=>material&&material.clone))return null;
  const patchedMaterials=sourceMaterials.map(material=>{
    if(!material||!material.clone)return material;
    const clone=material.clone();clone.transparent=true;clone.depthWrite=false;
    return clone;
  });
  const patched=Array.isArray(original)?patchedMaterials:patchedMaterials[0];
  const state={mesh,original,sourceMaterials,patched,patchedMaterials,opacities:sourceMaterials.map(material=>material?.opacity??1)};
  _hunterCameraFadeStates.set(mesh,state);mesh.material=patched;
  return state;
}

function updateHunterCameraFade(cameraPosition,target,blocked,now){
  if(!hunterVisualRoot)return;
  const distance=cameraPosition.distanceTo(target);
  const closeness=blocked?Math.max(0,Math.min(1,(HUNTER_CAMERA_FADE_START-distance)/(HUNTER_CAMERA_FADE_START-HUNTER_CAMERA_FADE_HIDDEN))):0;
  const targetAmount=closeness*closeness*(3-2*closeness);
  const dt=_hunterCameraFadeTime?Math.min(0.1,Math.max(0,(now-_hunterCameraFadeTime)/1000)):0;
  _hunterCameraFadeTime=now;
  const blend=1-Math.exp(-dt/HUNTER_CAMERA_FADE_SECONDS);
  _hunterCameraFadeAmount+=(targetAmount-_hunterCameraFadeAmount)*blend;
  if(_hunterCameraFadeAmount>0.005){
    hunterVisualRoot.traverse(object=>{
      if(!object.isMesh)return;
      for(let parent=object;parent;parent=parent.parent)if(parent.visible===false)return;
      const state=ensureHunterCameraFadeMaterials(object);
      if(state)state.patchedMaterials.forEach((material,index)=>{
        if(material&&material!==state.sourceMaterials[index])material.opacity=state.opacities[index]*(1-_hunterCameraFadeAmount);
      });
    });
  }else if(_hunterCameraFadeStates.size){
    restoreHunterCameraFade();
  }
}

function supportsCameraWallCutout(material){
  return !!material&&!Array.isArray(material)&&!material.transparent&&!material.isShaderMaterial&&
    (material.isMeshStandardMaterial||material.isMeshPhongMaterial||material.isMeshLambertMaterial||material.isMeshBasicMaterial);
}

function makeCameraCutoutMaterial(mesh){
  const source=mesh.material;
  if(!supportsCameraWallCutout(source)||!source.clone)return false;
  const material=source.clone(),previousCompile=material.onBeforeCompile,previousKey=material.customProgramCacheKey;
  const uniforms={center:{value:new THREE.Vector2()},radii:{value:new THREE.Vector2(1,1)}};
  material.transparent=true;material.depthWrite=false;
  material.onBeforeCompile=(shader,renderer)=>{
    if(previousCompile)previousCompile(shader,renderer);
    shader.uniforms.uCameraCutoutCenter=uniforms.center;
    shader.uniforms.uCameraCutoutRadii=uniforms.radii;
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 uCameraCutoutCenter;\nuniform vec2 uCameraCutoutRadii;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\nfloat cameraCutoutDistance=length((gl_FragCoord.xy-uCameraCutoutCenter)/max(uCameraCutoutRadii,vec2(1.0)));\ndiffuseColor.a*=smoothstep(0.78,1.0,cameraCutoutDistance);');
  };
  material.customProgramCacheKey=()=>`${previousKey?previousKey.call(source):''}|camera-wall-cutout-v1`;
  material.userData={...material.userData,cameraWallCutoutUniforms:uniforms};
  material.needsUpdate=true;
  _cameraCutoutMesh=mesh;_cameraCutoutOriginalMaterial=source;_cameraCutoutPatchedMaterial=material;
  mesh.material=material;
  return true;
}

function isHunterCameraCutoutTarget(object){
  for(let node=object;node;node=node.parent)if(node===hunter||node===hunterVisual)return true;
  return false;
}

const _cameraCutoutCandidates=[];
function collectCameraCutoutCandidates(){
  _cameraCutoutCandidates.length=0;
  scene.traverse(object=>{
    if(!object.isMesh||isHunterCameraCutoutTarget(object)||object.userData?.cameraCutoutIgnore)return;
    const material=object.material;
    if(object===_cameraCutoutMesh||supportsCameraWallCutout(material)&&material.opacity>=0.98)_cameraCutoutCandidates.push(object);
  });
  return _cameraCutoutCandidates;
}

function updateCameraWallCutout(cameraPosition,target,blocked){
  const now=performance.now();
  updateHunterCameraFade(cameraPosition,target,blocked,now);
  if(!blocked||!renderer||!camera||!scene){clearCameraWallCutout();return;}
  if(now-_cameraCutoutLastRaycast>=90){
    _cameraCutoutLastRaycast=now;
    const direction=_cameraCutoutDirection.copy(target).sub(cameraPosition),distance=direction.length();
    if(distance>0.5){
      _cameraCutoutRaycaster.set(cameraPosition,direction.divideScalar(distance));
      _cameraCutoutRaycaster.near=0.05;_cameraCutoutRaycaster.far=distance-0.3;
      const hits=_cameraCutoutRaycaster.intersectObjects(collectCameraCutoutCandidates(),false);
      const obstruction=hits.find(hit=>{
        const object=hit.object,material=object.material;
        return object.isMesh&&!isHunterCameraCutoutTarget(object)&&!object.userData?.cameraCutoutIgnore&&
          (object===_cameraCutoutMesh||supportsCameraWallCutout(material)&&material.opacity>=0.98);
      });
      if(obstruction&&obstruction.object!==_cameraCutoutMesh){
        clearCameraWallCutout();
        makeCameraCutoutMaterial(obstruction.object);
      }else if(!obstruction)clearCameraWallCutout();
    }
  }
  if(!_cameraCutoutPatchedMaterial)return;
  camera.updateMatrixWorld();
  _cameraCutoutScreen.copy(target).project(camera);
  renderer.getDrawingBufferSize(_cameraCutoutViewport);
  const depth=Math.max(0.5,cameraPosition.distanceTo(target));
  const halfHeight=depth*Math.tan(THREE.MathUtils.degToRad(camera.fov*0.5));
  const radiusY=3*Math.min(_cameraCutoutViewport.y*0.22,Math.max(1.2,hunterVisualHeight*0.34)*_cameraCutoutViewport.y/(2*halfHeight));
  const uniforms=_cameraCutoutPatchedMaterial.userData.cameraWallCutoutUniforms;
  uniforms.center.value.set((_cameraCutoutScreen.x*0.5+0.5)*_cameraCutoutViewport.x,(_cameraCutoutScreen.y*0.5+0.5)*_cameraCutoutViewport.y);
  uniforms.radii.value.set(radiusY*0.62,radiusY);
}

function segmentAabbEntry(start,end,box,padding=0){
  if(!box||!Number.isFinite(box.minX)||!Number.isFinite(box.maxX)||!Number.isFinite(box.minY)||!Number.isFinite(box.maxY)||!Number.isFinite(box.minZ)||!Number.isFinite(box.maxZ))return null;
  let tMin=0,tMax=1,origin,delta,a,b;
  const minX=box.minX-padding,maxX=box.maxX+padding,minY=box.minY-padding,maxY=box.maxY+padding,minZ=box.minZ-padding,maxZ=box.maxZ+padding;
  origin=start.x;delta=end.x-start.x;
  if(Math.abs(delta)<1e-8){if(origin<minX||origin>maxX)return null;}
  else{a=(minX-origin)/delta;b=(maxX-origin)/delta;tMin=Math.max(tMin,Math.min(a,b));tMax=Math.min(tMax,Math.max(a,b));if(tMin>tMax)return null;}
  origin=start.y;delta=end.y-start.y;
  if(Math.abs(delta)<1e-8){if(origin<minY||origin>maxY)return null;}
  else{a=(minY-origin)/delta;b=(maxY-origin)/delta;tMin=Math.max(tMin,Math.min(a,b));tMax=Math.min(tMax,Math.max(a,b));if(tMin>tMax)return null;}
  origin=start.z;delta=end.z-start.z;
  if(Math.abs(delta)<1e-8){if(origin<minZ||origin>maxZ)return null;}
  else{a=(minZ-origin)/delta;b=(maxZ-origin)/delta;tMin=Math.max(tMin,Math.min(a,b));tMax=Math.min(tMax,Math.max(a,b));if(tMin>tMax)return null;}
  if(tMax<0||tMin>1)return null;
  return Math.max(0,tMin);
}
function getCameraSafePosition(target,desired,out=new THREE.Vector3()){
  const offset=_cameraSafeOffsetScratch.copy(desired).sub(target),distance=offset.length();
  if(distance<1e-6)return out.copy(desired);
  let safeDistance=distance;
  const cameraWallCandidates=wallCollisionCandidates;
  cameraWallCandidates.clear();
  if(wallCollisionGrid.size){
    const minCellX=Math.floor(Math.min(target.x,desired.x)/WALL_GRID_SIZE),maxCellX=Math.floor(Math.max(target.x,desired.x)/WALL_GRID_SIZE);
    const minCellZ=Math.floor(Math.min(target.z,desired.z)/WALL_GRID_SIZE),maxCellZ=Math.floor(Math.max(target.z,desired.z)/WALL_GRID_SIZE);
    for(let cellX=minCellX;cellX<=maxCellX;cellX++)for(let cellZ=minCellZ;cellZ<=maxCellZ;cellZ++){
      const key=wallGridKey(cellX*WALL_GRID_SIZE+WALL_GRID_SIZE/2,cellZ*WALL_GRID_SIZE+WALL_GRID_SIZE/2);
      const bucket=wallCollisionGrid.get(key);
      if(bucket)for(let i=0;i<bucket.length;i++)cameraWallCandidates.add(bucket[i]);
    }
  }else{
    for(let i=0;i<wallColliders.length;i++)cameraWallCandidates.add(wallColliders[i]);
  }
  for(const box of cameraWallCandidates){
    const entry=segmentAabbEntry(target,desired,box,CAMERA_COLLISION_PADDING);
    if(entry!==null&&entry>1e-4)safeDistance=Math.min(safeDistance,Math.max(0.25,entry*distance));
  }
  cameraWallCandidates.clear();
  const dy=desired.y-target.y;
  if(Math.abs(dy)>1e-8){
    for(let i=0;i<floorMeshes.length;i++){
      const ceiling=floorMeshes[i];
      if(!ceiling.userData?.isCeiling)continue;
      const ceilingY=ceiling.userData?.surfaceY??ceiling.position.y;
      const t=(ceilingY-target.y)/dy;
      if(t<=1e-4||t>=1)continue;
      const x=target.x+(desired.x-target.x)*t,z=target.z+(desired.z-target.z)*t;
      const bounds=ceiling.userData?.bounds;
      const regions=ceiling.userData?.surfaceRegions|| (bounds?[bounds]:null);
      if(regions){
        const intersectsSurface=regions.some(region=>x>=region.minX-CAMERA_COLLISION_PADDING&&x<=region.maxX+CAMERA_COLLISION_PADDING&&z>=region.minZ-CAMERA_COLLISION_PADDING&&z<=region.maxZ+CAMERA_COLLISION_PADDING);
        if(!intersectsSurface)continue;
      }else{
        const width=ceiling.geometry?.parameters?.width||0,depth=ceiling.geometry?.parameters?.height||0;
        if(Math.abs(x-ceiling.position.x)>width/2+CAMERA_COLLISION_PADDING||Math.abs(z-ceiling.position.z)>depth/2+CAMERA_COLLISION_PADDING)continue;
      }
      const safeY=ceilingY+(dy>0?-CAMERA_COLLISION_PADDING:CAMERA_COLLISION_PADDING);
      const safeT=(safeY-target.y)/dy;
      if(safeT>0)safeDistance=Math.min(safeDistance,safeT*distance);
    }
  }
  return out.copy(target).addScaledVector(offset.normalize(),Math.max(0.25,safeDistance));
}

;

/* --- js/world/resource-lifecycle.js --- */
// Поколение меняется при любой очистке мира, включая переход в меню/сон.
let worldLoadGeneration=0;
const worldAssetTextures=new WeakMap();

function isWorldLoadCurrent(generation,locationIndex){
  return generation===worldLoadGeneration&&currentLocation===locationIndex&&!!scene&&
    (gameMode===GameMode.PLAYING||gameMode===GameMode.PAUSED);
}
function ownWorldAssetTexture(root,texture){
  if(!texture||!texture.isTexture)return;
  let owned=worldAssetTextures.get(root);
  if(!owned){owned=new Set();worldAssetTextures.set(root,owned);}
  owned.add(texture);
}
function ownWorldAssetResources(root){
  if(!root||typeof root.traverse!=='function')return;
  root.traverse(node=>{
    const materials=Array.isArray(node.material)?node.material:[node.material];
    materials.forEach(material=>{
      if(material)Object.values(material).forEach(value=>ownWorldAssetTexture(root,value));
    });
  });
}
function disposeDetachedWorldAsset(root){
  ownWorldAssetResources(root);
  disposeWorldAssetWithDetachedMeshes(root,{geometries:new Set(),materials:new Set()},
    {geometries:new Set(),materials:new Set(),textures:new Set()});
}

function collectSharedWorldResources(){
  const shared={geometries:new Set(),materials:new Set()};
  const addRoot=root=>{
    if(!root||typeof root.traverse!=='function') return;
    root.traverse(node=>{
      if(node.geometry) shared.geometries.add(node.geometry);
      if(node.material){
        const materials=Array.isArray(node.material)?node.material:[node.material];
        materials.forEach(material=>{if(material) shared.materials.add(material);});
      }
    });
  };
  const addCache=cache=>Object.values(cache||{}).forEach(resource=>{
    if(resource&&resource.isBufferGeometry) shared.geometries.add(resource);
    if(resource&&resource.isMaterial) shared.materials.add(resource);
  });
  addRoot(hunterModelSource);
  addRoot(spiderModelBundle&&spiderModelBundle.scene);
  addRoot(spiderFallbackBundle&&spiderFallbackBundle.scene);
  addRoot(darkSpiderModelBundle&&darkSpiderModelBundle.scene);
  addRoot(hunterEnemyBundle&&hunterEnemyBundle.scene);
  Object.values(extraModelBundles||{}).forEach(bundle=>addRoot(bundle&&bundle.scene));
  addCache(cryptAtmosphereAssets);
  addCache(horizonAssets);
  return shared;
}

function disposeWorldObjectResources(root,shared,disposed){
  if(!root||typeof root.traverse!=='function') return;
  root.traverse(node=>{
    const geometry=node.geometry;
    if(geometry&&!shared.geometries.has(geometry)&&!disposed.geometries.has(geometry)){
      disposed.geometries.add(geometry);
      geometry.dispose();
    }
    if(node.material){
      const materials=Array.isArray(node.material)?node.material:[node.material];
      materials.forEach(material=>{
        if(material&&!shared.materials.has(material)&&!disposed.materials.has(material)){
          disposed.materials.add(material);
          material.dispose();
        }
      });
    }
  });
  // Только текстуры этого GLB, а не chapel/PBR/horizon-кэши.
  const owned=worldAssetTextures.get(root);
  if(owned){
    if(!disposed.textures)disposed.textures=new Set();
    owned.forEach(texture=>{
      if(!disposed.textures.has(texture)){disposed.textures.add(texture);texture.dispose();}
    });
    worldAssetTextures.delete(root);
  }
}
function disposeWorldAssetWithDetachedMeshes(root,shared,disposed){
  disposeWorldObjectResources(root,shared,disposed);
  const detached=root&&root.userData&&root.userData.detachedRockMeshes;
  if(!Array.isArray(detached))return;
  detached.forEach(mesh=>disposeWorldObjectResources(mesh,shared,disposed));
  detached.length=0;
}

function clearWorld(){
  worldLoadGeneration++;
  if(typeof restoreHunterCameraFade==='function')restoreHunterCameraFade();
  if(typeof clearCameraWallCutout==='function')clearCameraWallCutout();
  if(typeof stopAmbient==='function')stopAmbient();
  if(!scene) return;
  if(typeof clearGraphicsPointLights==='function')clearGraphicsPointLights();
  if(typeof resetCathedralGroundTierAtmosphere==='function')resetCathedralGroundTierAtmosphere();
  flameGlowLightSlots.forEach(light=>scene.remove(light));
  altarFireRefs.length=0;altarEmberRefs.length=0;roomFlameGlowRefs.length=0;torchParticleSystems.length=0;flameGlowLightRefs.length=0;flameGlowAnchors.length=0;flameGlowLightSlots.length=0;flameGlowLastSelectionTime=null;altarFireLight=null;
  if(worldTutorialTimers) worldTutorialTimers.forEach(clearTimeout);
  worldTutorialTimers=[];
  clearEnemyModelAttachQueue();
  const shared=collectSharedWorldResources(),disposed={geometries:new Set(),materials:new Set()};
  const removeObject=object=>{
    if(!object) return;
    scene.remove(object);
    disposeWorldAssetWithDetachedMeshes(object,shared,disposed);
  };
  [...enemies,...chests,...hiddenChestRecords,...lanterns,...envObjects].forEach(object=>removeObject(object&&object.mesh));
  floorMeshes.forEach(removeObject);
  wallMeshes.forEach(wall=>removeObject(wall&&(wall.mesh||(!wall.isDeco?wall:null))));
  dustMotes.forEach(mote=>removeObject(mote&&mote.mesh));
  ambientCreatures.forEach(creature=>removeObject(creature&&creature.mesh));
  attackTrails.forEach(trail=>{removeObject(trail&&trail.mesh);if(trail&&trail.light) scene.remove(trail.light);});
  parryIndicators.forEach(indicator=>removeObject(indicator&&indicator.mesh));
  toolProjectiles.forEach(projectile=>removeObject(projectile&&projectile.mesh));
  bloodParticles.forEach(particle=>removeObject(particle&&particle.mesh));
  removeObject(doll);
  removeObject(workshop);
  removeObject(waystone);
  removeObject(bloodStainMesh);
  bloodStainMesh = null;
  if(typeof releaseCathedralPbrSurfaceResources==='function')releaseCathedralPbrSurfaceResources();
  enemies = []; breakableBarrels = []; wallMeshes = []; wallColliders=[]; floorMeshes=[]; stairs=[]; chests = []; hiddenChestRecords = []; lanterns = []; envObjects = [];
  bloodParticles=[];dustMotes = []; ambientCreatures=[]; attackTrails = []; parryIndicators = []; toolProjectiles = [];
  mountainWalkableSurfaces=[];mountainFallZones=[];mountainFloorVoids=[];
  if(typeof cathedralExteriorBounds!=='undefined'){cathedralExteriorBounds=null;cathedralExteriorSurfaces=[];cathedralExteriorRamps=[];cathedralFatalFallZones=[];}
  doll = null; workshop = null; waystone = null;
  nearbyLantern = null; nearbyDoll = false; nearbyWorldInteractable=null;
  shortcutGates=[]; stageElevators=[]; worldInteractables=[]; chainTarget=null; breakableBarriers=[];
  if(typeof wallCollisionGrid!=='undefined')wallCollisionGrid.clear();
  if(typeof window.resetDevSandboxTracking==='function')window.resetDevSandboxTracking();
}

;

/* --- js/entities/health-bars.js --- */
function addHPBar(g,size){
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(size,size*0.13), new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.75,depthTest:false}));
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(size,size*0.13), new THREE.MeshBasicMaterial({color:0xaa0000,depthTest:false}));
  bg.position.set(0,size*1.3,0); fill.position.set(0,size*1.3,0.001);
  bg.renderOrder = 999; fill.renderOrder = 1000;
  g.add(bg); g.add(fill);
  return {bg,fill,baseSize:size};
}


;

/* --- js/world/visuals/regions.js --- */
const LOCATION_VISUAL_PALETTES = [
  { wall:0xa6abb5, floor:0x59616d, ceiling:0x41414a },
  { wall:0x82766b, floor:0x57504a, ceiling:0x38332f },
  { wall:0x6f8993, floor:0x52656d, ceiling:0x34464e },
  { wall:0x796b82, floor:0x51485f, ceiling:0x332c40 }
];

function getLocationVisualPalette(locationIndex=currentLocation){
  const index=Number.isInteger(locationIndex)?Math.max(0,Math.min(LOCATION_VISUAL_PALETTES.length-1,locationIndex)):0;
  return LOCATION_VISUAL_PALETTES[index];
}

function collectRegionalWallFaces(rooms,seed,skipStartingChapel=false){
  const faces=[],seen=new Set();
  const add=(room,x,y,side)=>{
    const wx=room.roomX+(x+0.5)*cellSize,wz=room.roomZ+(y+0.5)*cellSize;
    let face;
    if(side==='north') face={x:wx,z:room.roomZ+y*cellSize+0.38,yaw:0,nx:0,nz:1};
    else if(side==='south') face={x:wx,z:room.roomZ+(y+1)*cellSize-0.38,yaw:0,nx:0,nz:-1};
    else if(side==='west') face={x:room.roomX+x*cellSize+0.38,z:wz,yaw:Math.PI/2,nx:1,nz:0};
    else face={x:room.roomX+(x+1)*cellSize-0.38,z:wz,yaw:Math.PI/2,nx:-1,nz:0};
    face.floorY=room.floorY;face.roomIndex=room.roomIndex;face.floorIndex=room.floorIndex;
    const key=[face.floorY,face.x,face.z,face.yaw].map(value=>Math.round(value*10)).join(':');
    if(!seen.has(key)){seen.add(key);faces.push(face);}
  };
  rooms.forEach(room=>{
    if(skipStartingChapel&&room.floorIndex===0&&room.roomIndex===0)return;
    const blocked=(x,y)=>x>=0&&y>=0&&x<mazeSize&&y<mazeSize&&room.grid[y][x]===1;
    for(let y=1;y<mazeSize-1;y++)for(let x=1;x<mazeSize-1;x++)if(room.grid[y][x]===0){
      if(blocked(x,y-1))add(room,x,y,'north');
      if(blocked(x,y+1))add(room,x,y,'south');
      if(blocked(x-1,y))add(room,x,y,'west');
      if(blocked(x+1,y))add(room,x,y,'east');
    }
  });
  const random=seededRandom(seed>>>0);
  for(let i=faces.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[faces[i],faces[j]]=[faces[j],faces[i]];}
  return faces;
}

function addArchedWallDetails(group,rooms,options){
  const faces=collectRegionalWallFaces(rooms,options.seed,options.skipStartingChapel).slice(0,options.maxPanels);
  if(!faces.length)return faces;
  const width=options.width,height=options.height,baseY=options.baseY;
  const panelGeometry=new THREE.ShapeGeometry(makeLancetShape(width,height));
  const panelMaterial=new THREE.MeshStandardMaterial({
    color:options.panelMap?0xffffff:options.panelColor,map:options.panelMap||null,
    emissive:options.emissive||0x000000,emissiveIntensity:options.emissiveIntensity||0,
    roughness:0.94,side:THREE.DoubleSide
  });
  const panels=new THREE.InstancedMesh(panelGeometry,panelMaterial,faces.length),dummy=new THREE.Object3D();
  faces.forEach((face,index)=>{
    dummy.position.set(face.x,face.floorY+baseY,face.z);
    dummy.rotation.set(0,face.yaw,0);dummy.scale.set(1,1,1);dummy.updateMatrix();panels.setMatrixAt(index,dummy.matrix);
  });
  panels.instanceMatrix.needsUpdate=true;panels.castShadow=false;panels.receiveShadow=false;group.add(panels);

  const positions=[],half=width/2;
  const outline=[[-half,0],[half,0],[half,height*0.62],[width*0.43,height*0.79],[width*0.28,height*0.93],[0,height],[-width*0.28,height],[-width*0.43,height*0.79],[-half,height*0.62],[-half,0]];
  const addSegment=(face,a,b)=>{
    const toWorld=(point)=>{
      const lx=point[0],ly=point[1],lz=0.085;
      return [face.x+lx*Math.cos(face.yaw)+lz*Math.sin(face.yaw),face.floorY+baseY+ly,face.z-lx*Math.sin(face.yaw)+lz*Math.cos(face.yaw)];
    };
    positions.push(...toWorld(a),...toWorld(b));
  };
  faces.forEach(face=>{
    for(let i=0;i<outline.length-1;i++)addSegment(face,outline[i],outline[i+1]);
    (options.crossbars||[]).forEach(y=>addSegment(face,[-width*0.38,y],[width*0.38,y]));
    if(options.pilasters){
      addSegment(face,[-width*0.56,0],[-width*0.56,height*0.64]);
      addSegment(face,[width*0.56,0],[width*0.56,height*0.64]);
    }
  });
  const frameGeometry=new THREE.BufferGeometry();
  frameGeometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  frameGeometry.computeBoundingSphere();
  const frameMaterial=new THREE.LineBasicMaterial({color:options.frameColor,transparent:true,opacity:0.92});
  group.add(new THREE.LineSegments(frameGeometry,frameMaterial));

  if(options.boarded){
    const boardGeometry=new THREE.BoxGeometry(width*0.88,0.17,0.10);
    const boardMaterial=new THREE.MeshStandardMaterial({color:0x60452f,roughness:0.93});
    const boards=new THREE.InstancedMesh(boardGeometry,boardMaterial,faces.length*3),roll=new THREE.Quaternion();
    let index=0;
    faces.forEach(face=>[0.72,1.58,2.42].forEach((heightOffset,slat)=>{
      dummy.position.set(face.x,face.floorY+baseY+heightOffset,face.z);
      dummy.quaternion.setFromAxisAngle(new THREE.Vector3(0,1,0),face.yaw);
      roll.setFromAxisAngle(new THREE.Vector3(0,0,1),(slat%2?1:-1)*0.055);
      dummy.quaternion.multiply(roll);dummy.scale.set(slat===1?0.9:1,1,1);dummy.updateMatrix();boards.setMatrixAt(index++,dummy.matrix);
    }));
    boards.instanceMatrix.needsUpdate=true;boards.castShadow=false;boards.receiveShadow=false;group.add(boards);
    const nailGeometry=new THREE.BoxGeometry(0.065,0.065,0.035);
    const nailMaterial=new THREE.MeshStandardMaterial({color:0x9a7951,metalness:0.62,roughness:0.4});
    const nails=new THREE.InstancedMesh(nailGeometry,nailMaterial,faces.length*6);
    let nailIndex=0;
    faces.forEach(face=>[0.72,1.58,2.42].forEach(heightOffset=>[-width*0.31,width*0.31].forEach(lx=>{
      dummy.position.set(face.x+lx*Math.cos(face.yaw)+face.nx*0.06,face.floorY+baseY+heightOffset,face.z-lx*Math.sin(face.yaw)+face.nz*0.06);
      dummy.rotation.set(0,face.yaw,0);dummy.scale.set(1,1,1);dummy.updateMatrix();nails.setMatrixAt(nailIndex++,dummy.matrix);
    })));
    nails.instanceMatrix.needsUpdate=true;nails.castShadow=false;nails.receiveShadow=false;group.add(nails);
  }
  return faces;
}

function addStreetPuddles(group,rooms,seed){
  const random=seededRandom(seed>>>0),spots=[];
  rooms.forEach(room=>{
    if(room.floorIndex===0&&room.roomIndex===0)return;
    const open=[];
    for(let y=1;y<mazeSize-1;y++)for(let x=1;x<mazeSize-1;x++)if(room.grid[y][x]===0)open.push({x,y});
    if(open.length&&random()<0.34){
      const cell=open[Math.floor(random()*open.length)];
      spots.push({x:room.roomX+(cell.x+0.5)*cellSize,z:room.roomZ+(cell.y+0.5)*cellSize,y:room.floorY+0.035,sx:1.05+random()*0.7,sz:0.42+random()*0.32,angle:random()*Math.PI});
    }
  });
  if(!spots.length)return;
  const geometry=new THREE.CircleGeometry(1,18);
  const material=new THREE.MeshStandardMaterial({map:getPuddleWaterTexture(),color:0x839aa3,emissive:0x10191d,emissiveIntensity:0.12,metalness:0.28,roughness:0.2,transparent:true,opacity:0.58,side:THREE.DoubleSide,depthWrite:false});
  const mesh=new THREE.InstancedMesh(geometry,material,spots.length),dummy=new THREE.Object3D();
  spots.forEach((spot,index)=>{
    dummy.position.set(spot.x,spot.y,spot.z);dummy.rotation.set(-Math.PI/2,0,spot.angle);dummy.scale.set(spot.sx*3,spot.sz*3,1);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);
}

function addStreetCrates(group,faces,seed){
  const selected=faces.filter((_,index)=>index%3===0).slice(0,7);
  if(!selected.length)return;
  const random=seededRandom(seed>>>0),geometry=new THREE.BoxGeometry(1.0,0.9,0.86);
  const material=new THREE.MeshStandardMaterial({color:0x51402f,roughness:0.92});
  const crates=new THREE.InstancedMesh(geometry,material,selected.length),dummy=new THREE.Object3D();
  selected.forEach((face,index)=>{
    dummy.position.set(face.x+face.nx*0.9,face.floorY+0.48,face.z+face.nz*0.9);
    dummy.rotation.set(0,random()*Math.PI*2,0);dummy.scale.set(0.82+random()*0.3,0.82+random()*0.35,0.82+random()*0.3);
    dummy.updateMatrix();crates.setMatrixAt(index,dummy.matrix);
  });
  crates.instanceMatrix.needsUpdate=true;crates.castShadow=false;crates.receiveShadow=true;group.add(crates);
}

function addRoomWallCandleFlames(group,rooms){
  if(!group||!Array.isArray(rooms)||!rooms.length)return;
  const wallGroups=new Map(),yOffset=4.55;
  rooms.forEach(room=>{
    const roomMinX=room.roomX-1.1,roomMaxX=room.roomX+ROOM_WORLD_SIZE+1.1,roomMinZ=room.roomZ-1.1,roomMaxZ=room.roomZ+ROOM_WORLD_SIZE+1.1;
    wallColliders.forEach(box=>{
      if(!box||Math.abs((box.floorY??room.floorY)-room.floorY)>0.1||box.w<0.9&&box.d<0.9)return;
      if(box.minX<roomMinX||box.maxX>roomMaxX||box.minZ<roomMinZ||box.maxZ>roomMaxZ)return;
      if(box.maxY<room.floorY+yOffset+0.35||box.minY>room.floorY+yOffset-0.35)return;
      const horizontal=box.w>=box.d*2.0;
      if(!horizontal&&box.d<box.w*2.0)return;
      const side=horizontal?(box.cz<room.roomZ+ROOM_WORLD_SIZE/2?'north':'south'):(box.cx<room.roomX+ROOM_WORLD_SIZE/2?'west':'east');
      const key=`${room.floorIndex}:${room.roomIndex}:${side}`;
      if(!wallGroups.has(key))wallGroups.set(key,{room,side,horizontal,boxes:[]});
      wallGroups.get(key).boxes.push(box);
    });
  });
  const walls=[];
  wallGroups.forEach(({room,side,horizontal,boxes})=>{
    const wallCenter=horizontal?room.roomX+ROOM_WORLD_SIZE/2:room.roomZ+ROOM_WORLD_SIZE/2;
    const targets=[wallCenter-ROOM_WORLD_SIZE*0.18,wallCenter+ROOM_WORLD_SIZE*0.18];
    targets.forEach(target=>{
      const box=boxes.slice().sort((a,b)=>{
        const ac=horizontal?a.cx:a.cz,bc=horizontal?b.cx:b.cz;
        return Math.abs(ac-target)-Math.abs(bc-target);
      })[0];
      if(!box)return;
      const coordinate=horizontal?Math.max(box.cx-box.w*0.38,Math.min(target,box.cx+box.w*0.38)):Math.max(box.cz-box.d*0.38,Math.min(target,box.cz+box.d*0.38));
      const normal=horizontal
        ?{nx:0,nz:side==='north'?1:-1}
        :{nx:side==='west'?1:-1,nz:0};
      walls.push({box,room,horizontal,normal,coordinate});
    });
  });
  if(!walls.length)return;
  const flameGeometry=createAltarFlameGeometry(),flameMaterial=new THREE.MeshBasicMaterial({color:0xffbd5a,transparent:true,opacity:0.88,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const bronze=new THREE.MeshStandardMaterial({color:0x55432e,metalness:0.66,roughness:0.42});
  const brackets=new THREE.InstancedMesh(new THREE.BoxGeometry(0.68,0.13,0.16),bronze,walls.length),stems=new THREE.InstancedMesh(new THREE.BoxGeometry(0.13,0.52,0.13),bronze,walls.length),transform=new THREE.Object3D();
  const particleSites=[];let mountIndex=0;
  walls.forEach((entry,wallIndex)=>{
    const {box,room,horizontal,normal,coordinate}=entry,y=room.floorY+yOffset;
    const x=horizontal?coordinate:box.cx+normal.nx*0.48;
    const z=horizontal?box.cz+normal.nz*0.48:coordinate,yaw=horizontal?0:Math.PI/2;
    particleSites.push({x:x+normal.nx*0.18,y,z:z+normal.nz*0.18,phase:wallIndex*1.17});
    transform.position.set(x,y-0.16,z);transform.rotation.set(0,yaw,0);transform.scale.set(1,1,1);transform.updateMatrix();brackets.setMatrixAt(mountIndex,transform.matrix);
    transform.position.set(x,y-0.31,z);transform.updateMatrix();stems.setMatrixAt(mountIndex,transform.matrix);
    const flame=createCandleFlameMesh(flameGeometry,{x:x+normal.nx*0.18,y,z:z+normal.nz*0.18,scaleX:0.3,scaleY:0.36,scaleZ:0.3,phase:wallIndex*1.17,material:flameMaterial});
    altarFireRefs.push(flame);group.add(flame);mountIndex++;
  });
  brackets.instanceMatrix.needsUpdate=true;stems.instanceMatrix.needsUpdate=true;
  brackets.castShadow=false;brackets.receiveShadow=false;stems.castShadow=false;stems.receiveShadow=false;group.add(brackets,stems);
  addTorchAtmosphereParticles(group,particleSites,0.5);
}

function buildYharnamStreetVisuals(floorRooms){
  const group=new THREE.Group(),rooms=floorRooms.flat();
  const faces=addArchedWallDetails(group,rooms,{seed:0x57ee71,maxPanels:14,width:1.9,height:3.45,baseY:2.45,panelColor:0x100e12,emissive:0x120805,emissiveIntensity:0.24,frameColor:0xa28c72,boarded:true,crossbars:[1.35,2.45],skipStartingChapel:true});
  addStreetPuddles(group,rooms,0x5177a9);addStreetCrates(group,faces,0x3912ab);
  if(group.children.length){scene.add(group);envObjects.push({mesh:group});}
}

function collectBenchFaces(rooms,seed){
  const candidates=collectRegionalWallFaces(rooms,seed,true),byRoom=new Map(),random=seededRandom(seed>>>0);
  candidates.forEach(face=>{
    const key=`${face.floorIndex}:${face.roomIndex}`;
    if(!byRoom.has(key))byRoom.set(key,[]);
    byRoom.get(key).push(face);
  });
  const selected=[];
  rooms.forEach(room=>{
    if(room.floorIndex===0&&room.roomIndex===0)return;
    const choices=byRoom.get(`${room.floorIndex}:${room.roomIndex}`)||[];
    if(choices.length)selected.push(choices[Math.floor(random()*choices.length)]);
  });
  return selected;
}

function buildCathedralInteriorVisuals(floorRooms){
  const group=new THREE.Group(),rooms=floorRooms.flat();
  const entrance=rooms.find(room=>room.floorIndex===0&&room.roomIndex===0);
  const entranceMaps=entrance?getChapelTextureAssets():null;
  if(entrance){
    const entryFloor=new THREE.Mesh(new THREE.PlaneGeometry(cellSize*mazeSize,cellSize*mazeSize),new THREE.MeshStandardMaterial({color:0x6b7480,map:entranceMaps.floor,bumpMap:entranceMaps.floor,bumpScale:0.035,roughness:0.4,metalness:0.08}));
    entryFloor.rotation.x=-Math.PI/2;entryFloor.position.set(entrance.roomX+cellSize*3.5,entrance.floorY+0.035,entrance.roomZ+cellSize*3.5);group.add(entryFloor);
  }
  const entranceArch={seed:0xca7ed2,maxPanels:5,width:2.2,height:4.1,baseY:2.25,panelColor:0x12131b,panelMap:entranceMaps&&entranceMaps.glass,emissive:0x11182a,emissiveIntensity:0.18,frameColor:0xb49a70,pilasters:true};
  if(entrance)addArchedWallDetails(group,[entrance],entranceArch);
  const otherRooms=rooms.filter(room=>room!==entrance);
  addArchedWallDetails(group,otherRooms,{...entranceArch,panelMap:null,seed:0x72ca7e,maxPanels:8,width:1.8,height:3.3,baseY:2.8,skipStartingChapel:true});
  const faces=collectBenchFaces(rooms,0x6ab1e5);
  if(faces.length){
    const wood=new THREE.MeshStandardMaterial({color:0x5a4635,roughness:0.94});
    const seatGeo=new THREE.BoxGeometry(3.5,0.32,1.04),legGeo=new THREE.BoxGeometry(0.28,0.92,0.3),backGeo=new THREE.BoxGeometry(3.5,0.92,0.24);
    const seats=new THREE.InstancedMesh(seatGeo,wood,faces.length),legs=new THREE.InstancedMesh(legGeo,wood,faces.length*4),backs=new THREE.InstancedMesh(backGeo,wood,faces.length),dummy=new THREE.Object3D();
    let legIndex=0;
    const worldPosition=(face,lx,lz)=>({x:face.x+face.nx*0.75+lx*Math.cos(face.yaw)+lz*Math.sin(face.yaw),z:face.z+face.nz*0.75-lx*Math.sin(face.yaw)+lz*Math.cos(face.yaw)});
    faces.forEach((face,index)=>{
      const seat=worldPosition(face,0,0);dummy.position.set(seat.x,face.floorY+1.04,seat.z);dummy.rotation.set(0,face.yaw,0);dummy.scale.set(1,1,1);dummy.updateMatrix();seats.setMatrixAt(index,dummy.matrix);
      const back=worldPosition(face,0,-0.32);dummy.position.set(back.x,face.floorY+1.66,back.z);dummy.rotation.set(0,face.yaw,0);dummy.updateMatrix();backs.setMatrixAt(index,dummy.matrix);
      for(const lx of [-1.36,1.36])for(const lz of [-0.32,0.32]){
        const p=worldPosition(face,lx,lz);dummy.position.set(p.x,face.floorY+0.24,p.z);dummy.rotation.set(0,face.yaw,0);dummy.updateMatrix();legs.setMatrixAt(legIndex++,dummy.matrix);
      }
    });
    [seats,legs,backs].forEach(mesh=>{mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=false;mesh.receiveShadow=true;group.add(mesh);});
  }
  addRoomWallCandleFlames(group,rooms);
  addCathedralGroundTierVisuals(group,(floorRooms[0]||[]).filter(room=>room.floorIndex===0));
  if(group.children.length){scene.add(group);envObjects.push({mesh:group});}
}

function buildGothicChasmAtmosphere(ox,oz){
  const group=new THREE.Group(),layout=getGothicChasmLayout(ox,oz),tex=createSurfaceTextures(),stone=new THREE.MeshStandardMaterial({color:0x202b34,map:tex.wall,roughness:0.98,metalness:0.02}),windowMat=new THREE.MeshBasicMaterial({color:0x8ea8bd,transparent:true,opacity:0.42,toneMapped:false});
  [[ox+57,layout.centerZ+22,12,28],[ox+93,layout.centerZ+30,9,22],[ox+181,layout.centerZ+28,11,30],[ox+213,layout.centerZ+20,8,24]].forEach(([x,z,width,height],index)=>{
    const tower=new THREE.Mesh(new THREE.BoxGeometry(width,height,9),stone);tower.position.set(x,height/2-5,z);tower.castShadow=true;tower.receiveShadow=true;group.add(tower);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(width*0.72,9,4),stone);roof.position.set(x,height+1-5,z);roof.rotation.y=Math.PI/4;roof.castShadow=true;group.add(roof);
    for(let row=0;row<3;row++){const win=new THREE.Mesh(new THREE.PlaneGeometry(1.2,2.8),windowMat);win.position.set(x+(index%2?width/2+0.02:-width/2-0.02),height*0.35+row*4-5,z-3.9);win.rotation.y=index%2?Math.PI/2:-Math.PI/2;group.add(win);}
  });
  const archMaterial=new THREE.MeshStandardMaterial({color:0x101820,roughness:0.99,metalness:0.01});
  // The playable hall is an enclosed Blender slice; keep the skyline arches outside its sightline.
  [layout.centerZ+52,layout.centerZ-58].forEach(z=>{const span=STAGE_WORLD_WIDTH*0.62,curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-span/2,0,0),new THREE.Vector3(-span*0.38,10,0),new THREE.Vector3(0,17,0),new THREE.Vector3(span*0.38,10,0),new THREE.Vector3(span/2,0,0)]),arch=new THREE.Mesh(new THREE.TubeGeometry(curve,28,0.55,7,false),archMaterial);arch.position.set(layout.centerX,4,z);arch.castShadow=true;group.add(arch);});
  scene.add(group);envObjects.push({mesh:group});
}

function appendCastleWeb(positions,face,width,height){
  const world=(lx,ly)=>[face.x+lx*Math.cos(face.yaw)+0.10*Math.sin(face.yaw),face.floorY+0.35+ly,face.z-lx*Math.sin(face.yaw)+0.10*Math.cos(face.yaw)];
  const rays=7,rings=4,maxRadius=Math.min(width,height);
  for(let ray=0;ray<=rays;ray++){
    const angle=(Math.PI/2)*ray/rays;
    const end=world(Math.cos(angle)*maxRadius,Math.sin(angle)*maxRadius),start=world(0,0);
    positions.push(...start,...end);
  }
  for(let ring=1;ring<=rings;ring++){
    const radius=maxRadius*ring/rings;
    for(let ray=0;ray<rays;ray++){
      const a0=(Math.PI/2)*ray/rays,a1=(Math.PI/2)*(ray+1)/rays;
      positions.push(...world(Math.cos(a0)*radius,Math.sin(a0)*radius),...world(Math.cos(a1)*radius,Math.sin(a1)*radius));
    }
  }
}

function buildNightmareCastleVisuals(floorRooms){
  const group=new THREE.Group(),rooms=floorRooms.flat();
  const entrance=rooms.find(room=>room.floorIndex===0&&room.roomIndex===0);
  const entranceFaces=entrance?collectRegionalWallFaces([entrance],0x4d3e51).slice(0,4):[];
  const otherFaces=collectRegionalWallFaces(rooms.filter(room=>room!==entrance),0x4d3e51).slice(0,8),webPositions=[];
  entranceFaces.forEach(face=>appendCastleWeb(webPositions,face,4.4,5.3));
  otherFaces.forEach(face=>appendCastleWeb(webPositions,face,2.25,2.25));
  if(webPositions.length){
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(webPositions,3));geometry.computeBoundingSphere();
    group.add(new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0xb7b0c6,transparent:true,opacity:0.56,depthWrite:false})));
  }

  const random=seededRandom(0x4e454d53),open=[],spawnX=stageBounds.minX+cellSize*1.5,spawnZ=stageBounds.minZ+cellSize*1.5;
  rooms.forEach(room=>{
    if(room.floorIndex===0&&room.roomIndex===0)return;
    const cells=[];
    for(let y=1;y<mazeSize-1;y++)for(let x=1;x<mazeSize-1;x++)if(room.grid[y][x]===0){
      const worldX=room.roomX+(x+0.5)*cellSize,worldZ=room.roomZ+(y+0.5)*cellSize;
      const wallDirs=[{dx:0,dy:-1,x:0,z:-1},{dx:0,dy:1,x:0,z:1},{dx:-1,dy:0,x:-1,z:0},{dx:1,dy:0,x:1,z:0}].filter(dir=>room.grid[y+dir.dy][x+dir.dx]===1);
      if(Math.hypot(worldX-spawnX,worldZ-spawnZ)>8)cells.push({x,y,wallDir:wallDirs.length?wallDirs[Math.floor(random()*wallDirs.length)]:null});
    }
    if(cells.length)open.push({room,cell:cells[Math.floor(random()*cells.length)]});
  });
  const cocoonSpots=open.filter((_,index)=>index%3===0).slice(0,8);
  if(cocoonSpots.length){
    const geometry=new THREE.LatheGeometry([
      new THREE.Vector2(0,-1.3),new THREE.Vector2(0.22,-1.22),new THREE.Vector2(0.43,-0.92),
      new THREE.Vector2(0.58,-0.48),new THREE.Vector2(0.62,0),new THREE.Vector2(0.54,0.48),
      new THREE.Vector2(0.36,0.88),new THREE.Vector2(0.16,1.16),new THREE.Vector2(0,1.3)
    ],10);
    const material=new THREE.MeshBasicMaterial({color:0x251b2d,toneMapped:false});
    const mesh=new THREE.InstancedMesh(geometry,material,cocoonSpots.length),dummy=new THREE.Object3D();
    const ringGeometry=new THREE.TorusGeometry(0.62,0.022,4,12),ringMaterial=new THREE.MeshBasicMaterial({color:0x9c83ad,toneMapped:false});
    const rings=new THREE.InstancedMesh(ringGeometry,ringMaterial,cocoonSpots.length*3);
    const threadGeometry=new THREE.CylinderGeometry(0.008,0.018,1,5),threadMaterial=new THREE.MeshBasicMaterial({color:0x231b2c,toneMapped:false});
    const threads=new THREE.InstancedMesh(threadGeometry,threadMaterial,cocoonSpots.length);
    let ringIndex=0;
    cocoonSpots.forEach((entry,index)=>{
      const wallOffset=0.95,wallDir=entry.cell.wallDir;
      const x=entry.room.roomX+(entry.cell.x+0.5)*cellSize+(wallDir?wallDir.x*wallOffset:0),z=entry.room.roomZ+(entry.cell.y+0.5)*cellSize+(wallDir?wallDir.z*wallOffset:0);
      dummy.position.set(x,entry.room.floorY+7.7,z);dummy.rotation.set(0,random()*Math.PI,0);dummy.scale.set(1,1,1);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);
      [-0.24,0,0.24].forEach(heightOffset=>{
        const ringScale=heightOffset===0?1:0.97;
        dummy.position.set(x,entry.room.floorY+7.7+heightOffset,z);dummy.rotation.set(Math.PI/2,random()*Math.PI*2,0);dummy.scale.set(ringScale,ringScale,ringScale);dummy.updateMatrix();rings.setMatrixAt(ringIndex++,dummy.matrix);
      });
      dummy.position.set(x,entry.room.floorY+9.65,z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1.25,1);dummy.updateMatrix();threads.setMatrixAt(index,dummy.matrix);
    });
    [mesh,rings,threads].forEach(item=>{item.instanceMatrix.needsUpdate=true;item.castShadow=false;item.receiveShadow=false;group.add(item);});
  }
  const boneFaces=collectRegionalWallFaces(rooms,0x6b0e51).slice(0,10);
  if(boneFaces.length){
    const geometry=new THREE.CylinderGeometry(0.075,0.12,1.2,6),material=new THREE.MeshStandardMaterial({color:0x9c9387,roughness:0.96});
    const bones=new THREE.InstancedMesh(geometry,material,boneFaces.length),dummy=new THREE.Object3D();
    boneFaces.forEach((face,index)=>{
      dummy.position.set(face.x+face.nx*0.72,face.floorY+0.16,face.z+face.nz*0.72);
      dummy.rotation.set(index%2?Math.PI/2:0,face.yaw,Math.PI/2+(random()-0.5)*0.45);dummy.scale.set(1,1,1);dummy.updateMatrix();bones.setMatrixAt(index,dummy.matrix);
    });
    bones.instanceMatrix.needsUpdate=true;bones.castShadow=false;bones.receiveShadow=true;group.add(bones);
  }
  if(group.children.length){scene.add(group);envObjects.push({mesh:group});}
}

let cathedralGroundTierAtmosphere=null;
let cathedralGroundFogTexture=null;

function getCathedralGroundFogTexture(){
  if(cathedralGroundFogTexture)return cathedralGroundFogTexture;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  const gradient=ctx.createRadialGradient(128,128,8,128,128,126);
  gradient.addColorStop(0,'rgba(226,238,246,0.23)');
  gradient.addColorStop(0.28,'rgba(191,211,226,0.16)');
  gradient.addColorStop(0.68,'rgba(151,177,198,0.055)');
  gradient.addColorStop(1,'rgba(120,151,179,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
  let seed=0x51a7f09;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<420;i++){
    const x=random()*256,y=random()*256,r=2+random()*13;
    ctx.fillStyle=`rgba(205,222,235,${0.006+random()*0.018})`;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  cathedralGroundFogTexture=new THREE.CanvasTexture(canvas);
  if(THREE.sRGBEncoding!==undefined)cathedralGroundFogTexture.encoding=THREE.sRGBEncoding;
  return cathedralGroundFogTexture;
}

function isCathedralWallDetailClear(face){
  const nearStair=Array.isArray(stairs)&&stairs.some(stair=>
    Math.abs(face.floorY-stair.lowerY)<0.1&&
    Math.abs(face.x-stair.x)<stair.width/2+2.0&&
    face.z>=stair.z-2.0&&face.z<=stair.z+stair.run+2.0
  );
  if(nearStair)return false;
  return true;
}

function addCathedralGroundTierVisuals(group,groundRooms){
  if(!group||!groundRooms||!groundRooms.length)return;
  const surfaces=createSurfaceTextures(),seed=0xc47ed2;
  const random=seededRandom(seed);
  const entrance=groundRooms.find(room=>room.roomIndex===0)||groundRooms[0];
  const centerX=entrance.roomX+cellSize*3.5,centerZ=entrance.roomZ+cellSize*3.5;
  const floorY=entrance.floorY;

  const floorMosaic=new THREE.Mesh(new THREE.CircleGeometry(5.8,48),new THREE.MeshStandardMaterial({
    color:0x74808d,map:surfaces.floor,normalMap:surfaces.floorNormal,normalScale:new THREE.Vector2(0.42,0.42),
    roughnessMap:surfaces.floorRoughness,roughness:0.52,metalness:0.08
  }));
  floorMosaic.rotation.x=-Math.PI/2;floorMosaic.position.set(centerX,floorY+0.058,centerZ);group.add(floorMosaic);
  const mosaicRing=new THREE.Mesh(new THREE.RingGeometry(4.7,4.84,56),new THREE.MeshStandardMaterial({color:0x665842,metalness:0.48,roughness:0.52,side:THREE.DoubleSide}));
  mosaicRing.rotation.x=-Math.PI/2;mosaicRing.position.set(centerX,floorY+0.079,centerZ);group.add(mosaicRing);
  const roseGeometry=new THREE.BoxGeometry(0.085,0.026,3.25),roseMaterial=new THREE.MeshStandardMaterial({color:0x70624e,metalness:0.56,roughness:0.48});
  const rose=new THREE.InstancedMesh(roseGeometry,roseMaterial,8),roseTransform=new THREE.Object3D();
  for(let i=0;i<8;i++){
    roseTransform.position.set(centerX,floorY+0.083,centerZ);roseTransform.rotation.set(0,i*Math.PI/4,0);
    roseTransform.updateMatrix();rose.setMatrixAt(i,roseTransform.matrix);
  }
  rose.instanceMatrix.needsUpdate=true;rose.castShadow=false;rose.receiveShadow=false;group.add(rose);

  const allFaces=collectRegionalWallFaces(groundRooms,seed).filter(face=>{
    const nearSpawn=face.roomIndex===0&&Math.hypot(face.x-centerX,face.z-centerZ)<8.5;
    return !nearSpawn&&isCathedralWallDetailClear(face);
  });
  const stride=Math.max(3,Math.floor(allFaces.length/19)),detailFaces=[];
  for(let i=0;i<allFaces.length&&detailFaces.length<22;i+=stride)detailFaces.push(allFaces[i]);
  if(detailFaces.length){
    const coolStone=new THREE.MeshStandardMaterial({color:0x87919d,map:surfaces.wall,normalMap:surfaces.wallNormal,
      normalScale:new THREE.Vector2(0.68,0.68),roughnessMap:surfaces.wallRoughness,roughness:0.9,metalness:0.035});
    const shaft=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3,0.4,1,9),coolStone,detailFaces.length);
    const plinth=new THREE.InstancedMesh(new THREE.BoxGeometry(1.02,0.38,1.02),coolStone,detailFaces.length);
    const capital=new THREE.InstancedMesh(new THREE.BoxGeometry(1.12,0.34,1.12),coolStone,detailFaces.length);
    const transform=new THREE.Object3D();
    detailFaces.forEach((face,index)=>{
      const x=face.x+face.nx*0.48,z=face.z+face.nz*0.48;
      transform.position.set(x,face.floorY+3.43,z);transform.rotation.set(0,face.yaw,0);transform.scale.set(1,6.48,1);transform.updateMatrix();shaft.setMatrixAt(index,transform.matrix);
      transform.position.set(x,face.floorY+0.19,z);transform.scale.set(1,1,1);transform.updateMatrix();plinth.setMatrixAt(index,transform.matrix);
      transform.position.set(x,face.floorY+6.72,z);transform.updateMatrix();capital.setMatrixAt(index,transform.matrix);
    });
    [shaft,plinth,capital].forEach(mesh=>{mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=false;mesh.receiveShadow=true;group.add(mesh);});

    const rubbleFaces=detailFaces.filter((_,index)=>index%2===0).slice(0,12);
    if(rubbleFaces.length){
      const rubbleMaterial=new THREE.MeshStandardMaterial({color:0x555c64,map:surfaces.wall,normalMap:surfaces.wallNormal,
        normalScale:new THREE.Vector2(0.55,0.55),roughnessMap:surfaces.wallRoughness,roughness:0.97});
      const rubble=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.72,0),rubbleMaterial,rubbleFaces.length);
      rubbleFaces.forEach((face,index)=>{
        transform.position.set(face.x+face.nx*1.05,floorY+0.2,face.z+face.nz*1.05);
        transform.rotation.set(random()*0.38,random()*Math.PI*2,random()*0.34);
        transform.scale.set(0.56+random()*0.28,0.2+random()*0.22,0.4+random()*0.34);transform.updateMatrix();rubble.setMatrixAt(index,transform.matrix);
      });
      rubble.instanceMatrix.needsUpdate=true;rubble.castShadow=false;rubble.receiveShadow=true;group.add(rubble);
    }
  }

  const wetSpots=[];
  const wetRandom=seededRandom(seed^0x3179ac);
  groundRooms.forEach(room=>{
    for(let row=1;row<mazeSize-1;row++)for(let col=1;col<mazeSize-1;col++){
      if(room.grid[row][col]!==0||wetRandom()>0.12)continue;
      const x=room.roomX+(col+0.5)*cellSize,z=room.roomZ+(row+0.5)*cellSize;
      if(room.roomIndex===0&&Math.hypot(x-centerX,z-centerZ)<8.0)continue;
      wetSpots.push({x,z,y:room.floorY+0.044,sx:0.8+wetRandom()*1.25,sz:0.38+wetRandom()*0.48,angle:wetRandom()*Math.PI});
    }
  });
  if(wetSpots.length){
    const puddles=new THREE.InstancedMesh(new THREE.CircleGeometry(1,20),new THREE.MeshStandardMaterial({
      map:getPuddleWaterTexture(),color:0x839aa3,emissive:0x0d151b,emissiveIntensity:0.16,metalness:0.28,roughness:0.13,
      transparent:true,opacity:0.42,side:THREE.DoubleSide,depthWrite:false
    }),wetSpots.length);
    const transform=new THREE.Object3D();
    wetSpots.forEach((spot,index)=>{
      transform.position.set(spot.x,spot.y,spot.z);transform.rotation.set(-Math.PI/2,0,spot.angle);
      transform.scale.set(spot.sx*3,spot.sz*3,1);transform.updateMatrix();puddles.setMatrixAt(index,transform.matrix);
    });
    puddles.instanceMatrix.needsUpdate=true;puddles.castShadow=false;puddles.receiveShadow=false;group.add(puddles);
  }

  const urnFaces=[];
  groundRooms.filter(room=>room.roomIndex!==0&&room.roomIndex%2===1).forEach(room=>{
    const candidates=collectRegionalWallFaces([room],seed+room.roomIndex*31).filter(isCathedralWallDetailClear);
    if(candidates.length&&urnFaces.length<5)urnFaces.push(candidates[0]);
  });
  if(urnFaces.length){
    const brassStone=new THREE.MeshStandardMaterial({color:0x59544d,map:surfaces.wall,normalMap:surfaces.wallNormal,
      normalScale:new THREE.Vector2(0.42,0.42),roughnessMap:surfaces.wallRoughness,roughness:0.91,metalness:0.06});
    const pedestal=new THREE.InstancedMesh(new THREE.BoxGeometry(0.72,0.42,0.72),brassStone,urnFaces.length);
    const urnProfile=[[0,0],[0.28,0],[0.42,0.18],[0.38,0.47],[0.52,0.82],[0.44,1.16],[0.28,1.42],[0,1.5]];
    const urnGeometry=new THREE.LatheGeometry(urnProfile.map(([r,y])=>new THREE.Vector2(r,y)),12);
    const urns=new THREE.InstancedMesh(urnGeometry,brassStone,urnFaces.length),transform=new THREE.Object3D();
    urnFaces.forEach((face,index)=>{
      const x=face.x+face.nx*0.96,z=face.z+face.nz*0.96;
      transform.position.set(x,face.floorY+0.21,z);transform.rotation.set(0,face.yaw,0);transform.scale.set(1,1,1);transform.updateMatrix();pedestal.setMatrixAt(index,transform.matrix);
      transform.position.set(x,face.floorY+0.42,z);transform.updateMatrix();urns.setMatrixAt(index,transform.matrix);
    });
    [pedestal,urns].forEach(mesh=>{mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=false;mesh.receiveShadow=true;group.add(mesh);});
  }

  const lampFaces=[];
  groundRooms.filter(room=>room.roomIndex%2===0).forEach(room=>{
    const candidates=collectRegionalWallFaces([room],seed+room.roomIndex*47).filter(face=>{
      if(!isCathedralWallDetailClear(face))return false;
      return room.roomIndex!==0||Math.hypot(face.x-centerX,face.z-centerZ)>10.0;
    });
    if(candidates.length&&lampFaces.length<5)lampFaces.push(candidates[0]);
  });
  const lights=[];
  if(lampFaces.length){
    const bronze=new THREE.MeshStandardMaterial({color:0x55432e,metalness:0.66,roughness:0.42});
    const bracket=new THREE.InstancedMesh(new THREE.BoxGeometry(0.68,0.13,0.16),bronze,lampFaces.length);
    const stem=new THREE.InstancedMesh(new THREE.BoxGeometry(0.13,0.52,0.13),bronze,lampFaces.length);
    const flameGeometry=createAltarFlameGeometry();
    const transform=new THREE.Object3D();
    lampFaces.forEach((face,index)=>{
      const x=face.x+face.nx*0.48,z=face.z+face.nz*0.48,y=face.floorY+4.55;
      transform.position.set(x,y-0.16,z);transform.rotation.set(0,face.yaw,0);transform.scale.set(1,1,1);transform.updateMatrix();bracket.setMatrixAt(index,transform.matrix);
      transform.position.set(x,y-0.31,z);transform.updateMatrix();stem.setMatrixAt(index,transform.matrix);
      const flame=createCandleFlameMesh(flameGeometry,{x:x+face.nx*0.18,y,z:z+face.nz*0.18,scaleX:0.3,scaleY:0.36,scaleZ:0.3,phase:index*1.73,glow:false});
      altarFireRefs.push(flame);group.add(flame);
      const light=new THREE.PointLight(0xff9a48,1.15,12,2);light.position.set(x+face.nx*0.35,y+0.26,z+face.nz*0.35);
      light.castShadow=false;registerGraphicsPointLight(light);group.add(light);lights.push(light);
    });
    [bracket,stem].forEach(mesh=>{mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);});
    for(const [dx,dz] of [[-8,-7],[10,9]]){
      const coolFill=new THREE.PointLight(0x779bb9,0.36,18,2);
      coolFill.position.set(centerX+dx,floorY+6.2,centerZ+dz);coolFill.castShadow=false;group.add(coolFill);
    }

    const fogCandidates=[];
    groundRooms.forEach(room=>{
      const open=[];
      for(let row=1;row<mazeSize-1;row++)for(let col=1;col<mazeSize-1;col++)if(room.grid[row][col]===0){
        const x=room.roomX+(col+0.5)*cellSize,z=room.roomZ+(row+0.5)*cellSize;
        if(room.roomIndex!==0||Math.hypot(x-centerX,z-centerZ)>9)open.push({x,z,y:room.floorY+0.12});
      }
      if(open.length&&fogCandidates.length<10){
        const picked=open[Math.floor(random()*open.length)];
        fogCandidates.push({...picked,sx:7.5+random()*5.5,sz:3.4+random()*2.1,angle:random()*Math.PI,phase:random()*Math.PI*2});
      }
    });
    if(fogCandidates.length){
      const fog=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
        map:getCathedralGroundFogTexture(),color:0x9db3c4,transparent:true,opacity:0.34,depthWrite:false,
        side:THREE.DoubleSide,toneMapped:false
      }),fogCandidates.length);
      fogCandidates.forEach((patch,index)=>{
        transform.position.set(patch.x,patch.y,patch.z);transform.rotation.set(-Math.PI/2,0,patch.angle);
        transform.scale.set(patch.sx,patch.sz,1);transform.updateMatrix();fog.setMatrixAt(index,transform.matrix);
      });
      fog.instanceMatrix.needsUpdate=true;fog.frustumCulled=false;fog.renderOrder=3;group.add(fog);
      cathedralGroundTierAtmosphere={fog,fogPatches:fogCandidates,lights,lastUpdate:0};
    }else cathedralGroundTierAtmosphere={lights,lastUpdate:0};
  }else cathedralGroundTierAtmosphere=null;
}

function updateCathedralGroundTierAtmosphere(time){
  const state=cathedralGroundTierAtmosphere;
  if(!state||gameMode!==GameMode.PLAYING||currentLocation!==1||currentFloorIndex!==0||time-state.lastUpdate<0.05)return;
  state.lastUpdate=time;
  const transform=new THREE.Object3D();
  if(state.fog){
    state.fogPatches.forEach((patch,index)=>{
      const drift=time*0.12+patch.phase;
      transform.position.set(patch.x+Math.sin(drift)*1.4,patch.y+Math.sin(drift*0.7)*0.045,patch.z+Math.cos(drift*0.83)*1.0);
      transform.rotation.set(-Math.PI/2,0,patch.angle+Math.sin(drift*0.35)*0.04);
      transform.scale.set(patch.sx*(1+Math.sin(drift)*0.035),patch.sz*(1+Math.cos(drift)*0.045),1);
      transform.updateMatrix();state.fog.setMatrixAt(index,transform.matrix);
    });
    state.fog.instanceMatrix.needsUpdate=true;
  }
  state.lights.forEach((light,index)=>{light.intensity=1.04+Math.sin(time*8+index*1.73)*0.09+Math.sin(time*13+index*0.71)*0.045;});
}

function resetCathedralGroundTierAtmosphere(){cathedralGroundTierAtmosphere=null;}

function buildRegionalVisuals(locationIndex,floorRooms,ox,oz){
  if(!scene||!floorRooms)return;
  buildCathedralInteriorVisuals(floorRooms);
  if(locationIndex===0)buildYharnamStreetVisuals(floorRooms);
  else if(locationIndex===2)buildGothicChasmAtmosphere(ox,oz);
  else if(locationIndex===3)buildNightmareCastleVisuals(floorRooms);
}

;

/* --- js/world/routes/cathedral-exterior.js --- */
/* Наружный обход Кафедрального квартала: только геометрия и поверхности этой зоны. */
let cathedralExteriorBounds=null;
let cathedralExteriorSurfaces=[];
let cathedralExteriorRamps=[];
let cathedralFatalFallZones=[];
const CATHEDRAL_EXTERIOR_OUTWARD_SHIFT=72;
const CATHEDRAL_EXTERIOR_ENTRY_ROTATION_Y=Math.PI/2;
const CATHEDRAL_EXTERIOR_ENTRY_OFFSET_X=4.9437577855615;
const CATHEDRAL_EXTERIOR_ENTRY_Z=-1.550272472479442;
const CATHEDRAL_EXTERIOR_ENTRY_PASSAGE_HALF_WIDTH=11;

function getCathedralExteriorFloorAt(x,z,currentY){
  if(!cathedralExteriorBounds||x<cathedralExteriorBounds.minX||x>cathedralExteriorBounds.maxX||z<cathedralExteriorBounds.minZ||z>cathedralExteriorBounds.maxZ)return null;
  const reachable=[];
  cathedralExteriorSurfaces.forEach(surface=>{
    if(x>=surface.minX&&x<=surface.maxX&&z>=surface.minZ&&z<=surface.maxZ&&surface.y<=currentY+0.6&&surface.y>=currentY-1.35)reachable.push(surface.y);
  });
  cathedralExteriorRamps.forEach(ramp=>{
    const along=ramp.axis==='x'?x:z,across=ramp.axis==='x'?z:x;
    if(along<ramp.start-0.2||along>ramp.end+0.2||Math.abs(across-ramp.center)>ramp.width/2+0.35)return;
    const t=Math.max(0,Math.min(1,(along-ramp.start)/(ramp.end-ramp.start)));
    const y=ramp.startY+(ramp.endY-ramp.startY)*t;
    if(y<=currentY+0.6&&y>=currentY-1.35)reachable.push(y);
  });
  return reachable.length?Math.max(...reachable):null;
}

function getCathedralFatalFallAt(x,z,y){
  return cathedralFatalFallZones.find(zone=>x>=zone.minX&&x<=zone.maxX&&z>=zone.minZ&&z<=zone.maxZ&&y>=zone.minY&&y<=zone.maxY)||null;
}

function buildCathedralExteriorRoute(exitX,exitZ,entryPosition){
  cathedralExteriorSurfaces=[];cathedralExteriorRamps=[];cathedralFatalFallZones=[];
  const entry=entryPosition||{x:exitX,z:exitZ,rotationY:0};
  const routeRotationY=entry.rotationY??0,cos=Math.cos(routeRotationY),sin=Math.sin(routeRotationY);
  const localToWorld=(x,z)=>({x:entry.x+cos*(x-exitX)+sin*(z-exitZ),z:entry.z-sin*(x-exitX)+cos*(z-exitZ)});
  const transformBounds=bounds=>{
    const points=[localToWorld(bounds.minX,bounds.minZ),localToWorld(bounds.minX,bounds.maxZ),localToWorld(bounds.maxX,bounds.minZ),localToWorld(bounds.maxX,bounds.maxZ)];
    return {...bounds,minX:Math.min(...points.map(point=>point.x)),maxX:Math.max(...points.map(point=>point.x)),minZ:Math.min(...points.map(point=>point.z)),maxZ:Math.max(...points.map(point=>point.z))};
  };
  const topY=FLOOR_LEVELS[1],lowerY=FLOOR_LEVELS[0];
  const roomX=exitX-ROOM_WORLD_SIZE/2,roomMaxX=roomX+ROOM_WORLD_SIZE;
  const wholeRoutePush=ROOM_WORLD_SIZE+CATHEDRAL_EXTERIOR_OUTWARD_SHIFT;
  const entryRunwayStartZ=exitZ-Math.max(0,entry.x-stageBounds.maxX)-0.8;
  const platform={minX:exitX-11,maxX:exitX+11,minZ:exitZ+wholeRoutePush-1,maxZ:exitZ+wholeRoutePush+18};
  const firstStair={axis:'z',center:exitX+4,start:exitZ+18+wholeRoutePush,end:exitZ+36+wholeRoutePush,width:4.8,startY:topY,endY:9};
  const landing={minX:firstStair.center-4.2,maxX:firstStair.center+6.2,minZ:firstStair.end-4,maxZ:firstStair.end+4};
  const secondStair={axis:'x',center:landing.maxZ-2.4,start:landing.maxX-0.2,end:landing.maxX+18.5,width:4.8,startY:9,endY:lowerY};
  const lowerLocationPush=ROOM_WORLD_SIZE;
  const lowerCenterX=secondStair.end;
  const lowerPath={minX:lowerCenterX-3,maxX:lowerCenterX+3,minZ:secondStair.center-1,maxZ:secondStair.center+11+lowerLocationPush};
  const courtyard={minX:lowerCenterX-11,maxX:lowerCenterX+11,minZ:secondStair.center+8+lowerLocationPush,maxZ:secondStair.center+36+lowerLocationPush};
  cathedralExteriorBounds={minX:exitX-14,maxX:courtyard.maxX,minZ:Math.min(exitZ-2,entryRunwayStartZ),maxZ:courtyard.maxZ};

  const root=new THREE.Group(),interiorFacadeRoot=new THREE.Group(),routeColliders=[];
  const cathedralPbr=getCathedralPbrMaterials(),wallMaterial=cathedralPbr.wall,floorMaterial=cathedralPbr.floor;
  const stoneMaterial=wallMaterial,darkStoneMaterial=wallMaterial,wornStoneMaterial=wallMaterial;
  const mossMaterial=new THREE.MeshStandardMaterial({color:0x38483d,roughness:0.98,metalness:0.01});
  const waterMaterial=new THREE.MeshStandardMaterial({map:getPuddleWaterTexture(),color:0x839aa3,roughness:0.17,metalness:0.2,transparent:true,opacity:0.72,depthWrite:false});
  const ironMaterial=new THREE.MeshStandardMaterial({color:0x292c30,roughness:0.7,metalness:0.72});
  const flameMaterial=new THREE.MeshBasicMaterial({color:0xff8a34});
  const boneMaterial=new THREE.MeshStandardMaterial({color:0xb4a78e,roughness:0.96});
  const boxGeometry=new THREE.BoxGeometry(1,1,1);
  const addBox=(x,y,z,w,h,d,material=stoneMaterial,cast=true,targetRoot=root)=>{
    let geometry=boxGeometry;
    const cathedralSurface=material===wallMaterial||material===floorMaterial;
    if(cathedralSurface){
      geometry=boxGeometry.clone();const uv=geometry.attributes.uv,normals=geometry.attributes.normal;
      for(let i=0;i<uv.count;i++){
        const nx=Math.abs(normals.getX(i)),ny=Math.abs(normals.getY(i));
        if(nx>.5){uv.setXY(i,uv.getX(i)*d/4.5,uv.getY(i)*h/4.5);}
        else if(ny>.5){uv.setXY(i,uv.getX(i)*w/4.5,uv.getY(i)*d/4.5);}
        else{uv.setXY(i,uv.getX(i)*w/4.5,uv.getY(i)*h/4.5);}
      }
      uv.needsUpdate=true;
    }
    const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
    mesh.castShadow=cathedralSurface?false:cast;mesh.receiveShadow=cathedralSurface?material===floorMaterial:true;targetRoot.add(mesh);return mesh;
  };
  const addCollider=(minX,maxX,minY,maxY,minZ,maxZ)=>routeColliders.push({minX,maxX,minY,maxY,minZ,maxZ,cx:(minX+maxX)/2,cy:(minY+maxY)/2,cz:(minZ+maxZ)/2,w:maxX-minX,h:maxY-minY,d:maxZ-minZ,floorY:minY});
  const addWall=(x,y,z,w,h,d,material=stoneMaterial)=>{
    addBox(x,y,z,w,h,d,material);
    addCollider(x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2);
  };
  const addInteriorWall=(x,y,z,w,h,d,material=stoneMaterial)=>{
    addBox(x,y,z,w,h,d,material,true,interiorFacadeRoot);
    wallColliders.push({minX:x-w/2,maxX:x+w/2,minY:y-h/2,maxY:y+h/2,minZ:z-d/2,maxZ:z+d/2,cx:x,cy:y,cz:z,w,h,d,floorY:y-h/2});
  };
  const addSecondFloorPerimeterFence=()=>{
    const fenceHeight=2.65,fenceThickness=0.82,minX=stageBounds.minX,maxX=stageBounds.maxX,minZ=stageBounds.minZ,maxZ=stageBounds.maxZ;
    const addSegment=(x1,z1,x2,z2)=>{
      const alongX=Math.abs(x2-x1)>=Math.abs(z2-z1),w=alongX?Math.abs(x2-x1):fenceThickness,d=alongX?fenceThickness:Math.abs(z2-z1);
      if(w<0.01||d<0.01)return;
      const x=(x1+x2)/2,z=(z1+z2)/2,y=topY+fenceHeight/2;
      addBox(x,y,z,w,fenceHeight,d,stoneMaterial,true,interiorFacadeRoot);
      wallColliders.push({minX:x-w/2,maxX:x+w/2,minY:topY,maxY:topY+fenceHeight,minZ:z-d/2,maxZ:z+d/2,cx:x,cy:y,cz:z,w,h:fenceHeight,d,floorY:topY,cathedralPerimeterFence:true});
    };
    const gapStart=Math.max(minZ,entry.z-CATHEDRAL_EXTERIOR_ENTRY_PASSAGE_HALF_WIDTH);
    const gapEnd=Math.min(maxZ,entry.z+CATHEDRAL_EXTERIOR_ENTRY_PASSAGE_HALF_WIDTH);
    addSegment(minX,minZ,minX,gapStart);addSegment(minX,gapEnd,minX,maxZ);
    addSegment(maxX,minZ,maxX,gapStart);addSegment(maxX,gapEnd,maxX,maxZ);
    addSegment(minX,minZ,maxX,minZ);addSegment(minX,maxZ,maxX,maxZ);
  };
  const addSurface=(minX,maxX,minZ,maxZ,y,thickness=0.9)=>{
    const width=maxX-minX,depth=maxZ-minZ;
    addBox((minX+maxX)/2,y-thickness/2,(minZ+maxZ)/2,width,thickness,depth,floorMaterial);
    cathedralExteriorSurfaces.push({minX,maxX,minZ,maxZ,y});
  };
  const addRamp=(ramp)=>{
    cathedralExteriorRamps.push(ramp);
    const run=ramp.end-ramp.start,count=Math.max(8,Math.ceil(run/1.1)),tread=run/count;
    for(let i=0;i<count;i++){
      const t=(i+1)/count,y=ramp.startY+(ramp.endY-ramp.startY)*t;
      const along=ramp.start+(i+0.5)*tread;
      const mesh=addBox(ramp.axis==='x'?along:ramp.center,y-0.16,ramp.axis==='x'?ramp.center:along,
        ramp.axis==='x'?tread-0.06:ramp.width,0.32,ramp.axis==='x'?ramp.width:tread-0.06,floorMaterial);
      mesh.castShadow=false;mesh.receiveShadow=true;
    }
    const half=0.34,railHeight=2.35;
    for(const side of [-1,1]){
      const across=ramp.center+side*(ramp.width/2+0.06);
      const minY=Math.min(ramp.startY,ramp.endY),maxY=Math.max(ramp.startY,ramp.endY)+railHeight;
      if(ramp.axis==='z'){
        addCollider(across-half,across+half,minY,maxY,ramp.start-0.2,ramp.end+0.2);
        const postCount=Math.ceil(run/3.2);
        for(let i=0;i<=postCount;i++){
          const t=i/postCount,along=ramp.start+run*t,y=ramp.startY+(ramp.endY-ramp.startY)*t;
          addBox(across,y+1.0,along,0.48,2.0,0.52,i%2?wornStoneMaterial:stoneMaterial);
        }
      }else{
        addCollider(ramp.start-0.2,ramp.end+0.2,minY,maxY,across-half,across+half);
        const postCount=Math.ceil(run/3.2);
        for(let i=0;i<=postCount;i++){
          const t=i/postCount,along=ramp.start+run*t,y=ramp.startY+(ramp.endY-ramp.startY)*t;
          addBox(along,y+1.0,across,0.52,2.0,0.48,i%2?wornStoneMaterial:stoneMaterial);
        }
      }
    }
  };
  const addPuddle=(x,z,sx,sz,y)=>{
    const mesh=new THREE.Mesh(new THREE.CircleGeometry(1,16),waterMaterial);mesh.rotation.x=-Math.PI/2;mesh.rotation.z=(x+z)*0.13;mesh.scale.set(sx*3,sz*3,1);mesh.position.set(x,y+0.035,z);root.add(mesh);
  };
  const addTorch=(x,y,z)=>{
    addBox(x,y+0.22,z,0.34,0.18,0.55,ironMaterial,false);
    const bracket=addBox(x,y+0.48,z+0.12,0.1,0.56,0.1,ironMaterial,false);bracket.rotation.x=0.32;
    const flame=new THREE.Mesh(new THREE.ConeGeometry(0.2,0.66,7),flameMaterial);flame.position.set(x,y+1.02,z+0.16);root.add(flame);
    const light=new THREE.PointLight(0xff8b3d,1.55,13,2);light.position.set(x,y+1.0,z+0.15);root.add(light);
  };

  // Существующая фасадная перегородка остаётся неподвижной; её дверной проём сохраняется.
  const facadeZ=exitZ-0.08,facadeHeight=10.5,doorHalf=2.7;
  const facadeY=topY+facadeHeight/2;
  addInteriorWall((roomX+exitX-doorHalf)/2,facadeY,facadeZ,exitX-doorHalf-roomX,facadeHeight,0.78,stoneMaterial);
  addInteriorWall((exitX+doorHalf+roomMaxX)/2,facadeY,facadeZ,roomMaxX-exitX-doorHalf,facadeHeight,0.78,stoneMaterial);
  for(const side of [-1,1]){
    const x=exitX+side*(doorHalf+0.18);
    addInteriorWall(x,topY+4.55,facadeZ,0.5,9.1,1.0,wornStoneMaterial);
    addInteriorWall(x,topY+9.25,facadeZ,0.78,0.42,1.05,darkStoneMaterial);
  }
  addInteriorWall(exitX,topY+10.18,facadeZ,6.5,0.46,1.08,stoneMaterial);
  // Ограждаем второй этаж, оставляя одинаковые проёмы на восточной и западной сторонах.
  addSecondFloorPerimeterFence();
  // Короткий настил подходит к восточной кромке здания, а затем продолжается наружу.
  addSurface(platform.minX,platform.maxX,entryRunwayStartZ,platform.minZ+0.65,topY,0.9);
  // Выдвинутая площадка и лестничный марш перемещены вместе к уже сдвинутому нижнему маршруту.
  addSurface(platform.minX,platform.maxX,platform.minZ,platform.maxZ,topY,0.9);
  // Площадка обозрения: невысокие ограждения оставляют проход к спрятанной лестнице в дальнем углу.
  // Внешний настил подходит к существующему боковому проёму на восточной кромке здания.
  const leftRailX=platform.minX+0.2,leftRailY=topY+0.72;
  const leftRailStartZ=exitZ+0.5,leftRailEndZ=platform.maxZ-0.5;
  addWall(leftRailX,leftRailY,(leftRailStartZ+leftRailEndZ)/2,0.62,1.45,leftRailEndZ-leftRailStartZ,stoneMaterial);
  addWall(platform.maxX-0.2,topY+0.72,(exitZ+platform.maxZ)/2,0.62,1.45,platform.maxZ-exitZ-1.0,stoneMaterial);
  addWall((platform.minX+exitX+0.8)/2,topY+0.72,platform.maxZ-0.35,exitX+0.8-platform.minX,1.45,0.62,stoneMaterial);
  addWall((exitX+8.0+platform.maxX)/2,topY+0.72,platform.maxZ-0.35,platform.maxX-exitX-8.0,1.45,0.62,stoneMaterial);
  // Готический контрфорс скрывает начало спуска с прямой линии взгляда.
  addBox(exitX+9.1,topY+4.3,exitZ+wholeRoutePush+18.0,1.35,8.6,1.45,darkStoneMaterial);
  addBox(exitX+9.1,topY+8.75,exitZ+wholeRoutePush+18.0,2.0,0.42,1.9,wornStoneMaterial);
  addTorch(exitX-8.2,topY+1.45,platform.maxZ-0.75);

  // Первый марш идёт вдоль +Z, затем маршрут поворачивает вправо на второй марш вдоль +X.
  addRamp(firstStair);
  addSurface(landing.minX,landing.maxX,landing.minZ,landing.maxZ,9,0.8);
  const gapMinX=lowerPath.minX+0.39,gapMaxX=lowerPath.maxX-0.39;
  // Внешний северный край площадки должен быть открытым обрывом; здесь пользователь указал лишний бортик.
  addWall((gapMaxX+landing.maxX)/2,9+0.72,landing.maxZ-0.32,landing.maxX-gapMaxX,1.44,0.64,stoneMaterial);
  // Обрыв начинается сразу за снятым бортиком и совпадает с его мировой точкой клика.
  cathedralFatalFallZones.push({minX:landing.minX-0.3,maxX:landing.maxX+0.3,minZ:landing.maxZ+0.08,maxZ:landing.maxZ+3.2,minY:8.0,maxY:10.2,targetY:0,bloodStainPosition:{x:firstStair.center,y:9,z:landing.maxZ-1.25}});
  addRamp(secondStair);
  addSurface(lowerPath.minX,lowerPath.maxX,lowerPath.minZ,lowerPath.maxZ,lowerY,0.9);
  addSurface(courtyard.minX,courtyard.maxX,courtyard.minZ,courtyard.maxZ,lowerY,0.9);

  // Безопасные края нижней тропы и площадки; у смертельного поворота ограждение не создаётся.
  const lowRailY=lowerY+0.78;
  const lowerRailGapStart=Math.max(lowerPath.minZ,secondStair.center-secondStair.width/2-0.8);
  const lowerRailGapEnd=Math.min(lowerPath.maxZ,secondStair.center+secondStair.width/2+0.8);
  if(lowerRailGapStart>lowerPath.minZ)addWall(lowerPath.minX+0.18,lowRailY,(lowerPath.minZ+lowerRailGapStart)/2,0.42,1.56,lowerRailGapStart-lowerPath.minZ,stoneMaterial);
  if(lowerPath.maxZ>lowerRailGapEnd)addWall(lowerPath.minX+0.18,lowRailY,(lowerRailGapEnd+lowerPath.maxZ)/2,0.42,1.56,lowerPath.maxZ-lowerRailGapEnd,stoneMaterial);
  addWall(lowerPath.maxX-0.18,lowRailY,(lowerPath.minZ+lowerPath.maxZ)/2,0.42,1.56,lowerPath.maxZ-lowerPath.minZ,stoneMaterial);
  addWall(courtyard.minX+0.18,lowRailY,(courtyard.minZ+courtyard.maxZ)/2,0.42,1.56,courtyard.maxZ-courtyard.minZ,stoneMaterial);
  addWall(courtyard.maxX-0.18,lowRailY,(courtyard.minZ+courtyard.maxZ)/2,0.42,1.56,courtyard.maxZ-courtyard.minZ,stoneMaterial);
  addWall((courtyard.minX+lowerCenterX-3.4)/2,lowRailY,courtyard.minZ+0.2,lowerCenterX-3.4-courtyard.minX,1.56,0.42,stoneMaterial);
  addWall((lowerCenterX+3.4+courtyard.maxX)/2,lowRailY,courtyard.minZ+0.2,courtyard.maxX-lowerCenterX-3.4,1.56,0.42,stoneMaterial);
  // Каменная арка встроена в дальнюю стену площадки; оставляем проём по её внутренней ширине.
  const archX=lowerCenterX,archZ=courtyard.maxZ-0.9,span=courtyard.maxX-courtyard.minX,innerSpan=9.4;
  const archOpeningMinX=archX-innerSpan/2,archOpeningMaxX=archX+innerSpan/2;
  addWall((courtyard.minX+archOpeningMinX)/2,lowRailY,archZ,archOpeningMinX-courtyard.minX,1.56,0.42,stoneMaterial);
  addWall((archOpeningMaxX+courtyard.maxX)/2,lowRailY,archZ,courtyard.maxX-archOpeningMaxX,1.56,0.42,stoneMaterial);

  // Проходимая каменная арка завершает маршрут, не перекрывая оставленный проём.
  addWall(archX-span/2+0.75,lowerY+3.1,archZ,1.5,6.2,1.8,darkStoneMaterial);
  addWall(archX+span/2-0.75,lowerY+3.1,archZ,1.5,6.2,1.8,darkStoneMaterial);
  const archShape=new THREE.Shape();
  archShape.moveTo(-span/2,0);archShape.lineTo(-span/2,4.4);archShape.quadraticCurveTo(0,8.5,span/2,4.4);archShape.lineTo(span/2,0);archShape.closePath();
  const archHole=new THREE.Path();
  archHole.moveTo(-innerSpan/2,0);archHole.lineTo(-innerSpan/2,4.0);archHole.quadraticCurveTo(0,7.05,innerSpan/2,4.0);archHole.lineTo(innerSpan/2,0);archHole.closePath();archShape.holes.push(archHole);
  const archGeometry=new THREE.ExtrudeGeometry(archShape,{depth:1.8,bevelEnabled:false,curveSegments:14});
  archGeometry.translate(0,0,-0.9);
  const archMesh=new THREE.Mesh(archGeometry,wornStoneMaterial);archMesh.position.set(archX,lowerY,archZ);archMesh.castShadow=true;archMesh.receiveShadow=true;root.add(archMesh);
  // Потёртый рельеф арки и паутина в нише.
  const webMaterial=new THREE.LineBasicMaterial({color:0x8a8582,transparent:true,opacity:0.42});
  const webPoints=[];
  const wx=archX-span/2+2.0,wy=lowerY+4.15,wz=archZ-0.94;
  for(let i=0;i<5;i++){
    const t=i/4;webPoints.push(new THREE.Vector3(wx,wy-t*2.25,wz),new THREE.Vector3(wx+1.7,wy-t*2.25,wz));
  }
  for(let i=0;i<4;i++)webPoints.push(new THREE.Vector3(wx+i*0.42,wy,wz),new THREE.Vector3(wx+1.7-i*0.42,wy-2.25,wz));
  const webGeometry=new THREE.BufferGeometry().setFromPoints(webPoints);
  const web=new THREE.LineSegments(webGeometry,webMaterial);root.add(web);

  // Разрушенные контрфорсы, мокрый камень и мелкий реквизит.
  addBox(exitX-10,topY+0.28,exitZ+8,2.2,0.18,1.1,mossMaterial,false);
  addBox(exitX-6.5,topY+0.27,exitZ+12.5,1.3,0.16,0.7,mossMaterial,false);
  addPuddle(exitX-3.8,exitZ+11.2,1.55,0.72,topY);
  addPuddle(lowerCenterX-1.9,secondStair.center+13.0,1.75,0.7,lowerY);
  addPuddle(lowerCenterX+5.8,secondStair.center+29.0+lowerLocationPush,1.35,0.58,lowerY);
  addTorch(lowerCenterX-8.4,lowerY+2.2,courtyard.minZ+10.2);
  addTorch(lowerCenterX+8.8,lowerY+2.2,courtyard.minZ+24.0);

  // Разбитые блоки, кости и урна на постаменте — декоративны; бочка интерактивна.
  const rubbleGeo=new THREE.IcosahedronGeometry(1,0);
  [[platform.minX+3,topY+0.42,platform.maxZ-2,0.72],[lowerCenterX-7,0.38,courtyard.maxZ-4,0.9],[lowerCenterX+7,0.32,courtyard.minZ+3,0.58],[archX+5.7,0.4,archZ+3,0.72]].forEach(([x,y,z,s],i)=>{
    const rock=new THREE.Mesh(rubbleGeo,i%2?darkStoneMaterial:wornStoneMaterial);rock.position.set(x,y,z);rock.scale.set(s*1.2,s*0.65,s);rock.rotation.set(0.2*i,0.7*i,0.35*i);rock.castShadow=true;rock.receiveShadow=true;root.add(rock);
  });
  const barrelX=platform.minX+4.5,barrelZ=platform.maxZ-3.5;
  const barrelPosition=localToWorld(barrelX,barrelZ);
  spawnBreakableBarrel(barrelPosition.x,barrelPosition.z,topY,{source:'cathedral-exterior'});
  const urnX=courtyard.minX+3.0,urnZ=courtyard.maxZ-5.0;
  addBox(urnX,lowerY+0.52,urnZ,1.05,1.04,1.05,darkStoneMaterial);
  const urn=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.54,1.05,9),wornStoneMaterial);urn.position.set(urnX,lowerY+1.55,urnZ);urn.castShadow=true;root.add(urn);
  const urnLip=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.1,7,12),darkStoneMaterial);urnLip.rotation.x=Math.PI/2;urnLip.position.set(urnX,lowerY+2.08,urnZ);root.add(urnLip);
  for(let i=0;i<4;i++){
    const bone=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.11,1.15,6),boneMaterial);bone.position.set(lowerCenterX-6+i*0.55,lowerY+0.2,courtyard.minZ+4+(i%2)*0.5);bone.rotation.z=0.18*i;bone.rotation.x=Math.PI/2;root.add(bone);
  }

  // Мировые таблицы пола, рамп и падений должны совпадать с повёрнутой сценой.
  cathedralExteriorBounds=transformBounds(cathedralExteriorBounds);
  cathedralExteriorSurfaces=cathedralExteriorSurfaces.map(surface=>({...transformBounds(surface),y:surface.y}));
  cathedralExteriorRamps=cathedralExteriorRamps.map(ramp=>{
    const startPoint=localToWorld(ramp.axis==='x'?ramp.start:ramp.center,ramp.axis==='x'?ramp.center:ramp.start);
    const endPoint=localToWorld(ramp.axis==='x'?ramp.end:ramp.center,ramp.axis==='x'?ramp.center:ramp.end);
    const axis=Math.abs(endPoint.x-startPoint.x)>=Math.abs(endPoint.z-startPoint.z)?'x':'z';
    const startCoord=axis==='x'?startPoint.x:startPoint.z,endCoord=axis==='x'?endPoint.x:endPoint.z;
    const reversed=startCoord>endCoord;
    return {axis,center:axis==='x'?(startPoint.z+endPoint.z)/2:(startPoint.x+endPoint.x)/2,
      start:Math.min(startCoord,endCoord),end:Math.max(startCoord,endCoord),width:ramp.width,
      startY:reversed?ramp.endY:ramp.startY,endY:reversed?ramp.startY:ramp.endY};
  });
  cathedralFatalFallZones=cathedralFatalFallZones.map(zone=>{
    const transformed=transformBounds(zone),bloodStainPosition=localToWorld(zone.bloodStainPosition.x,zone.bloodStainPosition.z);
    return {...transformed,minY:zone.minY,maxY:zone.maxY,targetY:zone.targetY,
      bloodStainPosition:{...bloodStainPosition,y:zone.bloodStainPosition.y}};
  });
  routeColliders.forEach(collider=>{
    const bounds=transformBounds(collider);
    Object.assign(collider,bounds,{cx:(bounds.minX+bounds.maxX)/2,cz:(bounds.minZ+bounds.maxZ)/2,
      w:bounds.maxX-bounds.minX,d:bounds.maxZ-bounds.minZ});
  });
  wallColliders.push(...routeColliders);

  mergeCathedralRouteSurfaces(root);
  root.rotation.y=routeRotationY;
  root.position.set(entry.x-cos*exitX-sin*exitZ,0,entry.z+sin*exitX-cos*exitZ);
  root.updateMatrixWorld(true);
  scene.add(interiorFacadeRoot);envObjects.push({mesh:interiorFacadeRoot});
  scene.add(root);envObjects.push({mesh:root});
  const bossPoint=localToWorld(lowerCenterX,(courtyard.minZ+courtyard.maxZ)/2);
  return {bossSpawn:{x:bossPoint.x,z:bossPoint.z,y:lowerY,rotationY:Math.PI+routeRotationY},
    legacyBossSpawn:{x:lowerCenterX,z:(courtyard.minZ+courtyard.maxZ)/2,y:lowerY}};
}

;

/* --- js/entities/enemies.js --- */
function createEnemyAttackTelegraph(enemy){
  const halfAngle=Math.PI/3,segments=24,radius=enemy.attackRange+0.5;
  const positions=[0,0,0],indices=[];
  for(let i=0;i<=segments;i++){
    const angle=-halfAngle+(halfAngle*2*i)/segments;
    positions.push(Math.sin(angle)*radius,0,Math.cos(angle)*radius);
  }
  for(let i=0;i<segments;i++)indices.push(0,i+1,i+2);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const material=new THREE.MeshBasicMaterial({color:0xff2416,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const warning=new THREE.Mesh(geometry,material);
  warning.name='enemy-attack-telegraph';warning.position.y=0.045;warning.renderOrder=2;warning.frustumCulled=false;warning.visible=false;
  enemy.mesh.add(warning);enemy.attackTelegraph=warning;enemy.attackHalfAngle=halfAngle;
}

function spawnEnemy(type,x,z,floorY=0,rotationY=0,modelVariant='default'){
  if(!scene) return;
  const g = new THREE.Group();
  let hp=50,maxHp=50,speed=0.07,attackRange=2.4,cooldown=1.6;
  let detectionRange=10,echoes=15,radius=0.7,damage=15;
  let legs = null;

  if(type==='goblin'){
    const skin = new THREE.MeshStandardMaterial({color:0x536447,roughness:0.92});
    const cloth = new THREE.MeshStandardMaterial({color:0x342b25,roughness:0.98});
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.43,1.0,8),cloth);
    body.position.y=1.0;body.castShadow=true;g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42,10,8),skin);
    head.position.set(0,1.78,0.08);head.castShadow=true;g.add(head);
    const earGeo = new THREE.ConeGeometry(0.14,0.48,5);
    for(const side of [-1,1]){
      const ear = new THREE.Mesh(earGeo,skin);ear.position.set(side*0.38,2.02,0.02);ear.rotation.z=-side*0.28;g.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055,6,6),new THREE.MeshBasicMaterial({color:0xe04c25}));
      eye.position.set(side*0.15,1.83,0.43);g.add(eye);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.13,0.62,6),cloth);
      leg.position.set(side*0.17,0.31,0);leg.castShadow=true;g.add(leg);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.095,0.08,0.65,6),skin);
      arm.position.set(side*0.39,1.0,0.02);arm.rotation.z=side*0.18;arm.castShadow=true;g.add(arm);
    }
    hp=maxHp=70;speed=0.095;attackRange=2.6;cooldown=1.75;
    detectionRange=12;echoes=25;radius=2.125;damage=18;
  } else if(type==='spider'){
    const mat = new THREE.MeshStandardMaterial({color:0x3a2e22, roughness:0.95});
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.75,14,14),mat);
    body.position.y = 0.75; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.55,12,12),mat);
    head.position.set(0,0.8,0.65); head.castShadow = true; g.add(head);
    const eyeMat = new THREE.MeshBasicMaterial({color:0xdd2222});
    for(let i=-1;i<=1;i+=2){
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.14,10,10),eyeMat);
      e.position.set(i*0.22,0.9,0.95); g.add(e);
    }
    /* === СОЧЛЕНЁННЫЕ ЛАПЫ ПАУКА (8 лап) === */
    const legMat = new THREE.MeshStandardMaterial({color:0x221a10,roughness:0.95});
    legs = [];
    for(let i=0;i<8;i++){
      const side = i < 4 ? 1 : -1;
      const legIdx = i % 4;
      const zOffset = (legIdx - 1.5) * 0.32;

      const hip = new THREE.Group();
      hip.position.set(side * 0.55, 0.75, zOffset);

      const upperLegGeo = new THREE.CylinderGeometry(0.045, 0.035, 0.85, 6);
      const upperLeg = new THREE.Mesh(upperLegGeo, legMat);
      upperLeg.position.y = 0.425; 
      upperLeg.rotation.z = side * (Math.PI / 3.2);
      upperLeg.rotation.x = (legIdx - 1.5) * -0.15;
      upperLeg.castShadow = true;
      hip.add(upperLeg);

      const knee = new THREE.Group();
      knee.position.y = 0.85;
      const lowerLegGeo = new THREE.CylinderGeometry(0.035, 0.018, 1.0, 6);
      const lowerLeg = new THREE.Mesh(lowerLegGeo, legMat);
      lowerLeg.position.y = -0.5; 
      lowerLeg.rotation.z = -side * (Math.PI / 2.6);
      lowerLeg.castShadow = true;
      knee.add(lowerLeg);

      upperLeg.add(knee);
      g.add(hip);
      legs.push({hip, knee, side});
    }
    hp = maxHp = 45; speed = 0.08; attackRange = 3.6; cooldown = 1.6;
    detectionRange = 14; echoes = 15; radius = 2.1; damage = 12;
  } else if(type==='beast'){
    const mat = new THREE.MeshStandardMaterial({color:0x4a3a2a,roughness:0.95});
    const body = new THREE.Mesh(new THREE.SphereGeometry(1.5,16,16),mat);
    body.position.y = 1.8; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(1.1,14,14),mat);
    head.position.set(0,3.1,0.75); head.castShadow = true; g.add(head);
    const eyeMat = new THREE.MeshBasicMaterial({color:0xdd2222});
    for(let i=-1;i<=1;i+=2){
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.22,12,12),eyeMat);
      e.position.set(i*0.42,3.3,1.15); g.add(e);
    }
    /* === СОЧЛЕНЁННЫЕ ЛАПЫ ЗВЕРЯ (4 лапы) === */
    const legMat = new THREE.MeshStandardMaterial({color:0x2e1e10,roughness:0.95});
    legs = [];
    for(let i=0;i<4;i++){
      for(let s=-1;s<=1;s+=2){
        const hip = new THREE.Group();
        hip.position.set(s*0.95, 1.5, -0.65+i*0.55);

        const upperLegGeo = new THREE.CylinderGeometry(0.18,0.15,0.85,10);
        const upperLeg = new THREE.Mesh(upperLegGeo, legMat);
        upperLeg.position.y = -0.425;
        upperLeg.rotation.z = s * 0.28;
        upperLeg.castShadow = true;
        hip.add(upperLeg);

        const knee = new THREE.Group();
        knee.position.y = -0.85;
        const lowerLegGeo = new THREE.CylinderGeometry(0.15,0.12,1.1,10);
        const lowerLeg = new THREE.Mesh(lowerLegGeo, legMat);
        lowerLeg.position.y = -0.55;
        lowerLeg.castShadow = true;
        knee.add(lowerLeg);

        upperLeg.add(knee);
        g.add(hip);
        legs.push({hip, knee, side: s, isFront: i < 2});
      }
    }
    hp = maxHp = 90; speed = 0.07; attackRange = 3; cooldown = 2.2;
    detectionRange = 12; echoes = 35; radius = 1.4; damage = 22;
  } else if(type==='hunter'){
    const mat = new THREE.MeshStandardMaterial({color:0x3a3a4a,roughness:0.9});
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.5,1.4,14),mat);
    body.position.y = 1.3; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35,12,12),new THREE.MeshStandardMaterial({color:0x6a6a7a}));
    head.position.y = 2.3; head.castShadow = true; g.add(head);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.06,14),new THREE.MeshStandardMaterial({color:0x181820}));
    hat.position.y = 2.6; g.add(hat);

    /* === СОЧЛЕНЁННЫЕ РУКИ ОХОТНИКА === */
    legs = []; 
    const armMat = new THREE.MeshStandardMaterial({color:0x2a2a3a, roughness:0.9});
    const rShoulder = new THREE.Group();
    rShoulder.position.set(0.5, 1.95, 0.15);
    const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.11,0.55,10), armMat);
    rUpper.position.y = -0.275;
    rUpper.castShadow = true;
    rShoulder.add(rUpper);
    const rElbow = new THREE.Group();
    rElbow.position.y = -0.55;
    const rLower = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.09,0.55,10), armMat);
    rLower.position.y = -0.275;
    rLower.castShadow = true;
    rElbow.add(rLower);
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 0.08),
      new THREE.MeshStandardMaterial({color:0x999aa8, metalness:0.9, roughness:0.25}));
    sword.position.y = -0.6;
    rLower.add(sword);
    rUpper.add(rElbow);
    g.add(rShoulder);
    legs.push({hip: rShoulder, knee: rElbow, side: 1, isArm: true, isFront: true});

    const lShoulder = new THREE.Group();
    lShoulder.position.set(-0.5, 1.95, 0.15);
    const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.11,0.55,10), armMat);
    lUpper.position.y = -0.275;
    lUpper.castShadow = true;
    lShoulder.add(lUpper);
    const lElbow = new THREE.Group();
    lElbow.position.y = -0.55;
    const lLower = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.09,0.55,10), armMat);
    lLower.position.y = -0.275;
    lLower.castShadow = true;
    lElbow.add(lLower);
    lUpper.add(lElbow);
    g.add(lShoulder);
    legs.push({hip: lShoulder, knee: lElbow, side: -1, isArm: true, isFront: false});

    hp = maxHp = 80; speed = 0.1; attackRange = 2.8; cooldown = 1.4;
    detectionRange = 13; echoes = 45; radius = 0.8; damage = 25;
  }

  const ngMult = 1 + player.ngPlus * 0.5;
  const difficultyConfig = getDifficultyConfig();
  const difficultyMult = difficultyConfig.enemyMultiplier;
  hp = maxHp = Math.floor(hp * ngMult * difficultyMult);
  damage = Math.floor(damage * ngMult * difficultyMult);
  detectionRange *= difficultyConfig.detectionMultiplier;
  echoes = Math.floor(echoes * (1 + player.ngPlus * 0.7));

  const hpBar = addHPBar(g,type==='beast'?2.4:(type==='spider'?2.25:(type==='goblin'?2.2:1.5)));
  g.position.set(x,floorY,z);
  g.rotation.y=rotationY;
  scene.add(g);
  const enemy = {
    mesh:g,type,hp,maxHp,speed,attackRange,cooldown,lastAttack:0,detected:false,
    detectionRange,detectionHalfAngle:difficultyConfig.detectionAngle*Math.PI/360,omnidirectionalDetection:difficultyConfig.omnidirectionalDetection,radius,echoes,hpBar,state:'idle',stateTime:0,stunned:0,damage,
    homeX:x,homeY:floorY,homeZ:z,floorY,spawnRotationY:rotationY, attackWindup:0.4, lastAttackStartTime:0, canParry: true, burning:0,
    attackHalfAngle:Math.PI/3,attackTelegraph:null,
    legs: legs,modelAwakened:false,modelHasStoodOnce:false,
    animPhase: Math.random() * Math.PI * 2,
    useDarkSpiderModel: type==='spider' && modelVariant==='dark'
  };
  if(type==='goblin') enemy.visualModelKey='goblin';
  if(type==='beast') enemy.visualModelKey='paladin';
  if(type==='hunter') enemy.visualModelKey='skullHunter';
  createEnemyAttackTelegraph(enemy);
  enemies.push(enemy);
  if(type === 'spider'){
    if(enemy.useDarkSpiderModel) attachDarkSpiderModel(enemy);
    else attachSpiderModel(enemy);
  } else if(type === 'hunter') requestEnemyVisualModel('skullHunter');
  else if(type === 'beast') requestEnemyVisualModel('paladin');
  else if(type === 'goblin') requestEnemyVisualModel('goblin');
  return enemy;
}
function spawnBoss(name,x,z,floorY=0,rotationY=0){
  if(!scene) return;
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({color:0x3a2e22,roughness:0.98,metalness:0.05});
  const body = new THREE.Mesh(new THREE.SphereGeometry(5,18,18),mat);
  body.position.y = 6.5; body.scale.set(1,1.15,2.2); body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(2.7,16,16),mat);
  head.position.set(0,11,5.5); head.castShadow = true; g.add(head);
  const eyeMat = new THREE.MeshBasicMaterial({color:0xdd2222});
  for(let i=-1;i<=1;i+=2){
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.5,12,12),eyeMat);
    e.position.set(i*1.2,11.8,7.4); g.add(e);
  }
  const hornMat = new THREE.MeshStandardMaterial({color:0x1e1810,roughness:0.8,metalness:0.2});
  for(let i=-1;i<=1;i+=2){
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.85,7,12),hornMat);
    h.position.set(i*1.5,14.5,5.5); h.rotation.z = i*0.65; h.castShadow = true; g.add(h);
  }
  /* === СОЧЛЕНЁННЫЕ ЛАПЫ БОССА (4 лапы) === */
  const legMat = new THREE.MeshStandardMaterial({color:0x2e2210,roughness:0.95});
  const legs = [];
  for(let i=0;i<4;i++){
    for(let s=-1;s<=1;s+=2){
      const hip = new THREE.Group();
      hip.position.set(s*3.2, 6.0, -1.8+i*2.2);

      const upperLegGeo = new THREE.CylinderGeometry(1.15,1.05,3.5,12);
      const upperLeg = new THREE.Mesh(upperLegGeo, legMat);
      upperLeg.position.y = -1.75;
      upperLeg.rotation.z = s * 0.2;
      upperLeg.castShadow = true;
      hip.add(upperLeg);

      const knee = new THREE.Group();
      knee.position.y = -3.5;
      const lowerLegGeo = new THREE.CylinderGeometry(1.05,0.9,4.5,12);
      const lowerLeg = new THREE.Mesh(lowerLegGeo, legMat);
      lowerLeg.position.y = -2.25;
      lowerLeg.castShadow = true;
      knee.add(lowerLeg);

      upperLeg.add(knee);
      g.add(hip);
      legs.push({hip, knee, side: s, isFront: i < 2});
    }
  }
  const hpBar = addHPBar(g,6.5);
  g.position.set(x,floorY,z);
  g.rotation.y=rotationY;
  scene.add(g);
  const ngMult = 1 + player.ngPlus * 0.5;
  const difficultyConfig = getDifficultyConfig();
  const difficultyMult = difficultyConfig.bossMultiplier;
  const bossEnemy={
    mesh:g,type:'boss',name,hp:Math.floor(500*ngMult*difficultyMult),maxHp:Math.floor(500*ngMult*difficultyMult),speed:0.05,
    attackRange:6,cooldown:2.8,lastAttack:0,detected:false,
    detectionRange:18*difficultyConfig.detectionMultiplier,detectionHalfAngle:difficultyConfig.detectionAngle*Math.PI/360,omnidirectionalDetection:difficultyConfig.omnidirectionalDetection,radius:4,echoes:Math.floor(800*(1+player.ngPlus*0.7)),hpBar,
    state:'idle',stateTime:0,stunned:0,damage:Math.floor(45*ngMult*difficultyMult),
    phase2:false,material:mat,homeX:x,homeY:floorY,homeZ:z,floorY,
    attackWindup:0.55, lastAttackStartTime:0, canParry: false,attackHalfAngle:Math.PI/3,attackTelegraph:null,
    phase: 1, phase2Unlocked: false, burning:0,spawnRotationY:rotationY,
    legs: legs,modelAwakened:false,modelHasStoodOnce:false,
    animPhase: Math.random() * Math.PI * 2
  };
  bossEnemy.visualModelKey = name==='ПАУЧЬЯ МАТРИАРХА' ? 'spiderBoss'
    : name==='CLERIC BEAST' ? 'paladin'
    : name==='BLOOD-STARVED BEAST' ? 'paladin'
    : name==='SHADOW OF YHARNAM' ? 'skullHunter'
    : name==='MOON PRESENCE' ? 'moonPresence' : '';
  createEnemyAttackTelegraph(bossEnemy);
  enemies.push(bossEnemy);
  if(bossEnemy.visualModelKey==='spiderBoss') requestEnemyVisualModel('spiderBoss');
  else if(bossEnemy.visualModelKey==='skullHunter') requestEnemyVisualModel('skullHunter');
  else if(bossEnemy.visualModelKey) requestEnemyVisualModel(bossEnemy.visualModelKey);
}

;

/* --- js/entities/world-objects.js --- */
function spawnChest(x,z,floorY=0,lootOverride=null,options={}){
  if(!scene) return;
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({color:0x8a6828,metalness:0.85,roughness:0.4});
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.3,0.75,0.9),mat);
  base.position.y = 0.38; base.castShadow = true; g.add(base);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.35,0.22,0.95),mat);
  lid.position.y = 0.82; g.add(lid);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.22,0.22,0.08), new THREE.MeshStandardMaterial({color:0xddb800,metalness:1,roughness:0.2}));
  lock.position.set(0,0.63,0.46); g.add(lock);
  g.position.set(x,floorY,z);
  const loots = [
    {type:'vial',amount:3},
    {type:'bullet',amount:5},
    {type:'shards',amount:1 + Math.floor(Math.random()*2)},
    {type:'gem',gem:BLOOD_GEMS[Math.floor(Math.random()*BLOOD_GEMS.length)]},
    {type:'tool',tool:['molotov','knife','firepaper'][Math.floor(Math.random()*3)],amount: 1 + Math.floor(Math.random()*2)}
  ];
  g.userData = {opened:false, loot:lootOverride||loots[Math.floor(Math.random()*loots.length)]};
  const chest={mesh:g,...g.userData,roomIndex:options.roomIndex,floorIndex:options.floorIndex,hiddenInBarrel:!!options.hiddenInBarrel};
  if(chest.hiddenInBarrel){ hiddenChestRecords.push(chest); return chest; }
  scene.add(g);
  chests.push(chest);
  return chest;
}

function takeHiddenChestForBarrel(roomIndex,floorIndex){
  const index=hiddenChestRecords.findIndex(chest=>chest.roomIndex===roomIndex&&chest.floorIndex===floorIndex);
  return index<0?null:hiddenChestRecords.splice(index,1)[0];
}

function revealChestFromBarrel(barrel,position){
  const chest=barrel&&barrel.containedChest;
  if(!chest||!chest.mesh||chest.opened)return null;
  chest.hiddenInBarrel=false;
  chest.mesh.position.set(position.x,barrel.floorY,position.z);
  scene.add(chest.mesh);
  chests.push(chest);
  return chest;
}
function spawnLantern(x,z,isRespawn=false,floorY=0){
  if(!scene) return null;
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({color:0x302921,metalness:0.72,roughness:0.46});
  const trimMat = new THREE.MeshStandardMaterial({color:0x76552c,metalness:0.76,roughness:0.34});
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.5,1.2,10),mat);
  base.position.y = 0.6; base.castShadow = true; g.add(base);
  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.38,0.055,7,16),trimMat);
  baseTrim.rotation.x = Math.PI/2; baseTrim.position.y = 1.08; g.add(baseTrim);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.14,5.5,10),mat);
  pole.position.y = 3.95; pole.castShadow = true; g.add(pole);
  const glassMat = new THREE.MeshStandardMaterial({color:0x603818,emissive:0xff8a24,emissiveIntensity:0.24,transparent:true,opacity:0.58,roughness:0.32,side:THREE.DoubleSide,depthWrite:false});
  const lowerBand = new THREE.Mesh(new THREE.BoxGeometry(0.72,0.12,0.72),trimMat);lowerBand.position.y=6.55;g.add(lowerBand);
  const upperBand = new THREE.Mesh(new THREE.BoxGeometry(0.72,0.12,0.72),trimMat);upperBand.position.y=7.54;g.add(upperBand);
  for(const [x,z] of [[-0.3,-0.3],[0.3,-0.3],[-0.3,0.3],[0.3,0.3]]){
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.045,1.0,7),trimMat);post.position.set(x,7.05,z);post.castShadow=true;g.add(post);
  }
  const paneGeometry = new THREE.PlaneGeometry(0.56,0.78);
  for(const [x,z,yaw] of [[0,0.31,0],[0,-0.31,Math.PI],[0.31,0,Math.PI/2],[-0.31,0,-Math.PI/2]]){
    const pane = new THREE.Mesh(paneGeometry,glassMat);pane.position.set(x,7.05,z);pane.rotation.y=yaw;g.add(pane);
  }
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.67,0.055,0.67),trimMat);crossbar.position.y=7.05;g.add(crossbar);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8),new THREE.MeshBasicMaterial({color:0xff972f}));flame.position.y=7.05;g.add(flame);
  const light = new THREE.PointLight(isRespawn?0xddc088:0xdd9933, isRespawn?4.0:2.8, isRespawn?22:18, 2);
  light.position.y = 7.05; light.castShadow = false; registerGraphicsPointLight(light); g.add(light);
  const glowSprite = new THREE.Sprite(getLanternGlowMaterial().clone());
  glowSprite.position.y = 7.05;
  glowSprite.scale.set(isRespawn?4.2:3.3,isRespawn?4.2:3.3,1);
  glowSprite.renderOrder = 2;
  g.add(glowSprite);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.5,0.52,4),mat);top.rotation.y=Math.PI/4;
  top.position.y = 7.7; top.castShadow = true; g.add(top);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09,8,6),trimMat);finial.position.y=8.0;g.add(finial);
  g.position.set(x,floorY,z);
  scene.add(g);
  lanterns.push({mesh:g,light,glow:glowSprite,baseIntensity:isRespawn?4.0:2.8,isRespawn});
  return lanterns[lanterns.length-1];
}

;

/* --- js/world/barrels.js --- */
let nextBreakableBarrelId=1;

const BREAKABLE_BARREL_RADIUS=1.28;
const BREAKABLE_BARREL_HEIGHT=2.9;
const BREAKABLE_BARREL_LOCK_RANGE=25;
const BREAKABLE_BARREL_MAX_HP=3;

function createBreakableBarrelCollider(x,z,floorY){
  return {
    minX:x-BREAKABLE_BARREL_RADIUS,maxX:x+BREAKABLE_BARREL_RADIUS,
    minY:floorY,maxY:floorY+BREAKABLE_BARREL_HEIGHT,
    minZ:z-BREAKABLE_BARREL_RADIUS,maxZ:z+BREAKABLE_BARREL_RADIUS,
    cx:x,cy:floorY+BREAKABLE_BARREL_HEIGHT*0.5,cz:z,
    w:BREAKABLE_BARREL_RADIUS*2,h:BREAKABLE_BARREL_HEIGHT,d:BREAKABLE_BARREL_RADIUS*2,
    floorY,breakableBarrel:true
  };
}

function createBreakableBarrelVisual(x,z,floorY,hasChest=false){
  const group=new THREE.Group();
  const wood=new THREE.MeshStandardMaterial({color:hasChest?0x777b80:0x49352a,roughness:0.86,flatShading:true});
  const iron=new THREE.MeshStandardMaterial({color:0x3e3a36,metalness:0.76,roughness:0.42,flatShading:true});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(1.16,1.28,2.9,10),wood);
  body.position.y=1.45;body.castShadow=true;body.receiveShadow=true;group.add(body);
  for(const y of [0.48,2.42]){
    const band=new THREE.Mesh(new THREE.TorusGeometry(1.18,0.075,6,12),iron);
    band.rotation.x=Math.PI/2;band.position.y=y;band.castShadow=true;group.add(band);
  }
  group.position.set(x,floorY,z);
  group.userData={isBreakableBarrel:true,containsChest:hasChest};
  return group;
}

function spawnBreakableBarrel(x,z,floorY=0,options={}){
  if(!scene||!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(floorY))return null;
  const containedChest=takeHiddenChestForBarrel(options.roomIndex,options.floorIndex);
  const mesh=createBreakableBarrelVisual(x,z,floorY,!!containedChest);
  const collider=createBreakableBarrelCollider(x,z,floorY);
  const barrel={
    id:'barrel-'+nextBreakableBarrelId++,type:'barrel',mesh,collider,
    x,z,floorY,radius:BREAKABLE_BARREL_RADIUS,hp:BREAKABLE_BARREL_MAX_HP,
    maxHp:BREAKABLE_BARREL_MAX_HP,broken:false,roomIndex:options.roomIndex,
    floorIndex:options.floorIndex,containedChest
  };
  mesh.userData.barrel=barrel;
  scene.add(mesh);
  envObjects.push({mesh,breakableBarrel:barrel});
  wallColliders.push(collider);
  breakableBarrels.push(barrel);
  return barrel;
}

function spawnBarrelFragments(position){
  if(!scene)return;
  const group=new THREE.Group(),fragments=[];
  const geometry=new THREE.BoxGeometry(0.42,0.22,0.16);
  const material=new THREE.MeshStandardMaterial({color:0x5a3825,roughness:0.9,flatShading:true,transparent:true,opacity:1,depthWrite:false});
  for(let i=0;i<7;i++){
    const fragment=new THREE.Mesh(geometry,material);
    fragment.position.set((Math.random()-0.5)*1.5,0.35+Math.random()*1.65,(Math.random()-0.5)*1.5);
    fragment.scale.set(0.7+Math.random()*0.9,0.7+Math.random()*1.3,0.7+Math.random()*0.9);
    fragment.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI);
    // Это краткоживущий прозрачный эффект: shadow pass здесь дороже самого эффекта.
    fragment.castShadow=false;
    fragments.push({
      mesh:fragment,
      velocity:new THREE.Vector3((Math.random()-0.5)*3.8,1.8+Math.random()*3.4,(Math.random()-0.5)*3.8),
      spin:new THREE.Vector3((Math.random()-0.5)*14,(Math.random()-0.5)*14,(Math.random()-0.5)*14)
    });
    group.add(fragment);
  }
  group.position.copy(position);scene.add(group);
  bloodParticles.push({mesh:group,fragments,material,life:1.35,maxLife:1.35});
}

function breakBreakableBarrel(barrel){
  if(!barrel||barrel.broken)return false;
  barrel.broken=true;barrel.hp=0;
  wallColliders=wallColliders.filter(collider=>collider!==barrel.collider);
  if(player.lockedTarget===barrel)player.lockedTarget=null;
  if(barrel.mesh){
    const position=barrel.mesh.getWorldPosition(new THREE.Vector3());
    scene.remove(barrel.mesh);
    // Ресурсы бочки создаются отдельно для каждого объекта. Не обходим все
    // загруженные GLB/кэши мира в критическом кадре разрушения.
    disposeWorldObjectResources(barrel.mesh,{geometries:new Set(),materials:new Set()},{geometries:new Set(),materials:new Set()});
    spawnBarrelFragments(position);
    spawnBlood(position.clone().setY(position.y+0.5),8,0x5a3825);
    revealChestFromBarrel(barrel,position);
  }
  rebuildWallCollisionGrid();
  sfx('break');
  player.screenShake=Math.max(player.screenShake,0.32);
  notify('БОЧКА РАЗБИТА');
  return true;
}

function damageBreakableBarrel(barrel,damage=1){
  if(!barrel||barrel.broken)return false;
  barrel.hp=Math.max(0,barrel.hp-Math.max(1,damage));
  if(barrel.hp<=0)return breakBreakableBarrel(barrel);
  player.screenShake=Math.max(player.screenShake,0.08);
  return true;
}

function barrelOnAttackLine(barrel,pAng,maxRange=22){
  const dx=barrel.x-hunter.position.x,dz=barrel.z-hunter.position.z;
  const along=dx*Math.sin(pAng)+dz*Math.cos(pAng);
  if(along<=0||along>maxRange)return false;
  const side=dx-Math.sin(pAng)*along,distance=dz-Math.cos(pAng)*along;
  return side*side+distance*distance<=(barrel.radius+0.45)*(barrel.radius+0.45);
}

function damageBreakableBarrelsFromMelee(attack){
  if(!attack?.hitEnv||!hunter)return false;
  let hit=false;
  const pAng=attack.facingAngle??hunter.rotation.y;
  breakableBarrels.forEach(barrel=>{
    if(barrel.broken||attack.hitEnv.has(barrel.id)||Math.abs(barrel.floorY-hunter.position.y)>FLOOR_HEIGHT*0.4)return;
    const dx=barrel.x-hunter.position.x,dz=barrel.z-hunter.position.z,d=Math.hypot(dx,dz);
    if(d>attack.attackRange+barrel.radius||d<0.25)return;
    let diff=Math.atan2(dx,dz)-pAng;
    while(diff>Math.PI)diff-=Math.PI*2;
    while(diff<-Math.PI)diff+=Math.PI*2;
    if(Math.abs(diff)>attack.attackAngle/2)return;
    attack.hitEnv.add(barrel.id);
    damageBreakableBarrel(barrel,attack.isCharged?3:(attack.isHeavy?2:1));
    sfx('hit');hit=true;
  });
  return hit;
}

function damageBreakableBarrelFromPistol(pAng){
  if(!hunter||gameMode!==GameMode.PLAYING)return false;
  const candidates=breakableBarrels.filter(barrel=>!barrel.broken&&Math.abs(barrel.floorY-hunter.position.y)<=FLOOR_HEIGHT*0.4&&barrelOnAttackLine(barrel,pAng));
  candidates.sort((a,b)=>Math.hypot(a.x-hunter.position.x,a.z-hunter.position.z)-Math.hypot(b.x-hunter.position.x,b.z-hunter.position.z));
  if(!candidates.length)return false;
  damageBreakableBarrel(candidates[0],1);sfx('hit');return true;
}

function getNearestBreakableBarrel(){
  if(!hunter)return null;
  let nearest=null,nearD=BREAKABLE_BARREL_LOCK_RANGE;
  breakableBarrels.forEach(barrel=>{
    if(barrel.broken||Math.abs(barrel.floorY-hunter.position.y)>FLOOR_HEIGHT*0.4)return;
    const d=Math.hypot(barrel.x-hunter.position.x,barrel.z-hunter.position.z);
    if(d<nearD){nearD=d;nearest=barrel;}
  });
  return nearest;
}

function spawnBreakableBarrelsForRooms(floorRooms,locationIndex){
  if(!Array.isArray(floorRooms))return;
  floorRooms.forEach(floorRoomsList=>floorRoomsList.forEach(room=>{
    if(!room||room.floorIndex===0&&room.roomIndex===0)return;
    const seed=(locationIndex+1)*900001+(room.floorIndex+1)*70001+(room.roomIndex+1)*3001;
    const point=roomSpawnPoint(room,seed,{radius:BREAKABLE_BARREL_RADIUS+0.22,bodyHeight:BREAKABLE_BARREL_HEIGHT});
    spawnBreakableBarrel(point.x,point.z,room.floorY,{roomIndex:room.roomIndex,floorIndex:room.floorIndex});
  }));
  rebuildWallCollisionGrid();
}

;

/* --- js/world/menu-scene.js --- */
function setupMenuScene(){
  if(!scene) return;
  clearWorld();
  gameMode = GameMode.MENU;
  currentFloorIndex=0;
  currentSkyColor = BASE_SKY_MENU;
  currentFogDensity = 0.02;
  scene.background = new THREE.Color(currentSkyColor).multiplyScalar(skyBrightness);
  scene.fog = new THREE.FogExp2(currentSkyColor, currentFogDensity);
  scene.fog.color.copy(scene.background);
  createCobblestoneFloor(30, -15, -15);

  const wallPositions = [
    [-8, -6], [8, -6], [-8, 6], [8, 6],
    [-12, 0], [12, 0], [0, -10], [0, 10]
  ];
  wallPositions.forEach(([x, z]) => {
    createGothicWall(x, 2.0, z, 3.0, 4, 3.0, true);
  });

  if(hunter){
    hunter.position.set(0, 0, 0);
    hunter.rotation.y = Math.PI;
    hunter.rotation.x = 0;
  }
  camera.position.set(0, 7.2, 12.6);
  camera.lookAt(0, 4.6, 0);

  const menuLight = new THREE.PointLight(0xdd7733, 2.2, 22, 2);
  menuLight.position.set(3, 4, 3);
  scene.add(menuLight);
  envObjects.push({mesh:menuLight});
  const menuLight2 = new THREE.PointLight(0x4455aa, 1.5, 22, 2);
  menuLight2.position.set(-3, 4, -3);
  scene.add(menuLight2);
  envObjects.push({mesh:menuLight2});

  spawnDustMotes(30);
  menuOrbitTime = 0;
  applyBrightness();
}


;

/* --- js/world/room-architecture.js --- */
function buildGothicRoomArchitecture(floorRooms,locationIndex,stairSpecs,elevatorX,elevatorZ){
  const rooms=floorRooms.flat().filter(room=>{
    if(locationIndex===0&&room.floorIndex===0&&room.roomIndex===0)return false;
    const cx=room.roomX+ROOM_WORLD_SIZE/2,cz=room.roomZ+ROOM_WORLD_SIZE/2;
    const overlaps=(x,z)=>Math.abs(cx-x)<ROOM_WORLD_SIZE*0.48&&Math.abs(cz-z)<ROOM_WORLD_SIZE*0.48;
    return !stairSpecs.some(spec=>overlaps(spec.x,spec.z))&&!overlaps(elevatorX,elevatorZ);
  });
  if(!rooms.length)return;
  const group=new THREE.Group(),palette=getLocationVisualPalette(locationIndex),dummy=new THREE.Object3D();
  const spring=9.2,archHeight=4.4,width=ROOM_WORLD_SIZE-cellSize*1.5;
  const archCurve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(-width/2,0,0),new THREE.Vector3(-width*0.46,archHeight*0.58,0),
    new THREE.Vector3(-width*0.25,archHeight*0.91,0),new THREE.Vector3(0,archHeight,0),
    new THREE.Vector3(width*0.25,archHeight*0.91,0),new THREE.Vector3(width*0.46,archHeight*0.58,0),
    new THREE.Vector3(width/2,0,0)
  ]);
  const archGeometry=new THREE.TubeGeometry(archCurve,32,0.22,7,false);
  const archMaterial=new THREE.MeshStandardMaterial({color:palette.ceiling,roughness:0.96,metalness:0.01});
  const arches=new THREE.InstancedMesh(archGeometry,archMaterial,rooms.length*2);
  let archIndex=0;
  rooms.forEach(room=>{
    for(let axis=0;axis<2;axis++){
      dummy.position.set(room.roomX+ROOM_WORLD_SIZE/2,room.floorY+spring,room.roomZ+ROOM_WORLD_SIZE/2);
      dummy.rotation.set(0,axis*Math.PI/2,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
      arches.setMatrixAt(archIndex++,dummy.matrix);
    }
  });
  arches.instanceMatrix.needsUpdate=true;arches.castShadow=true;arches.receiveShadow=true;arches.frustumCulled=false;group.add(arches);

  const columnHeight=spring-0.12;
  const columnGeometry=new THREE.CylinderGeometry(0.36,0.58,columnHeight,10,1);
  const columnMaterial=new THREE.MeshStandardMaterial({color:palette.wall,roughness:0.95,metalness:0.01});
  const columns=new THREE.InstancedMesh(columnGeometry,columnMaterial,rooms.length*4);
  let columnIndex=0;
  const columnCandleSites=[];
  rooms.forEach(room=>{
    const inset=cellSize*0.52;
    for(const dx of [inset,ROOM_WORLD_SIZE-inset])for(const dz of [inset,ROOM_WORLD_SIZE-inset]){
      dummy.position.set(room.roomX+dx,room.floorY+columnHeight/2,room.roomZ+dz);
      dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
      columns.setMatrixAt(columnIndex++,dummy.matrix);
      columnCandleSites.push({x:room.roomX+dx,z:room.roomZ+dz,floorY:room.floorY,radius:0.82});
    }
  });
  columns.instanceMatrix.needsUpdate=true;columns.castShadow=true;columns.receiveShadow=true;columns.frustumCulled=false;group.add(columns);
  addColumnCandleFlames(group,columnCandleSites,0.35);
  scene.add(group);envObjects.push({mesh:group});
}

;

/* --- js/world/materials/surface-merge.js --- */
function disposeMergedSurfaceSources(sources,targetMaterial){
  const disposedGeometries=new Set(),disposedMaterials=new Set();
  sources.forEach(source=>{
    if(source.parent)source.parent.remove(source);
    if(source.geometry&&!disposedGeometries.has(source.geometry)){disposedGeometries.add(source.geometry);source.geometry.dispose();}
    const materials=Array.isArray(source.material)?source.material:[source.material];
    materials.forEach(material=>{
      if(material&&material!==targetMaterial&&!disposedMaterials.has(material)){disposedMaterials.add(material);material.dispose();}
    });
  });
}

function mergeStaticSurfaceMeshes(sources,material,type,baseY=0,projectFloorUv=true){
  const outputs=[],maxVertices=60000;
  let positions=[],normals=[],uvs=[],indices=[],vertexCount=0;
  const flush=()=>{
    if(!vertexCount)return;
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(new THREE.Uint16BufferAttribute(new Uint16Array(indices),1));geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const mesh=new THREE.Mesh(geometry,material);mesh.position.y=baseY;outputs.push(mesh);
    positions=[];normals=[];uvs=[];indices=[];vertexCount=0;
  };
  sources.forEach(source=>{
    const sourceGeometry=source.geometry,position=sourceGeometry&&sourceGeometry.attributes.position;
    if(!position)return;
    if(vertexCount+position.count>maxVertices)flush();
    source.updateMatrix();
    const matrix=source.matrix,normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix);
    const normal=sourceGeometry.attributes.normal,uv=sourceGeometry.attributes.uv,index=sourceGeometry.index,base=vertexCount;
    const point=new THREE.Vector3(),normalVector=new THREE.Vector3();
    for(let i=0;i<position.count;i++){
      point.set(position.getX(i),position.getY(i),position.getZ(i)).applyMatrix4(matrix);
      positions.push(point.x,type==='floor'?point.y-baseY:point.y,point.z);
      if(normal){normalVector.set(normal.getX(i),normal.getY(i),normal.getZ(i)).applyMatrix3(normalMatrix).normalize();normals.push(normalVector.x,normalVector.y,normalVector.z);}
      else normals.push(0,type==='floor'?1:0,0);
      if(type==='floor'&&projectFloorUv)uvs.push(point.x/4.5,point.z/4.5);
      else uvs.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
    }
    if(index){for(let i=0;i<index.count;i++)indices.push(base+index.getX(i));}
    else for(let i=0;i<position.count;i++)indices.push(base+i);
    vertexCount+=position.count;
  });
  flush();
  return outputs;
}

function getSurfaceBounds(sources){
  const bounds={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity};
  sources.forEach(mesh=>{
    const b=mesh.userData&&mesh.userData.bounds;
    if(b){bounds.minX=Math.min(bounds.minX,b.minX);bounds.maxX=Math.max(bounds.maxX,b.maxX);bounds.minZ=Math.min(bounds.minZ,b.minZ);bounds.maxZ=Math.max(bounds.maxZ,b.maxZ);}
    else if(mesh.userData){bounds.minX=Math.min(bounds.minX,mesh.userData.minX??mesh.position.x);bounds.maxX=Math.max(bounds.maxX,mesh.userData.maxX??mesh.position.x);bounds.minZ=Math.min(bounds.minZ,mesh.userData.minZ??mesh.position.z);bounds.maxZ=Math.max(bounds.maxZ,mesh.userData.maxZ??mesh.position.z);}
  });
  return bounds;
}

function isCathedralStartingRoomWall(mesh){
  const d=mesh&&mesh.userData;
  return !!(d&&d.isRoomBatch&&Math.abs(d.minX-stageBounds.minX)<0.01&&Math.abs(d.minZ-stageBounds.minZ)<0.01&&Math.abs(d.floorY-FLOOR_LEVELS[0])<0.01);
}

function mergeStageTwoRoomSurfaceMeshes(){
  const materials=getCathedralPbrMaterials();
  const preservedFloors=floorMeshes.filter(mesh=>mesh.userData&&mesh.userData.preserveCathedralEntry);
  const sourceFloors=floorMeshes.filter(mesh=>!preservedFloors.includes(mesh));
  const floorGroups=new Map();
  sourceFloors.forEach(mesh=>{
    const isCeiling=!!mesh.userData?.isCeiling,y=mesh.userData?.surfaceY??mesh.position.y,key=`${isCeiling?'c':'f'}:${Number(y).toFixed(3)}`;
    if(!floorGroups.has(key))floorGroups.set(key,{sources:[],isCeiling,y:Number(y)});
    floorGroups.get(key).sources.push(mesh);
  });
  const mergedFloors=[];
  floorGroups.forEach(group=>{
    const bounds=getSurfaceBounds(group.sources);
    const surfaceRegions=group.sources.map(source=>source.userData&&source.userData.bounds).filter(Boolean);
    mergeStaticSurfaceMeshes(group.sources,materials.floor,'floor',group.y).forEach(mesh=>{
      mesh.castShadow=false;mesh.receiveShadow=!group.isCeiling;
      mesh.userData={isCathedralPbr:true,isCeiling:group.isCeiling,surfaceY:group.y,bounds,surfaceRegions};
      scene.add(mesh);mergedFloors.push(mesh);
    });
    disposeMergedSurfaceSources(group.sources,materials.floor);
  });
  floorMeshes=preservedFloors.concat(mergedFloors);

  const startWalls=wallMeshes.filter(isCathedralStartingRoomWall);
  const sourceWalls=wallMeshes.filter(mesh=>mesh.userData?.isRoomBatch&&!isCathedralStartingRoomWall(mesh));
  const unbatchedWalls=wallMeshes.filter(mesh=>!mesh.userData?.isRoomBatch);
  const wallGroups=new Map();
  sourceWalls.forEach(mesh=>{
    const y=Number(mesh.userData.floorY)||0,key=y.toFixed(3);
    if(!wallGroups.has(key))wallGroups.set(key,{sources:[],floorY:y});
    wallGroups.get(key).sources.push(mesh);
  });
  const mergedWalls=[];
  wallGroups.forEach(group=>{
    const bounds=getSurfaceBounds(group.sources),colliders=group.sources.flatMap(mesh=>mesh.userData.colliders||[]);
    mergeStaticSurfaceMeshes(group.sources,materials.wall,'wall').forEach(mesh=>{
      mesh.castShadow=false;mesh.receiveShadow=false;
      mesh.userData={isRoomBatch:true,isStage2MergedSurface:true,colliders,
        cx:(bounds.minX+bounds.maxX)/2,cy:group.floorY+5.25,cz:(bounds.minZ+bounds.maxZ)/2,
        minX:bounds.minX,maxX:bounds.maxX,minZ:bounds.minZ,maxZ:bounds.maxZ,
        w:bounds.maxX-bounds.minX,h:10.5,d:bounds.maxZ-bounds.minZ,floorY:group.floorY};
      scene.add(mesh);mergedWalls.push(mesh);
    });
    disposeMergedSurfaceSources(group.sources,materials.wall);
  });
  wallMeshes=unbatchedWalls.concat(startWalls,mergedWalls);
}

function mergeCathedralRouteSurfaces(root){
  if(!root||currentLocation!==1)return;
  const materials=getCathedralPbrMaterials();
  [[materials.wall,'wall'],[materials.floor,'floor']].forEach(([material,type])=>{
    const sources=root.children.filter(child=>child.isMesh&&child.material===material);
    if(!sources.length)return;
    mergeStaticSurfaceMeshes(sources,material,type,0,type!=='floor').forEach(mesh=>{
      mesh.castShadow=false;mesh.receiveShadow=type==='floor';
      mesh.userData={isCathedralPbr:true,isCathedralRouteSurface:true,isCeiling:false,surfaceY:0};root.add(mesh);
    });
    disposeMergedSurfaceSources(sources,material);
  });
}

function applyUnifiedCathedralSurfaces(){
  if(currentLocation===1){
    mergeStageTwoRoomSurfaceMeshes();
    const materials=getCathedralPbrMaterials();
    floorMeshes.forEach(mesh=>{
      if(mesh.userData?.preserveCathedralEntry)return;
      mesh.material=materials.floor;mesh.castShadow=false;mesh.receiveShadow=!mesh.userData?.isCeiling;
    });
    wallMeshes.forEach(mesh=>{
      if(isCathedralStartingRoomWall(mesh))return;
      mesh.material=materials.wall;mesh.castShadow=false;mesh.receiveShadow=false;
    });
    return;
  }
  const yharnamSurfacePass=currentLocation===0;
  const t=yharnamSurfacePass?null:createSurfaceTextures();
  const chapelMaps=yharnamSurfacePass?getChapelTextureAssets():null;
  const apply=(mesh,type)=>{
    if(!mesh||!mesh.material)return;
    const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
    materials.forEach(material=>{
      if(!material||((material.name||'').toLowerCase().includes('glass')))return;
      material.color.setHex(0xffffff);
      if(yharnamSurfacePass){
        material.map=type==='floor'?chapelMaps.floor:chapelMaps.wall;
        material.normalMap=null;material.bumpMap=null;material.roughnessMap=null;material.metalnessMap=null;
        material.roughness=0.94;material.metalness=0;
      }else{
        material.map=type==='floor'?t.floor:t.wall;
        material.normalMap=type==='floor'?t.floorNormal:t.wallNormal;
        material.roughnessMap=type==='floor'?t.floorRoughness:t.wallRoughness;
        material.normalScale=new THREE.Vector2(.62,.62);material.roughness=.92;material.metalness=.02;
      }
      material.needsUpdate=true;
    });
  };
  floorMeshes.forEach(mesh=>{
    apply(mesh,'floor');
    if(yharnamSurfacePass){
      const positions=mesh.geometry&&mesh.geometry.attributes.position,uv=mesh.geometry&&mesh.geometry.attributes.uv;
      if(positions&&uv){
        for(let i=0;i<positions.count;i++){
          const worldX=mesh.position.x+positions.getX(i),worldZ=mesh.position.z-positions.getY(i);
          uv.setXY(i,(worldX-stageBounds.minX)/ROOM_WORLD_SIZE,(stageBounds.minZ+ROOM_WORLD_SIZE-worldZ)/ROOM_WORLD_SIZE);
        }
        uv.needsUpdate=true;
      }
      mesh.castShadow=false;mesh.receiveShadow=false;
    }
  });
  wallMeshes.forEach(mesh=>{
    apply(mesh,'wall');
    if(yharnamSurfacePass){
      const isStartingChapelWall=mesh.userData&&mesh.userData.isRoomBatch
        &&Math.abs(mesh.userData.minX-stageBounds.minX)<0.01
        &&Math.abs(mesh.userData.minZ-stageBounds.minZ)<0.01
        &&Math.abs(mesh.userData.floorY-FLOOR_LEVELS[0])<0.01;
      if(!isStartingChapelWall){mesh.castShadow=false;mesh.receiveShadow=false;}
    }
  });
}

;

/* --- js/world/loaders/cathedral.js --- */
let cathedralSliceLoadToken=0;
function loadCathedralHallSlice(x,y,z,locationIndex,scale=1){
  if(!THREE.GLTFLoader||!scene)return;
  const token=++cathedralSliceLoadToken;
  const generation=worldLoadGeneration;
  new THREE.GLTFLoader().load(assetUrl(GameAssets.levels.cathedralSlice),gltf=>{
    if(token!==cathedralSliceLoadToken||!isWorldLoadCurrent(generation,locationIndex)){
      disposeDetachedWorldAsset(gltf.scene);return;
    }
    const root=gltf.scene;
    ownWorldAssetResources(root);
    root.userData.generatedAsset='cathedral_ground_slice.glb';
    root.position.set(x,y,z);root.scale.setScalar(scale);
    const cathedralTextures=createSurfaceTextures();
    root.traverse(object=>{
      if(!object.isMesh)return;
      object.castShadow=false;object.receiveShadow=true;
      const materials=Array.isArray(object.material)?object.material:[object.material];
      materials.forEach(material=>{
        const name=(material.name||'').toLowerCase();
        if(material.color){
          if(name.includes('glass'))material.color.setHex(0x0d2947);
          else if(locationIndex===2&&name.includes('wood'))material.color.setHex(0x68452b);
          else if(locationIndex===2&&name.includes('pine'))material.color.setHex(0x234735);
          else if(locationIndex===2&&name.includes('fire'))material.color.setHex(0xff6b20);
          else if(locationIndex===2&&name.includes('abyss'))material.color.setHex(0x05090e);
          else if(locationIndex===2&&name.includes('ruin'))material.color.setHex(0x555b62);
          else if(locationIndex===2&&name.includes('rock'))material.color.setHex(0x1c2931);
          else if(name.includes('limestone')||name.includes('trim'))material.color.setHex(0x4a5055);
          else if(name.includes('brass')||name.includes('metal'))material.color.setHex(0x6a4420);
          else material.color.setHex(0x1b242b);
        }
        if(locationIndex!==2&&!name.includes('glass')){
          material.map=name.includes('floor')?cathedralTextures.floor:cathedralTextures.wall;
          material.normalMap=name.includes('floor')?cathedralTextures.floorNormal:cathedralTextures.wallNormal;
          material.roughnessMap=name.includes('floor')?cathedralTextures.floorRoughness:cathedralTextures.wallRoughness;
          material.needsUpdate=true;
        }
        if(material.emissive){material.emissive.setHex(name.includes('fire')?0xff3a0a:(name.includes('glass')?0x06172b:0x000000));material.emissiveIntensity=name.includes('fire')?1.8:(name.includes('glass')?0.14:0);}
        if(name.includes('glass')){material.transparent=true;material.opacity=0.44;material.depthWrite=false;}
        if(material.roughness!==undefined)material.roughness=0.92;
      });
    });
    scene.add(root);envObjects.push({mesh:root});
    if(locationIndex===2){
      const moon=new THREE.DirectionalLight(0x83a9c8,0.38);moon.position.set(x-20,32,z+28);moon.target.position.set(x,0,z-16);scene.add(moon,moon.target);envObjects.push({mesh:moon},{mesh:moon.target});
      const camp=new THREE.PointLight(0xff7130,1.45,24,2);camp.position.set(x,2.5,z-16);registerGraphicsPointLight(camp);scene.add(camp);envObjects.push({mesh:camp});
    }
  },undefined,error=>console.warn('[BB] Cathedral slice GLB unavailable; existing procedural visuals remain active.',error));
}
function loadCathedralGroundSlice(entranceRoom){
  if(!entranceRoom||entranceRoom.floorIndex!==0)return;
  loadCathedralHallSlice(entranceRoom.roomX+ROOM_WORLD_SIZE/2,entranceRoom.floorY,entranceRoom.roomZ+ROOM_WORLD_SIZE/2,1,1);
}

;

/* --- js/world/loaders/dungeon.js --- */
let generatedDungeonLoadToken=0;
const CANONICAL_DUNGEON_LAYOUT=window.BB_GENERATED_DUNGEON_LAYOUT||null;
let alternateDungeonLayoutPromise=null;
window.BB_CANONICAL_DUNGEON_LAYOUT=CANONICAL_DUNGEON_LAYOUT;
window.BB_ACTIVE_DUNGEON_PRESET=0;
function translateDungeonLayoutForStage(layout,dx,dz){
  const cloneGrid=grid=>Array.isArray(grid)?grid.map(row=>row.slice()):grid;
  return {
    ...layout,
    world:{...layout.world,origin_x:layout.world.origin_x+dx,origin_z:layout.world.origin_z+dz},
    layers:layout.layers?.map(layer=>({...layer,grid:cloneGrid(layer.grid)})),
    rooms:layout.rooms?.map(floor=>floor.map(room=>({...room,grid:cloneGrid(room.grid)}))),
    staircases:layout.staircases?.map(stair=>({...stair,x:stair.x+dx,z:stair.z+dz})),
    lift:layout.lift?{...layout.lift,x:layout.lift.x+dx,z:layout.lift.z+dz}:layout.lift,
    shortcuts:layout.shortcuts?.map(gate=>({...gate,world_x:gate.world_x+dx,world_z:gate.world_z+dz}))
  };
}
window.restoreCanonicalDungeonPreset=()=>{
  window.BB_GENERATED_DUNGEON_LAYOUT=CANONICAL_DUNGEON_LAYOUT;
  window.BB_ACTIVE_DUNGEON_PRESET=0;
};
window.startDungeonDevPreset=async presetId=>{
  if(window.devSandboxToolsEnabled!==true)throw new Error('Игровые пресеты доступны только после входа в dev-инструменты.');
  const id=Number(presetId);
  if(id!==1&&id!==2)throw new Error('Игровые карты подключены только для пресетов 1 и 2.');
  let layout=CANONICAL_DUNGEON_LAYOUT;
  if(id===2){
    if(!alternateDungeonLayoutPromise)alternateDungeonLayoutPromise=fetch(assetUrl(GameAssets.levels.dungeonPreset2),{cache:'no-cache'}).then(response=>{
      if(!response.ok)throw new Error(`HTTP ${response.status} при загрузке Preset 2.`);return response.json();
    }).catch(error=>{alternateDungeonLayoutPromise=null;throw error;});
    layout=await alternateDungeonLayoutPromise;
  }
  const world=layout&&layout.world;
  if(!layout||layout.schema!=='bb-dungeon-layout/1'||!world||world.origin_x!==-135||world.origin_z!==-54||world.cell_size!==6||world.width_cells!==45||world.depth_cells!==18||world.floor_levels?.[0]!==0||world.floor_levels?.[1]!==17||layout.layers?.length!==2||layout.rooms?.length!==2||layout.staircases?.length!==3||!layout.lift||layout.shortcuts?.length!==2){
    throw new Error(`Preset ${id} не соответствует координатному контракту Паучьего замка.`);
  }
  const previousLayout=window.BB_GENERATED_DUNGEON_LAYOUT,previousPreset=window.BB_ACTIVE_DUNGEON_PRESET,previousDevState=window.devSandboxActive;
  window.BB_GENERATED_DUNGEON_LAYOUT=layout;window.BB_ACTIVE_DUNGEON_PRESET=id;window.devSandboxActive=true;
  try{
    if(loadLocation(3,{devDungeonPreset:true})!==true)throw new Error(`Не удалось загрузить Preset ${id}.`);
    return true;
  }catch(error){
    window.BB_GENERATED_DUNGEON_LAYOUT=previousLayout;window.BB_ACTIVE_DUNGEON_PRESET=previousPreset;window.devSandboxActive=previousDevState;throw error;
  }
};
function loadGeneratedDungeonArt(){
  if(!THREE.GLTFLoader||!window.BB_GENERATED_DUNGEON_LAYOUT) return;
  // The canonical labyrinth is currently authored from the regenerated masks.
  // Do not overlay the older GLB: it still contains the removed map-wide X route.
  // Procedural walls/floors remain the source of truth until the matching GLB is rebuilt.
  if(window.BB_GENERATED_DUNGEON_LAYOUT.visual_mode==='procedural') return;
  const loadToken=generatedDungeonLoadToken;
  const generation=worldLoadGeneration;
  const loader=new THREE.GLTFLoader();
  loader.load(assetUrl(GameAssets.levels.dungeon),gltf=>{
    if(loadToken!==generatedDungeonLoadToken||!isWorldLoadCurrent(generation,3)){
      disposeDetachedWorldAsset(gltf.scene);return;
    }
    const layout=window.BB_GENERATED_DUNGEON_LAYOUT;
    const legacyBatches=wallMeshes.filter(mesh=>mesh&&mesh.userData&&mesh.userData.isRoomBatch);
    const legacyColliders=new Set(legacyBatches.flatMap(mesh=>mesh.userData.colliders||[]));
    const shared=collectSharedWorldResources(),disposed={geometries:new Set(),materials:new Set()};
    legacyBatches.forEach(mesh=>{
      scene.remove(mesh);disposeWorldObjectResources(mesh,shared,disposed);
    });
    wallMeshes=wallMeshes.filter(mesh=>!legacyBatches.includes(mesh));
    floorMeshes.forEach(mesh=>{
      scene.remove(mesh);disposeWorldObjectResources(mesh,shared,disposed);
    });
    floorMeshes=[];
    wallColliders=wallColliders.filter(box=>!legacyColliders.has(box));
    wallColliders.push(...getGeneratedDungeonWallColliders(layout));
    const root=gltf.scene;
    ownWorldAssetResources(root);
    root.position.x=layout.world.origin_x+135;root.position.z=layout.world.origin_z+54;
    root.rotation.x=Math.PI/2; // Restore game Y-up after Blender's GLTF axis conversion.
    root.traverse(object=>{
      if(object.name&&object.name.indexOf('Locked_Shortcut_Gates')>=0){object.visible=false;return;}
      if(object.isMesh){object.castShadow=graphicsQuality==='ultra';object.receiveShadow=true;}
    });
    scene.add(root);envObjects.push({mesh:root});
    if(typeof carveStageBossArenaVisuals==='function')carveStageBossArenaVisuals(root);
    new THREE.TextureLoader().load(assetUrl(GameAssets.levels.dungeonAO),aoMap=>{
      if(loadToken!==generatedDungeonLoadToken||!isWorldLoadCurrent(generation,3)||root.parent!==scene){
        aoMap.dispose();return;
      }
      ownWorldAssetTexture(root,aoMap);
      aoMap.flipY=false;aoMap.encoding=THREE.LinearEncoding;
      root.traverse(object=>{
        if(!object.isMesh||!object.geometry.attributes.uv) return;
        object.geometry.setAttribute('uv2',object.geometry.attributes.uv);
        const materials=Array.isArray(object.material)?object.material:[object.material];
        materials.forEach(material=>{material.aoMap=aoMap;material.aoMapIntensity=0.72;material.needsUpdate=true;});
      });
    },undefined,error=>console.warn('[BB] Не удалось загрузить дополнительную dungeon AO-текстуру; используются базовые материалы.',error));
    rebuildWallCollisionGrid();
  },undefined,error=>console.warn('[BB] Gothic dungeon GLB load failed; keeping the procedural fallback.',error));
}

;

/* --- js/world/location-loader.js --- */
let stageRouteRoomCache=null,stageBossSpawnPosition=null,stageRouteExitCreated=false,stageCastleInteriorBuilt=false;
let cathedralExteriorLegacyBossSpawnPosition=null;
// Координаты прохода из снимка координатного режима: сюда переносится центр нижних ворот.
const STAGE0_SHORTCUT_GATE_PASSAGE_TARGET={x:12.0875,z:-5.3265};
// Проход второго этапа: карман 6x6 между стенами X=609..615 и Z=-6..0 комнаты 2 охотника.
// Центр = тот же проход, что у этапа 1 (12.0875/-5.3265) со сдвигом локации +600; стойки уходят в стены без щелей.
// Верхние и нижние ворота используют одну вертикальную линию прохода.
const STAGE1_SHORTCUT_GATE_PASSAGE_TARGET={x:612.0875,z:-5.3265};

function activateStageBossArena(branch,arena){
  if(!stageBossRoutesEnabled||!branch||!arena||stageRouteBranch)return false;
  const room=stageRouteRoomCache?.[1]?.[ROOMS_PER_FLOOR-1];
  if(!room)return false;
  stageRouteBranch=branch;stageRouteExit={floor:1,room:ROOMS_PER_FLOOR-1};
  notify(branch==='secret'?'СЕКРЕТНЫЙ ПУТЬ К АРЕНЕ ОТКРЫТ':branch==='safe'?'ВЫБРАН БЕЗОПАСНЫЙ ПУТЬ К АРЕНЕ':'ВЫБРАН КОРОТКИЙ ПУТЬ К АРЕНЕ');
  return true;
}

function spawnStageBossCampaignExit(){
  if(!stageBossRoutesEnabled||stageRouteExitCreated||!stageBossSpawnPosition)return null;
  const room=stageBossSpawnPosition.room;
  const x=stageBossSpawnPosition.x-3,z=stageBossSpawnPosition.z+4;
  const destination=currentLocation===LOCATIONS.length-1?0:currentLocation+1;
  const exit=addCampaignExit(destination,x,z,stageBossSpawnPosition.y??room.floorY);
  exit.stageBossExit=true;stageRouteExitCreated=true;
  notify('ВЫХОД ПОЯВИЛСЯ РЯДОМ С АРЕНОЙ');
  return exit;
}

function restoreStageBossCampaignExit(locationIndex){
  if(!stageBossRoutesEnabled)return false;
  const defeated=['cityBoss','buildingBoss','mountainBoss','castleBoss'][locationIndex];
  if(!campaignProgress[defeated])return false;
  const saved=campaignProgress.stageBossRoutes?.[locationIndex];
  const arena={floor:1,room:ROOMS_PER_FLOOR-1};
  const room=stageRouteRoomCache?.[arena.floor]?.[arena.room];
  if(!room)return false;
  stageRouteBranch=saved?.branch||'short';stageRouteExit={floor:arena.floor,room:ROOMS_PER_FLOOR-1};
  const savedSpawn=saved?.spawn,fallback=stageBossSpawnPosition,legacy=cathedralExteriorLegacyBossSpawnPosition;
  const savedOffset=getStageCoordinateOffset(locationIndex);
  const normalizedSavedX=Number.isFinite(savedSpawn?.x)?savedSpawn.x+(savedOffset&&savedSpawn.x<300?savedOffset:0):NaN;
  const legacyCathedralSpawn=locationIndex===1&&legacy&&Number.isFinite(normalizedSavedX)&&Number.isFinite(savedSpawn?.z)&&
    Math.hypot(normalizedSavedX-legacy.x,savedSpawn.z-legacy.z)<0.5&&(!Number.isFinite(savedSpawn?.y)||Math.abs(savedSpawn.y-legacy.y)<0.5);
  const activeSavedSpawn=legacyCathedralSpawn?null:savedSpawn;
  stageBossSpawnPosition={
    x:Number.isFinite(activeSavedSpawn?.x)?activeSavedSpawn.x+(getStageCoordinateOffset(locationIndex)&&activeSavedSpawn.x<300?getStageCoordinateOffset(locationIndex):0):(fallback?.x??room.roomX+ROOM_WORLD_SIZE/2),
    z:Number.isFinite(activeSavedSpawn?.z)?activeSavedSpawn.z:(fallback?.z??room.roomZ+ROOM_WORLD_SIZE/2),
    y:Number.isFinite(activeSavedSpawn?.y)?activeSavedSpawn.y:(fallback?.y??room.floorY),room
  };
  spawnStageBossCampaignExit();
  return true;
}

function loadLocation(idx,options={}){
  const isDevDungeonPreset=options.devDungeonPreset===true&&idx===3&&window.devSandboxActive&&window.BB_ACTIVE_DUNGEON_PRESET>0;
  if(window.devSandboxActive&&!isDevDungeonPreset){notify('СЮЖЕТНЫЕ ЛОКАЦИИ ОТКЛЮЧЕНЫ В ТЕСТОВОЙ КАРТЕ');return false;}
  idx=Math.max(0,Math.min(LOCATIONS.length-1,idx|0));
  if(!isDevDungeonPreset&&!canEnterLocation(idx)){notify('СЮЖЕТНЫЙ ПУТЬ ЕЩЁ ЗАКРЫТ');return false;}
  generatedDungeonLoadToken++;
  clearWorld();
  stageRouteRoomCache=null;stageBossSpawnPosition=null;stageRouteExitCreated=false;stageCastleInteriorBuilt=false;cathedralExteriorLegacyBossSpawnPosition=null;
  if(isDevDungeonPreset)window.devSandboxActive=true;
  gameMode = GameMode.PLAYING;
  currentLocation = idx;
  resetStageRouteTracking(!window.devSandboxActive&&!isDevDungeonPreset);
  currentFloorIndex=0; lastRoomNotice='';
  const stageOffsetX=getStageCoordinateOffset(idx);
  stageBounds={minX:-STAGE_WORLD_WIDTH/2+stageOffsetX,minZ:-STAGE_WORLD_DEPTH/2,maxX:STAGE_WORLD_WIDTH/2+stageOffsetX,maxZ:STAGE_WORLD_DEPTH/2};
  if(stageOffsetX&&bloodStain&&bloodStain.loc===idx&&bloodStain.x<300)bloodStain.x+=stageOffsetX;
  if(idx===3&&window.BB_GENERATED_DUNGEON_LAYOUT){
    const layout=window.BB_GENERATED_DUNGEON_LAYOUT,world=layout.world;
    const dx=world?stageBounds.minX-world.origin_x:0,dz=world?stageBounds.minZ-world.origin_z:0;
    if(dx||dz)window.BB_GENERATED_DUNGEON_LAYOUT=translateDungeonLayoutForStage(layout,dx,dz);
  }
  const mood = LOCATION_MOODS[idx] || LOCATION_MOODS[0];
  currentSkyColor = mood.sky;
  currentFogDensity = mood.fog*0.62;
  scene.background = new THREE.Color(currentSkyColor).multiplyScalar(skyBrightness);
  scene.fog = new THREE.FogExp2(currentSkyColor, currentFogDensity);
  scene.fog.color.copy(scene.background);
  if(lightingRefs.moonMesh){lightingRefs.moonMesh.visible=true;lightingRefs.moonMesh.scale.setScalar(idx===2?0.55:1);}
  if(lightingRefs.glow){lightingRefs.glow.visible=true;lightingRefs.glow.scale.setScalar(idx===2?0.62:1);}
  if(window._rainMesh)window._rainMesh.visible=idx!==2;

  $('locName').textContent = LOCATIONS[idx];
  $('locName').classList.remove('show'); void $('locName').offsetWidth;
  $('locName').classList.add('show');
  $('bossWrap').classList.remove('show');
  const ox=stageBounds.minX,oz=stageBounds.minZ,floorMargin=10;
  let cathedralExteriorBossSpawn=null;
  const mountainRoute=idx===2?getMountainRouteLayout(ox,oz):null;
  const gothicLayout=idx===2?getGothicChasmLayout(ox,oz):null;
  const floorRooms=[buildStageFloor(idx,0,ox,oz),buildStageFloor(idx,1,ox,oz)];
  const difficultySeed=(seed,duplicate=false)=>seed+(selectedDifficulty==='hard'?10000019:0)+(duplicate?(selectedDifficulty==='hard'?17000003:11000007):0);
  const findRoomForEnemy=enemy=>floorRooms.flat().find(room=>Math.abs(room.floorY-enemy.floorY)<0.1&&enemy.homeX>=room.roomX&&enemy.homeX<room.roomX+ROOM_WORLD_SIZE&&enemy.homeZ>=room.roomZ&&enemy.homeZ<room.roomZ+ROOM_WORLD_SIZE);
  stageRouteRoomCache=floorRooms;
  const generatedStaircases=idx===3?window.BB_GENERATED_DUNGEON_LAYOUT?.staircases:null;
  const stairSpecs=generatedStaircases&&generatedStaircases.length
    ?generatedStaircases.map(stair=>({...stair,style:'stone'}))
    :idx===2?[]
    :[
      ...(idx===0?[{col:2,row:0,type:'spiral',radius:7.2,width:3.8,turns:1.22,insetZ:18,topLanding:{from:{x:7.5757768315,z:-38.1338279427},to:{x:10.2098539683,z:-37.5352239221}}}]:[{col:2,row:0,run:28,width:4.8,style:'stone'}]),
      {col:0,row:1,run:25,width:4.6,style:'wood'},
      {col:4,row:0,run:28,width:3.4,style:'rope'}
    ];
  const chapelExteriorStair=idx===0?getChapelExteriorBossStairSpec(ox,oz):null;
  if(chapelExteriorStair)stairSpecs.push(chapelExteriorStair);
  const stairHoles=stairSpecs.map(spec=>{
    if(spec.col!==undefined){
      const roomX=ox+spec.col*ROOM_WORLD_SIZE,roomZ=oz+spec.row*ROOM_WORLD_SIZE;
      spec.x=roomX+ROOM_WORLD_SIZE/2;spec.z=roomZ+(spec.insetZ??12);
    }
    if(spec.type==='spiral')return {x0:spec.x-spec.radius-spec.width/2-1,x1:spec.x+spec.radius+spec.width/2+1,z0:spec.z-spec.radius-spec.width/2-1,z1:spec.z+spec.radius+spec.width/2+1};
    if(spec.axis==='x')return {x0:spec.x-1,x1:spec.x+spec.run+1,z0:spec.z-spec.width/2-0.8,z1:spec.z+spec.width/2+0.8};
    return {x0:spec.x-spec.width/2-0.8,x1:spec.x+spec.width/2+0.8,z0:spec.z-1,z1:spec.z+spec.run+1};
  });
  const elevatorX=ox+3*ROOM_WORLD_SIZE+ROOM_WORLD_SIZE/2;
  const elevatorZ=oz+ROOM_WORLD_SIZE+ROOM_WORLD_SIZE/2;
  stairHoles.push({x0:elevatorX-3.25,x1:elevatorX+3.25,z0:elevatorZ-3.25,z1:elevatorZ+3.25});
  const cathedralExitX=ox+4*ROOM_WORLD_SIZE+ROOM_WORLD_SIZE/2;
  const cathedralExitZ=oz+STAGE_WORLD_DEPTH/2;
  const cathedralEntryPosition=idx===1?{x:stageBounds.maxX+CATHEDRAL_EXTERIOR_ENTRY_OFFSET_X,z:CATHEDRAL_EXTERIOR_ENTRY_Z,rotationY:CATHEDRAL_EXTERIOR_ENTRY_ROTATION_Y}:null;
  const cathedralExitVoid=idx===1?{x0:stageBounds.maxX-1,x1:stageBounds.maxX+floorMargin,z0:cathedralEntryPosition.z-CATHEDRAL_EXTERIOR_ENTRY_PASSAGE_HALF_WIDTH,z1:cathedralEntryPosition.z+CATHEDRAL_EXTERIOR_ENTRY_PASSAGE_HALF_WIDTH}:null;
  const exteriorVoids=cathedralExitVoid?[cathedralExitVoid]:[];
  const lowerFloorOpenings=idx===2?[mountainRoute.wellOpening,mountainRoute.spiralOpening,gothicLayout.void]:exteriorVoids;
  mountainFloorVoids=idx===2?lowerFloorOpenings:[];
  const upperFloorHoles=stairHoles.concat(mountainRoute?mountainRoute.fallOpenings:[],idx===2?[{x0:gothicLayout.void.x0-4,x1:gothicLayout.void.x1+4,z0:gothicLayout.void.z0-4,z1:gothicLayout.void.z1+4}]:[],exteriorVoids);
  stageSpawnExclusionsByFloor=[lowerFloorOpenings,upperFloorHoles];
  stageSpawnFacingTargets=Object.create(null);
  stairSpecs.forEach(spec=>{
    const target=spec.axis==='x'?{x:spec.x+spec.run*0.5,z:spec.z}:{x:spec.x,z:spec.z+(spec.type==='spiral'?spec.radius:spec.run*0.5)};
    if(spec.col!==undefined&&spec.row!==undefined){
      const roomIndex=spec.row*ROOM_COLS+spec.col;
      stageSpawnFacingTargets[`0:${roomIndex}`]=target;
      stageSpawnFacingTargets[`1:${roomIndex}`]=target;
    }else{
      floorRooms.flat().forEach(room=>{
        const centerX=room.roomX+ROOM_WORLD_SIZE/2,centerZ=room.roomZ+ROOM_WORLD_SIZE/2;
        if(Math.hypot(centerX-spec.x,centerZ-spec.z)<ROOM_WORLD_SIZE*0.55){
          stageSpawnFacingTargets[`${room.floorIndex}:${room.roomIndex}`]=target;
        }
      });
    }
  });
  stageSpawnFacingTargets[`0:${ROOM_COLS+3}`]={x:elevatorX,z:elevatorZ};
  stageSpawnFacingTargets[`1:${ROOM_COLS+3}`]={x:elevatorX,z:elevatorZ};
  const floorSegmentSpacing=idx===2?6:3;
  createCobblestoneFloor(STAGE_WORLD_WIDTH+floorMargin*2,ox-floorMargin,oz-floorMargin,STAGE_WORLD_DEPTH+floorMargin*2,FLOOR_LEVELS[0],lowerFloorOpenings,false,floorSegmentSpacing);
  createCobblestoneFloor(STAGE_WORLD_WIDTH+floorMargin*2,ox-floorMargin,oz-floorMargin,STAGE_WORLD_DEPTH+floorMargin*2,FLOOR_LEVELS[1],upperFloorHoles,false,floorSegmentSpacing);
  createCobblestoneFloor(STAGE_WORLD_WIDTH+floorMargin*2,ox-floorMargin,oz-floorMargin,STAGE_WORLD_DEPTH+floorMargin*2,FLOOR_LEVELS[1]-1.5,upperFloorHoles,true,floorSegmentSpacing);
  createCobblestoneFloor(STAGE_WORLD_WIDTH+floorMargin*2,ox-floorMargin,oz-floorMargin,STAGE_WORLD_DEPTH+floorMargin*2,FLOOR_LEVELS[0]+FLOOR_HEIGHT-1.5,stairHoles.concat(exteriorVoids),true,floorSegmentSpacing);
  createCobblestoneFloor(STAGE_WORLD_WIDTH+floorMargin*2,ox-floorMargin,oz-floorMargin,STAGE_WORLD_DEPTH+floorMargin*2,FLOOR_LEVELS[1]+FLOOR_HEIGHT-1.5,[],true,floorSegmentSpacing);
  applyUnifiedCathedralSurfaces();
  stairSpecs.forEach(spec=>{
    const isSketchedUpperPassage=idx===1&&spec===stairSpecs[0]&&!(generatedStaircases&&generatedStaircases.length);
    const topOffset=((spec.z+spec.run-oz)%ROOM_WORLD_SIZE+ROOM_WORLD_SIZE)%ROOM_WORLD_SIZE;
    const upperPassageFenceLength=isSketchedUpperPassage?ROOM_WORLD_SIZE-topOffset:0;
    if(generatedStaircases&&generatedStaircases.length){
      if(window.BB_ACTIVE_DUNGEON_PRESET===2||window.BB_GENERATED_DUNGEON_LAYOUT?.visual_mode==='procedural')addWalkableStaircase(spec.x,spec.z,spec.lower_y,spec.upper_y,spec.run,spec.width,'stone');
      else registerGeneratedDungeonStaircase(spec);
    }
    else if(spec.type==='spiral')addWalkableSpiralStaircase(spec.x,spec.z,FLOOR_LEVELS[0],FLOOR_LEVELS[1],spec.radius,spec.width,spec.turns,spec);
    else addWalkableStaircase(spec.x,spec.z,spec.lowerY??FLOOR_LEVELS[0],spec.upperY??FLOOR_LEVELS[1],spec.run,spec.width,spec.style,{upperPassageFenceLength,axis:spec.axis,openSide:spec.openSide,chapelWall:spec.chapelWall});
  });
  if(idx===3&&window.BB_ACTIVE_DUNGEON_PRESET===2)buildGeneratedDungeonBridgeRailings(window.BB_GENERATED_DUNGEON_LAYOUT);
  addStageElevator(elevatorX,elevatorZ,FLOOR_LEVELS[0],FLOOR_LEVELS[1],idx>0);
  if(idx!==3&&idx!==2) buildGothicRoomArchitecture(floorRooms,idx,stairSpecs,elevatorX,elevatorZ);
  const shortcutX=ox+2.5*ROOM_WORLD_SIZE;
  const shortcutZ=oz+ROOM_WORLD_SIZE;
  const generatedShortcuts=idx===3?window.BB_GENERATED_DUNGEON_LAYOUT?.shortcuts:null;
  if(generatedShortcuts&&generatedShortcuts.length){
    generatedShortcuts.forEach(gate=>addShortcutGate(gate.world_x,gate.world_z,FLOOR_LEVELS[gate.floor],idx,gate.floor,{farSideOnly:gate.opens_from==='far_side',routeRooms:gate.rooms}));
  }else if(idx===2){
    const arenaApproach=floorRooms[1][ROOMS_PER_FLOOR-1];
    const passageX=arenaApproach.roomX,passageZ=arenaApproach.roomZ+ROOM_WORLD_SIZE/2;
    for(let floor=0;floor<FLOOR_LEVELS.length;floor++) addShortcutGate(passageX,passageZ,FLOOR_LEVELS[floor],idx,floor,{normalAxis:'x'});
  }else{
    const lowerPlacement=idx===0
      ?STAGE0_SHORTCUT_GATE_PASSAGE_TARGET
      :idx===1
        ?STAGE1_SHORTCUT_GATE_PASSAGE_TARGET
        :{x:shortcutX,z:shortcutZ};
    const lowerOptions=idx===0?{farSideOnly:true}:{};
    addShortcutGate(lowerPlacement.x,lowerPlacement.z,FLOOR_LEVELS[0],idx,0,lowerOptions);
    addShortcutGate(lowerPlacement.x,lowerPlacement.z,FLOOR_LEVELS[1],idx,1);
  }
  if(idx===0){
    buildOedonChapelFoyer(floorRooms[0][0],FLOOR_LEVELS[0]);
    buildChapelBossExitBreach(floorRooms[1][ROOMS_PER_FLOOR-1]);
  }
  scatterCryptAtmosphere(floorRooms,idx);
  buildLocationLandmarks(idx,ox,oz);
  buildCampaignTargets(idx,ox,oz);
  if(idx===2){
    buildMountainRoute(ox,oz);loadCathedralHallSlice(gothicLayout.centerX,0,gothicLayout.lowerZ,2,1.0);
  }
  buildRegionalVisuals(idx,floorRooms,ox,oz);
  if(idx===1) loadCathedralGroundSlice(floorRooms[0]&&floorRooms[0][0]);
  if(idx===1){
    const exteriorRoute=buildCathedralExteriorRoute(cathedralExitX,cathedralExitZ,cathedralEntryPosition);
    cathedralExteriorBossSpawn=exteriorRoute.bossSpawn;
    cathedralExteriorLegacyBossSpawnPosition=exteriorRoute.legacyBossSpawn;
  }
  createDistantHorizon(idx);
  rebuildWallCollisionGrid();
  spawnDustMotes(60);
  if(idx===3&&window.BB_ACTIVE_DUNGEON_PRESET!==2) loadGeneratedDungeonArt();
  const startRoom=floorRooms[0][0];
  const startOffset=idx===0?ROOM_WORLD_SIZE/2:cellSize*3.5;
  // Keep the first spawn clear of the centered lamp; leave all other locations unchanged.
  const chapelSpawnClearance=idx===0?1.8:0;
  const spawnX=startRoom.roomX+startOffset-chapelSpawnClearance;
  const spawnZ=startRoom.roomZ+startOffset;
  const lanternX=idx===0?startRoom.roomX+ROOM_WORLD_SIZE/2:spawnX+2.4;
  const lanternZ=idx===0?startRoom.roomZ+ROOM_WORLD_SIZE/2:spawnZ+1.0;
  spawnLantern(lanternX,lanternZ,true,FLOOR_LEVELS[0]);
  player.respawnPoint={x:spawnX,z:spawnZ,y:FLOOR_LEVELS[0],loc:idx,floor:0};
  if(hunter){
    hunter.position.set(spawnX,FLOOR_LEVELS[0],spawnZ);
    hunter.rotation.x = 0;
    hunter.rotation.y = Math.PI;
  }
  camera.position.set(spawnX,FLOOR_LEVELS[0]+cameraHeight,spawnZ+cameraDistance);
  cameraAngle = 0;
  const bossNames=['CLERIC BEAST','BLOOD-STARVED BEAST','SHADOW OF YHARNAM','MOON PRESENCE'];
  const enemyPalettes=[
    ['spider'],
    ['spider','beast','beast','hunter'],
    ['beast','hunter','hunter','spider'],
    ['hunter','beast','spider','hunter']
  ];
  for(let floor=0;floor<FLOOR_LEVELS.length;floor++){
    for(const room of floorRooms[floor]){
      const index=room.roomIndex,isStart=floor===0&&index===0;
      const isBoss=!stageBossRoutesEnabled&&floor===1&&index===ROOMS_PER_FLOOR-1;
      const isArenaCandidate=stageBossRoutesEnabled&&getStageBossArenaCandidates(idx).some(candidate=>candidate.floor===floor&&candidate.room===index);
      if(isStart) continue;
      if(!isBoss&&!isArenaCandidate){
        const palette=enemyPalettes[idx]||enemyPalettes[0];
        const useDarkSpider=idx===3 && floor===1 && index===ROOMS_PER_FLOOR-2;
        const type=useDarkSpider?'spider':palette[(index+floor*2)%palette.length];
        const point=roomSpawnPoint(room,difficultySeed((idx+1)*100003+(floor+1)*19997+(index+1)*7919),{type});
        // На первом этапе пауки изначально обращены к точке появления охотника.
        const spawnRotation = idx===0 && type==='spider'
          ? Math.atan2(spawnX-point.x,spawnZ-point.z)
          : roomSpawnRotation(room,point);
        spawnEnemy(type,point.x,point.z,room.floorY,spawnRotation,useDarkSpider?'dark':'default');
        if(stageBossRoutesEnabled&&floor===1&&[3,4,6,7].includes(index)){
          const threatType=palette.includes('hunter')?'hunter':'beast';
          const threatPoint=roomSpawnPoint(room,difficultySeed((idx+1)*310019+index*2081),{type:threatType,avoidPoints:[{x:point.x,z:point.z,radius:roomSpawnRadius(type)}]});
          spawnEnemy(threatType,threatPoint.x,threatPoint.z,room.floorY,roomSpawnRotation(room,threatPoint));
        }
        const safeSupplyRoom=stageBossRoutesEnabled&&floor===0&&[5,6,7,8].includes(index);
        if(index%2===1||safeSupplyRoom){
          const chestPoint=roomSpawnPoint(room,difficultySeed((idx+1)*65537+(floor+1)*8123+index*1973),{avoidPoints:[{x:point.x,z:point.z,radius:roomSpawnRadius(type)}]});
          spawnChest(chestPoint.x,chestPoint.z,room.floorY,null,{hiddenInBarrel:true,roomIndex:index,floorIndex:floor});
        }
        if((floor===0&&index===4)||(floor===1&&index===4)||(stageBossRoutesEnabled&&floor===0&&[5,6,7].includes(index))) spawnLantern(point.x,point.z,false,room.floorY);
      } else {
        if(index%2===1){
          const chestPoint=roomSpawnPoint(room,difficultySeed((idx+1)*65537+(floor+1)*8123+index*1973),{type:'hunter'});
          spawnChest(chestPoint.x,chestPoint.z,room.floorY,null,{hiddenInBarrel:true,roomIndex:index,floorIndex:floor});
        }
      }
      if(stageBossRoutesEnabled&&floor===1&&index===8){
        const roomEnemies=enemies.filter(enemy=>Math.abs(enemy.floorY-room.floorY)<0.1&&
          enemy.mesh.position.x>=room.roomX&&enemy.mesh.position.x<room.roomX+ROOM_WORLD_SIZE&&
          enemy.mesh.position.z>=room.roomZ&&enemy.mesh.position.z<room.roomZ+ROOM_WORLD_SIZE);
        const supplyPoint=roomSpawnPoint(room,(idx+1)*77123+index*2531,{type:'hunter',avoidPoints:roomEnemies.map(enemy=>({x:enemy.mesh.position.x,z:enemy.mesh.position.z,radius:enemy.radius}))});
        spawnChest(supplyPoint.x,supplyPoint.z,room.floorY,null,{hiddenInBarrel:true,roomIndex:index,floorIndex:floor});
        spawnLantern(supplyPoint.x+1.2,supplyPoint.z+1.2,false,room.floorY);
      }
    }
  }
  const goblinRoomIndicesByLocation=[[2,6,8],[4,6,8],[7,2,8],[3,2,8]];
  const goblinSpawnRadius=3.0,goblinBodyHeight=7.5;
  const goblinRoomIndices=idx===3&&window.BB_ACTIVE_DUNGEON_PRESET===2?[1,7,8]:(goblinRoomIndicesByLocation[idx]||[2,6,8]);
  for(const [slot,goblinRoomIndex] of goblinRoomIndices.entries()){
    const goblinRoom=floorRooms[0][goblinRoomIndex];
    if(!goblinRoom) continue;
    const roomMaxX=goblinRoom.roomX+ROOM_WORLD_SIZE,roomMaxZ=goblinRoom.roomZ+ROOM_WORLD_SIZE;
    const roomEnemies=enemies.filter(enemy=>Math.abs(enemy.floorY-goblinRoom.floorY)<0.1&&
      enemy.mesh.position.x>=goblinRoom.roomX&&enemy.mesh.position.x<roomMaxX&&
      enemy.mesh.position.z>=goblinRoom.roomZ&&enemy.mesh.position.z<roomMaxZ);
    const goblinPoint=roomSpawnPoint(goblinRoom,difficultySeed((idx+1)*104729+65537+(slot+1)*8191),{
      type:'goblin',radius:goblinSpawnRadius,bodyHeight:goblinBodyHeight,
      avoidPoints:roomEnemies.map(enemy=>({x:enemy.mesh.position.x,z:enemy.mesh.position.z,radius:enemy.radius}))
    });
    spawnEnemy('goblin',goblinPoint.x,goblinPoint.z,goblinRoom.floorY,roomSpawnRotation(goblinRoom,goblinPoint));
  }
  if(getDifficultyConfig().enemyCountMultiplier>1){
    const baseEnemies=enemies.filter(enemy=>enemy.type!=='boss');
    const roomCounts=new Map();
    enemies.filter(enemy=>enemy.type!=='boss').forEach(enemy=>{
      const room=findRoomForEnemy(enemy);if(room)roomCounts.set(room, (roomCounts.get(room)||0)+1);
    });
    baseEnemies.forEach((original,index)=>{
      const room=findRoomForEnemy(original);if(!room||(roomCounts.get(room)||0)>=4)return;
      const roomEnemies=enemies.filter(enemy=>enemy.type!=='boss'&&findRoomForEnemy(enemy)===room);
      const point=roomSpawnPoint(room,difficultySeed((idx+1)*401113+index*9973,true),{
        type:original.type,radius:original.radius,avoidPoints:roomEnemies.map(enemy=>({x:enemy.mesh.position.x,z:enemy.mesh.position.z,radius:enemy.radius}))
      });
      spawnEnemy(original.type,point.x,point.z,room.floorY,roomSpawnRotation(room,point),original.useDarkSpiderModel?'dark':'default');
      roomCounts.set(room,(roomCounts.get(room)||0)+1);
    });
  }
  spawnBreakableBarrelsForRooms(floorRooms,idx);
  const centralStair=stairSpecs[0];
  if(centralStair)spawnLantern(centralStair.x,centralStair.z+(centralStair.type==='spiral'?centralStair.radius+2:centralStair.run+2),false,FLOOR_LEVELS[1]);
  const bossRoom=floorRooms[1][ROOMS_PER_FLOOR-1],bossPoint=roomSpawnPoint(bossRoom,(idx+1)*999983,{type:'boss'});
  const bossSpawn=idx===1&&cathedralExteriorBossSpawn?cathedralExteriorBossSpawn:{x:bossPoint.x,z:bossPoint.z,y:bossRoom.floorY,rotationY:roomSpawnRotation(bossRoom,bossPoint)};
  stageRouteExit={floor:1,room:ROOMS_PER_FLOOR-1};
  stageBossSpawnPosition={x:bossSpawn.x,z:bossSpawn.z,y:bossSpawn.y,room:bossRoom};
  stageSpawnFacingTargets[`1:${ROOMS_PER_FLOOR-1}`]={x:bossSpawn.x-3,z:bossSpawn.z};
  if(idx===3){buildCastleInterior(floorRooms,bossRoom);stageCastleInteriorBuilt=true;}
  const defeatedFlags=['cityBoss','buildingBoss','mountainBoss','castleBoss'];
  if(stageBossRoutesEnabled&&campaignProgress[defeatedFlags[idx]]){
    if(!restoreStageBossCampaignExit(idx))spawnBoss(idx===3?'ПАУЧЬЯ МАТРИАРХА':(bossNames[idx]||bossNames[0]),bossSpawn.x,bossSpawn.z,bossSpawn.y,bossSpawn.rotationY);
  }else{
    spawnBoss(idx===3?'ПАУЧЬЯ МАТРИАРХА':(bossNames[idx]||bossNames[0]),bossSpawn.x,bossSpawn.z,bossSpawn.y,bossSpawn.rotationY);
  }
  updateStageLocationLabel(true);

  if(bloodStain && bloodStain.loc === idx){
    createBloodStain(bloodStain.x,bloodStain.z,bloodStain.echoes,bloodStain.loc,bloodStain.floorY||0);
  }

  worldTutorialTimers=[2500,5500,8500].map((delay,i)=>setTimeout(()=>showTutorial(['Свайп по пустой части — поворот камеры','Двойной тап — перекат','Заряжайте атаку для ×3 урона!'][i]),delay));
  applyBrightness();
  return true;
}

;

/* --- js/world/dream.js --- */
function loadDream(){
  if(window.devSandboxActive){notify('ВЫХОД ИЗ ТЕСТОВОЙ КАРТЫ: НАЖМИТЕ F9');return;}
  releaseDesktopPointerLock();
  clearWorld();
  gameMode = GameMode.DREAM;
  currentFloorIndex=0;
  currentSkyColor = BASE_SKY_DREAM;
  currentFogDensity = 0.02;
  scene.background = new THREE.Color(currentSkyColor).multiplyScalar(skyBrightness);
  scene.fog = new THREE.FogExp2(currentSkyColor, currentFogDensity);
  scene.fog.color.copy(scene.background);
  createCobblestoneFloor(50,-25,-25);
  for(let i=-5;i<=5;i++){
    createGothicWall(i*5,2.0,-25,5,4,0.5,true);
    createGothicWall(i*5,2.0,25,5,4,0.5,true);
    createGothicWall(-25,2.0,i*5,0.5,4,5,true);
    createGothicWall(25,2.0,i*5,0.5,4,5,true);
  }
  workshop = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({color:0x3a2818,roughness:0.95});
  const base = new THREE.Mesh(new THREE.BoxGeometry(8,1,8),stoneMat);
  base.position.y = 0.5; base.receiveShadow = true; workshop.add(base);
  for(let px=-1;px<=1;px+=2) for(let pz=-1;pz<=1;pz+=2){
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.4,5,12),stoneMat);
    p.position.set(px*3.5,3,pz*3.5); p.castShadow = true; workshop.add(p);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7,3,4),stoneMat);
  roof.position.y = 7; roof.rotation.y = Math.PI/4; workshop.add(roof);
  scene.add(workshop);

  doll = new THREE.Group();
  const dressMat = new THREE.MeshStandardMaterial({color:0x5a4a7a,roughness:0.9,emissive:0x1a1030,emissiveIntensity:0.5});
  const skinMat = new THREE.MeshStandardMaterial({color:0xccbca0,roughness:0.8});
  const hairMat = new THREE.MeshStandardMaterial({color:0xd8d0c0,roughness:0.9});
  const dress = new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.6,1.5,12),dressMat);
  dress.position.y = 0.75; dress.castShadow = true; doll.add(dress);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.3,0.6,12),dressMat);
  t.position.y = 1.8; doll.add(t);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.22,16,16),skinMat);
  h.position.y = 2.3; doll.add(h);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.24,16,16),hairMat);
  hair.position.y = 2.32; doll.add(hair);
  const dollGlow = new THREE.PointLight(0x8866dd, 2.2, 10, 2);
  dollGlow.position.set(0, 1.5, 0); doll.add(dollGlow);
  doll.position.set(3,0,2); scene.add(doll);

  waystone = new THREE.Group();
  const wStoneMat = new THREE.MeshStandardMaterial({color:0x2a2a48, roughness:0.95, metalness:0.15, emissive:0x2812aa, emissiveIntensity:0.6});
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.5,0.5,8), wStoneMat);
  pedestal.position.y = 0.25; pedestal.castShadow = true; waystone.add(pedestal);
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9,2.8,0.5), wStoneMat);
  pillar.position.y = 1.9; pillar.castShadow = true; waystone.add(pillar);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.8,0.7,4), wStoneMat);
  top.position.y = 3.6; top.castShadow = true; waystone.add(top);
  const runeLight = new THREE.PointLight(0x8899dd, 3, 12, 2);
  runeLight.position.set(0, 2, 0.5); waystone.add(runeLight);
  waystone.position.set(-6, 0, -3); scene.add(waystone);

  const dreamLight1 = new THREE.PointLight(0x7755dd, 1.6, 25, 2);
  dreamLight1.position.set(3, 4, 2); scene.add(dreamLight1);
  envObjects.push({mesh:dreamLight1});
  const dreamLight2 = new THREE.PointLight(0x5566dd, 1.6, 25, 2);
  dreamLight2.position.set(-6, 4, -3); scene.add(dreamLight2);
  envObjects.push({mesh:dreamLight2});

  if(hunter){
    hunter.position.set(0,0,5);
    hunter.rotation.y = Math.PI;
    hunter.rotation.x = 0;
  }
  camera.position.set(0,Math.max(4.5,hunterVisualHeight*0.9),Math.max(8,hunterVisualHeight*1.4));
  $('dreamUI').classList.add('active');
  $('controls').style.display = 'none';
  $('gameHUD').style.display = 'block';
  $('toolHotbar').classList.remove('show');
  updateDreamUI();
  sfx('dream');
  applyBrightness();
}


;

/* --- js/ui/progression-menus.js --- */
function statRowsHTML(includeCost){
  const s = player.stats;
  const cost = levelCost();
  const remain = player.echoes - cost;
  const wpnBonus = (player.weaponLevel * 8);
  let gemBonus = '';
  player.bloodGems.forEach((gem, i) => {
    if(gem) gemBonus += `<div class="stat-row"><span class="label">САМОЦВЕТ ${i+1}</span><span class="value">${gem.icon} ${gem.name}</span></div>`;
  });
  let html = `
    <div class="stat-row"><span class="label">УРОВЕНЬ</span><span class="value">${player.level}</span></div>
    <div class="stat-row"><span class="label">ДУШИ УМЕРШИХ</span><span class="value">${player.echoes}</span></div>
    <div class="stat-row"><span class="label">ПРОНИЦАТ.</span><span class="value">${player.insight}</span></div>
    <div class="stat-row"><span class="label">ОСКОЛКИ</span><span class="value">${player.bloodShards}</span></div>
    <div class="stat-row"><span class="label">ОРУЖИЕ</span><span class="value">+${player.weaponLevel} (+${wpnBonus}%)</span></div>
    <div class="stat-row"><span class="label">ПРОЧНОСТЬ</span><span class="value">${Math.round(player.weaponDurability)}%</span></div>
    <div class="stat-row"><span class="label">ЖИВУЧЕСТЬ</span><span class="value">${s.vig}</span></div>
    <div class="stat-row"><span class="label">ВЫНОСЛИВОСТЬ</span><span class="value">${s.end}</span></div>
    <div class="stat-row"><span class="label">СИЛА</span><span class="value">${s.str}</span></div>
    <div class="stat-row"><span class="label">МАСТЕРСТВО</span><span class="value">${s.skl}</span></div>
    <div class="stat-row"><span class="label">КРОВАВЫЙ</span><span class="value">${s.blt}</span></div>
    ${gemBonus}
  `;
  if(includeCost){
    const can = player.echoes >= cost;
    html += `
      <div class="stat-row cost-row"><span class="label">💰 СТОИМОСТЬ</span><span class="value ${can?'stat-affordable':'stat-unaffordable'}">${cost}</span></div>
      <div class="stat-row cost-row"><span class="label">➡ ОСТАНЕТСЯ</span><span class="value ${remain>=0?'stat-remaining':'stat-shortfall'}">${remain >= 0 ? remain : '— не хватает ' + (-remain)}</span></div>
    `;
  }
  return html;
}
function updateDreamUI(){
  $('dreamStats').innerHTML = statRowsHTML(true);
  const cost = levelCost();
  ['btnLevelVig','btnLevelEnd','btnLevelStr','btnLevelSkl','btnLevelBlt'].forEach(id=>{ $(id).disabled = player.echoes < cost; });
}
function updateStorageUI(){
  normalizeVialStorage();
  const carry=$('storageCarry'), stored=$('storageVials'), total=$('storageTotal');
  if(carry) carry.textContent=player.vials+' / '+MAX_VIAL_CARRY;
  if(stored) stored.textContent=player.storage.vials+' / '+MAX_VIAL_STORAGE;
  if(total) total.textContent=getTotalVials();
  const takeButtons=['btnTakeVial1','btnTakeVial5','btnTakeVialsAll'];
  takeButtons.forEach(id=>{const button=$(id);if(button)button.disabled=player.storage.vials<=0||player.vials>=MAX_VIAL_CARRY;});
  const storeButton=$('btnStoreVial1');
  if(storeButton)storeButton.disabled=player.vials<=0||player.storage.vials>=MAX_VIAL_STORAGE;
}
function openStorageMenu(){
  normalizeVialStorage();
  $('storageMenu').classList.add('active');
  updateStorageUI();
  sfx('menu');
}
function closeStorageMenu(){ $('storageMenu').classList.remove('active'); }
function transferVialsToInventory(amount){
  const moved=takeVialsFromStorage(amount);
  if(!moved) notify(player.vials>=MAX_VIAL_CARRY?'ИНВЕНТАРЬ ПОЛОН':'НА СКЛАДЕ НЕТ ФЛАКОНОВ');
  else notify('ЗАБРАНО СО СКЛАДА: '+moved+' ФЛАК.');
  updateStorageUI(); updateHUD(); SaveSystem.save(); sfx('pickup');
}
function transferVialToStorage(){
  const moved=storeVials(1);
  if(!moved) notify(player.storage.vials>=MAX_VIAL_STORAGE?'СКЛАД ПОЛОН':'В ИНВЕНТАРЕ НЕТ ФЛАКОНОВ');
  else notify('ПОЛОЖЕНО НА СКЛАД: 1 ФЛАК.');
  updateStorageUI(); updateHUD(); SaveSystem.save(); sfx('pickup');
}
function updateLanternUI(){
  $('lanternStats').innerHTML = statRowsHTML(true);
  const cost = levelCost();
  ['btnLantLevelVig','btnLantLevelEnd','btnLantLevelStr','btnLantLevelSkl','btnLantLevelBlt'].forEach(id=>{ $(id).disabled = player.echoes < cost; });
}
function levelCost(){ return Math.floor(500 + player.level*player.level*3); }
function levelUp(stat){
  const cost = levelCost();
  if(player.echoes < cost){ notify('НЕДОСТАТОЧНО ДУШ УМЕРШИХ'); return; }
  player.echoes -= cost;
  player.level++;
  player.stats[stat]++;
  if(stat==='vig'){ player.maxHp = 100+player.stats.vig*8; player.hp = player.maxHp; }
  else if(stat==='end'){ player.maxStamina = 100+player.stats.end*5; player.stamina = player.maxStamina; }
  else if(stat==='blt'){ player.maxBullets = 15 + player.stats.blt*2; player.bullets = player.maxBullets; }
  sfx('levelup');
  notify('УРОВЕНЬ '+player.level);
  updateDreamUI();
  updateLanternUI();
  updateHUD();
  SaveSystem.save();
}
function leaveDream(){
  $('dreamUI').classList.remove('active');
  $('controls').style.display = 'flex';
  $('gameHUD').style.display = 'block';
  $('toolHotbar').classList.add('show');
  loadLocation(currentLocation);
  updateHUD();
  startAmbient();
}

function openWeaponMenu(){ releaseDesktopPointerLock();$('weaponMenu').classList.add('active'); sfx('doll'); updateWeaponUI(); }
function closeWeaponMenu(){ $('weaponMenu').classList.remove('active'); }
function updateWeaponUI(){
  const lvl = player.weaponLevel;
  const wpnName = player.weaponMode === 1 ? 'ПИЛА-КОПЬЁ' : 'ПИЛА-ТЕСАК';
  $('weaponNameDisplay').innerHTML = wpnName + ' <span class="weapon-plus">+' + lvl + '</span>';
  $('weaponBarFill').style.width = (lvl / WEAPON_MAX_LEVEL * 100) + '%';
  $('weaponBarLabel').textContent = '+' + lvl + ' / +' + WEAPON_MAX_LEVEL;
  const dmgBonus = lvl * 8;
  const nextBonus = (lvl+1) * 8;
  const maxed = lvl >= WEAPON_MAX_LEVEL;
  const repairCost = weaponRepairCost();
  const damaged = player.weaponDurability < player.maxWeaponDurability;
  const canAffordRepair = damaged && player.echoes >= repairCost;
  const shardCost = maxed ? 0 : WEAPON_SHARD_COSTS[lvl];
  const can = !maxed && player.bloodShards >= shardCost;
  let html = `
    <div class="stat-row"><span class="label">УРОВЕНЬ ОРУЖИЯ</span><span class="value">+${lvl}</span></div>
    <div class="stat-row"><span class="label">БОНУС УРОНА</span><span class="value">+${dmgBonus}%</span></div>
    <div class="stat-row"><span class="label">ПРОЧНОСТЬ</span><span class="value ${damaged?'stat-damaged':'stat-affordable'}">${Math.round(player.weaponDurability)}%</span></div>
    <div class="stat-row"><span class="label">КРОВАВЫЕ ОСКОЛКИ</span><span class="value stat-shards">${player.bloodShards}</span></div>
  `;
  if(maxed){
    html += `<div class="stat-row cost-row"><span class="label">⭐ МАКСИМАЛЬНЫЙ УРОВЕНЬ</span><span class="value">+${WEAPON_MAX_LEVEL}</span></div>`;
  } else {
    html += `
      <div class="stat-row cost-row"><span class="label">💎 СТОИМОСТЬ</span><span class="value ${can?'stat-affordable':'stat-unaffordable'}">${shardCost} осколков</span></div>
      <div class="stat-row cost-row"><span class="label">➡ БОНУС ПОСЛЕ</span><span class="value">+${nextBonus}% <span class="stat-muted">(+8%)</span></span></div>
    `;
  }
  html += damaged
    ? `<div class="stat-row cost-row"><span class="label">⚒ РЕМОНТ</span><span class="value ${canAffordRepair?'stat-affordable':'stat-unaffordable'}">${repairCost} душ умерших</span></div>`
    : `<div class="stat-row cost-row"><span class="label">⚒ СОСТОЯНИЕ</span><span class="value stat-affordable">ПОЛНАЯ ПРОЧНОСТЬ</span></div>`;
  $('weaponStats').innerHTML = html;
  $('btnUpgradeWeapon').disabled = !can;
  $('btnRepairWeapon').disabled = !damaged;
  if(maxed) $('btnUpgradeWeapon').textContent = '⭐ МАКС. УРОВЕНЬ';
  else $('btnUpgradeWeapon').textContent = `⚒ УЛУЧШИТЬ (+${shardCost} 💎)`;
  $('btnRepairWeapon').textContent = damaged ? `⚒ ПОЧИНИТЬ (${repairCost} 💰)` : '✓ ПРОЧНОСТЬ ПОЛНАЯ';
}
function upgradeWeapon(){
  if(player.weaponLevel >= WEAPON_MAX_LEVEL){ notify('МАКСИМАЛЬНЫЙ УРОВЕНЬ'); return; }
  const cost = WEAPON_SHARD_COSTS[player.weaponLevel];
  if(player.bloodShards < cost){ notify('НУЖНО '+cost+' ОСКОЛКОВ'); return; }
  player.bloodShards -= cost;
  player.weaponLevel++;
  sfx('weaponup');
  notify('ОРУЖИЕ +'+player.weaponLevel);
  if(player.weaponLevel >= WEAPON_MAX_LEVEL) unlockAchievement('max_weapon');
  updateWeaponUI();
  updateHUD();
  SaveSystem.save();
}
function weaponRepairCost(){ return 100 + player.weaponLevel * 50; }
function repairWeapon(){
  if(player.weaponDurability >= player.maxWeaponDurability){ notify('ПРОЧНОСТЬ ПОЛНАЯ'); return; }
  const cost = weaponRepairCost();
  if(player.echoes < cost){ notify('НУЖНО '+cost+' ДУШ УМЕРШИХ'); return; }
  player.echoes -= cost;
  player.weaponDurability = player.maxWeaponDurability;
  sfx('weaponup');
  notify('ОРУЖИЕ ПОЛНОСТЬЮ ПОЧИНЕНО');
  updateWeaponUI();
  updateHUD();
  SaveSystem.save();
}
function openGemMenu(){ releaseDesktopPointerLock();$('gemMenu').classList.add('active'); sfx('gem'); updateGemUI(); }
function closeGemMenu(){ $('gemMenu').classList.remove('active'); }
function updateGemUI(){
  const slots = $('gemSlots'); slots.innerHTML = '';
  player.bloodGems.forEach((gem, i) => {
    const slot = document.createElement('div');
    slot.className = 'gem-slot' + (gem ? ' filled' : '');
    if(gem) { slot.innerHTML = `<div class="gem-icon">${gem.icon}</div>`; slot.title = gem.name; }
    slot.addEventListener('click', () => selectGemSlot(i));
    slots.appendChild(slot);
  });
  let html = `<div class="stat-row"><span class="label">ДОСТУПНЫЕ</span><span class="value">${player.availableGems.length}</span></div>`;
  player.availableGems.forEach(gem => {
    html += `<div class="stat-row"><span class="label">${gem.icon} ${gem.name}</span><span class="value" style="color:${gem.color}">${gem.desc}</span></div>`;
  });
  $('gemStats').innerHTML = html;
}
function selectGemSlot(slotIndex){
  if(player.availableGems.length === 0) { notify('НЕТ ДОСТУПНЫХ САМОЦВЕТОВ'); return; }
  const gem = player.availableGems[0];
  if(player.bloodGems[slotIndex]) player.availableGems.push(player.bloodGems[slotIndex]);
  player.bloodGems[slotIndex] = gem;
  player.availableGems.shift();
  sfx('gem');
  notify(`${gem.icon} ${gem.name} УСТАНОВЛЕН`);
  updateGemUI(); updateHUD();
  if(player.bloodGems.filter(g=>g).length === 3) unlockAchievement('collector');
  SaveSystem.save();
}
function openTeleportMenu(){
  if(window.devSandboxActive){notify('СЮЖЕТНЫЕ ПЕРЕХОДЫ ОТКЛЮЧЕНЫ В ТЕСТОВОЙ КАРТЕ');return;}
  releaseDesktopPointerLock();
  $('teleportMenu').classList.add('active');
  sfx('waystone');
  const list = $('teleportList'); list.innerHTML = '';
  LOCATIONS.forEach((name, i) => {
    const b = document.createElement('button');
    b.className = 'dream-action tp-btn';
    const unlocked = canEnterLocation(i);
    b.textContent = (unlocked ? '🕯 ' : '🔒 ') + name;
    if(i === currentLocation) b.style.borderColor = '#dd9a3a';
    b.disabled = !unlocked;
    b.addEventListener('click', () => {
      if(!canEnterLocation(i)){notify('СЮЖЕТНЫЙ ПУТЬ ЕЩЁ ЗАКРЫТ');return;}
      closeTeleportMenu();
      stageChoiceOpen = false;
      currentLocation = i;
      $('dreamUI').classList.remove('active');
      $('controls').style.display = 'flex';
      $('gameHUD').style.display = 'block';
      $('toolHotbar').classList.add('show');
      loadLocation(i);
      updateHUD();
      startAmbient();
      notify('ПЕРЕМЕЩЕНИЕ: ' + name);
    });
    list.appendChild(b);
  });
}
function closeTeleportMenu(){
  $('teleportMenu').classList.remove('active');
  if(stageChoiceOpen){ stageChoiceOpen=false; gameMode=GameMode.PLAYING; }
}
function openLanternMenu(){
  releaseDesktopPointerLock();
  $('lanternMenu').classList.add('active');
  updateLanternUI();
  sfx('lantern');
  if(nearbyLantern){
    player.respawnPoint = nearbyLantern.devRespawnPoint ? {...nearbyLantern.devRespawnPoint} : {
      x: nearbyLantern.mesh.position.x - 2.4,
      z: nearbyLantern.mesh.position.z - 1.0,
      y: nearbyLantern.mesh.position.y,
      floor: Math.abs(nearbyLantern.mesh.position.y-FLOOR_LEVELS[1])<FLOOR_HEIGHT/2?1:0,
      loc: currentLocation
    };
  }
  SaveSystem.save();
}
function closeLanternMenu(){ $('lanternMenu').classList.remove('active'); }
function teleportToDream(){ closeLanternMenu(); loadDream(); }

;

/* --- js/input/controls.js --- */
function setupStick(el,knob,data,maxRadius,isMove){
  if(!el || !knob) return;
  if(el._stickSetup) return;
  el._stickSetup = true;
  const syncMovement=()=>{if(data===touchMoveData)updateCombinedMovement();};
  let activeTouchId=null;
  const start = (cx,cy)=>{
    data.active = true;
    const r = el.getBoundingClientRect();
    data.origin.x = r.left+r.width/2;
    data.origin.y = r.top+r.height/2;
    move(cx,cy);
  };
  const move = (cx,cy)=>{
    let dx = cx-data.origin.x, dy = cy-data.origin.y;
    const d = Math.sqrt(dx*dx+dy*dy);
    if(d > maxRadius){ dx = (dx/d)*maxRadius; dy = (dy/d)*maxRadius; }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    data.x = dx/maxRadius;
    data.y = dy/maxRadius;
    if(isMove){
      const mag = Math.sqrt(data.x*data.x+data.y*data.y);
      if(mag > 0.75) knob.classList.add('sprint'); else knob.classList.remove('sprint');
    }
    syncMovement();
  };
  const end = ()=>{
    data.active = false; data.x = 0; data.y = 0;
    activeTouchId=null;
    knob.style.transform = 'translate(-50%,-50%)';
    knob.classList.remove('sprint');
    syncMovement();
  };
  data.cancel=end;
  el.addEventListener('touchstart',(e)=>{
    e.preventDefault();e.stopPropagation();
    if(data.active || !e.changedTouches.length) return;
    const touch=e.changedTouches[0];
    activeTouchId=touch.identifier;
    start(touch.clientX,touch.clientY);
  },{passive:false});
  el.addEventListener('touchmove',(e)=>{
    if(!data.active || activeTouchId===null) return;
    const touch=Array.from(e.changedTouches).find(t=>t.identifier===activeTouchId);
    if(!touch) return;
    e.preventDefault();move(touch.clientX,touch.clientY);
  },{passive:false});
  const endTouch=(e)=>{
    if(activeTouchId===null) return;
    const ended=Array.from(e.changedTouches).some(t=>t.identifier===activeTouchId);
    if(ended){ e.preventDefault();end(); }
  };
  el.addEventListener('touchend',endTouch,{passive:false});
  el.addEventListener('touchcancel',endTouch,{passive:false});
  el.addEventListener('mousedown',(e)=>{if(data.active)return;activeTouchId=null;e.preventDefault();start(e.clientX,e.clientY);});
  window.addEventListener('mousemove',(e)=>{if(data.active)move(e.clientX,e.clientY);});
  window.addEventListener('mouseup',()=>{if(data.active)end();});
}

function updateCombinedMovement(){
  const canMove=(gameMode===GameMode.PLAYING||gameMode===GameMode.DREAM)&&!player.isDead&&!stairFallAnimation&&(!window.Tutorial||Tutorial.isInputAllowed('move'));
  const keys=keyboardInput.keys;
  const keyX=canMove?((keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)):0;
  const keyY=canMove?((keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)):0;
  const touchX=canMove&&touchMoveData.active?touchMoveData.x:0;
  const touchY=canMove&&touchMoveData.active?touchMoveData.y:0;
  let x=touchX+keyX,y=touchY+keyY;
  const magnitude=Math.hypot(x,y);
  if(magnitude>1){x/=magnitude;y/=magnitude;}
  moveData.x=x;moveData.y=y;moveData.active=magnitude>0.03;
  const touchMagnitude=Math.hypot(touchX,touchY);
  const keyboardMoving=keyX!==0||keyY!==0;
  const sprintHeld=keys.has('ShiftLeft')||keys.has('ShiftRight');
  moveData.sprinting=moveData.active&&(touchMagnitude>0.75||(keyboardMoving&&sprintHeld));
  if(moveData.active&&window.Tutorial)Tutorial.onAction('move',magnitude);
}

function getPointerLockedElement(){
  return document.pointerLockElement||document.mozPointerLockElement||document.webkitPointerLockElement||null;
}
function releaseDesktopPointerLock(){
  if(!getPointerLockedElement())return;
  const exit=document.exitPointerLock||document.mozExitPointerLock||document.webkitExitPointerLock;
  if(exit){try{exit.call(document);}catch(e){}}
}
function desktopUiIsOpen(){
  return !!document.querySelector('#lanternMenu.active,#weaponMenu.active,#teleportMenu.active,#gemMenu.active,#pauseMenu.active,#settingsMenu.active,#stagePlanOverlay.show');
}
function isTextEntryTarget(target){
  return !!(target&&typeof target.closest==='function'&&target.closest('input,textarea,select,[contenteditable="true"]'));
}
function activateDesktopInteraction(){
  if(player.isDead||player.isAttacking||player.isDodging||stairFallAnimation||desktopUiIsOpen())return;
  if(gameMode===GameMode.PLAYING){
    if($('worldInteractPrompt').classList.contains('show'))activateNearbyWorldObject();
    else if($('lanternPrompt').classList.contains('show'))openLanternMenu();
  }else if(gameMode===GameMode.DREAM&&$('dollPrompt').classList.contains('show'))openWeaponMenu();
}
function setupDesktopControls(beginAttack,endAttack){
  if(setupDesktopControls._done)return;
  setupDesktopControls._done=true;
  desktopInputAvailable=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.documentElement.classList.toggle('desktop-input-available',desktopInputAvailable);
  const hint=$('desktopControlsHint'),lockStatus=$('mouseLockStatus');
  let desktopCharging=false;
  let pointerLockUnavailable=false;
  let fallbackMouseGesture=null;
  const canvas=()=>renderer&&renderer.domElement;
  const isLocked=()=>!!canvas()&&getPointerLockedElement()===canvas();
  const updateLockStatus=()=>{
    if(lockStatus)lockStatus.textContent=isLocked()?'Мышь захвачена — Esc освобождает курсор.':'Кликните по сцене для обзора мышью — Esc отпускает курсор.';
    if(hint)hint.classList.toggle('mouse-locked',isLocked());
    if(!isLocked()&&desktopCharging){desktopCharging=false;endAttack(null);}
  };
  const movementCodes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
  const supportsPointerLock=()=>{
    const element=canvas();
    return !pointerLockUnavailable&&!!element&&(element.requestPointerLock||element.mozRequestPointerLock||element.webkitRequestPointerLock);
  };
  const pointerLockFailed=()=>{
    pointerLockUnavailable=true;
    if(lockStatus)lockStatus.textContent='Pointer Lock недоступен — перетаскивайте сцену для обзора.';
  };

  const requestMouseLock=(e)=>{
    if(!desktopInputAvailable||pointerLockUnavailable||e.pointerType!=='mouse'||e.button!==0||gameMode!==GameMode.PLAYING)return;
    if(!e.target||typeof e.target.closest!=='function'||!e.target.closest('#canvas-container')||getPointerLockedElement())return;
    const element=canvas();
    const request=element&&(element.requestPointerLock||element.mozRequestPointerLock||element.webkitRequestPointerLock);
    if(!request){pointerLockFailed();return;}
    e.preventDefault();e.stopImmediatePropagation();
    try{
      const result=request.call(element);
      if(result&&typeof result.catch==='function')result.catch(pointerLockFailed);
    }catch(error){pointerLockFailed();}
  };
  document.addEventListener('pointerdown',requestMouseLock,true);
  document.addEventListener('pointerdown',e=>{
    if(!desktopInputAvailable||e.pointerType!=='mouse'||e.button!==0||gameMode!==GameMode.PLAYING||stairFallAnimation||isLocked()||supportsPointerLock())return;
    if(e.target&&typeof e.target.closest==='function'&&e.target.closest('#canvas-container'))fallbackMouseGesture={id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false};
  },true);
  document.addEventListener('pointermove',e=>{
    if(!fallbackMouseGesture||fallbackMouseGesture.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-fallbackMouseGesture.x,e.clientY-fallbackMouseGesture.y)>5)fallbackMouseGesture.dragged=true;
  },true);
  document.addEventListener('pointerup',e=>{
    if(!fallbackMouseGesture||fallbackMouseGesture.id!==e.pointerId)return;
    const gesture=fallbackMouseGesture;fallbackMouseGesture=null;
    if(!gesture.dragged&&gameMode===GameMode.PLAYING&&!stairFallAnimation){const syntheticEvent={preventDefault(){},stopPropagation(){}};beginAttack(syntheticEvent);endAttack(syntheticEvent);}
  },true);
  document.addEventListener('pointercancel',e=>{if(fallbackMouseGesture&&fallbackMouseGesture.id===e.pointerId)fallbackMouseGesture=null;},true);
  document.addEventListener('pointerlockchange',updateLockStatus);
  document.addEventListener('mozpointerlockchange',updateLockStatus);
  document.addEventListener('webkitpointerlockchange',updateLockStatus);
  document.addEventListener('pointerlockerror',pointerLockFailed);
  document.addEventListener('mozpointerlockerror',pointerLockFailed);
  document.addEventListener('webkitpointerlockerror',pointerLockFailed);
  document.addEventListener('mousemove',e=>{
    if(!desktopInputAvailable||!isLocked()||gameMode!==GameMode.PLAYING)return;
    if(window.Tutorial&&!Tutorial.isInputAllowed('camera'))return;
    if(window.Tutorial)Tutorial.onAction('camera',Math.hypot(e.movementX||0,e.movementY||0));
    cameraAngle-=(e.movementX||0)*MOUSE_LOOK_SENSITIVITY*camSensitivity*horizontalCamSensitivity;
    const movementY=e.movementY||0;
    const yDir=invertY?movementY:-movementY;
    cameraHeight=Math.max(0.75,Math.min(16,cameraHeight+yDir*MOUSE_LOOK_VERTICAL_SENSITIVITY*camSensitivity*verticalCamSensitivity));
  });
  document.addEventListener('mousedown',e=>{
    if(!desktopInputAvailable||gameMode!==GameMode.PLAYING||stairFallAnimation)return;
    const locked=isLocked();
    const onGameSurface=!!(e.target&&typeof e.target.closest==='function'&&e.target.closest('#canvas-container'));
    if(!locked&&supportsPointerLock())return;
    if(!locked&&!onGameSurface)return;
    if(!locked&&!supportsPointerLock()&&e.button===0)return;
    if(e.button===0){e.preventDefault();beginAttack(e);desktopCharging=player.isCharging;}
    else if(e.button===2){e.preventDefault();performPistolShot();}
  },true);
  document.addEventListener('mouseup',e=>{
    if(e.button===0&&desktopCharging){desktopCharging=false;endAttack(e);}
  },true);
  document.addEventListener('contextmenu',e=>{
    if(desktopInputAvailable&&(isLocked()||(e.target&&typeof e.target.closest==='function'&&e.target.closest('#canvas-container'))))e.preventDefault();
  });
  document.addEventListener('keydown',e=>{
    if(isTextEntryTarget(e.target))return;
    if(e.code==='Space'&&e.target&&typeof e.target.closest==='function'&&e.target.closest('button,[role="button"]'))return;
    const activeMode=gameMode===GameMode.PLAYING||gameMode===GameMode.DREAM;
    if(!activeMode||desktopUiIsOpen())return;
    if(movementCodes.has(e.code)){
      if(e.code.startsWith('Arrow')||e.code==='ShiftLeft'||e.code==='ShiftRight')e.preventDefault();
      keyboardInput.keys.add(e.code);updateCombinedMovement();return;
    }
    if(e.repeat)return;
    if(e.code==='Space'){
      e.preventDefault();
      if(gameMode===GameMode.PLAYING){initAudio();performDodge();}
    }else if(e.code==='KeyE'){
      e.preventDefault();initAudio();activateDesktopInteraction();
    }else if(gameMode===GameMode.PLAYING&&e.code==='KeyQ'){
      e.preventDefault();initAudio();useVial();
    }else if(gameMode===GameMode.PLAYING&&e.code==='KeyF'){
      e.preventDefault();initAudio();performTransform();
    }else if(gameMode===GameMode.PLAYING&&e.code==='KeyC'){
      e.preventDefault();initAudio();toggleLockOn();
    }else if(gameMode===GameMode.PLAYING&&['Digit1','Digit2','Digit3'].includes(e.code)){
      e.preventDefault();initAudio();useToolItem(({Digit1:'molotov',Digit2:'knife',Digit3:'firepaper'})[e.code]);
    }
  });
  document.addEventListener('keyup',e=>{
    if(keyboardInput.keys.delete(e.code))updateCombinedMovement();
  });
  const clearKeyboardInput=()=>{fallbackMouseGesture=null;keyboardInput.keys.clear();updateCombinedMovement();if(desktopCharging){desktopCharging=false;endAttack(null);}};
  window.addEventListener('blur',clearKeyboardInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeyboardInput();});
  moveData.cancel=()=>{
    if(typeof touchMoveData.cancel==='function')touchMoveData.cancel();
    else{touchMoveData.active=false;touchMoveData.x=0;touchMoveData.y=0;updateCombinedMovement();}
  };
  updateLockStatus();
}

function setupCameraSwipe(){
  if(setupCameraSwipe._done) return;
  setupCameraSwipe._done = true;

  let cameraPointerId = null;
  let moved = false;
  let lastX = 0, lastY = 0;
  let lastTapTime = 0, lastTapX = 0, lastTapY = 0;

  const isInteractive = (el) => {
    if(!el || typeof el.closest !== 'function') return false;
    return !!(
      el.closest('.act-btn') ||
      el.closest('.vial-btn') ||
      el.closest('.left-stick') ||
      el.closest('.tool-slot') ||
      el.closest('#lanternPrompt') ||
      el.closest('#dollPrompt') ||
      el.closest('#worldInteractPrompt') ||
      el.closest('.pause-btn') ||
      el.closest('.fullscreen-btn') ||
      el.closest('.settings-btn') ||
      el.closest('.dev-constructor-btn') ||
      el.closest('.dream-panel') ||
      el.closest('.pause-panel') ||
      el.closest('.settings-panel') ||
      el.closest('.lantern-panel')
    );
  };

  const start = (cx, cy, target, pointerId) => {
    if(gameMode !== GameMode.PLAYING || stairFallAnimation){ lastTapTime=0; return; }
    if(window.Tutorial&&!Tutorial.isInputAllowed('camera')){lastTapTime=0;return;}
    if(isInteractive(target)){ lastTapTime=0; return; }
    if(getPointerLockedElement()){ lastTapTime=0; return; }
    if(cameraPointerId !== null){ lastTapTime=0; return; }
    cameraPointerId = pointerId;
    moved = false;
    lastX = cx;
    lastY = cy;
  };

  const move = (cx, cy, pointerId) => {
    if(cameraPointerId !== pointerId) return;
    if(window.Tutorial&&!Tutorial.isInputAllowed('camera')){cameraPointerId=null;lastTapTime=0;return;}
    if(stairFallAnimation){ cameraPointerId=null;lastTapTime=0;return; }
    const dx = cx - lastX;
    const dy = cy - lastY;
    if(window.Tutorial)Tutorial.onAction('camera',Math.hypot(dx,dy));
    if(Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
    cameraAngle -= dx * 0.005 * camSensitivity * horizontalCamSensitivity;
    const yDir = invertY ? dy : -dy;
    cameraHeight = Math.max(0.75, Math.min(16, cameraHeight + yDir * 0.015 * camSensitivity * verticalCamSensitivity));
    lastX = cx;
    lastY = cy;
  };

  const end = (cx, cy, pointerId, allowDoubleTapDodge=true) => {
    if(cameraPointerId !== pointerId) return;
    cameraPointerId = null;
    if(window.Tutorial&&!Tutorial.isInputAllowed('dodge')){lastTapTime=0;return;}
    if(!moved){
      if(!allowDoubleTapDodge){lastTapTime=0;return;}
      const now = Date.now();
      const tapDist = Math.hypot(cx - lastTapX, cy - lastTapY);
      if(now - lastTapTime < 300 && tapDist < 50){
        performDodge();
        lastTapTime = 0;
      } else {
        lastTapTime = now;
        lastTapX = cx;
        lastTapY = cy;
      }
    } else lastTapTime=0;
  };

  document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse' && e.button!==0) return;
    start(e.clientX,e.clientY,e.target,e.pointerId);
  });
  document.addEventListener('pointermove',e=>{
    if(cameraPointerId!==e.pointerId) return;
    if(e.cancelable) e.preventDefault();
    move(e.clientX,e.clientY,e.pointerId);
  },{passive:false});
  document.addEventListener('pointerup',e=>end(e.clientX,e.clientY,e.pointerId,e.pointerType!=='mouse'));
  document.addEventListener('pointercancel',e=>{
    if(cameraPointerId===e.pointerId){ cameraPointerId=null; lastTapTime=0; }
  });
  const cancelCameraPointer=()=>{cameraPointerId=null;lastTapTime=0;};
  window.addEventListener('blur',cancelCameraPointer);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelCameraPointer();});
}


;

/* --- js/dev/coordinate-highlight.js --- */
/* Временная визуальная инспекция: исходные материалы/геометрия не изменяются. */
(()=>{
  'use strict';
  const MAX_EDGE_VERTICES=12000;
  const MAX_EDGE_TRIANGLES=12000;

  function create(three){
    let active=null;
    const emptyRaycast=()=>{};

    function clear(){
      if(!active)return;
      const old=active;
      active=null;
      if(old.overlay.parent)old.overlay.parent.remove(old.overlay);
      old.overlay.onBeforeRender=()=>{};
      old.overlay.geometry.dispose();
      old.overlay.material.dispose();
    }

    function attached(mesh,world){
      let node=mesh;
      while(node&&node!==world)node=node.parent;
      return node===world;
    }

    function visible(mesh){
      let node=mesh;
      while(node){if(node.visible===false)return false;node=node.parent;}
      return true;
    }

    function validInstance(mesh,id){
      return !mesh.isInstancedMesh||(Number.isInteger(id)&&id>=0&&id<mesh.count);
    }

    function boxEdges(bounds){
      const size=bounds.getSize(new three.Vector3()),center=bounds.getCenter(new three.Vector3());
      const box=new three.BoxGeometry(size.x,size.y,size.z);
      try{
        box.translate(center.x,center.y,center.z);
        return new three.EdgesGeometry(box);
      }finally{box.dispose();}
    }

    function updateTransform(selection){
      const {mesh,world,overlay,instanceId,worldBounds,transform,instanceMatrix}=selection;
      world.updateWorldMatrix(true,false);
      if(worldBounds)transform.identity();
      else{
        mesh.updateWorldMatrix(true,false);
        transform.copy(mesh.matrixWorld);
        if(mesh.isInstancedMesh){
          mesh.getMatrixAt(instanceId,instanceMatrix);
          transform.multiply(instanceMatrix);
        }
      }
      // Overlay — дочерний узел Scene, поэтому исключаем повторное применение её матрицы.
      overlay.matrix.copy(world.matrixWorld).invert().multiply(transform);
      overlay.matrixWorldNeedsUpdate=true;
      overlay.updateMatrixWorld(true);
    }

    function sync(){
      if(!active)return true;
      if(!attached(active.mesh,active.world)||!validInstance(active.mesh,active.instanceId)){
        clear();
        return false;
      }
      active.overlay.visible=visible(active.mesh);
      if(active.overlay.visible)updateTransform(active);
      return true;
    }

    function select(mesh,world,options={}){
      clear();
      const instanceId=options.instanceId??null;
      if(!mesh||!mesh.isMesh||!world||!attached(mesh,world)||!validInstance(mesh,instanceId))return false;
      const original=mesh.geometry,position=original&&original.attributes&&original.attributes.position;
      if(!position||!position.count)return false;
      let geometry=null,material=null,overlay=null;
      try{
        let mode='edges',worldBounds=false;
        const wall=options.wallBounds;
        if(wall&&wall.min&&wall.max&&['x','y','z'].every(axis=>Number.isFinite(wall.min[axis])&&Number.isFinite(wall.max[axis])&&wall.min[axis]<=wall.max[axis])){
          const bounds=new three.Box3(new three.Vector3(wall.min.x,wall.min.y,wall.min.z),new three.Vector3(wall.max.x,wall.max.y,wall.max.z));
          geometry=boxEdges(bounds);
          mode='wall';worldBounds=true;
        }else{
          const triangles=(original.index?original.index.count:position.count)/3;
          const hasMorph=!!(original.morphAttributes&&original.morphAttributes.position&&original.morphAttributes.position.length);
          if(position.count>MAX_EDGE_VERTICES||triangles>MAX_EDGE_TRIANGLES||mesh.isSkinnedMesh||hasMorph){
            geometry=boxEdges(new three.Box3().setFromBufferAttribute(position));
            mode='bounds';
          }else{
            // EdgesGeometry получает приватную оболочку, а исходные buffers только читает.
            const shell=new three.BufferGeometry();
            try{
              shell.setAttribute('position',position);
              if(original.index)shell.setIndex(original.index);
              geometry=new three.EdgesGeometry(shell,15);
            }finally{shell.dispose();}
          }
        }
        material=new three.LineBasicMaterial({color:0xffd66b,transparent:true,opacity:0.9,depthTest:false,depthWrite:false,toneMapped:false});
        overlay=new three.LineSegments(geometry,material);
        overlay.name='coordinate-selection-highlight';
        overlay.userData={coordinateHighlight:true,mode};
        overlay.matrixAutoUpdate=false;
        overlay.frustumCulled=false;
        overlay.renderOrder=1000;
        overlay.layers.mask=mesh.layers.mask;
        overlay.raycast=emptyRaycast;
        active={mesh,world,overlay,instanceId,worldBounds,transform:new three.Matrix4(),instanceMatrix:new three.Matrix4()};
        world.add(overlay);
        sync();
        // Дверь/колонна могут двигаться: обновляем только матрицу, не перестраиваем edges.
        overlay.onBeforeRender=()=>{
          if(active&&active.overlay===overlay&&attached(mesh,world)&&validInstance(mesh,instanceId))updateTransform(active);
        };
        return true;
      }catch(error){
        if(active&&active.overlay===overlay)clear();
        else{
          if(overlay&&overlay.parent)overlay.parent.remove(overlay);
          if(geometry)geometry.dispose();
          if(material)material.dispose();
        }
        throw error;
      }
    }

    return {select,clear,sync};
  }

  const api={create};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window!=='undefined')window.CoordinateHighlight=api;
})();

;

/* --- js/dev/coordinate-debug.js --- */
/* Явно включаемая инспекция мира. Не пишет в player, SaveSystem или localStorage. */
(()=>{
  'use strict';
  const REFRESH_MS=150;
  const EPSILON=0.025;
  const state={enabled:false,timer:null,gesture:null,generation:null,worldScene:null,location:null,selection:null};
  let panel,positionOutput,contextOutput,hint,selectionOutput,details,reportField,copyStatus,copyAllStatus;
  let raycaster=null;
  let highlight=null;
  const eventOptions={capture:true,passive:false};
  const compatibilityEvents=['mousedown','mouseup','click','dblclick','contextmenu','touchstart','touchmove','touchend','touchcancel'];

  const number=value=>Number.isFinite(value)?value.toFixed(4):'—';
  const vector=value=>`X ${number(value.x)}   Y ${number(value.y)}   Z ${number(value.z)}`;
  const vectorData=value=>({x:value.x,y:value.y,z:value.z});
  const tutorialActive=()=>!!(window.Tutorial&&Tutorial.getState().active);
  const onCanvas=target=>!!(renderer&&renderer.domElement&&target===renderer.domElement);
  const inputReady=()=>state.enabled&&gameMode===GameMode.PLAYING&&!player.isDead&&!stairFallAnimation&&!desktopUiIsOpen()&&!tutorialActive();
  const stop=event=>{if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();};

  function ensureUi(){
    if(panel)return;
    panel=document.createElement('section');
    panel.id='coordinateDebugPanel';
    panel.className='coordinate-debug-panel';
    panel.setAttribute('aria-label','Режим координат и параметры выбранного объекта');
    panel.hidden=true;
    panel.innerHTML=`
      <div class="coordinate-debug-heading-row">
        <div class="coordinate-debug-heading">РЕЖИМ КООРДИНАТ</div>
        <button type="button" class="coordinate-debug-copy-all" title="Скопировать координаты охотника и выбранной цели" aria-label="Скопировать координаты охотника и выбранной цели">⧉</button>
        <span class="coordinate-debug-copy-all-status" role="status"></span>
      </div>
      <output class="coordinate-debug-position"></output>
      <div class="coordinate-debug-context"></div>
      <div class="coordinate-debug-hint"></div>
      <output class="coordinate-debug-selection" hidden></output>
      <details class="coordinate-debug-details">
        <summary>Параметры выбранного объекта</summary>
        <textarea class="coordinate-debug-report" readonly spellcheck="false" aria-label="Точные параметры объекта; можно выделить и скопировать"></textarea>
        <button type="button" class="coordinate-debug-copy">Скопировать параметры</button>
        <span class="coordinate-debug-copy-status" role="status"></span>
      </details>`;
    positionOutput=panel.querySelector('output');
    contextOutput=panel.querySelector('.coordinate-debug-context');
    hint=panel.querySelector('.coordinate-debug-hint');
    selectionOutput=panel.querySelector('.coordinate-debug-selection');
    details=panel.querySelector('details');
    reportField=panel.querySelector('textarea');
    copyStatus=panel.querySelector('.coordinate-debug-copy-status');
    copyAllStatus=panel.querySelector('.coordinate-debug-copy-all-status');
    panel.querySelector('.coordinate-debug-copy').addEventListener('click',copyReport);
    panel.querySelector('.coordinate-debug-copy-all').addEventListener('click',copyAllCoordinates);
    // Свайп/выделение текста в панели не передаются старому обработчику камеры.
    ['pointerdown','pointermove','pointerup','pointercancel','mousedown','mouseup','mousemove','touchstart','touchmove','touchend','click','dblclick'].forEach(type=>{
      panel.addEventListener(type,event=>{
        if(event.target.closest('details,.coordinate-debug-heading-row'))event.stopPropagation();
      });
    });
    document.body.appendChild(panel);
    clearSelection();
  }

  function clearSelection(){
    state.selection=null;
    if(highlight)highlight.clear();
    if(!details)return;
    details.open=false;
    details.hidden=true;
    selectionOutput.hidden=true;
    selectionOutput.textContent='';
    reportField.value='';
    copyStatus.textContent='';
    copyAllStatus.textContent='';
  }

  function syncWorld(){
    if(state.generation===worldLoadGeneration&&state.worldScene===scene&&state.location===currentLocation)return;
    state.generation=worldLoadGeneration;
    state.worldScene=scene;
    state.location=currentLocation;
    state.gesture=null;
    clearSelection();
  }

  function refresh(){
    if(!state.enabled)return;
    syncWorld();
    if(highlight&&!highlight.sync())clearSelection();
    panel.hidden=!(hunter&&scene&&(gameMode===GameMode.PLAYING||gameMode===GameMode.PAUSED)&&!player.isDead);
    if(panel.hidden){state.gesture=null;clearSelection();return;}
    positionOutput.textContent=vector(hunter.position);
    contextOutput.textContent=`Этап ${currentLocation+1} · Этаж ${currentFloorIndex+1} · Мировые координаты`;
    hint.textContent=tutorialActive()
      ?'Выбор ожидает завершения активного шага обучения.'
      :'Клик / короткое касание — выбрать. Перетаскивание — обзор.';
  }

  function visible(node){
    let parent=node;
    while(parent){if(parent.visible===false)return false;parent=parent.parent;}
    return true;
  }

  function pickableMaterial(material){
    return !!material&&material.visible!==false&&(!material.transparent||material.opacity>0.01);
  }

  function collectMeshes(){
    const meshes=new Set(),visited=new Set();
    // Только зарегистрированные объекты мира: без охотника, дождя, частиц и HUD.
    [...wallMeshes,...floorMeshes,...envObjects,...chests,...lanterns].forEach(entry=>{
      const root=entry&&(entry.mesh||entry);
      if(!root||!root.isObject3D||!visible(root))return;
      let parent=root;
      while(parent&&parent!==scene)parent=parent.parent;
      if(parent!==scene)return;
      root.traverse(node=>{
        if(visited.has(node))return;
        visited.add(node);
        if(!node.isMesh||!node.geometry||!node.geometry.attributes.position||!visible(node))return;
        const materials=Array.isArray(node.material)?node.material:[node.material];
        if(materials.some(pickableMaterial))meshes.add(node);
      });
    });
    return [...meshes];
  }

  function intersectWorld(){
    const geometries=new Map(),originalByProxy=new Map();
    try{
      const proxies=collectMeshes().map(source=>{
        let geometry=geometries.get(source.geometry);
        if(!geometry){
          const original=source.geometry;
          geometry=new THREE.BufferGeometry();
          geometries.set(original,geometry);
          // Числовые buffers читаются совместно, но ленивые bounds принадлежат только proxy.
          Object.entries(original.attributes).forEach(([name,attribute])=>geometry.setAttribute(name,attribute));
          if(original.index)geometry.setIndex(original.index);
          geometry.groups=original.groups.map(group=>({...group}));
          geometry.drawRange={...original.drawRange};
          geometry.morphAttributes=original.morphAttributes;
          geometry.morphTargetsRelative=original.morphTargetsRelative;
          geometry.boundingBox=original.boundingBox?original.boundingBox.clone():null;
          geometry.boundingSphere=original.boundingSphere?original.boundingSphere.clone():null;
        }
        const proxy=source.isInstancedMesh
          ?new THREE.InstancedMesh(geometry,source.material,0)
          :new THREE.Mesh(geometry,source.material);
        proxy.matrixAutoUpdate=false;
        proxy.matrixWorld.copy(source.matrixWorld);
        proxy.layers.mask=source.layers.mask;
        if(source.isInstancedMesh){
          proxy.count=source.count;
          proxy.instanceMatrix=source.instanceMatrix;
        }
        if(source.morphTargetInfluences)proxy.morphTargetInfluences=source.morphTargetInfluences.slice();
        if(source.isSkinnedMesh&&typeof source.boneTransform==='function'){
          proxy.isSkinnedMesh=true;
          proxy.boneTransform=(index,target)=>source.boneTransform(index,target);
        }
        originalByProxy.set(proxy,source);
        return proxy;
      });
      return raycaster.intersectObjects(proxies,false).map(hit=>({...hit,object:originalByProxy.get(hit.object)})).find(hit=>{
        const materials=Array.isArray(hit.object.material)?hit.object.material:[hit.object.material];
        return pickableMaterial(materials[hit.face?hit.face.materialIndex:0]||materials[0]);
      });
    }finally{
      // Оболочки никогда не добавлялись в сцену/GPU; исходные ресурсы не dispose.
      geometries.forEach(geometry=>geometry.dispose());
    }
  }

  function pointInBox(point,box){
    return ['X','Y','Z'].every(axis=>{
      const min=box['min'+axis],max=box['max'+axis];
      return Number.isFinite(min)&&Number.isFinite(max)&&min<=max&&point[axis.toLowerCase()]>=min-EPSILON&&point[axis.toLowerCase()]<=max+EPSILON;
    });
  }

  function boxData(box){
    return {
      min:{x:box.minX,y:box.minY,z:box.minZ},
      max:{x:box.maxX,y:box.maxY,z:box.maxZ},
      center:{x:(box.minX+box.maxX)/2,y:(box.minY+box.maxY)/2,z:(box.minZ+box.maxZ)/2},
      size:{x:box.maxX-box.minX,y:box.maxY-box.minY,z:box.maxZ-box.minZ},
      floorY:Number.isFinite(box.floorY)?box.floorY:null,
      stairLandingFence:!!box.stairLandingFence,
      isBridge:!!box.isBridge
    };
  }

  function wallParts(hit){
    const data=hit.object.userData||{};
    if(Array.isArray(data.colliders)){
      // У Stage 2 каждый chunk содержит colliders всей группы: faceIndex / 12 ненадёжен.
      // Ищем по точке попадания и честно показываем несколько кандидатов на стыке.
      return data.colliders.flatMap((box,index)=>pointInBox(hit.point,box)?[{index,...boxData(box)}]:[]);
    }
    return pointInBox(hit.point,data)?[{index:null,...boxData(data)}]:[];
  }

  function floorRegions(hit){
    const data=hit.object.userData||{};
    const regions=Array.isArray(data.surfaceRegions)?data.surfaceRegions:(data.bounds?[data.bounds]:[]);
    return regions.flatMap((bounds,index)=>{
      const {minX,maxX,minZ,maxZ}=bounds;
      if(![minX,maxX,minZ,maxZ].every(Number.isFinite)||minX>maxX||minZ>maxZ)return [];
      if(hit.point.x<minX-EPSILON||hit.point.x>maxX+EPSILON||hit.point.z<minZ-EPSILON||hit.point.z>maxZ+EPSILON)return [];
      return [{index,minX,maxX,minZ,maxZ,surfaceY:Number.isFinite(data.surfaceY)?data.surfaceY:null}];
    });
  }

  function transformData(mesh,instanceId){
    const matrix=mesh.matrixWorld.clone();
    if(instanceId!==null){
      const instance=new THREE.Matrix4();
      mesh.getMatrixAt(instanceId,instance);
      matrix.multiply(instance);
    }
    const position=new THREE.Vector3(),quaternion=new THREE.Quaternion(),scale=new THREE.Vector3();
    matrix.decompose(position,quaternion,scale);
    const rotation=new THREE.Euler().setFromQuaternion(quaternion,'XYZ');
    // Локальный Box3 вычисляется отдельно: не мутируем общий geometry.boundingBox.
    const bounds=new THREE.Box3().setFromBufferAttribute(mesh.geometry.attributes.position).applyMatrix4(matrix);
    return {
      worldPosition:vectorData(position),
      worldRotationDegrees:{x:THREE.MathUtils.radToDeg(rotation.x),y:THREE.MathUtils.radToDeg(rotation.y),z:THREE.MathUtils.radToDeg(rotation.z),order:'XYZ'},
      worldScale:vectorData(scale),
      worldMatrix:matrix.toArray(),
      worldAabb:{min:vectorData(bounds.min),max:vectorData(bounds.max),size:vectorData(bounds.getSize(new THREE.Vector3()))}
    };
  }

  function objectPath(mesh){
    const path=[];
    let node=mesh;
    while(node&&node!==scene){
      path.unshift(node.name||`${node.type} #${node.id}`);
      if(node.userData&&node.userData.generatedAsset)path.unshift(node.userData.generatedAsset);
      node=node.parent;
    }
    return path.join(' / ');
  }

  function inspect(hit){
    const mesh=hit.object,geometry=mesh.geometry;
    const instanceId=Number.isInteger(hit.instanceId)?hit.instanceId:null;
    const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
    const faceMaterialIndex=hit.face&&Number.isInteger(hit.face.materialIndex)?hit.face.materialIndex:0;
    const material=materials[faceMaterialIndex]||materials[0];
    const walls=wallParts(hit),regions=floorRegions(hit);
    const scope=instanceId!==null?'Один экземпляр InstancedMesh':walls.length===1?'Участок стены по привязанному коллайдеру':walls.length>1?'Стык: несколько коллайдеров-кандидатов':regions.length?'Участок поверхности и его общий mesh':'Выбранный mesh целиком (не обязательно отдельная стена)';
    return {
      note:'Read-only снимок. JSON хранит полные числа; X/Y/Z в HUD округлены до 4 знаков. ID действителен только в текущей сцене.',
      locationIndex:currentLocation,stage:currentLocation+1,playerFloorIndex:currentFloorIndex,worldGeneration:worldLoadGeneration,
      playerPosition:vectorData(hunter.position),
      hit:{point:vectorData(hit.point),distance:hit.distance,faceIndex:hit.faceIndex,instanceId},
      scope,
      object:{name:mesh.name||null,path:objectPath(mesh),type:mesh.type,id:mesh.id,instanceId,...transformData(mesh,instanceId)},
      geometry:{type:geometry.type,vertices:geometry.attributes.position.count,triangles:(geometry.index?geometry.index.count:geometry.attributes.position.count)/3,parameters:geometry.parameters||null},
      material:material?{name:material.name||null,type:material.type,color:material.color?'#'+material.color.getHexString():null,roughness:material.roughness,metalness:material.metalness,opacity:material.opacity}:null,
      wallColliderCandidates:walls,
      surfaceRegionCandidates:regions,
      boundsNote:mesh.isSkinnedMesh?'AABB исходной геометрии без текущей деформации скелета.':'AABB — мировой axis-aligned bounding box выбранного mesh/instance; не размеры отдельной стены внутри batch.',
      scopeNote:walls.length>1?'Кликните ближе к середине стены, не на стыке. Все кандидаты перечислены, произвольный кандидат не выбран.':mesh.userData.isRoomBatch&&!walls.length?'Для этой точки связанный коллайдер не найден; transform/AABB относятся ко всему batch.':regions.length?'Границы surfaceRegion описывают визуальный участок, а не физический коллайдер.':null
    };
  }

  function pick(clientX,clientY){
    if(!inputReady()||!camera||!renderer)return;
    syncWorld();
    const rect=renderer.domElement.getBoundingClientRect();
    if(!rect.width||!rect.height||clientX<rect.left||clientX>rect.right||clientY<rect.top||clientY>rect.bottom)return;
    if(!raycaster)raycaster=new THREE.Raycaster();
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    raycaster.near=camera.near;
    raycaster.far=camera.far;
    raycaster.setFromCamera(new THREE.Vector2((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1),camera);
    try{
      const hit=intersectWorld();
      if(!hit){
        clearSelection();
        hint.textContent='В этой точке видимый объект мира не найден.';
        return;
      }
      state.selection=inspect(hit);
      const selected=state.selection,wall=selected.wallColliderCandidates.length===1?selected.wallColliderCandidates[0]:null;
      const lines=[`Точка клика: ${vector(selected.hit.point)}`];
      if(wall){
        lines.push(`Стена · центр: ${vector(wall.center)}`,`Размер стены: ${vector(wall.size)}`);
      }else{
        lines.push(selected.scope,`Позиция mesh / instance: ${vector(selected.object.worldPosition)}`);
      }
      selectionOutput.textContent=lines.join('\n');
      selectionOutput.hidden=false;
      reportField.value=JSON.stringify(state.selection,null,2);
      if(!highlight)highlight=CoordinateHighlight.create(THREE);
      highlight.select(hit.object,scene,{instanceId:selected.hit.instanceId,wallBounds:wall?{min:wall.min,max:wall.max}:null});
      copyStatus.textContent='';
      details.hidden=false;
      details.open=false;
      reportField.scrollTop=0;
    }catch(error){
      clearSelection();
      hint.textContent='Не удалось прочитать параметры этого объекта.';
      console.warn('[BB] Инспекция координат:',error);
    }
  }

  async function copyText(text,statusNode){
    try{
      if(!navigator.clipboard||!navigator.clipboard.writeText)throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      if(state.enabled)statusNode.textContent='Скопировано';
    }catch(error){
      if(!state.enabled)return;
      reportField.value=text;
      reportField.focus();reportField.select();reportField.setSelectionRange(0,text.length);
      statusNode.textContent='Скопируйте выделенный текст вручную.';
    }
  }

  async function copyReport(){
    if(!state.selection)return;
    await copyText(reportField.value,copyStatus);
  }

  async function copyAllCoordinates(){
    if(!hunter||!positionOutput)return;
    const lines=[`Охотник: ${positionOutput.textContent}`];
    if(state.selection){
      lines.push(`Этап ${currentLocation+1} · Этаж ${currentFloorIndex+1} · Мировые координаты`,'','Выбранная цель:',selectionOutput.textContent,'','Подробные параметры выбранной цели:',reportField.value);
    }
    await copyText(lines.join('\n'),copyAllStatus);
  }

  function pointerDown(event){
    if(!inputReady()||!onCanvas(event.target))return;
    stop(event);
    if(panel.contains(document.activeElement))document.activeElement.blur();
    if(event.button!==0||state.gesture)return;
    syncWorld();
    state.gesture={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,dragged:false,time:Date.now(),generation:worldLoadGeneration};
  }

  function pointerMove(event){
    const gesture=state.gesture;
    if(!gesture||gesture.id!==event.pointerId)return;
    stop(event);
    if(!inputReady()||gesture.generation!==worldLoadGeneration){state.gesture=null;return;}
    if(Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>7)gesture.dragged=true;
    if(!gesture.dragged)return;
    const dx=event.clientX-gesture.lastX,dy=event.clientY-gesture.lastY;
    // Те же коэффициенты и настройки, что у штатного незахваченного camera swipe.
    cameraAngle-=dx*0.005*camSensitivity*horizontalCamSensitivity;
    cameraHeight=Math.max(0.75,Math.min(16,cameraHeight+(invertY?dy:-dy)*0.015*camSensitivity*verticalCamSensitivity));
    gesture.lastX=event.clientX;gesture.lastY=event.clientY;
  }

  function pointerEnd(event){
    const gesture=state.gesture;
    if(!gesture||gesture.id!==event.pointerId)return;
    state.gesture=null;
    stop(event);
    if(event.type==='pointercancel'||!inputReady()||gesture.generation!==worldLoadGeneration)return;
    if(!gesture.dragged&&Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<=7&&Date.now()-gesture.time<650&&onCanvas(event.target))pick(event.clientX,event.clientY);
  }

  function blockCompatibility(event){
    if(inputReady()&&onCanvas(event.target))stop(event);
  }
  function cancelGesture(){state.gesture=null;}
  function visibilityChanged(){if(document.hidden)cancelGesture();}

  function listen(enabled){
    const method=enabled?'addEventListener':'removeEventListener';
    // Window capture выполняется раньше document capture PointerLock/атаки/двойного тапа.
    window[method]('pointerdown',pointerDown,eventOptions);
    window[method]('pointermove',pointerMove,eventOptions);
    window[method]('pointerup',pointerEnd,eventOptions);
    window[method]('pointercancel',pointerEnd,eventOptions);
    compatibilityEvents.forEach(type=>window[method](type,blockCompatibility,eventOptions));
    window[method]('blur',cancelGesture);
    document[method]('visibilitychange',visibilityChanged);
  }

  function setEnabled(enabled){
    const next=!!enabled;
    if(next===state.enabled)return;
    state.enabled=next;
    cancelGesture();
    if(next){
      ensureUi();
      releaseDesktopPointerLock();
      listen(true);
      refresh();
      state.timer=setInterval(refresh,REFRESH_MS);
    }else{
      listen(false);
      clearInterval(state.timer);state.timer=null;
      clearSelection();panel.hidden=true;
      raycaster=null;
      highlight=null;
      state.worldScene=null;state.generation=null;state.location=null;
    }
  }

  window.CoordinateDebug={isEnabled:()=>state.enabled,setEnabled};
})();

;

/* --- js/input/bindings.js --- */
let cancelActiveAttackCharge = null;

function setupButtons(){
  const atkBtn = $('btnAttack');
  let chargeStart = 0, chargeInterval = null;
  cancelActiveAttackCharge=()=>{
    if(chargeInterval){ clearInterval(chargeInterval);chargeInterval=null; }
    player.isCharging=false;
    if(atkBtn) atkBtn.classList.remove('charging');
    const indicator=$('chargeIndicator'),bar=$('chargeBar');
    if(indicator) indicator.classList.remove('show');
    if(bar) bar.style.width='0%';
  };
  const atkDown = (e)=>{
    e.preventDefault();e.stopPropagation();
    if(gameMode!==GameMode.PLAYING || stairFallAnimation) return;
    if(window.Tutorial&&!Tutorial.isInputAllowed('attack'))return;
    if(window.Tutorial)Tutorial.onAction('attack');
    initAudio();
    if(player.isAttacking){ player.attackBuffer = true; return; }
    if(player.isDodging){ player.dodgeBuffer = true; return; }
    if(player.stamina < 15) return;
    chargeStart = Date.now();
    player.isCharging = true;
    atkBtn.classList.add('charging');
    $('chargeIndicator').classList.add('show');
    chargeInterval = setInterval(() => {
      const chargeTime = (Date.now() - chargeStart) / 1000;
      const chargePercent = Math.min(chargeTime / 1.5, 1) * 100;
      $('chargeBar').style.width = chargePercent + '%';
    }, 50);
  };
  const atkUp = (e)=>{
    if(e){e.preventDefault();e.stopPropagation();}
    if(chargeInterval){ clearInterval(chargeInterval);chargeInterval=null; }
    if(!player.isCharging) return;
    const dur = (Date.now()-chargeStart)/1000;
    player.isCharging = false;
    atkBtn.classList.remove('charging');
    $('chargeIndicator').classList.remove('show');
    $('chargeBar').style.width = '0%';
    performAttack(dur);
  };
  if(atkBtn){
    atkBtn.addEventListener('touchstart',atkDown,{passive:false});
    atkBtn.addEventListener('touchend',atkUp,{passive:false});
    atkBtn.addEventListener('touchcancel',atkUp);
    atkBtn.addEventListener('mousedown',atkDown);
    atkBtn.addEventListener('mouseup',atkUp);
  }
  setupDesktopControls(atkDown,atkUp);
  const bind = (id,fn)=>{
    const el = $(id);
    if(!el) return;
    el.addEventListener('touchstart',(e)=>{e.preventDefault();e.stopPropagation();if(gameMode===GameMode.PLAYING&&!stairFallAnimation)fn();},{passive:false});
    el.addEventListener('mousedown',(e)=>{e.preventDefault();if(gameMode===GameMode.PLAYING&&!stairFallAnimation)fn();});
  };
  bind('btnGun',performPistolShot);
  bind('btnTransform',performTransform);
  bind('btnLockOn',toggleLockOn);
  bind('btnVial',useVial);
  bind('worldInteractPrompt',activateNearbyWorldObject);

  $('btnLevelVig').addEventListener('click',()=>levelUp('vig'));
  $('btnLevelEnd').addEventListener('click',()=>levelUp('end'));
  $('btnLevelStr').addEventListener('click',()=>levelUp('str'));
  $('btnLevelSkl').addEventListener('click',()=>levelUp('skl'));
  $('btnLevelBlt').addEventListener('click',()=>levelUp('blt'));
  $('btnLantLevelVig').addEventListener('click',()=>levelUp('vig'));
  $('btnLantLevelEnd').addEventListener('click',()=>levelUp('end'));
  $('btnLantLevelStr').addEventListener('click',()=>levelUp('str'));
  $('btnLantLevelSkl').addEventListener('click',()=>levelUp('skl'));
  $('btnLantLevelBlt').addEventListener('click',()=>levelUp('blt'));
  $('btnLeave').addEventListener('click',leaveDream);
  $('btnToDream').addEventListener('click',teleportToDream);
  $('btnCloseLantern').addEventListener('click',closeLanternMenu);
  $('btnOpenWeapon').addEventListener('click',openWeaponMenu);
  $('btnCloseWeapon').addEventListener('click',closeWeaponMenu);
  $('btnOpenStorage').addEventListener('click',openStorageMenu);
  $('btnCloseStorage').addEventListener('click',closeStorageMenu);
  $('btnTakeVial1').addEventListener('click',()=>transferVialsToInventory(1));
  $('btnTakeVial5').addEventListener('click',()=>transferVialsToInventory(5));
  $('btnTakeVialsAll').addEventListener('click',()=>transferVialsToInventory(MAX_VIAL_CARRY));
  $('btnStoreVial1').addEventListener('click',transferVialToStorage);
  $('btnUpgradeWeapon').addEventListener('click',upgradeWeapon);
  $('btnRepairWeapon').addEventListener('click',repairWeapon);
  $('btnOpenGems').addEventListener('click',openGemMenu);
  $('btnCloseGems').addEventListener('click',closeGemMenu);
  $('btnOpenTeleport').addEventListener('click',openTeleportMenu);
  $('btnCloseTeleport').addEventListener('click',closeTeleportMenu);

  const lp = $('lanternPrompt');
  lp.addEventListener('touchstart',(e)=>{e.preventDefault();e.stopPropagation();openLanternMenu();},{passive:false});
  lp.addEventListener('mousedown',(e)=>{e.preventDefault();openLanternMenu();});
  const dp = $('dollPrompt');
  dp.addEventListener('touchstart',(e)=>{e.preventDefault();e.stopPropagation();openWeaponMenu();},{passive:false});
  dp.addEventListener('mousedown',(e)=>{e.preventDefault();openWeaponMenu();});

  document.querySelectorAll('.tool-slot').forEach(slot => {
    const useTool = () => { if(gameMode !== GameMode.PLAYING || stairFallAnimation) return; useToolItem(slot.dataset.tool); };
    slot.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); useTool(); }, {passive:false});
    slot.addEventListener('mousedown', (e) => { e.preventDefault(); useTool(); });
  });

  $('pauseBtn').addEventListener('click', togglePause);
  document.querySelectorAll('.pause-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.pause-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderPauseTab(tab.dataset.tab);
    });
  });

  $('settingsBtn').addEventListener('click', openSettingsMenu);
  $('btnAboutProject').addEventListener('click', () => {
    openSettingsMenu();
    document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
    const aboutTab=document.querySelector('.settings-tab[data-stab="about"]');
    if(aboutTab) aboutTab.classList.add('active');
    renderSettingsTab('about');
  });
  $('btnCloseSettings').addEventListener('click', closeSettingsMenu);
  document.querySelectorAll('.settings-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderSettingsTab(tab.dataset.stab);
    });
  });

  setupCameraSwipe();
  setupStagePlanAtlas();
  if(typeof initializeLevelSandboxUI==='function') initializeLevelSandboxUI();
}


;

/* --- js/ui/pause.js --- */
function togglePause(){
  if(gameMode === GameMode.PLAYING){
    releaseDesktopPointerLock();
    gameMode = GameMode.PAUSED;
    $('pauseMenu').classList.add('active');
    renderPauseTab('main');
    sfx('menu');
  } else if(gameMode === GameMode.PAUSED){
    gameMode = GameMode.PLAYING;
    $('pauseMenu').classList.remove('active');
  }
}

function savePausedGame(){
  SaveSystem.save();notify('💾 СОХРАНЕНО');renderPauseTab('main');
}
function returnToMainMenu(){
  if(!confirm('Вернуться в меню?'))return;
  SaveSystem.save();
  if(gameMode===GameMode.PAUSED)togglePause();
  gameMode=GameMode.MENU;
  $('mainMenu').classList.add('active');
  $('gameHUD').style.display='none';
  $('controls').style.display='none';
  $('toolHotbar').classList.remove('show');
  setupMenuScene();
}

function renderPauseTab(tab){
  const c = $('pauseContent');
  if(tab === 'main'){
    c.innerHTML = `
      <div class="dream-actions dream-actions-column">
        <button class="dream-action primary" data-pause-action="resume">▶ ПРОДОЛЖИТЬ</button>
        <button class="dream-action" data-pause-action="save">💾 СОХРАНИТЬ</button>
        <button class="dream-action" data-pause-action="main-menu">🏠 ГЛАВНОЕ МЕНЮ</button>
      </div>
    `;
    c.querySelector('[data-pause-action="resume"]').addEventListener('click',togglePause);
    c.querySelector('[data-pause-action="save"]').addEventListener('click',savePausedGame);
    c.querySelector('[data-pause-action="main-menu"]').addEventListener('click',returnToMainMenu);
  } else if(tab === 'stats'){
    c.innerHTML = `
      <div class="dream-stats">
        <div class="stat-row"><span class="label">УБИЙСТВ</span><span class="value">${player.kills}</span></div>
        <div class="stat-row"><span class="label">БОССОВ</span><span class="value">${player.bossesKilled}</span></div>
        <div class="stat-row"><span class="label">СМЕРТЕЙ</span><span class="value">${player.deaths}</span></div>
        <div class="stat-row"><span class="label">МАКС КОМБО</span><span class="value">${player.maxCombo}</span></div>
        <div class="stat-row"><span class="label">ПАРИРОВАНИЯ</span><span class="value">${parryCount}</span></div>
        <div class="stat-row"><span class="label">ИДЕАЛЬН. УКЛОН.</span><span class="value">${perfectDodgeCount}</span></div>
        <div class="stat-row"><span class="label">NG+</span><span class="value">${player.ngPlus}</span></div>
        <div class="stat-row"><span class="label">СЛОЖНОСТЬ</span><span class="value">${getDifficultyConfig().label}</span></div>
        <div class="stat-row"><span class="label">ВРЕМЯ ПРОХОЖДЕНИЯ</span><span class="value">${formatPlayTime(completionTime ?? gameTime)}</span></div>
      </div>
    `;
  } else if(tab === 'bestiary'){
    let html = '';
    BESTIARY.forEach(b => {
      if(discoveredBestiary[b.id]){
        const art = b.art ? `<img src="${b.art}" alt="">` : '';
        html += `<div class="bestiary-entry ${b.art?'with-art':''}">${art}<div><h4>${b.icon} ${b.name}</h4><p>${b.desc}</p></div></div>`;
      } else html += `<div class="bestiary-entry undiscovered"><h4>??? ???</h4><p>Не открыто</p></div>`;
    });
    c.innerHTML = html;
  } else if(tab === 'achievements'){
    let html = '';
    ACHIEVEMENTS.forEach(a => {
      const unlocked = unlockedAchievements[a.id];
      html += `<div class="ach-entry ${unlocked?'unlocked':''}"><div class="ach-icon">${a.icon}</div><div class="ach-info"><h4>${a.name}</h4><p>${a.desc}</p></div></div>`;
    });
    c.innerHTML = html;
  }
}

;

/* --- js/ui/about.js --- */
/* Добавляйте поставленные видео в ABOUT_MEDIA. Пустой список не создаёт сетевых запросов. */
const ABOUT_MEDIA=[];
function renderAboutProject(container){
    container.innerHTML = `
      <div class="about-text">
        <h3>Bloodborne: Hunter's Nightmare</h3>
        <p>Мрачная охота в проклятом городе Ярнам. Тёмные венецианские коридоры, готические аркады и бесконечный дождь. Ты — Охотник, и ночь только начинается.</p>
        <p>Испытай безумный бой, парирования и кровавую ярость Зверя внутри. Найди своё место в Кошмаре Охотника.</p>
        <h3>ЭТАПЫ ПЕРЕРАБОТКИ МИРА</h3>
        <ol class="build-stages">
          <li><b>Часовня Идон</b> — готические своды, фактурный камень, холодные витражи, мокрый пол и живое пламя на алтаре.</li>
          <li><b>Улицы Ярнама</b> — дождливые переулки, туман, отражающие лужи и тёплые фонари.</li>
          <li><b>Горный перевал</b> — ледяная дымка, скальные выступы и опасные открытые тропы.</li>
          <li><b>Паучий замок</b> — холодный лунный свет, готические детали, паутина и коконы.</li>
        </ol>
        <p><b>Автор:</b> Кравчук Андрей<br><b>Инструменты разработки:</b> Manus, Codex</p>
        <div id="aboutMedia"></div>
        <p class="about-controls">
          <b class="about-controls-heading">УПРАВЛЕНИЕ:</b><br>
          • Левый стик — движение<br>
          • <b>Свайп по пустой части экрана</b> — поворот камеры<br>
          • <b>Двойной тап по пустой части</b> — перекат<br>
          • Долгое нажатие атаки — зарядка (×3 урона)<br>
          • Кнопки справа — атака, выстрел, уклонение, трансформация<br>
          • Зелья и инструменты — внизу
        </p>
      </div>
      <div class="about-text ver">Complete Edition • v1.2</div>
    `;
  const media=container.querySelector('#aboutMedia');
  ABOUT_MEDIA.forEach(entry=>{
    const video=document.createElement('video');
    video.className='about-showcase';video.controls=true;video.playsInline=true;video.preload='none';
    video.setAttribute('aria-label',entry.label||'Видео об игре');
    video.src=assetUrl(entry.path);
    media.appendChild(video);
  });
}

;

/* --- js/ui/settings.js --- */
function openSettingsMenu(){
  releaseDesktopPointerLock();
  if(gameMode === GameMode.PLAYING){ gameMode = GameMode.PAUSED; }
  $('settingsMenu').classList.add('active');
  renderSettingsTab('sound');
  sfx('menu');
}
function closeSettingsMenu(){
  $('settingsMenu').classList.remove('active');
  if(gameMode === GameMode.PAUSED && !$('pauseMenu').classList.contains('active')){
    gameMode = GameMode.PLAYING;
  }
  SaveSystem.save();
}
function renderSettingsTab(tab){
  const c = $('settingsContent');
  document.querySelector('.settings-panel')?.classList.toggle('dev-editor-expanded',tab==='devmap');
  if(tab==='devmap'){
    if(window.devSandboxToolsEnabled&&typeof renderSandboxSettings==='function') renderSandboxSettings();
    return;
  }
  if(tab === 'sound'){
    let trackBtns = '';
    MUSIC_TRACKS.forEach((t, i) => {
      trackBtns += `<div class="track-btn ${i===currentMusicTrack?'active':''}" data-track="${i}">${t.name}</div>`;
    });
    c.innerHTML = `
      <div class="settings-row">
        <div class="sr-label"><b>🔊 ГРОМКОСТЬ SFX</b><span class="val" id="sfxVal">${Math.round(sfxVolume*100)}%</span></div>
        <input type="range" id="sfxSlider" min="0" max="100" value="${Math.round(sfxVolume*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🎵 ГРОМКОСТЬ МУЗЫКИ</b><span class="val" id="musicVal">${Math.round(musicVolume*100)}%</span></div>
        <input type="range" id="musicSlider" min="0" max="100" value="${Math.round(musicVolume*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🎼 МУЗЫКАЛЬНАЯ ТЕМА</b></div>
        <div class="track-picker" id="trackPicker">${trackBtns}</div>
      </div>
    `;
    $('sfxSlider').addEventListener('input', e => {
      sfxVolume = e.target.value / 100;
      $('sfxVal').textContent = e.target.value + '%';
      if(ambientNodes && ambientNodes.gain) ambientNodes.gain.gain.setTargetAtTime(0.13*sfxVolume,audioCtx.currentTime,0.08);
    });
    
    // === ИЗМЕНЕНИЕ: Обновление громкости MP3 ===
    $('musicSlider').addEventListener('input', e => {
      musicVolume = e.target.value / 100;
      $('musicVal').textContent = e.target.value + '%';
      if (musicAudio) musicAudio.volume = musicVolume;
    });
    
    c.querySelectorAll('.track-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.track);
        if (!setMusicTrack(idx)) return;
        c.querySelectorAll('.track-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        sfx('menu');
      });
    });
  } else if(tab === 'screen'){
    c.innerHTML = `
      <div class="settings-row graphics-quality-row">
        <div class="sr-label"><b>🎨 КАЧЕСТВО ГРАФИКИ</b></div>
        <div class="graphics-quality-toggle" role="group" aria-label="Качество графики">
          <button type="button" class="graphics-quality-btn" data-mode="auto">АВТО</button>
          <button type="button" class="graphics-quality-btn" data-mode="low">НИЗКИЕ</button>
          <button type="button" class="graphics-quality-btn" data-mode="medium">СРЕДНИЕ</button>
          <button type="button" class="graphics-quality-btn" data-mode="ultra">УЛЬТРА</button>
        </div>
        <div class="graphics-quality-note" id="graphicsQualityNote"></div>
      </div>
      <div class="settings-row">
        <label class="sr-label" for="fpsCounterCheck">
          <b>📈 СЧЁТЧИК FPS</b>
          <input type="checkbox" id="fpsCounterCheck" class="settings-checkbox-large" ${fpsCounterEnabled?'checked':''}>
        </label>
        <div class="settings-help">Показывает текущую частоту кадров в левом верхнем углу. Значение усредняется примерно за полсекунды.</div>
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🌌 ЯРКОСТЬ НЕБА</b><span class="val" id="skyVal">${Math.round(skyBrightness*100)}%</span></div>
        <input type="range" id="skySlider" min="-100" max="400" value="${Math.round(skyBrightness*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🖥 ЯРКОСТЬ ИГРЫ</b><span class="val" id="gameVal">${Math.round(gameBrightness*100)}%</span></div>
        <input type="range" id="gameSlider" min="-100" max="400" value="${Math.round(gameBrightness*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🔥 СВЕЧЕНИЕ ФАКЕЛОВ</b><span class="val" id="flameGlowVal">${Math.round(flameGlowBoost)}%</span></div>
        <input type="range" id="flameGlowSlider" min="0" max="200" value="${Math.round(flameGlowBoost)}">
        <div class="settings-help">50% — яркость и мерцание обычного фонаря. 0% — без комнатного свечения. 200% — максимальная яркость.</div>
      </div>
      <div class="settings-row settings-tip">
        <div class="sr-label"><b>💡 ПОДСКАЗКА</b></div>
        <div class="settings-tip-copy">Диапазон обеих шкал: −100–400%. По умолчанию небо и игра — 100%. «Небо» управляет фоном, туманом и луной; «Игра» — общим освещением сцены.</div>
      </div>
    `;
    document.querySelectorAll('.graphics-quality-btn').forEach(button=>button.addEventListener('click',()=>{
      setGraphicsMode(button.dataset.mode);
      sfx('menu');
    }));
    updateGraphicsQualityControls();
    $('fpsCounterCheck').addEventListener('change', e => {
      setFPSCounterEnabled(e.target.checked);
      SaveSystem.save();
    });
    $('skySlider').addEventListener('input', e => {
      skyBrightness = e.target.value / 100;
      $('skyVal').textContent = e.target.value + '%';
      applyBrightness();
    });
    $('gameSlider').addEventListener('input', e => {
      gameBrightness = e.target.value / 100;
      $('gameVal').textContent = e.target.value + '%';
      applyBrightness();
    });
    $('flameGlowSlider').addEventListener('input', e => {
      flameGlowBoost = Math.max(0,Math.min(200,Number(e.target.value)||0));
      $('flameGlowVal').textContent = Math.round(flameGlowBoost) + '%';
      SaveSystem.save();
    });
  } else if(tab === 'control'){
    c.innerHTML = `
      <div class="settings-row">
        <label class="sr-label auto-lock-row" for="autoLockOnCheck">
          <b>🎯 ЗАХВАТ ЦЕЛИ АВТОМАТИЧЕСКИ</b>
          <input type="checkbox" id="autoLockOnCheck" aria-label="Захват цели автоматически" ${autoLockOnEnabled?'checked':''}>
        </label>
        <div class="settings-help">При включении ближайший враг в радиусе захвата выбирается автоматически. Нажмите <b>C</b> или кнопку цели, чтобы временно приостановить автозахват; нажмите ещё раз, чтобы возобновить.</div>
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🎥 РАССТОЯНИЕ КАМЕРЫ</b><span class="val" id="cameraDistanceVal">+${Math.round(cameraDistanceOffset)}</span></div>
        <input type="range" id="cameraDistanceSlider" min="0" max="100" step="1" value="${Math.round(cameraDistanceOffset)}" aria-label="Расстояние камеры">
        <div class="settings-help">0 — текущее расстояние камеры. Чем выше значение, тем дальше камера от охотника.</div>
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>🎥 ЧУВСТВИТЕЛЬНОСТЬ КАМЕРЫ</b><span class="val" id="camVal">${Math.round(camSensitivity*100)}%</span></div>
        <input type="range" id="camSlider" min="50" max="200" value="${Math.round(camSensitivity*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>↔ ГОРИЗОНТАЛЬНАЯ ЧУВСТВИТЕЛЬНОСТЬ</b><span class="val" id="horizontalCamVal">${Math.round(horizontalCamSensitivity*100)}%</span></div>
        <input type="range" id="horizontalCamSlider" min="25" max="200" value="${Math.round(horizontalCamSensitivity*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>↕ ВЕРТИКАЛЬНАЯ ЧУВСТВИТЕЛЬНОСТЬ</b><span class="val" id="verticalCamVal">${Math.round(verticalCamSensitivity*100)}%</span></div>
        <input type="range" id="verticalCamSlider" min="25" max="200" value="${Math.round(verticalCamSensitivity*100)}">
      </div>
      <div class="settings-row">
        <div class="sr-label"><b>⬇ ИНВЕРСИЯ Y</b><input type="checkbox" id="invertCheck" class="settings-checkbox-large" ${invertY?'checked':''}></div>
      </div>
      <div class="settings-row">
        <label class="sr-label" for="tutorialStartCheck">
          <b>📖 ПОКАЗЫВАТЬ ТУТОРИАЛ ПРИ СТАРТЕ</b>
          <input type="checkbox" id="tutorialStartCheck" class="settings-checkbox-large" ${window.Tutorial?.isShowOnStart()!==false?'checked':''}>
        </label>
        <div class="settings-help">Туториал запускается при начале охоты, если он ещё не был завершён. Настройка сохраняется на этом устройстве.</div>
        <button type="button" class="dream-action tutorial-repeat-btn" id="tutorialRepeatBtn">ПРОЙТИ ТУТОРИАЛ ЗАНОВО</button>
      </div>
      <div class="settings-row">
        <button type="button" class="coordinate-debug-toggle" id="coordinateDebugToggle" aria-pressed="${window.CoordinateDebug?.isEnabled()?'true':'false'}">
          <span>Режим координат / Разметка стен</span>
          <span class="coordinate-debug-toggle-state">${window.CoordinateDebug?.isEnabled()?'ВКЛЮЧЁН':'ВЫКЛЮЧЕН'}</span>
        </button>
        <div class="settings-help">Координаты игрока и параметры стены/объекта по короткому касанию. Перетаскивайте сцену для обзора. Режим действует только до перезагрузки страницы, не сохраняется и не редактирует локации.</div>
      </div>
    `;
    $('autoLockOnCheck').addEventListener('change', e => {
      autoLockOnEnabled = e.target.checked;
      autoLockOnSuspended = false;
      player.lockedTarget = null;
      SaveSystem.save();
      updateLockOnButton();
    });
    $('cameraDistanceSlider').addEventListener('input', e => {
      cameraDistanceOffset = Math.max(0,Math.min(CAMERA_DISTANCE_OFFSET_MAX,Number(e.target.value)||0));
      $('cameraDistanceVal').textContent = '+' + Math.round(cameraDistanceOffset);
      SaveSystem.save();
    });
    $('camSlider').addEventListener('input', e => {
      camSensitivity = e.target.value / 100;
      $('camVal').textContent = e.target.value + '%';
    });
    $('horizontalCamSlider').addEventListener('input', e => {
      horizontalCamSensitivity = e.target.value / 100;
      $('horizontalCamVal').textContent = e.target.value + '%';
    });
    $('verticalCamSlider').addEventListener('input', e => {
      verticalCamSensitivity = e.target.value / 100;
      $('verticalCamVal').textContent = e.target.value + '%';
    });
    $('invertCheck').addEventListener('change', e => { invertY = e.target.checked; });
    $('tutorialStartCheck').addEventListener('change', e => {
      if(window.Tutorial)Tutorial.setShowOnStart(e.target.checked);
      sfx('menu');
    });
    $('tutorialRepeatBtn').addEventListener('click', () => {
      if(window.Tutorial)Tutorial.resetCompletion();
      notify('ТУТОРИАЛ СБРОШЕН — НАЧНЁТСЯ ПРИ СЛЕДУЮЩЕМ СТАРТЕ');
      sfx('menu');
    });
    $('coordinateDebugToggle').addEventListener('click', e => {
      if(!window.CoordinateDebug)return;
      CoordinateDebug.setEnabled(!CoordinateDebug.isEnabled());
      const enabled=CoordinateDebug.isEnabled();
      e.currentTarget.setAttribute('aria-pressed',enabled?'true':'false');
      e.currentTarget.querySelector('.coordinate-debug-toggle-state').textContent=enabled?'ВКЛЮЧЁН':'ВЫКЛЮЧЕН';
    });
  } else if(tab === 'about'){
    renderAboutProject(c);
  }
}

function updateGraphicsQualityControls(){
  document.querySelectorAll('.graphics-quality-btn').forEach(button=>{
    const selected=button.dataset.mode===graphicsMode;
    button.classList.toggle('active',selected);
    button.setAttribute('aria-pressed',selected?'true':'false');
  });
  const note=$('graphicsQualityNote');
  if(note)note.textContent=graphicsMode==='auto'
    ?'Авто начинает со «Средних» и включает «Низкие», если игра несколько секунд работает медленно.'
    :graphicsMode==='low'
      ?'Самый лёгкий режим: меньше дождя, ниже разрешение, без теней и экранных эффектов.'
      :graphicsMode==='ultra'
        ?'Максимальные эффекты на компьютерах; на телефонах остаётся Bloom без SSAO и используются облегчённые тени.'
        :'Средний режим: Bloom сохранён на компьютерах; на телефонах отключён ради производительности. «Ультра» возвращает свечение.';
}

;

/* --- js/ui/fullscreen.js --- */
function setupFullscreen(){
  const btn = $('btnFullscreen');
  if(!btn) return;
  if(btn._fsSetup) return;
  btn._fsSetup = true;
  const getFsElement = () =>
    document.fullscreenElement || document.webkitFullscreenElement ||
    document.mozFullScreenElement || document.msFullscreenElement || null;
  const isSupported = () => {
    const el = document.documentElement;
    return !!(el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen);
  };
  const toggleFullscreen = (e) => {
    if(e){ e.preventDefault(); e.stopPropagation(); }
    try {
      if(!getFsElement()){
        if(!isSupported()){ if(typeof notify === 'function') notify('⛶ ПОЛНЫЙ ЭКРАН НЕ ПОДДЕРЖИВАЕТСЯ'); return; }
        const el = document.documentElement;
        const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
        const result = req.call(el);
        if(result && result.catch) result.catch(err => console.warn('Fullscreen request failed:', err));
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
        if(exit){ const r = exit.call(document); if(r && r.catch) r.catch(err => console.warn('Exit fullscreen failed:', err)); }
      }
    } catch(err){ console.warn('Fullscreen toggle error:', err); }
  };
  btn.addEventListener('click', toggleFullscreen);
  const updateIcon = () => {
    const isFs = !!getFsElement();
    btn.classList.toggle('active', isFs);
    btn.textContent = isFs ? '⤢' : '⛶';
    btn.title = isFs ? 'Выйти из полноэкранного режима' : 'Полный экран';
  };
  document.addEventListener('fullscreenchange', updateIcon);
  document.addEventListener('webkitfullscreenchange', updateIcon);
  document.addEventListener('mozfullscreenchange', updateIcon);
  document.addEventListener('MSFullscreenChange', updateIcon);
  updateIcon();
}


;

/* --- js/combat/tools.js --- */
function useToolItem(tool){
  if(stairFallAnimation) return;
  if(tool === 'molotov'){
    if(player.tools.molotov <= 0){ notify('НЕТ МОЛОТОВЫХ КОКТЕЙЛЕЙ'); return; }
    player.tools.molotov--; sfx('throw'); spawnMolotov();
  } else if(tool === 'knife'){
    if(player.tools.knife <= 0){ notify('НЕТ НОЖЕЙ'); return; }
    player.tools.knife--; sfx('throw'); spawnKnife();
  } else if(tool === 'firepaper'){
    if(player.tools.firepaper <= 0){ notify('НЕТ ОГНЕННОЙ БУМАГИ'); return; }
    player.tools.firepaper--;
    player.firePaperTimer = 15;
    sfx('firepaper');
    notify('🔥 ОГНЕННАЯ БУМАГА АКТИВИРОВАНА!');
  }
  updateHUD();
}
function spawnMolotov(){
  if(!hunter || !scene) return;
  const geo = new THREE.SphereGeometry(0.2, 8, 8);
  const mat = new THREE.MeshStandardMaterial({color:0x9a4418, emissive:0x551800, emissiveIntensity:0.8});
  const m = new THREE.Mesh(geo, mat);
  const startPos = hunter.position.clone(); startPos.y += 1.5;
  m.position.copy(startPos);
  const target = typeof getNearestEnemyLockOnTarget==='function' ? getNearestEnemyLockOnTarget() : null;
  const targetPos = target?.mesh?.position?.clone();
  let velocity;
  if(targetPos){
    const aimPos=targetPos.clone();
    aimPos.y+=Math.max(0.8,(target.radius||1)*0.5);
    const horizontal=aimPos.clone().sub(startPos); horizontal.y=0;
    const distance=horizontal.length();
    const flightFrames=Math.max(18,Math.min(72,distance/0.62));
    velocity=distance>0.001?horizontal.normalize().multiplyScalar(distance/flightFrames):new THREE.Vector3();
    velocity.y=(aimPos.y-startPos.y+0.5*0.01*flightFrames*flightFrames)/flightFrames;
  }else{
    velocity=new THREE.Vector3(Math.sin(hunter.rotation.y),0.3,Math.cos(hunter.rotation.y)).normalize().multiplyScalar(0.5);
  }
  scene.add(m);
  toolProjectiles.push({mesh:m, velocity, life:2.0, type:'molotov', target});
}
function spawnKnife(){
  if(!hunter || !scene) return;
  const geo = new THREE.ConeGeometry(0.05, 0.3, 4);
  const mat = new THREE.MeshStandardMaterial({color:0xbbbbc0, metalness:0.9, roughness:0.2});
  const m = new THREE.Mesh(geo, mat);
  const startPos = hunter.position.clone(); startPos.y += 1.5;
  m.position.copy(startPos);
  const dir = new THREE.Vector3(Math.sin(hunter.rotation.y), 0, Math.cos(hunter.rotation.y)).normalize();
  m.rotation.x = Math.PI/2; m.rotation.y = hunter.rotation.y;
  scene.add(m);
  toolProjectiles.push({mesh:m, velocity:dir.multiplyScalar(0.8), life:1.5, type:'knife'});
}
function explodeMolotov(pos){
  if(!scene) return;
  sfx('molotov');
  const fireGeo = new THREE.SphereGeometry(3, 16, 16);
  const fireMat = new THREE.MeshBasicMaterial({color:0xdd3300, transparent:true, opacity:0.75});
  const fire = new THREE.Mesh(fireGeo, fireMat);
  fire.position.copy(pos); scene.add(fire);
  const light = new THREE.PointLight(0xdd5522, 5, 10, 2);
  light.position.copy(pos); scene.add(light);
  attackTrails.push({mesh:fire, life:0.8, maxLife:0.8, isFire:true, light});
  player.screenShake = 0.4;
  enemies.forEach(e => {
    const d = e.mesh.position.distanceTo(pos);
    if(d < 3.5){
      e.burning = 3.0;
      e.hp -= 30;
      spawnDmg(e.mesh.position.clone().setY(2), 30, 'heavy');
      if(e.hp <= 0) killEnemy(e);
    }
  });
}

;

/* --- js/combat/actions.js --- */
function cancelMoveStickForAction(){
  if(typeof moveData.cancel==='function') moveData.cancel();
  else { moveData.active=false; moveData.x=0; moveData.y=0; }
  player.sprintTime=0;
}

const TRICK_WEAPON_PROFILES = [
  {
    damage:1.0, range:1.0, resetAfter:1.15,
    moves:[
      {name:'Рубящий удар', damage:0.96, range:0.92, angle:1.0, duration:0.78, activeStart:0.27, activeEnd:0.47, lunge:0.18},
      {name:'Обратный взмах', damage:1.04, range:1.0, angle:1.22, duration:0.82, activeStart:0.28, activeEnd:0.50, lunge:0.24},
      {name:'Тяжёлый завершающий удар', damage:1.22, range:1.08, angle:1.34, duration:0.94, activeStart:0.31, activeEnd:0.54, lunge:0.34}
    ]
  },
  {
    damage:0.95, range:1.1, resetAfter:1.25,
    moves:[
      {name:'Укол пилы-копья', damage:1.0, range:1.04, angle:0.72, duration:0.91, activeStart:0.32, activeEnd:0.52, lunge:0.46},
      {name:'Размашистый взмах', damage:1.08, range:0.98, angle:1.42, duration:0.86, activeStart:0.28, activeEnd:0.51, lunge:0.27},
      {name:'Длинный завершающий укол', damage:1.24, range:1.12, angle:0.66, duration:1.0, activeStart:0.34, activeEnd:0.58, lunge:0.54}
    ]
  }
];
let weaponComboIndex=0, weaponComboLastTime=-Infinity;
function performAttack(chargeDur=0){
  if(window.Tutorial&&!Tutorial.isInputAllowed('attack'))return;
  if(stairFallAnimation || player.isAttacking || player.stamina < 18) return;
  if(player.weaponDurability <= 0){ notify('ОРУЖИЕ СЛОМАНО — ПОЧИНИТЕ В МАСТЕРСКОЙ'); return; }
  const running = moveData.sprinting;
  const isCharged = chargeDur >= 1.5;
  const isHeavy = chargeDur > 0.7 || isCharged;
  const cost = isHeavy ? 40 : 20;
  if(player.stamina < cost) return;
  let attackType = 'normal', dmgMult = 1.0, range = 6.0, angle = Math.PI * 0.50;
  if(isCharged){ attackType = 'charged'; dmgMult = 3.0; range = 7.5; angle = Math.PI * 0.65; }
  else if(player.dodgeBuffer && gameTime - player.lastActionTime < 0.3 && player.lastAction === 'roll'){ attackType = 'roll'; dmgMult = 1.6; range = 6.5; angle = Math.PI * 0.58; }
  else if(player.dodgeBuffer && player.lastAction === 'backstep'){ attackType = 'backstep'; dmgMult = 1.4; range = 6.5; angle = Math.PI * 0.48; }
  else if(running && player.sprintTime > 0.5){ attackType = 'sprint'; dmgMult = 1.6; range = 6.8; }
  else if(isHeavy){ attackType = 'heavy'; dmgMult = 2.8; range = 7.0; angle = Math.PI * 0.62; }
  if(player.transformAttackBuffer > 0){ attackType = 'transform'; dmgMult *= 1.4; range += 0.5; player.transformAttackBuffer = 0; }
  const weaponProfile=TRICK_WEAPON_PROFILES[player.weaponMode]||TRICK_WEAPON_PROFILES[0];
  if(gameTime-weaponComboLastTime>weaponProfile.resetAfter) weaponComboIndex=0;
  const comboIndex=weaponComboIndex%weaponProfile.moves.length;
  const comboMove=weaponProfile.moves[comboIndex];
  weaponComboIndex=(comboIndex+1)%weaponProfile.moves.length;
  weaponComboLastTime=gameTime;
  dmgMult*=weaponProfile.damage*comboMove.damage;
  range*=weaponProfile.range*comboMove.range;
  angle=Math.min(Math.PI*0.95,angle*comboMove.angle);
  const hasMoveHeading=moveData.active&&Math.hypot(moveData.x,moveData.y)>0.16;
  if(!hasMoveHeading && player.lockedTarget && isLockOnTargetActive(player.lockedTarget)){
    const t = player.lockedTarget.mesh?.position||player.lockedTarget;
    hunter.rotation.y = Math.atan2(t.x - hunter.position.x, t.z - hunter.position.z);
  } else if(!hasMoveHeading){
    hunter.rotation.y = Math.atan2(-Math.sin(cameraAngle), -Math.cos(cameraAngle));
  }
  player.attackFacing = hunter.rotation.y;
  player.attackHand=player.attackHand===0?1:0;
  cancelMoveStickForAction();
  player.isAttacking = true; player.attackTime = 0;
  player.stamina -= cost;
  const skillBonus = 1 + player.stats.skl*0.03;
  const strBonus = 1 + player.stats.str*0.03;
  let gemBonus = 1.0;
  player.bloodGems.forEach(gem => { if(gem && gem.id === 'damage') gemBonus += 0.2; });
  player.currentAttack = {
    isHeavy, running, attackType, isCharged,
    weaponMode:player.weaponMode, comboIndex, comboName:comboMove.name,
    duration:comboMove.duration, activeStart:comboMove.activeStart, activeEnd:comboMove.activeEnd,
    lungeStart:0.25, lungeEnd:0.55,
    attackRange: range,
    attackAngle: angle,
    dmgMult: dmgMult * gemBonus * (player.beastMode ? 1.5 : 1) * (player.firePaperTimer > 0 ? 1.3 : 1),
    dmgBonus: player.stats.str*strBonus*0.5 + player.stats.skl*skillBonus*0.5,
    facingAngle:player.attackFacing, attackHand:player.attackHand,
    lungeDistance:attackType==='sprint'?0.78:comboMove.lunge,
    lungeRemaining:attackType==='sprint'?0.78:comboMove.lunge,
    durabilityConsumed: false,
    hitEnemies: new Set(), hitEnv: new Set()
  };
  if(attackType === 'charged') sfx('heavy');
  else if(attackType === 'roll' || attackType === 'heavy') sfx('heavy');
  else sfx('slash');
  spawnAttackTrail();
  if(isHeavy || attackType === 'roll' || attackType === 'sprint' || isCharged) player.screenShake = isCharged ? 0.5 : 0.35;
  if(isCharged) notify('⚡ CHARGED ATTACK! ⚡');
  else if(attackType === 'roll') notify('ROLL ATTACK!');
  else if(attackType === 'backstep') notify('BACKSTEP ATTACK!');
  else if(attackType === 'sprint') notify('SPRINT ATTACK!');
  else if(attackType === 'transform') notify('TRANSFORM ATTACK!');
  else if(attackType === 'heavy') notify('HEAVY SLASH!');
  player.dodgeBuffer = false;
  player.lastAction = 'attack';
  player.lastActionTime = gameTime;
  player.beastCharge = Math.min(100, player.beastCharge + 10);
  updateHUD();
}
function resolveAttackHits(){
  if(!player.currentAttack || !hunter) return;
  const ca = player.currentAttack;
  damageBreakableBarrelsFromMelee(ca);
  damageBreakableBarrier(ca);
  damageChapelMoonBreach(ca);
  damageChapelBossExitBreach(ca);
  breakCathedralRockClusterFromMelee(ca);
  const pAng = ca.facingAngle ?? hunter.rotation.y;
  const weaponBonus = 1 + player.weaponLevel * 0.08;
  const insightBonus = 1 + player.insight * 0.02;
  let critBonus = 1.0;
  player.bloodGems.forEach(gem => { if(gem && gem.id === 'crit') critBonus += 0.5; });
  enemies.slice().forEach(enemy=>{
    if(ca.hitEnemies.has(enemy)||enemy.hp<=0) return;
    if(Math.abs(enemy.mesh.position.y-hunter.position.y)>FLOOR_HEIGHT*0.4) return;
    const dx = enemy.mesh.position.x - hunter.position.x;
    const dz = enemy.mesh.position.z - hunter.position.z;
    const d = Math.sqrt(dx*dx+dz*dz);
    const maxRange = ca.attackRange + enemy.radius;
    if(d > maxRange) return;
    if(d < 0.3) return;
    const ang = Math.atan2(dx, dz);
    let diff = ang - pAng;
    while(diff>Math.PI) diff -= Math.PI*2;
    while(diff<-Math.PI) diff += Math.PI*2;
    if(Math.abs(diff) < ca.attackAngle/2){
      ca.hitEnemies.add(enemy);
      discoverBestiary(enemy.type === 'boss' ? enemy.name : enemy.type);
      const isVisceral = enemy.stunned > 0 && d < 4.0;
      const isRiposte = enemy.stunned > 0;
      const enemyFacing = enemy.mesh.rotation.y;
      let backDiff = ang - (enemyFacing + Math.PI);
      while(backDiff>Math.PI) backDiff -= Math.PI*2;
      while(backDiff<-Math.PI) backDiff += Math.PI*2;
      const isBackstab = Math.abs(backDiff) < Math.PI/3 && !enemy.detected;
      let dmgMult = ca.dmgMult, dmgType = 'normal';
      if(ca.isCharged){ dmgMult *= 1.5; dmgType = 'crit'; sfx('crit'); }
      else if(isVisceral){ dmgMult *= 4 * critBonus; sfx('visceral'); dmgType = 'visceral'; notify('VISCERAL ATTACK!'); }
      else if(isRiposte){ dmgMult *= 3 * critBonus; sfx('crit'); dmgType = 'crit'; }
      else if(isBackstab && ca.isHeavy){ dmgMult *= 5 * critBonus; sfx('visceral'); dmgType = 'visceral'; notify('CHARGED BACKSTAB!'); }
      else if(isBackstab){ dmgMult *= 2.5 * critBonus; sfx('hit'); dmgType = 'backstab'; notify('BACKSTAB!'); }
      else if(ca.isHeavy) { sfx('heavy'); dmgType = 'heavy'; }
      else sfx('hit');
      const dmg = (25 + player.stats.str + player.stats.skl + Math.random()*10) * dmgMult * weaponBonus * insightBonus;
      enemy.hp -= dmg;
      // Прежняя стоимость взмаха списывается только при первом попадании по врагу.
      if(!ca.durabilityConsumed){
        player.weaponDurability = Math.max(0, player.weaponDurability - (ca.isHeavy ? 2 : 1));
        ca.durabilityConsumed = true;
        updateHUD();
      }
      player.comboCount++; player.comboTimer = 2.5; updateCombo();
      if(player.rallyHp > 0) recoverFromRally();
      player.hitStop = isVisceral||isBackstab?0.15:(ca.isHeavy?0.1:0.05);
      player.screenShake = Math.max(player.screenShake, isVisceral?0.5:(ca.isHeavy?0.3:0.1));
      const hitPos = enemy.mesh.position.clone();
      hitPos.y += enemy.type==='boss'?4:1.5;
      spawnDmg(hitPos,dmg,dmgType);
      spawnBlood(hitPos, isVisceral?40:(ca.isHeavy?25:15));
      if(isVisceral||isRiposte) enemy.stunned = 0;
      if(enemy.type==='boss' && !player.seenBosses[enemy.name]){
        player.seenBosses[enemy.name] = true;
        player.insight += 1;
        sfx('insight');
        notify('+1 👁 ПРОНИЦАТЕЛЬНОСТЬ');
        if(player.insight >= 5) unlockAchievement('insight_5');
        updateHUD();
      }
      if(enemy.type==='boss'){
        const pct = (enemy.hp/enemy.maxHp)*100;
        $('bossFill').style.width = pct+'%';
        if(pct<50 && !enemy.phase2){
          enemy.phase2 = true;
          enemy.speed *= 1.5; enemy.cooldown *= 0.7;
          if(enemy.material) enemy.material.emissive.setHex(0x440000);
          sfx('roar'); notify('БОСС В ЯРОСТИ!');
        }
      }
      if(enemy.hp<=0) killEnemy(enemy);
    }
  });
}
function killEnemy(enemy){
  if(!enemy || enemy._defeated) return;
  enemy._defeated=true;
  if(enemy.modelMixer){ enemy.modelMixer.stopAllAction(); enemy.modelMixer.uncacheRoot(enemy.modelRoot||enemy.mesh); }
  if(enemy.hpBar){ scene.remove(enemy.hpBar.bg); scene.remove(enemy.hpBar.fill); }
  scene.remove(enemy.mesh);
  disposeWorldObjectResources(enemy.mesh,collectSharedWorldResources(),{geometries:new Set(),materials:new Set()});
  enemy.modelMixer=null;enemy.modelRoot=null;enemy.modelContainer=null;enemy.proceduralRig=null;
  enemies = enemies.filter(e=>e!==enemy);
  player.echoes += enemy.echoes;
  player.kills++;
  if(player.kills >= 50) unlockAchievement('slayer');
  if(player.kills === 1) unlockAchievement('first_kill');
  if(enemy.type === 'boss'){
    player.bossesKilled++;
    player.insight += 1;
    sfx('insight');
    notify('+1 👁 ПРОНИЦАТЕЛЬНОСТЬ');
    unlockAchievement('first_boss');
    if(window.devSandboxActive){
      if(typeof onDevSandboxBossDefeated==='function')onDevSandboxBossDefeated(enemy);
    } else {
      if(currentLocation===0) campaignProgress.cityBoss=true;
      else if(currentLocation===1) campaignProgress.buildingBoss=true;
      else if(currentLocation===2) campaignProgress.mountainBoss=true;
      else if(currentLocation===3) campaignProgress.castleBoss=true;
      if(stageBossRoutesEnabled&&stageRouteExit){
        if(!campaignProgress.stageBossRoutes)campaignProgress.stageBossRoutes={};
        campaignProgress.stageBossRoutes[currentLocation]={branch:stageRouteBranch,arena:{...stageRouteExit},
          spawn:stageBossSpawnPosition?{x:stageBossSpawnPosition.x,z:stageBossSpawnPosition.z,y:stageBossSpawnPosition.y}:null,defeated:true};
      }
      player.unlockedLocations=Math.max(player.unlockedLocations,Math.min(4,currentLocation+2));
      if(typeof spawnStageBossCampaignExit==='function')spawnStageBossCampaignExit();
    }
    SaveSystem.save();
  }
  const shardChance = enemy.type === 'boss' ? 1.0 : 0.15;
  if(Math.random() < shardChance){
    const shardAmount = enemy.type === 'boss' ? 3 : 1;
    player.bloodShards += shardAmount;
    sfx('shard');
    notify('+'+shardAmount+' 💎 КРОВАВЫЙ ОСКОЛОК');
  }
  updateHUD();
  if(enemy.type==='boss'){ showSpecialMessage('PREY SLAUGHTERED', 3500); sfx('roar'); }
  else notify('ВРАГ УБИТ');
  if(Math.random()<0.3 && enemy.type!=='boss'){
    const vialGain=addVials(1);
    if(vialGain.rejected) notify('СКЛАД ПЕРЕПОЛНЕН — ФЛАКОН НЕ ПРИНЯТ');
    else if(vialGain.stored) notify('+1 ФЛАКОН · НА СКЛАД');
    updateHUD();
  }
  if(player.lockedTarget===enemy){ player.lockedTarget = null; }
  if(enemy.type==='boss'){
    $('bossWrap').classList.remove('show');
    if(!window.devSandboxActive&&currentLocation===LOCATIONS.length-1){
      completionTime=gameTime;
      if(selectedDifficulty==='normal')unlockAchievement('complete_normal');
      else if(selectedDifficulty==='hard')unlockAchievement('complete_hard');
      showCompletionSummary();
    }
    if(!window.devSandboxActive){
      const defeatedLocation=currentLocation;
      setTimeout(()=>{
        if(currentLocation!==defeatedLocation) return;
        notify(currentLocation===LOCATIONS.length-1?'ВЫХОД NG+ ОТКРЫТ У АРЕНЫ':'ИЩИТЕ ВЫХОД У АРЕНЫ БОССА');
      },4000);
    }
  }
  SaveSystem.save();
}
function showCompletionSummary(){
  const overlay=$('completionOverlay');
  if(!overlay)return;
  $('completionDifficulty').textContent=getDifficultyConfig().label;
  $('completionTime').textContent=formatPlayTime(completionTime??gameTime);
  $('completionKills').textContent=player.kills;
  $('completionDeaths').textContent=player.deaths;
  overlay.hidden=false;
}
function hideCompletionSummary(){
  const overlay=$('completionOverlay');
  if(overlay)overlay.hidden=true;
}
function performDodge(){
  if(window.Tutorial&&!Tutorial.isInputAllowed('dodge'))return;
  if(stairFallAnimation||player.isDodging||player.stamina<25) return;
  const moving = moveData.active && (Math.abs(moveData.x)>0.1 || Math.abs(moveData.y)>0.1);
  player.isDodging = true; player.dodgeTime = 0;
  player.stamina -= 25;
  if(player.lockedTarget && moving) player.dodgeType = 'quickstep';
  else if(moving) player.dodgeType = 'roll';
  else player.dodgeType = 'step';
  if(moving){
    const fwd = new THREE.Vector3(-Math.sin(cameraAngle),0,-Math.cos(cameraAngle));
    const right = new THREE.Vector3(Math.cos(cameraAngle),0,-Math.sin(cameraAngle));
    const dirX = right.x*moveData.x + fwd.x*(-moveData.y);
    const dirZ = right.z*moveData.x + fwd.z*(-moveData.y);
    player.dodgeAngle = Math.atan2(dirX,dirZ);
  } else {
    player.dodgeAngle = Math.atan2(Math.sin(cameraAngle+Math.PI),Math.cos(cameraAngle+Math.PI));
  }
  player.invincible = true;
  if(player.dodgeType==='roll') hunter.rotation.y=player.dodgeAngle;
  player.lastAction = player.dodgeType === 'step' ? 'backstep' : 'roll';
  player.lastActionTime = gameTime;
  let perfect = false;
  enemies.forEach(e=>{
    const d = hunter.position.distanceTo(e.mesh.position);
    if(d < e.attackRange + 1 && e.state === 'attack' && e.stateTime < 0.2 && e.stateTime > 0) perfect = true;
  });
  if(perfect){
    perfectDodgeFlash(); sfx('perfect');
    player.timeScale = 0.3;
    notify('PERFECT DODGE!');
    setTimeout(()=>player.timeScale = 1, 500);
    player.stamina = Math.min(player.maxStamina, player.stamina + 15);
    player.beastCharge = Math.min(100, player.beastCharge + 15);
    perfectDodgeCount++;
    if(perfectDodgeCount >= 10) unlockAchievement('perfect_dodge');
  }
  setTimeout(()=>player.invincible = false, player.dodgeType === 'quickstep' ? 500 : 700);
  rollSound();
  updateHUD();
}
// Разрушение вызывается только при подтверждённом ударе или выстреле, не при загрузке мира.
const CATHEDRAL_ROCK_BREAK_POINT=new THREE.Vector3(0,0.6,-24.1);
const CATHEDRAL_ROCK_GROUP_ID=822,CATHEDRAL_ROCK_MESH_ID=824;
function getCathedralRockClusterRoot(){
  const entry=envObjects.find(item=>item.mesh?.userData?.generatedAsset==='cathedral_ground_slice.glb');
  return entry&&entry.mesh;
}
function destroyCathedralRockCluster(){
  const root=getCathedralRockClusterRoot();
  if(!root||root.userData.rockClusterBroken)return false;
  root.updateMatrixWorld(true);
  let exactGroup=null;
  root.traverse(object=>{
    if(object!==root&&object.isGroup&&object.id===CATHEDRAL_ROCK_GROUP_ID&&new THREE.Box3().setFromObject(object).distanceToPoint(CATHEDRAL_ROCK_BREAK_POINT)<=1.5)exactGroup=object;
  });
  const targets=exactGroup?[exactGroup]:[];
  if(!exactGroup)root.traverse(object=>{
    if(!object.isMesh||!object.visible||(!/(rock|stone|boulder)/i.test(object.name||'')&&object.id!==CATHEDRAL_ROCK_MESH_ID))return;
    if(new THREE.Box3().setFromObject(object).distanceToPoint(CATHEDRAL_ROCK_BREAK_POINT)<=1.5)targets.push(object);
  });
  root.userData.rockClusterBroken=true;
  const detached=root.userData.detachedRockMeshes||(root.userData.detachedRockMeshes=[]);
  targets.forEach(object=>{if(object.parent){object.parent.remove(object);detached.push(object);}});
  spawnRockFragments(CATHEDRAL_ROCK_BREAK_POINT,8);
  spawnBlood(CATHEDRAL_ROCK_BREAK_POINT,10,0x68747a);
  sfx('break');
  spawnChest(CATHEDRAL_ROCK_BREAK_POINT.x,CATHEDRAL_ROCK_BREAK_POINT.z,0,{type:'hp',amount:10});
  player.screenShake=Math.max(player.screenShake,0.3);
  notify('КАМНИ РАЗРУШЕНЫ — НАЙДЕН СУНДУК');
  return true;
}
function breakCathedralRockClusterFromPistol(pAng){
  if(gameMode!==GameMode.PLAYING||currentLocation!==2||!scene||!hunter)return false;
  const dx=CATHEDRAL_ROCK_BREAK_POINT.x-hunter.position.x,dz=CATHEDRAL_ROCK_BREAK_POINT.z-hunter.position.z;
  const dy=CATHEDRAL_ROCK_BREAK_POINT.y-(hunter.position.y+0.6),sin=Math.sin(pAng),cos=Math.cos(pAng);
  const along=dx*sin+dz*cos,missX=dx-sin*along,missZ=dz-cos*along;
  if(along<=0||along>22||missX*missX+dy*dy+missZ*missZ>2.25)return false;
  return destroyCathedralRockCluster();
}
function breakCathedralRockClusterFromMelee(attack){
  if(gameMode!==GameMode.PLAYING||currentLocation!==2||!scene||!hunter||!attack?.hitEnv)return false;
  const hitKey='cathedral-rock-cluster';
  if(attack.hitEnv.has(hitKey))return false;
  const dx=CATHEDRAL_ROCK_BREAK_POINT.x-hunter.position.x,dz=CATHEDRAL_ROCK_BREAK_POINT.z-hunter.position.z;
  if(Math.hypot(dx,dz)>attack.attackRange+1.5||Math.abs(hunter.position.y-CATHEDRAL_ROCK_BREAK_POINT.y)>2.5)return false;
  let diff=Math.atan2(dx,dz)-(attack.facingAngle??hunter.rotation.y);
  while(diff>Math.PI)diff-=Math.PI*2;
  while(diff<-Math.PI)diff+=Math.PI*2;
  if(Math.abs(diff)>Math.max(attack.attackAngle/2,0.6))return false;
  attack.hitEnv.add(hitKey);
  return destroyCathedralRockCluster();
}
function performPistolShot(){
  if(gameMode!==GameMode.PLAYING||stairFallAnimation||player.stamina<12) return;
  if(player.bullets <= 0){ sfx('empty'); notify('НЕТ ПАТРОНОВ'); return; }
  player.stamina -= 12; player.bullets--; updateHUD();
  startHunterRigAction('shoot',0.3);
  player.gunRecoil=0.22;
  sfx('gun');
  hunterParts.leftArm.rotation.x = -1.1;
  setTimeout(()=>hunterParts.leftArm.rotation.x = 0,300);
  const pAng = hunter.rotation.y;
  damageBreakableBarrelFromPistol(pAng);
  breakCathedralRockClusterFromPistol(pAng);
  breakStreetCourtRockBarrierFromPistol(pAng);
  if(currentLocation===2 && !campaignProgress.castleChainShot && chainTarget){
    const dx=chainTarget.x-hunter.position.x,dz=chainTarget.z-hunter.position.z,d=Math.hypot(dx,dz);
    let diff=Math.atan2(dx,dz)-pAng;while(diff>Math.PI)diff-=Math.PI*2;while(diff<-Math.PI)diff+=Math.PI*2;
    if(d<24&&Math.abs(diff)<Math.PI/10){campaignProgress.castleChainShot=true;chainTarget.mesh.visible=false;if(chainTarget.gate)chainTarget.gate.visible=false;if(chainTarget.collider){wallColliders=wallColliders.filter(c=>c!==chainTarget.collider);rebuildWallCollisionGrid();}SaveSystem.save();sfx('break');notify('ЦЕПЬ ОБОРВАНА — ВОРОТА ЗАМКА ОТКРЫТЫ');player.screenShake=0.55;}
  }
  const bltBonus = player.stats.blt*0.8;
  enemies.forEach(enemy=>{
    if(Math.abs(enemy.mesh.position.y-hunter.position.y)>FLOOR_HEIGHT*0.4) return;
    const dx = enemy.mesh.position.x - hunter.position.x;
    const dz = enemy.mesh.position.z - hunter.position.z;
    const d = Math.sqrt(dx*dx+dz*dz);
    if(d<22){
      const ang = Math.atan2(dx,dz);
      let diff = ang-pAng;
      while(diff>Math.PI) diff -= Math.PI*2;
      while(diff<-Math.PI) diff += Math.PI*2;
      if(Math.abs(diff)<Math.PI/4){
        const timeSinceAttackStart = gameTime - enemy.lastAttackStartTime;
        const isParryWindow = enemy.canParry && enemy.state === 'attack'
          && timeSinceAttackStart >= 0 && timeSinceAttackStart < enemy.attackWindup;
        if(isParryWindow){
          enemy.stunned = 3.5;
          enemy._dealt = false;
          enemy.state = 'chase';
          enemy.stateTime = 0;
          enemy.lastAttackStartTime = -Infinity;
          enemy.lastAttack = gameTime;
          sfx('parry');
          notify('PARRY! VISCERAL ATTACK READY!');
          spawnDmg(enemy.mesh.position.clone().setY(enemy.mesh.position.y+(enemy.type==='boss'?4:1.5)), 0, 'crit');
          spawnParryIndicator(enemy);
          parryCount++;
          if(parryCount >= 10) unlockAchievement('parry_king');
          SaveSystem.save();
          return;
        }
        const dmg = 16+bltBonus+Math.random()*8;
        enemy.hp -= dmg;
        spawnDmg(enemy.mesh.position.clone().setY(enemy.mesh.position.y+(enemy.type==='boss'?4:1.5)),dmg,'normal');
        if(!enemy.detected){
          enemy.detected = true;
          if(enemy.type==='boss'){ $('bossWrap').classList.add('show'); $('bossName').textContent = enemy.name; }
        }
        if(enemy.type==='boss') $('bossFill').style.width = (enemy.hp/enemy.maxHp*100)+'%';
        if(enemy.hp<=0) killEnemy(enemy);
      }
    }
  });
}
function performTransform(){
  if(player.isAttacking){ player.transformAttackBuffer = 1.0; return; }
  if(player.isDodging) return;
  player.weaponMode = 1-player.weaponMode;
  weaponComboIndex=0;
  weaponComboLastTime=-Infinity;
  sfx('transform');
  const blade = hunterParts.weaponBlade;
  if(!blade) return;
  if(player.weaponMode===1){
    blade.geometry.dispose();
    blade.geometry = new THREE.BoxGeometry(0.1,1.6,0.06);
    blade.position.y = 1.15;
    $('btnTransform').classList.add('active');
    notify('ПИЛА-КОПЬЁ');
  } else {
    blade.geometry.dispose();
    blade.geometry = new THREE.BoxGeometry(0.22,1.2,0.07);
    blade.position.y = 0.95;
    $('btnTransform').classList.remove('active');
    notify('ПИЛА-ТЕСАК');
  }
}
function useVial(){
  if(player.vials<=0){ notify('НЕТ ЗЕЛИЙ'); return; }
  if(player.hp>=player.maxHp){ notify('ЗДОРОВЬЕ ПОЛНОЕ'); return; }
  player.vials--;
  startHunterRigAction('heal',0.6);
  player.hp = Math.min(player.maxHp,player.hp+45);
  updateHUD();
  sfx('vial'); notify('ЗЕЛЬЕ ИСПОЛЬЗОВАНО');
  spawnDmg(hunter.position.clone().setY(hunter.position.y+2),45,'heal');
}

;

/* --- js/combat/targeting.js --- */
function getNearestEnemyLockOnTarget(){
  if(!hunter)return null;
  let nearest=null,nearD=25;
  enemies.forEach(e=>{
    if(!e||!e.mesh||Math.abs(e.mesh.position.y-hunter.position.y)>FLOOR_HEIGHT*0.4) return;
    const d=hunter.position.distanceTo(e.mesh.position);
    if(d<nearD){nearD=d;nearest=e;}
  });
  return nearest;
}
function getNearestLockOnTarget(){
  const enemy=getNearestEnemyLockOnTarget();
  if(enemy)return enemy;
  return typeof getNearestBreakableBarrel==='function'?getNearestBreakableBarrel():null;
}
function isLockOnTargetActive(target){
  if(!target)return false;
  if(enemies.includes(target))return true;
  return typeof breakableBarrels!=='undefined'&&breakableBarrels.includes(target)&&!target.broken&&!getNearestEnemyLockOnTarget();
}
let targetLockIndicator=null;
function hideTargetLockIndicator(){
  if(targetLockIndicator){
    if(scene) scene.remove(targetLockIndicator);
    targetLockIndicator.geometry?.dispose();
    targetLockIndicator.material?.dispose();
  }
  targetLockIndicator=null;
}
function updateTargetLockIndicator(){
  const target=player?.lockedTarget;
  const targetMesh=target?.mesh;
  if(gameMode!==GameMode.PLAYING||!scene||!target||!targetMesh||!isLockOnTargetActive(target)){
    hideTargetLockIndicator();
    return;
  }
  if(!targetLockIndicator){
    const geometry=new THREE.RingGeometry(0.62,0.82,32);
    const material=new THREE.MeshBasicMaterial({color:0xd21f24,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false});
    targetLockIndicator=new THREE.Mesh(geometry,material);
    targetLockIndicator.rotation.x=-Math.PI/2;
    targetLockIndicator.renderOrder=20;
    scene.add(targetLockIndicator);
  }
  targetLockIndicator.position.set(targetMesh.position.x,targetMesh.position.y+0.06,targetMesh.position.z);
  targetLockIndicator.material.color.setHex(player.isCharging?0xffb000:0xd21f24);
  const pulse=1+Math.sin(Date.now()*0.008)*0.08;
  targetLockIndicator.scale.set(pulse,pulse,1);
  targetLockIndicator.rotation.z+=0.015;
}
function updateLockOnButton(){
  const button=$('btnLockOn');
  if(!button) return;
  if(gameMode!==GameMode.PLAYING||!hunter){
    hideTargetLockIndicator();
    button.classList.remove('is-visible','target-available','locked','auto-suspended');
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label','Захват цели');
    button.title='Захват цели';
    return;
  }
  const target=player.lockedTarget;
  const targetPosition=target?.mesh?.position||target;
  const targetInRange=!!(target&&targetPosition&&isLockOnTargetActive(target)&&
    Math.abs((target.mesh?.position?.y??target.floorY)-hunter.position.y)<=FLOOR_HEIGHT*0.4&&
    Math.hypot(targetPosition.x-hunter.position.x,targetPosition.z-hunter.position.z)<25);
  if(target&&!targetInRange) player.lockedTarget=null;
  if(autoLockOnEnabled&&!autoLockOnSuspended&&!player.lockedTarget){
    player.lockedTarget=getNearestLockOnTarget();
  }
  updateTargetLockIndicator();
  const hasTarget=!!getNearestLockOnTarget();
  const locked=!!player.lockedTarget;
  const autoSuspended=autoLockOnEnabled&&autoLockOnSuspended;
  button.classList.toggle('target-available',hasTarget);
  button.classList.toggle('locked',locked);
  button.classList.toggle('auto-suspended',autoSuspended);
  button.classList.toggle('is-visible',hasTarget||locked||autoSuspended);
  button.setAttribute('aria-pressed',autoLockOnEnabled?(autoSuspended?'true':'false'):(locked?'true':'false'));
  const buttonLabel=autoLockOnEnabled
    ?(autoSuspended?'Возобновить автозахват цели':'Приостановить автозахват цели')
    :(locked?'Снять захват цели':'Захват цели');
  button.setAttribute('aria-label',buttonLabel);
  button.title=buttonLabel;
}
function toggleLockOn(){
  if(autoLockOnEnabled){
    autoLockOnSuspended=!autoLockOnSuspended;
    if(autoLockOnSuspended) player.lockedTarget=null;
    notify(autoLockOnSuspended?'🎯 АВТОЗАХВАТ ПРИОСТАНОВЛЕН':'🎯 АВТОЗАХВАТ ВОЗОБНОВЛЁН');
    updateLockOnButton();
    return;
  }
  if(player.lockedTarget){
    player.lockedTarget = null;
    notify('🎯 ЗАХВАТ СНЯТ');
    updateLockOnButton();
    return;
  }
  const nearest=getNearestLockOnTarget();
  if(nearest){
    player.lockedTarget = nearest;
    hunter.rotation.y = Math.atan2(nearest.mesh.position.x-hunter.position.x, nearest.mesh.position.z-hunter.position.z);
    notify('🎯 ЗАХВАТ ЦЕЛИ');
    sfx('alert');
  } else {
    notify('НЕТ ЦЕЛЕЙ ПОБЛИЗОСТИ');
  }
  updateLockOnButton();
}

;

/* --- js/ui/world-prompts.js --- */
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


;

/* --- js/dev/level-sandbox.js --- */
/* ========================================================================
   DEV MAP SANDBOX — отдельный адаптер MAP.html -> игровая сцена.
   Не изменяет сюжетный формат/прогресс; вход доступен из меню настроек.
   ======================================================================== */
(function(){
  const EDITOR_KEY='bb-map-editor-v1';
  const EDITOR_SLOT_KEY_PREFIX='bb-map-editor-slot-v1-P';
  const DEV_PROGRESS_KEY='bb-dev-room-progress-v1';
  const DEV_PASSWORD_SALT='211703a384db442cc3ae07e513dd683f';
  const DEV_PASSWORD_HASH='eee1efed0f8fdf2dc32c6ae5c80754fc115150d32de836889e11535d10a13ac2';
  const DEV_PASSWORD_ITERATIONS=150000,DEV_MAX_PASSWORD_ATTEMPTS=3;
  const ROOM_SIZE=18, ROOM_STEP=26, WALL_HEIGHT=6.8, WALL_THICKNESS=0.72, DOOR_WIDTH=5.4;
  const CANONICAL_ROOM_SIZE=54, CANONICAL_DOOR_WIDTH=6;
  const DEV_MAX_ACTIVE_ENEMIES=24;
  const LEVEL_Y=[0,17,34,51,68];
  const VALID_KINDS=new Set(['room','start','lantern','lift','rope','boss','secret','secret-dead','dead','shortcut']);
  const FLOOR_INDEX={base:0,f1:1,f2:2,f3:3,f4:4};
  const GROUPS=[
    {location:0,name:'Локация 1',floorIds:['base','f1']},
    {location:1,name:'Локация 2',floorIds:['f2'],wingIds:['wing2']},
    {location:2,name:'Локация 3',floorIds:['f3'],wingIds:['wing3']},
    {location:3,name:'Локация 4',floorIds:['f4'],wingIds:['wing4a','wing4b']}
  ];
  let toolsEnabled=false,devAuthenticatedThisPage=false,devPasswordAttempts=0,devPasswordLocked=false,devPasswordVerificationPending=false;
  let editorData=null,gameData=null,sourceLabel='',statusMessage='Карта не загружена.',applyInProgress=false,selectedEditorSlot=1;
  let mapRuntime=null,snapshot=null,unlockedFloor=1,lastSpawnCheck=0;
  let devEventReportRevision=0,devEventReportCache={runtime:null,revision:-1,text:''};
  function invalidateDevEventReport(){devEventReportRevision++;}
  let devMaterials=new Map(),devSharedBoxGeometry=null,devSharedFloorGeometry=null;
  window.devSandboxActive=false;
  window.devSandboxToolsEnabled=toolsEnabled;

  function cloneJSON(value){return JSON.parse(JSON.stringify(value));}
  function devMapSignature(data){
    const rooms=(data.rooms||[]).map(room=>[room.id,room.kind,room.areaId,room.enemies,room.items]).sort((a,b)=>a[0].localeCompare(b[0]));
    const links=(data.connections||[]).map(edge=>[edge.from,edge.to,edge.type,!!edge.oneWay]).sort((a,b)=>(a[0]+'\u0000'+a[1]).localeCompare(b[0]+'\u0000'+b[1]));
    const text=JSON.stringify({rooms,links});let hash=2166136261;
    for(let i=0;i<text.length;i++){hash^=text.charCodeAt(i);hash=Math.imul(hash,16777619);}
    return (hash>>>0).toString(16);
  }
  function readDevProgress(signature){
    try{
      const raw=localStorage.getItem(DEV_PROGRESS_KEY);if(!raw)return {};
      const saved=JSON.parse(raw);return saved&&saved.version===1&&saved.signature===signature&&plainObject(saved.rooms)?saved.rooms:{};
    }catch(error){console.warn('[BB dev map] Не удалось прочитать прогресс комнат:',error);return {};}
  }
  function saveDevProgress(){
    if(!window.devSandboxActive||!mapRuntime?.loaded)return;
    const rooms={};mapRuntime.nodes.forEach(room=>{if(room.encounter?.cleared)rooms[room.id]={cleared:true};});
    try{localStorage.setItem(DEV_PROGRESS_KEY,JSON.stringify({version:1,signature:mapRuntime.signature,rooms,savedAt:Date.now()}));}
    catch(error){console.warn('[BB dev map] Не удалось сохранить прогресс комнат:',error);}
  }
  function clearDevRoomProgress(){
    try{
      localStorage.removeItem(DEV_PROGRESS_KEY);
      statusMessage='Прогресс зачистки комнат удалён. Нажмите «Применить», чтобы начать встречи заново.';
      if(typeof notify==='function')notify('ПРОГРЕСС ЗАЧИСТКИ КОМНАТ СБРОШЕН');
      const status=$('devMapStatus');if(status)status.textContent=statusMessage+(sourceLabel?' Источник: '+sourceLabel+'.':'');
      return true;
    }catch(error){
      statusMessage='Не удалось удалить прогресс комнат: '+error.message;
      const status=$('devMapStatus');if(status)status.textContent=statusMessage;
      return false;
    }
  }
  function resetDevEventProgress(){
    if(!window.devSandboxActive||!mapRuntime?.loaded||!gameData){
      statusMessage='Сначала запустите редакторскую карту в dev-режиме.';
      const status=$('devMapStatus');if(status)status.textContent=statusMessage;
      return false;
    }
    try{
      localStorage.removeItem(DEV_PROGRESS_KEY);
      buildLevelFromJSON(gameData);
      statusMessage='События dev-карты сброшены: рычаги, двери, лифты, shortcut и prerequisites готовы к повторной проверке.';
      const status=$('devMapStatus');if(status)status.textContent=statusMessage+(sourceLabel?' Источник: '+sourceLabel+'.':'');
      if(typeof notify==='function')notify('СОБЫТИЯ DEV СБРОШЕНЫ · КАРТА ПЕРЕЗАПУЩЕНА');
      return true;
    }catch(error){
      statusMessage='Не удалось сбросить события dev-карты: '+error.message;
      const status=$('devMapStatus');if(status)status.textContent=statusMessage;
      return false;
    }
  }
  function plainObject(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
  function validateEditorMap(input){
    if(!plainObject(input)||input.version!==1||!Array.isArray(input.floors)||!Array.isArray(input.wings))throw new Error('Ожидается JSON редактора MAP версии 1 с массивами floors и wings.');
    if(input.floors.length>12||input.wings.length>12)throw new Error('Слишком много этажей или внешних крыльев.');
    const ids=new Set();let total=0;
    const groups=[...input.floors,...input.wings];
    groups.forEach(group=>{
      if(!plainObject(group)||typeof group.id!=='string'||!group.id||!Array.isArray(group.rooms)||!Array.isArray(group.edges))throw new Error('У этажа/крыла отсутствуют id, rooms или edges.');
      if(group.rooms.length>80)throw new Error('В одной области больше 80 комнат.');
      const local=new Set();
      group.rooms.forEach(room=>{
        total++;
        if(!plainObject(room)||typeof room.id!=='string'||!room.id||typeof room.name!=='string')throw new Error('Некорректное описание комнаты.');
        if(ids.has(room.id)||local.has(room.id))throw new Error('Повторяется ID комнаты: '+room.id);
        if(!Number.isFinite(room.c)||!Number.isFinite(room.r)||Math.abs(room.c)>20||Math.abs(room.r)>20)throw new Error('Координаты c/r должны быть числами в диапазоне −20…20.');
        if(!VALID_KINDS.has(room.kind||'room'))throw new Error('Неизвестный тип комнаты: '+String(room.kind));
        if(String(room.name).length>80||String(room.enemies||'').length>240||String(room.items||'').length>240)throw new Error('Слишком длинное текстовое поле комнаты.');
        if(room.objects!==undefined){
          if(!Array.isArray(room.objects)||room.objects.length>128)throw new Error('В комнате должно быть от 0 до 128 объектов.');
          room.objects.forEach(object=>{
            if(!plainObject(object)||typeof object.type!=='string'||object.type.length>40)throw new Error('Некорректный объект level design.');
            for(const key of ['x','y','z','rotation'])if(object[key]!==undefined&&(!Number.isFinite(object[key])||Math.abs(object[key])>500))throw new Error('Координата объекта вне диапазона.');
            for(const key of ['targetObjectIds','requiresObjectIds','requiresAnyObjectIds'])if(object[key]!==undefined&&(!Array.isArray(object[key])||object[key].length>16||object[key].some(value=>typeof value!=='string')))throw new Error('Список связей объекта имеет неверный формат.');
            if(object.requiresAnyCount!==undefined&&(!Number.isInteger(Number(object.requiresAnyCount))||Number(object.requiresAnyCount)<1||Number(object.requiresAnyCount)>16||(!Array.isArray(object.requiresAnyObjectIds)||Number(object.requiresAnyCount)>object.requiresAnyObjectIds.length)))throw new Error('Количество альтернативных prerequisites имеет неверный формат.');
            const scale=object.scale||{};
            for(const key of ['x','y','z'])if(scale[key]!==undefined&&(!Number.isFinite(scale[key])||scale[key]<=0||scale[key]>20))throw new Error('Масштаб объекта должен быть в диапазоне 0.05…20.');
          });
        }
        if(room.grid!==undefined){
          if(!Array.isArray(room.grid)||room.grid.length!==9||room.grid.some(row=>!Array.isArray(row)||row.length!==9||row.some(cell=>cell!==0&&cell!==1)))throw new Error('Сетка комнаты должна быть массивом 9×9 из нулей и единиц.');
          if(room.doors!==undefined&&(!plainObject(room.doors)||['north','east','south','west'].some(side=>room.doors[side]!==undefined&&typeof room.doors[side]!=='boolean')))throw new Error('Проёмы комнаты имеют неверный формат.');
          if(room.doorCells!==undefined&&(!plainObject(room.doorCells)||['north','east','south','west'].some(side=>room.doorCells[side]!==undefined&&(!Array.isArray(room.doorCells[side])||room.doorCells[side].some(index=>!Number.isInteger(index)||index<0||index>8)))))throw new Error('Точные клетки дверных проёмов имеют неверный формат.');
        }
        ids.add(room.id);local.add(room.id);
      });
      if(group.edges.length>400)throw new Error('Слишком много связей в области.');
      group.edges.forEach(edge=>{if(!Array.isArray(edge)||edge.length!==2||!local.has(edge[0])||!local.has(edge[1])||edge[0]===edge[1])throw new Error('Связь ссылается на отсутствующую комнату.');});
      if(group.shortcuts!==undefined){
        if(!Array.isArray(group.shortcuts))throw new Error('Поле shortcuts должно быть массивом.');
        group.shortcuts.forEach(edge=>{if(!Array.isArray(edge)||edge.length!==2||!local.has(edge[0])||!local.has(edge[1]))throw new Error('Шорткат ссылается на отсутствующую комнату.');});
      }
    });
    if(total<1||total>320)throw new Error('Количество комнат должно быть от 1 до 320.');
    return true;
  }
  function edgeKey(a,b){return a+'\u0000'+b;}
  function parseHexColor(value,fallback){
    if(typeof value!=='string'||!/^#[0-9a-f]{6}$/i.test(value))return fallback;
    return parseInt(value.slice(1),16);
  }
  function toGameJSON(source){
    validateEditorMap(source);
    const canonical=source.sourceLayout==='spider-castle-canonical';
    const floors=new Map(source.floors.map(f=>[f.id,f]));
    const wings=new Map(source.wings.map(w=>[w.id,w]));
    const groups=[];
    source.floors.forEach(f=>{
      const floorIndex=FLOOR_INDEX[f.id];
      if(floorIndex===undefined)return;
      groups.push({id:f.id,title:f.title||f.id,stage:f.stage||floorIndex,stageIndex:floorIndex,location:floorIndex<2?0:floorIndex-1,baseX:floorIndex*24,baseZ:0,color:parseHexColor(f.color,0x39434a),rooms:f.rooms,edges:f.edges,shortcuts:[]});
    });
    source.wings.forEach(w=>{
      const stage=Number(w.stage),floorIndex=Math.max(1,Math.min(4,Number.isFinite(stage)?stage:1));
      const isEast=w.shape!=='west';
      groups.push({id:w.id,title:w.title||w.id,stage:w.stage||floorIndex,stageIndex:floorIndex,location:floorIndex-1,
        baseX:(floorIndex===4?floorIndex*24:floorIndex*24)+(isEast?74:-74),baseZ:0,
        mirror:w.shape==='west',color:parseHexColor(w.color,0x554866),rooms:w.rooms,edges:w.edges,shortcuts:w.shortcuts||[]});
    });
    const rooms=[];const byId=new Map();
    groups.forEach(group=>group.rooms.forEach(room=>{
      const mirroredC=group.mirror?2-room.c:room.c;
      let x,z;
      if(group.id.startsWith('wing')){
        const east=group.baseX>(group.stageIndex*24);
        const local=east?58+room.c*ROOM_STEP:-58-(2-room.c)*ROOM_STEP;
        x=group.stageIndex*24+local;z=(room.r-1)*ROOM_STEP;
      }else{x=group.baseX+(mirroredC-1)*ROOM_STEP;z=(room.r-1)*ROOM_STEP;}
      const node={id:room.id,name:room.name,kind:room.kind||'room',enemies:room.enemies||'',items:room.items||'',grid:Array.isArray(room.grid)?room.grid.map(row=>row.slice()):null,doors:{north:!!room.doors?.north,east:!!room.doors?.east,south:!!room.doors?.south,west:!!room.doors?.west},objects:(room.objects||[]).map((object,index)=>({
          id:object.id||room.id+'-object-'+index,type:String(object.type||'decoration'),name:String(object.name||object.type||'Объект'),
          x:Number.isFinite(object.x)?object.x:0,y:Number.isFinite(object.y)?object.y:0,z:Number.isFinite(object.z)?object.z:0,
          rotation:Number.isFinite(object.rotation)?object.rotation:0,
          scale:{x:Number.isFinite(object.scale?.x)?object.scale.x:1,y:Number.isFinite(object.scale?.y)?object.scale.y:1,z:Number.isFinite(object.scale?.z)?object.scale.z:1},
          variant:String(object.variant||'default'),targetObjectId:String(object.targetObjectId||''),targetObjectIds:Array.isArray(object.targetObjectIds)?object.targetObjectIds.filter(targetId=>typeof targetId==='string').map(targetId=>targetId.trim()).filter(Boolean):[],requiresObjectIds:Array.isArray(object.requiresObjectIds)?object.requiresObjectIds.filter(requiredId=>typeof requiredId==='string').map(requiredId=>requiredId.trim()).filter(Boolean):[],requiresAnyObjectIds:Array.isArray(object.requiresAnyObjectIds)?object.requiresAnyObjectIds.filter(requiredId=>typeof requiredId==='string').map(requiredId=>requiredId.trim()).filter(Boolean):[],requiresAnyCount:Math.max(1,Math.floor(Number(object.requiresAnyCount)||1)),enemyType:String(object.enemyType||''),amount:Math.max(1,Math.floor(Number(object.amount)||1)),collidable:!!object.collidable,enabled:object.enabled!==false,
          run:Number.isFinite(object.run)?object.run:28,width:Number.isFinite(object.width)?object.width:4.8,lowerY:Number.isFinite(object.lowerY)?object.lowerY:0,upperY:Number.isFinite(object.upperY)?object.upperY:17,axis:String(object.axis||'z'),locked:object.locked!==false,opensFrom:String(object.opensFrom||''),fromRoomId:String(object.fromRoomId||''),toRoomId:String(object.toRoomId||'')
        })),
        roomSize:canonical?CANONICAL_ROOM_SIZE:ROOM_SIZE,doorWidth:canonical?CANONICAL_DOOR_WIDTH:DOOR_WIDTH,wallHeight:canonical?10.5:WALL_HEIGHT,
        x:canonical?-135+room.c*CANONICAL_ROOM_SIZE+CANONICAL_ROOM_SIZE/2:x,
        z:canonical?-54+room.r*CANONICAL_ROOM_SIZE+CANONICAL_ROOM_SIZE/2:z,
        y:canonical?(group.stageIndex<2?[0,17][group.stageIndex]:LEVEL_Y[group.stageIndex]):LEVEL_Y[group.stageIndex],
        floorIndex:group.stageIndex,location:group.location,areaId:group.id,color:group.color,
        doorCells:room.doorCells&&typeof room.doorCells==='object'?{north:Array.isArray(room.doorCells.north)?room.doorCells.north.slice():[],east:Array.isArray(room.doorCells.east)?room.doorCells.east.slice():[],south:Array.isArray(room.doorCells.south)?room.doorCells.south.slice():[],west:Array.isArray(room.doorCells.west)?room.doorCells.west.slice():[]}:null,
        sourceRoom:room,connections:[],isShortcut:(room.kind||'')==='shortcut'};
      rooms.push(node);byId.set(node.id,node);
    }));
    if(!rooms.length)throw new Error('В JSON нет комнат на поддерживаемых этажах base/f1–f4 и wing2/wing3/wing4a/wing4b.');
    const connections=[],shortcuts=[];
    groups.forEach(group=>{
      const shortcutSet=new Set((group.shortcuts||[]).map(e=>edgeKey(e[0],e[1])));
      (group.edges||[]).forEach(edge=>{
        const a=byId.get(edge[0]),b=byId.get(edge[1]);if(!a||!b)return;
        const isShortcut=shortcutSet.has(edgeKey(edge[0],edge[1]))||shortcutSet.has(edgeKey(edge[1],edge[0]));
        const connection={from:a.id,to:b.id,type:isShortcut?'shortcut':'corridor',oneWay:isShortcut};
        connections.push(connection);a.connections.push({target:b.id,type:connection.type,oneWay:isShortcut});
        if(!isShortcut){b.connections.push({target:a.id,type:'corridor',oneWay:false});}
        else shortcuts.push(connection);
      });
    });
    // Внешние крылья присоединяются к ближайшей входной комнате соответствующего этажа.
    source.wings.forEach(w=>{
      const wingGroup=groups.find(g=>g.id===w.id),mainId=({wing2:'f2',wing3:'f3',wing4a:'f4',wing4b:'f4'})[w.id];
      const main=floors.get(mainId),mainRooms=main&&main.rooms||[];
      const entryWing=(w.rooms||[]).find(r=>/выход|порог|склон/i.test(r.name))||(w.rooms||[])[0];
      const entryWingNode=entryWing&&byId.get(entryWing.id);
      const entryMainNode=entryWingNode?mainRooms.map(r=>byId.get(r.id)).filter(Boolean).sort((a,b)=>
        Math.hypot(a.x-entryWingNode.x,a.z-entryWingNode.z)-Math.hypot(b.x-entryWingNode.x,b.z-entryWingNode.z))[0]:null;
      if(entryWingNode&&entryMainNode&&wingGroup){
        const edge={from:entryMainNode.id,to:entryWingNode.id,type:'corridor',oneWay:false};connections.push(edge);
        const a=byId.get(edge.from),b=byId.get(edge.to);if(a&&b){a.connections.push({target:b.id,type:'corridor',oneWay:false});b.connections.push({target:a.id,type:'corridor',oneWay:false});}
      }
    });
    // Лифт и верёвочная лестница соединяют соответствующие соседние этажи обеими сторонами.
    for(let i=0;i<4;i++){
      const lowId=['base','f1','f2','f3'][i],highId=['f1','f2','f3','f4'][i+0];
      ['lift','rope'].forEach(kind=>{
        const low=(floors.get(lowId)?.rooms||[]).find(r=>r.kind===kind);
        const high=(floors.get(highId)?.rooms||[]).find(r=>r.kind===kind);
        if(low&&high&&byId.has(low.id)&&byId.has(high.id)){
          const edge={from:low.id,to:high.id,type:kind,oneWay:false};connections.push(edge);
          byId.get(low.id).connections.push({target:high.id,type:kind,oneWay:false});byId.get(high.id).connections.push({target:low.id,type:kind,oneWay:false});
        }
      });
    }
    // Финальная арена — отдельное расширение за пределами 4-го этажа.
    // Выбираем свободное направление, чтобы редакторские комнаты не перекрывались.
    const fourthBoss=rooms.find(room=>room.floorIndex===4&&room.kind==='boss'&&room.areaId==='f4');
    if(fourthBoss&&!rooms.some(room=>room.areaId==='final'&&room.kind==='boss')){
      const clearance=ROOM_SIZE/2+DOOR_WIDTH/2;
      const directions=[{x:0,z:1},{x:1,z:0},{x:-1,z:0},{x:0,z:-1}];
      const routeIsClear=(from,to,ignored)=>{
        const horizontal=Math.abs(to.x-from.x)>0.1;
        return !rooms.some(room=>room.floorIndex===4&&!ignored.has(room.id)&&(
          horizontal
            ?Math.abs(room.z-from.z)<clearance&&Math.max(Math.min(from.x,to.x),room.x-clearance)<Math.min(Math.max(from.x,to.x),room.x+clearance)
            :Math.abs(room.x-from.x)<clearance&&Math.max(Math.min(from.z,to.z),room.z-clearance)<Math.min(Math.max(from.z,to.z),room.z+clearance)
        ));
      };
      let placement=null;
      for(const direction of directions){
        for(let step=2;step<=8&&!placement;step++){
          const entry={x:fourthBoss.x+direction.x*ROOM_STEP*step,z:fourthBoss.z+direction.z*ROOM_STEP*step};
          const boss={x:entry.x+direction.x*ROOM_STEP,z:entry.z+direction.z*ROOM_STEP};
          const occupied=rooms.some(room=>room.floorIndex===4&&([entry,boss].some(point=>Math.hypot(room.x-point.x,room.z-point.z)<ROOM_SIZE-0.5)));
          if(!occupied&&routeIsClear(fourthBoss,entry,new Set([fourthBoss.id]))&&routeIsClear(entry,boss,new Set()))placement={entry,boss};
        }
        if(placement)break;
      }
      if(!placement)throw new Error('Не удалось выделить свободную расширенную арену после 4-го этажа. Освободите место рядом с боссом этажа 4.');
      const syntheticId=base=>{let id=base,suffix=1;while(byId.has(id))id=base+'-'+suffix++;return id;};
      const finalEntry={id:syntheticId('dev-final-entry'),name:'Порог финальной арены',kind:'room',enemies:'—',items:'—',x:placement.entry.x,z:placement.entry.z,y:fourthBoss.y,floorIndex:4,location:fourthBoss.location,areaId:'final',color:0x66514a,connections:[],isSynthetic:true};
      const finalBoss={id:syntheticId('dev-final-boss'),name:'Финальный босс · Лунное Присутствие',kind:'boss',enemies:'ФИНАЛЬНЫЙ БОСС',items:'Победа запускает новую охоту в песочнице',x:placement.boss.x,z:placement.boss.z,y:fourthBoss.y,floorIndex:4,location:fourthBoss.location,areaId:'final',color:0x8b5146,connections:[],isSynthetic:true};
      rooms.push(finalEntry,finalBoss);byId.set(finalEntry.id,finalEntry);byId.set(finalBoss.id,finalBoss);
      const arenaLink={from:fourthBoss.id,to:finalEntry.id,type:'corridor',oneWay:false};
      const bossLink={from:finalEntry.id,to:finalBoss.id,type:'corridor',oneWay:false};
      [arenaLink,bossLink].forEach(edge=>{connections.push(edge);const a=byId.get(edge.from),b=byId.get(edge.to);a.connections.push({target:b.id,type:'corridor',oneWay:false});b.connections.push({target:a.id,type:'corridor',oneWay:false});});
    }
    const locations=GROUPS.map(g=>({id:g.location,name:g.name,floors:g.floorIds.slice(),wings:(g.wingIds||[]).slice()}));
    return {version:1,source:'tools/level-editor/index.html',locations,rooms,connections,shortcuts,levelY:LEVEL_Y.slice()};
  }
  async function loadEditorMap(){
    let stored=null,storageError='';
    try{stored=localStorage.getItem(EDITOR_KEY);}catch(error){storageError=error.message;}
    if(stored){
      try{const parsed=JSON.parse(stored);validateEditorMap(parsed);editorData=parsed;sourceLabel='localStorage · '+EDITOR_KEY;gameData=toGameJSON(editorData);statusMessage='Загружено из редактора в этом браузере. Нажмите «Применить». ';return;}
      catch(error){storageError=error.message;}
    }
    try{
      const response=await fetch(assetUrl(GameAssets.editor.baseMap),{cache:'no-store'});if(!response.ok)throw new Error('HTTP '+response.status);
      const parsed=await response.json();validateEditorMap(parsed);editorData=parsed;sourceLabel='level.json';gameData=toGameJSON(editorData);
      statusMessage=(storageError?'Сохранение localStorage повреждено; ':'')+'Загружена базовая карта level.json. Нажмите «Применить».';return;
    }catch(error){throw new Error('Не удалось загрузить карту из localStorage или assets/maps/editor/level.json. '+(storageError?'localStorage: '+storageError+'; ':'')+'level.json: '+error.message);}
  }
  function editorSlotKey(slot){
    const id=Number(slot);if(!Number.isInteger(id)||id<1||id>5)throw new Error('Слот редактора должен быть P1–P5.');
    return EDITOR_SLOT_KEY_PREFIX+id;
  }
  function readEditorSlotMap(slot){
    const raw=localStorage.getItem(editorSlotKey(slot));if(!raw)return null;
    const parsed=JSON.parse(raw);validateEditorMap(parsed);return parsed;
  }
  function saveEditorSlotMap(slot,map){
    validateEditorMap(map);localStorage.setItem(editorSlotKey(slot),JSON.stringify(map));
    selectedEditorSlot=Number(slot);editorData=cloneJSON(map);gameData=toGameJSON(editorData);
    sourceLabel='Встроенный редактор · P'+selectedEditorSlot;
    statusMessage='Редакторский слот P'+selectedEditorSlot+' сохранён. Нажмите «Применить в игре» для тестового запуска.';
  }
  function sendEditorSlotInit(frame,slot){
    if(!frame||!frame.contentWindow)return;
    let map=null;
    try{map=readEditorSlotMap(slot);}catch(error){statusMessage='Слот P'+slot+' повреждён: '+error.message;}
    frame.contentWindow.postMessage({channel:'bb-map-editor',type:'BB_MAP_EDITOR_INIT',slot:Number(slot),map},window.location.origin);
  }
  async function applyEditorSlot(slot,mapFromEditor=null){
    const id=Number(slot);
    if(!Number.isInteger(id)||id<1||id>5)throw new Error('Выберите слот P1–P5.');
    if(player.isDead)throw new Error('Дождитесь завершения восстановления после смерти перед запуском редакторской карты.');
    let map=mapFromEditor;
    if(map){saveEditorSlotMap(id,map);}
    else{
      map=readEditorSlotMap(id);
      if(!map){
        const response=await fetch(assetUrl(GameAssets.editor.baseMap),{cache:'no-store'});if(!response.ok)throw new Error('Не удалось загрузить базовую карту для нового слота (HTTP '+response.status+').');
        map=await response.json();validateEditorMap(map);
      }
      selectedEditorSlot=id;editorData=cloneJSON(map);gameData=toGameJSON(editorData);sourceLabel='Редакторский слот P'+id+(readEditorSlotMap(id)?'':' · шаблон level.json');
    }
    validateEditorMap(map);editorData=cloneJSON(map);gameData=toGameJSON(editorData);
    sourceLabel='Редакторский слот P'+id;statusMessage='Запускаю редакторский слот P'+id+'…';
    if(!snapshot)snapshot=captureCampaignState();
    window.buildLevelFromJSON(gameData);
    statusMessage='Редакторский слот P'+id+' запущен в песочнице. Возврат: F9.';
    const status=$('devMapStatus');if(status)status.textContent=statusMessage+(sourceLabel?' Источник: '+sourceLabel+'.':'');
    if($('settingsMenu'))$('settingsMenu').classList.remove('active');
    if(typeof updateHUD==='function')updateHUD();
    if(typeof notify==='function')notify('РЕДАКТОРСКИЙ СЛОТ P'+id+' ЗАПУЩЕН · F9 ДЛЯ ВОЗВРАТА');
    return true;
  }
  function getMaterial(color,roughness=0.9,metalness=0.035){
    const key=color+':'+roughness+':'+metalness;if(!devMaterials.has(key))devMaterials.set(key,new THREE.MeshStandardMaterial({color,roughness,metalness}));return devMaterials.get(key);
  }
  function makeDevBox(cx,cy,cz,w,h,d,color,kind='wall',collide=true){
    if(!devSharedBoxGeometry)devSharedBoxGeometry=new THREE.BoxGeometry(1,1,1);
    const mesh=new THREE.Mesh(devSharedBoxGeometry,getMaterial(color,kind==='gate'?0.58:0.92));
    mesh.position.set(cx,cy,cz);mesh.scale.set(w,h,d);mesh.castShadow=graphicsQuality==='ultra';mesh.receiveShadow=true;mesh.userData.devSandbox=true;
    scene.add(mesh);envObjects.push({mesh});
    if(collide){const box={minX:cx-w/2,maxX:cx+w/2,minY:cy-h/2,maxY:cy+h/2,minZ:cz-d/2,maxZ:cz+d/2,cx,cy,cz,w,h,d,floorY:cy-h/2,devSandbox:true};mesh.userData={...box,devSandbox:true};wallMeshes.push(mesh);wallColliders.push(box);return {mesh,box};}
    return {mesh,box:null};
  }
  function addFloorSurface(cx,cz,w,d,y,color){
    const geom=new THREE.PlaneGeometry(w,d),material=getMaterial(color,0.94,0.015);
    const mesh=new THREE.Mesh(geom,material);mesh.rotation.x=-Math.PI/2;mesh.position.set(cx,y,cz);mesh.receiveShadow=true;mesh.userData.devSandbox=true;
    scene.add(mesh);floorMeshes.push(mesh);
    mapRuntime.floorSurfaces.push({minX:cx-w/2,maxX:cx+w/2,minZ:cz-d/2,maxZ:cz+d/2,y,roomId:null});
  }
  function wallPiece(axis,alongCenter,fixed,w,h,y,color,thickness=WALL_THICKNESS){
    if(axis==='x')makeDevBox(alongCenter,y,fixed,w,h,thickness,color,'wall',true);
    else makeDevBox(fixed,y,alongCenter,thickness,h,w,color,'wall',true);
  }
  function roomSideFor(dx,dz){if(Math.abs(dx)>=Math.abs(dz))return dx>=0?'east':'west';return dz>=0?'south':'north';}
  function sideForVector(dx,dz){return roomSideFor(dx,dz);}
  function roomSize(room){return Number.isFinite(room?.roomSize)&&room.roomSize>0?room.roomSize:ROOM_SIZE;}
  function roomDoorWidth(room){return Number.isFinite(room?.doorWidth)&&room.doorWidth>0?room.doorWidth:DOOR_WIDTH;}
  function roomWallHeight(room){return Number.isFinite(room?.wallHeight)&&room.wallHeight>0?room.wallHeight:WALL_HEIGHT;}
  function addRoomWall(cx,cz,y,side,openings,color){
    const horizontal=side==='north'||side==='south';
    const fixed=horizontal?cz+(side==='north'?-ROOM_SIZE/2:ROOM_SIZE/2):cx+(side==='west'?-ROOM_SIZE/2:ROOM_SIZE/2);
    const axis=horizontal?'x':'z',center=horizontal?cx:cz;
    const sorted=(openings||[]).slice().sort((a,b)=>a-b),intervals=[];let cursor=center-ROOM_SIZE/2;
    sorted.forEach(offset=>{const doorCenter=center+offset,lo=Math.max(cursor,doorCenter-DOOR_WIDTH/2),hi=Math.min(center+ROOM_SIZE/2,doorCenter+DOOR_WIDTH/2);if(lo>cursor+0.05)intervals.push([cursor,lo]);cursor=Math.max(cursor,hi);});
    if(cursor<center+ROOM_SIZE/2-0.05)intervals.push([cursor,center+ROOM_SIZE/2]);
    if(!sorted.length)intervals.push([center-ROOM_SIZE/2,center+ROOM_SIZE/2]);
    intervals.forEach(([lo,hi])=>{const length=hi-lo;if(length>0.12)wallPiece(axis,(lo+hi)/2,fixed,length,WALL_HEIGHT,y+WALL_HEIGHT/2,color);});
  }
  function buildGridRoomGeometry(room,openings,color){
    const grid=room.grid;
    if(!Array.isArray(grid)||grid.length!==9)return false;
    const size=roomSize(room),cell=size/9,half=size/2,doorWidth=roomDoorWidth(room),wallHeight=roomWallHeight(room),doorSides=room.doors||{};
    const walkable=(x,z)=>x>=0&&x<9&&z>=0&&z<9&&grid[z][x]===0;
    for(let z=0;z<9;z++)for(let x=0;x<9;x++)if(walkable(x,z)){
      const cx=room.x-half+(x+0.5)*cell,cz=room.z-half+(z+0.5)*cell;
      addFloorSurface(cx,cz,cell,cell,room.y,color);
      const sides=[[-1,0,'west'],[1,0,'east'],[0,-1,'north'],[0,1,'south']];
      sides.forEach(([dx,dz,side])=>{
        const nx=x+dx,nz=z+dz;
        if(walkable(nx,nz))return;
        const boundary=nx<0||nx>=9||nz<0||nz>=9;
        if(boundary&&((side==='north'&&z===0)||(side==='south'&&z===8)||(side==='west'&&x===0)||(side==='east'&&x===8))){
          const connected=!!openings?.has(side),explicit=!!doorSides[side],doorCells=Array.isArray(room.doorCells?.[side])?room.doorCells[side]:null;
          const middle=(side==='north'||side==='south')?x===4:z===4;
          if(doorCells?doorCells.includes((side==='north'||side==='south')?x:z):middle&&(connected||explicit))return;
        }
        if(dx!==0){const fixed=room.x+(dx>0?half:-half);wallPiece('z',cz,fixed,cell,wallHeight,room.y+wallHeight/2,color);}
        else{const fixed=room.z+(dz>0?half:-half);wallPiece('x',cx,fixed,cell,wallHeight,room.y+wallHeight/2,color);}
      });
    }
    return true;
  }
  function doorPoint(room,side,offset=roomSize(room)/2+1.5){
    return {x:room.x+(side==='east'?offset:side==='west'?-offset:0),z:room.z+(side==='south'?offset:side==='north'?-offset:0)};
  }
  function addDoorwayFrame(room,side,y,color){
    const horizontal=side==='north'||side==='south';
    const size=roomSize(room),doorWidth=roomDoorWidth(room),pillarHeight=roomWallHeight(room),fixed=horizontal?room.z+(side==='north'?-size/2:size/2):room.x+(side==='west'?-size/2:size/2);
    const jambOffset=doorWidth/2+0.38, jambSize=0.46;
    const frameColor=color||0x765038;
    if(horizontal){
      for(const sign of [-1,1])makeDevBox(room.x+sign*jambOffset,y+pillarHeight/2,fixed,jambSize,pillarHeight,0.9,frameColor,'frame',false);
      makeDevBox(room.x,y+pillarHeight-0.34,fixed,doorWidth+0.92,0.68,0.9,frameColor,'frame',false);
    }else{
      for(const sign of [-1,1])makeDevBox(fixed,y+pillarHeight/2,room.z+sign*jambOffset,0.9,pillarHeight,jambSize,frameColor,'frame',false);
      makeDevBox(fixed,y+pillarHeight-0.34,room.z,0.9,0.68,doorWidth+0.92,frameColor,'frame',false);
    }
  }
  function connectionDoorSides(a,b){
    const path=getCorridorPath(a,b),first=path[1]||path[0],last=path[path.length-2]||path[0];
    return {from:sideForVector(first.x-a.x,first.z-a.z),to:sideForVector(last.x-b.x,last.z-b.z)};
  }
  function getCorridorPath(a,b){
    const cacheKey=a.id+'\u0000'+b.id,cached=mapRuntime?.corridorPaths?.get(cacheKey);
    if(cached)return cached;
    const dx=b.x-a.x,dz=b.z-a.z;
    const candidates=[{x:b.x,z:a.z},{x:a.x,z:b.z}].map(corner=>[{x:a.x,z:a.z},corner,{x:b.x,z:b.z}]
      .filter((p,i,all)=>i===0||Math.hypot(p.x-all[i-1].x,p.z-all[i-1].z)>0.5));
    const otherRooms=[...mapRuntime.nodes.values()].filter(room=>room.floorIndex===a.floorIndex&&room.id!==a.id&&room.id!==b.id);
    const clear=points=>!otherRooms.some(room=>points.slice(1).some((p,i)=>{
      const q=points[i],horizontal=Math.abs(p.x-q.x)>0.1;
      const size=roomSize(room),doorWidth=roomDoorWidth(room);
      const insideZ=horizontal?Math.abs(room.z-q.z)<size/2+doorWidth/2:Math.max(Math.min(q.z,p.z),room.z-size/2-doorWidth/2)<Math.min(Math.max(q.z,p.z),room.z+size/2+doorWidth/2);
      const insideX=horizontal?Math.max(Math.min(q.x,p.x),room.x-size/2-doorWidth/2)<Math.min(Math.max(q.x,p.x),room.x+size/2+doorWidth/2):Math.abs(room.x-q.x)<size/2+doorWidth/2;
      return insideX&&insideZ;
    }));
    const compact=candidates.find(clear);
    if(!compact)throw new Error('Связь «'+a.name+' — '+b.name+'» пересекает чужие комнаты; передвиньте комнаты или добавьте проходы по соседним блокам.');
    mapRuntime?.corridorPaths?.set(cacheKey,compact);
    return compact;
  }
  function registerCorridorOpenings(a,b){
    const compact=getCorridorPath(a,b);
    const first=compact[1]||compact[0],last=compact[compact.length-2]||compact[0];
    const firstSide=sideForVector(first.x-a.x,first.z-a.z),lastSide=sideForVector(last.x-b.x,last.z-b.z);
    if(!mapRuntime.roomOpenings.has(a.id))mapRuntime.roomOpenings.set(a.id,new Set());
    if(!mapRuntime.roomOpenings.has(b.id))mapRuntime.roomOpenings.set(b.id,new Set());
    mapRuntime.roomOpenings.get(a.id).add(firstSide);mapRuntime.roomOpenings.get(b.id).add(lastSide);
  }
  function makeCorridor(a,b,color){
    const compact=getCorridorPath(a,b);
    compact.slice(1).forEach((p,i)=>{
      const q=compact[i];const length=Math.hypot(p.x-q.x,p.z-q.z);if(length<0.5)return;
      const firstSegment=i===0,lastSegment=i===compact.length-2;
      const alongX=Math.abs(p.x-q.x)>0.1;
      const trimStart=firstSegment?roomSize(a)/2:0,trimEnd=lastSegment?roomSize(b)/2:0;
      const usableLength=length-trimStart-trimEnd;
      if(usableLength<0.5)return;
      const ux=(p.x-q.x)/length,uz=(p.z-q.z)/length;
      const startX=q.x+ux*trimStart,startZ=q.z+uz*trimStart;
      const endX=p.x-ux*trimEnd,endZ=p.z-uz*trimEnd;
      const midX=(startX+endX)/2,midZ=(startZ+endZ)/2;
      const doorWidth=Math.min(roomDoorWidth(a),roomDoorWidth(b));
      const wallHeight=Math.min(roomWallHeight(a),roomWallHeight(b));
      addFloorSurface(midX,midZ,alongX?usableLength:doorWidth,alongX?doorWidth:usableLength,a.y,color);
      if(Math.abs(p.x-q.x)>0.1){
        for(const side of [-1,1])wallPiece('x',midX,midZ+side*(doorWidth/2+0.38),usableLength,wallHeight,a.y+wallHeight/2,color,0.5);
      }else{
        for(const side of [-1,1])wallPiece('z',midZ,midX+side*(doorWidth/2+0.38),usableLength,wallHeight,a.y+wallHeight/2,color,0.5);
      }
    });
  }
  function buildLevelFromJSON(data){
    if(!data||!Array.isArray(data.rooms)||!Array.isArray(data.connections))throw new Error('toGameJSON вернул неверный формат.');
    const previousFloor=Number.isInteger(currentFloorIndex)?currentFloorIndex:0;
    if(window.devSandboxActive)exitSandbox(false);
    clearWorld();
    const source=data.sourceMap||editorData;
    if(!source)throw new Error('Сначала загрузите карту редактора.');
    snapshot=snapshot||captureCampaignState();
    mapRuntime={nodes:new Map(),floorSurfaces:[],roomOpenings:new Map(),roomsByFloor:new Map(),corridorPaths:new Map(),gates:new Map(),finalAccessGate:null,shortcuts:[],pending:[],items:[],devObjects:new Map(),loaded:false,sourceLabel,signature:devMapSignature(data)};
    invalidateDevEventReport();
    devMaterials=new Map();unlockedFloor=1;
    const occupied=[];const seenIds=new Set();
    data.rooms.forEach(node=>{
      if(!node||typeof node.id!=='string'||seenIds.has(node.id)||![node.x,node.y,node.z,node.floorIndex].every(Number.isFinite)||node.floorIndex<0||node.floorIndex>4)throw new Error('Некорректная или повторная комната в игровом JSON.');
      if(occupied.some(other=>other.floorIndex===node.floorIndex&&Math.hypot(other.x-node.x,other.z-node.z)<(roomSize(other)+roomSize(node))/2-0.5))throw new Error('Комнаты перекрываются на этаже '+(node.floorIndex+1)+'. Разнесите блоки перед применением.');
      seenIds.add(node.id);occupied.push(node);
      const room={...node,spawned:false,itemSpawned:false,gate:null};mapRuntime.nodes.set(room.id,room);
      if(!mapRuntime.roomsByFloor.has(room.floorIndex))mapRuntime.roomsByFloor.set(room.floorIndex,[]);
      mapRuntime.roomsByFloor.get(room.floorIndex).push(room);
    });
    const usableConnections=data.connections.filter(c=>c.type==='corridor');
    const corridorPairs=[];
    usableConnections.forEach(connection=>{const a=mapRuntime.nodes.get(connection.from),b=mapRuntime.nodes.get(connection.to);if(a&&b&&a.floorIndex===b.floorIndex){registerCorridorOpenings(a,b);corridorPairs.push({a,b,connection});}});
    const finalEntry=[...mapRuntime.nodes.values()].find(room=>room.areaId==='final'&&room.kind!=='boss');
    const fourthBoss=[...mapRuntime.nodes.values()].find(room=>room.floorIndex===4&&room.kind==='boss'&&room.areaId==='f4');
    // Этап 1: автономные этажные блоки с заранее рассчитанными проёмами.
    mapRuntime.nodes.forEach(room=>{
      const openings=mapRuntime.roomOpenings.get(room.id)||new Set();
      // Направление ворот босса 4-го этажа совпадает с подходом к финальной арене.
      if(room.kind==='boss')openings.add(room.floorIndex===4&&room.areaId==='f4'&&finalEntry?sideForVector(finalEntry.x-room.x,finalEntry.z-room.z):'east');
      if(!buildGridRoomGeometry(room,openings,room.color)){
        addFloorSurface(room.x,room.z,roomSize(room),roomSize(room),room.y,room.color);
        [['north',[]],['south',[]],['east',[]],['west',[]]].forEach(([side])=>addRoomWall(room.x,room.z,room.y,side,openings.has(side)?[0]:[],room.color));
      }
    });
    // Этап 2: проложить соединения после сборки самостоятельных этажных блоков.
    corridorPairs.forEach(({a,b,connection})=>{
      makeCorridor(a,b,a.color);
      const sides=connectionDoorSides(a,b),frameColor=connection.oneWay?0x6d9c65:(a.kind==='boss'||b.kind==='boss'?0x8b3f36:0x765038);
      addDoorwayFrame(a,sides.from,a.y,frameColor);addDoorwayFrame(b,sides.to,b.y,frameColor);
    });
    if(finalEntry&&fourthBoss){
      const fromSide=sideForVector(fourthBoss.x-finalEntry.x,fourthBoss.z-finalEntry.z);
      const gateX=finalEntry.x+(fromSide==='east'?roomSize(finalEntry)/2:fromSide==='west'?-roomSize(finalEntry)/2:0);
      const gateZ=finalEntry.z+(fromSide==='south'?roomSize(finalEntry)/2:fromSide==='north'?-roomSize(finalEntry)/2:0);
      const finalDoorWidth=roomDoorWidth(finalEntry);
      const gate=makeDevBox(gateX,finalEntry.y+WALL_HEIGHT/2,gateZ,fromSide==='east'||fromSide==='west'?0.9:finalDoorWidth,WALL_HEIGHT,fromSide==='east'||fromSide==='west'?finalDoorWidth:0.9,0x4a2425,'gate',true);
      mapRuntime.finalAccessGate={...gate,opened:false,roomId:fourthBoss.id};
    }
    // Расширенные ветви и проход к следующей зоне: solid door box and same AABB collider.
    mapRuntime.nodes.forEach(room=>{
      if(room.kind!=='boss')return;
      const exitSide=room.floorIndex===4&&room.areaId==='f4'&&finalEntry?sideForVector(finalEntry.x-room.x,finalEntry.z-room.z):'east';
      const alongX=exitSide==='east'||exitSide==='west',normalX=exitSide==='east'?1:exitSide==='west'?-1:0,normalZ=exitSide==='south'?1:exitSide==='north'?-1:0;
      const size=roomSize(room),doorWidth=roomDoorWidth(room),gateX=room.x+normalX*size/2,gateY=room.y+WALL_HEIGHT/2,gateZ=room.z+normalZ*size/2;
      const gate=makeDevBox(gateX,gateY,gateZ,alongX?0.9:doorWidth,WALL_HEIGHT,alongX?doorWidth:0.9,0x4a2425,'gate',true);
      const exitX=room.x+normalX*(size/2+doorWidth/2+1),exitZ=room.z+normalZ*(size/2+doorWidth/2+1);
      room.gate={...gate,opened:false,doorX:gateX,doorZ:gateZ,exitX,exitZ,y:room.y,roomId:room.id};mapRuntime.gates.set(room.id,room.gate);
      addFloorSurface(exitX,exitZ,doorWidth+2,doorWidth+2,room.y,room.color);
    });
    // Из каждой комнаты создаём записи для ленивого спавна по исходным enemies/items.
    mapRuntime.nodes.forEach(room=>{
      room.spawnMeta=parseEnemySpec(room);
      room.itemMeta=parseItemSpec(room);
      if(room.kind==='shortcut')mapRuntime.shortcuts.push(room);
      spawnDevLevelObjects(room);
    });
    // Каждому этажу — работающий фонарь/чекпоинт и интерактивные лифт/верёвка.
    mapRuntime.roomsByFloor.forEach((rooms,floorIndex)=>{
      const lanternRoom=rooms.find(r=>r.kind==='lantern')||rooms.find(r=>r.kind==='start')||rooms[0];
      if(lanternRoom){
        const l=spawnLantern(lanternRoom.x,lanternRoom.z,true,lanternRoom.y);
        const point={x:lanternRoom.x,z:lanternRoom.z,y:lanternRoom.y,loc:0,floor:floorIndex,floorIndex,roomId:lanternRoom.id};
        if(l)l.devRespawnPoint=point;
        roomDecor(lanternRoom,'✦',0xffd17b);
        if(floorIndex===0)mapRuntime.startPoint={...point};
      }
    });
    addVerticalTravelLinks(mapRuntime.nodes);
    addShortcutInteractables(data.shortcuts||[]);
    addBossGateInteractions();
    const savedRooms=readDevProgress(mapRuntime.signature);
    mapRuntime.nodes.forEach(room=>{
      if(!savedRooms[room.id]?.cleared)return;
      room.spawned=true;
      room.encounter=room.spawnMeta.count>0||room.spawnMeta.type==='boss'
        ?{spawnedCount:room.spawnMeta.type==='boss'?1:room.spawnMeta.count,cleared:true,isBoss:room.spawnMeta.type==='boss'}:null;
      if(room.itemMeta&&!room.itemSpawned){spawnDevPickup(room,room.itemMeta);room.itemSpawned=true;}
      if(room.kind==='boss')openDevBossGate(room);
    });
    stageBounds=computeBounds(data.rooms);
    scene.background=new THREE.Color(0x131719);scene.fog=new THREE.FogExp2(0x131719,0.0045);scene.fog.color.copy(scene.background);
    if(lightingRefs.moonMesh)lightingRefs.moonMesh.visible=false;
    if(lightingRefs.glow)lightingRefs.glow.visible=false;
    if(window._rainMesh)window._rainMesh.visible=false;
    currentLocation=0;currentFloorIndex=0;lastRoomNotice='';
    const start=mapRuntime.nodes.get('base-0')||mapRuntime.nodes.get('base-1')||data.rooms[0];
    const spawn=start?{x:start.x,y:start.y,z:start.z}:mapRuntime.startPoint;
    hunter.position.set(spawn.x,spawn.y,spawn.z);hunter.rotation.set(0,Math.PI,0);
    player.respawnPoint=mapRuntime.startPoint||{x:spawn.x,y:spawn.y,z:spawn.z,loc:0,floor:0,floorIndex:0};
    camera.position.set(spawn.x,spawn.y+Math.max(6,cameraHeight),spawn.z+cameraDistance);camera.lookAt(spawn.x,spawn.y+2.4,spawn.z);
    currentSkyColor=0x131719;currentFogDensity=0.0045;
    rebuildWallCollisionGrid();
    window.devSandboxActive=true;window.devSandboxToolsEnabled=toolsEnabled;
    mapRuntime.loaded=true;lastSpawnCheck=0;gameMode=GameMode.PLAYING;player.isDead=false;
    const stageTitle=mapRuntime.nodes.get(start&&start.id)?.name||'Тестовый уровень';
    $('locName').textContent='DEV MAP · '+stageTitle;
    if($('settingsMenu'))$('settingsMenu').classList.remove('active');
    if(typeof updateHUD==='function')updateHUD();
    notify('ТЕСТОВАЯ КАРТА ПРИМЕНЕНА · '+data.rooms.length+' КОМНАТ');
    return true;
  }
  function roomDecor(room,label,color){
    const badge=new THREE.Mesh(new THREE.TorusGeometry(1.15,0.12,6,18),new THREE.MeshBasicMaterial({color}));badge.rotation.x=Math.PI/2;badge.position.set(room.x,room.y+0.22,room.z);badge.userData.devSandbox=true;scene.add(badge);envObjects.push({mesh:badge});
  }
  function addGuideRod(group,start,end,radius,color){
    const a=new THREE.Vector3(start.x,start.y,start.z),b=new THREE.Vector3(end.x,end.y,end.z),delta=b.clone().sub(a),length=delta.length();
    if(length<0.1)return;
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,7),new THREE.MeshStandardMaterial({color,metalness:0.58,roughness:0.48}));
    mesh.position.copy(a.add(b).multiplyScalar(0.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());mesh.castShadow=graphicsQuality==='ultra';mesh.receiveShadow=true;group.add(mesh);
  }
  function addVerticalTravelLinks(nodes){
    const floorRooms=[0,1,2,3,4].map(i=>[...nodes.values()].filter(r=>r.floorIndex===i));
    for(let floor=0;floor<4;floor++)['lift','rope'].forEach(kind=>{
      const lower=floorRooms[floor].find(r=>r.kind===kind),upper=floorRooms[floor+1].find(r=>r.kind===kind);
      if(!lower||!upper) return;
      const structure=new THREE.Group();
      const start={x:lower.x,y:lower.y+0.35,z:lower.z},end={x:upper.x,y:upper.y+0.35,z:upper.z};
      if(kind==='lift'){
        for(const sx of [-1,1])for(const sz of [-1,1]){
          addGuideRod(structure,{x:start.x+sx*2,y:start.y,z:start.z+sz*2},{x:end.x+sx*2,y:end.y,z:end.z+sz*2},0.14,0x9aa5a9);
        }
        [start,end].forEach(p=>{
          const platform=new THREE.Mesh(new THREE.BoxGeometry(4.8,0.32,4.8),new THREE.MeshStandardMaterial({color:0x555e61,metalness:0.72,roughness:0.52}));
          platform.position.set(p.x,p.y+0.55,p.z);platform.castShadow=true;structure.add(platform);
          for(const sx of [-1,1])for(const sz of [-1,1]){
            const rail=new THREE.Mesh(new THREE.BoxGeometry(0.16,2.6,0.16),new THREE.MeshStandardMaterial({color:0xa8976b,metalness:0.68,roughness:0.48}));
            rail.position.set(p.x+sx*2,p.y+1.85,p.z+sz*2);structure.add(rail);
          }
        });
      } else {
        for(const side of [-1,1])addGuideRod(structure,{x:start.x+side*1.45,y:start.y,z:start.z},{x:end.x+side*1.45,y:end.y,z:end.z},0.105,0x8f7043);
        for(let step=1;step<12;step++){
          const t=step/12,x=start.x+(end.x-start.x)*t,y=start.y+(end.y-start.y)*t,z=start.z+(end.z-start.z)*t;
          addGuideRod(structure,{x:x-1.48,y,z},{x:x+1.48,y,z},0.11,0xc4a46d);
        }
      }
      structure.userData.devSandbox=true;scene.add(structure);envObjects.push({mesh:structure});
      const canonicalObject=kind==='lift'?(lower.objects||[]).find(object=>object.type==='lift')||null:null;
      const objectId=canonicalObject?.id||'canonical-'+kind+'-'+lower.id+'-'+upper.id;
      const existing=mapRuntime.devObjects.get(objectId);
      const linked=[];
      [lower,upper].forEach((room,index)=>{
        const target=index===0?upper:lower;
        roomDecor(room,kind==='lift'?'L':'R',kind==='lift'?0xe7ece3:0xeacb86);
        if(existing&&index===0){linked.push(existing);return;}
        const interaction={type:'devTravel',devKind:kind,object:canonicalObject||{id:objectId,type:kind,locked:false},objectId,x:room.x,z:room.z,y:room.y,floorIndex:room.floorIndex,targetId:target.id,locked:devObjectControlledByLever(objectId)||devObjectLockedByRequirements(canonicalObject),label:kind==='lift'?'ЛИФТ':'ВЕРЁВОЧНАЯ ЛЕСТНИЦА'};
        linked.push(interaction);worldInteractables.push(interaction);
      });
      const eventTarget=existing||linked[0];
      if(eventTarget){
        eventTarget.linkedInteractions=linked;
        mapRuntime.devObjects.set(objectId,eventTarget);
      }
    });
  }
  function addShortcutInteractables(shortcuts){
    shortcuts.forEach(connection=>{
      const from=mapRuntime.nodes.get(connection.from),to=mapRuntime.nodes.get(connection.to);if(!from||!to)return;
      const sides=connectionDoorSides(from,to),point=doorPoint(from,sides.from);
      const canonicalObject=(from.objects||[]).find(object=>object.type==='door'&&object.variant==='locked-shortcut'&&(!object.toRoomId||object.toRoomId===to.id))||null;
      const objectId=canonicalObject?.id||'canonical-shortcut-'+connection.from+'-'+connection.to;
      const item=mapRuntime.devObjects.get(objectId)||{type:'devShortcut',object:canonicalObject||{id:objectId,type:'door',variant:'locked-shortcut',locked:true},objectId,x:point.x,z:point.z,y:from.y,fromId:from.id,toId:to.id,locked:devObjectControlledByLever(objectId)||devObjectLockedByRequirements(canonicalObject),label:'ОДНОСТОРОННИЙ ШОРТКАТ'};
      if(!mapRuntime.devObjects.has(objectId))worldInteractables.push(item);
      mapRuntime.devObjects.set(objectId,item);mapRuntime.shortcuts.push(item);
      const horizontal=sides.from==='north'||sides.from==='south';
      makeDevBox(point.x,from.y+2.2,point.z,horizontal?DOOR_WIDTH:0.18,4.4,horizontal?0.18:DOOR_WIDTH,0x6d9c65,'gate',false);
    });
  }
  function addBossGateInteractions(){
    mapRuntime.gates.forEach((gate,roomId)=>{
      const room=mapRuntime.nodes.get(roomId);
      const isFinalArena=room.areaId==='final';
      const finalEntry=[...mapRuntime.nodes.values()].find(r=>r.areaId==='final'&&r.kind!=='boss');
      const targetFloor=Math.min(4,room.floorIndex+1);
      const target=isFinalArena?null:(room.floorIndex===4?finalEntry:((mapRuntime.roomsByFloor.get(targetFloor)||[]).find(r=>r.kind==='start')||(mapRuntime.roomsByFloor.get(targetFloor)||[]).find(r=>r.kind==='room')));
      const final=isFinalArena;
      const interactable={type:'devBossExit',x:gate.exitX,z:gate.exitZ,y:room.y,roomId,targetId:target&&target.id,final,label:final?'ВЫХОД ПОСЛЕ ФИНАЛЬНОГО БОССА':'БОССОВЫЕ ВОРОТА'};
      gate.interactable=interactable;worldInteractables.push(interactable);
    });
  }
  function computeBounds(rooms){
    const xs=rooms.map(r=>r.x),zs=rooms.map(r=>r.z);return {minX:Math.min(...xs)-150,maxX:Math.max(...xs)+150,minZ:Math.min(...zs)-70,maxZ:Math.max(...zs)+70};
  }
  function parseEnemySpec(room){
    if(room.kind==='boss')return {count:1,type:'boss'};
    const text=String(room.enemies||'').trim();if(!text||/^[-—]|нет\b/i.test(text))return {count:0,type:'goblin'};
    const number=Array.from(text.matchAll(/\d+/g)).map(m=>Number(m[0])).find(n=>n>0);
    const count=Math.max(1,Math.min(3,number||1));
    const lower=text.toLowerCase();
    const type=/паук|кры|ворон|падальщик/.test(lower)?'spider':/гонч|звер|beast/.test(lower)?'beast':/охотник|страж|жрец|элит|прокаж/.test(lower)?'hunter':'goblin';
    return {count,type};
  }
  function parseItemSpec(room){
    const text=String(room.items||'').trim();if(!text||/^[-—]|нет\b/i.test(text))return null;
    const lower=text.toLowerCase();const num=Array.from(text.matchAll(/\d+/g)).map(m=>Number(m[0])).find(n=>n>0)||1;
    let type='vial';if(/пул|патрон/.test(lower))type='bullet';else if(/эхо|оскол|руна|камень|редк|оруж/.test(lower))type='shards';
    return {type,amount:Math.max(1,Math.min(type==='shards'?3:10,num)),label:text};
  }
  function countActiveDevEnemies(){
    let count=0;
    for(let i=0;i<enemies.length;i++)if(enemies[i].devRoomId&&!enemies[i]._defeated&&enemies[i].hp>0)count++;
    return count;
  }
  function updateLevelSandbox(dt){
    if(!window.devSandboxActive||!mapRuntime||!mapRuntime.loaded||!hunter)return;
    lastSpawnCheck+=dt;if(lastSpawnCheck<0.3)return;lastSpawnCheck=0;
    let activeEnemyCount=countActiveDevEnemies();
    const aliveRooms=new Set();
    for(let i=0;i<enemies.length;i++){
      const enemy=enemies[i];
      if(enemy.devRoomId&&!enemy._defeated&&enemy.hp>0)aliveRooms.add(enemy.devRoomId);
    }
    for(const room of mapRuntime.nodes.values()){
      if(room.encounter&&!room.encounter.cleared){
        const alive=aliveRooms.has(room.id);
        if(!alive&&room.encounter.spawnedCount>0){
          room.encounter.cleared=true;
          if(room.itemMeta&&!room.itemSpawned){spawnDevPickup(room,room.itemMeta);room.itemSpawned=true;}
          saveDevProgress();
          notify('ОХОТА ЗАВЕРШЕНА · '+room.name.toUpperCase());
        }
      }
      if(room.spawned)continue;
      if(Math.abs(hunter.position.y-room.y)>14||Math.hypot(hunter.position.x-room.x,hunter.position.z-room.z)>47)continue;
      const requestedEnemies=room.spawnMeta.type==='boss'?1:room.spawnMeta.count;
      if(requestedEnemies>0&&activeEnemyCount+requestedEnemies>DEV_MAX_ACTIVE_ENEMIES)continue;
      room.spawned=true;
      if(room.spawnMeta.type==='boss'){
        const names=['CLERIC BEAST','BLOOD-STARVED BEAST','SHADOW OF YHARNAM','MOON PRESENCE'];
        spawnBoss(names[Math.min(room.floorIndex,3)],room.x,room.z,room.y,Math.PI);
        const boss=enemies.find(e=>e.type==='boss'&&Math.abs(e.homeX-room.x)<0.1&&Math.abs(e.homeZ-room.z)<0.1);if(boss)boss.devRoomId=room.id;
        room.encounter={spawnedCount:boss?1:0,cleared:false,isBoss:true};
        if(boss)activeEnemyCount++;
        room.gate=mapRuntime.gates.get(room.id);
        notify('БОССОВАЯ ОХОТА · '+names[Math.min(room.floorIndex,3)]);
        continue;
      }
      const count=room.spawnMeta.count;
      room.encounter=count>0?{spawnedCount:0,cleared:false,isBoss:false}:null;
      for(let i=0;i<count;i++){
        const angle=(i/Math.max(1,count))*Math.PI*2,rad=count===1?4:4.6;
        const enemy=spawnEnemy(room.spawnMeta.type,room.x+Math.cos(angle)*rad,room.z+Math.sin(angle)*rad,room.y,(i%2)*Math.PI);
        if(enemy){enemy.devRoomId=room.id;room.encounter.spawnedCount++;activeEnemyCount++;}
      }
      if(room.encounter&&room.encounter.spawnedCount>0)notify('ВРАГИ В КОМНАТЕ · '+room.name.toUpperCase());
      else if(room.itemMeta&&!room.itemSpawned){spawnDevPickup(room,room.itemMeta);room.itemSpawned=true;}
    }
  }
  function spawnDevPickup(room,item){
    const color=item.type==='vial'?0xe45544:item.type==='bullet'?0xa9bdc9:0xd4ad4f;
    const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(0.75,0),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0.35,metalness:0.38,roughness:0.38}));
    mesh.position.set(room.x+4.5,room.y+1.1,room.z);mesh.castShadow=true;scene.add(mesh);envObjects.push({mesh});
    worldInteractables.push({type:'devItem',x:mesh.position.x,z:mesh.position.z,y:room.y,mesh,item,roomId:room.id,label:item.label});
    mapRuntime.items.push(mesh);
  }

  function addDevObjectMesh(room,object,mesh,collidable=false){
    const scale=object.scale||{x:1,y:1,z:1};
    const localPosition=mesh.position.clone();
    mesh.position.set(room.x+(object.x||0)+localPosition.x,room.y+(object.y||0)+localPosition.y,room.z+(object.z||0)+localPosition.z);
    mesh.rotation.y=(Number(object.rotation)||0)*Math.PI/180;mesh.scale.set(scale.x||1,scale.y||1,scale.z||1);
    mesh.userData={...(mesh.userData||{}),devSandbox:true,devObjectId:object.id,devRoomId:room.id};scene.add(mesh);envObjects.push({mesh});
    if(collidable){
      const width=Math.max(0.2,Number(object.width)||2)*(scale.x||1),h=Math.max(0.2,Number(object.height)||2)*(scale.y||1),depth=Math.max(0.2,Number(object.depth)||2)*(scale.z||1),angle=mesh.rotation.y;
      const w=Math.abs(Math.cos(angle))*width+Math.abs(Math.sin(angle))*depth,d=Math.abs(Math.sin(angle))*width+Math.abs(Math.cos(angle))*depth;
      const box={minX:mesh.position.x-w/2,maxX:mesh.position.x+w/2,minY:mesh.position.y,maxY:mesh.position.y+h,minZ:mesh.position.z-d/2,maxZ:mesh.position.z+d/2,cx:mesh.position.x,cy:mesh.position.y+h/2,cz:mesh.position.z,w,h,d,floorY:mesh.position.y,devSandbox:true};
      wallColliders.push(box);mesh.userData.devCollider=box;
    }
  }

  function setDevDoorState(entry,opened){
    if(!entry||entry.object?.type!=='door')return false;
    const object=entry.object;object.opened=opened;entry.used=opened;entry.label=opened?'ЗАКРЫТЬ ДВЕРЬ':'ОТКРЫТЬ ДВЕРЬ';invalidateDevEventReport();
    if(entry.mesh)entry.mesh.visible=!opened;
    const collider=entry.mesh?.userData?.devCollider;
    if(collider){
      if(opened)wallColliders=wallColliders.filter(box=>box!==collider);
      else if(!wallColliders.includes(collider))wallColliders.push(collider);
      rebuildWallCollisionGrid();
    }
    return true;
  }

  function devObjectControlledByLever(objectId){
    if(!objectId||!mapRuntime)return false;
    for(const room of mapRuntime.nodes.values())for(const candidate of room.objects||[]){
      const targets=[candidate.targetObjectId,...(Array.isArray(candidate.targetObjectIds)?candidate.targetObjectIds:[])].map(targetId=>String(targetId||'').trim());
      if(candidate.enabled!==false&&candidate.type==='lever'&&targets.includes(objectId))return true;
    }
    return false;
  }

  function devObjectRequirementsMet(object){
    const requiredIds=Array.isArray(object?.requiresObjectIds)?object.requiresObjectIds.map(requiredId=>String(requiredId||'').trim()).filter(Boolean):[];
    const allMet=requiredIds.every(requiredId=>{
      const interaction=mapRuntime?.devObjects.get(requiredId);if(!interaction)return false;
      return interaction.used===true||interaction.unlocked===true||interaction.object?.opened===true;
    });
    const alternativeIds=Array.isArray(object?.requiresAnyObjectIds)?object.requiresAnyObjectIds.map(requiredId=>String(requiredId||'').trim()).filter(Boolean):[];
    const alternativeCount=Math.max(1,Math.min(alternativeIds.length||1,Math.floor(Number(object?.requiresAnyCount)||1)));
    const anyMet=!alternativeIds.length||alternativeIds.filter(requiredId=>{const interaction=mapRuntime?.devObjects.get(requiredId);return !!interaction&&(interaction.used===true||interaction.unlocked===true||interaction.object?.opened===true);}).length>=alternativeCount;
    return allMet&&anyMet;
  }

  function devObjectLockedByRequirements(object){
    return !devObjectRequirementsMet(object);
  }

  function devRequirementHint(object){
    const nameFor=id=>{const interaction=mapRuntime?.devObjects.get(id);return interaction?.object?.name||interaction?.label||id;};
    const required=Array.isArray(object?.requiresObjectIds)?object.requiresObjectIds.map(id=>String(id||'').trim()).filter(Boolean):[];
    const alternatives=Array.isArray(object?.requiresAnyObjectIds)?object.requiresAnyObjectIds.map(id=>String(id||'').trim()).filter(Boolean):[];
    const parts=[];
    if(required.length)parts.push('сначала: '+required.map(nameFor).join(', '));
    if(alternatives.length)parts.push('нужно '+Math.max(1,Math.min(alternatives.length,Math.floor(Number(object?.requiresAnyCount)||1)))+' из: '+alternatives.map(nameFor).join(', '));
    return parts.join(' · ')||'выполните связанные события';
  }

  function spawnDevLiftObject(room,object){
    const scale=object.scale||{x:1,y:1,z:1},x=room.x+(object.x||0),z=room.z+(object.z||0),lowerY=room.y+(Number.isFinite(object.lowerY)?object.lowerY:0),upperY=Number.isFinite(object.upperY)?object.upperY:lowerY+17,width=Math.max(2,object.width||4.8);
    const group=new THREE.Group(),metal=new THREE.MeshStandardMaterial({color:0x555e61,metalness:0.72,roughness:0.52}),railMat=new THREE.MeshStandardMaterial({color:0xa8976b,metalness:0.68,roughness:0.48});
    for(const sx of [-1,1])for(const sz of [-1,1])addGuideRod(group,{x:x+sx*width/2,y:lowerY,z:z+sz*width/2},{x:x+sx*width/2,y:upperY,z:z+sz*width/2},0.14,0x9aa5a9);
    [lowerY,upperY].forEach(y=>{
      const platform=new THREE.Mesh(new THREE.BoxGeometry(width,0.32,width),metal);platform.position.set(x,y+0.55,z);platform.scale.set(scale.x||1,scale.y||1,scale.z||1);platform.castShadow=true;group.add(platform);
      for(const sx of [-1,1])for(const sz of [-1,1]){const rail=new THREE.Mesh(new THREE.BoxGeometry(0.16,2.6,0.16),railMat);rail.position.set(x+sx*width/2,y+1.85,z+sz*width/2);group.add(rail);}
    });
    group.userData={devSandbox:true,devObjectId:object.id,devRoomId:room.id};scene.add(group);envObjects.push({mesh:group});
    const target=[...mapRuntime.nodes.values()].filter(candidate=>candidate.floorIndex===room.floorIndex+1).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
    if(target){
      const interaction={type:'devTravel',devKind:'lift',object,objectId:object.id,x,z,y:lowerY,floorIndex:room.floorIndex,targetId:target.id,locked:devObjectControlledByLever(object.id)||devObjectLockedByRequirements(object),label:'ЛИФТ'};
      worldInteractables.push(interaction);mapRuntime.devObjects.set(object.id,interaction);
    }
  }

  function spawnDevStairObject(room,object){
    const scale=object.scale||{x:1,y:1,z:1},x=room.x+(object.x||0),z=room.z+(object.z||0),lowerY=room.y+(Number.isFinite(object.lowerY)?object.lowerY:0),upperY=Number.isFinite(object.upperY)?object.upperY:lowerY+17,run=Math.max(2,object.run||28),width=Math.max(1,object.width||4.8),axis=object.axis||'z';
    if(typeof addWalkableStaircase==='function'){
      addWalkableStaircase(x,z,lowerY,upperY,run,width,object.variant==='rope'?'rope':'stone');
      const last=stairs[stairs.length-1];if(last){last.devObjectId=object.id;last.devScale=scale;last.axis=axis;last.rotationY=axis==='x'?Math.PI/2:0;}
    }else{
      const material=new THREE.MeshStandardMaterial({color:0x3d3a40,roughness:0.9}),group=new THREE.Group(),count=Math.ceil(run/1.05);
      for(let i=0;i<count;i++){const step=new THREE.Mesh(new THREE.BoxGeometry(width,0.22,Math.max(0.45,run/count-0.08)),material);step.position.set(0,(i+1)*(upperY-lowerY)/count-0.1,(i+0.5)*run/count);group.add(step);}
      group.position.set(x,lowerY,z);group.rotation.y=axis==='x'?Math.PI/2:0;group.scale.set(scale.x||1,scale.y||1,scale.z||1);scene.add(group);envObjects.push({mesh:group});
    }
    const target=[...mapRuntime.nodes.values()].filter(candidate=>candidate.floorIndex===room.floorIndex+1).sort((a,b)=>Math.hypot(a.x-x,a.z-(z+run))-Math.hypot(b.x-x,b.z-(z+run)))[0];
    if(target)worldInteractables.push({type:'devTravel',devKind:'stair',x:x+(axis==='x'?run:0),z:z+(axis==='z'?run:0),y:lowerY,floorIndex:room.floorIndex,targetId:target.id,label:'ЛЕСТНИЦА'});
  }

  function spawnDevLevelObjects(room){
    (room.objects||[]).filter(object=>object&&object.enabled!==false).forEach(object=>{
      const type=String(object.type||'decoration'),amount=Math.max(1,Math.min(24,Number(object.amount)||1));
      if(type==='enemy'||type==='boss'){
        const enemyType=object.enemyType||'goblin';
        for(let i=0;i<amount;i++){
          const angle=i*Math.PI*2/amount,ox=(object.x||0)+Math.cos(angle)*(amount>1?2:0),oz=(object.z||0)+Math.sin(angle)*(amount>1?2:0);
          if(type==='boss')spawnBoss(object.name||'DEV БОСС',room.x+ox,room.z+oz,room.y,(object.rotation||0)*Math.PI/180);
          else spawnEnemy(enemyType,room.x+ox,room.z+oz,room.y,(object.rotation||0)*Math.PI/180);
          const created=enemies[enemies.length-1];if(created){created.devRoomId=room.id;created.devObjectId=object.id;created.devScale=object.scale||{x:1,y:1,z:1};created.mesh.scale.set(created.devScale.x||1,created.devScale.y||1,created.devScale.z||1);}
        }return;
      }
      if(type==='lantern'){spawnLantern(room.x+(object.x||0),room.z+(object.z||0),false,room.y+(object.y||0));return;}
      if(type==='stair'){spawnDevStairObject(room,object);return;}
      if(type==='lift'){spawnDevLiftObject(room,object);return;}
      if(type==='rope'){spawnDevStairObject(room,{...object,type:'stair',variant:'rope'});return;}
      let mesh,material;
      if(type==='blood-puddle'){
        material=new THREE.MeshStandardMaterial({color:0x260b0d,roughness:0.3,metalness:0.1,transparent:true,opacity:0.78,depthWrite:false});mesh=new THREE.Mesh(new THREE.CircleGeometry(1.5,24),material);mesh.rotation.x=-Math.PI/2;
      }else if(type==='bat'){
        material=getMaterial(0x17131b,0.9);mesh=new THREE.Group();mesh.add(new THREE.Mesh(new THREE.SphereGeometry(0.35,8,6),material));for(const side of [-1,1]){const wing=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.55),material);wing.position.x=side*0.45;wing.rotation.y=side*0.35;mesh.add(wing);}
      }else if(type==='bench'){
        material=getMaterial(0x4b3023,0.9);mesh=new THREE.Mesh(new THREE.BoxGeometry(2.8,0.35,0.7),material);mesh.position.y=1.2;
      }else if(type==='barrel'){
        material=getMaterial(0x49352a,0.86);mesh=new THREE.Mesh(new THREE.CylinderGeometry(0.65,0.7,1.5,12),material);mesh.position.y=0.75;
      }else if(type==='crate'){
        material=getMaterial(0x5a3f28,0.9);mesh=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.5,1.5),material);mesh.position.y=0.75;
      }else if(type==='item'){
        material=new THREE.MeshStandardMaterial({color:0xd4ad4f,emissive:0x6a3c08,emissiveIntensity:0.35,metalness:0.4,roughness:0.35});mesh=new THREE.Mesh(new THREE.OctahedronGeometry(0.6,0),material);mesh.position.y=0.8;
      }else if(type==='key'){
        material=new THREE.MeshStandardMaterial({color:0xe0b84f,emissive:0x6a4508,emissiveIntensity:0.42,metalness:0.82,roughness:0.28});mesh=new THREE.Group();
        const ring=new THREE.Mesh(new THREE.TorusGeometry(0.38,0.1,8,16),material);ring.rotation.x=Math.PI/2;ring.position.y=0.72;mesh.add(ring);
        const shaft=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.12,0.82),material);shaft.position.set(0,0.72,0.55);mesh.add(shaft);
        const tooth=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.12,0.18),material);tooth.position.set(0,0.72,0.88);mesh.add(tooth);
      }else if(type==='trap'){
        material=new THREE.MeshStandardMaterial({color:0xb43d45,emissive:0x4a0d12,emissiveIntensity:0.35,metalness:0.48,roughness:0.4});mesh=new THREE.Group();
        for(const x of [-0.55,0,0.55]){const spike=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.9,8),material);spike.position.set(x,0.45,0);mesh.add(spike);}
      }else if(type==='chest'){
        material=getMaterial(0x8d6338,0.82,0.16);mesh=new THREE.Group();
        const body=new THREE.Mesh(new THREE.BoxGeometry(1.6,0.85,1.05),material);body.position.y=0.48;mesh.add(body);
        const lid=new THREE.Mesh(new THREE.BoxGeometry(1.68,0.18,1.12),material);lid.position.y=0.98;mesh.add(lid);
      }else if(type==='lever'){
        const metal=new THREE.MeshStandardMaterial({color:0x534631,metalness:0.78,roughness:0.36}),brass=new THREE.MeshStandardMaterial({color:0x9b783f,metalness:0.82,roughness:0.3});mesh=new THREE.Group();
        const base=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.34,0.25,10),metal);base.position.y=0.13;mesh.add(base);
        const post=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,0.92,8),metal);post.position.y=0.68;mesh.add(post);
        const handle=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.72,0.18),brass);handle.position.set(0.22,0.88,0);handle.rotation.z=-0.48;mesh.add(handle);
      }else if(type==='door'&&object.variant==='locked-shortcut'){
        material=getMaterial(0x6d9c65,0.7,0.35);mesh=new THREE.Mesh(new THREE.BoxGeometry(5.6,4.6,0.35),material);mesh.position.y=2.3;
        const target=mapRuntime.nodes.get(object.toRoomId)||mapRuntime.nodes.get(object.fromRoomId);
        if(target){
          const interaction={type:'devShortcut',object,objectId:object.id,x:room.x+(object.x||0),z:room.z+(object.z||0),y:room.y,fromId:room.id,toId:target.id,locked:devObjectControlledByLever(object.id)||devObjectLockedByRequirements(object),label:'ШОРТКАТ'};
          worldInteractables.push(interaction);mapRuntime.devObjects.set(object.id,interaction);
        }
      }else if(type==='door'){
        material=getMaterial(0x765038,0.76,0.28);mesh=new THREE.Mesh(new THREE.BoxGeometry(Math.max(2,object.width||5.4),Math.max(2,object.height||4.6),Math.max(0.24,object.depth||0.35)),material);mesh.position.y=Math.max(1,Number(object.height||4.6)/2);
      }else{
        material=getMaterial(0x6c7170,0.85);mesh=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),material);
      }
      addDevObjectMesh(room,object,mesh,!!object.collidable);
      if(type==='chest'||type==='lever'||type==='item'||type==='key'||type==='trap'||(type==='door'&&object.variant!=='locked-shortcut')){
        const interaction={type:'devObject',object,mesh,roomId:room.id,x:room.x+(object.x||0),z:room.z+(object.z||0),y:room.y+(object.y||0),used:false,
          label:type==='chest'?'ОТКРЫТЬ СУНДУК':type==='lever'?'АКТИВИРОВАТЬ РЫЧАГ':type==='item'?'ПОДОБРАТЬ ПРЕДМЕТ':type==='key'?'ПОДОБРАТЬ КЛЮЧ':type==='trap'?'АКТИВИРОВАТЬ ЛОВУШКУ':'ОТКРЫТЬ ДВЕРЬ'};
        worldInteractables.push(interaction);mapRuntime.devObjects.set(object.id,interaction);
      }
    });
  }

  function openDevBossGate(room){
    const gate=mapRuntime?.gates.get(room.id);if(!gate||gate.opened)return;
    gate.opened=true;scene.remove(gate.mesh);wallColliders=wallColliders.filter(box=>box!==gate.box);rebuildWallCollisionGrid();
    if(gate.interactable)gate.interactable.unlocked=true;
    unlockedFloor=Math.max(unlockedFloor,Math.min(4,room.floorIndex+1));
    if(room.floorIndex===4&&room.areaId==='f4'&&mapRuntime.finalAccessGate&&!mapRuntime.finalAccessGate.opened){
      mapRuntime.finalAccessGate.opened=true;scene.remove(mapRuntime.finalAccessGate.mesh);
      wallColliders=wallColliders.filter(box=>box!==mapRuntime.finalAccessGate.box);rebuildWallCollisionGrid();
    }
  }
  function onDevSandboxBossDefeated(enemy){
    if(!window.devSandboxActive||!mapRuntime||!enemy||!enemy.devRoomId)return;
    const room=mapRuntime.nodes.get(enemy.devRoomId);if(!room)return;
    openDevBossGate(room);saveDevProgress();
    if(room&&room.areaId==='final'){
      notify('ФИНАЛЬНЫЙ БОСС ПОБЕЖДЁН · НОВАЯ ОХОТА В ПЕСОЧНИЦЕ');
      setTimeout(()=>{
        if(!window.devSandboxActive||!snapshot||!gameData)return;
        try{
          Object.assign(player,cloneJSON(snapshot.player));player.isDead=false;player.isAttacking=false;player.isDodging=false;player.isCharging=false;
          player.respawnPoint=null;buildLevelFromJSON(gameData);notify('NEW GAME · ТЕСТОВЫЙ МАРШРУТ НАЧАТ ЗАНОВО');
        }catch(error){console.error('[BB dev map] Не удалось запустить новую песочничную охоту:',error);}
      },3500);
    } else notify('БОСС ПОБЕЖДЁН — ДВЕРЬ ОТКРЫТА');
  }
  function handleDevSandboxInteraction(item){
    if(!window.devSandboxActive||!item)return false;
    if(item.type==='devTravel'){
      if(item.object&&!devObjectRequirementsMet(item.object)){notify('ОБЪЕКТ ЗАПЕРТ — ВЫПОЛНИТЕ ПРЕДЫДУЩИЕ СОБЫТИЯ. Подсказка: '+devRequirementHint(item.object)+'.');return true;}
      if(item.locked){notify('ЛИФТ ЗАПЕРТ — АКТИВИРУЙТЕ СВЯЗАННЫЙ РЫЧАГ. Подсказка: найдите рычаг, управляющий этим лифтом.');return true;}
      if(item.floorIndex>unlockedFloor){notify('ПОДЪЁМ ЗАПЕЧАТАН — ПОБЕДИТЕ БОССА ПРЕДЫДУЩЕГО ЭТАЖА. Подсказка: сначала зачистите предыдущий этаж.');return true;}
      const target=mapRuntime.nodes.get(item.targetId);if(!target)return true;
      hunter.position.set(target.x,target.y,target.z);currentFloorIndex=target.floorIndex;player.respawnPoint={x:target.x,y:target.y,z:target.z,loc:0,floor:target.floorIndex,floorIndex:target.floorIndex,roomId:target.id};
      updateDevSandboxLocationLabel(true);notify(item.label+': '+target.name);return true;
    }
    if(item.type==='devShortcut'){
      if(item.object&&!devObjectRequirementsMet(item.object)){notify('ШОРТКАТ ЗАПЕРТ — ВЫПОЛНИТЕ ПРЕДЫДУЩИЕ СОБЫТИЯ. Подсказка: '+devRequirementHint(item.object)+'.');return true;}
      if(item.locked){notify('ШОРТКАТ ЗАПЕРТ — АКТИВИРУЙТЕ СВЯЗАННЫЙ РЫЧАГ. Подсказка: найдите связанный рычаг.');return true;}
      const target=mapRuntime.nodes.get(item.toId);if(!target)return true;
      hunter.position.set(target.x,target.y,target.z);currentFloorIndex=target.floorIndex;notify('ОДНОСТОРОННИЙ ШОРТКАТ → '+target.name);updateDevSandboxLocationLabel(true);return true;
    }
    if(item.type==='devBossExit'){
      const gate=mapRuntime.gates.get(item.roomId);if(!gate||!gate.opened){notify('ДВЕРЬ ЗАПЕРТА — ПОБЕДИТЕ БОССА. Подсказка: сначала победите босса этой комнаты.');return true;}
      if(item.final){notify('ТЕСТОВЫЙ МАРШРУТ ЗАВЕРШЁН · СЮЖЕТНАЯ КАМПАНИЯ НЕ ИЗМЕНЕНА');return true;}
      const target=mapRuntime.nodes.get(item.targetId);if(target){hunter.position.set(target.x,target.y,target.z);currentFloorIndex=target.floorIndex;player.respawnPoint={x:target.x,y:target.y,z:target.z,loc:0,floor:target.floorIndex,floorIndex:target.floorIndex,roomId:target.id};updateDevSandboxLocationLabel(true);notify('ПЕРЕХОД ОТКРЫТ: '+target.name);}return true;
    }
    if(item.type==='devObject'){
      const object=item.object,type=String(object?.type||'');
      if(!devObjectRequirementsMet(object)){notify('ОБЪЕКТ ЗАПЕРТ — ВЫПОЛНИТЕ ПРЕДЫДУЩИЕ СОБЫТИЯ. Подсказка: '+devRequirementHint(object)+'.');return true;}
      if(item.used&&type!=='door')return true;
      if(type==='chest'){
        item.used=true;object.enabled=false;
        invalidateDevEventReport();
        if(item.mesh?.children?.[1]){item.mesh.children[1].rotation.x=-0.72;item.mesh.children[1].position.y=1.18;}
        notify('СУНДУК ОТКРЫТ · ТЕСТОВЫЙ ОБЪЕКТ. Подсказка: связанные prerequisites выполнены.');
      }else if(type==='lever'){
        item.used=true;object.enabled=false;
        invalidateDevEventReport();
        item.mesh?.traverse?.(child=>{if(child.material?.color)child.material.color.setHex(0x44bb66);});
        const targetIds=[object.targetObjectId,...(Array.isArray(object.targetObjectIds)?object.targetObjectIds:[])].map(targetId=>String(targetId||'').trim()).filter((targetId,index,all)=>!!targetId&&all.indexOf(targetId)===index);
        const targets=targetIds.map(targetId=>mapRuntime.devObjects.get(targetId)).filter(Boolean);let unlocked=0;
        targets.forEach(target=>{
          if(target.type==='devTravel'||target.type==='devShortcut'){
            target.locked=false;target.unlocked=true;if(target.object)target.object.locked=false;
            (target.linkedInteractions||[]).forEach(linked=>{linked.locked=false;if(linked.object)linked.object.locked=false;});unlocked++;
          }else if(target.object?.type==='door'){
            target.object.locked=false;setDevDoorState(target,true);unlocked++;
          }
        });
        if(unlocked)notify(unlocked>1?'ЦЕЛИ РЫЧАГА РАЗБЛОКИРОВАНЫ · DEV':'ЦЕЛЬ РЫЧАГА РАЗБЛОКИРОВАНА · DEV');
        else notify('РЫЧАГ АКТИВИРОВАН · ТЕСТОВЫЙ ОБЪЕКТ');
      }else if(type==='item'){
        item.used=true;object.enabled=false;if(item.mesh)item.mesh.visible=false;invalidateDevEventReport();
        notify('ПРЕДМЕТ ПОДОБРАН · ТЕСТОВЫЙ ОБЪЕКТ');
      }else if(type==='key'){
        item.used=true;object.enabled=false;if(item.mesh)item.mesh.visible=false;invalidateDevEventReport();
        notify('КЛЮЧ ПОДОБРАН · ТЕСТОВЫЙ ОБЪЕКТ. Подсказка: теперь доступны объекты, требующие этот ключ.');
      }else if(type==='trap'){
        item.used=true;invalidateDevEventReport();
        item.mesh?.traverse?.(child=>{if(child.material?.color)child.material.color.setHex(0x555555);});
        notify('ЛОВУШКА СРАБОТАЛА · ТЕСТОВЫЙ ОБЪЕКТ. Подсказка: повторная активация не требуется.');
      }else if(type==='door'){
        if(object.locked===true&&!object.opened){notify('ДВЕРЬ ЗАПЕРТА · ТЕСТОВЫЙ ОБЪЕКТ. Подсказка: найдите рычаг или выполните prerequisite.');return true;}
        setDevDoorState(item,object.opened!==true);
        notify(object.opened?'ДВЕРЬ ОТКРЫТА · ТЕСТОВЫЙ ОБЪЕКТ':'ДВЕРЬ ЗАКРЫТА · ТЕСТОВЫЙ ОБЪЕКТ');
      }
      return true;
    }
    if(item.type==='devItem'){
      if(item.item.type==='vial'){
        const vialGain=addVials(item.item.amount);
        if(vialGain.rejected)notify('СКЛАД ПЕРЕПОЛНЕН — ЧАСТЬ ФЛАКОНОВ НЕ ПРИНЯТА');
        else if(vialGain.stored)notify('ПОДОБРАНО: '+item.item.label+' · '+vialGain.stored+' НА СКЛАД');
      }
      else if(item.item.type==='bullet')player.bullets=Math.min(player.maxBullets,player.bullets+item.item.amount);
      else player.bloodShards+=item.item.amount;
      scene.remove(item.mesh);disposeTransientEffectResources(item.mesh);
      worldInteractables=worldInteractables.filter(other=>other!==item);notify('ПОДОБРАНО: '+item.item.label);updateHUD();return true;
    }
    return false;
  }
  function getDevSandboxFloorHeightAt(x,z,currentY,previousZ){
    if(!window.devSandboxActive||!mapRuntime)return null;
    let best=null,bestDelta=Infinity;
    mapRuntime.floorSurfaces.forEach(surface=>{
      if(x<surface.minX-0.1||x>surface.maxX+0.1||z<surface.minZ-0.1||z>surface.maxZ+0.1)return;
      const delta=Math.abs(surface.y-currentY);if(surface.y<=currentY+0.65&&surface.y>=currentY-1.35&&delta<bestDelta){best=surface.y;bestDelta=delta;}
    });
    if(best!==null)return best;
    return currentY;
  }
  function findDevFloorIndex(y){let best=0,delta=Infinity;LEVEL_Y.forEach((v,i)=>{const d=Math.abs(y-v);if(d<delta){delta=d;best=i;}});return best;}
  function updateDevSandboxLocationLabel(show){
    if(!window.devSandboxActive||!hunter||!mapRuntime)return;
    const floor=findDevFloorIndex(hunter.position.y),room=[...mapRuntime.nodes.values()].filter(r=>r.floorIndex===floor).sort((a,b)=>Math.hypot(a.x-hunter.position.x,a.z-hunter.position.z)-Math.hypot(b.x-hunter.position.x,b.z-hunter.position.z))[0];
    currentFloorIndex=floor;
    const title=room?room.name:'Переход';$('locName').textContent='DEV MAP · '+(room?room.areaId.toUpperCase():'')+' · '+title;
    if(show){$('locName').classList.remove('show');void $('locName').offsetWidth;$('locName').classList.add('show');}
  }
  function teleportDevToTarget(targetId){
    if(!window.devSandboxActive||!mapRuntime?.loaded||!hunter){notify?.('СНАЧАЛА ЗАПУСТИТЕ DEV-КАРТУ');return false;}
    const value=String(targetId||''),separator=value.indexOf(':'),kind=separator>=0?value.slice(0,separator):'',id=separator>=0?value.slice(separator+1):value;
    let target=kind==='room'?mapRuntime.nodes.get(id):kind==='object'?mapRuntime.devObjects.get(id):null;
    if(!target){statusMessage='Цель телепортации не найдена: '+id;renderSandboxSettings();return false;}
    const x=Number(target.x),z=Number(target.z),y=Number(target.y)||0;
    if(![x,y,z].every(Number.isFinite))return false;
    hunter.position.set(x,y,z);hunter.rotation.set(0,Math.PI,0);currentFloorIndex=target.floorIndex??findDevFloorIndex(y);
    player.isDead=false;player.respawnPoint={x,y,z,loc:0,floor:currentFloorIndex,floorIndex:currentFloorIndex,roomId:kind==='room'?target.id:target.roomId};
    camera.position.set(x,y+Math.max(6,cameraHeight),z+cameraDistance);camera.lookAt(x,y+2.4,z);
    updateDevSandboxLocationLabel(true);$('settingsMenu')?.classList.remove('active');
    notify(kind==='room'?'ТЕЛЕПОРТ К КОМНАТЕ · DEV':'ТЕЛЕПОРТ К ОБЪЕКТУ · DEV');return true;
  }
  function populateDevTestTargets(){
    const select=$('devTestTarget');if(!select)return;
    const previous=select.value;select.innerHTML='';
    const empty=document.createElement('option');empty.value='';empty.textContent='Выберите комнату или объект…';select.appendChild(empty);
    if(mapRuntime?.loaded){
      [...mapRuntime.nodes.values()].sort((a,b)=>String(a.name).localeCompare(String(b.name),'ru')).forEach(room=>{const option=document.createElement('option');option.value='room:'+room.id;option.textContent='Комната · '+(room.name||room.id);select.appendChild(option);});
      [...mapRuntime.devObjects.entries()].sort((a,b)=>String(a[1].label||a[0]).localeCompare(String(b[1].label||b[0]),'ru')).forEach(([id,object])=>{const option=document.createElement('option');option.value='object:'+id;option.textContent='Объект · '+(object.object?.name||object.label||id)+' · '+id;select.appendChild(option);});
    }
    if([...select.options].some(option=>option.value===previous))select.value=previous;
  }
  function devEventReport(){
    if(!window.devSandboxActive||!mapRuntime?.loaded)return 'Запустите dev-карту, чтобы увидеть состояние событий.';
    if(devEventReportCache.runtime===mapRuntime&&devEventReportCache.revision===devEventReportRevision)return devEventReportCache.text;
    const entries=new Map();
    mapRuntime.nodes.forEach(room=>(room.objects||[]).forEach(object=>{
      const type=String(object.type||'');
      if(object.id&&(object.requiresObjectIds?.length||object.requiresAnyObjectIds?.length||['chest','lever','item','key','trap','door','lift','rope','stair'].includes(type)))entries.set(object.id,{object,room});
    }));
    const counts={done:0,ready:0,blocked:0};const lines=[];
    entries.forEach(({object,room},id)=>{
      const interaction=mapRuntime.devObjects.get(id),requiredIds=Array.isArray(object.requiresObjectIds)?object.requiresObjectIds.map(requiredId=>String(requiredId||'').trim()).filter(Boolean):[],alternativeIds=Array.isArray(object.requiresAnyObjectIds)?object.requiresAnyObjectIds.map(requiredId=>String(requiredId||'').trim()).filter(Boolean):[];
      const unmet=requiredIds.filter(requiredId=>{const prerequisite=mapRuntime.devObjects.get(requiredId);return !prerequisite||(prerequisite.used!==true&&prerequisite.unlocked!==true&&prerequisite.object?.opened!==true);});
      const alternativeCount=Math.max(1,Math.min(alternativeIds.length||1,Math.floor(Number(object.requiresAnyCount)||1)));
      const alternativeMet=!alternativeIds.length||alternativeIds.filter(requiredId=>{const prerequisite=mapRuntime.devObjects.get(requiredId);return !!prerequisite&&(prerequisite.used===true||prerequisite.unlocked===true||prerequisite.object?.opened===true);}).length>=alternativeCount;
      const completed=!!interaction&&(interaction.used===true||interaction.unlocked===true||interaction.object?.opened===true);
      const blocked=!completed&&(unmet.length>0||!alternativeMet||interaction?.locked===true||object.locked===true);
      const state=completed?'ВЫПОЛНЕНО':blocked?'ЗАБЛОКИРОВАНО':'ДОСТУПНО';counts[completed?'done':blocked?'blocked':'ready']++;
      const suffix=[unmet.length?'требует: '+unmet.join(', '):'',alternativeIds.length&&!alternativeMet?'нужно '+alternativeCount+' из: '+alternativeIds.join(', '):''].filter(Boolean).join(' · ');
      lines.push(`${state} · ${object.name||id} [${id}] · ${room.name||room.id}${suffix}`);
      if(object.type==='lever'){
        const targetIds=[object.targetObjectId,...(Array.isArray(object.targetObjectIds)?object.targetObjectIds:[])].map(targetId=>String(targetId||'').trim()).filter((targetId,index,all)=>!!targetId&&all.indexOf(targetId)===index);
        if(targetIds.length)lines.push('  цели рычага: '+targetIds.map(targetId=>{const target=mapRuntime.devObjects.get(targetId);return `${targetId}=${target?.unlocked===true?'разблокирована':'закрыта'}`;}).join(', '));
      }
    });
    lines.sort((a,b)=>a.localeCompare(b,'ru'));
    const text=`СОБЫТИЯ DEV · выполнено: ${counts.done} · доступно: ${counts.ready} · заблокировано: ${counts.blocked}\n${lines.length?lines.join('\n'):'Интерактивных событий на карте не найдено.'}`;
    devEventReportCache={runtime:mapRuntime,revision:devEventReportRevision,text};return text;
  }
  function renderDevEventReport(){const report=$('devEventReport');if(report)report.textContent=devEventReport();}
  function drawDevSandboxMinimap(ctx,canvas){
    if(!mapRuntime||!hunter)return false;
    const w=canvas.width,h=canvas.height,all=[...mapRuntime.nodes.values()],scale=Math.min((w-24)/Math.max(1,stageBounds.maxX-stageBounds.minX),(h-30)/Math.max(1,stageBounds.maxZ-stageBounds.minZ));
    ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,w,h);
    const ox=w/2-hunter.position.x*scale,oz=h/2-hunter.position.z*scale;
    const floor=findDevFloorIndex(hunter.position.y);
    ctx.fillStyle='#939ca2';wallColliders.forEach(box=>{if(Math.abs(box.floorY-LEVEL_Y[floor])>5)return;ctx.fillRect(box.minX*scale+ox,box.minZ*scale+oz,Math.max(1,(box.maxX-box.minX)*scale),Math.max(1,(box.maxZ-box.minZ)*scale));});
    all.filter(r=>r.floorIndex===floor).forEach(room=>{ctx.fillStyle=room.kind==='boss'?'#b65b51':'#657d86';ctx.fillRect(room.x*scale+ox-2.5,room.z*scale+oz-2.5,5,5);});
    enemies.forEach(e=>{if(Math.abs(e.floorY-LEVEL_Y[floor])>2)return;ctx.fillStyle=e.type==='boss'?'#e44b3f':'#e58848';ctx.beginPath();ctx.arc(e.mesh.position.x*scale+ox,e.mesh.position.z*scale+oz,e.type==='boss'?4:2,0,Math.PI*2);ctx.fill();});
    ctx.fillStyle='#38dd72';ctx.beginPath();ctx.arc(w/2,h/2,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d6c590';ctx.font='bold 10px Cinzel,serif';ctx.textAlign='center';ctx.fillText('ЭТАЖ '+(floor+1)+'/5',w/2,h-5);return true;
  }
  function captureCampaignState(){
    const keys=['hp','maxHp','stamina','maxStamina','level','echoes','vials','bullets','maxBullets','insight','bloodShards','weaponLevel','weaponDurability','maxWeaponDurability','stats','weaponMode','bloodGems','availableGems','ngPlus','deaths','kills','bossesKilled','tools','unlockedLocations','seenBosses','bestKills','maxCombo'];
    const data={};keys.forEach(k=>{try{data[k]=JSON.parse(JSON.stringify(player[k]));}catch(e){data[k]=player[k];}});
    return {player:data,respawnPoint:player.respawnPoint?cloneJSON(player.respawnPoint):null,position:hunter?{x:hunter.position.x,y:hunter.position.y,z:hunter.position.z,rotationX:hunter.rotation.x,rotationY:hunter.rotation.y,rotationZ:hunter.rotation.z}:null,cameraPosition:camera?{x:camera.position.x,y:camera.position.y,z:camera.position.z,rotationX:camera.rotation.x,rotationY:camera.rotation.y,rotationZ:camera.rotation.z}:null,cameraAngle,currentFloorIndex,bloodStain:typeof bloodStain!=='undefined'&&bloodStain?cloneJSON(bloodStain):null,location:currentLocation,campaignProgress:cloneJSON(campaignProgress),achievements:cloneJSON(unlockedAchievements),bestiary:cloneJSON(discoveredBestiary),perfectDodgeCount,parryCount};
  }
  function exitSandbox(reloadCampaign=true){
    if(!window.devSandboxActive&&!snapshot)return false;
    if(reloadCampaign&&snapshot&&typeof window.cancelPendingDeathRespawn==='function')window.cancelPendingDeathRespawn();
    window.devSandboxActive=false;
    if(typeof window.restoreCanonicalDungeonPreset==='function')window.restoreCanonicalDungeonPreset();
    if($('settingsMenu'))$('settingsMenu').classList.remove('active');
    if(reloadCampaign&&snapshot){
      const saved=snapshot;Object.assign(player,cloneJSON(saved.player));campaignProgress=cloneJSON(saved.campaignProgress);unlockedAchievements=cloneJSON(saved.achievements);discoveredBestiary=cloneJSON(saved.bestiary);perfectDodgeCount=saved.perfectDodgeCount;parryCount=saved.parryCount;
      if(typeof bloodStain!=='undefined')bloodStain=saved.bloodStain?cloneJSON(saved.bloodStain):null;
      currentLocation=saved.location;const loc=currentLocation;snapshot=null;loadLocation(loc);
      player.respawnPoint=saved.respawnPoint?cloneJSON(saved.respawnPoint):null;
      if(hunter&&saved.position){
        hunter.position.set(saved.position.x,saved.position.y,saved.position.z);
        hunter.rotation.set(saved.position.rotationX,saved.position.rotationY,saved.position.rotationZ);
      }
      if(camera&&saved.cameraPosition){
        camera.position.set(saved.cameraPosition.x,saved.cameraPosition.y,saved.cameraPosition.z);
        camera.rotation.set(saved.cameraPosition.rotationX,saved.cameraPosition.rotationY,saved.cameraPosition.rotationZ);
      }
      if(Number.isFinite(saved.cameraAngle))cameraAngle=saved.cameraAngle;
      if(Number.isInteger(saved.currentFloorIndex))currentFloorIndex=saved.currentFloorIndex;
      gameMode=GameMode.PLAYING;updateStageLocationLabel(true);updateHUD();startAmbient();notify('ВОЗВРАТ В СЮЖЕТНУЮ КАМПАНИЮ');
    }
    if(!reloadCampaign)snapshot=snapshot||captureCampaignState();
    return true;
  }
  async function selectDungeonPreset(presetId){
    const id=Number(presetId);
    if(!Number.isInteger(id)||id<1||id>5){statusMessage='Неизвестный игровой слот. Доступны P1–P5.';renderSandboxSettings();return;}
    if(id>=3){
      try{await applyEditorSlot(id);}
      catch(error){statusMessage='Не удалось запустить редакторский слот P'+id+': '+error.message;renderSandboxSettings();}
      return;
    }
    if(id<3){
      if(player.isDead){statusMessage='Дождитесь завершения восстановления после смерти перед запуском пресета.';renderSandboxSettings();return;}
      try{
        if(typeof window.startDungeonDevPreset!=='function')throw new Error('Загрузчик игровых пресетов ещё не готов.');
        if(!snapshot)snapshot=captureCampaignState();
        statusMessage=`Загружаю игровой Preset ${id}…`;renderSandboxSettings();
        await window.startDungeonDevPreset(id);
        statusMessage=`Preset ${id} загружен. Нажмите F9, чтобы вернуться в кампанию.`;
        if($('settingsMenu'))$('settingsMenu').classList.remove('active');
        if(typeof updateHUD==='function')updateHUD();
        if(typeof notify==='function')notify(`ИГРОВОЙ PRESET ${id} ЗАГРУЖЕН · F9 ДЛЯ ВОЗВРАТА`);
      }catch(error){
        if(snapshot)exitSandbox(true);
        statusMessage='Не удалось загрузить игровой пресет; кампания восстановлена: '+error.message;renderSandboxSettings();
        if(typeof notify==='function')notify('ОШИБКА PRESET · ВОЗВРАТ В КАМПАНИЮ');
      }
      return;
    }
  }
  function renderSandboxSettings(){
    const c=$('settingsContent');if(!c)return;
    const activePreset=Number(window.BB_ACTIVE_DUNGEON_PRESET)||0;
    const existing=c.querySelector&&c.querySelector('#devMapStatus');
    if(!existing){
      c.innerHTML='<section class="dev-map-panel"><div class="dev-map-title">ТЕСТОВАЯ КАРТА · DEV</div><p class="dev-map-status" id="devMapStatus" role="status" aria-live="polite"></p><div class="dev-map-title dev-map-title-spaced">ШТАТНЫЕ ПРЕСЕТЫ ПАУЧЬЕГО ЗАМКА</div><div class="dev-map-actions dev-world-presets"><button type="button" data-dev-dungeon-preset="1" class="'+(activePreset===1?'primary':'')+'">P1 · ИГРОВОЙ КАНОН</button><button type="button" data-dev-dungeon-preset="2" class="'+(activePreset===2?'primary':'')+'">P2 · ИГРОВОЙ МАРШРУТ</button></div><p class="dev-map-note">P1/P2 — встроенные runtime-карты Паучьего замка. Они не перезаписываются редактором.</p><div class="dev-map-title dev-map-title-spaced">РЕДАКТОРСКИЕ СЛОТЫ P1–P5</div><p class="dev-map-note">Редактор карты открывается внутри игры. Каждый редакторский слот хранится отдельно и запускается как тестовая 3D-карта; редакторские данные не изменяют штатные runtime-файлы P1/P2.</p><div class="dev-map-actions dev-world-presets"><button type="button" data-dev-dungeon-preset="3">P3 · РЕДАКТОР</button><button type="button" data-dev-dungeon-preset="4">P4 · РЕДАКТОР</button><button type="button" data-dev-dungeon-preset="5">P5 · РЕДАКТОР</button></div><div class="dev-map-actions"><button type="button" id="devMapEditorToggle" class="primary">ОТКРЫТЬ РЕДАКТОР КАРТЫ</button><button type="button" id="devMapEditorApply">ПРИМЕНИТЬ РЕДАКТОРСКИЙ P1</button></div><div id="devMapEditorWrap" class="dev-map-editor-frame-wrap" hidden><iframe id="devMapEditorFrame" title="Встроенный редактор карт Bloodborne" loading="lazy" referrerpolicy="same-origin"></iframe></div><div class="dev-map-title dev-map-title-spaced">БЫСТРОЕ ТЕСТИРОВАНИЕ</div><p class="dev-map-note">Телепортируйтесь к комнате или dev-объекту, чтобы проверять геометрию и цепочки событий без долгого перехода по карте.</p><div class="dev-map-actions"><select id="devTestTarget" aria-label="Цель телепортации"></select><button type="button" id="devTestTeleport" class="primary">ТЕЛЕПОРТ К ЦЕЛИ</button></div><div class="dev-map-title dev-map-title-spaced">ОТЧЁТ СОБЫТИЙ</div><button type="button" id="devEventReportRefresh">ОБНОВИТЬ ОТЧЁТ СОБЫТИЙ</button><pre id="devEventReport" class="dev-event-report"></pre><div class="dev-map-actions dev-map-actions-spaced"><button type="button" id="devDungeonExit" class="primary">ВЕРНУТЬСЯ В КАМПАНИЮ · F9</button><button type="button" id="devMapClearProgress">СБРОСИТЬ ЗАЧИСТКУ КОМНАТ</button><button type="button" id="devMapResetEvents">СБРОСИТЬ СОБЫТИЯ И ПЕРЕЗАПУСТИТЬ DEV</button></div><details class="dev-map-legacy"><summary>Legacy-адаптер · импорт старых данных</summary><div class="dev-map-actions"><button type="button" id="devMapLoad">ЗАГРУЗИТЬ LEGACY MAP</button><button type="button" id="devMapApply" class="primary">ПРИМЕНИТЬ LEGACY</button></div><p class="dev-map-note">Для совместимости читается bb-map-editor-v1 или assets/maps/editor/level.json; новые карты сохраняются раздельно по слотам P1–P5.</p></details></section>';
      document.querySelector('.settings-panel')?.classList.add('dev-editor-expanded');
      c.querySelectorAll('[data-dev-dungeon-preset]').forEach(button=>button.addEventListener('click',()=>selectDungeonPreset(button.dataset.devDungeonPreset)));
      $('devDungeonExit')?.addEventListener('click',()=>exitSandbox(true));
      $('devTestTeleport')?.addEventListener('click',()=>teleportDevToTarget($('devTestTarget')?.value));
      $('devEventReportRefresh')?.addEventListener('click',renderDevEventReport);
      $('devMapClearProgress')?.addEventListener('click',clearDevRoomProgress);
      $('devMapResetEvents')?.addEventListener('click',resetDevEventProgress);
      $('devMapLoad')?.addEventListener('click',async()=>{try{statusMessage='Загружаю legacy-карту…';renderSandboxSettings();await loadEditorMap();renderSandboxSettings();}catch(e){statusMessage='Ошибка загрузки: '+e.message;renderSandboxSettings();}});
      $('devMapApply')?.addEventListener('click',()=>{try{if(!gameData)throw new Error('Сначала загрузите карту.');applyInProgress=true;buildLevelFromJSON(gameData);}catch(e){statusMessage='Ошибка сборки: '+e.message;console.error('[BB dev map]',e);renderSandboxSettings();}finally{applyInProgress=false;}});
      $('devMapEditorToggle')?.addEventListener('click',()=>{
        const wrap=$('devMapEditorWrap'),frame=$('devMapEditorFrame');if(!wrap||!frame)return;
        wrap.hidden=!wrap.hidden;
        if(!wrap.hidden&&!frame.dataset.loaded){frame.addEventListener('load',()=>{frame.dataset.loaded='true';sendEditorSlotInit(frame,selectedEditorSlot);},{once:true});frame.src=assetUrl(GameAssets.editor.document)+'&embedded=1';}
      });
      $('devMapEditorApply')?.addEventListener('click',async()=>{try{await applyEditorSlot(selectedEditorSlot);}catch(error){statusMessage='Ошибка применения редакторского P'+selectedEditorSlot+': '+error.message;renderSandboxSettings();}});
      window.addEventListener('message',event=>{
        const frame=$('devMapEditorFrame');if(!frame||event.source!==frame.contentWindow||event.origin!==window.location.origin)return;
        const message=event.data;if(!message||message.channel!=='bb-map-editor')return;
        if(message.type==='BB_MAP_EDITOR_READY'){sendEditorSlotInit(frame,selectedEditorSlot);return;}
        if(message.type==='BB_MAP_EDITOR_SELECT_SLOT'||message.type==='BB_MAP_EDITOR_REQUEST_SLOT'){
          const slot=Number(message.slot);if(!Number.isInteger(slot)||slot<1||slot>5)return;
          selectedEditorSlot=slot;const apply=$('devMapEditorApply');if(apply)apply.textContent='ПРИМЕНИТЬ РЕДАКТОРСКИЙ P'+slot;
          sendEditorSlotInit(frame,slot);return;
        }
        if(message.type==='BB_MAP_EDITOR_SAVE'){
          try{saveEditorSlotMap(message.slot,message.map);const apply=$('devMapEditorApply');if(apply)apply.textContent='ПРИМЕНИТЬ РЕДАКТОРСКИЙ P'+selectedEditorSlot;const status=$('devMapStatus');if(status)status.textContent=statusMessage+' Источник: '+sourceLabel+'.';}
          catch(error){statusMessage='Сохранение редакторского слота отклонено: '+error.message;const status=$('devMapStatus');if(status)status.textContent=statusMessage;}
          return;
        }
        if(message.type==='BB_MAP_EDITOR_APPLY'){
          applyEditorSlot(message.slot,message.map).catch(error=>{statusMessage='Ошибка запуска редакторского слота: '+error.message;renderSandboxSettings();});
        }
      });
    }
    const status=$('devMapStatus');if(status)status.textContent=statusMessage+(sourceLabel?' Источник: '+sourceLabel+'.':'');
    const apply=$('devMapEditorApply');if(apply)apply.textContent='ПРИМЕНИТЬ РЕДАКТОРСКИЙ P'+selectedEditorSlot;
    populateDevTestTargets();
    renderDevEventReport();
  }
  function hexBytes(hex){
    const bytes=new Uint8Array(hex.length/2);
    for(let i=0;i<bytes.length;i++)bytes[i]=parseInt(hex.slice(i*2,i*2+2),16);
    return bytes;
  }
  async function verifyDevPassword(password){
    const subtle=window.crypto&&window.crypto.subtle;
    if(!subtle)throw new Error('Проверка пароля недоступна в этом браузере.');
    const key=await subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
    const derived=await subtle.deriveBits({name:'PBKDF2',salt:hexBytes(DEV_PASSWORD_SALT),iterations:DEV_PASSWORD_ITERATIONS,hash:'SHA-256'},key,256);
    const actual=Array.from(new Uint8Array(derived),byte=>byte.toString(16).padStart(2,'0')).join('');
    let difference=actual.length^DEV_PASSWORD_HASH.length;
    for(let i=0;i<Math.max(actual.length,DEV_PASSWORD_HASH.length);i++)difference|=(actual.charCodeAt(i)||0)^(DEV_PASSWORD_HASH.charCodeAt(i)||0);
    return difference===0;
  }
  function showDevAuthDialog(){
    const overlay=$('devAuthOverlay'),input=$('devPasswordInput'),submit=$('devAuthSubmit'),status=$('devAuthStatus');
    if(!overlay||!input||!submit||!status){if(typeof notify==='function')notify('ОШИБКА: НЕ НАЙДЕНО ОКНО ВХОДА DEV');return;}
    overlay.hidden=false;
    if(devPasswordLocked){
      input.value='';input.disabled=true;submit.disabled=true;
      status.textContent='ВХОД ЗАБЛОКИРОВАН ДО ПЕРЕЗАГРУЗКИ СТРАНИЦЫ.';
    }else{
      input.disabled=false;submit.disabled=devPasswordVerificationPending;
      status.textContent='Введите пароль. Осталось попыток: '+(DEV_MAX_PASSWORD_ATTEMPTS-devPasswordAttempts)+'.';
      if(!devPasswordVerificationPending)input.focus();
    }
  }
  function openDevToolsPanel(){
    openSettingsMenu();updateToolAvailability();
    document.querySelector('#devSandboxSettingsTab')?.click();
  }
  function requestDevAccess(){
    updateToolAvailability();
    if(devPasswordLocked){showDevAuthDialog();return;}
    if(devAuthenticatedThisPage){toolsEnabled=true;updateToolAvailability();openDevToolsPanel();return;}
    showDevAuthDialog();
  }
  function updateToolAvailability(){
    window.devSandboxToolsEnabled=toolsEnabled;
    const constructorButton=$('devConstructorBtn');
    if(constructorButton){
      constructorButton.textContent=toolsEnabled?'🛠 ОТКРЫТЬ ТЕСТОВУЮ КАРТУ':'🔐 ВХОД В DEV';
      constructorButton.setAttribute('aria-label',toolsEnabled?'Открыть конструктор и переключение пресетов':'Войти в dev-инструменты');
    }
    let tab=$('devSandboxSettingsTab');
    if(toolsEnabled&&!tab){tab=document.createElement('button');tab.id='devSandboxSettingsTab';tab.type='button';tab.className='settings-tab';tab.dataset.stab='devmap';tab.textContent='🧪 ТЕСТОВАЯ КАРТА';document.querySelector('.settings-tabs')?.appendChild(tab);tab.addEventListener('click',()=>{document.querySelectorAll('.settings-tab').forEach(t=>t.classList.remove('active'));tab.classList.add('active');renderSettingsTab('devmap');});}
    if(tab)tab.hidden=!toolsEnabled;
  }
  function initializeLevelSandboxUI(){
    updateToolAvailability();
    const constructorButton=$('devConstructorBtn');
    constructorButton?.addEventListener('click',event=>{
      event.preventDefault();event.stopPropagation();
      requestDevAccess();
    });
    $('devAuthForm')?.addEventListener('submit',async event=>{
      event.preventDefault();
      if(devPasswordLocked||devPasswordVerificationPending)return;
      const input=$('devPasswordInput'),submit=$('devAuthSubmit'),status=$('devAuthStatus');
      const password=input.value;input.value='';submit.disabled=true;devPasswordVerificationPending=true;
      try{
        if(!await verifyDevPassword(password)){
          devPasswordAttempts++;
          if(devPasswordAttempts>=DEV_MAX_PASSWORD_ATTEMPTS){
            devPasswordLocked=true;input.disabled=true;
            status.textContent='ВХОД ЗАБЛОКИРОВАН ДО ПЕРЕЗАГРУЗКИ СТРАНИЦЫ.';
          }else{
            status.textContent='Неверный пароль. Осталось попыток: '+(DEV_MAX_PASSWORD_ATTEMPTS-devPasswordAttempts)+'.';
          }
          return;
        }
        devAuthenticatedThisPage=true;toolsEnabled=true;
        $('devAuthOverlay').hidden=true;updateToolAvailability();openDevToolsPanel();
        if(typeof notify==='function')notify('DEV-ИНСТРУМЕНТЫ ВКЛЮЧЕНЫ');
      }catch(error){
        status.textContent=error.message||'Не удалось проверить пароль.';
      }finally{
        devPasswordVerificationPending=false;
        if(!devPasswordLocked)submit.disabled=false;
      }
    });
    $('devAuthCancel')?.addEventListener('click',()=>{$('devAuthOverlay').hidden=true;});
    window.addEventListener('storage',e=>{
      if(e.key!==EDITOR_KEY||!e.newValue)return;
      try{const parsed=JSON.parse(e.newValue);validateEditorMap(parsed);editorData=parsed;gameData=toGameJSON(parsed);sourceLabel='MAP.html · обновлено в другой вкладке';statusMessage='Редактор сохранил новую версию. Нажмите «Применить», чтобы обновить сцену.';if($('settingsContent')&&document.querySelector('.settings-tab.active')?.dataset.stab==='devmap')renderSandboxSettings();}
      catch(err){statusMessage='Сохранение редактора отклонено: '+err.message;}
    });
    document.addEventListener('keydown',e=>{if(toolsEnabled&&e.code==='F9'&&!isTextEntryTarget(e.target)){e.preventDefault();if(window.devSandboxActive)exitSandbox(true);else{openSettingsMenu();updateToolAvailability();document.querySelector('#devSandboxSettingsTab')?.click();}}});
  }
  window.toGameJSON=toGameJSON;
  window.buildLevelFromJSON=buildLevelFromJSON;
  window.updateLevelSandbox=updateLevelSandbox;
  window.onDevSandboxBossDefeated=onDevSandboxBossDefeated;
  window.handleDevSandboxInteraction=handleDevSandboxInteraction;
  window.getDevSandboxFloorHeightAt=getDevSandboxFloorHeightAt;
  window.updateDevSandboxLocationLabel=updateDevSandboxLocationLabel;
  window.drawDevSandboxMinimap=drawDevSandboxMinimap;
  window.exitDevMapSandbox=()=>exitSandbox(true);
  window.renderSandboxSettings=renderSandboxSettings;
  window.clearDevRoomProgress=clearDevRoomProgress;
  window.resetDevEventProgress=resetDevEventProgress;
  window.teleportDevToTarget=teleportDevToTarget;
  window.devEventReport=devEventReport;
  window.initializeLevelSandboxUI=initializeLevelSandboxUI;
  window.resetDevSandboxTracking=()=>{mapRuntime=null;devMaterials=new Map();devSharedBoxGeometry=null;devSharedFloorGeometry=null;window.devSandboxActive=false;};
})();

;

/* --- js/ui/tutorial.js --- */
/* Независимый адаптивный туториал. Игровые правила и физику не изменяет. */
(()=>{
  'use strict';
  const STORAGE_KEY='bb_tutorial_completed_v1';
  const SHOW_ON_START_KEY='bb_tutorial_show_on_start_v1';
  const STEP_ACTIONS=['move','camera','attack','health','heal','map','lockon'];
  const state={active:false,adapting:false,waitingForTarget:false,step:0,cameraMotion:0,timer:null,started:false,mapOpened:false};
  let overlay,card,focus,headline,detail,status,skipButton;
  let lockObserver=null,observedLockButton=null;

  const coarsePointer=()=>{
    try{
      // Сенсорный Windows-ПК может иметь maxTouchPoints > 0, но играть мышью.
      // Точный указатель и hover должны иметь приоритет, иначе desktop tutorial
      // ошибочно показывает мобильные подсказки и ждёт touch-кнопки.
      const fine=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if(fine)return false;
      return window.matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints||0)>0;
    }catch(error){return (navigator.maxTouchPoints||0)>0;}
  };
  const deviceLabel=()=>coarsePointer()?'mobile':'desktop';
  const stepAction=()=>STEP_ACTIONS[state.step];
  const isLockOnStep=()=>stepAction()==='lockon';
  const currentAction=()=>state.active&&!state.adapting?stepAction():null;
  const allowed=(action)=>{
    if(state.active&&isLockOnStep()&&!lockOnTargetReady())waitForLockOnTarget();
    return !state.active||state.adapting||currentAction()===action;
  };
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
      if(isLockOnStep()&&!lockOnTargetReady()){waitForLockOnTarget();return;}
      const action=currentAction();
      const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code);
      if(action==='move'&&movement)return;
      if(action==='heal'&&event.code==='KeyQ'){completeAction('heal');return;}
      if(action==='lockon'&&event.code==='KeyC'){completeAction('lockon');return;}
      stopEvent(event);
    },true);
    ['pointerdown','mousedown','touchstart','click'].forEach(type=>document.addEventListener(type,event=>{
      if(!state.active||state.adapting||isSkipTarget(event.target))return;
      if(isLockOnStep()&&!lockOnTargetReady()){waitForLockOnTarget();return;}
      const action=currentAction();
      if(action==='health'){nextStep();stopEvent(event);return;}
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
      if(wasOpen&&!isOpen&&state.active&&stepAction()==='map'&&!state.adapting)completeAction('map');
      else if(isOpen&&state.active&&stepAction()==='map'&&!state.adapting){
        headline.textContent='Карта. Нажмите крестик ×, чтобы закрыть карту и продолжить.';
        positionFocus();requestAnimationFrame(positionFocus);
      }
    });
    observer.observe(mapOverlay,{attributes:true,attributeFilter:['class']});
  }

  function ensureUi(){
    if(overlay)return;
    overlay=document.createElement('div');overlay.id='tutorialOverlay';overlay.setAttribute('aria-live','polite');
    overlay.innerHTML='<div class="tutorial-focus" aria-hidden="true"></div><div class="tutorial-proxy-label" aria-hidden="true"></div><section id="tutorialCard" role="status"><div id="tutorialHeadline"></div><div id="tutorialDetail"></div><div id="tutorialStatus"></div><button id="tutorialSkip" type="button">Пропустить обучение</button></section>';
    document.body.appendChild(overlay);
    status=document.createElement('div');status.id='tutorialAdaptNotice';
    document.body.appendChild(status);
    card=overlay.querySelector('#tutorialCard');focus=overlay.querySelector('.tutorial-focus');headline=overlay.querySelector('#tutorialHeadline');detail=overlay.querySelector('#tutorialDetail');skipButton=overlay.querySelector('#tutorialSkip');
    skipButton.addEventListener('click',skip);
    const reposition=()=>{syncLockOnStep();positionFocus();};
    window.addEventListener('resize',reposition);
    window.addEventListener('orientationchange',reposition);
    watchStagePlan();
  }

  function focusBox(){
    const mobile=deviceLabel()==='mobile',action=stepAction();
    let rect=null,label='';
    if(action==='lockon'){
      const el=document.getElementById('btnLockOn');
      if(el)rect=el.getBoundingClientRect();label=mobile?'ЗАХВАТ ЦЕЛИ':'C · ЗАХВАТ ЦЕЛИ';
    }else if(action==='move'){
      if(mobile){const el=document.getElementById('leftStick');if(el)rect=el.getBoundingClientRect();label='ЛЕВЫЙ СТИК';}
      else{rect={left:window.innerWidth*.5-90,top:window.innerHeight*.7,width:180,height:96};label='W  A  S  D';}
    }else if(action==='camera'){
      if(mobile){rect={left:window.innerWidth*.72-70,top:window.innerHeight*.52-65,width:140,height:130};label='ОБЗОР: ПРОВЕДИТЕ СПРАВА';}
      else{rect={left:window.innerWidth*.76-78,top:window.innerHeight*.48-58,width:156,height:116};label='ПОВЕРНИТЕ МЫШЬ';}
    }else if(action==='attack'){
      if(mobile){const el=document.getElementById('btnAttack');if(el)rect=el.getBoundingClientRect();label='АТАКА';}
      else{rect={left:window.innerWidth*.5-80,top:window.innerHeight*.68,width:160,height:94};label='ЛКМ';}
    }else if(action==='health'){
      const el=document.querySelector('.hp-wrap .hp-bg')||document.getElementById('hpFill');
      if(el)rect=el.getBoundingClientRect();label='ЗДОРОВЬЕ';
    }else if(action==='heal'){
      const el=mobile?document.getElementById('btnVial'):document.querySelector('#desktopControlsHint .desktop-hint-line:nth-child(2)');
      if(el)rect=el.getBoundingClientRect();label=mobile?'КНОПКА ЛЕЧЕНИЯ':'Q · ЛЕЧЕНИЕ';
    }else if(action==='map'){
      const el=document.getElementById(state.mapOpened?'stagePlanClose':'minimapCanvas');
      if(el)rect=el.getBoundingClientRect();
      label=state.mapOpened?'':(mobile?'МИНИ-КАРТА':'КЛИКНИТЕ ПО МИНИ-КАРТЕ');
    }
    return {rect,label};
  }
  function positionFocus(){
    if(!focus||!state.active)return;
    if(isLockOnStep()&&!lockOnTargetReady()){waitForLockOnTarget();return;}
    const {rect,label}=focusBox();if(!rect)return;
    const compact=stepAction()==='map'&&state.mapOpened;
    const pad=compact?6:(deviceLabel()==='mobile'?12:10);
    focus.style.left=`${rect.left+rect.width/2}px`;focus.style.top=`${rect.top+rect.height/2}px`;
    focus.style.width=`${Math.max(compact?44:64,rect.width+pad*2)}px`;focus.style.height=`${Math.max(compact?44:56,rect.height+pad*2)}px`;
    focus.style.borderRadius=(stepAction()==='camera'&&deviceLabel()==='mobile')?'24px':'16px';
    overlay.querySelector('.tutorial-proxy-label').textContent=label;
    overlay.querySelector('.tutorial-proxy-label').style.left=`${rect.left+rect.width/2}px`;
    overlay.querySelector('.tutorial-proxy-label').style.top=`${rect.top+rect.height/2}px`;
  }
  function lockOnTargetReady(){
    if(gameMode!==GameMode.PLAYING||typeof getNearestLockOnTarget!=='function')return false;
    const target=getNearestLockOnTarget();
    if(!target||target.hp<=0||target._defeated)return false;
    const button=document.getElementById('btnLockOn');
    if(!button||button.hidden||button.disabled||!button.classList.contains('is-visible'))return false;
    const rect=button.getBoundingClientRect();
    if(rect.width<=0||rect.height<=0)return false;
    const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
    if(x<0||x>=window.innerWidth||y<0||y>=window.innerHeight)return false;
    if(typeof window.getComputedStyle==='function'){
      for(let node=button;node;node=node.parentElement){
        const style=window.getComputedStyle(node);
        if(node.hidden||style.display==='none'||style.visibility==='hidden'||style.visibility==='collapse'||Number.parseFloat(style.opacity)===0)return false;
        if(node===button&&style.pointerEvents==='none')return false;
      }
    }
    if(typeof document.elementFromPoint==='function'){
      const hit=document.elementFromPoint(x,y);
      if(!hit||(hit!==button&&!button.contains(hit)))return false;
    }
    return true;
  }
  function observeLockOnButton(){
    const button=document.getElementById('btnLockOn');
    if(button===observedLockButton)return;
    if(lockObserver)lockObserver.disconnect();
    lockObserver=null;observedLockButton=button;
    if(button&&typeof MutationObserver!=='undefined'){
      lockObserver=new MutationObserver(syncLockOnStep);
      lockObserver.observe(button,{attributes:true,attributeFilter:['class','style','hidden','disabled','aria-hidden']});
    }
  }
  function startLockOnWatcher(){
    clearTimer();observeLockOnButton();
    state.timer=setInterval(syncLockOnStep,150);
  }
  function stopLockOnWatcher(){
    clearTimer();
    if(lockObserver)lockObserver.disconnect();
    lockObserver=null;observedLockButton=null;
  }
  function waitForLockOnTarget(){
    state.active=false;state.adapting=false;state.waitingForTarget=true;
    if(overlay){overlay.classList.remove('active');overlay.classList.remove('adapting');}
    if(status){status.style.display='none';status.style.opacity='0';}
    // Не очищаем удерживаемый ввод и не сохраняем прохождение: игрок свободно играет.
  }
  function syncLockOnStep(){
    if((!state.active&&!state.waitingForTarget)||state.adapting||!isLockOnStep())return;
    observeLockOnButton();
    if(!lockOnTargetReady()){waitForLockOnTarget();return;}
    if(state.waitingForTarget)renderStep();
    else positionFocus();
  }
  function renderStep(){
    ensureUi();clearTimer();state.adapting=false;state.cameraMotion=0;
    if(isLockOnStep()){
      startLockOnWatcher();
      if(!lockOnTargetReady()){waitForLockOnTarget();return;}
    }
    state.active=true;state.waitingForTarget=false;
    clearHeldInput();status.style.display='none';status.style.opacity='0';
    overlay.classList.remove('adapting');overlay.classList.add('active');
    const mobile=deviceLabel()==='mobile';
    const autoLock=typeof autoLockOnEnabled!=='undefined'&&autoLockOnEnabled;
    const content={
      move:{title:'Движение',body:mobile?'Используйте левый стик, чтобы начать идти.':'Используйте WASD, чтобы начать идти.'},
      camera:{title:'Обзор',body:mobile?'Проведите пальцем по правой части экрана.':'Поверните камеру мышью.'},
      attack:{title:'Атака',body:mobile?'Нажмите кнопку атаки.':'Нажмите ЛКМ.'},
      health:{title:'Здоровье',body:'Следите за уровнем жизни в бою.'},
      heal:{title:'Лечение',body:mobile?'Нажмите кнопку лечения, чтобы восстановить здоровье.':'Нажмите Q, чтобы восстановить здоровье.'},
      map:{title:'Карта',body:state.mapOpened?'Нажмите крестик ×, чтобы закрыть карту и продолжить.':(mobile?'Нажмите на мини-карту, чтобы ориентироваться на местности.':'Кликните по мини-карте, чтобы ориентироваться на местности.')},
      lockon:{title:'Захват цели',body:autoLock?(mobile?'Автозахват включён. Нажмите кнопку, чтобы приостановить его; повторное нажатие возобновляет автозахват.':'Автозахват включён. Нажмите C, чтобы приостановить его; повторное нажатие возобновляет автозахват.'):(mobile?'Нажмите кнопку захвата цели, чтобы зафиксировать камеру на враге.':'Нажмите C, чтобы зафиксировать камеру на враге.')}
    }[stepAction()];
    headline.textContent=`${content.title}. ${content.body}`;
    if(stepAction()==='health'){
      detail.textContent=`Шаг ${state.step+1} из ${STEP_ACTIONS.length} · коснитесь экрана или дождитесь перехода`;
      status.style.display='block';status.style.opacity='1';status.textContent='Продолжим автоматически через 3 секунды.';
      state.timer=setTimeout(nextStep,3000);
    }else detail.textContent=`Шаг ${state.step+1} из ${STEP_ACTIONS.length} · Выполните действие, чтобы продолжить`;
    skipButton.style.display='';positionFocus();
    requestAnimationFrame(positionFocus);
  }
  function finish(){
    state.active=false;state.adapting=false;state.waitingForTarget=false;state.started=true;stopLockOnWatcher();
    clearHeldInput();
    try{localStorage.setItem(STORAGE_KEY,'1');}catch(error){}
    if(overlay){overlay.classList.remove('adapting');overlay.classList.remove('active');}
    if(status){status.style.opacity='0';window.setTimeout(()=>{if(status)status.style.display='none';},300);}
  }
  function cancel(){
    state.active=false;state.adapting=false;state.waitingForTarget=false;stopLockOnWatcher();clearHeldInput();
    if(overlay){overlay.classList.remove('adapting');overlay.classList.remove('active');}
    if(status){status.style.opacity='0';status.style.display='none';}
  }
  function skip(){finish();}
  function resetCompletion(){
    try{localStorage.removeItem(STORAGE_KEY);}catch(error){console.warn('[BB] Не удалось сбросить прохождение туториала:',error);}
    if(state.active||state.waitingForTarget)cancel();
    state.started=false;state.step=0;state.cameraMotion=0;
  }
  function completeAction(action){
    if(!state.active||state.adapting||currentAction()!==action)return;
    if(action==='lockon'){
      if(!lockOnTargetReady()){waitForLockOnTarget();return;}
      finish();return;
    }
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
      if(state.started||state.active||state.waitingForTarget||gameMode!==GameMode.PLAYING)return;
      if(!readShowOnStart()){state.started=true;return;}
      let completed=false;try{completed=localStorage.getItem(STORAGE_KEY)==='1';}catch(error){}
      if(completed){state.started=true;return;}
      state.started=true;state.step=0;ensureUi();renderStep();
    },
    isShowOnStart:readShowOnStart,
    setShowOnStart(enabled){
      const show=!!enabled;writeShowOnStart(show);
      if(!show&&(state.active||state.waitingForTarget))cancel();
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
    getState(){return {active:state.active,adapting:state.adapting,waitingForTarget:state.waitingForTarget,action:stepAction(),step:state.step,device:deviceLabel()};}
  };
  window.Tutorial=api;
  installInputGate();
})();

;

/* --- js/effects/enemy-limbs.js --- */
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


;

/* --- js/gameplay/enemy-ai.js --- */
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

;

/* --- js/world/physics.js --- */
let wallCollisionGrid=new Map();
const wallCollisionCandidates=new Set();
const WALL_GRID_SIZE=18;
function wallGridKey(x,z){return Math.floor(x/WALL_GRID_SIZE)+','+Math.floor(z/WALL_GRID_SIZE);}
function updateEnemyAttackTelegraph(enemy){
  const warning=enemy.attackTelegraph;
  if(!warning)return;
  const active=enemy.state==='attack'&&enemy.stunned<=0&&enemy.stateTime<enemy.attackWindup;
  warning.position.y=enemy.floorY-enemy.mesh.position.y+0.045;
  warning.visible=active;
  warning.material.opacity=active?0.2+Math.sin(Math.max(0,enemy.stateTime/enemy.attackWindup)*Math.PI)*0.14:0;
}
function segmentIntersectsWall(start,end,wall){
  let minT=0,maxT=1;
  const axes=[['x','minX','maxX'],['z','minZ','maxZ']];
  for(const [axis,minKey,maxKey] of axes){
    const origin=start[axis],delta=end[axis]-origin,min=wall[minKey],max=wall[maxKey];
    if(Math.abs(delta)<1e-8){if(origin<min||origin>max)return false;continue;}
    let t0=(min-origin)/delta,t1=(max-origin)/delta;
    if(t0>t1){const swap=t0;t0=t1;t1=swap;}
    minT=Math.max(minT,t0);maxT=Math.min(maxT,t1);
    if(minT>maxT)return false;
  }
  return maxT>0.02&&minT<0.98;
}
function hasEnemyAttackLineOfSight(enemy){
  const start={x:enemy.mesh.position.x,y:enemy.floorY+1.1,z:enemy.mesh.position.z};
  const end={x:hunter.position.x,y:hunter.position.y+1.1,z:hunter.position.z};
  const candidates=wallCollisionCandidates;
  candidates.clear();
  if(wallCollisionGrid.size){
    const minX=Math.floor(Math.min(start.x,end.x)/WALL_GRID_SIZE),maxX=Math.floor(Math.max(start.x,end.x)/WALL_GRID_SIZE);
    const minZ=Math.floor(Math.min(start.z,end.z)/WALL_GRID_SIZE),maxZ=Math.floor(Math.max(start.z,end.z)/WALL_GRID_SIZE);
    for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
      const bucket=wallCollisionGrid.get(wallGridKey(x*WALL_GRID_SIZE+WALL_GRID_SIZE/2,z*WALL_GRID_SIZE+WALL_GRID_SIZE/2));
      if(bucket)bucket.forEach(wall=>candidates.add(wall));
    }
  }else wallColliders.forEach(wall=>candidates.add(wall));
  for(const wall of candidates){
    if(wall.minY!==undefined&&(Math.max(start.y,end.y)<wall.minY||Math.min(start.y,end.y)>wall.maxY))continue;
    if(segmentIntersectsWall(start,end,wall)){candidates.clear();return false;}
  }
  candidates.clear();
  return true;
}
function enemyAttackHitsHunter(enemy,dx,dz,vertical){
  if(Math.abs(vertical)>=FLOOR_HEIGHT*0.4)return false;
  const distance=Math.hypot(dx,dz),range=enemy.attackRange+0.5;
  if(distance>range)return false;
  if(distance>1e-6){
    const facingX=Math.sin(enemy.mesh.rotation.y),facingZ=Math.cos(enemy.mesh.rotation.y);
    const facingDot=(dx*facingX+dz*facingZ)/distance;
    if(facingDot<Math.cos(enemy.attackHalfAngle||Math.PI/3))return false;
  }
  return hasEnemyAttackLineOfSight(enemy);
}
function rebuildWallCollisionGrid(){
  const grid=new Map();
  for(const wall of wallColliders){
    const x0=Math.floor(wall.minX/WALL_GRID_SIZE),x1=Math.floor(wall.maxX/WALL_GRID_SIZE);
    const z0=Math.floor(wall.minZ/WALL_GRID_SIZE),z1=Math.floor(wall.maxZ/WALL_GRID_SIZE);
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
      const key=wallGridKey(x*WALL_GRID_SIZE+WALL_GRID_SIZE/2,z*WALL_GRID_SIZE+WALL_GRID_SIZE/2);
      if(!grid.has(key))grid.set(key,[]);grid.get(key).push(wall);
    }
  }
  wallCollisionGrid=grid;
}
function canTraverseStairBody(w,nx,nz,entityY){
  if(!w.stairStepBody)return false;
  if(w.spiralStairBody){
    return mountainWalkableSurfaces.some(surface=>surface.spiralStairSurface&&nx>=surface.minX&&nx<=surface.maxX&&nz>=surface.minZ&&nz<=surface.maxZ&&
      surface.y<=entityY+0.6&&surface.y>=entityY-1.35);
  }
  if(w.stairRun>0){
    const along=w.stairAxis==='x'?nx-w.stairX:nz-w.stairZ;
    const side=w.stairAxis==='x'?Math.abs(nz-w.stairZ):Math.abs(nx-w.stairX);
    if(side>(w.stairWidth||0)/2+0.8)return false;
    if(along< -0.8||along>w.stairRun+0.8)return false;
    const t=Math.max(0,Math.min(1,along/w.stairRun));
    const surface=w.stairLowerY+(w.stairUpperY-w.stairLowerY)*t;
    return surface<=entityY+0.6&&surface>=entityY-1.35;
  }
  // У обычной винтовой лестницы высота хранится на каждом коллайдере ступени.
  // Без этой ветки ступени ошибочно воспринимались как сплошные стены.
  if(Number.isFinite(w.stairStepTopY)){
    if(w.spiralStairBody){
      return mountainWalkableSurfaces.some(surface=>surface.spiralStairSurface&&nx>=surface.minX&&nx<=surface.maxX&&nz>=surface.minZ&&nz<=surface.maxZ&&
        surface.y<=entityY+0.6&&surface.y>=entityY-1.35);
    }
    return w.stairStepTopY<=entityY+0.6&&w.stairStepTopY>=entityY-1.35;
  }
  return false;
}
function circleIntersectsRotatedStairBox(nx,nz,radius,wall){
  const angle=wall.rotationY||0,cos=Math.cos(angle),sin=Math.sin(angle),dx=nx-wall.cx,dz=nz-wall.cz;
  const localX=dx*cos-dz*sin,localZ=dx*sin+dz*cos;
  const closestX=Math.max(-wall.w/2,Math.min(wall.w/2,localX)),closestZ=Math.max(-wall.d/2,Math.min(wall.d/2,localZ));
  const offX=localX-closestX,offZ=localZ-closestZ;
  return offX*offX+offZ*offZ<radius*radius;
}
function checkWall(nx,nz,radius=0.55,entityY=hunter?hunter.position.y:0,bodyHeight=2.2){
  const candidates=wallCollisionCandidates;
  candidates.clear();
  if(wallCollisionGrid.size){
    for(let x=Math.floor((nx-radius)/WALL_GRID_SIZE);x<=Math.floor((nx+radius)/WALL_GRID_SIZE);x++)
      for(let z=Math.floor((nz-radius)/WALL_GRID_SIZE);z<=Math.floor((nz+radius)/WALL_GRID_SIZE);z++){
        const bucket=wallCollisionGrid.get(wallGridKey(x*WALL_GRID_SIZE+WALL_GRID_SIZE/2,z*WALL_GRID_SIZE+WALL_GRID_SIZE/2));
        if(bucket)bucket.forEach(w=>candidates.add(w));
      }
  } else wallColliders.forEach(w=>candidates.add(w));
  const onSpiralRoute=stairs.some(stair=>stair.type==='spiral'&&(()=>{
    const stairY=getSpiralStairHeight(stair,nx,nz,entityY);
    return stairY!==null&&Math.abs(stairY-entityY)<2.4;
  })());
  for(const w of candidates){
    if(onSpiralRoute&&(w.spiralRouteBody||w.spiralStairGuard))continue;
    if(w.spiralStairGuard&&Number.isFinite(w.stairRadius)&&
      Math.hypot(nx-w.stairX,nz-w.stairZ)<=w.stairRadius+w.stairWidth/2+1.8&&
      entityY>=w.stairLowerY-2.0&&entityY<=w.stairUpperY+1.5)continue;
    if(canTraverseStairBody(w,nx,nz,entityY))continue;
    if(entityY+bodyHeight<w.minY || entityY>w.maxY) continue;
    if(w.stairGuard&&w.stairRun>0){
      const along=Math.max(0,Math.min(1,((w.stairAxis==='x'?nx-w.stairX:nz-w.stairZ)/w.stairRun)));
      const stairSurface=w.stairLowerY+(w.stairUpperY-w.stairLowerY)*along;
      if(entityY+bodyHeight<stairSurface-0.35) continue;
    }
    const intersects=w.stairCylinderRadius
      ?Math.hypot(nx-w.cx,nz-w.cz)<radius+w.stairCylinderRadius
      :w.stairStepBody&&w.rotationY
        ?circleIntersectsRotatedStairBox(nx,nz,radius,w)
        :nx+radius>w.minX&&nx-radius<w.maxX&&nz+radius>w.minZ&&nz-radius<w.maxZ;
    if(intersects){candidates.clear();return true;}
  }
  candidates.clear();
  return false;
}

;

/* --- js/gameplay/death.js --- */
let pendingDeathRespawnTimer=null;
window.cancelPendingDeathRespawn=()=>{
  if(pendingDeathRespawnTimer===null)return false;
  clearTimeout(pendingDeathRespawnTimer);pendingDeathRespawnTimer=null;
  player.isDead=false;$('deathText')?.classList.remove('show');$('deathOverlay')?.classList.remove('show');
  return true;
};
function die(options={}){
  const hasLanternCheckpoint=player.respawnPoint&&
    (player.respawnPoint.loc===undefined||player.respawnPoint.loc===currentLocation);
  if(!options.respawnAtCheckpoint&&hasLanternCheckpoint){
    options={...options,respawnAtCheckpoint:true};
  }
  if(window.devSandboxActive&&!options.respawnAtCheckpoint){
    options={...options,respawnAtCheckpoint:true};
    if(!player.respawnPoint||player.respawnPoint.floorIndex!==currentFloorIndex){
      player.respawnPoint={x:hunter.position.x,y:hunter.position.y,z:hunter.position.z,loc:currentLocation,floor:currentFloorIndex,floorIndex:currentFloorIndex};
    }
  }
  const deathLocation=currentLocation;
  const checkpoint=options.respawnAtCheckpoint&&player.respawnPoint&&
    (player.respawnPoint.loc===undefined||player.respawnPoint.loc===currentLocation)
    ?{...player.respawnPoint}:null;
  player.isDead = true;
  gameMode = GameMode.DEAD;
  player.deaths++;
  const lostEchoes = Math.floor(player.echoes * 0.7);
  sfx('roar');
  $('deathText').classList.add('show');
  $('deathOverlay').classList.add('show');
  const stain=options.bloodStainPosition;
  createBloodStain(stain?stain.x:hunter.position.x,stain?stain.z:hunter.position.z,lostEchoes,currentLocation,stain?stain.y:hunter.position.y);
  sfx('hit');
  if(pendingDeathRespawnTimer!==null)clearTimeout(pendingDeathRespawnTimer);
  pendingDeathRespawnTimer=setTimeout(()=>{
    pendingDeathRespawnTimer=null;
    player.hp = player.maxHp;
    player.stamina = player.maxStamina;
    player.echoes = Math.floor(player.echoes*0.3);
    player.rallyHp = 0; player.rallyMaxHp = 0;
    player.bullets = player.maxBullets;
    player.beastMode = false; player.beastTimer = 0; player.beastCharge = 0;
    player.frenzy = 0; player.frenzyActive = false;
    player.weaponDurability = player.maxWeaponDurability;
    $('deathText').classList.remove('show');
    $('deathOverlay').classList.remove('show');
    player.isDead = false;
    if(options.respawnAtCheckpoint&&checkpoint&&currentLocation===deathLocation&&hunter){
      hunter.position.set(checkpoint.x,checkpoint.y||0,checkpoint.z);
      hunter.rotation.x=0;hunter.rotation.y=Math.PI;
      currentFloorIndex=Number.isInteger(checkpoint.floor)?checkpoint.floor:0;
      cameraAngle=0;
      if(camera){camera.position.set(checkpoint.x,checkpoint.y+cameraHeight,checkpoint.z+getCameraDistance());camera.lookAt(checkpoint.x,checkpoint.y+Math.max(1.5,hunterVisualHeight*0.55),checkpoint.z);}
      player.isAttacking=false;player.isDodging=false;player.isCharging=false;player.invincible=false;player.currentAttack=null;
      player.attackBuffer=false;player.dodgeBuffer=false;player.lockedTarget=null;
      if(typeof moveData.cancel==='function')moveData.cancel();else{moveData.active=false;moveData.x=0;moveData.y=0;}
      gameMode=GameMode.PLAYING;lastRoomNotice='';updateStageLocationLabel(true);updateHUD();SaveSystem.save();
      return;
    }
    loadDream();
    updateHUD();
    SaveSystem.save();
  },3500);
}

;

/* --- js/effects/rain.js --- */
function dtGlobal(){
  const n = performance.now();
  const d = _lastRainTime ? (n - _lastRainTime)/1000 : 0.016;
  _lastRainTime = n;
  return Math.min(d, 0.1);
}
function updateRain(dt){
  if(!window._rainMesh||!window._rainMesh.visible) return;
  const rainGeo = window._rainMesh.geometry;
  const pos = rainGeo.attributes.position;
  const centerX=hunter?hunter.position.x:0,centerZ=hunter?hunter.position.z:0;
  const previousCenter=window._rainCenter;
  const shiftX=centerX-(previousCenter?previousCenter.x:centerX),shiftZ=centerZ-(previousCenter?previousCenter.z:centerZ);
  for(let i=0;i<rainDrops.length;i++){
    const k = i*6;
    pos.array[k]+=shiftX;pos.array[k+2]+=shiftZ;pos.array[k+3]+=shiftX;pos.array[k+5]+=shiftZ;
    const fall = rainDrops[i].velocity * dt * 60;
    pos.array[k+1] += fall;
    pos.array[k+4] += fall;
    if(pos.array[k+4] < -0.5){
      const x = centerX+(Math.random()-0.5) * 100;
      const z = centerZ+(Math.random()-0.5) * 100;
      const y = 50 + Math.random()*4;
      pos.array[k] = x; pos.array[k+1] = y; pos.array[k+2] = z;
      pos.array[k+3] = x+0.08; pos.array[k+4] = y-rainDrops[i].length; pos.array[k+5] = z+0.03;
    }
  }
  if(previousCenter){previousCenter.x=centerX;previousCenter.z=centerZ;}
  else window._rainCenter={x:centerX,z:centerZ};
  rainGeo.attributes.position.needsUpdate = true;
}

;

/* --- js/gameplay/loop.js --- */
let _rafStarted = false;
let _pausedRenderAt=0;
let _staminaHudUpdateAt=0;
const _gameplayCameraLookTarget=new THREE.Vector3();
const _gameplayDesiredCamera=new THREE.Vector3();
const _gameplaySafeCamera=new THREE.Vector3();
const _gameplaySmoothedCamera=new THREE.Vector3();
const _gameplayFinalCamera=new THREE.Vector3();
function animate(){ if(_rafStarted) return; _rafStarted = true; loop(); }
function loop(){
  requestAnimationFrame(loop);
  const rawTime = Date.now()*0.001;
  if(!renderer || !scene || !camera || document.visibilityState==='hidden') return;
  updateFPSCounter(performance.now());
  updateGraphicsAutoQuality();
  if(gameMode===GameMode.PAUSED){
    const now=performance.now();
    if(now-_pausedRenderAt>=100){
      _pausedRenderAt=now;
      updateAltarFire(rawTime);updateLockOnButton();renderGameFrame();
    }
    return;
  }
  updateAltarFire(rawTime);
  if(gameMode!==GameMode.PLAYING) updateLockOnButton();

  if(gameMode === GameMode.MENU){
    menuOrbitTime += 0.003;
    const r = Math.max(6,hunterVisualHeight*1.5);
    camera.position.x = Math.sin(menuOrbitTime) * r;
    camera.position.z = Math.cos(menuOrbitTime) * r;
    camera.position.y = Math.max(3.2,hunterVisualHeight*0.85) + Math.sin(menuOrbitTime*0.7) * 0.5;
    camera.lookAt(0, Math.max(1.4,hunterVisualHeight*0.55), 0);
    if(hunter) hunter.rotation.y = Math.PI + menuOrbitTime * 0.3;
    if(hunterVisual) hunterVisual.position.y = hunterVisualBaseY + Math.sin(rawTime*1.7)*0.025;
    player.walkTime += 0.016*0.9; poseHunterModel('idle',rawTime); if(hunterMixer) hunterMixer.update(0.016);
    updateHunterRig(0.016,0);
    updateRain(dtGlobal());
    renderGameFrame();
    return;
  }
  let dt = 0.016 * player.timeScale;
  if(player.hitStop > 0){ player.hitStop -= 0.016; dt *= 0.15; }
  gameTime += dt;
  if(player.rallyTimer > 0){
    player.rallyTimer -= dt;
    if(player.rallyTimer <= 0){ player.rallyHp = 0; player.rallyMaxHp = 0; updateHUD(); }
  }
  if(player.beastMode){
    player.beastTimer -= dt;
    if(player.beastTimer <= 0){ player.beastMode = false; notify('BEAST MODE ENDED'); updateHUD(); }
  }
  if(player.frenzyActive){
    player.frenzyPulseTimer -= dt;
    if(player.frenzyPulseTimer <= 0){ player.frenzyActive = false; updateHUD(); }
  }
  if(player.firePaperTimer > 0){
    player.firePaperTimer -= dt;
    if(player.firePaperTimer <= 0) updateHUD();
  }
  if(player.comboTimer > 0){
    player.comboTimer -= dt;
    if(player.comboTimer <= 0){ player.comboCount = 0; updateCombo(); }
  }
  if(moveData.active){
    if(moveData.sprinting) player.sprintTime += dt; else player.sprintTime = 0;
  } else player.sprintTime = 0;

  if(gameMode === GameMode.DREAM){
    player.walkTime += moveData.active ? dt*5.2 : dt*0.9;
    poseHunterModel(moveData.active?'walk':'idle',rawTime);
    if(hunterMixer) hunterMixer.update(dt);
    const angle = rawTime*0.15;
    cameraAngle = angle;
    const dreamCameraDistance = getCameraDistance(8);
    const camX = hunter.position.x + Math.sin(angle)*dreamCameraDistance;
    const camZ = hunter.position.z + Math.cos(angle)*dreamCameraDistance;
    camera.position.x = lerp(camera.position.x,camX,0.05);
    camera.position.z = lerp(camera.position.z,camZ,0.05);
    camera.position.y = lerp(camera.position.y,hunter.position.y+Math.max(4.5,hunterVisualHeight*0.9),0.05);
    camera.lookAt(hunter.position.x,hunter.position.y+Math.max(1.5,hunterVisualHeight*0.55),hunter.position.z);
    const dreamRigStartX=hunter.position.x,dreamRigStartZ=hunter.position.z;
    if(moveData.active){
      const speed = 0.1;
      const sinAngle=Math.sin(cameraAngle),cosAngle=Math.cos(cameraAngle);
      const mx=(cosAngle*moveData.x+sinAngle*moveData.y)*speed;
      const mz=(-sinAngle*moveData.x+cosAngle*moveData.y)*speed;
      hunter.position.x = Math.max(-22,Math.min(22,hunter.position.x+mx));
      hunter.position.z = Math.max(-22,Math.min(22,hunter.position.z+mz));
      hunter.position.y=0;
      hunter.rotation.y = Math.atan2(mx,mz);
    }
    updateHunterRig(dt,dt>0?Math.hypot(hunter.position.x-dreamRigStartX,hunter.position.z-dreamRigStartZ)/dt:0);
    if(doll) doll.position.y = Math.sin(rawTime)*0.05;
    checkDollProximity();
    updateRain(dt);
    renderGameFrame();
    return;
  }
  if(gameMode !== GameMode.PLAYING){ renderGameFrame(); return; }
  if(player.isDead){ renderGameFrame(); return; }
  const hunterRigStartX=hunter.position.x,hunterRigStartZ=hunter.position.z;
  if(hunterVisual) hunterVisual.position.y = lerp(hunterVisual.position.y,hunterVisualBaseY,0.18);
  if(hunterMixer) hunterMixer.update(dt);
  if(!player.isAttacking && !player.isDodging && player.stamina < player.maxStamina){
    player.stamina = Math.min(player.maxStamina,player.stamina+0.9);
    if(rawTime-_staminaHudUpdateAt>=0.05||player.stamina>=player.maxStamina){
      _staminaHudUpdateAt=rawTime;
      updateHUD();
    }
  }
  if(player.lockedTarget && isLockOnTargetActive(player.lockedTarget)){
    const tp = player.lockedTarget.mesh?.position||player.lockedTarget;
    const dx = tp.x - hunter.position.x;
    const dz = tp.z - hunter.position.z;
    const targetAngle = Math.atan2(dx,dz);
    let diff = targetAngle - hunter.rotation.y;
    while(diff>Math.PI) diff -= Math.PI*2;
    while(diff<-Math.PI) diff += Math.PI*2;
    if(!player.isAttacking && !player.isDodging) hunter.rotation.y += diff*0.2;
  } else if(player.lockedTarget){
    player.lockedTarget = null;
  }
  if(stairFallAnimation){
    updateStairFallAnimation(dt);
  } else if(moveData.active && !player.isAttacking && !player.isDodging){
    const previousX=hunter.position.x,previousZ=hunter.position.z;
    const sprintMult = moveData.sprinting?1.7:1.0;
    let speed = 0.14*sprintMult;
    let speedGemBonus = 1.0;
    player.bloodGems.forEach(gem => { if(gem && gem.id === 'speed') speedGemBonus = 1.3; });
    speed *= speedGemBonus;
    const sinAngle=Math.sin(cameraAngle),cosAngle=Math.cos(cameraAngle);
    const mx=(cosAngle*moveData.x+sinAngle*moveData.y)*speed;
    const mz=(-sinAngle*moveData.x+cosAngle*moveData.y)*speed;
    const nx = hunter.position.x+mx;
    const nz = hunter.position.z+mz;
    if(!checkWall(nx,hunter.position.z,0.6,hunter.position.y,Math.min(8.6,hunterVisualHeight))) hunter.position.x = nx;
    if(!checkWall(hunter.position.x,nz,0.6,hunter.position.y,Math.min(8.6,hunterVisualHeight))) hunter.position.z = nz;
    updateHunterFloor(previousZ,previousX);
    updateStageLocationLabel(false);
    if(Math.hypot(mx,mz)>0.0001 && !player.lockedTarget) hunter.rotation.y = Math.atan2(mx,mz);
    player.walkTime += dt*(sprintMult>1.5?7.0:5.2);
    const wc = Math.sin(player.walkTime);
    if(hunterVisual){
      hunterVisual.position.y = lerp(hunterVisual.position.y,hunterVisualBaseY + Math.abs(wc)*0.022,0.16);
      hunterVisual.rotation.x=lerp(hunterVisual.rotation.x,0.008+Math.abs(wc)*0.006,0.14);
    }
    hunterParts.leftLeg.rotation.x = wc*0.2*sprintMult;
    hunterParts.rightLeg.rotation.x = -wc*0.2*sprintMult;
    hunterParts.rightArm.rotation.x = -0.35 + wc*0.12*sprintMult;
    hunterParts.coatBack.rotation.x = 0.3 + wc*0.1*sprintMult;
    poseHunterModel(sprintMult>1.5?'run':'walk',rawTime);
    footstep(sprintMult > 1.5);
  } else if(player.isDodging){
    player.dodgeTime += dt;
    const dodgeDuration = player.dodgeType === 'quickstep' ? 0.4 : (player.dodgeType === 'roll' ? 0.7 : 0.5);
    if(player.dodgeTime < dodgeDuration){
      const previousX=hunter.position.x,previousZ=hunter.position.z;
      let speed = 0.3;
      if(player.dodgeType === 'roll') speed = 0.4;
      else if(player.dodgeType === 'quickstep') speed = 0.45;
      const nx = hunter.position.x + Math.sin(player.dodgeAngle)*speed;
      const nz = hunter.position.z + Math.cos(player.dodgeAngle)*speed;
      if(!checkWall(nx,nz,0.65,hunter.position.y,Math.min(8.6,hunterVisualHeight))){ hunter.position.x = nx; hunter.position.z = nz; updateHunterFloor(previousZ,previousX); updateStageLocationLabel(false); }
      const progress=Math.min(1,player.dodgeTime/dodgeDuration);
      hunter.rotation.x=0;
      if(!hunterRig){
        if(player.dodgeType==='roll') hunterMotionPivot.rotation.x=-Math.PI*2*progress;
        else if(player.dodgeType==='quickstep') hunterMotionPivot.rotation.z=Math.sin(progress*Math.PI)*(moveData.x<0?-0.14:0.14);
        else hunterMotionPivot.rotation.z=Math.sin(progress*Math.PI)*0.08;
      }
      poseHunterModel('dodge',rawTime);
    } else {
      player.isDodging = false;
      hunter.rotation.x = 0;
      if(hunterMotionPivot) hunterMotionPivot.rotation.set(0,0,0);
      if(player.attackBuffer){ player.attackBuffer = false; player.dodgeBuffer = true; setTimeout(()=>performAttack(0), 50); }
    }
  } else if(player.isAttacking){
    player.attackTime += dt;
    const t = player.attackTime;
    let attackSpeedMult = 1.0;
    player.bloodGems.forEach(gem => { if(gem && gem.id === 'speed') attackSpeedMult = 1.3; });
    const adjustedT = t * attackSpeedMult;
    const attack=player.currentAttack;
    const attackTimelineT=attack?adjustedT*0.85/attack.duration:adjustedT;
    if(attack && attackTimelineT>=attack.lungeStart && attackTimelineT<attack.lungeEnd && attack.lungeRemaining>0){
      const timelineStep=dt*attackSpeedMult*0.85/attack.duration;
      const step=Math.min(attack.lungeRemaining,attack.lungeDistance*timelineStep/(attack.lungeEnd-attack.lungeStart));
      const oldX=hunter.position.x,oldZ=hunter.position.z;
      const nx=oldX+Math.sin(attack.facingAngle)*step;
      const nz=oldZ+Math.cos(attack.facingAngle)*step;
      if(!checkWall(nx,oldZ,0.65,hunter.position.y,Math.min(8.6,hunterVisualHeight))) hunter.position.x=nx;
      if(!checkWall(hunter.position.x,nz,0.65,hunter.position.y,Math.min(8.6,hunterVisualHeight))) hunter.position.z=nz;
      const moved=Math.hypot(hunter.position.x-oldX,hunter.position.z-oldZ);
      attack.lungeRemaining=Math.max(0,attack.lungeRemaining-moved);
      if(moved>0){ updateHunterFloor(oldZ,oldX); updateStageLocationLabel(false); }
    }
    if(attack && attackTimelineT>=attack.activeStart && attackTimelineT<=attack.activeEnd) resolveAttackHits();
    if(attackTimelineT < 0.25){
      const p = attackTimelineT/0.25;
      hunterParts.torso.rotation.y = lerp(0,0.10,p);
      poseHunterModel('attack',rawTime,attackTimelineT);
      if(hunterVisual){ hunterVisual.rotation.x=lerp(hunterVisual.rotation.x,0.08,0.2); hunterVisual.rotation.z=lerp(hunterVisual.rotation.z,-0.045,0.18); }
    } else if(attackTimelineT < 0.55){
      const p = (attackTimelineT-0.25)/0.3;
      hunterParts.torso.rotation.y = lerp(0.10,-0.10,p);
      poseHunterModel('attack',rawTime,attackTimelineT);
      if(hunterVisual){ hunterVisual.rotation.x=lerp(hunterVisual.rotation.x,-0.11,0.25); hunterVisual.rotation.z=lerp(hunterVisual.rotation.z,(p-0.5)*0.08,0.22); }
    } else if(attackTimelineT < 0.85){
      const p = (attackTimelineT-0.55)/0.3;
      hunterParts.torso.rotation.y = lerp(-0.10,0,p);
      poseHunterModel('attack',rawTime,attackTimelineT);
      if(hunterVisual){ hunterVisual.rotation.x=lerp(hunterVisual.rotation.x,0.025,0.16); hunterVisual.rotation.z=lerp(hunterVisual.rotation.z,0,0.16); }
    } else {
      player.isAttacking = false;
      player.currentAttack = null;
      hunterParts.rightArm.rotation.x = -0.35;
      hunterParts.leftArm.rotation.x = -0.35;
      hunterParts.torso.rotation.y = 0;
      if(player.attackBuffer){ player.attackBuffer = false; performAttack(0); }
    }
    if(player.currentAttack) poseFallbackHunterAttack(attackTimelineT);
  } else {
    player.walkTime += dt*0.9;
    const b = Math.sin(player.walkTime)*0.04;
    if(hunterVisual){
      hunterVisual.position.y=lerp(hunterVisual.position.y,hunterVisualBaseY+Math.sin(player.walkTime*0.7)*0.018,0.08);
      hunterVisual.rotation.x=lerp(hunterVisual.rotation.x,0,0.12);
    }
    hunterParts.torso.position.y = 1.25+b;
    hunterParts.leftLeg.rotation.x = lerp(hunterParts.leftLeg.rotation.x,0,0.18);
    hunterParts.rightLeg.rotation.x = lerp(hunterParts.rightLeg.rotation.x,0,0.18);
    hunterParts.rightArm.rotation.x = lerp(hunterParts.rightArm.rotation.x,-0.35,0.18);
    hunterParts.leftArm.rotation.x = lerp(hunterParts.leftArm.rotation.x,-0.35,0.18);
    hunterParts.coatBack.rotation.x = lerp(hunterParts.coatBack.rotation.x,0.3,0.18);
    poseHunterModel('idle',rawTime);
  }
  const rigSpeed=dt>0?Math.hypot(hunter.position.x-hunterRigStartX,hunter.position.z-hunterRigStartZ)/dt:0;
  updateHunterRig(dt,rigSpeed);
  player.gunRecoil=Math.max(0,player.gunRecoil-dt);
  if(window.devSandboxActive&&typeof updateLevelSandbox==='function')updateLevelSandbox(dt);
  updateEnemies(dt,rawTime);
  updateLockOnButton();
  updateAmbientCreatures(rawTime);
  updateCathedralGroundTierAtmosphere(rawTime);
  updateStageMechanics(dt);
  checkLanternProximity();
  checkWorldInteractableProximity();
  checkBloodStainPickup();
  if(!window._minimapUpdateAt||rawTime-window._minimapUpdateAt>0.12){updateMinimap();window._minimapUpdateAt=rawTime;}
  for(let i = bloodParticles.length-1;i>=0;i--){
    const bp = bloodParticles[i];
    bp.life -= dt;
    if(bp.life<=0){ scene.remove(bp.mesh); disposeTransientEffectResources(bp.mesh); bloodParticles.splice(i,1); continue; }
    if(bp.pulse){
      const progress=1-bp.life/bp.maxLife;
      bp.mesh.scale.setScalar(0.45+progress*2.2);
      bp.mesh.material.opacity=(1-progress)*0.9;
      continue;
    }
    if(bp.fragments){
      bp.material.opacity=bp.life/bp.maxLife;
      for(const fragment of bp.fragments){
        const velocity=fragment.velocity;
        velocity.y-=7.5*dt;
        fragment.mesh.position.addScaledVector(velocity,dt);
        if(bp.mesh.position.y+fragment.mesh.position.y<0.04&&velocity.y<0){
          fragment.mesh.position.y=0.04-bp.mesh.position.y;
          velocity.y*=-0.22;velocity.x*=0.72;velocity.z*=0.72;
        }
        fragment.mesh.rotation.x+=fragment.spin.x*dt;
        fragment.mesh.rotation.y+=fragment.spin.y*dt;
        fragment.mesh.rotation.z+=fragment.spin.z*dt;
      }
      continue;
    }
    const pos = bp.mesh.geometry.attributes.position.array;
    for(let j=0;j<bp.velocities.length;j++){
      bp.velocities[j].y -= 0.025;
      pos[j*3] += bp.velocities[j].x;
      pos[j*3+1] += bp.velocities[j].y;
      pos[j*3+2] += bp.velocities[j].z;
    }
    bp.mesh.geometry.attributes.position.needsUpdate = true;
    bp.mesh.material.opacity = bp.life/bp.maxLife;
  }
  for(let i = attackTrails.length-1;i>=0;i--){
    const t = attackTrails[i];
    t.life -= dt;
    if(t.life <= 0){
      scene.remove(t.mesh);
      if(t.light) scene.remove(t.light);
      disposeTransientEffectResources(t.mesh);
      attackTrails.splice(i,1);
      continue;
    }
    t.mesh.material.opacity = (t.life/t.maxLife) * (t.isFire ? 0.75 : 0.85);
    if(t.isFire) t.mesh.scale.setScalar(1 + (1-t.life/t.maxLife) * 0.5);
  }
  for(let i = parryIndicators.length-1;i>=0;i--){
    const p = parryIndicators[i];
    p.life -= dt;
    if(p.life <= 0){ scene.remove(p.mesh); disposeTransientEffectResources(p.mesh); parryIndicators.splice(i,1); continue; }
    p.mesh.material.opacity = p.life/p.maxLife;
    p.mesh.rotation.z += 0.1;
  }
  for(let i = toolProjectiles.length-1;i>=0;i--){
    const p = toolProjectiles[i];
    p.life -= dt;
    p.mesh.position.x += p.velocity.x;
    p.mesh.position.y += p.velocity.y;
    p.mesh.position.z += p.velocity.z;
    p.velocity.y -= 0.01;
    if(p.life <= 0 || p.mesh.position.y < 0){
      if(p.type === 'molotov') explodeMolotov(p.mesh.position);
      scene.remove(p.mesh);
      disposeTransientEffectResources(p.mesh);
      toolProjectiles.splice(i,1);
      continue;
    }
    for(const e of enemies){
      const dx=e.mesh.position.x-p.mesh.position.x,dy=e.mesh.position.y-p.mesh.position.y,dz=e.mesh.position.z-p.mesh.position.z;
      const hitRadius=e.radius+0.3;
      if(dx*dx+dy*dy+dz*dz < hitRadius*hitRadius){
        if(p.type === 'molotov'){
          explodeMolotov(p.mesh.position);
        } else if(p.type === 'knife'){
          e.hp -= 25;
          spawnDmg(e.mesh.position.clone().setY(2), 25, 'normal');
          if(e.hp <= 0) killEnemy(e);
        }
        scene.remove(p.mesh);
        disposeTransientEffectResources(p.mesh);
        toolProjectiles.splice(i,1);
        break;
      }
    }
  }
  updateRain(dt);
  dustMotes.forEach(d=>{
    d.mesh.position.x += d.vx*dt*60;
    d.mesh.position.y += d.vy*dt*60;
    d.mesh.position.z += d.vz*dt*60;
    d.mesh.position.x += Math.sin(rawTime + d.phase)*0.005;
    if(d.mesh.position.y > 7) d.mesh.position.y = 0.5;
    d.mesh.material.opacity = 0.25 + Math.sin(rawTime*2 + d.phase)*0.15;
  });
  lanterns.forEach(l=>{
    const flicker = Math.sin(rawTime*8+l.mesh.position.x*1.7+l.mesh.position.z*0.8);
    l.light.intensity = l.baseIntensity + flicker*0.85;
    if(l.glow) l.glow.material.opacity = 0.62 + flicker*0.06;
  });
  if(bloodStainMesh) bloodStainMesh.rotation.y += dt * 0.5;
  const shakeX = (Math.random()-0.5)*player.screenShake;
  const shakeY = (Math.random()-0.5)*player.screenShake;
  player.screenShake *= 0.88;
  if(player.screenShake < 0.005) player.screenShake = 0;
  const camDistance=getCameraDistance();
  const lookTarget=_gameplayCameraLookTarget.set(hunter.position.x,hunter.position.y+Math.max(2.4,hunterVisualHeight*0.55),hunter.position.z);
  const desiredCamera=_gameplayDesiredCamera.set(
    hunter.position.x+Math.sin(cameraAngle)*camDistance+shakeX,
    hunter.position.y+cameraHeight+shakeY,
    hunter.position.z+Math.cos(cameraAngle)*camDistance+shakeX
  );
  const safeCamera=getCameraSafePosition(lookTarget,desiredCamera,_gameplaySafeCamera);
  const smoothedCamera=_gameplaySmoothedCamera.set(
    lerp(camera.position.x,safeCamera.x,0.18),
    lerp(camera.position.y,safeCamera.y,0.15),
    lerp(camera.position.z,safeCamera.z,0.18)
  );
  camera.position.copy(getCameraSafePosition(lookTarget,smoothedCamera,_gameplayFinalCamera));
  camera.lookAt(lookTarget);
  updateCameraWallCutout(camera.position,lookTarget,safeCamera.distanceTo(lookTarget)+0.75<desiredCamera.distanceTo(lookTarget));
  renderGameFrame();
}

;

/* --- js/core/start-game.js --- */
function startGame(loadSave,difficulty='easy'){
  weaponComboIndex=0;
  weaponComboLastTime=-Infinity;
  try {
    if(typeof hideCompletionSummary==='function')hideCompletionSummary();
    if(!loadSave){
      SaveSystem.clear();
      selectedDifficulty = isValidDifficulty(difficulty) ? difficulty : 'easy';
      gameTime = 0;
      completionTime = null;
      campaignProgress = {cityBoss:false,buildingBoss:false,mountainBoss:false,castleBoss:false,liftActivated:false,castleChainShot:false,brokenSecrets:{},stageBossRoutes:{},shortcutGates:{},chapelMoonBreachHits:0,chapelBossExitBreachHits:0};
      player.hp = 100; player.maxHp = 100;
      player.level = 10;
      player.stats = {vig:10,end:10,str:10,skl:10,blt:10};
      player.echoes = 0; player.vials = 5; player.storage = {vials:0}; player.bullets = 20; player.maxBullets = 20;
      player.weaponLevel = 0; player.weaponDurability = 100;
      player.insight = 0; player.bloodShards = 0;
      player.bloodGems = [null,null,null];
      player.availableGems = [...BLOOD_GEMS];
      player.ngPlus = 0;
      player.tools = {molotov:3, knife:5, firepaper:2};
      player.kills = 0; player.bossesKilled = 0; player.deaths = 0;
      player.maxCombo = 0;
      player.unlockedLocations = 1;
      player.seenBosses = {};
      currentLocation = 0;
      unlockedAchievements = {};
      discoveredBestiary = {};
      parryCount = 0;
      perfectDodgeCount = 0;
    }
    if(!sceneInitialized){ initScene(); }
    if(!hunter){ createHunter(); }
    setupStick($('leftStick'),$('leftKnob'),touchMoveData,65,true);
    $('mainMenu').classList.remove('active');
    $('gameHUD').style.display = 'block';
    $('controls').style.display = 'flex';
    $('toolHotbar').classList.add('show');
    loadLocation(currentLocation);
    updateHUD();
    startAmbient();
    SaveSystem.save();
    if(window.Tutorial)Tutorial.startIfNeeded();
    
  } catch(err){
    console.error('[BB] startGame error:', err);
    alert('Ошибка при запуске: ' + err.message);
  }
}

;

/* --- js/ui/orientation.js --- */
function getFullscreenElement(){
  return document.fullscreenElement||document.webkitFullscreenElement||document.mozFullScreenElement||document.msFullscreenElement||null;
}
async function requestLandscapeMode(){
  const root=document.documentElement;
  if(!getFullscreenElement()){
    const request=root.requestFullscreen||root.webkitRequestFullscreen||root.mozRequestFullScreen||root.msRequestFullscreen;
    if(request){
      try{const result=request.call(root);if(result&&result.then) await result;}
      catch(err){
        console.warn('[BB] Не удалось включить полный экран автоматически.',err);
        if(window.matchMedia('(orientation: landscape)').matches) notify('НАЖМИТЕ ⛶ ДЛЯ ПОЛНОГО ЭКРАНА');
      }
    }
  }
  if(screen.orientation&&typeof screen.orientation.unlock==='function'){
    try{screen.orientation.unlock();}
    catch(err){console.warn('[BB] Не удалось снять блокировку ориентации экрана.',err);}
  }
}
function requestFullscreenAfterRotation(){
  if(window.matchMedia('(orientation: landscape)').matches&&!getFullscreenElement()) requestLandscapeMode();
}

;

/* --- js/core/bootstrap.js --- */
window.addEventListener('load', () => {
  const btnStart = $('btnStart');
  const btnContinue = $('btnContinue');
  const difficultyOverlay = $('difficultyOverlay');
  const difficultyCloseBtn = $('difficultyCloseBtn');
  const completionContinue = $('completionContinue');
  const btnLandscapeMode = $('btnLandscapeMode');
  if(btnLandscapeMode) btnLandscapeMode.addEventListener('click', requestLandscapeMode);
  if(completionContinue) completionContinue.addEventListener('click',hideCompletionSummary);
  window.addEventListener('orientationchange',requestFullscreenAfterRotation);
  if(screen.orientation&&typeof screen.orientation.addEventListener==='function') screen.orientation.addEventListener('change',requestFullscreenAfterRotation);
  function enableTapFallback(el){
    if(!el || el.dataset.tapFallbackBound==='1')return;
    el.dataset.tapFallbackBound='1';
    let syntheticClickPending=false;
    let lastTouchEndAt=0;
    el.addEventListener('touchend',event=>{
      if(!event.changedTouches||event.changedTouches.length!==1)return;
      syntheticClickPending=true;
      lastTouchEndAt=Date.now();
      event.preventDefault();
      el.click();
    },{passive:false});
    el.addEventListener('click',event=>{
      if(syntheticClickPending){syntheticClickPending=false;return;}
      if(Date.now()-lastTouchEndAt<800){event.preventDefault();event.stopImmediatePropagation();}
    },true);
  }
  document.querySelectorAll('.menu-btn,.menu-project-btn,.difficulty-option,.difficulty-close,#btnLandscapeMode').forEach(enableTapFallback);
  if(btnStart){
    btnStart.addEventListener('click', () => {
      try {
        if(difficultyOverlay){ difficultyOverlay.hidden=false; difficultyOverlay.classList.add('show'); }
      } catch(err){
        console.error('[BB] btnStart handler error:', err);
        alert('Ошибка: ' + err.message);
      }
    });
  }
  if(difficultyCloseBtn){
    difficultyCloseBtn.addEventListener('click',()=>{
      if(difficultyOverlay){ difficultyOverlay.hidden=true; difficultyOverlay.classList.remove('show'); }
      if(btnStart)btnStart.focus();
    });
  }
  document.querySelectorAll('[data-difficulty]').forEach(button=>button.addEventListener('click',()=>{
    const difficulty=button.dataset.difficulty;
    if(!isValidDifficulty(difficulty))return;
    if(difficultyOverlay){ difficultyOverlay.hidden=true; difficultyOverlay.classList.remove('show'); }
    try {
      requestLandscapeMode();
      initAudio();
      sfx('menu');
      playMusicFile(currentMusicTrack);
      loadVisualAssets();
      startGame(false,difficulty);
    } catch(err){ console.error('[BB] difficulty start error:', err); alert('Ошибка: ' + err.message); }
  }));
  if(btnContinue){
    btnContinue.addEventListener('click', () => {
      try {
        requestLandscapeMode();
        initAudio();
        SaveSystem.load();
        playMusicFile(currentMusicTrack);
        sfx('menu');
        loadVisualAssets();
        startGame(true);
      } catch(err){
        console.error('[BB] btnContinue handler error:', err);
        alert('Ошибка: ' + err.message);
      }
    });
  }
  if(typeof setFPSCounterEnabled==='function')setFPSCounterEnabled(fpsCounterEnabled);
  try { setupButtons(); } catch(err){ console.error('[BB] setupButtons:', err); }
  try { setupFullscreen(); } catch(err){ console.error('[BB] setupFullscreen:', err); }
  try { initScene(); } catch(err){ console.error('[BB] initScene:', err); }
  try { createHunter(); } catch(err){ console.error('[BB] createHunter:', err); }
  try { setupMenuScene(); } catch(err){ console.error('[BB] setupMenuScene:', err); }
  try { animate(); } catch(err){ console.error('[BB] animate:', err); }
  const loadMenuModels = () => {
    try { loadVisualAssets(); } catch(err){ console.error('[BB] loadVisualAssets:', err); }
    try { prepareMusicTrack(currentMusicTrack); } catch(err){ console.warn('[BB] Не удалось подготовить фоновую музыку:', err); }
  };
  if(window.requestIdleCallback) window.requestIdleCallback(loadMenuModels,{timeout:2500});
  else window.setTimeout(loadMenuModels,1400);
  if(SaveSystem.hasSave() && btnContinue) btnContinue.style.display = 'block';
});

;

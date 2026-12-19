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

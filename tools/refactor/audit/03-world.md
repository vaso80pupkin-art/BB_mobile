# Статическая ревизия `03-world`

**База:** `c56086be0183c7921abcd5f5eedf912dde2f8519`  
**Проверено:** `js/02-rendering.js`, `js/04-world.js`, `js/04a-regional-visuals.js`, `js/04b-cathedral-exterior.js`, `js/05-entities.js`; связи просмотрены по локальному JS/HTML/tests/tools и `tools/refactor/baseline-files.txt`.  
**Ограничения соблюдены:** только чтение и статический анализ; игра, браузер, тесты, симуляции и внешняя сеть не запускались; исходники и геометрия не изменялись.

## Краткий вывод

Пять файлов образуют один классический global-script runtime, а не независимые ES-модули. Текущий порядок `index.html:28–34` (`02-rendering` → `03-models` → `04-world` → `04a` → `04b` → `05-entities`) является контрактом: функции обычно вызываются только после `window.load`, но сами имена (`scene`, `wallColliders`, `floorMeshes`, `loadLocation`, `clearWorld`, `getChapelTextureAssets`, `requestEnemyVisualModel` и т. п.) являются межфайловым API. Безопасный рефакторинг — сохранять эти имена, не менять координаты/размеры и переносить только цельные диапазоны между функциями.

Главные реальные риски — не коллизии лестниц и не отсутствующие пути к ресурсам, а (1) stale-ответы асинхронных GLB/AO-загрузчиков, (2) неполное освобождение текстур при очистке динамически загруженных сцен и (3) отсутствие отдельного shutdown для долгоживущих кэшей. Доказанные кандидаты на мёртвый код перечислены ниже, но не удалялись.

## Доказанные риски и нарушения освобождения ресурсов

### 1. Асинхронные GLB-ответы не инвалидируются очисткой мира

**`js/05-entities.js:623–668`, `loadCathedralHallSlice()`** использует `cathedralSliceLoadToken`, но токен увеличивается только в начале нового `loadCathedralHallSlice()`. `clearWorld()` (`04-world.js:1901–1939`) его не инвалидирует, а `setupMenuScene()` (`05-entities.js:347–387`) вызывает `clearWorld()` и меняет `gameMode` уже после него, не меняя `currentLocation`. Поэтому при уходе в меню из локации 1, если старый callback приходит позже, проверки `token`, `currentLocation` и `scene` могут пройти: callback добавит старый `gltf.scene` в меню. В callback нет проверки `gameMode === GameMode.PLAYING`/идентификатора загрузки мира.

Даже когда token/location-проверка отвергает callback, строка `628` делает простой `return`: загруженный `gltf.scene` и его геометрии/материалы/текстуры не обходятся и не освобождаются. Это доказанная утечка при навигации или при конкурирующих загрузках.

**`js/05-entities.js:708–746`, `loadGeneratedDungeonArt()`** имеет ту же схему с `generatedDungeonLoadToken`: token увеличивается в `loadLocation()` (`:748–754`), но не в `clearWorld()`/`setupMenuScene()`, а callback `:713` не проверяет игровой режим. При старом callback возможна установка dungeon GLB в меню, если `currentLocation` остался 3. При отвергнутом stale-ответе `gltf.scene` также не освобождается.

**Безопасное исправление после аудита:** на каждой очистке мира инвалидировать оба токена либо использовать единый `worldLoadToken`; в callback дополнительно требовать актуальный token, ожидаемую `currentLocation` и `gameMode === GameMode.PLAYING`. Для отвергнутого `gltf.scene` нужен отдельный dispose-проход до `return`. Это не требует изменения геометрии.

### 2. `stone_ao.png` и GLB-текстуры не освобождаются

`disposeWorldObjectResources()` (`04-world.js:1881–1899`) освобождает только `node.geometry` и `node.material`. `THREE.Material.dispose()` не освобождает назначенные `map`, `normalMap`, `roughnessMap`, `aoMap` и прочие `Texture` автоматически.

Следствие:

- `loadGeneratedDungeonArt()` (`05-entities.js:735–743`) создаёт `aoMap` через `TextureLoader`, назначает его каждому материалу root, но ни `clearWorld()`, ни `disposeWorldObjectResources()` не вызывают `aoMap.dispose()`.
- `loadCathedralHallSlice()` (`05-entities.js:632–663`) принимает GLB с собственными материалами/текстурами; при удалении root освобождаются geometry/material, но не texture-поля материалов.
- У отвергнутых stale GLB-callback ситуация ещё хуже: root не попадает в `envObjects`, поэтому обычная очистка его вообще не увидит.

Нельзя бездумно начать dispose всех текстур: `createSurfaceTextures()`, `getChapelTextureAssets()`, `getCryptAtmosphereAssets()` и `horizonAssets` намеренно разделяют кэшированные ресурсы между объектами. Безопасный вариант — вести набор texture-ресурсов конкретного динамического GLB/AO или dispose только текстур, не входящих в shared-кэш.

### 3. Долгоживущие кэши не имеют renderer-shutdown

Это не доказанная утечка на обычной смене локации, а подтверждённая политика «кэш живёт до перезагрузки страницы»:

- `getChapelTextureAssets()` (`04-world.js:310–328`) сохраняет три `Texture` в `chapelTextureAssets`; `clearWorld()` их не освобождает.
- `getCryptAtmosphereAssets()` (`04-world.js:659–697`) сохраняет geometry и materials; `collectSharedWorldResources()` специально защищает их от dispose.
- `horizonAssets` создаётся в `createDistantHorizon()` (`04-world.js:1631–1712`) и также защищён `collectSharedWorldResources()`.
- `getCathedralGroundFogTexture()` (`04a-regional-visuals.js:310–330`) сохраняет CanvasTexture; `resetCathedralGroundTierAtmosphere()` (`:529`) сбрасывает только state, не texture.
- `createMoonTexture()`/`createMoonGlowTexture()` (`02-rendering.js:354–392`) создают persistent-текстуры сцены; текущий runtime не имеет renderer teardown.

Не считать эти кэши per-location мусором и не сбрасывать их в `clearWorld()` без полного анализа shared-пользователей. Для будущего shutdown нужен отдельный явный API, а не изменение очистки игровой локации.

### 4. Лестницы и коллизии: чего не следует объявлять дефектом

`addWalkableStaircase()` (`04-world.js:110–154`) создаёт видимые ступени, заносит маршрут в `stairs`, а твёрдые ступени регистрирует через `addStairBodyColliders()` (`:176–195`). `getFloorHeightAt()` (`:1120–1177`) намеренно вычисляет опору по `stairs`, а не по каждому AABB из `wallColliders`; это подтверждено `SESSION_HANDOFF_RU.md:96` и текущим кодом. Ограждения/рельсы добавляются в `wallColliders`, а ступенчатая поверхность — в `stairs`/floor-height path. Это существующий архитектурный контракт, не основание добавлять новые коллайдеры и менять геометрию при извлечении.

`registerGeneratedDungeonStaircase()` (`:156–167`) сознательно регистрирует только лестничный маршрут и colliders: видимая геометрия canonical Preset 1 приходит из `bb_gothic_dungeon.glb`; Preset 2 использует `addWalkableStaircase()` (`05-entities.js:835–839`). Эти ветки нельзя сливать без сохранения различия preset 1/preset 2.

## Доказанные кандидаты на мёртвый код (не удалять в этой задаче)

Проверены все локальные `*.js`, `*.html`, `tests`, `tools`, `*.md`; поиск имён не ограничивался буквальными asset-путями. `tools/refactor/inventory.json` содержит только декларативный перечень имён, а не runtime-вызовы.

1. **`buildMountainVisualAccents()` — `04a-regional-visuals.js:181–213`.** В дереве есть только объявление. `buildRegionalVisuals()` (`:575–581`) его не вызывает; `loadLocation()` вызывает `buildMountainRoute()`/`buildGothicChasmAtmosphere()`, но не этот helper. Можно считать статически неиспользуемым кандидатом, однако не удалять до решения по авторскому/ручному вызову.
2. **`buildMountainCanyonVisuals()` — `04a-regional-visuals.js:531–573`.** Аналогично, только объявление. Для `locationIndex === 2` фактический dispatch идёт в `buildGothicChasmAtmosphere()` (`:579`), а mountain runtime создаётся `buildMountainRoute()` (`05-entities.js:856–858`). Не удалять до проверки замысла альтернативного visual pass.
3. **`buildMazeWalls()` — `04-world.js:1740–1752`.** Только объявление. Текущий `buildStageFloor()` (`:587–657`) строит room batches, а `loadLocation()` (`05-entities.js:778`) использует именно его; старый helper нигде не вызывается. Он всё же может быть удобен ручному dev-вызову, поэтому пока только документировать.
4. **Недостижимая ветка `locationIndex === 2` в `buildLocationLandmarks()` — `04-world.js:1296–1327`.** В начале функции стоит безусловный `if(locationIndex===2)return;` (`:1298`), поэтому ветка `else if(locationIndex===2)` (`:1320`) никогда не выполняется через этот API. Это кандидат на последующую точечную чистку, но удаление сейчас не делать.
5. **Недостижимая forest-ветка `createDistantHorizon()` — `04-world.js:1631–1712`.** Функция сразу возвращает для `locationIndex===2` (`:1633`), а затем содержит `forest = locationIndex === 2` (`:1677`) и соответствующий forest-путь (`:1690–1697`). Это мёртвый внутренний блок; не следует удалять весь helper, потому что Yharnam/Cathedral/Castle horizon вызывается из `loadLocation()` (`:862`).

Активными, напротив, подтверждены `updateAltarFire()` (`07-gameplay.js:488`), `updateAmbientCreatures()` (`:711`), `updateCathedralGroundTierAtmosphere()` (`:712`), `getCameraSafePosition()` (`:808,814`), `updateWallTransparency()` (`:707`), `damageBreakableBarrier()` (`06-ui.js:1248`), а также все loader-и и лестничные функции, вызываемые из `loadLocation()`.

## Безопасные непрерывные диапазоны для извлечения

Номера строк ниже относятся к неизменённым файлам базы и даны вместе с именами функций/маркерами, чтобы границу можно было проверить после любой другой правки. Диапазон означает перенос целиком, без вырезания середины функции.

### `js/02-rendering.js`

| Диапазон и точные маркеры | Предлагаемый профильный модуль | Зависимости и риски |
|---|---|---|
| `L1: function getRendererViewportSize(){` … `L352: renderer.render(scene,camera);}`; конец непосредственно перед `function createMoonTexture(){` | `rendering/renderer-pipeline.js`: `getRendererViewportSize`, `initScene`, graphics profile/pipeline, resize, quality mode, point-light registry, `updateGraphicsLighting`, `renderGameFrame` | Нужны globals `scene/camera/renderer/lightingRefs`, `graphicsQuality`, `graphicsPointLights`, `hunter`, `gameMode`, `GameMode`, `$`, `createRain`, `createMoonTexture`, `createMoonGlowTexture`, `applyBrightness`, `SaveSystem`. Сохранять все публичные имена и listeners `resize/orientationchange/visualViewport`.
|
| `L354: function createMoonTexture(){` … `L392: }` непосредственно перед `function createRain(){` | `rendering/moon-textures.js` | Только `THREE`, `document`, `THREE.sRGBEncoding`; `initScene()` вызывает эти имена. Не менять размеры Canvas/сиды.
|
| `L394: function createRain(){` … `L439: }` непосредственно перед `function createHunter(){` | `rendering/atmosphere-effects.js`: rain и dust | Нужны `scene`, `window._rainMesh`, `getGraphicsProfile`, `currentLocation`, `stageBounds`, `rainDrops`, `dustMotes`. `createRain()` должен остаться глобальным: его вызывают `initScene()` и `applyGraphicsQuality()`.
|
| `L440: function createHunter(){` … `L517: }` (конец файла) | `entities/player-visual.js` | Нужны `scene`, `hunter`, `hunterMotionPivot`, `hunterVisualRoot`, `hunterParts`, `player.weaponMode`, `$`, `BLOOD_GEMS` не используется; `btnTransform` используется. Это persistent hunter, его нельзя включать в `clearWorld()`.
|

### `js/04-world.js`: материалы/поверхности, лестницы, генерация и world runtime

| Диапазон и точные маркеры | Предлагаемый модуль | Зависимости и риски |
|---|---|---|
| `L1: let altarFireRefs=[];` … `L38: }` перед `function splitSurfaceRegionAroundRect` | `world/fire-effects.js` | `THREE`, `altarFireRefs`, `altarEmberRefs`, `altarFireLight`; `updateAltarFire` вызывается из gameplay. При переносе сохранить shared state и `userData`-поля flame/ember.
|
| `L40: function splitSurfaceRegionAroundRect(` … `L108: }` перед `function addWalkableStaircase` | `world/surfaces-and-room-batches.js` | `createCobblestoneFloor`, `addRoomWallBatch`, `roomWallUnitGeometry`, `createSurfaceTextures`, `getLocationVisualPalette`, `addCobblePatch`, `scene`, `floor/wall meshes/colliders`. Не смешивать с PBR merge из `05-entities.js`: source geometry создаётся здесь, merge/dispose — отдельный слой.
|
| `L110: function addWalkableStaircase(` … `L285: }` непосредственно после `function zOffset(t,run){return t*run;}` | `world/stairs-and-collisions.js` | Цельный блок: `addWalkableStaircase`, `registerGeneratedDungeonStaircase`, `addStairBodyCollider(s)`, `addStairUpperPassageFence`, `addStairSideFence`, `addStairLandingSideFence`, `zOffset`. Нужны `scene`, `stairs`, `wallColliders`, `envObjects`, `createSurfaceTextures`, `THREE`. Сохранить `style='stone'|'wood'|'rope'`, `upperPassageFenceLength` и отдельные generated-preset ветки.
|
| `L286: function seededRandom(seed){` … `L300: }` перед `function makeLancetShape` | `world/generation/random-routes.js` | Чистые helpers `seededRandom`, `carveMazeRoute`; их используют regional visuals и `buildStageFloor`. Сохранить детерминированность.
|
| `L302: function makeLancetShape(width,height){` … `L524: }` перед `function stageEdgeKey` | `world/materials/chapel-foyer.js` | Цельный chapel/material блок: `makeLancetShape`, `getChapelTextureAssets`, `buildOedonChapelFoyer`, altar/cathedral foyer geometry. Нужны `createSurfaceTextures`, `registerGraphicsPointLight`, `addRoomWallBatch`-созданные wall batches, `wallMeshes`, `wallColliders`, `envObjects`, `cellSize/mazeSize`, `scene`. Сохранить путь `./assets/chapel/${file}` и global `getChapelTextureAssets`, который читает `05-entities.js`.
|
| `L526: function stageEdgeKey(a,b){` … `L579: }` непосредственно после `buildGeneratedDungeonBridgeRailings` | `world/generated-dungeon-collisions.js` | `stageEdgeKey`, `getGeneratedDungeonWallColliders`, `buildGeneratedDungeonBridgeRailings`. Нужны layout/world schema, `THREE`, `scene`, `wallColliders`, `envObjects`. `loadGeneratedDungeonArt()` вызывает `getGeneratedDungeonWallColliders()` до GLB-success cleanup.
|
| `L581: function getStageRoomEdges(` … `L657: }` перед `function getCryptAtmosphereAssets` | `world/generation/stage-floor.js` | `getStageRoomEdges`, `buildStageFloor`; нужны `STAGE_ROUTE_PLANS`, `ROOM_*`, `mazeSize`, `cellSize`, `FLOOR_LEVELS`, `generateMaze` (сейчас ниже по файлу), `addRoomWallBatch`, `carveMazeRoute`. При отдельном classic-script подключать generator до первого runtime `loadLocation()`; геометрический алгоритм не менять.
|
| `L659: function getCryptAtmosphereAssets(){` … `L816: }` перед `function roomSpawnRadius` | `world/ambient/crypt-atmosphere.js` | Цельный кэш/создание/анимация: `getCryptAtmosphereAssets`, skull/puddle/bat/fly helpers, `scatterCryptAtmosphere`, `updateAmbientCreatures`. Нужны `cryptAtmosphereAssets`, `ambientCreatures`, `envObjects`, `scene`, `mazeSize`, `cellSize`, `ROOM_WORLD_SIZE`, `seededRandom`. Кэш должен остаться shared и учитываться `collectSharedWorldResources()`.
|
| `L818: function roomSpawnRadius` … `L888: }` перед `function createGateLever` | `world/spawn-placement.js` | `roomSpawnRadius`, exclusion/point/rotation/room lookup. Нужны `stageSpawnExclusionsByFloor`, `stageSpawnFacingTargets`, `checkWall`, `currentLocation`, route plans and room constants. Это API для `loadLocation`, `buildCastleInterior` и goblin/enemy spawn; не переименовывать.
|
| `L890: function createGateLever` … `L1118: }` перед `function getFloorHeightAt` | `world/interactables.js` | Цельный блок lever/gate/elevator/campaign-exit + `checkWorldInteractableProximity`/`activateNearbyWorldObject`. Нужны `$`, `scene`, `envObjects`, `wallColliders`, `worldInteractables`, `shortcutGates`, `stageElevators`, `hunter`, `player`, `notify`, `sfx`, `SaveSystem`, `loadLocation`, `canEnterLocation`. Нельзя разрывать механику между visual construction и interaction state.
|
| `L1120: function getFloorHeightAt` … `L1272: }` перед `function createGothicWall` | `world/floor-and-fall-collision.js` | `getFloorHeightAt`, `updateHunterFloor`, `updateStairFallAnimation`, `updateStageLocationLabel`. Нужны `stairs`, `stageElevators`, `mountain*`, `getCathedralExteriorFloorAt/getCathedralFatalFallAt`, `player`, `hunter`, `moveData`, `GameMode`, UI/audio/death callbacks. Это самый рискованный блок: переносить только целиком, без изменения порядка floor/stair/fatal-fall checks.
|
| `L1273: function createGothicWall` … `L1336: }` перед `function addBreakableStoneWall` | `world/architecture/landmarks.js` | `createGothicWall`, `buildLocationLandmarks`; нужны `createSurfaceTextures`, palette, `wallMeshes`, `wallColliders`, `envObjects`, `stageBounds`. Учесть доказанно недостижимую ветку location 2, но не менять её в extraction wave.
|
| `L1337: function addBreakableStoneWall` … `L1512: }` перед `function getGothicChasmLayout` | `world/routes/mountain-route.js` | Breakable wall, mountain route layout/patches/cliffs/spiral/bridge/build. Нужны `campaignProgress`, `wallColliders`, `worldInteractables`, `mountainWalkableSurfaces`, `mountainFallZones`, `addWalkableStaircase`, enemy/chest spawners. Все координаты оставить byte-for-byte по смыслу.
|
| `L1514: function getGothicChasmLayout` … `L1574: }` перед `function buildCampaignTargets` | `world/routes/gothic-chasm.js` | Layout/decks/arches/route; нужны `createSurfaceTextures`, `mountainWalkableSurfaces`, `mountainFallZones`, `registerGraphicsPointLight`, `envObjects`, `addWalkableStaircase`. GLB slice запускается отдельно из `05-entities`, поэтому не объединять async-loader с этим блоком.
|
| `L1576: function buildCampaignTargets` … `L1629: }` перед `function createDistantHorizon` | `world/campaign-targets.js` | Breakable targets, castle interior props/spawns, `damageBreakableBarrier`. Нужны `floorRooms`, `bossRoom`, `enemies`, `spawnEnemy`, `roomSpawnPoint`, campaign state and combat callbacks. Тест `tests/weapon-durability.test.js` статически извлекает диапазон от `damageBreakableBarrier` до `createDistantHorizon`; wrapper/marker должен сохраниться.
|
| `L1631: function createDistantHorizon` … `L1712: }` перед `function generateMaze` | `world/horizon.js` | Нужны cached `horizonAssets`, `scene`, `envObjects`, `STAGE_*`. Сохранить ранний return `locationIndex===2`; forest-ветка внутри него недостижима, но удаление не совмещать с первым переносом.
|
| `L1714: function generateMaze` … `L1752: }` перед `let _wallCheckFrame` | `world/generation/maze.js` | `generateMaze` активен из `buildStageFloor`; `buildMazeWalls` — только legacy-кандидат. Не удалять `buildMazeWalls`, если не принято отдельное решение об удалении dev/ручного API.
|
| `L1753: let _wallCheckFrame = 0;` … `L1820: }` перед `function updateWallTransparency` | `world/camera-collision.js` | `segmentAabbEntry`, `getCameraSafePosition` и scratch/global state. Нужны `wallCollisionGrid`, `wallCollisionCandidates`, `floorMeshes`, `CAMERA_COLLISION_PADDING`, `WALL_GRID_SIZE`. `07-gameplay.js` вызывает safe-position дважды за кадр.
|
| `L1821: function updateWallTransparency` … `L1854: }` перед `function collectSharedWorldResources` | `world/wall-transparency.js` | Нужны `wallMeshes`, `camera`, `hunter`, `hunterVisualHeight`, `cathedralPbrMaterials`, `currentLocation`, `lerp`; не менять частоту `% 6` и target opacity.
|
| `L1856: function collectSharedWorldResources` … `L1939: }` перед `function addHPBar` | `world/resource-lifecycle.js` | `collectSharedWorldResources`, `disposeWorldObjectResources`, `clearWorld`; зависимости `03-models` caches, `releaseCathedralPbrSurfaceResources`, `clearEnemyModelAttachQueue`, all runtime arrays. В этот диапазон при исправлении добавить token invalidation и texture ownership только отдельным изменением, не в extraction-only commit.
|
| `L1941: function addHPBar` … `L1948: }` перед block comment | `entities/combat-ui.js` | Используется `spawnEnemy`/`spawnBoss`; нужен только `THREE`. Можно перенести отдельно, сохранив global `addHPBar`.
|

### `js/04a-regional-visuals.js`

Наиболее безопасная первая единица — **весь файл `L1: const LOCATION_VISUAL_PALETTES = [` … `L581: }`**, потому что все visual builders используют `seededRandom`, `makeLancetShape`, `getChapelTextureAssets`, `createSurfaceTextures`, `getMountainRouteLayout`, `getGothicChasmLayout`, а `buildRegionalVisuals()` является единым dispatch API. Если нужен второй этап, допустимы такие цельные диапазоны:

- `L1 getLocationVisualPalette` … `L146 buildYharnamStreetVisuals` — palette/wall-face/street details.
- `L148 buildCathedralInteriorVisuals` … `L180 }` перед `buildMountainVisualAccents` — cathedral interior + seats + tier call.
- `L215 buildGothicChasmAtmosphere` … `L304 buildNightmareCastleVisuals` — chasm/castle details; `appendCastleWeb` должен идти вместе.
- `L307 let cathedralGroundTierAtmosphere=null;` … `L529 resetCathedralGroundTierAtmosphere()` — cathedral tier state, fog texture and per-frame update. `reset...` вызывается из `clearWorld`, поэтому имя и state должны оставаться global.
- `L531 buildMountainCanyonVisuals` … `L581 buildRegionalVisuals` — отдельный mountain visual/dispatch tail; первый helper статически не вызывается и не должен быть объявлен активным без решения о его подключении.

Зависимости всего файла: `scene`, `envObjects`, `stairs`, `currentLocation/currentFloorIndex`, `gameMode/GameMode`, `stageBounds`, `cellSize/mazeSize`, `FLOOR_HEIGHT`, `STAGE_WORLD_*`, `seededRandom`, `makeLancetShape`, `createSurfaceTextures`, `getChapelTextureAssets`, `getMountainRouteLayout`, `getGothicChasmLayout`. Не делать ES-module conversion без adapter/context.

### `js/04b-cathedral-exterior.js`

**Безопасный цельный диапазон:** `L1: /* Наружный обход Кафедрального квартала... */` … `L233: }` (конец `buildCathedralExteriorRoute`). Это самостоятельный профиль `world/cathedral-exterior-route.js`, включающий state `cathedralExteriorBounds/surfaces/ramps/fatalFallZones`, `getCathedralExteriorFloorAt`, `getCathedralFatalFallAt`, весь `buildCathedralExteriorRoute` и локальные `addBox/addWall/addSurface/addRamp/addPuddle/addTorch`.

Публичные зависимости: `ROOM_WORLD_SIZE`, `FLOOR_LEVELS`, `wallColliders`, `scene`, `envObjects`, `getCathedralPbrMaterials`, `mergeCathedralRouteSurfaces`. Публичные потребители: `04-world.js:getFloorHeightAt/updateHunterFloor/clearWorld` и `05-entities.js:loadLocation`. Нельзя менять `CATHEDRAL_EXTERIOR_OUTWARD_SHIFT`, порядок `addRamp`/`addSurface`, fatal fall zone или returned `bossSpawn`.

### `js/05-entities.js`

| Диапазон и маркеры | Предлагаемый модуль | Зависимости и риски |
|---|---|---|
| `L1: function createEnemyAttackTelegraph(enemy){` … `L211: }` перед `function spawnBoss` | `entities/enemy-spawn.js` | `createEnemyAttackTelegraph` и `spawnEnemy` должны переноситься вместе: enemy mesh/material, HP bar, visual model queue, spider variants, `enemies`. Нужны `addHPBar`, `attachSpiderModel`, `requestEnemyVisualModel`, `player.ngPlus`, `scene`.
|
| `L213: function spawnBoss` … `L283: }` перед `function spawnChest` | тот же enemy module либо `entities/boss-spawn.js` | Нужны `addHPBar`, `requestEnemyVisualModel`, `createEnemyAttackTelegraph`, `enemies`, `player.ngPlus`; сохранить name-to-visual mapping, особенно `moonPresence` alias.
|
| `L284: function spawnChest` … `L344: }` перед `function setupMenuScene` | `entities/world-objects.js` | Chest/lantern lifecycle, `BLOOD_GEMS`, `getLanternGlowMaterial`, `registerGraphicsPointLight`, `chests/lanterns/envObjects`. Кэш glow material shared, clone material disposable вместе со sprite.
|
| `L347: function setupMenuScene` … `L387: }` перед `function buildGothicRoomArchitecture` | `world/menu-scene.js` | Нужны `clearWorld`, `createCobblestoneFloor`, `createGothicWall`, persistent hunter, camera, lights, dust. Не считать menu light persistent: он правильно попадает в `envObjects`.
|
| `L389: function buildGothicRoomArchitecture` … `L432: }` перед `function disposeMergedSurfaceSources` | `world/room-architecture.js` | Нужны `floorRooms`, palette, `stairSpecs`, `elevatorX/Z`, `envObjects`; geometry and room filtering must stay unchanged.
|
| `L435: function disposeMergedSurfaceSources` … `L621: }` перед `let cathedralSliceLoadToken` | `world/materials/surface-merge.js` | Цельный merge block: dispose sources, static merge, bounds, start-room preservation, stage-two merge, route merge, unified surface pass. Нужны `getCathedralPbrMaterials/release...`, `createSurfaceTextures/getChapelTextureAssets`, `floorMeshes/wallMeshes`, `stageBounds`, `currentLocation`. Preserve distinction shared target material vs source material; do not add blanket texture dispose here.
|
| `L623: let cathedralSliceLoadToken=0;` … `L674: }` перед `let generatedDungeonLoadToken` | `world/loaders/cathedral-slice.js` | `loadCathedralHallSlice`, `loadCathedralGroundSlice`; depends `THREE.GLTFLoader`, scene/env, `createSurfaceTextures`, `registerGraphicsPointLight`, current location. This range is an async ownership boundary: stale callback must dispose rejected root and verify world token/mode.
|
| `L675: let generatedDungeonLoadToken=0;` … `L747: }` перед `function loadLocation` | `world/loaders/generated-dungeon.js` | Includes canonical/preset globals and public `window.restoreCanonicalDungeonPreset`, `window.startDungeonDevPreset`, `loadGeneratedDungeonArt`. Preserve `fetch('./assets/levelgen/dungeon-layout-preset2.json')`, schema/coordinate validation, GLB path and AO path. Do not classify preset files/GLB/AO as dead: baseline, tools and dynamic paths prove active use.
|
| `L748: function loadLocation(idx,options={}){` … `L947: }` (end file) | `world/location-loader.js` | One orchestration unit; it constructs floors, holes, stairs, elevator, gates, chapel, atmosphere, routes, visuals, async slices, enemies/chests/lanterns/boss and respawn. Dependencies span all four target files and `03-models`; do not split by visual/geometry lines until wrappers/context are established. Keep order `clearWorld` → state/bounds → floor build → surfaces/stairs → route visuals/loaders → collision grid → spawns.
|

## Рекомендуемый порядок безопасного рефакторинга

1. Сначала вынести целиком `04b-cathedral-exterior.js` и `04a-regional-visuals.js` в classic scripts с прежними global names; геометрические вызовы не менять.
2. Затем извлечь `02-rendering.js` по диапазонам выше и отдельно проверить сохранение `initScene`/`createRain`/`renderGameFrame` API. `03-models.js` должен оставаться после rendering, потому что он использует `renderer/getGraphicsProfile` и создаёт surface/PBR кэши.
3. В `04-world.js` сначала выделить stairs/collisions, затем generation, затем ambient/interactables; `getFloorHeightAt`/`updateHunterFloor` переносить последними как единый контракт.
4. В `05-entities.js` сначала выделить чистые constructors, затем surface merge, затем loaders. `loadLocation()` оставить единым оркестратором до появления явного context API.
5. Только после отдельного решения по dead blocks рассматривать удаление; в этой ревизии не удалять ничего. Не менять пути `./assets/chapel/*`, `./assets/levelgen/*.glb`, AO и preset JSON, не менять procedural fallbacks.

**Итог:** безопасны цельные extraction ranges при сохранении classic-script порядка, global API и всех координат. До любого поведенческого рефакторинга необходимо закрыть stale-loader/token и texture-ownership риски; это приоритетнее механического дробления файлов.

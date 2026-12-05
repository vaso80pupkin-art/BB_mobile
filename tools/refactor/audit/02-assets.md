# 02-assets — статическая ревизия ресурсов и путей

**Репозиторий:** `BB_mobile`, базовый коммит `c56086be0183c7921abcd5f5eedf912dde2f8519`  
**Скоуп:** файлы ресурсов в корне, `MOB/`, `source/`, `assets/`; все локальные ссылки из HTML/JS/CSS/tools; динамические загрузки и fallback; границы `js/03-models.js` и `js/hunter-rig.js`.  
**Ограничения:** только чтение и статический анализ. Игра, браузер, визуальные сценарии, автотесты, сеть, сборка и генераторы не запускались. Исходники, ассеты и конфигурации не изменялись.

## 1. Итог и покрытие

`tools/refactor/baseline-files.txt` содержит 67 файлов (строки 4–70); все перечисленные пути существуют. Дополнительная `tools/refactor/` — рабочая папка ревизий и не является runtime-кодом baseline; текущий отчёт создаётся только в ней. В текстовых файлах репозитория нет `.fbx` и `FBXLoader`: упоминание `fbx` есть лишь в regex `tools/refactor/inventory.py:19`, то есть это поддержка индексатора, а не игровой загрузчик.

Браузерный runtime — классические `defer`-скрипты, не ES-модули. Порядок в `index.html:25–38` обязателен: `assets/levelgen/dungeon-layout.js` → state → rendering → `hunter-rig.js` → `03-models.js` → world/visuals/entities/UI/sandbox/tutorial/gameplay. Все объявленные `let`, `const`, `function`, `window.*` — общие глобалы; перенос через `type="module"` без адаптера сломает порядок и видимость.

## 2. Активный manifest путей

### 2.1 Корень

| Файл | Доказанное использование |
|---|---|
| `CherepKinjalMob.png` (214 667 B) | favicon `index.html:6`; иллюстрация bestiary `js/00-state.js:135` (`BESTIARY.art`). Не перемещать без изменения обоих путей. |
| `2Pac.mp3`, `BloodMoon.mp3`, `hunter.mp3` | `js/00-state.js:402–405`, массив `MUSIC_TRACKS`; `prepareMusicTrack()`/`playMusicFile()` на `:408–431` строят абсолютный URL через `new URL(file, document.baseURI)`. Пути разрешаются относительно документа, а не относительно JS. |
| `hunter_light.glb` (4 875 256 B) | `js/03-models.js:1056–1059` — `requestEnemyVisualModel('skullHunter')`; `:1158–1179` — основной `loadVisualAssets()` для игрока и Shadow of Yharnam. Ошибка оставляет процедурную модель. Это активный runtime-ассет, а не `source/hunter.glb`. |
| `style.css` | Подключается из `index.html:39`. В `style.css:419–429` есть `url("assets/cathedral-menu-background.webp")`, путь относительно самого CSS-файла. |
| `B.jpeg` | Ни одной ссылки в HTML/JS/CSS/tools/документации; JPEG 736×1104. Статический кандидат, но не удалять до подтверждения отсутствия ручного/внешнего использования. |

`MUSIC_TRACKS` не имеет проверки существования файла; ошибка `HTMLMediaElement.play()` только логируется. В отличие от SFX, для MP3 нет программного fallback.

### 2.2 `MOB/` и `source/`

| Файл | Статус / путь использования |
|---|---|
| `MOB/goblin_enemy.glb` (5 762 792 B) | Активен через `ENEMY_MODEL_ASSETS.goblin` `js/03-models.js:985–989`; фактическая загрузка — общий `requestEnemyVisualModel()` `:1074–1103`. Вызов для goblin из `js/05-entities.js:200–210`. |
| `MOB/optimized/beast_low.glb` (2 416 848 B) | Активен: это значение `ENEMY_MODEL_ASSETS.paladin.path` `js/03-models.js:987`, поэтому ключ `paladin` намеренно грузит файл с именем `beast_low`. Используется обычным beast и Cleric/Blood-Starved boss. |
| `MOB/optimized/moon_presence_low.glb` (634 576 B) | Путь только объявлен в `ENEMY_MODEL_ASSETS.moonPresence` `js/03-models.js:988`, но фактически недостижим: `requestEnemyVisualModel('moonPresence')` немедленно на `:1062–1072` переназначает ключ на fallback `paladin` и никогда не вызывает общий `modelLoader.load(asset.path)`. Сейчас Moon Presence получает `beast_low.glb`. Это кандидат на исправление/архивирование, но удаление может уничтожить намеренный будущий ассет. |
| `MOB/spider.glb` (1 686 148 B) | Основной анимированный паук: `js/03-models.js:1180–1186`, `spiderModelBundle`; используется всеми обычными spider без `modelVariant='dark'`. |
| `MOB/spider/spider.glb` (1 111 028 B) | Тёмный паук: `:1192–1205`, `darkSpiderModelBundle`; подключается `attachDarkSpiderModel()` для `useDarkSpiderModel`. Клипы намеренно не используются: комментарий `:902–904` требует процедурный восьмилапый цикл. |
| `MOB/spider/Spider_Model.glb` (261 736 B) | Fallback основного паука: загружается `loadSpiderFallbackModel()` `:1208–1216`, вызывается из error-ветки основного `MOB/spider.glb` `:1183–1186`. Без него остаётся процедурный паук. |
| `MOB/optimized/spider_low.glb` (178 244 B) | Нет ссылок в runtime, HTML/CSS/tools/docs. В GLB есть skin и клипы `Action`, `idle`, `walk`, но текущая таблица путей его не выбирает. Статически неактивен; не подменять им активный spider без проверки имён клипов и поведения. |
| `MOB/paladin.glb` (6 287 568 B) | Нет ссылок. Runtime использует `MOB/optimized/beast_low.glb` под ключом `paladin`. Статически неактивен; вероятный старый/неоптимизированный исходник. |
| `MOB/spider/spider1.glb` (46 027 648 B) | Нет ссылок. Один статический mesh, без анимаций; node UUID совпадает с `MOB/optimized/moon_presence_low.glb`, что указывает на возможную high-poly/source-пару, но не доказывает побайтное равенство. Не удалять как runtime-мусор без решения по исходникам. |
| `MOB/hunter/hunter.glb` (18 623 216 B) | Нет runtime/tools-ссылок. Побайтный дубль `source/hunter.glb`; см. раздел 4. |
| `MOB/1` (1 B) | Не является GLB/текстом/аудио, ссылок нет. Статический кандидат на удаление/очистку, но сначала исключить служебный placeholder из истории публикации. |
| `source/hunter.glb` (18 623 216 B) | Runtime не грузит; точный дубль `MOB/hunter/hunter.glb`. Однако `SESSION_HANDOFF_RU.md:80,131` прямо требует сохранять `source/hunter.glb` и модельную rig-анимацию. Поэтому не считать безопасным к удалению, несмотря на отсутствие runtime-ссылки. |

### 2.3 `assets/`

| Файл/группа | Доказанное использование |
|---|---|
| `assets/cathedral-menu-background.webp` | `style.css:423–428`, фон `#mainMenu`. Путь работает только при текущем расположении `style.css` в корне (либо должен быть пересчитан после переноса CSS). |
| `assets/chapel/wall-albedo.webp`, `floor-albedo.webp`, `stained-glass.webp` | `js/04-world.js:310–326`, `getChapelTextureAssets()` строит `./assets/chapel/${file}`; эти три карты назначаются `buildOedonChapelFoyer()` и `applyUnifiedCathedralSurfaces()` (`js/04-world.js:330+`, `js/05-entities.js:560–621`). |
| `assets/chapel/wall-height.webp`, `floor-height.webp` | Ни одной ссылки в HTML/JS/CSS/tools/docs; текущий код не создаёт из них `bumpMap`/`heightMap`. Статически неактивные source-карты, но потенциально авторский PBR-резерв. Не удалять без подтверждения. |
| `assets/levelgen/dungeon-layout.js` | Подключается как `<script>` `index.html:25`; строка создаёт `window.BB_GENERATED_DUNGEON_LAYOUT`. `js/05-entities.js:675–712` использует глобал для runtime layout и загрузки GLB. Это не дубликат JSON в смысле runtime: компактная browser-копия нужна до загрузки остальных файлов. |
| `assets/levelgen/dungeon-layout.json` | `MAP.html` через `assets/levelgen/dungeon-map-preview.js:12` fetch-ит Preset 1; `tools/levelgen/generate_layout.py:353–357` генерирует его и `build_blender_scene.py` принимает как input. Campaign runtime использует JS-копию, но редактор/производство — JSON. |
| `assets/levelgen/dungeon-layout-preset2.json` | Dev Preset 2: fetch `js/05-entities.js:684–696`; карта — `dungeon-map-preview.js:13,233–242`; генерируется `tools/levelgen/generate_preset2.py:11,25`. Активен только после dev-auth/выбора пресета. |
| `assets/levelgen/dungeon-map-preview.js` | Подключается в конце `MAP.html:1451`; сразу выполняет preview Preset 1 и по кнопке Preset 2 fetch-ит JSON. Удаление ломает embedded и standalone карту. |
| `assets/levelgen/bb_gothic_dungeon.glb` | Загружается `js/05-entities.js:708–745` в location 3, кроме Preset 2; при успехе заменяет legacy floor/wall batches и добавляет AO. При ошибке процедурный fallback остаётся. |
| `assets/levelgen/cathedral_ground_slice.glb` | Загружается `js/05-entities.js:623–670` на location 2 и `:670`/`loadCathedralGroundSlice()` для входа location 1. Error callback явно сохраняет procedural visuals. |
| `assets/levelgen/textures/stone_ao.png` | Browser runtime напрямую грузит `js/05-entities.js:735–745`, создаёт `uv2`, назначает `aoMap`. |
| `assets/levelgen/textures/stone_albedo.png`, `stone_normal.png`, `stone_roughness.png` | Не грузятся отдельным fetch в браузере: упакованы в GLB и используются при генерации. Их удаление ломает производственный pipeline и `validate_export.py`, даже если текущий runtime получает embedded-копии. |
| `assets/levelgen/bb_gothic_dungeon.blend` | Editable Blender source/output `tools/levelgen/build_blender_scene.py:439–451`; документирован как исходная сцена. Не browser runtime, но активен для воспроизводимого pipeline. |
| `assets/levelgen/dungeon-runtime.json` | Выход `build_blender_scene.py:435–437`, вход `validate_export.py:44–52`, документирован `tools/levelgen/README.md:48`. Browser-код его не fetch-ит, но это проверяемый pipeline sidecar, не мусор. |

Отдельно: `js/08-level-sandbox.js:200–213,244–247` сначала читает localStorage редактора, затем `./level.json`; UI встраивает `./MAP.html?embedded=1` на `:762–765`. `level.json` — активный sandbox fallback и используется тестом `tests/dev-constructor-button.test.js`; его нельзя считать неиспользуемым по отсутствию в game-loader.

## 3. Динамические загрузки и fallback

1. **Музыка:** `MUSIC_TRACKS` → `new URL(track.file, document.baseURI)` (`js/00-state.js:402–431`). При неудаче только warning; запасной трек не выбирается.
2. **SFX:** `SFX_FILES={}` (`js/00-state.js:265`) и `fetch('./SFX/'+file)` (`:308–311`) — динамический механизм существует, но при пустом объекте не делает ни одного fetch. Каталога `SFX/` в baseline нет. Все события при отсутствии sample переходят в `SFX_SYNTH` через `playSfxSample()`/`playProceduralSfx()`.
3. **Охотник:** `loadVisualAssets()` (`js/03-models.js:1158–1190`) грузит `./hunter_light.glb`. `HunterRig.build(gltf.scene)` вызывается на `:1168`; если rig не распознан или отсутствует, используется `fitVisualModel()` и procedural/body/parts-ветка. При network/load error `:1176–1179` остаётся процедурный hunter. Ни `source/hunter.glb`, ни `MOB/hunter/hunter.glb` автоматически не используются.
4. **Обычный spider:** `./MOB/spider.glb` → при ошибке `loadSpiderFallbackModel()` → `./MOB/spider/Spider_Model.glb` → при второй ошибке остаётся исходный процедурный eight-leg visual. `attachSpiderModelNow()` `:819–860` выбирает clips либо procedural skeleton.
5. **Dark spider:** `./MOB/spider/spider.glb`; error на `:1198–1205` сбрасывает `useDarkSpiderModel=false` и переводит enemy на основной spider/fallback.
6. **Goblin/beast/moon:** `requestEnemyVisualModel()` `:1043–1103` грузит только пути `ENEMY_MODEL_ASSETS`. Goblin → `MOB/goblin_enemy.glb`; key `paladin` → `MOB/optimized/beast_low.glb`; `moonPresence` имеет явный alias на paladin и не достигает собственного `moon_presence_low.glb`. Ошибка модели с fallback aliases оставляет procedural enemy layers.
7. **Cathedral/dungeon:** `cathedral_ground_slice.glb` и `bb_gothic_dungeon.glb` имеют explicit error callbacks, оставляющие procedural geometry. AO загружается отдельным `TextureLoader` без замены сцены при ошибке.
8. **Карта:** `MAP.html` fetch-ит только два JSON через `dungeon-map-preview.js`; P3–P5 — inline placeholders и не грузят файлы. Legacy export `bloodborne-map.json` (`MAP.html:981`) — имя браузерской download-загрузки, не repository input.
9. **Layout production:** `generate_layout.py` пишет `dungeon-layout.json`, compact `dungeon-layout.js` и четыре `stone_*.png`; Blender pipeline читает JSON/textures и пишет `.blend`, `.glb`, `dungeon-runtime.json`. `generate_preset2.py` отдельно пишет Preset 2. Это активные file-generation edges, хотя запуск сейчас запрещён.

## 4. Дубликаты и кандидаты

### Доказанный точный дубликат

`MOB/hunter/hunter.glb` и `source/hunter.glb` имеют одинаковый размер **18 623 216 B**, одинаковый SHA-256 `f211d1bee267f99c4dcb00351d6072d4f4bae1f1b8108e2971cf2b185f343e95` и одинаковую структуру GLB: 11 mesh-примитивов/узлов, без clips, 11 materials, 33 embedded images. Runtime не ссылается ни на один из них; runtime-охотник — отдельный `hunter_light.glb`. Это единственный доказанный побайтный duplicate среди ассетов. Кандидат на дедупликацию — `MOB/hunter/hunter.glb`, но explicit handoff сохраняет `source/hunter.glb`; решение требует владельца/истории публикации.

### Вероятные source/optimized пары, но не точные дубликаты

- `MOB/paladin.glb` и активный `MOB/optimized/beast_low.glb`: одинаковые имена skeleton nodes/meshes и четыре clip names (`Death_From_Right`, `Great_Sword_High_Spin_Attack`, `Great_Sword_Jump_Attack`, `Standing_Up`), но разные размеры, hashes и GLB extensions. Вероятен исходник и optimized derivative; сохранять `beast_low`, не менять на paladin.
- `MOB/spider/spider.glb` и неиспользуемый `MOB/optimized/spider_low.glb`: одинаковая форма skeleton/mesh и clips `Action`, `idle`, `walk`, но hashes/размеры/extensions различаются. Активный dark branch — большой `spider/spider.glb`; low-файл не подключён.
- `MOB/spider/spider1.glb` и `MOB/optimized/moon_presence_low.glb`: одинаковый node UUID в GLB JSON, но 46 MB против 0.63 MB, разные extensions; вероятная high/low пара одного Tripo-экспорта, не доказанный duplicate.

### Статически неактивные кандидаты

Без literal/dynamic ссылки во всех HTML/JS/CSS/tools/docs находятся: `B.jpeg`, `MOB/1`, `MOB/optimized/spider_low.glb`, `MOB/paladin.glb`, `MOB/spider/spider1.glb`, `assets/chapel/floor-height.webp`, `assets/chapel/wall-height.webp`. Для них не найдено ни basename-конструирования, ни fallback, ни производственного input. Это достаточное доказательство «не используется данным репозиторием сейчас», но не доказательство отсутствия ручной загрузки/исторической роли; удаление не выполнять в этой ревизии.

`MOB/optimized/moon_presence_low.glb` — особый кандидат: declaration существует, но текущая branch-логика доказанно не загружает его. Сначала нужно выбрать поведение: реально подключить файл или зафиксировать alias на paladin; удалять до этого нельзя.

## 5. Анимации, goblin и отсутствие FBX

- `hunter_light.glb` — один GLB без embedded animations; анимация игрока строится через `HunterRig` из 11 mesh-примитивов и процедурные pose-функции. Поэтому нельзя заменять его на `source/hunter.glb`/`MOB/hunter/hunter.glb` только по одинаковому хэшу: текущий loader и `HunterRig.build()` работают на другом runtime-файле и на структуре Three.js primitives.
- `MOB/goblin_enemy.glb` содержит skin и клипы `Breakdance Ending`, `Fist Fight A`, `Standing Up`. Точные обработчики в `js/03-models.js:682–786`: `setGoblinAnimation`, `collectGoblinMotionBones`, `clearGoblinProceduralMotion`, `applyGoblinProceduralMotion`. Они зависят от имен клипов, состояний `enemy.stunned/state/lastAttackStartTime`, mixer и bone names `mixamorig...`; при наличии mixer procedural offsets временно добавляются/снимаются. Нельзя выносить или удалять эти функции независимо от `attachConfiguredEnemyModel()` `:1001–1041` и `updateEnemyVisual()` `:1105–1156`.
- Паучьи clips: основной `MOB/spider.glb` содержит `Attack/Death/Idle/Run/preset:octopod:walk`; dark `MOB/spider/spider.glb` и low-вариант содержат `Action/idle/walk`. `setSpiderAnimation()` `:642–680` ищет regex `attack|action|hit`, `walk|run|move`, `idle|stand`; `MOB/spider/spider.glb` clips намеренно отключены для dark spider в пользу procedural rig. Любая оптимизация/переименование клипа меняет выбор ветки.
- Ни одного FBX-файла и FBX-loader нет. Поэтому «сохранение FBX» в текущем состоянии означает не создавать ложный fallback и не считать GLB-производные FBX-ассетами. Если FBX появится позже, текущий `GLTFLoader` его не загрузит без отдельного loader/конвертации.

## 6. Безопасные границы `03-models.js` / `hunter-rig.js`

### `js/hunter-rig.js`

Безопасная единица — **весь файл `/* hunter-rig.js` на строке 1 … `})();` на строке 149**. Внутренние маркеры: `const HunterRig = (() => {` `:19`, `function build(scene)` `:23`, вложенная `function mk(...)` `:42`, `function update(dt,s)` `:77`, `return { root: pivot, update, parts, height: 1.95 }` `:145`. Единственная внешняя runtime-зависимость — глобальный `THREE`; вход — `gltf.scene`, результат может быть `null` при числе Three.js mesh-примитивов, отличном от 11. Не превращать в module и не переименовывать `HunterRig`: `03-models.js:1168` делает `typeof HunterRig !== 'undefined'`.

### Точки разделения `03-models.js`

1. **Shared model normalization:** `function fitVisualModel(` `:4` … закрывающая `}` `:48`. Зависит от `THREE`, `THREE.SkeletonUtils` и больше не должна захватывать state. Это общий helper для hunter, spider, dark spider и configured enemies.
2. **Hunter orchestration:** `function updateHunterAxes()` `:50` … закрывающая `poseFallbackHunterAttack()` `:383`. Внутри обязательны обработчики yaw `:58–73`, clip map `:75–101`, state `hunterRig/hunterRigActionState` `:103–129`, mount `:132–214`, part-rig `:216–266`, body/pose `:268–364`, fallback attack `:366–383`. Зависимости — глобалы `hunter`, `player`, `hunterParts`, `hunterVisualRoot`, `hunterMotionPivot`, `hunterModelSource`, `hunterModelClips`, `camera`, `lerp`, `modelFlip`, а также shared `fitVisualModel` и `HunterRig`. Это можно вынести в отдельный classic-script только целиком и после `hunter-rig.js`, сохранив имена функций/глобалов.
3. **Enemy/procedural model block:** от `const proceduralSkinGeometryCache=new WeakMap();` `:385` через `makeProceduralBoneDefs` `:387`, `proceduralSkinGeometry` `:437`, `createProceduralSkeleton` `:497`, `createProceduralSpiderRigFromSkinnedModel` `:532`, `animateProceduralSkeleton` `:580`, spider/goblin animation `:642–786`, attachment/queue `:788–983`, `ENEMY_MODEL_ASSETS` `:985–989`, request/update `:1001–1156` и loaders `loadVisualAssets` `:1158–1190`, `loadDarkSpiderModel` `:1192–1206`, `loadSpiderFallbackModel` `:1208–1217`, `loadHunterEnemyModel` `:1219–1221`. Это одна связанная зона: `loadVisualAssets()` одновременно стартует hunter, main spider, dark spider и configured enemy queue; отделять только по «модели» без отдельного loader-orchestrator опасно.
4. **Generated surface/lantern resources:** `function createSurfaceTextures()` `:1223` … конец `function addCobblePatch(...)` `:1458`, включая `createCathedralPbrTextureSet`, `getCathedralPbrMaterials`, `releaseCathedralPbrSurfaceResources`, `getLanternGlowMaterial`. Это уже world/rendering resource layer: зависимости `renderer`, `getGraphicsProfile`, `currentLocation`, `scene`, `floorMeshes`, `currentSky...`, `getLocationVisualPalette`, `lanternGlowMaterial`. Не переносить вместе с hunter/enemy без явного context API.

При последующем split сохранять classic-script порядок: shared helper до hunter/enemy consumers; `hunter-rig.js` до блока, вызывающего `HunterRig`; enemy loader до поздних вызовов `requestEnemyVisualModel`; `03-models` после `02-rendering` и до `05-entities`. `06-ui.js:1431,1513` вызывает `startHunterRigAction('shoot'|'heal')`; `07-gameplay.js:500–705` вызывает `poseHunterModel()` и `updateHunterRig()`; `07-gameplay.js:114` вызывает `updateEnemyVisual()`. Эти имена — публичный межфайловый контракт.

## 7. Риски перемещения при будущем рефакторинге

- Перенос `style.css` из корня требует сменить `url("assets/cathedral-menu-background.webp")` относительно нового CSS-пути; перенос только `<link>` не исправляет CSS URL.
- Перенос MP3 должен обновить значения `MUSIC_TRACKS`, а не менять `new URL(..., document.baseURI)` на путь относительно `js/00-state.js`.
- Перенос `hunter_light.glb` требует обновить обе загрузки `03-models.js:1056` и `:1166`; оставить одну нельзя: одна ветка обслуживает deferred enemy request, другая — общую preload/game load.
- Перенос MOB должен сохранить `ENEMY_MODEL_ASSETS` и три explicit spider paths. Не ориентироваться на ключ `paladin`: он не совпадает с basename файла.
- Перенос `MAP.html` требует одновременно изменить iframe `js/08-level-sandbox.js:765` и относительный `<script src="assets/levelgen/dungeon-map-preview.js">`; standalone и embedded режимы должны видеть один root.
- Не удалять/перегенерировать `dungeon-layout.js` отдельно от canonical JSON: index ожидает глобал `window.BB_GENERATED_DUNGEON_LAYOUT`, а tools поддерживают JSON/JS как согласованную пару.
- `bb_gothic_dungeon.glb` имеет embedded PBR, но внешний `stone_ao.png` всё равно runtime-нужен для `aoMap`; удаление AO не оправдывается тем, что albedo/normal/roughness упакованы в GLB.
- Сохранить procedural fallbacks: cathedral/dungeon GLB, spider, hunter и enemy model paths не должны превращаться в hard-fail.

## 8. Safe changes для следующего этапа (не выполнены здесь)

1. Сначала зафиксировать asset manifest из раздела 2 и только затем переносить runtime-активные ресурсы в подкаталоги; обновлять все explicit пути одним изменением.
2. Сохранить `source/hunter.glb` как авторский/исторический reference, а точный дубль `MOB/hunter/hunter.glb` вынести в отдельный архивный статус только после подтверждения владельца; не заменять им `hunter_light.glb`.
3. Извлечение JS/CSS делать classic-script split с теми же global names и тем же порядком `defer`; безопаснее начать с цельного `hunter-rig.js`, затем shared `fitVisualModel`, не трогая loader-orchestrator.
4. Отдельно принять решение по `moon_presence_low.glb`: либо подключить собственный путь вместо текущего hard-coded alias, либо документировать, что файл намеренно неактивен. До решения не удалять.
5. Кандидаты `B.jpeg`, `MOB/1`, `MOB/optimized/spider_low.glb`, `MOB/paladin.glb`, `MOB/spider/spider1.glb`, `assets/chapel/*-height.webp` можно обсуждать как статически неактивные, но удалять только после проверки внешней публикации/истории; текущая ревизия их не удаляла.

**Вывод:** доказанных runtime-мусорных удалений, не затрагивающих исторические/authoring assets, достаточно только для подготовки кандидатного списка; фактическое удаление в рамках этой задачи не безопасно. Критический active set — `CherepKinjalMob.png`, три MP3, `hunter_light.glb`, goblin/beast/spider GLB-ветки, cathedral/dungeon GLB, chapel albedo/glass, menu background, layout JS/JSON/Preset 2 и AO PNG, плюс их generator inputs/outputs. 

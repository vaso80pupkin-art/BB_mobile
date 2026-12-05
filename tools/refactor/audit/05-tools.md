# 05-tools — статическая ревизия карт, levelgen, sandbox и tests

**Репозиторий:** `BB_mobile`  
**База:** `c56086be0183c7921abcd5f5eedf912dde2f8519`  
**Ограничения:** только чтение и статический анализ локального sandbox. `tests/`, генераторы, Blender, игра, браузер, визуальные сценарии и внешняя сеть не запускались. Исходники, ассеты и конфигурации не изменялись; изменён только этот отчёт.

## 1. Покрытие и итог

По `tools/refactor/baseline-files.txt` в скоупе 29 файлов: `MAP.html`, `level.json`, `js/08-level-sandbox.js`, 12 файлов/ассетов `assets/levelgen/`, 7 файлов `tools/levelgen/`, 3 теста и 4 корневых Markdown. Все целевые пути из baseline присутствуют.

Подсистема не является набором независимых «инструментов». Здесь есть четыре связанные цепочки:

1. **Редактор карты:** `MAP.html` с inline CSS/JS, встроенный режим через same-origin iframe и `assets/levelgen/dungeon-map-preview.js`.
2. **Dev sandbox игры:** `index.html` подключает `js/08-level-sandbox.js` после UI; sandbox читает localStorage или `./level.json`, встраивает `MAP.html`, принимает `postMessage` и строит тестовую Three.js-сцену.
3. **Игровой generated dungeon:** `assets/levelgen/dungeon-layout.js` загружается как classic script до runtime; `js/05-entities.js` дополнительно fetch-ит P2 JSON, GLB и AO.
4. **Производственный pipeline:** Python/Blender-скрипты генерируют canonical layout, его browser-копию, PBR-карты, `.blend`, `.glb` и runtime sidecar; validator проверяет согласованность экспортов.

**Вывод:** безопасных удалений в данном скоупе не доказано. Нельзя удалять JSON/JS-пару layout, runtime sidecar, P2, AO, GLB, Blender source или `level.json` только потому, что файл не читается прямым browser runtime-путём. `MAP.html` и generated assets нужно переносить совместно с явными ссылками и относительными базовыми URL.

## 2. Реальные входы и зависимости

### 2.1 Runtime и editor graph

```text
index.html:25  -> assets/levelgen/dungeon-layout.js
index.html:36  -> js/08-level-sandbox.js
index.html:34  -> js/05-entities.js

08-level-sandbox.js
  -> localStorage bb-map-editor-v1 / bb-map-editor-slot-v1-P1..P5
  -> ./level.json                         (legacy/base editor fallback)
  -> ./MAP.html?embedded=1                (same-origin iframe)
  <-> postMessage channel bb-map-editor
  -> window.buildLevelFromJSON(gameData)   (локальный sandbox API)

MAP.html
  -> inline RAW/editor schema
  -> localStorage editor state
  -> assets/levelgen/dungeon-map-preview.js
  -> assets/levelgen/dungeon-layout.json       (Preset 1)
  -> assets/levelgen/dungeon-layout-preset2.json (Preset 2)

05-entities.js
  -> assets/levelgen/dungeon-layout-preset2.json (dev P2)
  -> assets/levelgen/bb_gothic_dungeon.glb      (canonical art)
  -> assets/levelgen/textures/stone_ao.png      (runtime aoMap)
  -> assets/levelgen/cathedral_ground_slice.glb (visual slice, отдельная ветка)
```

Порядок `defer` в `index.html:25–38` — глобальный classic-script контракт: `dungeon-layout.js` → state/rendering/models/world/entities/UI → `08-level-sandbox.js` → tutorial/gameplay. Перевод sandbox или layout на ES module без адаптера изменит видимость `let`/`const`/функций и сломает поздние вызовы.

### 2.2 Generated layout shape

Статически прочитанные JSON имеют контракт `bb-dungeon-layout/1`: canonical seed `8042026`, P2 seed `8042027`, по 2 слоя, 20 комнат, 3 лестницы и 2 locked shortcuts; world `45×18`, cell `6`, origin `(-135,-54)`, уровни `Y=0/17`. `dungeon-runtime.json` имеет схему `bb-dungeon-runtime/1`, 2 слоя, 917 walkable cells, 1114 wall/rail/gate colliders и 2 shortcuts. Это данные, а не мусорные дубликаты.

`assets/levelgen/dungeon-layout.js:1` — сгенерированная browser-копия JSON, создающая `window.BB_GENERATED_DUNGEON_LAYOUT`. Она нужна до загрузки `05-entities.js`; удалять её или менять отдельно от canonical JSON нельзя. `dungeon-runtime.json` сейчас напрямую не fetch-ится браузером, но является выходом Blender pipeline и входом validator, поэтому сохраняется.

## 3. Точные границы и именованные функции

Номера относятся к неизменённой базе и должны использоваться как контрольные маркеры при извлечении. Переносить диапазон только целиком, не разрезая функцию или IIFE.

### 3.1 `MAP.html`

| Диапазон/маркер | Роль и зависимости |
|---|---|
| `L9: <style>` … `L95: </style>` | Весь inline CSS редактора/карты/3D modal. Кандидат на `tools/level-editor/map-editor.css`. Нельзя разделять до переноса всех селекторов `#editor`, `.legacy-editor`, `.embedded-mode`, `#modal-3d`. |
| `L214: <script>` … `L1450: </script>` | Весь inline JS, сохраняющий классические глобальные `window.selectFloor`, `window.selectRoom`, `window.selectWingRoom`. Кандидат на `tools/level-editor/map-editor.js`. |
| `L223: const RAW={` … `L332: };` | Встроенный legacy/editor default source of truth: floors/wings/rooms/edges. Не считать дубликатом `level.json` без решения о едином источнике. |
| `L334: /* ================= МОДЕЛЬ */` … `L382: const kindNames=...` | `newRoomId`, `expand`, `defaultState`, styles/kinds. `expand` превращает compact RAW в editor state. |
| `L384: /* ================= СОСТОЯНИЕ */` … `L438: }` | `cloneEditorState`, `postToGame`, `updateEmbeddedSlotButtons`, `renderEditorState`, `initializeEmbeddedEditor`. Same-origin `postMessage`, slot P1–P5, localStorage keys. |
| `L452: function render(){` … `L594: }` | SVG rendering: `render`, `drawLegend`, `drawShafts`, `drawRoomShape`, `drawFloors`, `drawWings`, `drawFinal`. Зависит от DOM/SVG groups и `state`. |
| `L597: function restoreSelection(){` … `L709: }` | selection/detail/filter APIs: `restoreSelection`, `updateDetail`, `roomCard`, `selectFloor`, `selectRoom`, `selectWingRoom`, `stageAllows`, `applyFilters`, `renderStageButtons`, `renderKindButtons`, `onStageClick`. Эти функции используются inline `onclick` и delegated click. |
| `L712: function toUser(e){` … `L759: }` | Drag/pointer boundary: `toUser`, `attachRoomEvents`; зависит от SVG `getScreenCTM`, `DOMPoint`, `editMode`. |
| `L762: function openDrawer()` … `L946: }` | Editor UI: `openDrawer`, `closeDrawer`, `field`, `inputText`, `inputArea`, `inputNumber`, `btn`, `renderEditorLists`, `buildFloorEditor`, `buildRoomEditor`, `renderObjectEditor`, `addRoom`. |
| `L949: function toast()` … `L985: }` | Persistence/export: `toast`, `saveState`, `loadState`, `exportJSON`. Export `bloodborne-map.json` — browser download name, не repository input. |
| `L993: function generateThreeJSData()` … `L1093: }` | Legacy editor-to-3D adapter. Внутренне вызывается из 3D preview; не смешивать с parent sandbox `window.buildLevelFromJSON`. |
| `L1096: function validateMap()` … `L1153: }` | Кнопка `validate-btn` `L1342`; topology validator, не CLI validator. |
| `L1158: function init3DPreview()` … `L1310: }` | `init3DPreview`, local `buildLevelFromJSON`, `addPlayerControls3D`, `animate3D`; использует CDN Three.js из `L8`, modal canvas и own renderer. Сохранить iframe/standalone boundary, иначе имя `buildLevelFromJSON` может конфликтовать с game sandbox. |
| `L1313: function copyManusPrompt()` … `L1339: }` | Clipboard helper, использует `generateThreeJSData`; не считать dead по отсутствию сетевого вызова. |
| `L1341` … `L1450` | Button/listener wiring, `boot`, import/reset, delegated click, `initializeEmbeddedEditor`, `boot`, exports `window.select*`. Это entry tail. |
| `L1451: <script src="assets/levelgen/dungeon-map-preview.js">` | Отдельный preview script. После переноса HTML путь должен быть пересчитан относительно нового `index.html`. |

`MAP.html` — одновременно standalone editor и embedded editor. `initializeEmbeddedEditor()` `L411–438` ждёт `BB_MAP_EDITOR_INIT`, `BB_MAP_EDITOR_REQUEST_SLOT`, отправляет `BB_MAP_EDITOR_READY`; parent слушает те же сообщения в sandbox `L768–785`. Это реальный вход, а не вспомогательная страница.

### 3.2 `js/08-level-sandbox.js`

Цельный файл — IIFE `L1: (function(){` … `L893: })();`. Не переводить на module частями без сохранения `window` API.

| Диапазон/маркер | Роль и зависимости |
|---|---|
| `L30: function cloneJSON` … `L90: }` | storage/progress helpers и `validateEditorMap`. Валидация принимает version 1, floors/wings, до 320 комнат и known `VALID_KINDS`. |
| `L97: function toGameJSON(source)` … `L200: }` | Главный editor → runtime adapter. Связывает floor IDs, wing IDs, world coordinates, corridors, one-way shortcuts, lift/rope links и synthetic final arena. Зависит от game globals `ROOM_*`, но геометрические параметры локально заданы в файле. |
| `L202: async function loadEditorMap()` … `L214: }` | Сначала `localStorage`, затем `fetch('./level.json')`; это доказанная зависимость `level.json`. |
| `L215: function editorSlotKey` … `L258: }` | Slot storage/bridge: `readEditorSlotMap`, `saveEditorSlotMap`, `sendEditorSlotInit`, `applyEditorSlot`; `applyEditorSlot` вызывает `window.buildLevelFromJSON`. |
| `L260: function getMaterial` … `L360: }` | Three.js room/corridor geometry helpers: `makeDevBox`, `addFloorSurface`, `wallPiece`, `roomSideFor`, `sideForVector`, `addRoomWall`, `doorPoint`, `addDoorwayFrame`, `connectionDoorSides`, `getCorridorPath`, `registerCorridorOpenings`, `makeCorridor`, `detectDoorOffsets`. `detectDoorOffsets` встречается только как объявление `L357`; это лишь кандидат на будущую отдельную проверку, не основание удалять во время перемещения. |
| `L361: function buildLevelFromJSON(data)` … `L467: }` | Главный 3D sandbox builder: rooms, wall/floor/corridors, gates, spawns, travel links, minimap bounds, camera/player state. Экспортирован как `window.buildLevelFromJSON` `L881`. |
| `L468: function roomDecor` … `L555: }` | vertical travel/shortcut construction: `roomDecor`, `addGuideRod`, `addVerticalTravelLinks`, `addShortcutInteractables`, `addBossGateInteractions`, `computeBounds`. |
| `L556: function updateLevelSandbox(dt)` … `L661: }` | Lazy enemy/item encounters and interactions: `parseEnemySpec`, `parseItemSpec`, `countActiveDevEnemies`, `updateLevelSandbox`, `spawnDevPickup`, `openDevBossGate`, `onDevSandboxBossDefeated`, `handleDevSandboxInteraction`. Вызовы идут из обычного game loop/UI, удалять нельзя. |
| `L663: function getDevSandboxFloorHeightAt` … `L691: }` | floor/minimap API: `getDevSandboxFloorHeightAt`, `findDevFloorIndex`, `updateDevSandboxLocationLabel`, `drawDevSandboxMinimap`. Сохранять пороги `+0.65/-1.35` и отдельный sandbox state. |
| `L692: function captureCampaignState` … `L722: }` | snapshot/restore: `captureCampaignState`, `exitSandbox`; зависит от `loadLocation`, Save/campaign globals и `restoreCanonicalDungeonPreset`. |
| `L723: async function selectDungeonPreset` … `L749: }` | P1/P2 через `window.startDungeonDevPreset`, P3–P5 через editor slots. |
| `L750: function renderSandboxSettings` … `L789: }` | Dev settings DOM, iframe `L765`, legacy buttons and parent message handler `L768–785`. |
| `L795: async function verifyDevPassword` … `L838: }` | PBKDF2 gate and dynamic dev tab. |
| `L839: function initializeLevelSandboxUI()` … `L892: }` | Real game entry: auth handlers, storage listener, F9 handler, and all `window.*` exports (`L880–892`). |

External public names that must remain unchanged: `toGameJSON`, `buildLevelFromJSON`, `updateLevelSandbox`, `onDevSandboxBossDefeated`, `handleDevSandboxInteraction`, `getDevSandboxFloorHeightAt`, `updateDevSandboxLocationLabel`, `drawDevSandboxMinimap`, `exitDevMapSandbox`, `renderSandboxSettings`, `clearDevRoomProgress`, `initializeLevelSandboxUI`, `resetDevSandboxTracking`.

### 3.3 `assets/levelgen/dungeon-map-preview.js`

Whole IIFE `L1: /* comment */` … `L253: })();`. Entry DOM guards `L3–6`; generated data/helpers `seededRandom`, `box`, `wallColliders`, `stairColliders`, `shortcutColliders`, `buildSpawnColliders`, `collides`, `enemySpawnPoints` `L17–137`; drawing `worldPoint`, `drawText`, `addTarget`, `drawPreset` `L138–223`; placeholders `drawPlaceholder` `L224–232`; async loader/selector `selectPreset` `L233–252`.

It fetches only two files (`L12–13`): canonical and P2 JSON. P3–P5 are explicit inline placeholders and do not imply missing repository assets. The script must stay inside the editor profile, not under generic runtime assets.

### 3.4 `tools/levelgen`

| File/range | Entry/dependencies/output |
|---|---|
| `README.md:L1–65` | Human pipeline contract. Documents Python 3.10+, Blender 4+, no third-party packages, seeds, coordinate contract, outputs and cathedral-slice separation. |
| `build.sh:L1–15` | Shell entry. Computes root from `BASH_SOURCE`, checks Blender, calls `generate_layout.py`, Blender `build_blender_scene.py`, then `validate_export.py`. It is not safe to move without changing all three paths and `OUT`. |
| `generate_layout.py:L1–361` | Pure standard-library generator. Named boundaries: `png_rgb:L21–31`, `make_pbr_textures:L33–70`, `room_maze:L95–120`, `room_edges:L123–150`, `build_layout:L153–336`, `write_textures:L339–343`, `main:L345–358`. Writes layout JSON, compact JS and four PNG maps. |
| `generate_preset2.py:L1–30` | `from generate_layout import build_layout` `L8`, seed `8042027` `L10`, output `assets/levelgen/dungeon-layout-preset2.json` `L11`, `main:L14–26`. Moving it alone breaks the sibling import or output path. |
| `build_blender_scene.py:L1–465` | Blender entry. `MeshBuilder:L15–102`, `make_stone_material:L105–150`, `clear_scene:L153–160`, `build_scene:L199–451`, `cli_args:L454–459`, main `L462–464`. Reads layout/textures; writes `.blend`, `.glb`, runtime manifest. `Vector` import `L12` does not justify file deletion or pipeline changes. |
| `build_cathedral_slice.py:L1–80` | Separate Blender visual slice. `OUT` is computed from `Path(__file__).resolve().parents[2]/assets/levelgen/cathedral_ground_slice.glb` `L4`; moving into a deeper subdirectory requires changing `parents[2]`. It has no relation to the two-tier dungeon build output. |
| `validate_export.py:L1–87` | CLI validator. `read_glb_json:L15–40`, `main:L42–83`, `if __name__` `L85–87`; assumes one output directory containing GLB, layout, runtime JSON and four texture PNGs. Do not split these outputs without changing its contract. |

### 3.5 `tests/`

- `tests/dev-constructor-button.test.js`: `L1–16` reads `level.json` and `js/08-level-sandbox.js`; `createHarness:L17–191`; VM execution of sandbox source `L173–175`; source/path assertions `L206–342`; exact editor assertions include `MAP.html?embedded=1`, `bb-map-editor-slot-v1-P`, `BB_MAP_EDITOR_APPLY`, `data-editor-slot="5"`, `BB_MAP_EDITOR_SAVE`.
- `tests/tutorial.test.js`: only reads `js/tutorial.js` at `L8`/`L542`; no dependency on this map/levelgen scope. Keep unchanged by this move.
- `tests/weapon-durability.test.js`: reads `js/06-ui.js` `L7` and slices `js/04-world.js` between `damageBreakableBarrier` `L204` and `createDistantHorizon` `L205`; unrelated to sandbox/levelgen relocation. Keep unchanged.

Тесты не запускались. Их статические path literals нужно обновлять после переноса, но не менять VM contracts или marker slicing.

## 4. Предлагаемая профильная раскладка

Это целевая схема, не выполненная в данной ревизии. Она убирает технические файлы из корня, но сохраняет один browser asset bundle для validator/build pipeline.

### 4.1 Editor/dev

```text
MAP.html                         -> tools/level-editor/index.html
assets/levelgen/dungeon-map-preview.js
                                -> tools/level-editor/dungeon-map-preview.js
<style> MAP.html:L9–95         -> tools/level-editor/map-editor.css
<script> MAP.html:L214–1450    -> tools/level-editor/map-editor.js
level.json                      -> data/maps/editor/level.json
js/08-level-sandbox.js          -> js/dev/level-sandbox.js
```

`tools/level-editor/index.html` должен оставаться standalone и iframe entry. В его base URL нужно пересчитать preview script и JSON fetch: например `../../assets/levels/spider-castle/generated/dungeon-layout.json` и P2 JSON. Лучше явно задать один `EDITOR_ASSET_ROOT` в extracted preview script, чем полагаться на разные working directories.

### 4.2 Generated Spider Castle bundle

```text
assets/levelgen/dungeon-layout.json
assets/levelgen/dungeon-layout-preset2.json
assets/levelgen/dungeon-layout.js
assets/levelgen/dungeon-runtime.json
assets/levelgen/bb_gothic_dungeon.glb
assets/levelgen/bb_gothic_dungeon.blend
assets/levelgen/textures/stone_albedo.png
assets/levelgen/textures/stone_ao.png
assets/levelgen/textures/stone_normal.png
assets/levelgen/textures/stone_roughness.png
                                -> assets/levels/spider-castle/generated/
```

Внутри generated bundle лучше пока сохранить basenames и совместное расположение: `build_blender_scene.py` и `validate_export.py` используют общий `out_dir`; это минимизирует риск рассинхронизации. Browser-копия `dungeon-layout.js` остаётся в том же bundle, но подключается из `index.html` как classic script.

Отдельный визуальный slice не смешивать с dungeon output:

```text
assets/levelgen/cathedral_ground_slice.glb
                                -> assets/levels/cathedral/vertical-slice/cathedral_ground_slice.glb
```

### 4.3 Tools

Текущий `tools/levelgen` уже является профильным каталогом. Для глубокого упорядочивания допустима следующая вторая ступень:

```text
tools/levelgen/README.md
 tools/levelgen/build.sh
 tools/levelgen/generate_layout.py
 tools/levelgen/generate_preset2.py
 tools/levelgen/build_blender_scene.py
 tools/levelgen/validate_export.py
                                -> tools/levelgen/dungeon/README.md
                                   tools/levelgen/dungeon/build.sh
                                   tools/levelgen/dungeon/generate_layout.py
                                   tools/levelgen/dungeon/generate_preset2.py
                                   tools/levelgen/dungeon/build_blender_scene.py
                                   tools/levelgen/dungeon/validate_export.py

tools/levelgen/build_cathedral_slice.py
                                -> tools/levelgen/cathedral/build_slice.py
```

При таком переносе обязательно сохранить sibling import `from generate_layout import build_layout`, обновить `build.sh`, defaults `--out/--input`, README commands и `build_cathedral_slice.py` output calculation. Вариант с сохранением файлов прямо в `tools/levelgen/` безопаснее как первая extraction wave; подкаталоги — отдельная path-only wave.

### 4.4 Root Markdown

Чтобы корень содержал `index.html` и конфигурации, технические/исторические документы можно перенести, не удаляя:

```text
README.md              -> docs/README.md
authors/credits: CREDITS.md       -> docs/CREDITS.md
SESSION_HANDOFF_RU.md  -> docs/SESSION_HANDOFF_RU.md
TODO.md                -> docs/TODO.md
```

GitHub и ручные ссылки могут ожидать root `README.md`; это не runtime-риск, но требует отдельного решения владельца (оставить root README как навигационный конфигурационный документ либо обновить ссылку проекта). `CREDITS.md` не содержит runtime inputs. `SESSION_HANDOFF_RU.md` и `TODO.md` содержат важные ограничения и должны быть перемещены только с обновлением внутренних путей, а не удалены.

## 5. Точная матрица статических обновлений путей

После принятия раскладки выше, без запуска тестов/игры, обновить следующие literals:

1. **`index.html`:** `L25` на новый `assets/levels/spider-castle/generated/dungeon-layout.js`; `L36` на `js/dev/level-sandbox.js`. Порядок script tags не менять.
2. **`js/05-entities.js`:** `L627` cathedral GLB; `L690` P2 JSON; `L712` canonical GLB; `L735` AO PNG. Сохранить fallback callbacks и token checks.
3. **`js/dev/level-sandbox.js`:** `L200`/`L210–213`/`L244–247` на `data/maps/editor/level.json`; `L765` на `./tools/level-editor/index.html?embedded=1`; source labels `MAP.html`/`level.json` обновить только как диагностический текст. `L875` storage label также пересмотреть.
4. **`tools/level-editor/index.html`:** extracted CSS/JS paths; `L1451` script path заменить на `./dungeon-map-preview.js` либо встроить preview script в новый profile, но не дублировать его. All preview fetches должны быть привязаны к generated bundle, а не к текущему root.
5. **`tools/levelgen` scripts:** `build.sh:L6,11–14`; `build_blender_scene.py:L457–458`; `generate_layout.py:L347`; `validate_export.py:L43`; `generate_preset2.py:L11`; cathedral `OUT:L4`. Если generated bundle остаётся единым каталогом, validator продолжает получать один `out`.
6. **`assets/levelgen/dungeon-runtime.json:L20927`:** поле `glb` сейчас содержит basename `bb_gothic_dungeon.glb`; при перемещении sidecar и GLB вместе оставить basename, при раздельном размещении обновить значение и зафиксировать новый runtime contract.
7. **`tests/dev-constructor-button.test.js`:** `L9` → `data/maps/editor/level.json`; `L11`, `L174`, `L303`, `L333` → `js/dev/level-sandbox.js`; `L334` → `tools/level-editor/index.html`; regex на `MAP.html?embedded=1` `L336` → новый iframe path; assertions `BB_MAP_EDITOR_*` оставить. Тесты не запускать в этой задаче.
8. **`tests/tutorial.test.js` и `tests/weapon-durability.test.js`:** в рамках данной раскладки пути не менять; их source slices относятся к `tutorial.js`, `06-ui.js`, `04-world.js`.
9. **Документы:** обновить commands/output/path references в `tools/levelgen/README.md`, `README.md`, `SESSION_HANDOFF_RU.md`, `TODO.md`, `CREDITS.md` только после принятия целевой раскладки. Не переписывать исторические SHA и не менять инварианты игры.
10. **`tools/refactor/baseline-files.txt`:** после фактического move переснять baseline paths отдельным inventory-шагом; текущий baseline не редактировался.

## 6. Риски и граничные условия

- **Iframe base URL:** `MAP.html` сейчас лежит в root, поэтому `assets/levelgen/dungeon-map-preview.js` и `fetch('assets/...')` разрешаются от root. Перенос только HTML даст 404 в standalone/embedded режиме. Нужны одновременно `iframe src`, preview script и оба JSON path.
- **Same-origin bridge:** `event.origin===window.location.origin` и `event.source===window.parent` должны сохраниться. Не заменять iframe на direct script injection: это создаст collision между двумя `buildLevelFromJSON` и изменит storage/window boundary.
- **Classic globals:** `window.BB_GENERATED_DUNGEON_LAYOUT`, sandbox exports и порядок `defer` — межфайловый API. Не добавлять `type="module"` в extraction wave.
- **Два разных `buildLevelFromJSON`:** `MAP.html:L1188` строит локальный preview, `js/08-level-sandbox.js:L361` строит игровую dev-сцену. Одинаковое имя безопасно только из-за разных iframe/parent contexts; нельзя механически объединять функции.
- **Layout pair:** `generate_layout.py` пишет одновременно `dungeon-layout.json`, `dungeon-layout.js` и textures `L353–356`. Ручное редактирование одной производной приведёт к drift между browser, Blender и validator.
- **PBR ownership:** canonical GLB содержит embedded albedo/normal/roughness, но `stone_ao.png` дополнительно загружается browser `TextureLoader` (`05-entities.js:L735–743`). AO нельзя удалять как «дублирующий» файл.
- **Cathedral slice:** `cathedral_ground_slice.glb` — отдельный визуальный output, загружается `05-entities.js:L623–673`; его нельзя смешивать с двухэтажным dungeon bundle или удалять из-за отсутствия в `dungeon-runtime.json`.
- **Generator-relative paths:** `generate_preset2.py` импортирует sibling module; `build_cathedral_slice.py` рассчитывает `parents[2]`. Любой move scripts changes these assumptions.
- **Generated sidecar:** `dungeon-runtime.json` не является текущим browser input, но validator читает его вместе с GLB/layout; его отсутствие сломает export validation.
- **Offline editor:** `MAP.html:L8` использует Three.js r128 с CDN. При локальном/offline использовании editor preview не гарантирован; это существующая внешняя зависимость, не повод вырезать Three.js или считать MAP неиспользуемым.
- **Storage compatibility:** keys `bb-map-editor-v1`, `bb-map-editor-slot-v1-P1..P5`, `bb-dev-room-progress-v1` — данные браузера. Перенос файлов не должен менять их без миграции.
- **Source-of-truth duplication:** `MAP.html:RAW` и `level.json` содержат editor schema, но `MAP.html` стартует из inline `RAW`/localStorage, а sandbox fallback читает `level.json`. Не удалять любой из них без решения, какой формат является authoring source.
- **Tests as source slices:** `tests/weapon-durability.test.js` ищет точные функции в других файлах; будущие extraction waves должны сохранять marker contracts или отдельно менять tests. В этом скоупе эти два файла не переносятся.

## 7. Удаления и кандидаты

Удалений не выполнять. Доказанное отсутствие буквального browser fetch не равно неиспользуемости:

- `dungeon-layout.json` нужен MAP, Blender input и canonical reference.
- `dungeon-layout-preset2.json` нужен dev P2 и MAP P2.
- `dungeon-layout.js` нужен `index.html`/`05-entities.js` как ранний global.
- `dungeon-runtime.json` нужен validator и pipeline documentation.
- `bb_gothic_dungeon.glb` и `stone_ao.png` активны в `05-entities.js`; `.blend` и остальные PNG — production inputs/authoring outputs.
- `cathedral_ground_slice.glb` активен в visual slice; `build_cathedral_slice.py` — его воспроизводимый source.
- `level.json` нужен sandbox fallback и `tests/dev-constructor-button.test.js`.
- P3–P5 не имеют JSON-файлов намеренно: это localStorage editor slots/placeholders, не мёртвые assets.
- `detectDoorOffsets` (`js/08-level-sandbox.js:L357`) имеет только declaration reference в текущем статическом поиске, но не удалять в path/extraction wave: он находится внутри runtime adapter и может быть оставлен как compatibility/dev helper; отдельное удаление требует owner decision и diff-only проверки.
- Корневые Markdown не удалять: `SESSION_HANDOFF_RU.md` содержит operational invariants, `README.md` — pipeline/vertical-slice context, `TODO.md` — approved scope/limits, `CREDITS.md` — attribution.

## 8. Полезная внешняя память для следующего шага

Сохранить ссылки на эти локальные документы в будущей архитектурной записке:

- `tools/refactor/baseline-files.txt` — исходный полный список файлов и контроль rename/move.
- `tools/refactor/audit/01-ui.md` — порядок index scripts и settings/UI contracts.
- `tools/refactor/audit/02-assets.md` — подтверждённые asset paths, fallbacks, dynamic loads и non-deletion policy.
- `tools/refactor/audit/03-world.md` — generated dungeon loader, PBR/AO lifecycle и world extraction boundaries.
- `tools/refactor/audit/04-gameplay.md` — global script order и inter-file gameplay contracts.
- `tools/levelgen/README.md` — seeds, coordinate contract, pipeline outputs and cathedral separation.
- `SESSION_HANDOFF_RU.md` — project invariants, no asset damage, classic scripts, current visual-slice limit.
- `README.md` — user-facing launch and vertical-slice constraints.
- `TODO.md` — approved roadmap; не считать его разрешением расширять scope.

Рекомендуемый следующий безопасный этап: отдельный path-only move для editor/sandbox с сохранением classic-script order, затем отдельный move generated bundle/tools, после каждого шага статически проверить все literals и только затем обновлять baseline. В текущем аудите ни один такой move не выполнялся.

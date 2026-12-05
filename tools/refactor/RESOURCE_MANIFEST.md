# Манифест ресурсов и зависимостей

База: `c56086be0183c7921abcd5f5eedf912dde2f8519`. Сборка: `refactor-20261205-1`.

Полная машиночитаемая карта исходников/ссылок — `inventory.json`; исходное состояние — `baseline-inventory.json`. Это статическая ревизия, а не журнал исполнения игры.

## Сохранённые бинарные ресурсы

Все перечисленные ресурсы совпали с исходными SHA-256. Наличие клипа в GLB не означает, что его проигрывание проверялось.

| Текущий путь | Байт | SHA-256 |
|---|---:|---|
| `assets/audio/music/2Pac.mp3` | 6647329 | `190e71b064de5a1e709eef278f4c2cc189b306ce971add400eef45136f86d808` |
| `assets/audio/music/BloodMoon.mp3` | 10163811 | `cc57d5e395dfee608083c9a54c087e4b4b9e411c69608702da691decd176d8d1` |
| `assets/ui/CherepKinjalMob.png` | 214667 | `03e7633f57e4ac41c7ab18cd90b3535b3b256d4127dab34eb78146e1af6199df` |
| `MOB/goblin_enemy.glb` | 5762792 | `770de59df0fb44738411be35649bfc318e014568b7f371431acd7110dacca1b5` |
| `MOB/optimized/beast_low.glb` | 2416848 | `9de303dc28150c5d51a51d9e8240a99a234c9b692f7db18b1853dbcb3996a5e2` |
| `MOB/spider/Spider_Model.glb` | 261736 | `2a2e401094c51b2f53ffb20a1a2f776e194dee4f6fd16dd59e25315cd37cb8c3` |
| `MOB/spider/spider.glb` | 1111028 | `e46b24feeddca77c9afda7c38d460c280fc49eee94abe9425b7b36b8ddb8c533` |
| `MOB/spider.glb` | 1686148 | `4bdd5b7084b8afc533bf3c87ea8d975093df0ee381aac79127b1e9735a2e5ad8` |
| `assets/backgrounds/cathedral-menu-background.webp` | 512776 | `90b155e1b8ff4f60210e908065b5501242fb240753019c5ecbcda23c65310d08` |
| `assets/chapel/floor-albedo.webp` | 264810 | `3ab8d12958531ac8a7ff598cbb39c3ee40f1ec116b4093b90e91495e48b17932` |
| `assets/chapel/stained-glass.webp` | 260166 | `b406ee84fee43cc558768584c6fa782158e9a6c9e10e4394bad48b09d602c70a` |
| `assets/chapel/wall-albedo.webp` | 287040 | `4376db6eaa094cb300dbd2bf9442f99aefde7f8888dda1e1eeb4e048734d1c6e` |
| `assets/levels/spider-castle/generated/bb_gothic_dungeon.blend` | 3309816 | `a90d6353e7eeccb0c6c5be84884e70d1491317408d2e4a69273bb7fb8f90f7aa` |
| `assets/levels/spider-castle/generated/bb_gothic_dungeon.glb` | 7967900 | `cc6b6fca8f9013aefcff7ca170e6cbfd814d3d93863de7b63b9c2b4c1aaf1ddd` |
| `assets/levels/cathedral/vertical-slice/cathedral_ground_slice.glb` | 402708 | `0e4140de6ab955fa0c240e280ce6e5d7137c5e4e58b34d80fba5b542f8cfc213` |
| `assets/levels/spider-castle/generated/textures/stone_albedo.png` | 28116 | `7717b13795c2c9d51eecb383f7694a9da38d77701059cbe2232ede0a8fa79f08` |
| `assets/levels/spider-castle/generated/textures/stone_ao.png` | 1187 | `5d05e5c545d1d523306ac71889d5fbe5eb9dd8bec127c84d41e9a6ee6affec43` |
| `assets/levels/spider-castle/generated/textures/stone_normal.png` | 145745 | `0fd80a471ce2af069b249b2f6fd694b5150c7883b6b672ea77dd506047411e1e` |
| `assets/levels/spider-castle/generated/textures/stone_roughness.png` | 6467 | `a6f57a8d5aed756411e2affa026ec3efae1074521effc7105c5a58e72a709741` |
| `assets/audio/music/hunter.mp3` | 8703421 | `97c1901ae0e71447e57fae5cdcff256c1550e10d78182592d05a875c436227c8` |
| `MOB/hunter/hunter-light.glb` | 4875256 | `0f00a06c087e7f40972cfd96da4817ef65dae64df4c472a6813574d3338a92bd` |
| `source/hunter.glb` | 18623216 | `f211d1bee267f99c4dcb00351d6072d4f4bae1f1b8108e2971cf2b185f343e95` |

### Роли и fallback

- `hunter-light.glb` — игрок, Shadow и skullHunter; `source/hunter.glb` — отдельный сохранённый авторский оригинал, не замена runtime-модели.
- `goblin_enemy.glb` — активный гоблин с клипами Breakdance Ending, Fist Fight A, Standing Up. Отдельные FBX в исходной базе отсутствовали.
- `beast_low.glb` — существующий paladin/beast/boss/Moon Presence alias. Собственная модель Moon Presence и прежде не загружалась из-за alias; механика выбора сохранена.
- Основной паук: `MOB/spider.glb` → `MOB/spider/Spider_Model.glb` → процедурный fallback. Dark spider: `MOB/spider/spider.glb` → основная ветка; его прежняя процедурная анимация сохранена.
- Cathedral/dungeon GLB имеют прежние процедурные fallback. Dungeon AO загружается отдельным PNG; albedo/normal/roughness встроены в GLB, но PNG также нужны инструментам.
- `.blend`, `dungeon-runtime.json`, canonical JSON/JS и Preset 2 сохранены для редактора и воспроизводимого pipeline, а не признаны мусором из-за отсутствия прямого runtime fetch.
- Три MP3, menu background, favicon/bestiary art, chapel albedo/glass сохранены и перенесены с обновлением всех активных путей.

## Каталог и динамические пути

`js/core/asset-paths.js` определяет GameAssets и assetUrl(). Активные дополнительные строки:

- `assets/chapel/wall-albedo.webp`
- `assets/chapel/floor-albedo.webp`
- `assets/chapel/stained-glass.webp`

Редактор читает canonical/preset2 JSON относительно `tools/level-editor/`; исходная тестовая карта лежит в `assets/maps/editor/level.json`. Имена `bloodborne-map.json` и аналогичные в export/download — выходные файлы пользователя, не недостающие входные ресурсы.

`SFX_FILES={}` не делает запросов сэмплов, действуют процедурные звуки. Каталога SFX в исходной базе не было; будущие сэмплы размещаются в `assets/audio/sfx/`. Пустой `ABOUT_MEDIA=[]` также не запрашивает несуществующий MP4.

## Библиотеки и внешние подключения

Порядок всех внешних JS совпал с исходным index.html. Зафиксированы версии Three.js r128 / 0.128.0 и meshoptimizer 0.18.1; непрямые shader/pass-зависимости сохранены.

- https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js
- https://cdn.jsdelivr.net/npm/meshoptimizer@0.18.1/meshopt_decoder.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/math/SimplexNoise.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/CopyShader.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/SSAOShader.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/LuminosityHighPassShader.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/FXAAShader.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/GammaCorrectionShader.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/Pass.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/ShaderPass.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/EffectComposer.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/RenderPass.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/SSAOPass.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/UnrealBloomPass.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js
- https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js

Шрифты Cinzel и Cinzel Decorative по-прежнему подключены через Google Fonts. Runtime-загрузка CDN/шрифтов в браузере не проверялась.

## Удалённые неиспользуемые ресурсы

Удалено 9 файлов, 73,599,612 байт (73.60 MB). Это уменьшение файлов рабочего дерева, не измерение RAM/GPU/FPS.

| Исходный путь | Байт | Основание |
|---|---:|---|
| `B.jpeg` | 184141 | Нет ссылок в runtime, динамических загрузках и инструментах. |
| `MOB/1` | 1 | Однобайтовый неиспользуемый placeholder. |
| `MOB/hunter/hunter.glb` | 18623216 | Точный SHA-256 дубль source/hunter.glb; авторский оригинал сохранён. |
| `MOB/paladin.glb` | 6287568 | Не загружается; активная оптимизированная модель beast_low сохранена со всеми четырьмя клипами. |
| `MOB/optimized/spider_low.glb` | 178244 | Не используется ни одним loader/fallback; активные пауки и их анимации сохранены. |
| `MOB/spider/spider1.glb` | 46027648 | Неиспользуемый high-poly static mesh без анимаций; не выбран загрузчиками. |
| `assets/chapel/wall-height.webp` | 844612 | Не используется ни в материалах, ни в генераторах; рабочие albedo/процедурные normal/roughness сохранены. |
| `assets/chapel/floor-height.webp` | 819606 | Не используется ни в материалах, ни в генераторах; рабочие карты сохранены. |
| `MOB/optimized/moon_presence_low.glb` | 634576 | Собственная загрузка недостижима из-за существующего alias paladin. Alias, размеры и анимации активной модели оставлены неизменными. |

Хэши удалений сохранены в `migration.json` и `cleanup.json`; исходные данные доступны из базового Git-коммита.

## Удалённый недостижимый код

Удалены невызванные buildMountainVisualAccents, buildMountainCanyonVisuals, buildMazeWalls, detectDoorOffsets; недостижимые mountain/forest-ветки и связанные кэши. Активные маршруты и формулы не перенастраивались. Полный дифф извлечённых блоков — `source-changes.diff`.

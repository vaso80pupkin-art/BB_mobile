# Аудит 04 — gameplay/state/feedback/tutorial

## Область и ограничения

Проверены только локальные исходники общего sandbox `/home/ubuntu/BB_mobile`, базовый commit `c56086be0183c7921abcd5f5eedf912dde2f8519`, и локальный `tools/refactor/baseline-files.txt`:

- `js/00-state.js` — состояние, storage, audio/music, `SaveSystem`;
- `js/01-feedback.js` — HUD, уведомления, боевые/мировые эффекты, minimap и stage plan;
- `js/07-gameplay.js` — enemy AI, collision, death/respawn, frame loop и startup;
- `js/tutorial.js` — независимый IIFE-туториал;
- связанные с ними ввод, combat и lock-on в `js/06-ui.js`.

Игра, браузер, тесты, автотесты, симуляции и визуальные сценарии **не запускались**. Внешняя сеть/поиск не использовались. Исходные файлы не изменялись; изменён только этот отчёт.

## Итог

Проект использует классические `defer`-скрипты с общим глобальным namespace, а не ES-модули. Порядок в `index.html:25–38` является runtime-контрактом:

`assets/levelgen/dungeon-layout.js` → `00-state.js` → `01-feedback.js` → `02-rendering.js` → `hunter-rig.js` → `03-models.js` → `04-world.js`/regional visuals → `05-entities.js` → `06-ui.js` → `08-level-sandbox.js` → `tutorial.js` → `07-gameplay.js`.

`07-gameplay.js` регистрирует единственный `window.load`-bootstrap (`L888–939`) и на нём вызывает `setupButtons`, `setupFullscreen`, `initScene`, `createHunter`, `setupMenuScene`, `animate`. Поэтому простое превращение файлов в `type="module"`, изменение порядка или удаление глобальных имён небезопасно.

`06-ui.js` — не только UI: в нём находятся весь ввод, pointer lock, camera swipe, заряд атаки, предметы, правила боя, lock-on и proximity-проверки. Слой UI можно отделять только от чистых render/read-функций; боевые правила нельзя переносить «по названию файла».

Доказанных безопасных удалений в этой подсистеме нет. Не удалять пустой на текущем baseline механизм `SFX_FILES`/`preloadSoundEffects`: путь строится динамически (`fetch('./SFX/'+file)`), а при отсутствии sample используется процедурный fallback. Не считать неиспользуемыми `window`-callbacks, DOM-generated handlers, dynamic URL или функции, вызываемые из других файлов.

---

## 1. `js/00-state.js`

### 1.1. State-контракт

`GameMode`, глобальные настройки, `player`, world/entity-массивы, camera/input state и shared audio state объявлены top-level (`L5–290`). Они читаются и мутируются всеми пятью ревизируемыми файлами и `04/05/08`.

Особенно нельзя разрывать или переименовывать поля `player`:

- stamina: `stamina`, `maxStamina`;
- attack/dodge: `isAttacking`, `isDodging`, `isCharging`, `attackTime`, `dodgeTime`, `attackBuffer`, `dodgeBuffer`, `currentAttack`, `invincible`;
- animation/combat timing: `hitStop`, `timeScale`, `lastAction`, `lastActionTime`, `sprintTime`, `comboTimer`, `rallyTimer`, `beastTimer`, `frenzyPulseTimer`, `firePaperTimer`;
- targeting: `lockedTarget`, `weaponMode`, `transformAttackBuffer`;
- durability: `weaponDurability`, `maxWeaponDurability`.

`SaveSystem.save/load` сериализует stamina и durability (`L470–480`) и должен сохранять текущую схему миграции, включая `normalizeVialStorage()` и graphics settings.

### 1.2. Точные границы, пригодные для дальнейшего извлечения

1. **Графические настройки при старте**
   - начало: `function detectInitialGraphicsMode(){` (`L23`);
   - конец: закрывающая `}` на `L31`, непосредственно перед `function detectInitialGraphicsQuality`;
   - затем отдельно `function detectInitialGraphicsQuality(){` (`L33`) — конец `}` на `L35`, перед `let graphicsQuality`.
   - Зависимости: `localStorage`, `GRAPHICS_MODE_KEY`, `GRAPHICS_QUALITY_KEY`, `GRAPHICS_MODES`.
   - Безопасное извлечение только вместе с объявлениями ключей/режимов (`L20–36`); не менять fallback `'auto'` и преобразование `auto → medium`.

2. **Vial/storage domain helpers**
   - начало: `function normalizeVialStorage(){` (`L70`);
   - конец: `}` `storeVials` на `L107`, перед `let bloodStain`;
   - включает `getTotalVials`, `addVials`, `takeVialsFromStorage`, `storeVials` (`L70–107`).
   - Зависимости: `player`, `MAX_VIAL_CARRY`, `MAX_VIAL_STORAGE`.
   - Это state/domain, не UI. `updateHUD`, chest loot, dev sandbox и storage UI должны вызывать один набор функций, без копирования правил overflow/carry/storage.

3. **Audio/SFX runtime**
   - начало: shared state `let audioCtx = null, ...` (`L262`) и таблицы `SFX_FILES`, `SFX_TYPES`, `SFX_SYNTH` (`L265–289`);
   - функции: `initAudio` (`L292–306`), `preloadSoundEffects` (`L307–317`), `playSfxSample` (`L318–329`), `playProceduralSfx` (`L330–364`), `sfx` (`L365–370`), `footstep` (`L371–383`), `rollSound` (`L384–386`), `startAmbient` (`L387–399`);
   - конец: закрывающая `}` `startAmbient` на `L399`, перед music comment на `L401`.
   - Зависимости: Web Audio API, `sfxVolume`, `stairs`, `hunter`, `scene`, `ambientNodes`, `sfxBuffers`, `rain`/world state косвенно через callers.
   - Нельзя удалять `SFX_FILES` только потому, что сейчас `{}`; `preloadSoundEffects` и procedural fallback — разные ветки.

4. **Music file runtime**
   - начало: `const MUSIC_TRACKS = [` (`L402`);
   - функции `prepareMusicTrack` (`L408–420`), `playMusicFile` (`L422–441`), `stopMusic` (`L444–450`), `setMusicTrack` (`L452–460`);
   - конец: `}` `setMusicTrack` на `L460`, перед `const SaveSystem`.
   - Критический путь: `new URL(MUSIC_TRACKS[trackIdx].file, document.baseURI)` (`L411`, `L424`). При переносе MP3 менять значения/корневой путь осознанно; не делать URL относительным к каталогу JS.

5. **Persistence**
   - начало: `const SaveSystem = {` (`L462`);
   - конец: `};` на `L547`/EOF.
   - Зависимости: весь `player` state, campaign/achievements/bestiary, `LOCATIONS`, graphics globals, `applyGraphicsQuality` (вызов через `typeof` в `L521`), localStorage.
   - Извлекать только целиком. Не менять порядок `Object.assign` → normalizer → settings migration → location/campaign restoration; не менять `KEY`, version и поля save.

### 1.3. Риски state-разделения

- Перевод только одного файла в ES-module изолирует top-level `let/const` и сломает потребителей без `window`-адаптеров.
- `SaveSystem.load()` вызывает `applyGraphicsQuality` позднее, когда rendering уже загружен; перестановка скриптов может вызвать недоступность функции.
- `player.weaponDurability` сохраняется, восстанавливается и отображается независимо от боевой логики; нельзя вводить второй durability source.
- `audioCtx`, `musicAudio`, `ambientNodes` имеют долгоживущий lifecycle; не создавать новый контекст/audio element при каждом извлечённом handler-е.

---

## 2. `js/01-feedback.js`

### 2.1. Точные блоки

1. **Achievements/notifications**
   - `unlockAchievement` `L1–15`, конец перед `discoverBestiary`;
   - `discoverBestiary` `L16–20`, конец перед `notify`;
   - `notify` `L21–47`, конец перед `showSpecialMessage`;
   - `showSpecialMessage` `L48–57`, конец перед `showTutorial`;
   - `showTutorial` `L58–64`, конец перед `showBloodstainHint`;
   - `showBloodstainHint` `L65–71`, конец перед `updateHUD`.
   - Зависимости: `$`, `ACHIEVEMENTS`, `unlockedAchievements`, `SaveSystem`, `sfx`, DOM popup/notification/overlay timers.
   - Это presentation + persistence, а не pure utility: `unlockAchievement` сохраняет игру.

2. **HUD/read model**
   - `updateHUD` `L73–129`, конец перед `updateCombo`;
   - `updateCombo` `L130–137`, конец перед `spawnDmg`.
   - Зависимости: `player`, `$`, `getTotalVials`, DOM IDs `hpFill`, `stamFill`, `durabilityNum`, `weaponDurabilityPercent`, `weaponDurabilityBarFill`, `btnAttack`, `gunAmmoCount`, tool counters и прочие поля HUD.
   - `updateHUD` вызывает `getTotalVials()`, который нормализует storage, поэтому это не абсолютно чистый read-only view. Не дублировать расчёт vial totals.
   - Отображение durability не означает расход: HUD только читает/клампит значение (`L101–115`).

3. **Transient combat/world effects**
   - `spawnDmg` `L139–150`;
   - `disposeTransientEffectResources` `L151–163`;
   - `spawnBlood` `L164–178`;
   - `damageFlash` и `perfectDodgeFlash` `L179–190`.
   - Общие зависимости: `THREE`, `camera`, `scene`, `bloodParticles`, DOM, `dispose` lifecycle.

4. **Bloodstain**
   - `createBloodStain` `L192–210`, `removeBloodStain` `L211–215`, `checkBloodStainPickup` `L216–228`;
   - граница: `createBloodStain` до `}` `checkBloodStainPickup` на `L228`, перед `addRally`.
   - Это world/state bridge: `scene`, `hunter`, `bloodStain`, `bloodStainMesh`, `currentLocation`, `player.echoes`, `SaveSystem`, `sfx`, HUD.
   - Можно вынести цельным блоком в effects/world-feedback, но не в DOM-only модуль.

5. **Rally/beast/frenzy state effects**
   - `addRally` `L230–234`;
   - `recoverFromRally` `L235–245`;
   - `activateBeastMode` `L246–253`;
   - `startFrenzy` `L254–264`.
   - Эти функции вызываются из `07-gameplay.updateEnemies` и `06-ui.resolveAttackHits`; они меняют state, запускают achievement/sfx/notification/HUD. Оставить доменным combat-feedback service либо сохранить совместимые global wrappers.

6. **Attack visual effects**
   - `spawnAttackTrail` `L266–282` и `spawnParryIndicator` `L283–293`, конец перед `updateMinimap`.
   - Зависимости: `hunter`, `scene`, `player.firePaperTimer`, `attackTrails`, `parryIndicators`, `enemies`, `THREE`.
   - Их нельзя отделять от cleanup loops в `07-gameplay.loop` (`L732–750`) без явного shared effect registry.

7. **Minimap**
   - `updateMinimap` `L295–353`, конец перед `applyBrightness`;
   - зависимости: `minimapCtx`, `hunter`, `wallColliders`, `enemies`, `lanterns`, `bloodStain`, `stageBounds`, `FLOOR_LEVELS`, `currentFloorIndex`, `STAGE_WORLD_DEPTH`, `currentLocation`, optional `window.drawDevSandboxMinimap`.
   - Sandbox callback и floor filtering — часть контракта.

8. **Lighting/brightness**
   - `applyBrightness` `L355–376`, конец перед `let stagePlanOpenedFromPlaying`;
   - зависимости: `scene`, `renderer`, `GameMode`, `LOCATION_MOODS`, `lightingRefs`, sky/fog globals.
   - Вызывается из UI settings и `loadDream`; извлечение допустимо только с сохранением global name.

9. **Stage plan atlas**
   - shared `stagePlanOpenedFromPlaying` `L379`;
   - `getStagePlanNodePosition` `L380–383`;
   - `drawStagePlan` `L384–416`;
   - `openStagePlan` `L417–424`;
   - `closeStagePlan` `L425–430`;
   - `setupStagePlanAtlas` `L431–438`.
   - Точная цельная граница: от `let stagePlanOpenedFromPlaying=false;` `L379` до `}` `setupStagePlanAtlas` `L438`.
   - Зависимости: `STAGE_ROUTE_PLANS`, `currentLocation/currentFloorIndex`, `roomAtWorldPosition`, `hunter`, `GameMode`, DOM `stagePlan*`/`minimapCanvas`; `06-ui.setupButtons` вызывает `setupStagePlanAtlas` (`L773`). Не терять `_done`, pause/resume и resize listener.

### 2.2. Безопасная архитектура feedback

Без изменения поведения допустимы отдельные classic-script блоки с теми же global names:

1. `feedback/notifications.js`: `L1–71`.
2. `feedback/hud.js`: `L73–137`.
3. `feedback/transient-effects.js`: `L139–190` и `L266–293`, но только если arrays/cleanup API остаются общими.
4. `feedback/bloodstain.js`: `L192–228`.
5. `feedback/minimap-stage-plan.js`: `L295–438`.
6. `feedback/lighting.js`: `L355–376`.

`addRally/recoverFromRally/activateBeastMode/startFrenzy` не считать UI: оставить рядом с combat state или вынести отдельным `combat/status-effects.js` с wrappers.

---

## 3. `js/07-gameplay.js`

### 3.1. Цельные safe-boundary блоки

1. **Enemy limb animation**
   - `function animateEnemyLimbs(e, dt, time){` `L1`;
   - конец `}` `L84`, перед `const enemyUpdateBuffer`.
   - Pure-ish visual update, но зависит от точной формы `e.legs`, типов spider/beast/hunter/boss и state names. Не менять формулы/оси.

2. **Enemy AI + chest pickup**
   - `const enemyUpdateBuffer=[];` `L86`;
   - `function updateEnemies(dt,time){` `L87`;
   - конец `}` `L262`, перед collision-grid globals.
   - Цельный блок включает hibernation/LOD, burning, stun, detection, attack windup/hit, returning, HP bars, chest loot and vial overflow. Не разрывать enemy state machine и loot при первом извлечении.
   - Публичные зависимости: `enemies`, `hunter`, `gameTime`, `FLOOR_HEIGHT`, `notify`, `sfx`, `player`, `addRally`, `activateBeastMode`, `startFrenzy`, `die`, `killEnemy`, `checkWall`, visual helpers, chests, `addVials`, `updateHUD`, `SaveSystem`.

3. **Collision/line-of-sight**
   - shared `wallCollisionGrid`, `wallCollisionCandidates`, `WALL_GRID_SIZE` `L263–265`;
   - `wallGridKey` `L266`, `updateEnemyAttackTelegraph` `L267–274`, `segmentIntersectsWall` `L275–287`, `hasEnemyAttackLineOfSight` `L288–307`, `enemyAttackHitsHunter` `L308–318`, `rebuildWallCollisionGrid` `L319–330`, `canTraverseStairBody` `L331–349`, `circleIntersectsRotatedStairBox` `L350–356`, `checkWall` `L357–384`;
   - точный конец: `}` `checkWall` на `L384`, перед `pendingDeathRespawnTimer`.
   - `checkWall` вызывается не только в `07-gameplay`, но и в `04-world.js:838`; `rebuildWallCollisionGrid` также нужен world/gunshot/barrier paths. Имена и shared candidate Set сохранить.

4. **Death/respawn**
   - `let pendingDeathRespawnTimer=null;` `L385`;
   - `window.cancelPendingDeathRespawn=...` `L386–391`;
   - `function die(options={}){` `L392`;
   - конец callback/функции `die` `L443`, перед `dtGlobal`.
   - Зависимости: `GameMode`, `player`, `hunter`, `currentLocation/currentFloorIndex`, bloodstain, camera, `loadDream`, `updateStageLocationLabel`, `moveData.cancel`, HUD/save, dev sandbox. Timeout 3500 ms и checkpoint branch нельзя заменять promise/новым lifecycle без wrapper.

5. **Frame-time/rain**
   - `dtGlobal` `L445–449`;
   - `updateRain` `L451–475`.
   - `dtGlobal` использует `performance.now`, `_lastRainTime`, cap `0.1`; `updateRain` использует `window._rainMesh/_rainCenter` и `rainDrops`. Сохранять ранние return и update geometry flag.

6. **Frame scheduler and loop**
   - scratch vectors/shared `_rafStarted` `L476–481`;
   - `animate` `L482`;
   - `loop` `L483–817`.
   - Это главный orchestrator; безопаснее оставить `loop()` на месте и выносить только вызываемые из него named phases, сохраняя порядок и early returns.
   - Логические маркеры внутри `loop` для будущего выделения:
     - frame entry/menu/paused: `L483–509`;
     - `dt`, hit-stop и status timers: `L510–535`;
     - DREAM branch: `L537–565`;
     - PLAYING guards/target rotation: `L567–587`;
     - movement/dodge/attack/idle animation: `L588–703`;
     - rig, world, enemies, feedback, transient cleanup, camera and render: `L704–817`.
   - Эти внутренние границы не являются текущими функциями: extraction допустим только после введения context/return contract, иначе lexical globals и early `return` изменят поведение.

7. **Game start**
   - `function startGame(loadSave){` `L819`;
   - конец `}` `L862`, перед `getFullscreenElement`.
   - Зависимости: `SaveSystem`, `initScene/createHunter/loadLocation`, touch stick, HUD, ambient, `window.Tutorial`. Сохранять порядок reset → scene/hunter → controls → location → HUD → ambient → `Tutorial.startIfNeeded()`.

8. **Fullscreen/orientation**
   - `getFullscreenElement` `L864–866`, `requestLandscapeMode` `L867–883`, `requestFullscreenAfterRotation` `L884–886`;
   - цельный boundary до конца `requestFullscreenAfterRotation` `L886`.
   - Не смешивать с gameplay loop: это browser shell, но вызывается startup handlers.

9. **Bootstrap**
   - начало `window.addEventListener('load', () => {` `L888`;
   - конец `});` `L939`.
   - Сохранить единственную установку listeners, `setupButtons()`/`setupFullscreen()`/scene init, single `animate()`, idle menu model loading и `SaveSystem.hasSave()` check.

### 3.2. Защищаемые игровые контракты

#### Durability: расход только при реальном попадании

Текущая безопасная семантика:

1. `performAttack` в `06-ui.js:L1172–1244` лишь проверяет `player.weaponDurability <= 0` (`L1175`) и при старте атаки создаёт `player.currentAttack` с `durabilityConsumed:false` (`L1225`). На старте взмаха прочность не уменьшается.
2. `07-gameplay.loop` вызывает `resolveAttackHits()` только в активном timeline window (`L664`).
3. `resolveAttackHits` (`06-ui.js:L1245–1323`) сначала фильтрует дистанцию/угол и только внутри успешной ветки попадания (`L1267+`) добавляет enemy в `ca.hitEnemies`.
4. Уменьшение происходит только один раз после фактического enemy hit (`L1287–1291`): `Math.max(0, durability - (heavy ? 2 : 1))`, затем `ca.durabilityConsumed=true`, `updateHUD()`.
5. `damageBreakableBarrier(ca)` (`04-world.js:L1618–1629`) вызывается до enemy loop и имеет собственный `hitEnv`; не переносить durability туда и не списывать прочность за промах/только за разрушение окружения.

При извлечении combat-кода сохранить `currentAttack.hitEnemies`, `hitEnv`, `durabilityConsumed`, порядок `damageBreakableBarrier → enemy filtering → first successful hit`, а также отсутствие списания при отсутствии enemy hit.

#### Stamina

- Regen находится в `loop` `07-gameplay.js:L572–575`: только когда `!isAttacking && !isDodging`, фиксированное `+0.9` за кадр, с `Math.min`; не заменять незаметно на `dt`-based regen.
- Attack input gate в `06-ui.js:L655–683`: `<15` блокирует начало charge; `performAttack` повторно проверяет `<18`, затем вычисляет cost 20/40 и списывает ровно в `L1208`.
- Dodge: `performDodge` `L1386–1426`, проверка `<25`, списание `L1391`.
- Gunshot: `performGunshot` `L1427–1485`, проверка `<12`, списание вместе с bullet `L1430`.
- Level-up `L156–171` меняет `maxStamina` и полностью восстанавливает stamina при `end`.

Нельзя объединять проверки в общий helper, если это меняет различие 15/18, не добавлять несуществующий gun cooldown.

#### Cooldowns/timers

Сохранить без переноса в другой clock:

- enemy: `lastAttack`, `cooldown`, `lastAttackStartTime`, `_dealt`, `stateTime` (`07-gameplay:L174–205`);
- attack/dodge timeline: `attackTime`, `dodgeTime`, `duration`, active/lunge windows (`07-gameplay:L619–688`);
- status: rally/beast/frenzy/fire-paper/combo timers (`07-gameplay:L513–531`);
- delayed attack after dodge: `setTimeout(...performAttack(0),50)` (`L642`);
- perfect-dodge `timeScale` reset 500 ms и invincibility reset 500/700 ms (`06-ui:L1413–1423`);
- gun arm reset 300 ms (`L1434–1435`), boss unlock transition 4000 ms (`L1372–1381`), death/respawn 3500 ms (`07-gameplay:L414–443`).

Сохранять `clearTimeout/clearInterval` paths, а не переводить timers в frame dt автоматически.

#### Animations

`loop` вызывает `poseHunterModel`/`updateHunterRig` из `03-models`/`hunter-rig` в точном порядке для menu, dream, movement, dodge, attack и idle (`L500–705`). `performGunshot`/`useVial` вызывают `startHunterRigAction('shoot'|'heal')`. Не отделять боевую state transition от animation calls и не менять частоту `hunterMixer.update`.

#### C/autolock

- `getNearestLockOnTarget` `06-ui:L1519–1527` выбирает ближайшего enemy в floor/range 25.
- `updateLockOnButton` `L1529–1560` валидирует target, автоматически назначает target, обновляет `is-visible`, `target-available`, `locked`, `auto-suspended`, ARIA и label.
- `toggleLockOn` `L1561–1585`: при `autoLockOnEnabled` C/кнопка **только** toggles `autoLockOnSuspended` и снимает target; ручной target branch выполняется только при выключенном auto-lock.
- `07-gameplay.loop` вызывает `updateLockOnButton` для non-playing (`L489`) и каждый playing frame (`L710`), а rotation к target происходит до movement (`L576–587`).
- `tutorial.js` `lockOnTargetReady` проверяет не только enemy, но и видимую кнопку, computed style и `elementFromPoint`; нельзя считать появление кнопки синхронным с `getNearestLockOnTarget`.

Нельзя смешивать C handler с `Tutorial.onAction` или вручную добавлять lock target при auto mode: это изменит заявленную семантику приостановки автозахвата.

---

## 4. Связи и границы `js/06-ui.js`

### 4.1. Что является input/gameplay, а не UI

1. `loadDream` `L3–81` — мир/scene/game mode, стены, workshop/doll/waystone, lights, camera и `clearWorld`; не извлекать как UI.
2. Touch movement: `setupStick` `L330–387` + `updateCombinedMovement` `L389–405`. `moveData.cancel` назначается внутри; Tutorial получает `onAction('move')`.
3. Pointer helpers/desktop controls: `getPointerLockedElement` `L407–409`, `releaseDesktopPointerLock` `L410–414`, `desktopUiIsOpen` `L415–417`, `isTextEntryTarget` `L418–420`, `activateDesktopInteraction` `L421–427`, `setupDesktopControls` `L428–548`.
4. Camera swipe: `setupCameraSwipe` `L550–642`. Внутри camera movement вызывает `Tutorial.isInputAllowed('camera')`/`Tutorial.onAction('camera')`, а double tap вызывает `performDodge()`.
5. `setupButtons` `L644–775` — единый оркестратор listeners, closures `atkDown/atkUp/bind`, one-time setup, `setupCameraSwipe`, `setupStagePlanAtlas`, optional sandbox UI. Вынести можно только целиком, сохранив имя и вызов из `07-gameplay:L926`.

### 4.2. Combat/action boundaries

- tools/projectiles: `useToolItem` `L1085` до конца `explodeMolotov` `L1145`; loop cleanup читает `toolProjectiles` (`07-gameplay:L752–780`), а `explodeMolotov` меняет enemy hp/burning/feedback.
- attack/action domain: от `cancelMoveStickForAction` `L1147` через `TRICK_WEAPON_PROFILES`/`performAttack`/`resolveAttackHits`/`killEnemy`/`performDodge`/`performGunshot`/`performTransform`/`useVial` до конца `useVial` `L1518`. Это большой, но целостный high-risk boundary; не дробить до появления явного combat context.
- targeting: `getNearestLockOnTarget` `L1519` до конца `toggleLockOn` `L1585`; допускается отдельный targeting controller только с сохранением global wrappers и DOM ARIA behavior.
- proximity bridge: `checkLanternProximity` `L1586–1599`, `checkDollProximity` `L1600–1610`; это world read + DOM prompt, вызывается из `07-gameplay:L562/L714`, не pure UI.

### 4.3. Боевые cross-file зависимости

- `performAttack` вызывается из charge listeners (`L683`), desktop fallback (`L478`), dodge/attack buffers в `07-gameplay`.
- `resolveAttackHits` вызывается только frame loop (`07-gameplay:L664`), но implementation находится в `06-ui`; `damageBreakableBarrier` находится в `04-world`.
- `killEnemy` удаляет Three.js resources через world resource API, меняет campaign progression, lock-on, boss UI, NG+, location loading и SaveSystem.
- `performGunshot` использует `chainTarget`, `wallColliders`, `rebuildWallCollisionGrid`, campaign progression и parry state.
- `useVial`/`performGunshot` вызывают `startHunterRigAction`, а animation rig живёт в других файлах.

Вывод: не переносить `performAttack`/`resolveAttackHits` в UI-папку только потому, что они сейчас находятся в `06-ui.js`. Их безопасная архитектурная цель — `combat/actions.js` или `gameplay/combat.js`, но с тонкими global wrappers до полной миграции.

---

## 5. `js/tutorial.js`: фоновые ожидания и точные границы

Файл уже изолирован IIFE (`L1–336`) и экспортирует единственный внешний API `window.Tutorial` (`L334`). Сохранять IIFE как единицу при перемещении; не превращать внутренние `state`, DOM refs и observers в globals.

### 5.1. Внутренние границы

- constants/private state: `L4–9` (`STORAGE_KEY`, `SHOW_ON_START_KEY`, `STEP_ACTIONS`, `state`, refs/observer);
- device/action/input predicates: `coarsePointer` `L11–14`, `deviceLabel` `L15`, `stepAction` `L16`, `isLockOnStep` `L17`, `currentAction` `L18`, `allowed` `L19–22`, target predicates `L23–29`;
- event/timer/storage helpers: `stopEvent` `L30–33`, `clearTimer` `L34–36`, `readShowOnStart` `L37–40`, `writeShowOnStart` `L41–44`;
- progression: `nextStep` `L45–47`;
- capture gate: `installInputGate` `L49–87`;
- stage-plan observer: `watchStagePlan` `L89–103`;
- dynamic UI construction: `ensureUi` `L105–140`;
- focus geometry: `focusBox` `L142–169`, `positionFocus` `L170–182`;
- lock-on readiness/watcher: `lockOnTargetReady` `L183–205`, `observeLockOnButton` `L206–215`, `startLockOnWatcher` `L216–219`, `stopLockOnWatcher` `L220–224`, `waitForLockOnTarget` `L225–230`, `syncLockOnStep` `L231–237`;
- render step: `renderStep` `L238–266`;
- lifecycle: `finish` `L267–273`, `cancel` `L274–278`, `skip` `L279`, `resetCompletion` `L280–284`;
- action/cleanup: `completeAction` `L285–302`, `clearHeldInput` `L303–307`;
- public API: `const api={` `L309–333`, `window.Tutorial=api` `L334`, immediate `installInputGate()` `L335`.

### 5.2. Что нельзя менять

1. `waitForLockOnTarget` (`L225–230`) намеренно переводит `active=false`, `waitingForTarget=true`, скрывает overlay и **не очищает удерживаемый ввод**. Не превращать это в обычный `cancel()` и не считать ожидание завершением/tutorial completion.
2. `startLockOnWatcher` ставит `setInterval(syncLockOnStep,150)`; `stopLockOnWatcher` обязан отключить interval и `MutationObserver`.
3. `syncLockOnStep` при недоступной кнопке возвращается в background waiting, а при появлении цели вызывает `renderStep()`. В `lockOnTargetReady` сохранены DOM visibility, computed style, pointer-events и `elementFromPoint` проверки.
4. Для обычных шагов `completeAction` включает adapting state и interval каждые 50 ms примерно на 3 секунды (`L291–301`). Для `health` `renderStep` ставит timeout 3000 ms (`L259–263`). Не заменять оба механизма одним общим timer без сохранения состояний `active/adapting/waitingForTarget`.
5. `startIfNeeded` (`L310–316`) вызывается после `startGame` (`07-gameplay:L856`), но input gate устанавливается сразу при загрузке IIFE (`L335`). Не переносить `installInputGate` на первый игровой кадр: это изменит перехват событий.
6. `clearHeldInput` (`L303–307`) чистит `keyboardInput.keys`, `moveData.cancel`, `touchMoveData.cancel`. Не вызывать его из `waitForLockOnTarget`, иначе появится изменение поведения на фоне ожидания.

### 5.3. Связь с `06-ui.js`

- движение: `updateCombinedMovement` `L404` вызывает `Tutorial.onAction('move', magnitude)`;
- desktop camera: `setupDesktopControls` `L489–490` проверяет `isInputAllowed('camera')` и передаёт motion;
- camera swipe: `L582`, `L594`, `L598` аналогично;
- attack: `setupButtons` `L658–659` проверяет/отмечает action;
- C/lock-on: desktop `L531–532` и button bind `L701`; capture gate tutorial также принимает `KeyC` (`tutorial.js:L56–58`);
- heal/map/lock-on — DOM target matching в tutorial input gate, поэтому IDs `btnVial`, `minimapCanvas`, `stagePlanOverlay`, `stagePlanClose`, `btnLockOn` обязательны;
- settings вызывают `Tutorial.isShowOnStart`, `setShowOnStart`, `resetCompletion` (`06-ui:L961–995`).

---

## 6. Рекомендуемая последовательность безопасного рефакторинга

1. Оставить classic `defer` и текущий порядок scripts. Не переходить на `type="module"` в той же операции.
2. Сначала разделить `00-state.js` на state/config, vial domain, audio, music, persistence, но сохранить top-level имена и загрузить новые файлы до consumers. Для каждого вынесенного public name оставить wrapper при необходимости.
3. Затем вынести из `01-feedback.js` notifications, HUD, effects, minimap/stage-plan и lighting. Сохранить DOM IDs, timers, `_done`, sandbox callback и `updateHUD` side effects.
4. `tutorial.js` переносить только целиком как IIFE; путь можно менять только одновременно с `index.html`, сохранив загрузку до `07-gameplay.js` и `window.Tutorial`.
5. В `07-gameplay.js` сначала отделить цельными блоками enemy AI, collision, death, rain/startup. `loop()` оставить оркестратором до введения явного frame context; не менять ранние `return` и порядок phase calls.
6. Только затем выделять из `06-ui.js` combat/actions, tools и targeting. `setupButtons` и весь input/pointer-lock слой оставить цельным до миграции всех callers.
7. В каждом изменении сохранять formulas/timers/conditions из раздела 3.2, особенно `durabilityConsumed` и момент списания durability.
8. Разрешённая проверка после будущих правок — только статический grep/поиск ссылок и проверка порядка/маркеров. В рамках текущего задания ничего не запускать и не удалять.

## Финальный вердикт

Архитектурно безопасны только целые блоки с сохранением прежних global names и classic-script order. Наиболее безопасные первые извлечения — persistence/audio в `00-state`, notifications/HUD/minimap/stage-plan в `01-feedback`, collision/death/startup blocks в `07-gameplay`, при этом `loop`, combat actions, input listeners и tutorial waiting остаются защищёнными. Поведение расхода прочности, stamina, timers, animation order, C/autolock и фонового ожидания tutorial менять нельзя.

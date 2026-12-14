const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const sandbox = fs.readFileSync(path.join(root, 'js/dev/level-sandbox.js'), 'utf8');
const interactables = fs.readFileSync(path.join(root, 'js/world/interactables.js'), 'utf8');
const preview = fs.readFileSync(path.join(root, 'tools/level-editor/js/preview-3d.js'), 'utf8');
const drawer = fs.readFileSync(path.join(root, 'tools/level-editor/js/drawer.js'), 'utf8');
const modelRuntime = fs.readFileSync(path.join(root, 'tools/level-editor/js/model-helpers-runtime.js'), 'utf8');
const formatValidation = fs.readFileSync(path.join(root, 'tools/level-editor/types/validation-format.ts'), 'utf8');
const linkValidation = fs.readFileSync(path.join(root, 'tools/level-editor/types/validation-links.ts'), 'utf8');
const topologyValidation = fs.readFileSync(path.join(root, 'tools/level-editor/types/validation-topology.ts'), 'utf8');
const playabilityValidation = fs.readFileSync(path.join(root, 'tools/level-editor/types/validation-playability.ts'), 'utf8');
const validationRuntime = fs.readFileSync(path.join(root, 'tools/level-editor/js/validation.js'), 'utf8');
const lifecycle = fs.readFileSync(path.join(root, 'js/world/resource-lifecycle.js'), 'utf8');
const editorTypes = fs.readFileSync(path.join(root, 'tools/level-editor/types/level-editor.d.ts'), 'utf8');
const editorHtml = fs.readFileSync(path.join(root, 'tools/level-editor/index.html'), 'utf8');
const storage = fs.readFileSync(path.join(root, 'tools/level-editor/js/storage.js'), 'utf8');
const drag = fs.readFileSync(path.join(root, 'tools/level-editor/js/drag.js'), 'utf8');
const selection = fs.readFileSync(path.join(root, 'tools/level-editor/js/selection.js'), 'utf8');
const minimap = fs.readFileSync(path.join(root, 'js/ui/minimap.js'), 'utf8');

test('dev runtime has dedicated branches for editor object visuals', () => {
  for (const branch of ["type==='chest'", "type==='lever'", "type==='door'", "type==='rope'", "type==='lift'", "type==='key'", "type==='trap'"]) {
    assert.ok(sandbox.includes(branch), `missing dev object branch: ${branch}`);
  }
  assert.match(sandbox, /addDevObjectMesh\(room,object,mesh,!!object\.collidable\)/);
  assert.match(sandbox, /devObjectId:object\.id/);
  assert.match(sandbox, /targetObjectId:String\(object\.targetObjectId\|\|''\)/);
  assert.match(sandbox, /targetObjectIds:Array\.isArray\(object\.targetObjectIds\)/);
  assert.match(sandbox, /requiresObjectIds:Array\.isArray\(object\.requiresObjectIds\)/);
  assert.match(sandbox, /const localPosition=mesh\.position\.clone\(\)/);
  assert.match(sandbox, /Number\(object\.width\)\|\|2/);
  assert.match(sandbox, /Number\(object\.height\)\|\|2/);
  assert.match(sandbox, /Number\(object\.depth\)\|\|2/);
  assert.match(sandbox, /Math\.abs\(Math\.cos\(angle\)\)\*width\+Math\.abs\(Math\.sin\(angle\)\)\*depth/);
  assert.match(sandbox, /Math\.abs\(Math\.sin\(angle\)\)\*width\+Math\.abs\(Math\.cos\(angle\)\)\*depth/);
  assert.match(sandbox, /type==='door'&&object\.variant!==\'locked-shortcut\'/);
  assert.match(sandbox, /object\.locked===true&&!object\.opened/);
  assert.match(sandbox, /wallColliders=wallColliders\.filter\(box=>box!==collider\)/);
  assert.match(sandbox, /wallColliders\.push\(collider\)/);
});

test('new editor objects use dev-only interaction handling', () => {
  assert.match(sandbox, /if\(item\.type==='devObject'\)/);
  assert.match(sandbox, /СУНДУК ОТКРЫТ/);
  assert.match(sandbox, /РЫЧАГ АКТИВИРОВАН/);
  assert.match(sandbox, /ПРЕДМЕТ ПОДОБРАН/);
  assert.match(sandbox, /ПОДОБРАТЬ КЛЮЧ/);
  assert.match(sandbox, /КЛЮЧ ПОДОБРАН/);
  assert.match(sandbox, /АКТИВИРОВАТЬ ЛОВУШКУ/);
  assert.match(sandbox, /ЛОВУШКА СРАБОТАЛА/);
  assert.match(interactables, /window\.devSandboxActive&&!window\.BB_ACTIVE_DUNGEON_PRESET/);
  assert.match(interactables, /devObject:nearbyWorldInteractable\.used/);
  assert.match(sandbox, /mapRuntime\.devObjects\.set\(object\.id,interaction\)/);
  assert.match(sandbox, /const targetIds=\[object\.targetObjectId/);
  assert.match(sandbox, /ЦЕЛЬ РЫЧАГА РАЗБЛОКИРОВАНА/);
  assert.match(sandbox, /function resetDevEventProgress\(\)/);
  assert.match(sandbox, /devMapResetEvents/);
  assert.match(sandbox, /СОБЫТИЯ DEV СБРОШЕНЫ · КАРТА ПЕРЕЗАПУЩЕНА/);
  assert.match(sandbox, /function teleportDevToTarget\(targetId\)/);
  assert.match(sandbox, /function populateDevTestTargets\(\)/);
  assert.match(sandbox, /devTestTeleport/);
  assert.match(sandbox, /ТЕЛЕПОРТ К ЦЕЛИ/);
  assert.match(sandbox, /function devEventReport\(\)/);
  assert.match(sandbox, /ОТЧЁТ СОБЫТИЙ/);
  assert.match(sandbox, /выполнено: \$\{counts\.done\}/);
  assert.match(sandbox, /цели рычага/);
});

test('key and trap participate in the dev event report and prerequisites', () => {
  assert.match(editorTypes, /'key' \| 'trap'/);
  assert.match(sandbox, /type==='key'\|\|type==='trap'/);
  assert.match(sandbox, /\['chest','lever','item','key','trap','door','lift','rope','stair'\]/);
  assert.match(sandbox, /requiresObjectIds\?\.length/);
});

test('new editor objects are unlocked by default and can be explicitly locked', () => {
  assert.match(modelRuntime, /variant: 'default', enemyType: '', amount: 1, collidable: false, enabled: true, locked: false/);
  assert.match(drawer, /lockedCheckbox\.checked=object\.locked===true/);
  assert.match(drawer, /object\.locked=lockedCheckbox\.checked/);
  assert.match(drawer, /заперто/);
});

test('lever-door links are optional and validated without breaking old maps', () => {
  assert.match(editorTypes, /targetObjectId\?: string/);
  assert.match(drawer, /ID целевой двери\/объекта/);
  assert.match(drawer, /Старые карты без этого поля продолжают работать/);
  assert.match(drawer, /canonical-lift, shortcut_f0 и shortcut_f1/);
  assert.match(drawer, /Несколько целей \(ID через запятую\)/);
  assert.match(drawer, /Требуемые объекты \(ID через запятую\)/);
  assert.match(drawer, /function allEditorObjectEntries\(excludedObject\)/);
  assert.match(drawer, /function buildRequirementsEditor\(room,object\)/);
  assert.match(drawer, /Выбрать объект из карты/);
  assert.match(drawer, /Удалить prerequisite/);
  assert.match(formatValidation, /targetObjectId !== undefined/);
  assert.match(formatValidation, /targetObjectIds !== undefined/);
  assert.match(formatValidation, /requiresObjectIds !== undefined/);
  assert.match(linkValidation, /function validationObjectLinksTyped/);
  assert.match(linkValidation, /отсутствующий объект/);
  assert.match(linkValidation, /может управлять дверью или лифтом/);
  assert.match(linkValidation, /требует отсутствующий объект/);
  assert.match(linkValidation, /Циклическая зависимость объектов/);
  assert.match(linkValidation, /никогда не сможет быть разблокирован/);
  assert.match(sandbox, /ЛИФТ ЗАПЕРТ — АКТИВИРУЙТЕ СВЯЗАННЫЙ РЫЧАГ/);
  assert.match(sandbox, /ШОРТКАТ ЗАПЕРТ — АКТИВИРУЙТЕ СВЯЗАННЫЙ РЫЧАГ/);
  assert.match(sandbox, /ЦЕЛЬ РЫЧАГА РАЗБЛОКИРОВАНА · DEV/);
  assert.match(sandbox, /canonical-'\+kind\+'-'\+lower\.id\+'-'\+upper\.id/);
  assert.match(sandbox, /canonical-shortcut-'\+connection\.from\+'-'\+connection\.to/);
  assert.match(sandbox, /linkedInteractions\|\|\[\]/);
  assert.match(sandbox, /const targets=\[candidate\.targetObjectId/);
  assert.match(sandbox, /ЦЕЛИ РЫЧАГА РАЗБЛОКИРОВАНЫ · DEV/);
  assert.match(sandbox, /function devObjectRequirementsMet\(object\)/);
  assert.match(sandbox, /ОБЪЕКТ ЗАПЕРТ — ВЫПОЛНИТЕ ПРЕДЫДУЩИЕ СОБЫТИЯ/);
  assert.match(preview, /Array\.isArray\(object\.targetObjectIds\)/);
});

test('dev object transfer does not replace native campaign loaders', () => {
  assert.match(sandbox, /function spawnDevLevelObjects\(room\)/);
  assert.match(sandbox, /if\(!window\.devSandboxActive\|\|!mapRuntime\)return/);
  assert.match(sandbox, /function exitSandbox\(reloadCampaign=true\)/);
  assert.match(sandbox, /restoreCanonicalDungeonPreset/);
  assert.match(sandbox, /P1–P5/);
});

test('minimap redraw is throttled without changing its gameplay data source', () => {
  assert.match(minimap, /let minimapLastDrawAt=0,minimapLastState='';/);
  assert.match(minimap, /now-minimapLastDrawAt<80&&stateKey===minimapLastState/);
  assert.match(minimap, /drawDevSandboxMinimap\(minimapCtx,minimapCtx\.canvas\)/);
  assert.match(minimap, /wallColliders\.forEach/);
});

test('dev event report is cached and invalidated when event state changes', () => {
  assert.match(sandbox, /let devEventReportRevision=0,devEventReportCache=/);
  assert.match(sandbox, /function invalidateDevEventReport\(\)/);
  assert.match(sandbox, /devEventReportCache\.runtime===mapRuntime&&devEventReportCache\.revision===devEventReportRevision/);
  assert.match(sandbox, /devEventReportCache=\{runtime:mapRuntime,revision:devEventReportRevision,text\}/);
  assert.match(sandbox, /object\.opened=opened;entry\.used=opened;entry\.label=.*invalidateDevEventReport\(\)/);
});

test('dev floor surfaces reuse cached materials across large maps', () => {
  assert.match(sandbox, /function getMaterial\(color,roughness=0\.9,metalness=0\.035\)/);
  assert.match(sandbox, /const key=color\+':'\+roughness\+':'\+metalness/);
  assert.match(sandbox, /material=getMaterial\(color,0\.94,0\.015\)/);
});

test('dev corridor paths are calculated once per room pair during a build', () => {
  assert.match(sandbox, /corridorPaths:new Map\(\)/);
  assert.match(sandbox, /const cacheKey=a\.id\+'\\u0000'\+b\.id,cached=mapRuntime\?\.corridorPaths\?\.get\(cacheKey\)/);
  assert.match(sandbox, /mapRuntime\?\.corridorPaths\?\.set\(cacheKey,compact\)/);
});

test('repeated dev decorations reuse cached standard materials', () => {
  for (const expression of [
    /material=getMaterial\(0x17131b,0\.9\)/,
    /material=getMaterial\(0x4b3023,0\.9\)/,
    /material=getMaterial\(0x49352a,0\.86\)/,
    /material=getMaterial\(0x5a3f28,0\.9\)/,
    /material=getMaterial\(0x765038,0\.76,0\.28\)/
  ]) assert.match(sandbox, expression);
});

test('level validation reports rooms unreachable from a start room', () => {
  assert.match(topologyValidation, /const adjacency = new Map/);
  assert.match(topologyValidation, /room\.kind === 'start'/);
  assert.match(topologyValidation, /недостижима от стартовой комнаты/);
  assert.match(topologyValidation, /На карте не указана стартовая комната/);
});

test('playability validation reports dead ends and permanently locked objects', () => {
  assert.match(playabilityValidation, /function validationPlayabilityTyped/);
  assert.match(playabilityValidation, /Возможный тупик/);
  assert.match(playabilityValidation, /навсегда заблокирован/);
  assert.match(playabilityValidation, /prerequisites не могут быть завершены/);
  assert.match(playabilityValidation, /PLAYABILITY_ALLOWED_DEAD_END_KINDS/);
  assert.match(playabilityValidation, /simulatedReachable/);
  assert.match(playabilityValidation, /Полное прохождение останавливается/);
  assert.match(playabilityValidation, /edgeGateIds/);
  assert.match(playabilityValidation, /requiresAnyObjectIds/);
  assert.match(playabilityValidation, /requiresAnyCount/);
  assert.match(formatValidation, /requiresAnyObjectIds/);
  assert.match(formatValidation, /requiresAnyCount/);
  assert.match(sandbox, /requiresAnyObjectIds/);
  assert.match(sandbox, /requiresAnyCount/);
  assert.match(validationRuntime, /const playability=validationPlayabilityTyped\(allRooms,allEdges\)/);
});

test('3D preview labels every editor object, including vertical objects', () => {
  assert.match(preview, /function addPreviewObjectLabel\(room,object,placement\)/);
  assert.match(preview, /editorObjectLabel:true/);
  assert.equal((preview.match(/addPreviewObjectLabel\(room,object,placement\)/g) || []).length, 3);
  assert.match(preview, /function addPreviewObjectLink\(sourceRoom,sourceObject,targetRoom,targetObject\)/);
  assert.match(preview, /editorObjectLink:true/);
  assert.match(preview, /const targetIds=\[object\.targetObjectId/);
});

test('editor keeps independent map versions per slot', () => {
  assert.match(editorHtml, /id="map-version-select"/);
  assert.match(editorHtml, /id="map-version-save"/);
  assert.match(editorHtml, /id="map-version-restore"/);
  assert.match(storage, /VERSIONS_KEY/);
  assert.match(storage, /function saveMapVersion/);
  assert.match(storage, /function restoreMapVersion/);
  assert.match(storage, /slice\(0,20\)/);
  assert.match(editorTypes, /requiresAnyObjectIds\?: string\[\]/);
  assert.match(editorTypes, /requiresAnyCount\?: number/);
});

test('editor supports grouped room selection and movement', () => {
  assert.match(selection, /multiSelection\.length/);
  assert.match(selection, /function toggleRoomSelection/);
  assert.match(selection, /Выбрано комнат/);
  assert.match(drag, /groupStart/);
  assert.match(drag, /if\(e\.shiftKey\)return/);
  assert.match(drag, /entry\.room\.c=Math\.round/);
  assert.match(drag, /entry\.room\.r=Math\.round/);
});

test('group editor applies room kinds and exact door sides without replacing objects', () => {
  assert.match(drawer, /function selectedRoomEntries/);
  assert.match(drawer, /function buildGroupEditor/);
  assert.match(drawer, /Общий тип комнат/);
  assert.match(drawer, /Массовая настройка проёмов/);
  assert.match(drawer, /entry\.room\.doorCells\[side\]=\[4\]/);
  assert.match(drawer, /Сколько альтернатив нужно выполнить/);
  assert.match(drawer, /Массовые операции над объектами/);
  assert.match(drawer, /Включить все объекты/);
  assert.match(drawer, /Выключить коллизию/);
  assert.match(drawer, /Множитель масштаба/);
  assert.match(drawer, /object\.scale\.x=Math\.max/);
  assert.match(drawer, /if\(multiSelection\.length>1\)\{buildGroupEditor\(\);return;\}/);
});

test('reapplying an editor map clears the previous sandbox before building the next one', () => {
  const exitIndex = sandbox.indexOf('if(window.devSandboxActive)exitSandbox(false);');
  const clearIndex = sandbox.indexOf('clearWorld();', exitIndex);
  const runtimeIndex = sandbox.indexOf('mapRuntime={nodes:new Map()', clearIndex);
  assert.ok(exitIndex >= 0, 'active sandbox must be exited before a replacement build');
  assert.ok(clearIndex > exitIndex, 'world cleanup must happen after sandbox exit');
  assert.ok(runtimeIndex > clearIndex, 'new runtime state must be created only after cleanup');
  assert.match(lifecycle, /worldLoadGeneration\+\+/);
  assert.match(lifecycle, /\[\.\.\.enemies,\.\.\.chests,\.\.\.lanterns,\.\.\.envObjects\]/);
  assert.match(lifecycle, /floorMeshes\.forEach\(removeObject\)/);
  assert.match(lifecycle, /wallMeshes\.forEach\(wall=>removeObject/);
  assert.match(lifecycle, /enemies = \[\]; wallMeshes = \[\]; wallColliders=\[\]; floorMeshes=\[\]; stairs=\[\]/);
});

test('repeated dev builds reset map runtime and reusable dev caches', () => {
  assert.match(sandbox, /mapRuntime=\{nodes:new Map\(\),floorSurfaces:\[\],roomOpenings:new Map\(\),roomsByFloor:new Map\(\),corridorPaths:new Map\(\)/);
  assert.match(sandbox, /devMaterials=new Map\(\);unlockedFloor=1/);
  assert.match(sandbox, /window\.resetDevSandboxTracking=\(\)=>\{mapRuntime=null;devMaterials=new Map\(\);devSharedBoxGeometry=null;devSharedFloorGeometry=null;window\.devSandboxActive=false;\}/);
  assert.match(lifecycle, /window\.resetDevSandboxTracking\(\)/);
});

test('legacy maps without doorCells retain the center-door fallback', () => {
  assert.match(sandbox, /const connected=!!openings\?\.has\(side\),explicit=!!doorSides\[side\],doorCells=Array\.isArray\(room\.doorCells\?\.\[side\]\)\?room\.doorCells\[side\]:null/);
  assert.match(sandbox, /doorCells\?doorCells\.includes\(\(side==='north'\|\|side==='south'\)\?x:z\):middle&&\(connected\|\|explicit\)/);
  assert.match(formatValidation, /room\.doorCells !== undefined && !formatDoorCellsValid/);
});

test('room and object cloning deep-copies geometry and remaps self-references', () => {
  assert.match(drawer, /function cloneLevelObject\(room,object\)/);
  assert.match(drawer, /copy\.id=objectId\(room\)/);
  assert.match(drawer, /copy\.x=Number\(object\.x\|\|0\)\+1/);
  assert.match(drawer, /copy\.z=Number\(object\.z\|\|0\)\+1/);
  assert.match(drawer, /function cloneRoomForEditor\(room,roomSet,c,r\)/);
  assert.match(drawer, /copy\.cloneOf=room\.id/);
  assert.match(drawer, /copy\.objects=roomObjects\(room\)\.map/);
  assert.match(drawer, /if\(copy\.grid\)copy\.grid=copy\.grid\.map\(row=>row\.slice\(\)\)/);
  assert.match(drawer, /if\(copy\.doors\)copy\.doors=cloneEditorState\(copy\.doors\)/);
  assert.match(drawer, /if\(copy\.doorCells\)copy\.doorCells=cloneEditorState\(copy\.doorCells\)/);
  assert.match(drawer, /if\(object\.fromRoomId===room\.id\)object\.fromRoomId=copy\.id/);
  assert.match(drawer, /if\(object\.toRoomId===room\.id\)object\.toRoomId=copy\.id/);
});

test('version storage keeps rollback data and caps saved versions', () => {
  assert.match(storage, /if\(previousJSON&&previousJSON!==nextJSON\)localStorage\.setItem\(BACKUP_KEY,previousJSON\)/);
  assert.match(storage, /versions\.unshift\(\{id:'v-'\+Date\.now\(\)/);
  assert.match(storage, /localStorage\.setItem\(VERSIONS_KEY,JSON\.stringify\(versions\.slice\(0,20\)\)\)/);
  assert.match(storage, /state=cloneEditorState\(version\.map\);renderEditorState\(\)/);
  assert.match(storage, /state=restored;renderEditorState\(\)/);
});

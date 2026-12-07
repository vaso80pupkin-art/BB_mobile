const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');

const source=fs.readFileSync(path.join(__dirname,'../../js/world/stage-routes.js'),'utf8');
function makeContext(layout=null,location=0){
  let nextRoom=0;
  return {
    currentLocation:location,stageBossRoutesEnabled:true,stageRouteBranch:null,stageRoutePreviousRoom:null,
    stageRouteRooms:new Set(),stageRouteExit:null,currentFloorIndex:0,hunter:{position:{x:0,z:0}},enemies:[],
    ROOM_COLS:5,ROOMS_PER_FLOOR:10,ROOM_WORLD_SIZE:54,cellSize:6,FLOOR_LEVELS:[0,17],mazeSize:9,
    stageBounds:{minX:-135,minZ:-54,maxX:135,maxZ:54},window:{BB_GENERATED_DUNGEON_LAYOUT:layout},
    roomAtWorldPosition(){return nextRoom;},setRoom(room){nextRoom=room;}
  };
}
function runRouteTest(context){vm.createContext(context);vm.runInContext(source,context);return context;}
function plain(value){return JSON.parse(JSON.stringify(value));}

{
  const context=runRouteTest(makeContext());
  assert.equal(context.classifyStageRouteTransition({floor:1,room:8},{floor:1,room:9},new Set()),'short');
  assert.equal(context.classifyStageRouteTransition({floor:1,room:7},{floor:1,room:8},new Set(['0:5'])),'safe');
  assert.equal(context.classifyStageRouteTransition({floor:1,room:7},{floor:1,room:8},new Set()),null);
}

{
  const context=runRouteTest(makeContext());
  let selected=null;
  context.activateStageBossArena=(branch,arena)=>{selected={branch,arena:plain(arena)};context.stageRouteBranch=branch;};
  context.stageRoutePreviousRoom={floor:1,room:8};context.setRoom(9);context.currentFloorIndex=1;
  context.recordStageRouteRoom();
  assert.deepEqual(selected,{branch:'short',arena:{floor:1,room:9}});
}

{
  const context=runRouteTest(makeContext());
  let selected=null;
  context.activateStageBossArena=(branch,arena)=>{selected={branch,arena:plain(arena)};context.stageRouteBranch=branch;};
  context.stageRoutePreviousRoom={floor:1,room:7};context.stageRouteRooms=new Set(['0:5']);
  context.setRoom(8);context.currentFloorIndex=1;
  context.recordStageRouteRoom();
  assert.deepEqual(selected,{branch:'safe',arena:{floor:1,room:8}});
}

{
  const layout={shortcuts:[
    {floor:0,rooms:[4,9]},{floor:1,rooms:[2,7]}
  ]};
  const context=runRouteTest(makeContext(layout,3));
  const candidates=plain(context.getStageBossArenaCandidates(3));
  assert(candidates.some(item=>item.floor===0&&item.room===9));
  assert(candidates.some(item=>item.floor===1&&item.room===7));
  assert(!candidates.some(item=>item.floor===0&&item.room===4));
  context.enemies=[];
  context.activateStageBossArena=(branch,arena)=>{context.selected={branch,arena:plain(arena)};};
  context.markStageShortcutRoute({floorIndex:1,routeRooms:[2,7]});
  assert.deepEqual(context.selected,{branch:'secret',arena:{floor:1,room:7}});
}

{
  const grid=()=>Array.from({length:9},()=>Array(9).fill(1));
  const globalGrid=()=>Array.from({length:18},()=>Array(45).fill(1));
  const layout={layers:[{grid:globalGrid()},{grid:globalGrid()}],rooms:[0,1].map(()=>Array.from({length:10},()=>({grid:grid()}))),shortcuts:[{floor:0,rooms:[4,9]},{floor:1,rooms:[2,7]}]};
  const context=runRouteTest(makeContext(layout,3));
  const local=grid();
  context.carveStageBossArenaGrid(local,1,9);
  assert.equal(local[4][4],0);
  assert.equal(local[1][1],1);
  assert.equal(layout.layers[1].grid[13][40],0);
  assert.equal(layout.rooms[1][9].grid[4][4],0);
  context.stageBossRoutesEnabled=false;
  const disabled=grid();
  context.carveStageBossArenaGrid(disabled,1,8);
  assert.equal(disabled[4][4],1);
}

console.log('stage-routes: 5 test groups passed');

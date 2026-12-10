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
        const entranceGrid=['111111111','100011111','100000001','111011101','111010101','111010101','100000101','101110101','111111101'];
        for(let y=0;y<mazeSize;y++)for(let x=0;x<mazeSize;x++)grid[y][x]=entranceGrid[y][x]==='1'?1:0;
        grid[2][8]=0;grid[8][6]=0;
      }
      if(floorIndex===1 && roomIndex===ROOMS_PER_FLOOR-1){
        const mid=Math.floor(mazeSize/2);
        for(let y=mid-2;y<=mid+2;y++) for(let x=mid-2;x<=mid+2;x++) grid[y][x]=0;
        for(let y=mid-1;y<=mid+1;y++) for(let x=0;x<=mid;x++) grid[y][x]=0;
        if(locationIndex===1)for(let y=mid;y<mazeSize;y++)grid[y][mid]=0;
      }
    }
    carveStageBossArenaGrid(grid,floorIndex,roomIndex);
    const roomX=ox+col*ROOM_WORLD_SIZE,roomZ=oz+row*ROOM_WORLD_SIZE;
    const bounds={minX:roomX,minZ:roomZ,maxX:roomX+ROOM_WORLD_SIZE,maxZ:roomZ+ROOM_WORLD_SIZE};
    const boxes=[],wallHeight=10.5,wallThickness=0.72;
    const blocked=(x,y)=>{
      if(x>=0&&y>=0&&x<mazeSize&&y<mazeSize)return grid[y][x]===1;
      if(!globalGrid)return false;
      const gx=col*mazeSize+x,gz=row*mazeSize+y;
      return gx<0||gz<0||gx>=globalGrid[0].length||gz>=globalGrid.length||globalGrid[gz][gx]===1;
    };
    const addSegment=(minX,maxX,minZ,maxZ,height=wallHeight)=>boxes.push({minX,maxX,minZ,maxZ,minY:floorY,maxY:floorY+height,cx:(minX+maxX)/2,cy:floorY+height/2,cz:(minZ+maxZ)/2,w:maxX-minX,h:height,d:maxZ-minZ,floorY});
    for(let y=0;y<mazeSize;y++) for(let x=0;x<mazeSize;x++) if(grid[y][x]===0){
      const wx=roomX+x*cellSize+cellSize/2,wz=roomZ+y*cellSize+cellSize/2;
      const isBridge=floorIndex===1&&bridgeCells.has(`${col*mazeSize+x}:${row*mazeSize+y}`);
      if(!isBridge){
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
        }
      }
    }
    addRoomWallBatch(boxes,bounds,floorY,locationIndex);
    rooms.push({floorIndex,roomIndex,row,col,grid,roomX,roomZ,floorY,bounds});
  }
  return rooms;
}

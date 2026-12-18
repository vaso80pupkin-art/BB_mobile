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

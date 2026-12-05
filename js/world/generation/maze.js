function generateMaze(size,seed){
  const random=seed===undefined?Math.random:seededRandom(seed);
  const grid = [];
  for(let y=0;y<size;y++){grid[y]=[];for(let x=0;x<size;x++)grid[y][x]=1;}
  function carve(x,y){
    grid[y][x] = 0;
    const dirs = [[0,-2],[0,2],[-2,0],[2,0]];
    for(let i=dirs.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[dirs[i],dirs[j]]=[dirs[j],dirs[i]];}
    for(const [dx,dy] of dirs){
      const nx = x+dx, ny = y+dy;
      if(nx>0&&nx<size-1&&ny>0&&ny<size-1&&grid[ny][nx]===1){
        grid[y+dy/2][x+dx/2]=0; carve(nx,ny);
      }
    }
  }
  carve(1,1);
  for(let i=0;i<size*6;i++){
    const x = 1+Math.floor(random()*(size-2));
    const y = 1+Math.floor(random()*(size-2));
    if(grid[y][x]===1){
      const n = [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([nx,ny])=>nx>0&&nx<size-1&&ny>0&&ny<size-1&&grid[ny][nx]===0);
      if(n.length>=2) grid[y][x]=0;
    }
  }
  return grid;
}

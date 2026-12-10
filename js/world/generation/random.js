function seededRandom(seed){
  let state=(seed>>>0)||1;
  return ()=>{state=(state*1664525+1013904223)>>>0; return state/4294967296;};
}

function carveMazeRoute(grid,edge){
  const last=grid.length-1,mid=Math.floor(last/2),open=(x,y)=>{grid[y][x]=0;};
  if(edge==='west'||edge==='east'){
    const x=edge==='west'?0:last,doorRow=Math.max(1,mid-2),innerX=edge==='west'?mid-1:mid+1;
    for(let xx=Math.min(x,innerX);xx<=Math.max(x,innerX);xx++)open(xx,doorRow);
    for(let yy=doorRow;yy<=mid;yy++)open(innerX,yy);
  } else {
    const y=edge==='north'?0:last,doorCol=Math.min(last-1,mid+2),innerY=edge==='north'?mid-1:mid+1;
    for(let yy=Math.min(y,innerY);yy<=Math.max(y,innerY);yy++)open(doorCol,yy);
    for(let xx=doorCol;xx>=mid;xx--)open(xx,innerY);
  }
}

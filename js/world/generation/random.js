function seededRandom(seed){
  let state=(seed>>>0)||1;
  return ()=>{state=(state*1664525+1013904223)>>>0; return state/4294967296;};
}

function carveMazeRoute(grid,edge){
  const last=grid.length-1,mid=Math.floor(last/2),open=(x,y)=>{grid[y][x]=0;};
  if(edge==='west'||edge==='east'){
    const x=edge==='west'?0:last;
    for(let xx=Math.min(x,mid);xx<=Math.max(x,mid);xx++) open(xx,mid);
  } else {
    const y=edge==='north'?0:last;
    for(let yy=Math.min(y,mid);yy<=Math.max(y,mid);yy++) open(mid,yy);
  }
}


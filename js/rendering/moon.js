function createMoonTexture(){
  const canvas=document.createElement('canvas'); canvas.width=1024; canvas.height=512;
  const ctx=canvas.getContext('2d');
  const base=ctx.createLinearGradient(0,0,1024,512);
  base.addColorStop(0,'#aeb9c8'); base.addColorStop(0.48,'#e0e5e9'); base.addColorStop(1,'#929eaf');
  ctx.fillStyle=base; ctx.fillRect(0,0,1024,512);
  let seed=918273;
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0; return seed/4294967296;};
  for(let i=0;i<5200;i++){
    const x=rand()*1024,y=rand()*512,r=.35+rand()*2.2;
    ctx.fillStyle=rand()>.52?'rgba(49,60,76,0.075)':'rgba(255,255,255,0.11)';
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  }
  for(let i=0;i<74;i++){
    const x=rand()*1024,y=34+rand()*444,r=4+Math.pow(rand(),1.7)*29,shade=80+Math.floor(rand()*42);
    const crater=ctx.createRadialGradient(x-r*.2,y-r*.22,r*.06,x,y,r);
    crater.addColorStop(0,`rgba(${shade-14},${shade-7},${shade+5},0.36)`);
    crater.addColorStop(.66,`rgba(${shade},${shade+7},${shade+17},0.25)`);
    crater.addColorStop(.82,'rgba(247,249,251,0.38)'); crater.addColorStop(1,'rgba(62,72,88,0.26)');
    ctx.fillStyle=crater; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(245,248,252,0.28)'; ctx.lineWidth=Math.max(1,r*.055);
    ctx.beginPath(); ctx.arc(x-r*.05,y-r*.05,r*.78,Math.PI*1.03,Math.PI*1.84); ctx.stroke();
  }
  const texture=new THREE.CanvasTexture(canvas);
  if(THREE.sRGBEncoding!==undefined) texture.encoding=THREE.sRGBEncoding;
  return texture;
}

function createMoonGlowTexture(){
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  const glow=ctx.createRadialGradient(128,128,16,128,128,128);
  glow.addColorStop(0,'rgba(215,229,248,0.55)'); glow.addColorStop(.22,'rgba(190,210,240,0.28)');
  glow.addColorStop(.55,'rgba(150,180,220,0.09)'); glow.addColorStop(1,'rgba(120,155,205,0)');
  ctx.fillStyle=glow; ctx.fillRect(0,0,256,256);
  const texture=new THREE.CanvasTexture(canvas);
  if(THREE.sRGBEncoding!==undefined) texture.encoding=THREE.sRGBEncoding;
  return texture;
}


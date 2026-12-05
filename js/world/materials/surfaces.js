function createSurfaceTextures(){
  if(surfaceTextures) return surfaceTextures;
  const makeSurfaceSet=kind=>{
    const size=256,wall=kind==='wall',stoneW=wall?64:32,stoneH=32;
    const albedoCanvas=document.createElement('canvas'),heightCanvas=document.createElement('canvas'),roughnessCanvas=document.createElement('canvas');
    [albedoCanvas,heightCanvas,roughnessCanvas].forEach(canvas=>{canvas.width=canvas.height=size;});
    const albedo=albedoCanvas.getContext('2d'),height=heightCanvas.getContext('2d'),roughness=roughnessCanvas.getContext('2d');
    albedo.fillStyle=wall?'#202024':'#1d2023';albedo.fillRect(0,0,size,size);
    height.fillStyle='#454545';height.fillRect(0,0,size,size);
    roughness.fillStyle='#eeeeee';roughness.fillRect(0,0,size,size);
    let seed=wall?0x48a17d:0x91c63b;
    const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    for(let row=0;row<8;row++){
      const offset=row%2?stoneW/2:0;
      for(let x=-stoneW;x<size+stoneW;x+=stoneW){
        const sx=x+offset,inset=wall?3:2,sw=stoneW-inset*2,sh=stoneH-inset*2,shade=Math.floor(random()*18);
        const base=wall?42+shade:46+shade,tint=wall?[base,base-2,base+2]:[base,base+1,base+2];
        const stone=albedo.createLinearGradient(sx+inset,row*stoneH+inset,sx+stoneW-inset,row*stoneH+stoneH-inset);
        stone.addColorStop(0,`rgb(${tint[0]+11},${tint[1]+10},${tint[2]+12})`);
        stone.addColorStop(0.48,`rgb(${tint[0]},${tint[1]},${tint[2]})`);
        stone.addColorStop(1,`rgb(${tint[0]-8},${tint[1]-7},${tint[2]-6})`);
        albedo.fillStyle=stone;albedo.fillRect(sx+inset,row*stoneH+inset,sw,sh);
        const relief=157+shade;
        const bevel=height.createLinearGradient(sx+inset,row*stoneH+inset,sx+stoneW-inset,row*stoneH+stoneH-inset);
        bevel.addColorStop(0,`rgb(${Math.min(220,relief+34)},${Math.min(220,relief+34)},${Math.min(220,relief+34)})`);
        bevel.addColorStop(0.18,`rgb(${relief},${relief},${relief})`);
        bevel.addColorStop(1,`rgb(${relief-45},${relief-45},${relief-45})`);
        height.fillStyle=bevel;height.fillRect(sx+inset,row*stoneH+inset,sw,sh);
        const rough=194+Math.floor(random()*50);roughness.fillStyle=`rgb(${rough},${rough},${rough})`;roughness.fillRect(sx+inset,row*stoneH+inset,sw,sh);
        albedo.strokeStyle='rgba(115,109,102,.28)';albedo.lineWidth=1;albedo.strokeRect(sx+inset+0.5,row*stoneH+inset+0.5,sw-1,sh-1);
        height.strokeStyle='rgba(76,76,76,.92)';height.lineWidth=1;height.strokeRect(sx+inset+0.5,row*stoneH+inset+0.5,sw-1,sh-1);
        for(let pit=0;pit<7;pit++){
          const px=sx+inset+3+random()*Math.max(1,sw-6),py=row*stoneH+inset+3+random()*Math.max(1,sh-6),pitSize=1+random()*2.5;
          albedo.fillStyle='rgba(4,5,7,.3)';albedo.fillRect(px,py,pitSize,pitSize);
          height.fillStyle='rgba(45,45,45,.78)';height.fillRect(px,py,pitSize,pitSize);
          roughness.fillStyle='rgba(255,255,255,.9)';roughness.fillRect(px,py,pitSize,pitSize);
        }
      }
    }
    const heightPixels=height.getImageData(0,0,size,size).data,normalCanvas=document.createElement('canvas');
    normalCanvas.width=normalCanvas.height=size;
    const normalContext=normalCanvas.getContext('2d'),normalPixels=normalContext.createImageData(size,size),strength=wall?1.25:1.7;
    const sample=(x,y)=>heightPixels[((Math.max(0,Math.min(size-1,y))*size)+Math.max(0,Math.min(size-1,x)))*4]/255;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const dx=(sample(x+1,y)-sample(x-1,y))*strength,dy=(sample(x,y+1)-sample(x,y-1))*strength;
      let nx=-dx,ny=-dy,nz=1;const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=inv;ny*=inv;nz*=inv;
      const index=(y*size+x)*4;normalPixels.data[index]=Math.round((nx*0.5+0.5)*255);normalPixels.data[index+1]=Math.round((ny*0.5+0.5)*255);normalPixels.data[index+2]=Math.round((nz*0.5+0.5)*255);normalPixels.data[index+3]=255;
    }
    normalContext.putImageData(normalPixels,0,0);
    const makeTexture=(canvas,isColor=false)=>{
      const texture=new THREE.CanvasTexture(canvas);texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
      texture.anisotropy=renderer?Math.min(getGraphicsProfile().anisotropy,renderer.capabilities.getMaxAnisotropy()):1;
      if(isColor&&THREE.sRGBEncoding!==undefined)texture.encoding=THREE.sRGBEncoding;
      return texture;
    };
    return {map:makeTexture(albedoCanvas,true),bumpMap:makeTexture(heightCanvas),normalMap:makeTexture(normalCanvas),roughnessMap:makeTexture(roughnessCanvas)};
  };
  const wall=makeSurfaceSet('wall'),floor=makeSurfaceSet('floor');
  surfaceTextures={wall:wall.map,wallBump:wall.bumpMap,wallNormal:wall.normalMap,wallRoughness:wall.roughnessMap,
    floor:floor.map,floorBump:floor.bumpMap,floorNormal:floor.normalMap,floorRoughness:floor.roughnessMap};
  return surfaceTextures;
}

let cathedralPbrTextureSets=null;
let cathedralPbrMaterials=null;
function createCathedralPbrTextureSet(kind){
  const size=512,isWall=kind==='wall';
  const canvases=Array.from({length:4},()=>document.createElement('canvas'));
  canvases.forEach(canvas=>{canvas.width=canvas.height=size;});
  const [albedoCanvas,heightCanvas,roughnessCanvas,metalnessCanvas]=canvases;
  const [albedo,height,roughness,metalness]=canvases.map(canvas=>canvas.getContext('2d'));
  albedo.fillStyle=isWall?'#181a20':'#25252c';albedo.fillRect(0,0,size,size);
  height.fillStyle='#808080';height.fillRect(0,0,size,size);
  roughness.fillStyle=isWall?'#d9d9d9':'#808080';roughness.fillRect(0,0,size,size);
  metalness.fillStyle='#000000';metalness.fillRect(0,0,size,size);
  const cellW=128,cellH=isWall?64:128,rows=size/cellH;
  const seed=isWall?0x74a91d:0x3c8f25;
  const randomForCell=(column,row)=>{
    const wrappedColumn=((column%4)+4)%4,wrappedRow=((row%rows)+rows)%rows;
    let state=(seed^Math.imul(wrappedColumn+1,0x45d9f3b)^Math.imul(wrappedRow+1,0x119de1f3))>>>0;
    return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  };
  for(let row=0;row<rows;row++){
    const offset=isWall&&row%2?cellW/2:0;
    for(let x=-cellW;x<size+cellW;x+=cellW){
      const localRandom=randomForCell(Math.round(x/cellW),row),sx=x+offset,sy=row*cellH,gap=isWall?4:7,inset=gap/2;
      const shade=Math.floor(localRandom()*15),x0=sx+inset,y0=sy+inset,w=cellW-gap,h=cellH-gap;
      const palette=isWall?[35+shade,34+shade,40+shade]:((Math.floor((x+128)/cellW)+row)%4===0?[63+shade,44+shade,52+shade]:[51+shade,53+shade,61+shade]);
      const stone=albedo.createLinearGradient(x0,y0,x0+w,y0+h);
      stone.addColorStop(0,`rgb(${palette[0]+12},${palette[1]+11},${palette[2]+12})`);
      stone.addColorStop(.5,`rgb(${palette[0]},${palette[1]},${palette[2]})`);
      stone.addColorStop(1,`rgb(${Math.max(0,palette[0]-10)},${Math.max(0,palette[1]-10)},${Math.max(0,palette[2]-9)})`);
      albedo.fillStyle=stone;albedo.fillRect(x0,y0,w,h);
      const relief=150+shade;
      const bevel=height.createLinearGradient(x0,y0,x0+w,y0+h);
      bevel.addColorStop(0,`rgb(${Math.min(225,relief+45)},${Math.min(225,relief+45)},${Math.min(225,relief+45)})`);
      bevel.addColorStop(.16,`rgb(${relief},${relief},${relief})`);
      bevel.addColorStop(1,`rgb(${relief-42},${relief-42},${relief-42})`);
      height.fillStyle=bevel;height.fillRect(x0,y0,w,h);
      const roughValue=isWall?217+Math.floor(localRandom()*18):122+Math.floor(localRandom()*20);
      roughness.fillStyle=`rgb(${roughValue},${roughValue},${roughValue})`;roughness.fillRect(x0,y0,w,h);
      albedo.strokeStyle=isWall?'rgba(7,8,11,.82)':'rgba(9,9,13,.9)';albedo.lineWidth=gap;albedo.strokeRect(sx+inset,sy+inset,w,h);
      height.strokeStyle='rgba(62,62,62,.95)';height.lineWidth=2;height.strokeRect(x0+.5,y0+.5,w-1,h-1);
      const pits=isWall?12:20;
      for(let i=0;i<pits;i++){
        const px=x0+4+localRandom()*Math.max(1,w-8),py=y0+4+localRandom()*Math.max(1,h-8),r=.7+localRandom()*2.2;
        albedo.fillStyle=localRandom()<.55?'rgba(5,6,8,.32)':'rgba(153,146,137,.12)';albedo.fillRect(px,py,r*1.7,r);
        height.fillStyle='rgba(48,48,48,.7)';height.fillRect(px,py,r*1.7,r);
      }
      if(!isWall){
        albedo.strokeStyle='rgba(151,111,55,.72)';albedo.lineWidth=2;albedo.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
        albedo.strokeStyle='rgba(207,164,92,.35)';albedo.lineWidth=1;albedo.strokeRect(sx+15.5,sy+15.5,cellW-31,cellH-31);
        height.strokeStyle='rgba(205,205,205,.95)';height.lineWidth=2;height.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
        roughness.strokeStyle='rgb(102,102,102)';roughness.lineWidth=2;roughness.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
        metalness.strokeStyle='rgb(210,210,210)';metalness.lineWidth=2;metalness.strokeRect(sx+10.5,sy+10.5,cellW-21,cellH-21);
      }
    }
  }
  const drawGear=(cx,cy,r)=>{
    const trace=ctx=>{
      ctx.beginPath();
      for(let i=0;i<48;i++){
        const angle=i/48*Math.PI*2,phase=i%4,rad=r*(phase===1||phase===2?1.12:1);
        const px=cx+Math.cos(angle)*rad,py=cy+Math.sin(angle)*rad;
        if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.closePath();
    };
    trace(albedo);
    const bronze=albedo.createRadialGradient(cx-r*.4,cy-r*.45,r*.08,cx,cy,r*1.12);
    bronze.addColorStop(0,'#c2a06a');bronze.addColorStop(.35,'#907047');bronze.addColorStop(1,'#473421');
    albedo.fillStyle=bronze;albedo.fill();albedo.strokeStyle='#d0ad72';albedo.lineWidth=2;albedo.stroke();
    trace(height);height.fillStyle='#e1e1e1';height.fill();height.strokeStyle='#a6a6a6';height.lineWidth=2;height.stroke();
    trace(roughness);roughness.fillStyle='rgb(102,102,102)';roughness.fill();
    trace(metalness);metalness.fillStyle='rgb(220,220,220)';metalness.fill();
    for(let spoke=0;spoke<8;spoke++){
      const angle=spoke*Math.PI/4,x1=cx+Math.cos(angle)*r*.38,y1=cy+Math.sin(angle)*r*.38,x2=cx+Math.cos(angle)*r*.86,y2=cy+Math.sin(angle)*r*.86;
      albedo.beginPath();albedo.moveTo(x1,y1);albedo.lineTo(x2,y2);albedo.strokeStyle='#d2b17a';albedo.lineWidth=3;albedo.stroke();
      height.beginPath();height.moveTo(x1,y1);height.lineTo(x2,y2);height.strokeStyle='#e8e8e8';height.lineWidth=3;height.stroke();
      roughness.beginPath();roughness.moveTo(x1,y1);roughness.lineTo(x2,y2);roughness.strokeStyle='rgb(102,102,102)';roughness.lineWidth=3;roughness.stroke();
      metalness.beginPath();metalness.moveTo(x1,y1);metalness.lineTo(x2,y2);metalness.strokeStyle='rgb(220,220,220)';metalness.lineWidth=3;metalness.stroke();
    }
    [albedo,height,roughness,metalness].forEach(ctx=>{ctx.beginPath();ctx.arc(cx,cy,r*.27,0,Math.PI*2);});
    albedo.beginPath();albedo.arc(cx,cy,r*.27,0,Math.PI*2);albedo.fillStyle='#282321';albedo.fill();
    height.beginPath();height.arc(cx,cy,r*.27,0,Math.PI*2);height.fillStyle='#777777';height.fill();
    roughness.beginPath();roughness.arc(cx,cy,r*.27,0,Math.PI*2);roughness.fillStyle='rgb(217,217,217)';roughness.fill();
    metalness.beginPath();metalness.arc(cx,cy,r*.27,0,Math.PI*2);metalness.fillStyle='#000000';metalness.fill();
    albedo.beginPath();albedo.arc(cx,cy,r*.11,0,Math.PI*2);albedo.fillStyle='#b58c52';albedo.fill();
    height.beginPath();height.arc(cx,cy,r*.11,0,Math.PI*2);height.fillStyle='#d0d0d0';height.fill();
    roughness.beginPath();roughness.arc(cx,cy,r*.11,0,Math.PI*2);roughness.fillStyle='rgb(102,102,102)';roughness.fill();
    metalness.beginPath();metalness.arc(cx,cy,r*.11,0,Math.PI*2);metalness.fillStyle='rgb(220,220,220)';metalness.fill();
  };
  [[128,128],[384,128],[128,384],[384,384]].forEach(([x,y])=>drawGear(x,y,isWall?25:28));
  const heightPixels=height.getImageData(0,0,size,size).data,normalCanvas=document.createElement('canvas');
  normalCanvas.width=normalCanvas.height=size;
  const normalContext=normalCanvas.getContext('2d'),normalPixels=normalContext.createImageData(size,size),strength=isWall?1.05:1.2;
  const sample=(x,y)=>heightPixels[((((y+size)%size)*size)+((x+size)%size))*4]/255;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const dx=(sample(x+1,y)-sample(x-1,y))*strength,dy=(sample(x,y+1)-sample(x,y-1))*strength;
    let nx=-dx,ny=-dy,nz=1;const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=inv;ny*=inv;nz*=inv;
    const i=(y*size+x)*4;normalPixels.data[i]=Math.round((nx*.5+.5)*255);normalPixels.data[i+1]=Math.round((ny*.5+.5)*255);normalPixels.data[i+2]=Math.round((nz*.5+.5)*255);normalPixels.data[i+3]=255;
  }
  normalContext.putImageData(normalPixels,0,0);
  const makeTexture=(canvas,color=false)=>{
    const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;
    const maxAnisotropy=renderer&&renderer.capabilities?renderer.capabilities.getMaxAnisotropy():1;
    const profile=typeof getGraphicsProfile==='function'?getGraphicsProfile():null;
    texture.anisotropy=Math.max(1,Math.min(profile&&profile.anisotropy||1,maxAnisotropy||1));
    if(color&&THREE.sRGBEncoding!==undefined)texture.encoding=THREE.sRGBEncoding;
    else if(THREE.LinearEncoding!==undefined)texture.encoding=THREE.LinearEncoding;
    return texture;
  };
  return {map:makeTexture(albedoCanvas,true),normalMap:makeTexture(normalCanvas),roughnessMap:makeTexture(roughnessCanvas),metalnessMap:makeTexture(metalnessCanvas)};
}
function createCathedralPbrTextures(){
  if(!cathedralPbrTextureSets)cathedralPbrTextureSets={wall:createCathedralPbrTextureSet('wall'),floor:createCathedralPbrTextureSet('floor')};
  return cathedralPbrTextureSets;
}
function getCathedralPbrMaterials(){
  if(cathedralPbrMaterials)return cathedralPbrMaterials;
  const textures=createCathedralPbrTextures();
  const wall=new THREE.MeshStandardMaterial({color:0xffffff,map:textures.wall.map,normalMap:textures.wall.normalMap,
    normalScale:new THREE.Vector2(.58,.58),roughnessMap:textures.wall.roughnessMap,roughness:1,
    metalnessMap:textures.wall.metalnessMap,metalness:1});
  const floor=new THREE.MeshStandardMaterial({color:0xffffff,map:textures.floor.map,normalMap:textures.floor.normalMap,
    normalScale:new THREE.Vector2(.62,.62),roughnessMap:textures.floor.roughnessMap,roughness:1,
    metalnessMap:textures.floor.metalnessMap,metalness:1,side:THREE.DoubleSide});
  cathedralPbrMaterials={wall,floor};
  return cathedralPbrMaterials;
}
function releaseCathedralPbrSurfaceResources(){
  if(cathedralPbrTextureSets)Object.values(cathedralPbrTextureSets).forEach(set=>Object.values(set).forEach(texture=>texture&&texture.dispose()));
  cathedralPbrTextureSets=null;cathedralPbrMaterials=null;
}

function getLanternGlowMaterial(){
  if(lanternGlowMaterial) return lanternGlowMaterial;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(64,64,2,64,64,64);
  glow.addColorStop(0,'rgba(255,248,205,1)');
  glow.addColorStop(0.12,'rgba(255,205,112,.88)');
  glow.addColorStop(0.38,'rgba(214,111,39,.28)');
  glow.addColorStop(1,'rgba(132,45,14,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0,0,128,128);
  const texture = new THREE.CanvasTexture(canvas);
  if(THREE.sRGBEncoding !== undefined) texture.encoding = THREE.sRGBEncoding;
  lanternGlowMaterial = new THREE.SpriteMaterial({map:texture,color:0xffedc6,transparent:true,opacity:0.66,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  return lanternGlowMaterial;
}

function addCobblePatch(width,depth,cx,cz,y,ceiling=false,segmentSpacing=3,surfaceData=null){
  if(width<0.5 || depth<0.5) return;
  const surfaces=createSurfaceTextures();
  const palette=getLocationVisualPalette(currentLocation);
  const geo=new THREE.PlaneGeometry(width,depth,Math.max(1,Math.min(96,Math.ceil(width/segmentSpacing))),Math.max(1,Math.min(72,Math.ceil(depth/segmentSpacing))));
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++) pos.setZ(i,(Math.random()-0.5)*0.035);
  geo.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({
    color:ceiling?palette.ceiling:palette.floor,map:surfaces.floor,normalMap:surfaces.floorNormal,
    normalScale:new THREE.Vector2(0.52,0.52),roughnessMap:surfaces.floorRoughness,
    roughness:ceiling?0.93:0.84,metalness:ceiling?0.015:0.025,
    side:ceiling?THREE.DoubleSide:THREE.FrontSide
  });
  const floor=new THREE.Mesh(geo,mat);
  floor.rotation.x=-Math.PI/2;
  floor.position.set(cx,y,cz);
  floor.receiveShadow=true;
  floor.userData={isCeiling:ceiling,surfaceY:y,bounds:{minX:cx-width/2,maxX:cx+width/2,minZ:cz-depth/2,maxZ:cz+depth/2}};
  if(surfaceData)Object.assign(floor.userData,surfaceData);
  scene.add(floor); floorMeshes.push(floor);
}

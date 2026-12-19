let puddleWaterTexture=null;

function getPuddleWaterTexture(){
  if(puddleWaterTexture)return puddleWaterTexture;
  puddleWaterTexture=new THREE.TextureLoader().load(assetUrl(GameAssets.textures.puddleWater));
  puddleWaterTexture.wrapS=THREE.RepeatWrapping;
  puddleWaterTexture.wrapT=THREE.RepeatWrapping;
  if(typeof THREE.sRGBEncoding!=='undefined')puddleWaterTexture.encoding=THREE.sRGBEncoding;
  return puddleWaterTexture;
}

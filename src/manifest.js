// An individual export needs only one scene and one finish.
registry.filesFor=(kind,scene,theme,type)=>{
  if(kind==='loader')return Object.values(loaderFiles(scene,theme))
  if(kind==='button')return Object.values(buttonFiles(scene,theme))
  if(Object.hasOwn(instrumentScenes,kind))return Object.values(controlFiles(kind,scene,theme))
  const files=Object.values(switchFiles(type,theme))
  if(Object.hasOwn(storyArt,scene))files.push(...Object.values(storyFiles(scene,theme)))
  return files
}

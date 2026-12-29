// An individual export needs only one scene and one finish.
registry.filesFor=(kind,scene,theme,type)=>{
  if(kind==='loader')return Object.values(loaderFiles(scene,theme))
  if(kind==='button')return Object.values(buttonFiles(scene,theme))
  const prefix=theme+'-'
  const files=[prefix+(type==='rack'?'base1':'base0'),prefix+(type==='rack'?'cog0':'wood')]
  if(Object.hasOwn(storyArt,scene))files.push(...Object.values(storyFiles(scene,theme)))
  return files
}

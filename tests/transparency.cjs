// Verify what a visitor receives in embed HTML, a saved page and a hosted ZIP.
const {chromium}=require('playwright')
const path=require('node:path'), fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const root=process.env.KARAKURI_PREVIEW||path.resolve(__dirname,'..')
const report=process.env.KARAKURI_TEST_ROOT
;(async()=>{
 const {start}=await import(pathToFileURL(path.resolve(__dirname,'../tools/serve.mjs')))
 const local=await start()
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
  for(const width of [1360,390,320]){
   const c=await browser.newContext({viewport:{width,height:width>700?975:854},isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce'})
   const p=await c.newPage()
   const errors=[]
   p.setDefaultTimeout(11500)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   const params=width===320?'?lang=en&theme=walnut':'?theme=gold'
   const url=(width===390?local.url:pathToFileURL(path.join(root,'index.html')).href)+params
   await p.goto(url+'#demo=turtle&checked=1')
   const press=async loc=>width>700?loc.click():loc.tap()
   const modal=p.locator('#export'), item=p.locator('article[data-id=turtle]')
   await item.locator('karakuri-stage[data-ready]').waitFor()
   assert.equal(await item.locator('karakuri-stage').getAttribute('transparent'),null)
   const wait=async clear=>{
     await p.waitForFunction(()=>!document.getElementById('copy').disabled)
     assert.equal(await p.locator('#unpainted').getAttribute('aria-pressed'),String(clear))
     assert.equal((await p.locator('#sample').textContent()).includes(' transparent>'),clear)
     assert((await p.locator('#openDemo').getAttribute('href')).includes('background='+(clear?'clear':'painted')))
     assert.equal(await modal.evaluate(e=>e.scrollWidth>e.clientWidth),false)
     const proof=p.locator('#proof karakuri-stage[data-ready]')
     await proof.waitFor()
     assert.equal(await proof.evaluate(x=>x.transparent),clear)
   }
   await press(item.locator('.copyLink')); await wait(true)
   if(report)await p.screenshot({path:path.join(report,'dialog-'+width+'.png')})
   await press(p.locator('#painted')); await wait(false)
   assert.equal(await p.locator('#advanced').evaluate(e=>e.open),false)
   await press(p.locator('#advancedTitle'))
   await press(p.locator('#hosted'))
   await press(p.locator('#unpainted')); await wait(true)
   assert.equal(await p.locator('#hosted').getAttribute('aria-pressed'),'true')
   await p.locator('#seconds').fill('2.3')
   // Rapid changes must never let a previous bundle win a fetch race.
   await p.evaluate(()=>{for(const id of ['painted','unpainted','painted','unpainted'])document.getElementById(id).click()})
   await wait(true)
   const demo=await p.locator('#openDemo').getAttribute('href')
   assert(demo.includes('duration=2300'))
   const tab=await c.newPage()
   const backgrounds=[]
   tab.on('request',r=>{if(r.url().includes('/assets/backdrop-turtle.webp'))backgrounds.push(r.url())})
   await tab.goto(demo)
   await tab.locator('karakuri-stage[transparent][data-ready]').waitFor()
   assert.equal(await tab.locator('karakuri-stage').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)')
   if(report)await tab.screenshot({path:path.join(report,'solo-'+width+'.png')})
   const live=tab.locator('karakuri-stage')
   assert.deepEqual(backgrounds,[])
   await live.evaluate(stage=>{stage.transparent=false})
   await tab.locator('karakuri-stage:not([transparent])[data-ready]').waitFor()
   assert.equal(backgrounds.length,1)
   assert.equal(await live.evaluate(stage=>!!stage.shadowRoot.querySelector('div')),true)
   await live.evaluate(stage=>{stage.transparent=true;stage.transparent=false;stage.transparent=true})
   await tab.locator('karakuri-stage[transparent][data-ready]').waitFor()
   assert.equal(await live.evaluate(stage=>!!stage.shadowRoot.querySelector('div')),false)
   assert.equal(await live.locator('karakuri-switch').evaluate(el=>el.checked),true)
   await tab.close()
   if(width===1360){
    for(const bg of ['clear','painted']){
     await press(p.locator(bg==='clear'?'#unpainted':'#painted')); await wait(bg==='clear')
     for(const format of ['hosted','portable']){
      await press(p.locator('#'+format))
      const pending=p.waitForEvent('download')
      await press(p.locator('#save'))
      const file=await pending
      const buffer=fs.readFileSync(await file.path())
      const clear=bg==='clear'
      assert.equal(buffer.includes('<karakuri-stage scene="turtle" transparent>'),clear)
      assert.equal(buffer.includes(format==='hosted'?'assets/backdrop-turtle.webp':'"backdrop-turtle":"data:image/webp'),!clear)
      if(report)await file.saveAs(path.join(report,bg+'-'+file.suggestedFilename()))
     }
    }
   }
   await press(p.locator('#export .close'))
   await p.goto(url+'#demo=rack')
   await press(p.locator('article .copyLink'))
   assert.equal(await p.locator('#scenery').isVisible(),true)
   assert.equal(await p.locator('#unpainted').getAttribute('aria-pressed'),'true')
   assert.equal(await modal.locator('#proof > karakuri-switch').count(),1)
   await press(p.locator('#painted'))
   assert.equal(await modal.locator('#proof > div > karakuri-switch').count(),1)
   assert.match(await p.locator('#openDemo').getAttribute('href'),/background=painted/)
   assert.deepEqual(errors,[])
   console.log(width,'UI, ZIP options, background selection and preview link OK')
   await c.close()
  }
  const c=await browser.newContext({offline:true,reducedMotion:'reduce'})
  const page=await c.newPage(),unexpected=[]
  page.on('request',r=>{if(r.frame().parentFrame()&&!r.url().startsWith('data:'))unexpected.push(r.url().slice(0,120))})
  await page.goto(pathToFileURL(path.join(root,'index.html')).href)
  const results=await page.evaluate(async()=>{
   const rows=[]
   const entries=window.KarakuriCatalogue(ja=>ja).items.filter(e=>e.kind==='switch'&&e.scene)
   // A page may include several independently copied snippets. Keep the
   // option local to each stage even though the asset registry is shared.
   const scene=entries.find(e=>e.id==='turtle')
   const pair=[]
   for(const backdrop of [false,true]){
     const one=await KarakuriExport.prepare(scene,'gold',scene.label(),'ja',{backdrop})
     one.customize(scene.label(),{checked:true})
     pair.push(one.inline)
   }
   for(const snippets of [pair,pair.slice().reverse()]){
     const f=document.createElement('iframe')
     const loaded=new Promise(resolve=>f.onload=resolve)
     f.srcdoc='<!doctype html><body>'+snippets.join('\n')
     document.body.append(f)
     await loaded
     const stages=[...f.contentDocument.querySelectorAll('karakuri-stage')]
     const start=performance.now()
     while(stages.some(s=>!s.hasAttribute('data-ready'))){
       if(performance.now()-start>8000)throw Error('combined snippets')
       await new Promise(resolve=>setTimeout(resolve,20))
     }
     if(stages.length!==2||stages[0].transparent===stages[1].transparent)throw Error('combined states')
     for(const stage of stages){
       if(stage.transparent===!!stage.shadowRoot.querySelector('div'))throw Error('combined backgrounds')
     }
     f.remove()
   }
   for(const item of entries){
    const sizes={}
    for(const backdrop of [false,true]){
     const b=await KarakuriExport.prepare(item,'gold',item.label(),'ja',{backdrop})
     b.customize(item.label(),{checked:true})
     if(b.inline.includes('"backdrop-'+item.scene+'":"data:image/webp')!==backdrop)throw Error(item.id+' wrong resources')
     const f=document.createElement('iframe')
     f.width=413; f.height=420
     const ready=new Promise(resolve=>f.onload=resolve)
     f.srcdoc='<!doctype html><body style="background:linear-gradient(120deg,#fff,#345);margin:0">'+b.inline+'</body>'
     document.body.append(f)
     await ready
     const stage=f.contentDocument.querySelector('karakuri-stage')
     const start=performance.now()
     while(!stage.hasAttribute('data-ready')){
      if(performance.now()-start>8000||stage.hasAttribute('data-error'))throw Error(item.id+' initialization')
      await new Promise(resolve=>setTimeout(resolve,20))
     }
     if(!!stage.shadowRoot.querySelector('div')!==backdrop||stage.transparent===backdrop)throw Error(item.id+' stage')
     if(!backdrop){
      for(const canvas of stage.shadowRoot.querySelectorAll('canvas')){
       const g=canvas.getContext('2d')
       if(g.getImageData(0,0,canvas.width,8).data.some((v,i)=>i%4===3&&v>18))throw Error(item.id+' top spill')
       if(g.getImageData(0,canvas.height-32,canvas.width,32).data.some((v,i)=>i%4===3&&v>0))throw Error(item.id+' transparent padding')
      }
     }
     const toggle=stage.querySelector('karakuri-switch')
     toggle.click()
     if(toggle.checked||toggle.progress!==0)throw Error(item.id+' toggle')
     for(const canvas of stage.shadowRoot.querySelectorAll('canvas')){
      if(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(x=>x!==0))throw Error(item.id+' off state')
     }
     f.remove()
     sizes[backdrop?'painted':'clear']=b.payload
    }
    if(sizes.clear>=sizes.painted)throw Error(item.id+' payload')
    rows.push({id:item.id,...sizes})
   }
   return rows
  })
  assert.equal(results.length,26)
  assert.deepEqual(unexpected,[])
  if(report)fs.writeFileSync(path.join(report,'scenery-sizes.json'),JSON.stringify(results,null,2))
  console.log('Offline:',results.length,'scenes, both backgrounds, no requests.')
  await c.close()
 }finally{
  await browser.close()
  local.server.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})

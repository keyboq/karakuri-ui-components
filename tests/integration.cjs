// Real downloads, their contents and a local integration example.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const path=require('node:path')
const root=process.env.KARAKURI_PREVIEW || path.resolve(__dirname,'../preview/products/karakuri-ui')
const errors=[]
async function example(browser,width){
  const page=await browser.newPage({viewport:{width,height:850},isMobile:width<600,hasTouch:width<600})
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(6500)
  await page.goto(pathToFileURL(path.join(root,'index.html')).href+(width===390?'?lang=en':''))
  await page.locator('#how').click()
  await page.locator('#guide a[href^="examples/"]').click()
  await page.waitForFunction(()=>document.querySelectorAll('[data-ready]').length===2)
  await page.evaluate(()=>{
    window.ticks=[]
    const bar=document.querySelector('#meter')
    new MutationObserver(()=>window.ticks.push(bar.value)).observe(bar,{attributes:true,attributeFilter:['value']})
  })
  await page.getByRole('switch').press('Space')
  assert(await page.locator('body.dark').count())
  if(width<600) await page.locator('#load button').tap()
  else await page.locator('#load button').press('Enter')
  await page.waitForFunction(()=>document.querySelector('#meter').value===15)
  await page.waitForFunction(()=>document.querySelector('#meter').end===1)
  assert.equal(await page.locator('figure img').count(),15)
  assert.deepEqual(await page.evaluate(()=>window.ticks.filter(n=>n>0)),Array.from({length:15},(_,i)=>i+1))
  assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'),'15')
  assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuemax'),'15')
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(process.env.KARAKURI_TEST_ROOT)await page.screenshot({path:path.join(process.env.KARAKURI_TEST_ROOT,'connected-'+width+'.png'),fullPage:true})
  await page.getByRole('switch').click()
  assert.equal(await page.locator('body.dark').count(),0)
  await page.close()
  console.log('Connected example:',width,'15/15 actual jobs, night mode, keyboard/touch OK')
}
async function checkFolder(browser,folder){
  const page=await browser.newPage({viewport:{width:375,height:850}})
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{
    if(!r.url().startsWith('data:')&&!r.url().startsWith(pathToFileURL(folder+path.sep).href))errors.push(r.url().slice(0,80))
  })
  for(const kind of ['loader','button','switch']){
    for(const file of [kind+'-standalone.html',kind+'/index.html']){
      await page.goto(pathToFileURL(path.join(folder,file)).href)
      await page.waitForFunction(()=>document.querySelector('[data-ready]'))
      assert(!await page.locator('[data-error]').count())
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      if(kind==='loader'){
        const bar=page.getByRole('progressbar')
        assert.equal(await bar.getAttribute('aria-valuenow'),null)
        await page.locator('karakuri-loader').evaluate(l=>l.value=55)
        assert.equal(await bar.getAttribute('aria-valuenow'),'55')
      }
      if(kind==='switch'){
        const sw=page.getByRole('switch')
        await sw.click()
        await page.waitForFunction(()=>document.querySelector('karakuri-switch').progress===1)
      }
      if(kind==='button')await page.getByRole('button').click()
    }
  }
  console.log('Downloads: three extracted ZIPs + three self-contained files OK')
  await page.close()
}
async function fallback(browser){
  const page=await browser.newPage({viewport:{width:320,height:640},reducedMotion:'reduce'})
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(6000)
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:null})
    document.execCommand=()=>false
  })
  await page.goto(pathToFileURL(path.join(root,'index.html')).href+'?theme=maple&kind=button')
  await page.locator('.copyLink').last().click()
  await page.locator('#customLabel').fill('A & "B" <order>')
  await page.locator('#copy').click()
  const selected=await page.locator('#fallback').evaluate(e=>[e.value.length,e.selectionEnd-e.selectionStart,e.value.slice(-135)])
  assert(selected[0]===selected[1] && selected[0]>10000)
  assert(selected[2].includes('A &amp; &quot;B&quot; &lt;order&gt;'))
  assert(await page.locator('#export').evaluate(el=>el.scrollWidth===el.clientWidth))
  await page.close()
  console.log('Clipboard-denied manual fallback and escaped labels OK')
}
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
  try{
    for(const width of [1360,390])await example(browser,width)
    await fallback(browser)
    if(process.argv[2])await checkFolder(browser,path.resolve(process.argv[2]))
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

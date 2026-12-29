// Optional integration suite: make Playwright resolvable to Node and set BROWSER_CHANNEL if needed.
const {chromium}=require('playwright')
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const http=require('node:http')
const assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const file=pathToFileURL(path.join(root,'index.html')).href
const themes=['gold','silver','copper','maple','walnut']
const folder=fs.mkdtempSync(path.join(process.env.KARAKURI_TEST_ROOT||os.tmpdir(),'karakuri-test-'))
const errors=[]
function watch(page){
  page.setDefaultTimeout(8000)
  page.on('pageerror',e=>errors.push(e.message+' at '+e.stack?.slice(0,140)))
  page.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))errors.push(r.url().slice(-115))})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(-100))})
}
const ready=async(page,n)=>page.waitForFunction(count=>
  document.querySelectorAll('[data-ready]').length===count&&!document.querySelector('[data-error]'),n)
async function geometry(page){
  const state=await page.evaluate(()=>{
    const overflow=[...document.querySelectorAll('button,.title>div,pre')].filter(el=>
      el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(e=>e.textContent.slice(0,55))
    return {width:innerWidth,content:document.documentElement.scrollWidth,overflow}
  })
  assert(state.width>=state.content,JSON.stringify(state))
  assert.deepEqual(state.overflow,[])
}
async function switchChecks(page,width){
  const switches=page.getByRole('switch')
  await ready(page,10)
  assert.equal(await switches.count(),12)
  await page.evaluate(()=>{
    for(const el of document.querySelectorAll('karakuri-switch')){
      el.changes=0
      el.inputs=0
      el.addEventListener('change',()=>el.changes++)
      el.addEventListener('input',()=>el.inputs++)
    }
  })
  const first=switches.first()
  if(width<600)await first.tap()
  else await first.click()
  await page.waitForFunction(()=>document.querySelector('karakuri-switch').progress===0)
  assert.equal(await first.getAttribute('aria-checked'),'false')
  await first.press('Space')
  await page.waitForFunction(()=>document.querySelector('karakuri-switch').progress>.05)
  await first.press('Enter')
  await page.waitForFunction(()=>document.querySelector('karakuri-switch').progress===0)
  assert.deepEqual(await page.evaluate(()=>{
    const s=document.querySelector('karakuri-switch')
    s.disabled=true
    s.click()
    s.disabled=false
    return [s.inputs,s.changes,s.checked,s.progress]
  }),[3,3,false,0])
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const theme of themes){
    await page.locator('[data-metal="'+theme+'"]').click()
    await ready(page,10)
    await page.waitForFunction(()=>[...document.querySelectorAll('karakuri-switch')].every(el=>
      [el.thumb,el.base].every(i=>i.complete&&i.naturalWidth)))
    assert.equal(await page.evaluate(()=>{
      return [...document.querySelectorAll('karakuri-switch')].every(el=>{
        const prev=el.checked
        const check=()=>{
          const host=el.getBoundingClientRect(),thumb=el.thumb.getBoundingClientRect()
          return el.progress===Number(el.checked) && (el.checked?thumb.left>host.x+host.width/2:thumb.right<host.x+host.width/2)
        }
        el.click()
        const ok=check() && el.checked!==prev
        el.click()
        return ok && check() && el.checked===prev && el.changes===el.inputs
      })
    }),true)
    await geometry(page)
  }
}
async function desktopAndTouch(browser,width){
  const mobile=width<600
  const page=await browser.newPage({viewport:{width,height:mobile?844:925},isMobile:mobile,hasTouch:mobile,
    deviceScaleFactor:mobile?2:1})
  watch(page)
  await page.goto(file)
  await ready(page,4)
  await geometry(page)
  const loader=page.locator('karakuri-loader').first()
  await page.waitForFunction(()=>document.querySelector('karakuri-loader').value>0)
  await page.locator('.play').first().click()
  const paused=await loader.evaluate(el=>el.value)
  await page.waitForTimeout(80)
  assert.equal(await loader.evaluate(el=>el.value),paused)
  await page.getByRole('slider').first().fill('63')
  const bar=page.getByRole('progressbar').first()
  assert.equal(await bar.getAttribute('aria-valuenow'),'63')
  await page.locator('.auto').first().click()
  assert.equal(await bar.getAttribute('aria-valuenow'),null)
  await page.waitForFunction(()=>document.querySelector('karakuri-loader').elapsed>20)
  await page.locator('.auto').first().click()
  await page.getByRole('slider').first().fill('100')
  await page.waitForFunction(()=>document.querySelector('karakuri-loader').end===1)
  assert.equal(await bar.getAttribute('aria-valuenow'),'100')
  assert.equal(await loader.evaluate(el=>el.labelEl.textContent),'完了')
  await page.locator('.play').first().click()
  await page.waitForFunction(()=>document.querySelector('karakuri-loader').value<100)
  for(const t of themes){
    await page.locator('[data-metal="'+t+'"]').click()
    await ready(page,4)
    assert(await page.evaluate(t=>[...document.querySelectorAll('karakuri-loader')].every(el=>
      el.getAttribute('theme')===t&&el.drawer),t))
  }
  await page.locator('[data-kind="switch"]').click()
  await switchChecks(page,width)
  await page.locator('[data-kind="button"]').click()
  await ready(page,2)
  await page.emulateMedia({reducedMotion:'no-preference'})
  for(const t of themes){
    await page.locator('[data-metal="'+t+'"]').click()
    await ready(page,2)
    await geometry(page)
  }
  for(const button of await page.locator('karakuri-button').all()){
    await button.evaluate(b=>{b.actions=0;b.addEventListener('click',()=>b.actions++)})
    if(mobile)await button.locator('button').tap()
    else await button.locator('button').press('Space')
    assert.equal(await button.evaluate(b=>{b.disabled=true;b.click();b.disabled=false;return b.actions}),1)
  }
  await page.locator('#lang').click()
  assert.equal(await page.locator('html').getAttribute('lang'),'en')
  await page.locator('#how').click()
  assert(await page.locator('#instructions').isVisible())
  await page.keyboard.press('Escape')
  await geometry(page)
  await page.close()
  console.log('Chrome',width,'gallery, motion, accessibility, controls, materials OK')
}

async function payloads(context,page){
  const copy=page.locator('#copy')
  const check=await context.newPage()
  watch(check)
  const touched=[]
  check.on('request',req=>{if(req.resourceType()!=='document'&&!req.url().startsWith('data:'))touched.push(req.url())})
  const results=[]
  const examples={}
  for(const kind of ['loader','switch','button']){
    await page.locator('[data-kind="'+kind+'"]').click()
    await ready(page,kind==='loader'?4:kind==='button'?2:10)
    for(const [idx,card] of (await page.locator('article').all()).entries()){
      await page.locator('[data-metal="'+themes[idx%5]+'"]').click()
      const name=await card.getAttribute('data-id')
      await card.locator('.copyLink').click()
      await page.waitForFunction(()=>!document.querySelector('#copy').disabled)
      await geometry(page)
      await copy.click()
      const text=await page.evaluate(()=>window.copied)
      assert(text.includes('Copyright (c) 2026 KEYBOQ')&&text.includes('data:image/webp;base64,'))
      const html=path.join(folder,'one.html')
      fs.writeFileSync(html,'<!doctype html><meta charset="utf-8"><main style="width:360px">'+text+'</main>')
      await check.goto(pathToFileURL(html).href+'?id='+name)
      await check.waitForFunction(()=>[...document.querySelectorAll('karakuri-stage, karakuri-loader, karakuri-button')].every(el=>el.hasAttribute('data-ready')) && [...document.querySelectorAll('karakuri-switch')].every(el=>el.thumb.naturalWidth&&el.base.naturalWidth))
      if(kind==='switch'){
        const control=check.getByRole('switch')
        await control.click()
        assert.equal(await control.getAttribute('aria-checked'),'true')
      }
      if(kind==='button')await check.getByRole('button').click()
      if(kind==='loader')assert.equal(await check.getByRole('progressbar').getAttribute('aria-valuenow'),null)
      if(idx===0){
        const event=page.waitForEvent('download')
        await page.locator('#save').click()
        const d=await event
        const one=path.join(folder,kind+'-standalone.html')
        await d.saveAs(one)
        assert(fs.readFileSync(one,'utf8').includes(text))
        await page.locator('#hosted').click()
        await copy.click()
        const small=await page.evaluate(()=>window.copied)
        assert(small.length<350&&small.includes('src="./karakuri.js"'))
        const saved=page.waitForEvent('download')
        await page.locator('#save').click()
        const zip=await saved
        await zip.saveAs(path.join(folder,kind+'.zip'))
      }
      results.push([name,Math.round(Buffer.byteLength(text)/1024)])
      examples[name]=text
      await page.keyboard.press('Escape')
    }
  }
  const combined=path.join(folder,'combined.html')
  fs.writeFileSync(combined,'<!doctype html><meta charset="utf-8"><main style="width:350px">'+
    ['town','factory','letter','spring','camera','town'].map(id=>examples[id]).join('\n')+'</main>')
  await check.goto(pathToFileURL(combined).href)
  await ready(check,6)
  assert.equal(await check.getByRole('switch').count(),2)
  assert.equal(await check.getByRole('progressbar').count(),2)
  assert.equal(await check.getByRole('button').count(),2)
  assert.deepEqual(touched,[])
  await check.close()
  console.log('18 portable snippets in KiB',JSON.stringify(results))
  console.log('6 combined snippets, no subrequests OK')
}
async function exportCheck(browser){
  const context=await browser.newContext({viewport:{width:390,height:850},isMobile:true,reducedMotion:'reduce'})
  // Simulate clipboard writes without modifying the user's clipboard.
  await context.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{
    writeText:async s=>{window.copied=s}
  }}))
  const page=await context.newPage()
  watch(page)
  await page.goto(file)
  await payloads(context,page)
  await context.close()
}
async function httpCheck(browser){
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.css':'text/css','.png':'image/png','.woff2':'font/woff2'}
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://127.0.0.1')
    if(url.pathname==='/favicon.ico'){res.writeHead(204);return res.end()}
    const filename=path.resolve(root,url.pathname.slice('/products/karakuri-ui/'.length)||'index.html')
    if(!url.pathname.startsWith('/products/karakuri-ui/')||!filename.startsWith(root+path.sep)||!fs.existsSync(filename)){
      res.writeHead(404);return res.end()
    }
    res.writeHead(200,{'Content-Type':types[path.extname(filename)]||'text/plain'})
    fs.createReadStream(filename).pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const page=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'})
  watch(page)
  const files=[]
  page.on('request',request=>files.push(request.url()))
  try{
    await page.goto('http://127.0.0.1:'+server.address().port+'/products/karakuri-ui/?lang=en&theme=walnut')
    await ready(page,4)
    await geometry(page)
    assert.equal(await page.locator('[aria-pressed=true][data-metal]').getAttribute('data-metal'),'walnut')
    await page.locator('.copyLink').last().click()
    await page.waitForFunction(()=>!document.querySelector('#copy').disabled)
    assert(!files.some(f=>f.includes('offline.js')||!f.startsWith('http://127.0.0.1:')))
    assert.equal(await page.evaluate(()=>document.querySelector('#exportTitle').textContent),'The Watchmaker')
    await page.locator('#customLabel').fill('Photo & "motion" <3')
    await page.locator('#initialValue').fill('48')
    assert((await page.locator('#sample').textContent()).includes('value="48"'))
    assert((await page.locator('#sample').textContent()).includes('Photo &amp; &quot;motion&quot; &lt;3'))
    await geometry(page)
    await page.keyboard.press('Escape')
    await page.locator('#lang').click()
    await page.locator('[data-kind="switch"]').click()
    await ready(page,10)
    await page.locator('.copyLink').first().click()
    await page.locator('#startOn').check()
    assert((await page.locator('#sample').textContent()).includes(' checked>'))
    await geometry(page)
    await page.keyboard.press('Escape')
    await geometry(page)
    console.log('Nested HTTP gallery, EN/JA at 320, on-demand export OK')
  }finally{await page.close();server.close()}
}
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
  try{
    await httpCheck(browser)
    if(!process.argv.includes('--http')){
      for(const width of [1360,390])await desktopAndTouch(browser,width)
      await exportCheck(browser)
    }
    assert.deepEqual(errors,[])
    console.log('Passed. Files for independent ZIP tests:',folder)
  }finally{
    if(errors.length)console.error(errors.slice(0,10))
    await browser.close()
  }
})().catch(e=>{console.error(e);process.exitCode=1})

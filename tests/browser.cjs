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
async function chooseCategory(page,id){
  if(await page.locator('#kindSelect').isVisible())await page.selectOption('#kindSelect',id)
  else await page.click('#categories [data-kind="'+id+'"]')
}
async function hydrate(page,n){
  const cards=page.locator('article[aria-busy]')
  for(let i=0;i<85&&await cards.count();i++){
    const el=cards.first()
    await el.scrollIntoViewIfNeeded({timeout:3000}).catch(()=>{})
    await page.waitForTimeout(35)
  }
  assert.equal(await cards.count(),0)
  await ready(page,n)
  await page.evaluate(()=>window.scrollTo(0,0))
}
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
  await hydrate(page,68)
  assert.equal(await switches.count(),72)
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
    await ready(page,68)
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
  assert.equal(await page.locator('article').count(),200)
  assert.equal(await page.getByRole('switch').count()<20,true)
  await chooseCategory(page,'loader')
  await hydrate(page,20)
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
    await ready(page,20)
    assert(await page.evaluate(t=>[...document.querySelectorAll('karakuri-loader')].every(el=>
      el.getAttribute('theme')===t&&el.drawer),t))
  }
  await chooseCategory(page,'switch')
  await switchChecks(page,width)
  await chooseCategory(page,'button')
  await hydrate(page,20)
  await page.emulateMedia({reducedMotion:'no-preference'})
  for(const t of themes){
    await page.locator('[data-metal="'+t+'"]').click()
    await ready(page,20)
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
  console.log(process.env.BROWSER_CHANNEL||'chrome',width,'gallery, motion, accessibility, controls, materials OK')
}

async function payloads(context,page){
  const copy=page.locator('#copy')
  const check=await context.newPage()
  watch(check)
  const touched=[]
  check.on('request',req=>{if(req.resourceType()!=='document'&&!req.url().startsWith('data:'))touched.push(req.url())})
  const results=[]
  const examples={}
  const downloads=new Set()
  for(const group of ['switch','button','loader','check','choice','slider','range','compare','stepper','tabs','pager','rating','disclosure','meter','counter','playback','select','search','color','date','time']){
    console.log('Checking HTML and downloads for',group,results.length,'so far')
    await chooseCategory(page,group)
    await hydrate(page,({loader:20,button:20,switch:68,slider:6,stepper:6,check:6,choice:6,rating:6,disclosure:6,meter:5,counter:5,playback:5,select:5})[group]||4)
    for(const [idx,card] of (await page.locator('article').all()).entries()){
      await page.locator('[data-metal="'+themes[idx%5]+'"]').evaluate(el=>el.click())
      const name=await card.getAttribute('data-id')
      const kind=await card.getAttribute('data-kind')
      await card.locator('.copyLink').evaluate(el=>el.click())
      await page.waitForFunction(()=>!document.querySelector('#copy').disabled)
      await geometry(page)
      await page.locator('#advancedTitle').click()
      if(kind==='switch'||kind==='contact')await page.locator('#startOn').uncheck()
      await copy.click()
      const text=await page.evaluate(()=>window.copied)
      assert(text.includes('<karakuri-'+kind+' '),name)
      assert(text.includes('Copyright (c) 2026 KEYBOQ')&&text.includes('data:image/webp;base64,'))
      const html=path.join(folder,'one.html')
      fs.writeFileSync(html,'<!doctype html><meta charset="utf-8"><main style="width:360px">'+text+'</main>')
      await check.goto(pathToFileURL(html).href+'?id='+name)
      await check.waitForFunction(()=>[...document.querySelectorAll('karakuri-stage, karakuri-loader, karakuri-button, karakuri-contact, karakuri-check, karakuri-choice, karakuri-slider, karakuri-range, karakuri-compare, karakuri-stepper, karakuri-disclosure, karakuri-tabs, karakuri-pager, karakuri-rating, karakuri-meter, karakuri-counter, karakuri-playback, karakuri-select, karakuri-search, karakuri-color, karakuri-time, karakuri-date')].every(el=>el.hasAttribute('data-ready')) && [...document.querySelectorAll('karakuri-switch')].every(el=>el.thumb.naturalWidth&&el.base.naturalWidth))
      if(kind==='switch'||kind==='contact'){
        const control=check.getByRole('switch')
        await control.click()
        assert.equal(await control.getAttribute('aria-checked'),'true')
      }
      if(kind==='button')await check.getByRole('button').click()
      if(kind==='loader')assert.equal(await check.getByRole('progressbar').getAttribute('aria-valuenow'),null)
      if(!downloads.has(kind)){
        downloads.add(kind)
        const event=page.waitForEvent('download')
        await page.locator('#save').click()
        const d=await event
        const one=path.join(folder,kind+'-standalone.html')
        await d.saveAs(one)
        assert(fs.readFileSync(one,'utf8').includes(text))
        await page.locator('#hosted').click()
        await copy.click()
        const small=await page.evaluate(()=>window.copied)
        assert(small.length<560&&small.includes('src="./karakuri.js"'))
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
  assert.equal(downloads.size,22)
  assert.equal(results.length,200)
  const combined=path.join(folder,'combined.html')
  fs.writeFileSync(combined,'<!doctype html><meta charset="utf-8"><main style="width:350px">'+
    ['rack','town','factory','letter','spring','camera','town','bamboo','lever','flag','selector','vernier','dial','hinge'].map(id=>examples[id]).join('\n')+'</main>')
  await check.goto(pathToFileURL(combined).href)
  await ready(check,13)
  assert.equal(await check.getByRole('switch').count(),5)
  assert.equal(await check.getByRole('progressbar').count(),2)
  assert.equal(await check.getByRole('button').count(),5)
  assert.deepEqual(touched,[])
  await check.close()
  console.log('200 portable snippets in KiB',JSON.stringify(results))
  console.log('14 combined snippets, no subrequests OK')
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
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'application/octet-stream','.css':'text/css','.png':'image/png','.woff2':'font/woff2'}
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://127.0.0.1')
    if(url.pathname==='/favicon.ico'){res.writeHead(204);return res.end()}
    const filename=path.resolve(root,url.pathname.slice('/products/karakuri-ui/'.length)||'index.html')
    if(!url.pathname.startsWith('/products/karakuri-ui/')||!filename.startsWith(root+path.sep)||!fs.existsSync(filename)){
      res.writeHead(404);return res.end()
    }
    res.writeHead(200,{'Content-Type':types[path.extname(filename)]||'text/plain'})
    if(path.basename(filename)==='index.html'){
      const page=fs.readFileSync(filename,'utf8')
      return res.end(page.replace('src="karakuri.js"','src="karakuri.js?v=012345abcdef"'))
    }
    fs.createReadStream(filename).pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const page=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'})
  watch(page)
  const files=[]
  page.on('request',request=>files.push(request.url()))
  try{
    const base='http://127.0.0.1:'+server.address().port+'/products/karakuri-ui/'
    await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{
      writeText:async s=>{window.copied=s}
    }}))
    await page.goto(base+'?lang=en&theme=walnut&kind=loader')
    await hydrate(page,20)
    await geometry(page)
    assert.equal(await page.locator('[aria-pressed=true][data-metal]').getAttribute('data-metal'),'walnut')
    await page.locator('[data-id=watch] .copyLink').click()
    await page.waitForFunction(()=>!document.querySelector('#copy').disabled)
    assert(!files.some(f=>f.includes('offline.js')||!f.startsWith('http://127.0.0.1:')))
    const scripts=files.filter(file=>new URL(file).pathname.endsWith('/karakuri.js'))
    assert.deepEqual(scripts,[base+'karakuri.js?v=012345abcdef',base+'karakuri.js?v=012345abcdef'])
    const faces=files.filter(file=>new URL(file).pathname.endsWith('/assets/dial.webp'))
    assert(faces.length>=2 && faces.every(file=>file.endsWith('?v=012345abcdef')))
    assert.equal(await page.evaluate(()=>document.querySelector('#exportTitle').textContent),'The Watchmaker')
    const label='Photo & "motion" <3 #生き物'
    await page.locator('#advancedTitle').click()
    await page.locator('#customLabel').fill(label)
    await page.locator('#initialValue').fill('48')
    assert((await page.locator('#sample').textContent()).includes('value="48"'))
    assert((await page.locator('#sample').textContent()).includes('Photo &amp; &quot;motion&quot; &lt;3'))
    await page.click('#copyURL')
    const url=await page.evaluate(()=>window.copied)
    assert(url.startsWith(base)&&url.includes('#demo=watch')&&!url.includes('Photo &'))
    assert.equal(url,await page.locator('#openDemo').getAttribute('href'))
    const tab=await browser.newPage({viewport:{width:360,height:740},reducedMotion:'reduce'})
    watch(tab)
    await tab.goto(url)
    await ready(tab,1)
    assert.equal(await tab.locator('karakuri-loader').getAttribute('label'),label)
    assert.equal(await tab.getByRole('progressbar').getAttribute('aria-valuenow'),'48')
    assert.equal(await tab.locator('karakuri-loader').getAttribute('theme'),'walnut')
    assert.equal(await tab.locator('article').count(),1)
    await geometry(tab)
    await tab.click('#back')
    await tab.waitForFunction(()=>document.querySelectorAll('article').length===200)
    await tab.close()
    await geometry(page)
    await page.keyboard.press('Escape')
    await page.locator('#lang').click()
    await chooseCategory(page,'switch')
    await page.click('[data-variant=pull]')
    await ready(page,1)
    assert.equal(await page.locator('article').count(),1)
    await page.getByRole('switch').click()
    await page.click('[data-metal=maple]')
    await page.locator('.copyLink').click()
    assert((await page.locator('#sample').textContent()).includes(' checked>'))
    const next=page.waitForEvent('popup')
    await page.click('#openDemo')
    const popup=await next
    watch(popup)
    await ready(popup,1)
    assert.equal(await popup.getByRole('switch').getAttribute('aria-checked'),'true')
    assert.equal(await popup.locator('karakuri-contact').getAttribute('theme'),'maple')
    await popup.close()
    await geometry(page)
    await page.keyboard.press('Escape')
    await page.click('#clear')
    await page.selectOption('#styleSelect','tale')
    assert.equal(await page.locator('article').count(),22)
    await page.fill('#search','ｱｶｽﾞｷﾝ')
    assert.equal(await page.locator('article').getAttribute('data-id'),'riding')
    await page.fill('#search','_____')
    assert(await page.isVisible('#empty'))
    await page.click('#reset')
    await page.fill('#search','蜂')
    assert.equal(await page.locator('article').getAttribute('data-id'),'garden')
    await geometry(page)
    console.log('Nested HTTP gallery, EN/JA at 320, copied address bar URL, real new tab and filters OK')
  }finally{await page.close();server.close()}
}
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
  try{
    await httpCheck(browser)
    if(!process.argv.includes('--http')){
      for(const width of [1360,390])await desktopAndTouch(browser,width)
      await exportCheck(browser)
      const integration=require('./integration.cjs')
      for(const width of [1360,390])await integration.example(browser,width)
      for(const width of [1360,320])await integration.theatre(browser,width)
      await integration.checkFolder(browser,folder)
      await integration.fallback(browser)
      assert.deepEqual(integration.errors,[])
    }
    assert.deepEqual(errors,[])
    console.log('Passed. Files for independent ZIP tests:',folder)
  }finally{
    if(errors.length)console.error(errors.slice(0,10))
    await browser.close()
  }
})().catch(e=>{console.error(e);process.exitCode=1})

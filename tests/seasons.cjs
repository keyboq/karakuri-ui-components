// Run against source or an extracted archive. Exercise real pointer, keyboard
// and form paths, then reload an exported example from its own URL.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const base=pathToFileURL(path.join(process.env.KARAKURI_PREVIEW||path.join(__dirname,'..'),'index.html')).href
const scenes=['calipers','bobbin','brackets','thermoscale']
const comparisons=['alloy','foliage','enamel','nocturne']
const errors=[]
async function run(browser,width){
  const mobile=width<640
  const context=await browser.newContext({viewport:{width,height:mobile?790:940},hasTouch:mobile,
    isMobile:mobile,reducedMotion:'reduce',offline:true,locale:mobile?'ja-JP':'en-GB'})
  const p=await context.newPage()
  p.setDefaultTimeout(18000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(!/^(?:file:|data:|blob:)/.test(r.url()))errors.push(r.url().slice(0,90))})
  const start=async kind=>{
    await p.goto(base+'?style=new&kind='+kind+'&lang='+(mobile?'ja':'en'))
    assert.equal(await p.locator('article').count(),4)
    for(const id of kind==='range'?scenes:comparisons){
      const card=p.locator('article[data-id='+id+']')
      await card.scrollIntoViewIfNeeded()
      await card.locator('karakuri-'+kind+'[data-ready]').waitFor()
    }
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  }
  const press=async locator=>mobile?locator.tap():locator.click()
  const move=async (locator,pct)=>{
    await locator.scrollIntoViewIfNeeded()
    const r=await locator.boundingBox()
    const x=r.x+22+(r.width-44)*pct,y=r.y+r.height/2
    if(mobile)await p.touchscreen.tap(x,y)
    else{
      await p.mouse.move(r.x+r.width/2,y)
      await p.mouse.down()
      await p.mouse.move(x,y,{steps:5})
      await p.mouse.up()
    }
  }
  const pair=el=>el.evaluate(e=>[e.value,e.end])
  await start('range')
  for(const id of scenes){
    const el=p.locator('karakuri-range[scene='+id+']')
    const inputs=el.getByRole('slider')
    const lo=inputs.first(),hi=inputs.last()
    assert.equal(await inputs.count(),2)
    assert.notEqual(await lo.getAttribute('aria-label'),await hi.getAttribute('aria-label'))
    assert.deepEqual(await pair(el),[25,75])
    await lo.press('End')
    assert.deepEqual(await pair(el),[75,75])
    await hi.press('ArrowRight')
    assert.deepEqual(await pair(el),[75,76])
    await lo.press('Home')
    await hi.press('End')
    assert.deepEqual(await pair(el),[0,100])
    await move(lo,.34)
    await move(hi,.72)
    const [a,b]=await pair(el)
    assert(Math.abs(a-34)<=2&&Math.abs(b-82)<=2,id+' pointer mismatch '+[width,a,b])
    await hi.press('Home')
    assert.deepEqual(await pair(el),[a,a])
    await move(hi,.88)
    assert((await pair(el))[1]>a)
  }
  const card=p.locator('article[data-id=calipers]')
  await press(card.locator('.copyLink'))
  await p.locator('#save:enabled').waitFor()
  await press(p.locator('#advancedTitle'))
  await p.locator('#initialValue').fill('12')
  await p.locator('#initialEnd').fill('68')
  assert.match(await p.locator('#sample').innerText(),/value="12" end="68"/)
  const link=await p.locator('#openDemo').getAttribute('href')
  assert.match(link,/value=12&end=68/)
  assert(await p.locator('#export').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await p.goto(link)
  await p.locator('karakuri-range[data-ready]').waitFor()
  assert.deepEqual(await pair(p.locator('karakuri-range')),[12,68])
  await start('compare')
  for(const id of comparisons){
    const el=p.locator('karakuri-compare[scene='+id+']')
    const control=el.getByRole('slider')
    await control.press('Home')
    assert.equal(await el.evaluate(e=>e.value),0)
    await control.press('End')
    assert.equal(await el.evaluate(e=>e.value),100)
    await move(control,.38)
    const pct=await el.evaluate(e=>e.value)
    assert(Math.abs(pct-38)<=2,id+' pointer mismatch '+pct)
    assert.equal(await control.getAttribute('aria-valuetext'),pct+'%')
  }
  await p.evaluate(()=>{
    const f=document.createElement('form')
    f.innerHTML='<fieldset style="min-width:0"><karakuri-range min="-2" max="2" step=".1" name="cost" value="-.5" end="1.2"></karakuri-range>'+
      '<karakuri-compare name="split" value="43"><img slot="before" alt="left"><img slot="after" alt="right"></karakuri-compare></fieldset>'
    document.body.replaceChildren(f)
    window.f=f
    window.r=f.querySelector('karakuri-range')
    window.photo=f.querySelector('karakuri-compare')
    window.ev=[]
    for(const type of ['input','change'])f.addEventListener(type,event=>ev.push([event.target.localName,type]))
    const art=document.createElement('canvas');art.width=240;art.height=120
    const c=art.getContext('2d')
    for(const el of photo.querySelectorAll('img')){
      c.fillStyle=el.slot==='before'?'#e6b254':'#6d9baa'
      c.fillRect(0,0,240,120)
      el.src=art.toDataURL()
    }
  })
  await p.waitForFunction(()=>photo.hasAttribute('data-ready')&&r.hasAttribute('data-ready'))
  const read=()=>p.evaluate(()=>Array.from(new FormData(f).entries()))
  const init=[['cost','-0.5'],['cost','1.2'],['split','43']]
  assert.deepEqual(await read(),init)
  await p.getByRole('slider').nth(0).press('ArrowRight')
  await p.getByRole('slider').nth(1).press('ArrowLeft')
  await p.getByRole('slider').nth(2).press('ArrowRight')
  assert.deepEqual(await read(),[['cost','-0.4'],['cost','1.1'],['split','44']])
  assert.deepEqual(await p.evaluate(()=>ev),['range','range','compare'].flatMap(tag=>['input','change'].map(name=>['karakuri-'+tag,name])))
  const fitting=await p.evaluate(async()=>{
    const all=Array.from(photo.shadowRoot.querySelectorAll('slot'),s=>s.assignedElements()[0])
    await Promise.all(all.map(e=>e.decode()))
    const widths=all.map(e=>e.getBoundingClientRect().width)
    return widths[0]===widths[1]&&widths[0]===photo.shadowRoot.querySelector('.window').getBoundingClientRect().width
  })
  assert(fitting)
  await p.evaluate(()=>{f.querySelector('fieldset').disabled=true})
  assert.deepEqual(await read(),[])
  assert(await p.getByRole('slider').last().isDisabled())
  await p.evaluate(()=>{f.querySelector('fieldset').disabled=false;f.reset()})
  assert.deepEqual(await read(),init)
  await p.evaluate(()=>{r.setAttribute('scene','bobbin');r.setAttribute('theme','maple');photo.setAttribute('scene','nocturne')})
  await p.waitForFunction(()=>photo.hasAttribute('data-ready')&&r.hasAttribute('data-ready'))
  assert.deepEqual(await read(),init)
  await context.close()
  console.log(width,'8 controls, keyboard and pointer/touch, equal ends, decimals, sample URL, slots, 2 form values, events, reset OK')
}
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
  try{
    for(const width of [1360,390,320])await run(browser,width)
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

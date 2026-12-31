// Exercise the actual distributed controls in a host page, including inside
// a form and a narrow CSS grid. No interaction with the system clipboard.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const errors=[]
async function host(browser,width,gallery){
  const mobile=width<500
  const p=await browser.newPage({viewport:{width,height:mobile?818:980},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>errors.push(e.stack||e.message))
  p.on('requestfailed',r=>{if(!r.failure()?.errorText?.includes('ABORTED'))errors.push(r.url().slice(-90))})
  await p.goto(gallery+'?kind=disclosure')
  await p.evaluate(mobile=>{
    const {items}=KarakuriCatalogue((ja,en)=>mobile?ja:en)
    document.documentElement.lang=mobile?'ja':'en'
    document.body.innerHTML='<style>body{margin:0}fieldset{display:grid;min-width:0;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));padding:0;gap:10px;margin:0;border:none}section{display:grid;place-items:center;min-width:0;min-height:180px;background:#e9e2d8;padding:12px}</style><form><fieldset></fieldset></form>'
    const field=document.querySelector('fieldset')
    const html=items.map(entry=>{
      const tag=KarakuriExport.markup(entry,'gold',entry.label(),{value:entry.kind==='loader'?67:entry.value,done:'OK'})
      return '<section id="'+entry.id+'">'+tag+'</section>'
    })
    field.innerHTML=html.join('\n')
    const widgets=[...field.querySelectorAll('section')].map((container,i)=>{
      const control=container.querySelector('karakuri-'+items[i].kind)
      control.setAttribute('name',items[i].id)
      return control
    })
    window.list=widgets
    window.events=[]
    for(const type of ['input','change','toggle'])field.addEventListener(type,e=>events.push([e.target.getAttribute('name'),e.type]))
  },mobile)
  return p
}

async function materials(p,width){
  for(const theme of ['gold','maple','walnut','silver','copper']){
    await p.evaluate(theme=>window.list.forEach(el=>el.setAttribute('theme',theme)),theme)
    await p.waitForFunction(()=>window.list.every(el=>el.localName==='karakuri-switch'?
      [el.thumb,el.base].every(im=>im.naturalWidth&&im.complete)&&(!el.parentNode.localName.endsWith('-stage')||el.parentNode.hasAttribute('data-ready')):el.hasAttribute('data-ready')))
    const report=await p.evaluate(async()=>{
      const result=[]
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      await frame()
      await frame()
      for(const el of window.list){
        const section=el.closest('section')
        if(!el.shadowRoot||section.querySelector('[data-error]'))result.push(section.id+' decode')
        if(!el.getBoundingClientRect().width||section.scrollWidth>section.clientWidth+1)result.push([section.id,section.scrollWidth,section.clientWidth,el.clientWidth,getComputedStyle(el).width])
        const box=el.shadowRoot.querySelector('button,input,select,output,[role=meter],[role=progressbar]')
        if(!box||!box.getBoundingClientRect().width)result.push(section.id+' unmounted')
        const canvas=section.firstChild.shadowRoot.querySelector('canvas')
        if(canvas&&el.localName!=='karakuri-switch'&&!canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(n=>n>0))
          result.push(section.id+' empty canvas')
        if(el.localName==='karakuri-switch'){
          el.click()
          if(!el.checked||el.progress!==1)result.push(section.id+' on')
          if(canvas){
            for(let i=0;i<=20;i++){
              const t=i/20
              el.paint(t)
              const ctx=canvas.getContext('2d')
              const m=ctx.getTransform()
              if(![m.a,m.d].includes(1)&&m.a!==2)result.push(section.id+' matrix')
              if(m.e||m.f||m.b||m.c||m.a!==m.d)result.push(section.id+' unbalanced transform')
            }
          }
          const x=el.thumb.getBoundingClientRect().x
          el.click()
          if(el.checked||el.progress!==0||!(x>el.thumb.getBoundingClientRect().x))result.push(section.id+' off')
        }
        if(el.localName==='karakuri-loader'){
          for(const v of [0,25,75,100,null,67])el.value=v
        }
        if(el.localName==='karakuri-button')for(const t of [0,.25,.5,.75,1])el.paint(t)
      }
      window.events=[]
      return {issues:result,count:window.list.length,width:document.documentElement.scrollWidth}
    })
    assert.equal(report.count,180)
    assert.deepEqual(report.issues,[],theme+' '+width+' '+JSON.stringify(report.issues))
    assert(report.width<=width)
  }
  console.log(width,'180 designs × 5 finishes, stage sweeps, decoded artwork, host grid bounds OK')
}
async function actions(p,width){
  const touch=width<500
  const press=el=>touch?el.tap():el.click()
  const get=name=>p.locator('#'+name+' > *').first()
  const field=async()=>p.evaluate(()=>Object.fromEntries(new FormData(document.querySelector('form'))))
  const original=await field()
  assert.equal(original.selector,'1')
  assert.equal(original.fader,'42')
  assert.equal(original.wheels,'3')
  assert(!('rail' in original||'roller' in original||'lever' in original||'flag' in original))
  await p.evaluate(()=>{window.events=[]})
  for(const id of ['lever','pull','rocker','rotary','signal','turn']){
    const sw=p.locator('#'+id).getByRole('switch')
    await press(sw)
    assert.equal(await sw.getAttribute('aria-checked'),'true')
    assert.equal((await field())[id],'on')
    await sw.press('Space')
    assert.equal(await sw.getAttribute('aria-checked'),'false',id+' after Space at '+width)
  }
  for(const id of ['bolt','flag','semaphore','shutters','clasp','porthole']){
    const checkbox=p.locator('#'+id).getByRole('checkbox')
    await press(checkbox)
    assert(await checkbox.isChecked())
    assert.equal((await field())[id],'on')
  }
  for(const id of ['selector','bank','signalbox','belt','gems','wheels','filament','rosette','stars','pearls','compass','pistons']){
    const group=p.locator('#'+id)
    const options=group.getByRole('radio')
    await press(options.last())
    assert(await options.last().isChecked())
    await options.last().press('ArrowLeft')
    const n=await options.count()
    assert(await options.nth(n-2).isChecked())
    assert.equal((await field())[id],String(n===5?4:1))
  }
  for(const id of ['rail','keybank','folders','gantry']){
    const section=p.locator('#'+id), tabs=section.getByRole('tab')
    await press(tabs.nth(1))
    assert.equal(await section.getByRole('tabpanel').count(),1)
    await tabs.nth(1).press('End')
    assert.equal(await tabs.last().getAttribute('aria-selected'),'true')
    await tabs.last().press('ArrowRight')
    assert.equal(await tabs.first().getAttribute('aria-selected'),'true')
    await tabs.first().press('ArrowLeft')
    assert.equal(await tabs.last().getAttribute('aria-selected'),'true')
    await tabs.last().press('Home')
    assert(await tabs.first().evaluate(el=>el.matches(':focus')))
  }
  for(const id of ['roller','folio','splice','waypoint']){
    const section=p.locator('#'+id)
    const next=section.locator('[part=next]')
    for(let n=3;n<=5;n++){
      await press(next)
      assert.equal(await section.locator('[aria-current=page]').textContent(),String(n))
    }
    assert(await next.isDisabled())
    await press(section.locator('[part=previous]'))
    assert.equal(await get(id).evaluate(e=>e.value),4)
  }
  for(const id of ['lock','hinge','doors','scrollwork','fan','drawer']){
    const el=p.locator('#'+id).getByRole('button')
    await press(el)
    assert.equal(await el.getAttribute('aria-expanded'),'true')
    await el.press('Enter')
    assert.equal(await el.getAttribute('aria-expanded'),'false')
  }
  for(const id of ['drum','vernier','maltese','abacus','ratchet','stack']){
    const keys=p.locator('#'+id).getByRole('button')
    await press(keys.last())
    assert.equal((await field())[id],'4')
    await keys.first().press('Space')
    assert.equal((await field())[id],'3')
    await get(id).evaluate(x=>{x.min=-1.2;x.max=1.2;x.step=.1;x.value=-.1})
    await press(keys.last())
    assert.equal((await field())[id],'0')
    await get(id).evaluate(x=>{for(const k of ['min','max','step'])x.removeAttribute(k)})
  }
  for(const id of ['fader','dial','jack','aperture','crank','telescope']){
    const range=p.locator('#'+id).getByRole('slider')
    await range.press('Home')
    await range.press('ArrowRight')
    assert.equal((await field())[id],'1')
    await range.press('End')
    assert.equal((await field())[id],'100')
    await range.scrollIntoViewIfNeeded()
    const box=await range.boundingBox()
    const x=box.x+box.width*(id==='dial'?.5:.35),y=box.y+box.height*(id==='dial'?.2:.5)
    if(touch)await p.touchscreen.tap(x,y)
    else await p.mouse.click(x,y)
    const value=Number((await field())[id])
    assert(id==='dial'?Math.abs(value-50)<2:value>28&&value<40,id+' pointer value '+value)
  }
  const events=await p.evaluate(()=>events.slice())
  for(const [name,count] of Object.entries({lever:2,signal:2,flag:1,bolt:1,selector:2,bank:2,signalbox:2,belt:2,gems:2,wheels:2,filament:2,rosette:2,shutters:1,semaphore:1,roller:4,folio:4,rail:5,keybank:5,clasp:1,porthole:1,stars:2,pearls:2,compass:2,pistons:2,splice:4,waypoint:4,folders:5,gantry:5})){
    for(const event of ['input','change'])assert.equal(events.filter(([id,e])=>name===id&&e===event).length,count,name+' '+event)
  }
  await p.evaluate(()=>document.querySelector('fieldset').disabled=true)
  assert.deepEqual(await field(),{})
  const disabledChanges=await p.evaluate(()=>{
    const before=window.events.length
    for(const el of window.list)if(!['karakuri-loader','karakuri-button'].includes(el.localName))el.click()
    return window.events.length-before
  })
  assert.equal(disabledChanges,0)
  await p.evaluate(()=>{
    document.querySelector('fieldset').disabled=false
    document.querySelector('form').reset()
  })
  assert.deepEqual(await field(),original)
  console.log(width,'click, touch or keyboard, slider values, panel state, bounded paging, fieldset, reset and events OK')
}
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
  const {start}=await import('../tools/serve.mjs')
  const {server,url}=await start()
  try{
    for(const width of [1440,320]){
      const p=await host(browser,width,url)
      await materials(p,width)
      await actions(p,width)
      await p.close()
    }
    assert.deepEqual(errors,[])
  }finally{
    if(errors.length)console.error(errors.slice(0,4))
    await browser.close()
    server.close()
  }
})().catch(e=>{console.error(e);process.exitCode=1})

// Form submission, state changes and keyboard access for the v0.4 controls.
// No user data is needed. Asset and example requests stay on localhost.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const errors=[]
const ids='boiler fulcrum column miles flaps punch telegraph shuttle sign keys loupe reels record cylinder prism bulb calendar stampdate regulator fliptime'.split(' ')
async function inspect(browser,url,width){
  const mobile=width<500
  const context=await browser.newContext({viewport:{width,height:mobile?800:900},isMobile:mobile,hasTouch:mobile})
  const p=await context.newPage()
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.stack))
  p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('data:'))errors.push(r.url().slice(0,100))})
  await p.goto(url+'?style=new&kind=search&lang='+(mobile?'ja':'en'))
  assert.equal(await p.locator('article').count(),2)
  const phrase='大切な入力&?= 😺'
  const card=p.locator('article[data-id=keys]')
  await card.getByRole('searchbox').fill(phrase)
  const link=await card.locator('.tryLink').getAttribute('href')
  assert(!decodeURIComponent(link).includes('大切'))
  assert(!decodeURIComponent(p.url()).includes('大切'))
  await card.locator('.copyLink').click()
  await p.locator('#proof karakuri-search').waitFor()
  assert(!await p.locator('#sample').textContent().then(s=>s.includes('大切')))
  await p.keyboard.press('Escape')
  await p.goto(url+'?style=new&kind=meter')
  const gauge=p.locator('[data-id=boiler]')
  await gauge.getByRole('slider').fill('87')
  assert.equal(await gauge.getByRole('meter').getAttribute('aria-valuenow'),'87')
  assert.equal(new URLSearchParams(new URL(await gauge.locator('.tryLink').getAttribute('href')).hash.slice(1)).get('value'),'87')
  await p.evaluate(({ids,mobile})=>{
    const items=KarakuriCatalogue((ja,en)=>mobile?ja:en).items.filter(item=>ids.includes(item.id))
    window.results=[]
    document.body.innerHTML='<style>body{margin:0}fieldset{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));padding:8px;border:0;gap:12px;min-width:0}section{min-width:0;display:grid;place-items:center}form{display:block}</style><form><fieldset></fieldset></form>'
    document.querySelector('fieldset').innerHTML=items.map(e=>'<section id="'+e.id+'">'+
      KarakuriExport.markup(e,'walnut',e.label(),{value:e.value,transparent:false})+'</section>').join('')
    window.controls=Object.fromEntries(items.map(e=>{
      const host=document.querySelector('#'+e.id+' karakuri-'+e.kind)
      host.setAttribute('name',e.id)
      for(const ev of ['input','change','search'])host.addEventListener(ev,a=>window.results.push([e.id,a.type,a.target.value]))
      return [e.id,host]
    }))
  },{ids,mobile})
  await p.waitForFunction(()=>Object.values(window.controls).length===20&&Object.values(window.controls).every(c=>c.hasAttribute('data-ready')))
  const bounds=await p.evaluate(()=>{
    const bad=[]
    for(const [id,el] of Object.entries(controls)){
      const unit=el.shadowRoot.querySelector('.unit')
      if(el.clientWidth<150||unit.scrollWidth>unit.clientWidth+1||el.closest('section').scrollWidth>el.closest('section').clientWidth+1)bad.push(id)
      const field=el.shadowRoot.querySelector('input,select,button')
      if(field&&!field.disabled&&!field.getAttribute('aria-label')&&!field.textContent.trim())bad.push(id+' label')
    }
    return bad
  })
  assert.deepEqual(bounds,[])
  for(const id of ['telegraph','shuttle','sign']){
    const select=p.locator('#'+id+' select')
    await select.selectOption('2')
    assert.equal(await p.evaluate(k=>controls[k].value,id),2)
    assert.deepEqual(await p.evaluate(k=>results.filter(a=>a[0]===k).map(a=>a[1]),id),['input','change'])
    if(!mobile){
      await select.press('ArrowUp')
      assert.equal(await p.evaluate(k=>controls[k].value,id),1)
      await select.press('ArrowDown')
    }
  }
  for(const id of ['keys','loupe']){
    const input=p.locator('#'+id+' input')
    await input.fill(phrase)
    await input.press('Enter')
    assert.equal(await p.evaluate(k=>controls[k].value,id),phrase)
    assert.equal(await p.evaluate(k=>results.filter(a=>a[0]===k&&a[1]==='search').length,id),1)
  }
  for(const id of ['reels','record','cylinder']){
    const toggle=p.locator('#'+id+' button')
    if(mobile)await toggle.tap()
    else await toggle.press('Space')
    assert.equal(await toggle.getAttribute('aria-pressed'),'true')
    await p.waitForFunction(id=>controls[id].shadowRoot.querySelector('.unit').classList.contains('visible'),id)
    assert.equal(await toggle.evaluate(x=>getComputedStyle(x).getPropertyValue('--run').trim()),'running')
  }
  const fields={calendar:'2028-02-29',stampdate:'2028-03-03',fliptime:'23:59',regulator:'04:26',prism:'#213561',bulb:'#b0deda'}
  for(const [id,value] of Object.entries(fields)){
    if(value[0]==='#')await p.locator('#'+id+' input').evaluate((el,v)=>{
      el.value=v
      for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true,composed:true}))
    },value)
    else await p.locator('#'+id+' input').fill(value)
    assert.equal(await p.evaluate(k=>controls[k].value,id),value)
  }
  const data=await p.evaluate(()=>Object.fromEntries(new FormData(document.querySelector('form'))))
  assert.deepEqual(data,{telegraph:'2',shuttle:'2',sign:'2',keys:phrase,loupe:phrase,
    reels:'on',record:'on',cylinder:'on',...fields})
  const reset=await p.evaluate(()=>{
    const {calendar,prism,keys,record,telegraph,boiler,miles}=controls
    calendar.setAttribute('max','2027-12-31')
    if(calendar.api.checkValidity())throw Error('Maximum date not enforced')
    calendar.value='2027-02-29'
    if(calendar.value!=='')throw Error('Invalid leap day')
    calendar.removeAttribute('max')
    prism.value='not-a-color'
    if(prism.value!=='#000000')throw Error('Invalid color')
    telegraph.setAttribute('options','a|b|<img src=x>|d')
    telegraph.value=3
    if(telegraph.value!==3||telegraph.shadowRoot.querySelector('img'))throw Error('Options')
    telegraph.value=7
    if(telegraph.value!==0)throw Error('Invalid index')
    document.querySelector('fieldset').disabled=true
    if([...new FormData(document.querySelector('form'))].length)throw Error('Disabled form fields')
    record.click()
    if(!record.checked)throw Error('Disabled control')
    document.querySelector('fieldset').disabled=false
    boiler.value=300;miles.value=100000
    if(boiler.value!==100||miles.value!==99999)throw Error('Clamping')
    document.querySelector('form').reset()
    return [calendar.value,prism.value,keys.value,record.checked,telegraph.value,boiler.value,miles.value]
  })
  assert.deepEqual(reset,['2027-01-15','#dc663b','',false,1,68,1286])
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.evaluate(()=>{for(const id of ['miles','flaps','punch'])controls[id].value=12345;controls.reels.click()})
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  assert.deepEqual(await p.evaluate(()=>Object.values(controls).flatMap(c=>c.shadowRoot.getAnimations().map(a=>[c.id||c.scene,a.playState]))),[])
  await context.close()
  console.log(width,'new controls, offline state, form, keyboard, privacy and reduced motion OK')
}
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
  const {start}=await import('../tools/serve.mjs')
  const {server,url}=await start()
  try{
    for(const width of [1360,320])await inspect(browser,url,width)
    assert.deepEqual(errors,[])
  }finally{
    if(errors.length)console.error(errors.slice(0,5))
    await browser.close()
    server.close()
  }
})().catch(error=>{console.error(error);process.exitCode=1})

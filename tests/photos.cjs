// A user's local files must never leak into a URL, a snippet or a request.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const src=pathToFileURL(process.env.KARAKURI_ONEFILE||path.join(process.env.KARAKURI_PREVIEW||path.join(__dirname,'..'),'index.html')).href
const errors=[]
async function photos(browser,width){
  const mobile=width<700
  const ctx=await browser.newContext({offline:true,hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',viewport:{width,height:mobile?770:850}})
  const p=await ctx.newPage()
  p.setDefaultTimeout(20000)
  p.on('pageerror',err=>errors.push(err.message))
  p.on('request',req=>{
    if(!/^(file:|data:|blob:)/.test(req.url())||req.method()!=='GET'||req.url().includes('PRIVATE'))errors.push(req.url().slice(0,96))
  })
  const lang=mobile?'ja':'en'
  await p.goto(src+'?kind=compare&style=all&lang='+lang)
  const direct=await p.locator('article[data-id=foliage] .storyLink').getAttribute('href')
  assert(direct.includes('#demo=foliage'))
  await p.goto(direct)
  const el=p.locator('karakuri-compare').first()
  await el.locator('input').waitFor()
  const widget=p.locator('.photoTrial')
  const inputs=widget.locator('input')
  await inputs.first().waitFor({state:'attached'})
  assert.equal(await inputs.count(),2)
  const sample=await p.evaluate(()=>{
    const c=document.createElement('canvas')
    c.width=96;c.height=50
    const context=c.getContext('2d')
    return ['#d4aa23','#3c7785'].map(s=>{context.fillStyle=s;context.fillRect(0,0,c.width,c.height);return c.toDataURL().split(',')[1]})
  })
  const files=sample.map((s,i)=>({name:'PRIVATE-'+i+'.png',mimeType:'image/png',buffer:Buffer.from(s,'base64')}))
  await p.evaluate(()=>{
    window.objectURLs=new Set()
    const add=URL.createObjectURL.bind(URL)
    const remove=URL.revokeObjectURL.bind(URL)
    URL.createObjectURL=b=>{const id=add(b);objectURLs.add(id);return id}
    URL.revokeObjectURL=id=>{objectURLs.delete(id);remove(id)}
  })
  await inputs.first().setInputFiles(files[0])
  await inputs.last().setInputFiles(files[1])
  await p.waitForFunction(()=>document.querySelectorAll('karakuri-compare img[slot]').length===2)
  const images=await el.evaluate(c=>Array.from(c.children,x=>[x.slot,x.naturalWidth,x.naturalHeight,x.src.startsWith('blob:')]).sort())
  assert.deepEqual(images,[['after',96,50,true],['before',96,50,true]])
  await inputs.last().setInputFiles({name:'PRIVATE-2.png',mimeType:'image/png',buffer:Buffer.from('Not an image')})
  await p.waitForFunction(()=>document.querySelector('.photoTrial').shadowRoot.querySelector('.message').textContent.length>0)
  assert.equal(await el.locator('img[slot]').count(),2)
  await inputs.last().setInputFiles(files[0])
  await p.waitForFunction(()=>document.querySelector('.photoTrial').shadowRoot.querySelector('.message').textContent===''&&objectURLs.size===2)
  await el.getByRole('slider').fill('61')
  assert.equal(await el.evaluate(e=>e.value),61)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.locator('article .copyLink').click()
  await p.locator('#copy:enabled').waitFor()
  const demo=await p.locator('#openDemo').getAttribute('href')
  assert(demo.includes('value=61'))
  const tag=await p.locator('#sample').textContent()
  assert(tag.includes('value="61"'))
  for(const v of [p.url(),demo,tag])assert(!/PRIVATE|blob:|image\/png;base64/.test(v),v.slice(0,165))
  await p.keyboard.press('Escape')
  await widget.locator('button').click()
  assert.equal(await el.locator('img[slot]').count(),0)
  assert.equal(await p.evaluate(()=>objectURLs.size),0)
  await inputs.first().setInputFiles(files[0])
  await p.waitForFunction(()=>document.querySelector('karakuri-compare img[slot]'))
  await p.locator('#lang').click()
  assert.equal(await p.evaluate(()=>objectURLs.size),0)
  await ctx.close()
  console.log(width,'local pair, corrupt input, replacement, no filename or bytes exported, reset and object URL disposal OK')
}
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
  try{
    for(const width of [1360,320])await photos(browser,width)
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

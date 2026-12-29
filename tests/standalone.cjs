// An independent, offline document per combination. No other copy of the
// runtime or registration in the parent window can supply missing images.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const root=process.env.KARAKURI_PREVIEW||path.resolve(__dirname,'..')
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
  try{
    const c=await browser.newContext({offline:true,viewport:{width:1360,height:1024},reducedMotion:'reduce'})
    const p=await c.newPage(), errors=[], unexpected=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{
      if(r.url().startsWith('data:'))return
      if(!r.url().startsWith('file:')||r.frame().parentFrame())unexpected.push(r.url().slice(0,160))
    })
    const file=pathToFileURL(path.join(root,'index.html')).href
    await p.goto(file+'?style=tale')
    const results=[]
    const {materials,count}=await p.evaluate(()=>{
      const {finishes,items}=window.KarakuriCatalogue(ja=>ja)
      return {materials:finishes.map(row=>row[0]),count:items.length}
    })
    for(const material of materials){
      const batch=await p.evaluate(async theme=>{
        const en=['silver','maple'].includes(theme)
        const {items}=window.KarakuriCatalogue((ja,english)=>en?english:ja)
        const validate=async item=>{
          const label=item.label()+' & "<>"'
          const b=await window.KarakuriExport.prepare(item,theme,label,en?'en':'ja')
          b.customize(label,{checked:true,value:item.kind==='loader'?86:item.value,open:true,duration:1290})
          if(!b.inline.includes('Copyright (c) 2026 KEYBOQ')||!b.inline.includes('data:image/webp;base64,'))throw Error(item.id+' bundle')
          const f=document.createElement('iframe')
          f.width=320
          f.height=495
          f.style='position:fixed;inset:0 auto auto 0;pointer-events:none;opacity:.01'
          const done=new Promise((resolve,reject)=>{
            const timer=setTimeout(()=>reject(Error('Loading '+item.id+' '+theme)),15000)
            f.onload=()=>{clearTimeout(timer);resolve()}
          })
          f.srcdoc='<!doctype html><meta charset="utf-8"><body style="margin:16px">'+b.inline+'</body>'
          document.body.append(f)
          try{
            await done
            const d=f.contentDocument, host=d.querySelector('karakuri-'+item.kind)
            if(!host||host.getAttribute('label')!==label||host.getAttribute('theme')!==theme)throw Error(item.id+' settings')
            const good=()=>item.kind==='switch'?host.thumb?.naturalWidth&&host.base?.naturalWidth&&(!item.scene||d.querySelector('karakuri-stage[data-ready]')):host.hasAttribute('data-ready')
            const start=performance.now()
            while(!good()){
              if(d.querySelector('[data-error]')||performance.now()-start>12000)throw Error(item.id+' '+theme+' did not become ready')
              await new Promise(r=>setTimeout(r,24))
            }
            const over=d.documentElement.scrollWidth>d.documentElement.clientWidth
            if(!host.getBoundingClientRect().width||!host.getBoundingClientRect().height)throw Error(item.id+' no bounds')
            if(['switch','contact'].includes(item.kind)&&!host.checked)throw Error(item.id+' not switched on')
            return {id:item.id,theme,bytes:b.payload,images:b.count,over}
          }finally{f.remove()}
        }
        const out=[]
        for(let i=0;i<items.length;i+=4)out.push(...await Promise.all(items.slice(i,i+4).map(validate)))
        return out
      },material)
      console.log(material,batch.length,'over',batch.filter(x=>x.over).map(x=>x.id))
      results.push(...batch)
    }
    assert(count>0 && materials.length>0)
    assert.equal(results.length,count*materials.length)
    assert.deepEqual(errors,[])
    assert.deepEqual(unexpected,[])
    assert.deepEqual(results.filter(x=>x.over),[])
    const sizes=results.map(x=>x.bytes)
    console.log('Offline HTML:',results.length,'cases.',Math.min(...sizes),Math.max(...sizes),'bytes. No subrequests or errors.')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

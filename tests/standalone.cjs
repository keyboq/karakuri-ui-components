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
    // The host supplies a background and a readable text color for transparent embeds.
    // Measure the displayed colors after alpha compositing, including metallic themes.
    const contrast=await p.evaluate(()=>{
      const ratings=[]
      const sheet=document.createElement('div'), bar=document.createElement('karakuri-loader')
      bar.setAttribute('transparent','')
      bar.setAttribute('value','50')
      bar.setAttribute('scene','planet')
      const pen=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
      const brightness=layers=>{
        for(const css of layers){pen.fillStyle=css;pen.fillRect(0,0,1,1)}
        const [r,g,b]=Array.from(pen.getImageData(0,0,1,1).data,n=>{
          const x=n/255
          return x<=.04045?x/12.92:((x+.055)/1.055)**2.4
        })
        return .2126*r+.7152*g+.0722*b
      }
      sheet.append(bar)
      document.body.append(sheet)
      for(const [theme] of window.KarakuriCatalogue(ja=>ja).finishes){
        bar.setAttribute('theme',theme)
        for(const [surface,ink] of [['#fffefa','#282620'],['#161311','#fff7e7']]){
          sheet.style.cssText='background:'+surface+';color:'+ink
          const color=selector=>getComputedStyle(bar.shadowRoot.querySelector(selector)).backgroundColor
          const track=brightness([surface,color('.track')]),fill=brightness([surface,color('.track'),color('.fill')])
          ratings.push([theme,surface,Number(((Math.max(track,fill)+.05)/(Math.min(track,fill)+.05)).toFixed(2))])
        }
      }
      bar.style.setProperty('--karakuri-accent','#db4623')
      const accent=getComputedStyle(bar.shadowRoot.querySelector('.fill')).backgroundColor
      sheet.remove()
      return {ratings,accent}
    })
    console.log('Loader fill / track contrast',contrast.ratings.map(row=>row[2]).join(' '))
    assert.equal(contrast.accent,'rgb(219, 70, 35)')
    for(const [theme,surface,ratio] of contrast.ratings)assert(ratio>=3,theme+' on '+surface+' contrast '+ratio)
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
            const custom={clasp:'.claw',porthole:'.cover',stars:'.stand',pearls:'.stand',fan:'.leaf',drawer:'.box',
              crank:'.piston',telescope:'.glass',ratchet:'.dog',stack:'.spindle',altitude:'.craft',pulley:'.cord',needles:'.scale',studs:'.pins',
              compass:'.pointer',pistons:'.ram',flywheel:'.drive',metronome:'.beat',waypoint:'.compass',gantry:'.axle',
              junction:'.tongue',liftgate:'.floor',radar:'.scan',typebar:'.striker',vial:'.flask',kaleido:'.roundel',
              weekday:'.days',months:'.window',dayarc:'.day',timebars:'.hour'}
            if(custom[item.id]&&!host.shadowRoot.querySelector(custom[item.id]))throw Error(item.id+' missing artwork')
            if(item.kind==='loader'&&host.scene!==item.id)throw Error(item.id+' wrong animation')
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
    // An embed can contain multiple trimmed copies of karakuri.js. The first
    // script must not prevent later scripts from registering their own scenes.
    await p.evaluate(async()=>{
      const {items,finishes}=window.KarakuriCatalogue(ja=>ja)
      const ids=['rack','town','aperture','maltese','planet','shutters','signalbox',
        'boiler','flaps','telegraph','loupe','reels','prism','calendar','fliptime',
        'rosette','seal','scrollwork','loom','loom','tea','crank','porthole','radar','regatta','chimes','weekday','flywheel','liftbox','fan',
        'sukui','jump','fishdance','calipers','bobbin','enamel','alloy','snowfall']
      const parts=await Promise.all(ids.map(async(id,i)=>{
        const item=items.find(row=>row.id===id)
        const theme=finishes[i%finishes.length][0]
        const label='Mixed '+id+' '+i
        const widget=await window.KarakuriExport.prepare(item,theme,label,'en',{backdrop:i%2===1})
        return {item,theme,label,html:widget.inline}
      }))
      for(const list of [parts,[...parts].reverse()]){
        const frame=document.createElement('iframe')
        frame.width=360
        frame.height=540
        frame.style='position:fixed;inset:0 auto auto 0;pointer-events:none;opacity:.01'
        frame.srcdoc='<!doctype html><meta charset="utf-8"><body>'+list.map(part=>'<section>'+part.html+'</section>').join('')
        const done=new Promise(resolve=>{frame.onload=resolve})
        document.body.append(frame)
        try{
          await done
          const doc=frame.contentDocument, blocks=doc.querySelectorAll('section')
          const start=performance.now()
          for(const [i,{item,theme,label}] of list.entries()){
            const block=blocks[i]
            const el=block.querySelector('karakuri-'+item.kind)
            if(el?.getAttribute('theme')!==theme||el.getAttribute('label')!==label)throw Error('Mixed settings: '+label)
            const ready=()=>item.kind==='switch'
              ?el.thumb?.naturalWidth&&el.base?.naturalWidth&&(!item.scene||block.querySelector('karakuri-stage[data-ready]'))
              :el.hasAttribute('data-ready')
            while(!ready()){
              if(block.querySelector('[data-error]')||performance.now()-start>16000)throw Error('Mixed startup: '+label)
              await new Promise(resolve=>setTimeout(resolve,20))
            }
          }
          for(const el of doc.querySelectorAll('karakuri-loader')){
            if(el.scene!==el.getAttribute('scene'))throw Error('A mixed loader fell back to the wrong scene')
          }
          const switches=Array.from(doc.querySelectorAll('karakuri-switch'))
          const before=switches.map(el=>el.checked)
          switches[0].checked=!before[0]
          if(switches.length!==6||switches.some((el,i)=>el.checked!==(i?before[i]:!before[i])))throw Error('Coupled switch states')
          if(doc.documentElement.scrollWidth>doc.documentElement.clientWidth)throw Error('Mixed layout overflow')
        }finally{frame.remove()}
      }
    })
    console.log('38 mixed snippets, both orders, independent controls OK')
    assert(count>0 && materials.length>0)
    assert.equal(results.length,count*materials.length)
    assert.deepEqual(errors,[])
    assert.deepEqual(unexpected,[])
    assert.deepEqual(results.filter(x=>x.over),[])
    const sizes=results.map(x=>x.bytes)
    console.log('Offline HTML:',results.length,'cases.',Math.min(...sizes),Math.max(...sizes),'bytes. No subrequests or errors.')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

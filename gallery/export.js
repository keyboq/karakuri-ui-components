// Export locally. No request is sent to KEYBOQ or a CDN.
window.KarakuriExport = (() => {
  'use strict'
  const encoder = new TextEncoder()
  const root = new URL('../', document.currentScript.src)
  const registry = window[Symbol.for('keyboq.karakuri.assets.v1')]
  const marker = '/*@karakuri-assets*/ {}'
  const scriptTag = '<script defer src="./karakuri.js"></script>'
  const size = text => encoder.encode(text).length
  const escape = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;')
    .replaceAll('<','&lt;').replaceAll('>','&gt;')
  function limits(kind) {
    return {select:[0,2],counter:[0,99999],choice:[0,2],tabs:[0,2],pager:[1,5],rating:[0,5]}[kind]||[0,100]
  }
  function markup(entry, theme, label, options={}) {
    if(options.transparent===undefined && 'backdrop' in options)options={...options,transparent:!options.backdrop}
    const tag=controlMarkup(entry,theme,label,options)
    if(options.transparent!==false || entry.kind==='loader' || (entry.kind==='switch' && entry.scene))return tag
    return '<div style="display:grid;place-items:center;box-sizing:border-box;width:100%;padding:clamp(6px,5%,32px);border-radius:18px;background:radial-gradient(ellipse at 50% 24%,#f2ede3,#ebe5d9)">\n  '+tag+'\n</div>'
  }
  function controlMarkup(entry,theme,label,options){
    const {kind, scene, type} = entry
    let attr = ' theme="'+theme+'" label="'+escape(label)+'"'
    if (options.checked && ['contact','check','playback'].includes(kind)) attr+=' checked'
    if (kind==='disclosure' && options.open) attr+=' open'
    if (kind==='choice'||kind==='tabs'||kind==='select') attr+=' options="'+escape(entry.options())+'"'
    const example={date:'2027-01-15',time:'10:08',color:'#dc663b'}[kind]
    if(example)attr+=' value="'+example+'"'
    if (['select','meter','counter','choice','compare','range','slider','stepper','tabs','pager','rating'].includes(kind)) {
      const [min,max]=limits(kind)
      const value=Number.isFinite(options.value)?options.value:entry.value
      const initial=Math.max(min,Math.min(max,Math.round(value)))
      attr+=' value="'+initial+'"'
      if(kind==='range'){
        const end=Number.isFinite(options.end)?options.end:entry.end
        attr+=' end="'+Math.max(initial,Math.min(max,Math.round(end)))+'"'
      }
    }
    if (kind === 'loader') {
      if(options.transparent)attr+=' transparent'
      if (Number.isFinite(options.value))attr+=' value="'+Math.min(100,Math.max(0,Math.round(options.value)))+'"'
      if (options.done)attr+=' complete-label="'+escape(options.done)+'"'
    }
    if (kind === 'switch') {
      if (options.checked) attr += ' checked'
      if (Number.isFinite(options.duration)) attr+=' duration="'+Math.max(100,Math.min(10000,Math.round(options.duration)))+'"'
      const control = '<karakuri-switch type="'+type+'"'+attr+'></karakuri-switch>'
      return scene ? '<karakuri-stage scene="'+scene+'"'+(options.transparent?' transparent':'')+'>\n  '+control+'\n</karakuri-stage>' : control
    }
    const content=kind==='disclosure'?escape(entry.body()):kind==='tabs'?
      entry.panels().map((text,i)=>'\n  <span slot="panel-'+i+'">'+escape(text)+'</span>').join('')+'\n':''
    return '<karakuri-'+kind+' scene="'+scene+'"'+attr+'>'+content+'</karakuri-'+kind+'>'
  }
  function asDataURL(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    })
  }
  function bytes(url) {
    return Uint8Array.from(atob(url.split(',')[1]), char => char.charCodeAt(0))
  }
  let offline
  function loadOffline() {
    if (window.__karakuriOffline) return Promise.resolve(window.__karakuriOffline)
    return offline ??= new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = new URL('gallery/offline.js',root)
      script.onload = () => resolve(window.__karakuriOffline)
      script.onerror = () => { offline = null; reject(new Error('portable')) }
      document.head.append(script)
    })
  }
  async function get(path) {
    const response = await fetch(new URL(path,root))
    if (!response.ok) throw new Error(path)
    return response
  }
  async function bundle(names) {
    if (location.protocol === 'file:') {
      const { code, files } = await loadOffline()
      return {code, files:Object.fromEntries(names.map(name => [name,files[name]]))}
    }
    // Load the same runtime and artwork version that is visible in the gallery.
    const version = registry.assetQuery || ''
    const code = await (await get('karakuri.js'+version)).text()
    const files = await Promise.all(names.map(async name => {
      const blob = await (await get('assets/'+name+'.webp'+version)).blob()
      // Some otherwise valid static servers send WebP as octet-stream.
      // Check the RIFF container and image signature before normalising MIME.
      const signature=new Uint8Array(await blob.slice(0,12).arrayBuffer())
      if (String.fromCharCode(...signature.subarray(0,4))!=='RIFF'||
          String.fromCharCode(...signature.subarray(8,12))!=='WEBP')throw Error('image')
      return [name,await asDataURL(blob.slice(0,blob.size,'image/webp'))]
    }))
    return {code, files:Object.fromEntries(files)}
  }
  function page(content,title,lang) {
    return '<!doctype html>\n<html lang="'+lang+'">\n<meta charset="utf-8">\n'+
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n'+
      '<title>'+escape(title)+' · Karakuri UI</title>\n'+
      '<style>html,body{background:transparent}body{display:grid;place-items:center;min-height:100svh;margin:0;font:700 16px system-ui,sans-serif}'+
      'main{width:min(94%,620px);text-align:center;border-radius:18px}karakuri-stage{border-radius:18px}</style>\n'+
      '<body><main>\n'+content+'\n</main></body>\n</html>\n'
  }
  // Small, dependency-free ZIP writer. Entries are stored, since WebP is already compressed.
  // All entry names come from the local manifest and are ASCII.
  function crc32(data) {
    let value = 0xffffffff
    for (const byte of data) {
      value ^= byte
      for(let i=0;i<8;i++) value = (value>>>1) ^ (0xedb88320 & -(value&1))
    }
    return (value ^ 0xffffffff) >>> 0
  }
  function zip(entries) {
    const local = [], directory = []
    let offset = 0, length = 0
    const u16 = n => [n&255,(n>>>8)&255]
    const u32 = n => [...u16(n),...u16(n>>>16)]
    for (const [filename,source] of entries) {
      const name = encoder.encode(filename)
      const data = typeof source === 'string' ? encoder.encode(source) : source
      const shared = [20,0,0,0,0,0,0,0,33,0,...u32(crc32(data)),...u32(data.length),
        ...u32(data.length),...u16(name.length),0,0]
      const header = Uint8Array.of(80,75,3,4,...shared,...name)
      const item = Uint8Array.of(80,75,1,2,20,0,...shared,0,0,0,0,0,0,0,0,0,0,...u32(offset),...name)
      local.push(header,data)
      directory.push(item)
      offset += header.length + data.length
      length += item.length
    }
    const end = Uint8Array.of(80,75,5,6,0,0,0,0,...u16(entries.length),...u16(entries.length),
      ...u32(length),...u32(offset),0,0)
    return new Blob([...local,...directory,end],{type:'application/zip'})
  }
  // Keep the shared standalone runtime for hosted ZIPs. A pasted snippet needs
  // only its own family, and a simple switch does not need the story engine.
  function subset(code,entry) {
    const groups = code.split(/^\/\* @part ([a-z]+) \*\/\r?\n/m)
    if(groups.length<3 || groups.at(-2)!=='end')return code
    const needs = {
      // The first registered loader must understand later embeds on the same page.
      loader:['mechanics','automata','loaders','machines','carnival','displays','progress'],
      switch:entry.scene?['mechanics','automata','tales','folk','world','myths','quarter','plays','workshop','seasons','switch','stage']:['switch'],
      button:['mechanics','actions','souvenirs','button'],
      contact:['mechanics','instrument','contact'],
      check:['mechanics','instrument','choose'],
      choice:['mechanics','instrument','choose'],
      compare:['mechanics','instrument','numeric','compare'],
      range:['mechanics','instrument','numeric','range'],
      slider:['mechanics','instrument','numeric','adjust'],
      stepper:['mechanics','instrument','numeric','adjust'],
      disclosure:['mechanics','instrument','disclosure'],
      tabs:['mechanics','instrument','navigation'],
      pager:['mechanics','instrument','navigation'],
      meter:['mechanics','instrument','numeric','readouts'],
      counter:['mechanics','instrument','numeric','readouts'],
      select:['mechanics','instrument','fields','selection'],
      search:['mechanics','instrument','fields','selection'],
      date:['mechanics','instrument','fields','pickers'],
      time:['mechanics','instrument','fields','pickers'],
      color:['mechanics','instrument','fields','tint'],
      playback:['mechanics','instrument','playback'],
      rating:['mechanics','instrument','rating']
    }
    const enabled = new Set(['core',...needs[entry.kind],'end'])
    if(['aperture','jack','maltese','abacus'].includes(entry.id))enabled.add('precision')
    if(['shutters','semaphore','signalbox','belt'].includes(entry.id))enabled.add('signals')
    if(['filament','rosette','scrollwork','doors'].includes(entry.id))enabled.add('cabinet')
    if(['clasp','porthole','compass','pistons','stars','pearls','fan','drawer'].includes(entry.id))enabled.add('fasteners')
    if(['crank','telescope','ratchet','stack','altitude','pulley','needles','studs'].includes(entry.id))enabled.add('gauges')
    if(['junction','liftgate','radar','typebar','vial','kaleido','weekday','months','dayarc','timebars'].includes(entry.id))enabled.add('stationery')
    let result=groups[0]
    for(let i=1;i<groups.length;i+=2) if(enabled.has(groups[i]))result+=groups[i+1]
    return result
  }
  async function prepare(entry,theme,label,lang,options={}) {
    // Select files before loading so a transparent embed never requires the backing art.
    const transparent = typeof options==='boolean' ? options : (options.transparent ?? !options.backdrop)
    const names = registry.filesFor(entry.kind,entry.scene,theme,entry.type,transparent)
    const {code,files} = await bundle(names)
    if (!code.includes(marker) || !names.every(n=>files[n]?.startsWith('data:image/webp;base64,'))) {
      throw new Error('assets')
    }
    const packed = subset(code,entry).replace(marker, () => JSON.stringify(files))
    const block = '<script>\n'+packed+'\n</script>\n'
    const blockBytes = size(block)
    const prefix = 'karakuri-'+(entry.scene||entry.type)+'-'+theme
    const license = code.slice(code.indexOf('MIT License'), code.indexOf('*/')).trim()+'\n'
    let control, short, inline, title
    const widget = {
      count:names.length,
      hostedSize:size(code)+Object.values(files).reduce((sum,url)=>sum+bytes(url).length,0),
      customize(caption, options) {
        title = caption
        control = markup(entry,theme,caption,{...options,transparent})
        short = scriptTag+'\n'+control
        inline = block+control
        this.control = control
        this.short = short
        this.inline = inline
        this.payload = blockBytes+size(control)
      },
      download(selfHosted) {
        const blob = selfHosted ? zip([
          ['index.html',page(short,title,lang)],['karakuri.js',code],['LICENSE',license],
          ...names.map(name => ['assets/'+name+'.webp',bytes(files[name])])
        ]) : new Blob([page(inline,title,lang)],{type:'text/html;charset=utf-8'})
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = prefix + (selfHosted?'.zip':'.html')
        document.body.append(a)
        a.click()
        a.remove()
        setTimeout(()=>URL.revokeObjectURL(a.href),30000)
      }
    }
    widget.customize(label)
    return widget
  }
  return { prepare, markup, scriptTag, limits }
})()

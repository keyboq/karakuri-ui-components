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
  function markup(entry, theme, label, options={}) {
    const {kind, scene, type} = entry
    let attr = ' theme="'+theme+'" label="'+escape(label)+'"'
    if (kind === 'loader' && Number.isFinite(options.value)) {
      const v = Math.min(100,Math.max(0,Math.round(options.value)))
      attr += ' value="'+v+'" complete-label="'+escape(options.done)+'"'
    }
    if (kind === 'switch') {
      if (options.checked) attr += ' checked'
      const control = '<karakuri-switch type="'+type+'"'+attr+'></karakuri-switch>'
      return scene ? '<karakuri-stage scene="'+scene+'">\n  '+control+'\n</karakuri-stage>' : control
    }
    return '<karakuri-'+kind+' scene="'+scene+'"'+attr+'></karakuri-'+kind+'>'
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
    const code = await (await get('karakuri.js')).text()
    const files = await Promise.all(names.map(async name => {
      const blob = await (await get('assets/'+name+'.webp')).blob()
      return [name,await asDataURL(blob)]
    }))
    return {code, files:Object.fromEntries(files)}
  }
  function page(content,title,lang) {
    return '<!doctype html>\n<html lang="'+lang+'">\n<meta charset="utf-8">\n'+
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n'+
      '<title>'+escape(title)+' · Karakuri UI</title>\n'+
      '<style>body{background:#f8f6ef;display:grid;place-items:center;min-height:100svh;margin:0;font:700 16px system-ui,sans-serif}'+
      'main{width:min(94%,620px);text-align:center;border-radius:18px}</style>\n'+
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
      loader:['mechanics','loaders','progress'],
      switch:entry.scene?['switch','stage']:['switch'],
      button:['mechanics','button']
    }
    const enabled = new Set(['core',...needs[entry.kind],'end'])
    let result=groups[0]
    for(let i=1;i<groups.length;i+=2) if(enabled.has(groups[i]))result+=groups[i+1]
    return result
  }
  async function prepare(entry,theme,label,lang) {
    const names = registry.filesFor(entry.kind,entry.scene,theme,entry.type)
    const {code,files} = await bundle(names)
    if (!code.includes(marker) || !names.every(n=>files[n]?.startsWith('data:image/webp;base64,'))) {
      throw new Error('assets')
    }
    const packed = subset(code,entry).replace(marker, () => JSON.stringify(files))
    const block = '<script>\n'+packed+'\n</script>\n'
    const blockBytes = size(block)
    const prefix = 'karakuri-'+(entry.scene||entry.type)+'-'+theme
    const license = code.slice(code.indexOf('MIT License'), code.indexOf('*/')).trim()+'\n'
    let control, short, inline
    const widget = {
      count:names.length,
      hostedSize:size(code)+Object.values(files).reduce((sum,url)=>sum+bytes(url).length,0),
      customize(caption, options) {
        control = markup(entry,theme,caption,options)
        short = scriptTag+'\n'+control
        inline = block+control
        this.control = control
        this.short = short
        this.inline = inline
        this.payload = blockBytes+size(control)
      },
      download(selfHosted) {
        const blob = selfHosted ? zip([
          ['index.html',page(short,label,lang)],['karakuri.js',code],['LICENSE',license],
          ...names.map(name => ['assets/'+name+'.webp',bytes(files[name])])
        ]) : new Blob([page(inline,label,lang)],{type:'text/html;charset=utf-8'})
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
  return { prepare, markup, scriptTag }
})()

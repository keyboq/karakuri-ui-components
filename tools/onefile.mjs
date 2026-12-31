// Build an offline gallery with its theatre, example and exporter in one file.
// No framework, service worker or local server. Never include this file in
// the hosted site, where each component can load just its own artwork.
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('..',import.meta.url))
process.chdir(root)
process.argv.push('--portable')
await import('../build.mjs')
const read=file=>readFileSync(file,'utf8').replaceAll('\r\n','\n')
const data=(file,type)=>'data:'+type+';base64,'+readFileSync(file).toString('base64')
const encode=value=>JSON.stringify(value).replaceAll('<','\\u003c')
const assets=JSON.parse(read('gallery/offline.js').split('window.__karakuriOffline = ')[1])
const marker='/*@karakuri-assets*/ {}'
assert(assets.code.includes(marker))
function change(input,from,to){
  assert(input.includes(from),'Refresh the offline mapping for '+from)
  return input.replaceAll(from,()=>to)
}
function extract(file){
  const page=read(file)
  const take=tag=>page.match(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>'))?.[1].trim()||''
  return {title:take('title'),css:take('style'),js:take('script'),
    body:take('body').split('<script>')[0].trim()}
}
const gallery=extract('index.html')
const theatre=extract('examples/theatre.html')
const connected=extract('examples/connected.html')
gallery.css=read('gallery/style.css')
gallery.body=change(gallery.body,'gallery/kibokun.png',data('gallery/kibokun.png','image/png'))
theatre.body=change(theatre.body,'../index.html','')
connected.body=change(connected.body,'href="../index.html"','href="?style=all"')
const font=data('gallery/zen-maru.woff2','font/woff2')
for(const p of [gallery,theatre,connected]){
  assert(p.body&&p.title&&p.css)
  p.css=change(p.css,p===gallery?'zen-maru.woff2':'../gallery/zen-maru.woff2','__ZEN__')
  p.css=p.css.replace(/\.\.\/assets\/([a-z-]+)\.webp/g,(_,id)=>{
    assert(assets.files[id]);return '__IMG_'+id+'__'
  })
}
const exportCode=change(change(read('gallery/export.js'),
  "new URL('../', document.currentScript.src)","new URL('./', location.href)"),
  "if (location.protocol === 'file:')", "if (window.__karakuriOffline)")
// The exporter prints closing script tags as part of two JS strings.
gallery.js=change(exportCode,'</script>','<\\/script>')+'\n;'+read('gallery/catalog.js')+'\n;'+read('gallery/photos.js')+'\n;'+read('gallery/app.js')
gallery.js=change(gallery.js,"'examples/theatre.html?lang=","'?view=theatre&lang=")
gallery.js=change(gallery.js,"'examples/connected.html?lang=","'?view=example&lang=")
// A bare file opens on the new collection. An explicit All survives refresh.
gallery.js=change(gallery.js,'const url = new URL(location.href)',"const url = new URL(location.href)\n  if(!url.search&&!url.hash)url.search='?style=new'")
gallery.js=change(gallery.js,"if(style!=='all')copy.searchParams.set('style',style)","copy.searchParams.set('style',style)")
theatre.js=change(theatre.js,"location.protocol==='file:'?'../index.html':'../'","''")
theatre.js=change(theatre.js,'new URLSearchParams({lang:language','new URLSearchParams({view:"theatre",lang:language')
theatre.js=change(theatre.js,`'url("../assets/'+key+'-grain.webp")'`,`'url("'+window.__karakuriOffline.files[key+'-grain']+'")'`)
connected.js=change(connected.js,"'../index.html?lang=en'","'?lang=en&style=all'")
connected.js=change(connected.js,"'../assets/'+material+'-cog'+n+'.webp'","window.__karakuriOffline.files[material+'-cog'+n]")
const contents={gallery,theatre,example:connected}
const script=code=>{
  assert(!/<\/script/i.test(code),'A closing script tag cannot be embedded directly')
  return '<script>\n'+code+'\n</script>\n'
}
let html='<!doctype html><html lang="ja"><head><meta charset="utf-8">'+
  '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">'+
  '<link rel="icon" href="'+data('gallery/kibokun.png','image/png')+'"><title>Karakuri UI · KEYBOQ</title></head><body>\n'
html+=script('window.__karakuriOffline='+encode(assets))
html+=script(change(assets.code,marker,'window.__karakuriOffline.files'))
html+=script(`const embeddedFont=${encode(font)}
const selectedView=new URLSearchParams(location.search).get('view')
const currentView=['theatre','example'].includes(selectedView)?selectedView:'gallery'
const notices=${encode({'LICENSE':read('LICENSE'),'gallery/OFL.txt':read('gallery/OFL.txt')})}
document.addEventListener('click',event=>{
  const link=event.target.closest('a')
  const url=link?.getAttribute('href')
  if(!Object.hasOwn(notices,url))return
  event.preventDefault()
  const dialog=document.createElement('dialog')
  dialog.style='width:min(90%,610px);max-height:80vh;padding:20px;overflow:auto'
  const exit=document.createElement('button')
  exit.textContent='× Close'
  exit.onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  const text=document.createElement('pre')
  text.style='white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.6 monospace'
  text.textContent=notices[url]
  dialog.append(exit,text)
  document.body.append(dialog)
  dialog.showModal()
})`)
for(const [key,{title,css,body,js}] of Object.entries(contents)){
  // Only static repository markup is rendered. Query values choose a page,
  // never script or HTML content.
  html+=script(`if(currentView==='${key}'){
    document.title=${encode(title)}
    const cssElement=document.createElement('style')
    cssElement.textContent=${encode(css)}.replaceAll('__ZEN__',embeddedFont)
      .replace(/__IMG_([a-z-]+)__/g,(_,id)=>window.__karakuriOffline.files[id])
    document.head.append(cssElement)
    document.body.insertAdjacentHTML('beforeend',${encode(body)})
    ;(()=>{${js}\n})()
  }`)
}
const out=path.join(root,'preview','Karakuri-UI.html')
mkdirSync(path.dirname(out),{recursive:true})
html+='</body></html>\n'
writeFileSync(out,html)
console.log(out,Buffer.byteLength(html),'bytes')

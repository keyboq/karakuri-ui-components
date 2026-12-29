import assert from 'node:assert/strict'
import {test} from 'node:test'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'
import {gzipSync} from 'node:zlib'

const root=fileURLToPath(new URL('..',import.meta.url))
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replaceAll('\r\n','\n')
const source=read('karakuri.js')
const definitions=new Map()
const kernel=runInNewContext(source.replace(/\}\)\(\)\s*$/, 'return {fables,couplings,inspectRocker(fn){const solve=rocker;rocker=(...args)=>fn(solve(...args),...args);return ()=>{rocker=solve}},registry,themes,storyArt,loaderArt,instrumentScenes,tau,follower,trainCentres,pitchRadius,crank,scenes,painter} })()'),{
  document:{currentScript:null},
  HTMLElement:class{},
  customElements:{
    get:name=>definitions.get(name),
    define:(name,klass)=>definitions.set(name,klass)
  }
})
const near=(x,y,tolerance=1e-8)=>assert(Math.abs(x-y)<tolerance,x+' ≠ '+y)
test('Distribution contains the current source and MIT notice and is safe in a script tag',()=>{
  for(const name of fs.readdirSync(path.join(root,'src'))){
    assert(source.includes(read('src/'+name).trim()),'Rebuild '+name)
  }
  assert(source.includes(read('LICENSE').trim()))
  assert.equal(source.split('/*@karakuri-assets*/ {}').length,2)
  assert(!/<\/script/i.test(source))
  assert(!/https?:\/\//i.test(source))
  assert.equal(definitions.size,13)
  console.log('Runtime',Buffer.byteLength(source),'bytes,',gzipSync(source).length,'bytes gzip')
})
const catalogue=runInNewContext(read('gallery/catalog.js')+';window.KarakuriCatalogue',{window:{}})
const {items,kinds,finishes}=catalogue(ja=>ja)
test('Catalogue is bilingual, with distinct IDs and declared interactions for each style',()=>{
  assert.equal(items.length,60)
  assert.equal(new Set(items.map(e=>e.id)).size,items.length)
  assert.equal(kinds.length-1,11)
  assert.deepEqual(Array.from(finishes,row=>row[0]),Array.from(kernel.themes))
  const other=catalogue((ja,en)=>en)
  for(const lang of [items,other.items])for(const kind of ['pager','tabs','choice']){
    const names=lang.filter(item=>item.kind===kind).map(item=>item.label())
    assert.equal(new Set(names).size,names.length,'Duplicate accessible name in '+kind)
  }
  for(const [i,item] of items.entries()){
    assert.match(item.id,/^[a-z]+$/)
    assert(definitions.has('karakuri-'+item.kind))
    assert.notEqual(item.name(),other.items[i].name())
    for(const row of [item,other.items[i]])assert(row.name()&&row.label()&&row.detail()&&row.family()&&row.sub())
    if(item.kind==='loader')assert(Object.hasOwn(kernel.loaderArt,item.scene))
    if(item.kind==='switch'&&item.scene)assert(Object.hasOwn(kernel.storyArt,item.scene))
    if(kernel.instrumentScenes[item.kind])assert(kernel.instrumentScenes[item.kind].includes(item.scene))
  }
  assert.equal(items.filter(e=>e.style==='tale').length,12)
  assert.equal(items.filter(e=>e.style==='myth').length,4)
  assert.equal(items.filter(e=>e.subtype==='slide').length,30)
  assert.deepEqual(items.filter(e=>e.style==='tale'||e.style==='myth').map(e=>e.id).sort().join(),Object.keys(kernel.fables).sort().join())
  assert.equal(items.filter(e=>e.style==='simple').length,28)
  assert.equal(items.filter(e=>e.style==='story').length,16)
  assert.equal(new Set(items.filter(e=>e.category==='switch').map(e=>e.subtype)).size,5)
})
test('All 60 components have five complete material sets with no unused WebPs',()=>{
  const used=new Set()
  let count=0
  for(const theme of kernel.themes)for(const {kind,scene,type} of items){
    const list=kernel.registry.filesFor(kind,scene,theme,type)
    assert(list.length>0)
    assert.equal(list.length,new Set(list).size)
    for(const key of list){
      const name=key+'.webp'
      assert.match(name,/^[\w-]+\.webp$/)
      const asset=fs.readFileSync(path.join(root,'assets',name))
      assert.equal(asset.toString('ascii',8,12),'WEBP',name)
      used.add(name)
    }
    count++
  }
  assert.equal(count,300)
  assert.deepEqual([...used].sort(),fs.readdirSync(path.join(root,'assets')).filter(f=>f.endsWith('.webp')).sort())
})
test('Transparent exports skip exactly the backdrop for each story and finish',()=>{
  const toggles=items.filter(e=>e.kind==='switch')
  assert.equal(toggles.length,30)
  for(const {kind,scene,type} of toggles)for(const theme of kernel.themes){
    const painted=kernel.registry.filesFor(kind,scene,theme,type)
    const clear=kernel.registry.filesFor(kind,scene,theme,type,true)
    assert.deepEqual(clear,painted.filter(file=>!file.startsWith('backdrop-')))
    assert.equal(painted.length-clear.length,scene?1:0)
    if(scene)assert(painted.includes('backdrop-'+scene))
  }
})
test('Involute pitch circles are tangent. Tooth-to-gap phase is constant even on a moving carrier',()=>{
  const {tau,follower,trainCentres,pitchRadius}=kernel
  for(const [n,m] of [[18,12],[12,18],[18,10],[10,18]]){
    const [a,b]=trainCentres([n,m],0,1.22)
    near(b-a,1.22*(pitchRadius(n)+pitchRadius(m)))
    for(let i=0;i<=200;i++){
      const angle=i/200*tau*3,direction=Math.cos(angle)
      const other=follower(angle,n,m,direction)
      near((direction-angle)*n+(direction+Math.PI-other)*m,Math.PI)
      const velocity=follower(angle+.1,n,m,direction)-other
      near(velocity,-n*.1/m)
    }
  }
})
test('All crank pins on the train keep a rigid coupling and roll without slip',()=>{
  const {crank}=kernel
  let previous
  for(let i=0;i<=500;i++){
    const x=104+i*464/500,angle=(x-104)/24+.39
    const [a,b,c]=[-62,0,62].map(d=>crank(x+d,-24,12,angle))
    near(Math.hypot(a[0]-b[0],a[1]-b[1]),62)
    near(c[0]-a[0],124)
    near(c[1]-a[1],0)
    if(previous)near((angle-previous.angle)*24,x-previous.x)
    previous={x,angle}
  }
})
function stub(tag){
  const host=Object.create(definitions.get(tag).prototype)
  const attrs=new Map()
  host.getAttribute=k=>attrs.get(k)??null
  host.setAttribute=(k,v)=>attrs.set(k,v)
  host.removeAttribute=k=>attrs.delete(k)
  host.toggleAttribute=(k,on)=>on?attrs.set(k,''):attrs.delete(k)
  host.hasAttribute=k=>attrs.has(k)
  return host
}
test('Each transparent loader keeps its mechanism without the sky or backing plate',()=>{
  const loaders=items.filter(e=>e.kind==='loader')
  assert.equal(loaders.length,6)
  for(const {kind,scene,type} of loaders)for(const theme of kernel.themes){
    const painted=kernel.registry.filesFor(kind,scene,theme,type)
    const clear=kernel.registry.filesFor(kind,scene,theme,type,true)
    assert.deepEqual(clear,painted.filter(file=>!file.startsWith('sky-')&&!file.endsWith('-grain')))
    assert.equal(painted.length-clear.length,1)
  }
})

test('A stage honours a transparent property set before its script loads',()=>{
  const e=stub('karakuri-stage')
  e.querySelector=()=>null
  Object.defineProperty(e,'transparent',{configurable:true,writable:true,value:true})
  e.connectedCallback()
  assert.equal(Object.hasOwn(e,'transparent'),false)
  assert(e.hasAttribute('transparent')&&e.transparent)
  e.transparent=false
  assert(!e.hasAttribute('transparent')&&!e.transparent)
})
test('Types include all registered tags, and no extra tags',()=>{
  const declared=Array.from(read('karakuri.d.ts').matchAll(/^    '(karakuri-\w+)':/gm),m=>m[1])
  assert.deepEqual(declared.sort(),[...definitions.keys()].sort())
})
test('Numeric fields use the step grid through zero and near both ends',()=>{
  for(const name of ['slider','stepper']){
    const e=stub('karakuri-'+name)
    e.min=-1.2;e.max=1.25;e.step=.1
    for(const [from,to] of [[-100,-1.2],[-.1,-.1],[0,0],[.3,.3],[1.18,1.2],[1.25,1.2],[10,1.2]]){
      e.value=from
      assert.equal(e.value,to)
    }
    e.min=-3e-7;e.max=3e-7;e.step=1e-7;e.value=0
    assert.equal(e.value,0)
    e.value+=e.step
    assert.equal(e.value,1e-7)
  }
})
test('Progress values clamp, missing/invalid values are indeterminate, invalid maxima default to 100',()=>{
  const host=stub('karakuri-loader')
  assert.equal(host.value,null)
  host.max=12
  host.value=21
  assert.equal(host.value,12)
  host.value=-4
  assert.equal(host.value,0)
  host.value=6.35
  assert.equal(host.value,6.35)
  for(const v of [NaN,Infinity,'',null]){
    host.value=v
    assert.equal(host.value,null)
  }
  host.max=-1
  assert.equal(host.max,100)
  host.paused=true
  assert(host.paused)
  host.paused=false
  assert(!host.paused)
})
test('All sixteen puppet theatres stay coupled throughout their travel',testContext=>{
  let links=0
  // Only wrap the solver inside the test VM. Inspect every linkage as
  // positioned by the scene, including small joints in moving puppets.
  testContext.after(kernel.inspectRocker((p,x,y,px,py,phase,radius,arm)=>{
    near(Math.hypot(x-p.u,y-p.v),radius)
    near(Math.hypot(px-p.a,py-p.b),arm)
    near(Math.hypot(p.a-p.u,p.b-p.v),p.length)
    assert(Number.isFinite(p.tilt))
    links++
    return p
  }))
  // Record what the real scene functions send to the painter, so an
  // accidentally detached shaft fails this test even if the helpers pass.
  const {fables,pitchRadius}=kernel
  const frames=Array.from({length:101},(_,i)=>i/100)
  const mounts=new Map()
  function record(id,t){
    let depth=0
    const gears=[],rods=[],sprites=[],translations=[],turns=[]
    const noop=()=>{}
    const c={save(){depth++},restore(){assert(--depth>=0)},clip:noop,rect:noop,
      beginPath:noop,arc:noop,stroke:noop,fill:noop,fillRect:noop,scale:noop,rotate:a=>turns.push(a),
      translate:(x,y)=>translations.push([x,y])}
    fables[id]({c,gear:(...g)=>gears.push(g),bar:(...b)=>rods.push(b),
      sprite:(...s)=>sprites.push(s),dot:noop,halo:noop,pin:noop,metal:noop,colors:['#8090a0']},t)
    assert.equal(depth,0)
    for(const list of [gears,rods,sprites,translations]){
      for(const row of list){
        assert(row.filter(n=>typeof n==='number').every(Number.isFinite),id+' at '+t+' → '+row.join(','))
      }
    }
    gears.sort((a,b)=>a[1]-b[1])
    for(let i=1;i<gears.length;i++){
      const [m,ax,ay,a,scale]=gears[i-1]
      const [n,bx,by,b]=gears[i]
      near(Math.hypot(ax-bx,ay-by),scale*(pitchRadius(m)+pitchRadius(n)))
      // Adjacent radial tooth phases must be separated by half a tooth.
      near(Math.cos(-a*m+(Math.PI-b)*n),-1)
    }
    const beam=sprites.find(s=>s[0]==='beam')
    const spec=kernel.couplings[id]
    assert.equal(!!beam,!!spec,id)
    if(beam){
      // The holes sit 3.6%, 50% and 96.4% along the openwork rod.
      const [,midX,midY,width,,rotation,originX,originY]=beam
      near(rotation,0)
      near(originX,.5)
      near(originY,spec[1])
      // A meshed wheel can start several teeth ahead. Each pin's
      // mounting offset must stay fixed relative to its own wheel.
      const drive=gears[spec[2]][3]
      for(const i of [0,1,2]){
        const [,x,y,angle]=gears[spec[2]+2*i], key=id+'-'+i
        if(t===0)mounts.set(key,drive-angle+Math.PI/2)
        const [u,v]=kernel.crank(x,y,12.7,angle+mounts.get(key))
        near(midX+(i-1)*width*.464,u)
        near(midY,v)
      }
    }
    return {gears,rods,sprites,translations,turns}
  }
  for(const p of frames){
    for(const id of Object.keys(fables).filter(id=>!['riding','bamboo','peach','coach'].includes(id))){
      const {gears,sprites,rods}=record(id,p)
      assert.equal(gears.length,id==='bridge'?6:7,id)
      const assets=kernel.registry.filesFor('switch',id,'gold','rack').filter(n=>n.startsWith('tale-'))
      assert.deepEqual([...new Set(sprites.map(s=>s[0]).filter(k=>k!=='beam'))].sort(),Array.from(assets,(_,i)=>'part'+i),id)
      if(id==='kettle'){
        const [u,v,x,y]=rods.find(r=>r[4]===6 && r[2]===454)
        near(Math.hypot(u-x,v-y),63)
      }
      if(id==='bridge'){
        near(gears.at(-1)[3]-record(id,0).gears.at(-1)[3],
          record(id,0).gears[0][3]-gears[0][3])
      }
      if(id==='bear'&&p>=.54)near(sprites.find(s=>s[0]==='part0')[1]-sprites.find(s=>s[0]==='part1')[1],2)
    }
    const red=record('riding',p)
    const [n,,,angle,scale]=red.gears[0]
    const x=red.sprites.find(s=>s[0]==='part0')[1]
    near(x-225,pitchRadius(n)*scale*angle)
    const [ax,ay,bx,by]=red.rods.find(b=>b[4]===7)
    near(Math.hypot(ax-bx,ay-by),55)
    for(const id of ['bamboo','peach']){
      const {turns,gears}=record(id,p)
      assert.equal(gears.length,4)
      near(turns[0],-turns[1])
      near(turns[0],gears[1][3])
    }
    const coach=record('coach',p)
    const distance=coach.translations.at(-1)[0]-253
    for(const wheel of coach.sprites.filter(s=>s[0]==='part1')){
      near(wheel[3]*.5*wheel[5],distance)
    }
  }
  assert(links>=101*8,'Expected multiple articulated figures')
  console.log('Measured crank, rocker and rod lengths for',links,'linkage poses')
})
test('Switch travel duration follows scene defaults and bounded author settings',()=>{
  const el=stub('karakuri-switch')
  el.closest=()=>null
  assert.equal(el.duration,500)
  el.setAttribute('type','rack')
  assert.equal(el.duration,640)
  for(const id of Object.keys(kernel.fables)){
    el.closest=()=>({getAttribute:()=>id})
    assert.equal(el.duration,1180,id)
  }
  el.closest=()=>({getAttribute:()=> 'riding'})
  assert.equal(el.duration,1180)
  for(const [raw,expected] of [[2750,2750],[1,100],[12000,10000],[0,1180],[Infinity,1180]]){
    el.duration=raw
    assert.equal(el.duration,expected)
  }
})

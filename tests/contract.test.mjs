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
const kernel=runInNewContext(source.replace(/\}\)\(\)\s*$/, 'return {pistonPosition,actions,apertureShape,jackPose,genevaPose,quarter,quarterFrame,hammerPose,fables,couplings,inspectRocker(fn){const solve=rocker;rocker=(...args)=>fn(solve(...args),...args);return ()=>{rocker=solve}},registry,themes,storyArt,loaderArt,instrumentScenes,tau,follower,trainCentres,pitchRadius,crank,scenes,painter} })()'),{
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
  assert.equal(definitions.size,23)
  console.log('Runtime',Buffer.byteLength(source),'bytes,',gzipSync(source).length,'bytes gzip')
})
const catalogue=runInNewContext(read('gallery/catalog.js')+';window.KarakuriCatalogue',{window:{}})
const {items,kinds,finishes}=catalogue(ja=>ja)
test('Catalogue is bilingual, with distinct IDs and declared interactions for each style',()=>{
  assert.equal(items.length,200)
  assert.equal(new Set(items.map(e=>e.id)).size,items.length)
  assert.equal(kinds.length-1,21)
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
  assert.equal(items.filter(e=>e.style==='tale').length,22)
  assert.equal(items.filter(e=>e.style==='myth').length,6)
  assert.equal(items.filter(e=>e.subtype==='slide').length,68)
  assert.deepEqual(items.filter(e=>e.style==='tale'||e.style==='myth').map(e=>e.id).sort().join(),[...Object.keys(kernel.fables),'loom','bowl','grapes','singer','petal','soldier','icarus','jade','hats','treasure','north','axes'].sort().join())
  assert.equal(items.filter(e=>e.style==='simple').length,100)
  assert.equal(items.filter(e=>e.style==='story').length,72)
  assert.equal(items.filter(e=>e.isNew).length,20)
  assert.equal(new Set(items.filter(e=>e.category==='switch').map(e=>e.subtype)).size,5)
})
test('Published guides cover each scene and the bilingual release matches the gallery',()=>{
  const guide=read('docs/reference.md'),stories=read('docs/sources.md'),news=read('docs/seasons.md')
  const {version}=JSON.parse(read('package.json'))
  for(const entry of items){
    assert(guide.includes('`'+entry.id+'`')||guide.includes('="'+entry.id+'"'),entry.id+' missing from API reference')
    if(entry.style==='tale'||entry.style==='myth'){
      assert(stories.includes('?scene='+entry.id+')'),entry.id+' Japanese theatre link')
      assert(stories.includes('?lang=en&scene='+entry.id+')'),entry.id+' English theatre link')
    }
    if(entry.isNew){
      const url='https://keyboq.com/products/karakuri-ui/components/'+entry.id+'/'
      assert(news.includes(']('+url+')')&&news.includes(']('+url+'en/)'),entry.id+' bilingual guide')
    }
  }
  for(const file of ['README.md','README.ja.md']){
    const intro=read(file)
    assert(intro.includes('Karakuri-UI-'+version+'.html'))
    assert(intro.includes('Karakuri-Studio-'+version+'.html'))
    for(const [kind] of kinds.slice(1)){
      const count=items.filter(el=>el.category===kind).length
      assert(intro.includes('kind='+kind+') | '+count+' |'),file+' '+kind+' count')
    }
  }
})

test('TypeScript exposes every registered tag, design and finish used by the gallery',()=>{
  const declarations=read('karakuri.d.ts')
  const variants=new Map([['Finish',Array.from(kernel.themes)]])
  for(const {kind,scene,type} of items){
    const name=kind==='switch'?(scene?'StageScene':'SwitchType'):kind[0].toUpperCase()+kind.slice(1)+'Scene'
    if(!variants.has(name))variants.set(name,[])
    variants.get(name).push(scene||type)
  }
  for(const [name,values] of variants){
    const section=declarations.split('export type '+name+' = ')[1]?.split(/\nexport /)[0]
    assert(section,name)
    const declared=Array.from(section.matchAll(/'([a-z]+)'/g),match=>match[1])
    assert.deepEqual(declared.sort(),values.sort(),name)
  }
  const tags=Array.from(declarations.matchAll(/'(karakuri-[a-z]+)':/g),match=>match[1])
  assert.deepEqual(tags.sort(),[...definitions.keys()].sort())
})
test('The iris closes around one centre, the lift has two rigid bars, and the Geneva pin stays in its slot',()=>{
  const {apertureShape,jackPose,genevaPose}=kernel
  // 1001 independent samples include both limits, reverse indexing and the dwells.
  for(let frame=0;frame<=1000;frame++){
    const t=frame/1000
    const blades=apertureShape(t)
    assert.equal(blades.length,8)
    for(const [i,b] of blades.entries()){
      const a=blades[(i+7)%8]
      near(Math.hypot(b.pinX,b.pinY),49)
      // Each aperture edge must be tangent to the same clear circle.
      const dx=b.x-a.x,dy=b.y-a.y
      near(Math.abs(dx*a.y-dy*a.x)/Math.hypot(dx,dy),2+32*t)
      near((b.pinX-a.x)*dy-(b.pinY-a.y)*dx,0)
      assert(Math.hypot(a.x,a.y)<49)
    }
    const {left,right,top}=jackPose(t)
    near((left+right)/2,110)
    near(Math.hypot(right-left,118-top),113)
    assert(left>31&&right<189&&top>10&&top<118)
    const {output,driver}=genevaPose(t)
    near(genevaPose(t-1).output,output-Math.PI/3)
    const x=54-27*Math.cos(driver),y=-27*Math.sin(driver)
    if(t>=1/3&&t<=2/3){
      const angle=output-Math.PI/6
      near(Math.cos(angle)*y-Math.sin(angle)*x,0)
      assert(Math.hypot(x,y)>=27&&Math.hypot(x,y)<46.77)
    }else near(output,t<.5?0:Math.PI/3)
  }
})

test('All 200 components have five complete material sets with no unused WebPs',()=>{
  const used=new Set()
  let count=0
  for(const theme of kernel.themes)for(const {kind,scene,type} of items){
    const list=kernel.registry.filesFor(kind,scene,theme,type)
    assert(list.length>0)
    assert.equal(list.length,new Set(list).size)
    for(const key of list){
      const name=key+'.webp'
      assert.match(name,/^[\w-]+\.webp$/)
      if(used.has(name))continue
      const asset=fs.readFileSync(path.join(root,'assets',name))
      assert.equal(asset.toString('ascii',8,12),'WEBP',name)
      used.add(name)
    }
    count++
  }
  assert.equal(count,1000)
  assert.deepEqual([...used].sort(),fs.readdirSync(path.join(root,'assets')).filter(f=>f.endsWith('.webp')).sort())
})
test('Transparent exports skip exactly the backdrop for each story and finish',()=>{
  const toggles=items.filter(e=>e.kind==='switch')
  assert.equal(toggles.length,68)
  for(const {kind,scene,type} of toggles)for(const theme of kernel.themes){
    const painted=kernel.registry.filesFor(kind,scene,theme,type)
    const clear=kernel.registry.filesFor(kind,scene,theme,type,true)
    assert.deepEqual(clear,painted.filter(file=>!file.startsWith('backdrop-')))
    assert.equal(painted.length-clear.length,scene?1:0)
    if(scene)assert(painted.includes('backdrop-'+(kernel.quarter[scene]?.[1]??scene)))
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
  assert.equal(loaders.length,20)
  for(const {kind,scene,type} of loaders)for(const theme of kernel.themes){
    const painted=kernel.registry.filesFor(kind,scene,theme,type)
    const clear=kernel.registry.filesFor(kind,scene,theme,type,true)
    assert.deepEqual(clear,painted.filter(file=>!file.startsWith('sky-')&&!file.startsWith('backdrop-')&&!file.endsWith('-grain')))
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

function tracingPainter(){
  let depth=0
  const gears=[],rods=[],sprites=[],firstShift=[]
  const check=(...args)=>{
    for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),'Invalid geometry')
  }
  const record=list=>(...args)=>{check(...args);list.push(args)}
  const c={save(){depth++},restore(){assert(--depth>=0)},clip:check,rect:check,
    beginPath:check,arc:check,stroke:check,fill:check,fillRect:check,scale:check,rotate:check,
    translate:record(firstShift),transform:check,moveTo:check,lineTo:check,closePath:check,roundRect:check}
  return {
    painter:{c,gear:record(gears),bar:record(rods),sprite:record(sprites),dot:check,halo:check,pin:check,
      metal:check,colors:['#123','#234','#345','#456']},
    gears,rods,sprites,firstShift,depth:()=>depth
  }
}
test('Thirty-eight stages rise from the housing with aligned gears and rigid rods',ctx=>{
  let links=0, poses=0
  ctx.after(kernel.inspectRocker((p,x,y,px,py,angle,throwRadius,arm)=>{
    near(Math.hypot(p.u-x,p.v-y),throwRadius)
    near(Math.hypot(p.a-px,p.b-py),arm)
    near(Math.hypot(p.u-p.a,p.v-p.b),p.length)
    links++
    return p
  }))
  assert.equal(Object.keys(kernel.quarter).length,38)
  for(const [id,[,,parts]] of Object.entries(kernel.quarter)){
    const seen=new Set()
    let last=Infinity
    for(let frame=0;frame<=100;frame++){
      const t=frame/100
      const {painter,gears,sprites,depth,firstShift}=tracingPainter()
      kernel.quarterFrame(painter,t,id)
      assert.equal(depth(),0,id+' unbalanced saves')
      for(const [key] of sprites)seen.add(key)
      const lift=firstShift[0][1]
      assert(lift<=last,id+' lift reversed')
      if(frame===0)near(lift,260)
      if(frame===100)near(lift,11)
      last=lift
      assert.equal(gears.length,7,id+' missing gear')
      for(let i=1;i<gears.length;i++){
        const [n,x,y,a,s]=gears[i-1],[m,u,v,b,k]=gears[i]
        near(Math.hypot(u-x,v-y),s*kernel.pitchRadius(n)+k*kernel.pitchRadius(m))
        near(Math.cos(-n*a+m*(Math.PI-b)),-1)
      }
      poses++
    }
    assert.deepEqual([...seen].sort(),parts.split(' ').sort(),id+' image inventory')
  }
  assert(links>=1500)
  console.log('Measured',poses,'stage poses and',links,'new linkage configurations')
})

test('The piston, rack, rolling yarn, carrier, cable and print head follow the drive',()=>{
  for(let i=0;i<=500;i++){
    const t=i/500, {x,y,u,tilt}=kernel.pistonPosition(t)
    near(Math.hypot(x-51,y-49),25)
    near(x+89*Math.cos(tilt),u);near(y+89*Math.sin(tilt),49)
    assert(u>=115-1e-6&&u<=165+1e-6)
    const scene=id=>{
      const trace=tracingPainter()
      kernel.quarterFrame(trace.painter,t,id)
      return {a:trace.gears[0][3],get:key=>trace.sprites.find(s=>s[0]===key)}
    }
    const tea=scene('tea'),tray=tea.get('server'),cup=tea.get('teacup')
    near(tray[1]-208,tea.a*28.35)
    near(cup[1]-tray[1],40);near(tray[2]-cup[2],80)
    const ball=scene('cat').get('yarn')
    near(ball[1]-377,35*ball[5])
    const cable=scene('alpine')
    near(cable.get('gondola')[1]-227,16*cable.a)
    const crane=scene('hoist')
    near(crane.get('crate')[2]-117,14*crane.a)
    const press=scene('ink'),head=press.get('headstock')
    const [px,py]=kernel.crank(292.75,198,15,press.a)
    near(Math.hypot(px-head[1],py-head[2]+15),119)
    assert(head[2]<=109.000001)
    const boat=scene('steam')
    near(boat.get('paddlewheel')[5],boat.a)
  }
})

test('Action and loader poses balance canvas state and the cyclic art is continuous',()=>{
  for(const id of ['gift','imprint','pounce','sunrise','screening','liftbox','flourish','jump','dewdrop','bound']){
    const record=t=>{
      const {painter,depth,sprites,rods}=tracingPainter()
      kernel.actions[id][3](painter,t)
      assert.equal(depth(),0,id)
      return {sprites,rods}
    }
    const start=record(0)
    // Angles that differ by a full turn are the same painted pose.
    const end=record(1)
    const same=(s,e)=>{
      assert.equal(s[0],e[0])
      for(const k of [1,2,3,4])near(s[k],e[k])
      near(Math.cos((s[5]||0)-(e[5]||0)),1)
    }
    for(const [i,s] of start.sprites.entries())same(s,end.sprites[i])
    for(let i=1;i<100;i++)record(i/100)
  }
  for(const id of ['ferris','chimes','regatta','filmstrip','freight','roastery']){
    const draw=phase=>{
      const {painter,sprites,rods,gears}=tracingPainter()
      kernel.scenes[id](painter,1,0,phase)
      return {sprites,rods,gears}
    }
    const before=draw(0),after=draw(1)
    for(const key of ['sprites','rods','gears']){
      assert.equal(before[key].length,after[key].length,id)
      for(const [index,item] of before[key].entries()){
        const end=after[key][index]
        for(const [k,v] of item.entries()){
          if(typeof v==='string')assert.equal(v,end[k])
          if(typeof v!=='number')continue
          if((key==='sprites'&&k===5)||(key==='gears'&&k===3))near(Math.cos(v-end[k]),1)
          else near(v,end[k])
        }
      }
    }
  }
})

test('Fan hinge, net, travelling hoist and fish sliders stay registered over the full stroke',()=>{
  for(let i=0;i<=160;i++){
    const t=i/160
    const frame=id=>{
      const d=tracingPainter()
      kernel.quarterFrame(d.painter,t,id)
      return d.sprites
    }
    const ribs=frame('blossom').filter(([name])=>name==='rib')
    assert.equal(ribs.length,9)
    for(const [,x,y,w,h,a,px,py] of ribs){
      near(x,324);near(y,155);near(px,.5);near(py,.93)
    }
    near(ribs[1][5]-ribs[0][5],2*(1.21*t+.055))
    const fish=frame('sukui')
    const [,x,y,,,angle]=fish.find(([k])=>k==='scoop')
    const [,u,v]=fish.find(([k])=>k==='aka')
    if(t>=.52){
      near(u,x-128*Math.cos(angle))
      near(v,y-128*Math.sin(angle)-8)
    }
    const ice=frame('snowman')
    const head=ice.find(([k])=>k==='frosthead'),body=ice.find(([k])=>k==='frostbody')
    near(head[1],240+15*7.2*t)
    near(head[2],22+30*t)
    if(t===1){
      near(head[1],body[1])
      assert(head[2]+head[4]>body[2]-body[4])
    }
    const d=tracingPainter()
    kernel.scenes.fishdance(d.painter,t,0,null)
    for(const part of d.sprites.filter(([k])=>k==='mini-aka'||k==='mini-kuro')){
      const [,x,y]=part
      const gear=d.gears.find(([,cx])=>cx===x)
      const pin=kernel.crank(x,gear[2],34,gear[3])
      near(Math.hypot(pin[0]-x,pin[1]-y),95)
    }
  }
})

test('Range ends share a step grid, clamp on contact and accept equal values',()=>{
  const f=stub('karakuri-range')
  f.min=-.7;f.max=1.33;f.step=.1
  near(f.value,-.7);near(f.end,1.3)
  f.end=1.04;f.value=.79
  near(f.value,.8);near(f.end,1)
  f.value=5
  near(f.value,1);near(f.end,1)
  f.value=-.36;f.end=-.41
  near(f.value,-.4);near(f.end,-.4)
  f.value=-100;f.end=100
  near(f.value,-.7);near(f.end,1.3)
  const photo=stub('karakuri-compare')
  near(photo.value,50)
  photo.value=130
  near(photo.fraction,1)
  photo.value=-30
  near(photo.fraction,0)
})

test('Hammer approaches the workpiece without swinging past its stop',()=>{
  let top=-Infinity
  for(let i=0;i<2000;i++){
    const {angle}=kernel.hammerPose(kernel.tau*i/2000)
    assert(angle<1e-8)
    top=Math.max(top,angle)
  }
  near(top,0,1e-5)
})
test('New loaders keep their geometry at the loop seam and through completion',()=>{
  for(const id of ['planet','parade','postage','yoke','ferris','regatta','filmstrip','chimes','freight','roastery','silkgauge','fishdance','watermill','snowfall']){
    const draw=(p,done,loop)=>{
      const {painter,depth,gears,sprites,rods}=tracingPainter()
      kernel.scenes[id](painter,p,done,loop)
      assert.equal(depth(),0)
      return {gears,sprites,rods}
    }
    const start=draw(1,0,0),end=draw(1,0,1)
    assert.equal(end.gears.length,start.gears.length)
    for(const [i,[tooth,x,y,angle,s]] of start.gears.entries()){
      const [n,u,v,a,k]=end.gears[i]
      assert.equal(tooth,n)
      near(x,u);near(y,v);near(s,k);near(Math.cos(a-angle),1)
    }
    for(let i=0;i<=100;i++){
      const t=i/100
      draw(t,0,null)
      draw(1,t,null)
      draw(1,0,t)
    }
  }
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

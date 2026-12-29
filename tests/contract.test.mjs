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
const kernel=runInNewContext(source.replace(/\}\)\(\)\s*$/, 'return {registry,themes,storyArt,loaderArt,tau,follower,trainCentres,pitchRadius,crank,scenes,painter} })()'),{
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
  assert.equal(definitions.size,4)
  console.log('Runtime',Buffer.byteLength(source),'bytes,',gzipSync(source).length,'bytes gzip')
})
test('All 18 components have five complete material sets with no unused WebPs',()=>{
  const used=new Set()
  let count=0
  for(const theme of kernel.themes){
    for(const [kind,scenes] of [
      ['switch',[...Object.keys(kernel.storyArt),'rack','walnut']],
      ['loader',Object.keys(kernel.loaderArt)],['button',['camera','letter']]
    ]){
      for(const scene of scenes){
        const type=['garden','air','sky','walnut'].includes(scene)?'walnut':'rack'
        const list=kernel.registry.filesFor(kind,scene,theme,type)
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
    }
  }
  assert.equal(count,90)
  assert.deepEqual([...used].sort(),fs.readdirSync(path.join(root,'assets')).filter(f=>f.endsWith('.webp')).sort())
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
test('Progress values clamp, missing/invalid values are indeterminate, invalid maxima default to 100',()=>{
  const host=Object.create(definitions.get('karakuri-loader').prototype)
  const attrs=new Map()
  host.getAttribute=k=>attrs.get(k)??null
  host.setAttribute=(k,v)=>attrs.set(k,v)
  host.removeAttribute=k=>attrs.delete(k)
  host.toggleAttribute=(k,on)=>on?attrs.set(k,''):attrs.delete(k)
  host.hasAttribute=k=>attrs.has(k)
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

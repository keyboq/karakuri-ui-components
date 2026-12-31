/*! Karakuri UI · KEYBOQ
MIT License

Copyright (c) 2026 KEYBOQ

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
;(() => {
"use strict"
/* @part core */
// Classic script, relative assets and a shared registry for repeated HTML snippets.
// No framework, server, global style sheet or network service is required.
const key = Symbol.for('keyboq.karakuri.assets.v1')
const script = document.currentScript
const registry = globalThis[key] ??= {
  files: new Map(), images: new Map(), root: null
}
if (script?.src) {
  registry.root = new URL('assets/', script.src)
  // A hosted gallery can pin its runtime and artwork to the same build.
  // Forward only a short content hash, never arbitrary script parameters.
  const version = new URL(script.src).searchParams.get('v')
  registry.assetQuery = /^[a-f0-9]{12}$/i.test(version) ? '?v=' + version : ''
}
const embedded = /*@karakuri-assets*/ {}
for (const [name, data] of Object.entries(embedded)) registry.files.set(name, data)

const tau = 2 * Math.PI
const clamp = x => Math.max(0, Math.min(1, x))
const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const themes = ['gold', 'silver', 'copper', 'maple', 'walnut']
function finish(element) {
  const value = element.getAttribute('theme')
  if (themes.includes(value)) return value
  return value === 'lunar' ? 'silver' : value === 'sand' ? 'copper' : 'gold'
}
function asset(name) {
  return registry.files.get(name) || new URL(name + '.webp' + (registry.assetQuery || ''), registry.root || document.baseURI).href
}
function load(name) {
  if (!registry.images.has(name)) {
    const image = new Image()
    image.decoding = 'async'
    image.src = asset(name)
    registry.images.set(name, image)
    image.onerror = () => registry.images.delete(name)
  }
  return registry.images.get(name)
}
function define(name, tag) {
  if (!customElements.get(name)) customElements.define(name, tag)
}
function upgrade(element, properties) {
  for (const name of properties) {
    if (!Object.hasOwn(element, name)) continue
    const value = element[name]
    delete element[name]
    element[name] = value
  }
}

/* @part mechanics */
// Logical pixels. The 18, 12 and 10 tooth wheels all share a 5.25-unit module.
// Angles are in radians. Positive rotation is clockwise in canvas coordinates.
const pitchRadius = teeth => 2.625 * teeth
function follower(angle, driver, driven, line = 0) {
  // A tooth on the driver faces a gap on its neighbour, also on a moving arm.
  return line + Math.PI + (driver * (line - angle) - Math.PI) / driven
}
function trainAngles(teeth, first) {
  const angles = [first]
  for (let i = 1; i < teeth.length; i++) {
    angles.push(follower(angles[i - 1], teeth[i - 1], teeth[i]))
  }
  return angles
}
function trainCentres(teeth, start, scale) {
  const centres = [start]
  for (let i = 1; i < teeth.length; i++) {
    centres.push(centres[i-1] + (teeth[i - 1] + teeth[i]) * scale * 2.625)
  }
  return centres
}
function crank(x, y, radius, angle) {
  return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)]
}
function sliderHeight(crankX, crankY, axis, length) {
  return crankY - Math.sqrt(length ** 2 - (crankX - axis) ** 2)
}
const sweep = (p, a, b) => ease((p-a)/(b-a))
const palettes = {
  gold: ['#4e240d','#c48933','#fff3ae','#dba34e','#6c3c16'],
  silver: ['#21303e','#8995a0','#ffffff','#c7d6e5','#354255'],
  copper: ['#52241b','#cd6e4b','#ffe1bd','#e79470','#763125'],
  maple: ['#63391b','#cb8950','#ffe2b1','#dba164','#73411b'],
  walnut: ['#311509','#82472c','#f0bc80','#965133','#452111']
}
function painter(c, images, material, atmosphere=true) {
  const colors = palettes[material]
  function sprite(key, x, y, w, h, angle = 0, pivotX = .5, pivotY = .5) {
    const img = images[key]
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.drawImage(img, -w*pivotX, -h*pivotY, w, h)
    c.restore()
  }
  function metal(a, b, x, y, stops = colors) {
    const gradient = c.createLinearGradient(a,b,x,y)
    stops.forEach((v,i) => gradient.addColorStop(i/(stops.length - 1),v))
    return gradient
  }
  function dot(x, y, r, fill) {
    c.beginPath()
    c.arc(x,y,r,0,tau)
    c.fillStyle = fill
    c.fill()
  }
  function halo(x, y, r, alpha, rgb='255,198,100') {
    if (!atmosphere || alpha <= 0) return
    const gradient = c.createRadialGradient(x,y,0,x,y,r)
    gradient.addColorStop(0,'rgba('+rgb+','+alpha+')')
    gradient.addColorStop(1,'rgba('+rgb+',0)')
    c.fillStyle = gradient
    c.fillRect(x-r,y-r,2*r,2*r)
  }
  function bar(x, y, x2, y2, width, stops = colors) {
    c.save()
    c.translate(x,y)
    c.rotate(Math.atan2(y2-y,x2-x))
    const length = Math.hypot(x2-x,y2-y)
    c.fillStyle = metal(0,-width/2,0,width/2,stops)
    c.beginPath()
    c.roundRect(-width/2,-width/2,length+width,width,width/2)
    c.fill()
    c.restore()
  }
  function pin(x, y, radius, angle = 0) {
    dot(x,y,radius+1,'#321503')
    sprite('screw',x,y,2.16*radius,2.16*radius,angle)
  }
  function gear(n, x, y, a, scale=1) {
    const w = 120*scale
    c.save()
    c.shadowColor = '#130906a8'
    c.shadowBlur = 5*scale
    c.shadowOffsetY = 3*scale
    sprite('cog'+n,x,y,w,w,a)
    c.restore()
  }
  return { c, sprite, metal, dot, halo, bar, pin, gear, colors }
}

/* @part automata */
// Small openwork movements for the puppet figures. All coordinates are in
// the rigid parent part's local frame. Rest position is the neutral angle
// of the output lever, perpendicular to the line of the two fixed arbors.
function rocker(x,y,px,py,phase,throwRadius,arm,side=1){
  const [u,v]=crank(x,y,throwRadius,phase)
  const base=Math.hypot(x-px,y-py), reach=Math.hypot(u-px,v-py)
  const length=Math.hypot(base,arm)
  const home=Math.atan2(y-py,x-px)+side*Math.PI/2
  // Intersect a circle about the crank pin with one about the rocker pivot.
  // Keep one assembly branch on reversal, even at the atan2 wrap.
  const cos=(reach*reach+arm*arm-length*length)/(2*reach*arm)
  const end=Math.atan2(v-py,u-px)+side*Math.acos(Math.max(-1,Math.min(1,cos)))
  const [a,b]=crank(px,py,arm,end)
  const tilt=Math.atan2(Math.sin(end-home),Math.cos(end-home))
  return {x,y,px,py,u,v,a,b,tilt,length}
}
function bearing(d,x,y,r){
  d.dot(x,y,r+1,'#381b10')
  d.dot(x,y,r,d.metal(x-r*.6,y-r,x+r*.45,y+r))
  const core=r*.66
  d.dot(x,y,core,d.metal(x+core*.7,y+core,x-core*.5,y-core,
    ['#340914','#a52936','#70111d','#e46256']))
  d.dot(x-core*.36,y-core*.46,r*.155,'#fff3d9')
}
function rod(d,x,y,u,v,w){
  d.bar(x,y,u,v,w+1.6,['#4b2611','#31170e'])
  d.bar(x,y,u,v,w)
}
// The counterweight is diametrically opposite the crank pin.
// Clearances between its spokes and rim are actual holes.
function balance(d,x,y,r,phase){
  const {c,bar,metal}=d
  c.save()
  c.translate(x,y)
  c.rotate(phase)
  c.beginPath()
  c.arc(0,0,r*.89,0,tau)
  c.lineWidth=r*.205
  c.strokeStyle=metal(0,-r,0,r)
  c.stroke()
  for(const a of [0,2.12,-2.12]){
    const [u,v]=crank(0,0,r*.85,a)
    bar(0,0,u,v,r*.172)
  }
  c.beginPath()
  c.arc(0,0,.68*r,2.46,3.82)
  c.lineWidth=r*.31
  c.stroke()
  c.restore()
  d.pin(x,y,r*.21,phase)
}
function couple(d,p,w){
  rod(d,p.px,p.py,p.a,p.b,w*1.4)
  rod(d,p.u,p.v,p.a,p.b,w)
  bearing(d,p.px,p.py,w*1.51)
  d.pin(p.u,p.v,w*.83)
  d.pin(p.a,p.b,w*.86)
}
// At equal pulley radii these two straight belt runs have constant length
// and equal surface speed. The pulleys rotate in the same direction.
function belt(d,x,y,u,v,r,width=2){
  const a=Math.atan2(v-y,u-x)
  for(const side of [-1,1]){
    const dx=r*side*Math.sin(a),dy=-r*side*Math.cos(a)
    d.bar(x+dx,y+dy,u+dx,v+dy,width,['#352018','#b88048','#381709'])
  }
}
// Each frame is solved from the current shaft position. No animation
// continues after the thumb stops or reverses.
function birdWing(d,bird,wing,x,y,angle,phase,size,bee=false){
  const {c,sprite}=d
  const [px,py,rad,drive,arm]=bee?[-3.7,-22,8.7,4,9]:[-6.5,-14,7.9,3.15,7.6]
  const p=rocker(0,0,px,py,phase,drive,arm,1)
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(size,size)
  if(bee){
    sprite(bird,0,0,83,68,0,.543,.514)
    sprite(wing,px,py,47,43,.22+p.tilt,.93,.92)
  }else{
    sprite(bird,0,0,108,53,0,.674,.503)
    sprite(wing,px,py,55,57,-.19+p.tilt,.936,.939)
  }
  balance(d,0,0,rad,phase)
  couple(d,p,2.3)
  c.restore()
}

/* @part tales */
// Miniature puppet theatres. Actors are rigid individual cut-outs. The strip
// of world below the top of the switch case is a concealed lift, never a fade.
// Inline exports can be pasted in any order. The first registered stage
// must also be able to draw a theatre supplied in a later snippet.
const fables = registry.theatres ??= Object.create(null)
Object.assign(fables, {
  riding: littleRed, bamboo: (d,t) => hingedBox(d,t,true),
  peach: (d,t) => hingedBox(d,t,false), coach: midnight
})
// Pierced bridges are coupling rods. All three bearings are mounted on
// equal-throw pins of co-rotating wheels. [finish, bearing height, start]
const couplings={
  riding:['vine',.62,2], turtle:['wave',.73,2], kettle:['fan',.70,0],
  pegasus:['gilt',.54,0], bloom:['vine',.62,2], frog:['gilt',.54,2],
  race:['gilt',.54,0], bean:['vine',.62,2], cave:['fan',.70,2]
}
function taleFiles(scene,theme) {
  const result={ screw:theme==='gold'?'screw':theme+'-screw' }
  const count={riding:6,peach:5,turtle:8,bridge:7,pegasus:5,race:6,solar:5,kettle:5,frog:5}[scene]||4
  for(let i=0;i<count;i++) result['part'+i]='tale-'+scene+i
  // The same two cuts form the dog in Momotaro and The Blossom Maker.
  if(scene==='peach')result.part5='tale-bloom3'
  if(scene==='bloom')result.part4='tale-peach2'
  if(Object.hasOwn(couplings,scene))result.beam='beam-'+couplings[scene][0]
  for(const n of [12,18]) result['cog'+n]=theme+'-cog'+n
  return result
}
function liftStage(draw,t,end) {
  const {c,bar}=draw
  c.save()
  c.beginPath()
  c.rect(65,-10,550,267)
  c.clip()
  const y=11+249*(1-sweep(t,0,end))
  c.translate(0,y)
  // A recessed soundboard continues behind the switch. The top of the
  // wooden frame sits higher than the equivalent brass bezel.
  c.fillStyle=draw.metal(340,198,340,242,[draw.colors[0],'#462319','#1e120d',draw.colors[0]])
  c.fillRect(163,198,354,55)
  for(const x of [177,503]) bar(x,211,x,248,16)
  bar(161,221,519,221,13)
  bar(165,234,515,234,5)
  for(const x of [180,227,276,319,361,404,453,500])draw.pin(x,221,4)
  return y
}
function gearBed(draw,x,y,teeth,s,turn,scene) {
  const {bar,gear,pin}=draw
  const centres=trainCentres(teeth,x,s),angles=trainAngles(teeth,turn)
  bar(x-11,y,centres.at(-1)+11,y,13)
  for(let i=0;i<teeth.length;i++){
    gear(teeth[i],centres[i],y,angles[i],s)
    pin(centres[i],y,6*s,angles[i])
  }
  if(Object.hasOwn(couplings,scene)){
    const [style,py,start]=couplings[scene]
    const mid=centres[start+2], width=(centres[start+4]-centres[start])/.928
    const h=width*({gilt:.126,wave:.151,vine:.144,fan:.17}[style])
    const [dx,dy]=crank(0,0,12.7,angles[start]+Math.PI/2)
    draw.sprite('beam',mid+dx,y+dy,width,h,0,.5,py)
    for(let i=start;i<start+5;i+=2)bearing(draw,centres[i]+dx,y+dy,3.75)
  }
  return {centres,angles}
}
// Small Red's carriage rides the upper rack of a geared escapement. The wolf
// rides a crank on the first large wheel, partly hidden by the front fir.
function littleRed(d,t){
  const {c,sprite,bar,pin,halo}=d
  const s=.62, r=pitchRadius(18)*s, gap=78.75*s
  const travel=112*sweep(t,.16,.99)
  const y=199, x=340-3*gap, theta=travel/r
  liftStage(d,t,.36)
  sprite('part2',204,182,89,152,-.06,.5,1)
  sprite('part2',412,182,84,134,0,.5,1)
  sprite('part3',457,182,154,160,0,.5,1)
  halo(454,82,52,.38*sweep(t,.56,.9))
  const [px,py]=crank(x,y,17,theta)
  const ear=sliderHeight(px,py,x+32,55)
  c.save()
  // Leave the face below the rail until the basket has passed the tree.
  c.beginPath()
  c.rect(100,-14,235,184)
  c.clip()
  c.translate(x+16,ear+21+155*(1-sweep(t,.49,.82)))
  c.scale(-1,1)
  // The head turns on the shoulder bushing as the lift clears the fir.
  sprite('part5',0,0,77,57,0,.58,1)
  const nod=rocker(-19,-37,-14,-55,theta,3.7,11,-1)
  sprite('part1',nod.px,nod.py,78,77,-.02+nod.tilt*.62,.607,.83)
  couple(d,nod,2.45)
  c.restore()
  sprite('part2',161,204,71,112,.07,.5,1)
  bar(x+32,ear,x+32,203,9)
  const {centres}=gearBed(d,x,y,[18,12,18,12,18,12,18],s,theta,'riding')
  bar(px,py,x+32,ear,7)
  pin(px,py,5,theta)
  pin(x+32,ear,5)
  // Crossing the moving and fixed parts in different planes keeps the feet
  // above the pinions. The top of each large wheel moves to the right.
  const rail=y-r
  bar(centres[0]-14,rail-3,centres.at(-1)+14,rail-3,6)
  const actor=223+travel
  bar(actor-25,rail-7,actor+23,rail-7,10)
  const step=travel/8+.14, foot=rail-12
  // A pair of opposed pendulums pivot on the garnet in the hem.
  // Set hip height from the lower toe so the puppet stays on the sled.
  const swing=.59*Math.sin(step), hip=foot-37*Math.cos(swing)-4*Math.abs(Math.sin(swing))
  for(const side of [-1,1])
    sprite('part4',actor+2+side*2,hip,18,41,side*swing,.44,.094)
  sprite('part0',actor+2,hip,109,102,.034*Math.sin(step),.59,.83)
  for(const q of [-17,16])pin(actor+q,rail-7,4,travel/4)
  c.restore()
}
function puppy(d,body,tail,x,y,h,phase){
  const px=x-h*.267, py=y-h*.134
  d.sprite(tail,px,py,h*.44,h*.46,-.13+.50*Math.sin(phase),.73,.92)
  d.sprite(body,x,y,h*.688,h,0,.5,1)
  bearing(d,px,py,h*.041)
}
// Equal counter-rotating wheels share a pair of opening doors. Their hinge
// centres, not the inner edge of each door, are the gear axes.
function hingedBox(d,t,bamboo){
  const {c,sprite,bar,pin,gear,halo}=d
  const s=.72, r=pitchRadius(18)*s, shaft=198, x=340
  const split=sweep(t,.27,.86), opening=split*(bamboo?1.29:1.4)
  const lift=sweep(t,.43,1)
  liftStage(d,t,.31)
  if(bamboo){
    const y=202-141*lift
    bar(x,y,x,shaft,10)
    halo(x,y,133,.66*lift)
    sprite('part1',x,y,114,114,lift*.28)
    for(const side of [-1,1]){
      c.save()
      c.translate(x+side*148,225+163*(1-sweep(t,.09,.56)))
      c.scale(side,1)
      sprite('part3',0,0,148,178,-.025,.52,1)
      c.restore()
    }
  }else{
    const raised=145*(1-sweep(t,.34,.85))
    const perchY=136+raised
    bar(490,perchY,490,238,9)
    bar(469,perchY,514,perchY,8)
    pin(490,perchY,6,opening)
    puppy(d,'part2','part5',179,210+141*(1-sweep(t,.19,.63)),104,t*2*tau)
    sprite('part3',477,perchY,108,96,0,.26,1)
    const py=perchY-51.2
    sprite('part4',473,py,61,49,-.39+.51*Math.cos(t*tau*1.75),.07,.078)
    bearing(d,473,py,3.8)
  }
  const yHero=330-141*lift
  const height=bamboo?132:151
  bar(x,yHero-12,x,shaft+43,13)
  halo(x,yHero-54,104,.7*lift)
  sprite('part0',x,yHero,bamboo?139:97,height,0,.5,1)
  const w=4*r,h=bamboo?152:137
  const L=-opening, R=follower(L,18,18)
  for(const sign of [-1,1]){
    const ax=x+r*sign
    // Split the two lacquered leaves along the physical joint on the master.
    c.save()
    c.translate(ax,shaft)
    c.rotate(sign*opening)
    c.beginPath()
    c.rect(-r-.3,-h,2*r+.6,h+25)
    c.clip()
    sprite(bamboo?'part2':'part1',-sign*r,bamboo?21:7,w,h,0,.5,1)
    c.restore()
    const a=sign===-1?L:R
    const driver=a
    const bx=ax+sign*78.75*s
    const sideAngle=follower(a,18,12,sign<0?Math.PI:0)
    bar(bx,shaft,ax,shaft,11)
    gear(12,bx,shaft,sideAngle,s)
    pin(bx,shaft,6,sideAngle)
    // A small boss fixed to each leaf turns with its wheel.
    gear(18,ax,shaft,a,s)
    const [u,v]=crank(ax,shaft,21,-Math.PI/2+sign*opening)
    bar(ax,shaft,u,v,7)
    pin(u,v,4,driver)
    pin(ax,shaft,7,a)
  }
  c.restore()
}
function midnight(d,t) {
  const {c,sprite,pin,bar,halo}=d
  const distance=198*sweep(t,.29,1), x=253+distance
  const stroke=sweep(t,.19,.99)
  const y=98, cx=228, plane=172
  liftStage(d,t,.32)
  const input=distance/(pitchRadius(18)*.615)
  gearBed(d,195,202,[18,12,18,12,18,12,18],.615,input)
  bar(160,plane+2,522,plane+2,8)
  for (const sign of [-1,1])bar(cx+sign*24,141,cx+sign*29,171,11)
  sprite('part2',cx,y,130,133,0,.507,.494)
  for(const [len,angle,width] of [[32,(stroke-1)*Math.PI/6,5],[48,(stroke-1)*tau,3]]){
    const [u,v]=crank(cx,y,len,angle-Math.PI/2)
    bar(cx,y,u,v,width,['#4f240b','#fffad4','#ffd795'])
  }
  pin(cx,y,6,stroke*tau)
  halo(cx,y,72,.44*sweep(t,.92,1))
  // Two traps exchange the pumpkin and the carriage as they pass each other.
  c.save()
  c.beginPath(); c.rect(110,0,460,plane); c.clip()
  // The locket opens on its two real bottom hinges as the coach rises.
  const split=sweep(t,.18,.46),down=105*sweep(t,.30,.55)
  for(const side of [-1,1]){
    c.save()
    c.translate(359+side*15,plane-4+down)
    c.rotate(side*split*1.16)
    c.beginPath()
    c.rect(side<0?-31:-15,-92,46.2,102)
    c.clip()
    sprite('part3',-side*15,4,84,92,0,.5,1)
    pin(0,0,3.6)
    c.restore()
  }
  c.translate(x,plane+162*(1-sweep(t,.24,.58)))
  sprite('part0',0,-25,162,128,0,.5,1)
  bar(-49,-28,47,-23,9)
  for(const [a,r] of [[-49,29],[47,23]]) {
    const turn=distance/r
    sprite('part1',a,-r,2*r,2*r,turn)
    pin(a,-r,5,turn)
  }
  c.restore()
  c.restore()
}

// A seven-wheel train fixed to the lifting board. The top tangent of each
// 18-tooth wheel advances by 'travel', in logical pixels. Small gears idle.
const railScale=.62, axleY=199, wheelR=pitchRadius(18)*railScale
const railY=axleY-wheelR, firstAxle=340-3*78.75*railScale
function windTrain(d,travel,scene){
  return gearBed(d,firstAxle,axleY,[18,12,18,12,18,12,18],railScale,travel/wheelR,scene)
}
function runner(d,x,half=24){
  const {bar,pin}=d
  bar(155,railY-3,525,railY-3,6)
  bar(x-half,railY-8,x+half,railY-8,11)
  for(const sign of [-1,1])pin(x+sign*(half-5),railY-8,3.5)
}
// The sliding end of a rod of fixed length. Its other end rides an eccentric
// pin. The runner can move only on this vertical guide.
function driveRod(d,x,phase,r,len,width=7){
  const [u,v]=crank(x,axleY,r,phase)
  const top=sliderHeight(u,v,x,len)
  d.bar(u,v,x,top,width)
  d.pin(u,v,4.8,phase)
  d.pin(x,top,4.5)
  return top
}
function trap(d,bottom,draw){
  const {c}=d
  c.save()
  c.beginPath()
  c.rect(68,-20,544,bottom+20)
  c.clip()
  draw()
  c.restore()
}

/* @part folk */
// Japanese folktales. All puppets, including their return journeys, are
// functions of the live switch position. No timers or secondary animations.
Object.assign(fables,{turtle:seaPalace,bear:sumo,bloom:blossoms,kettle:teaKettle})

function seaPalace(d,t){
  const {c,bar,sprite,pin,halo}=d
  const dx=82*sweep(t,.19,1), x=213+dx, a=dx/wheelR
  liftStage(d,t,.31)
  // The lift is supported at both pillars. The opening under the arch is clear.
  const gate=170+155*(1-sweep(t,.22,.73))
  for(const post of [431,504])bar(post,gate-38,post,213,7)
  sprite('part3',467,gate,126,122,0,.5,1)
  halo(464,gate-89,50,.32*sweep(t,.65,1))
  // Each coral branch doubles as a rocking lever. A crank on the
  // outboard 18-tooth wheel works the short arm under the branch.
  function rockCoral(side){
    const arbor=340+side*(340-firstAxle), foot=side<0?146:530
    const pivot=190
    const limb=rocker(arbor,axleY,foot,pivot,a+(side<0?0:Math.PI),6.3,21,-side)
    bar(foot,pivot,arbor,axleY,9)
    bar(foot,pivot,foot-side*28,221,7)
    const index=side<0?'part6':'part7'
    const h=side<0?77:89
    sprite(index,foot,pivot,h*(side<0?.72:.75),h,limb.tilt-.04*side,side<0?.603:.22,.946)
    couple(d,limb,4.2)
  }
  // The near fish passes in front of the left branch on its way up.
  rockCoral(-1)
  // The fish is lifted by an arm behind the carriage. The follower and
  // the cut-through tail share a pivot, aligned to the lug in the body.
  const swing=1.37+a, swim=-dx/6.8, tower=135, fulcrum=207
  const [fx,fy]=crank(fulcrum,tower,93,swing)
  const [hx,hy]=crank(fulcrum,tower,15,swing)
  const [rx,ry]=crank(firstAxle,axleY,15,swing)
  bar(fulcrum,tower,firstAxle,axleY,8)
  trap(d,227,()=>{
    rod(d,fulcrum,tower,fx,fy,5.6)
    bearing(d,fulcrum,tower,5.6)
    c.save()
    c.translate(fx,fy)
    c.rotate(.06+.19*Math.sin(a*1.23)-.07*Math.cos(swim))
    const fin=rocker(0,0,31,.1,swim,4.65,12,-1)
    sprite('part5',31,.1,40,38,fin.tilt,.064,.529)
    sprite('part4',0,0,72,62,0,.52,.548)
    balance(d,0,0,9.4,swim)
    couple(d,fin,2.65)
    c.restore()
  })
  windTrain(d,dx,'turtle')
  rod(d,hx,hy,rx,ry,3.8)
  pin(hx,hy,4.4,swing)
  pin(rx,ry,4.4,swing)
  runner(d,x,39)
  // The eccentric roller carries the shell on a guided slide. The second
  // crank turns at the same speed with a fixed offset on the shell.
  const cx=x,cy=railY-15, shaft=dx/12
  const [u,v]=crank(cx,cy,5.2,shaft)
  const y=sliderHeight(u,v,cx,45)
  bar(cx,cy,cx,y,7)
  balance(d,cx,cy,12,shaft)
  rod(d,u,v,cx,y,3.6)
  pin(u,v,3.5,shaft)
  c.save()
  c.translate(cx,y)
  const flipper=rocker(0,0,49.2,22,shaft+.55,9.6,25,1)
  sprite('part0',0,0,178,84,0,.413,.495)
  sprite('part2',-3,-33,65,90,0,.41,.74)
  sprite('part1',49.2,22,64,45,flipper.tilt+.045,.935,.091)
  balance(d,0,0,20,shaft+.55)
  couple(d,flipper,4.3)
  c.restore()
  rockCoral(1)
  c.restore()
}

function sumo(d,t){
  const {c,bar,sprite,pin}=d
  liftStage(d,t,.31)
  const lock=sweep(t,.20,.54)
  const angle=tau*1.325*sweep(t,.20,1)
  const push=18*Math.cos(angle)
  const left=340+push-36*(1-lock),right=340+push+36*(1-lock)
  // Hands are registered to their common contact line, even on reversal.
  // Openwork trees support the shafts at the edges of the ring. A belt
  // on each outboard wheel drives an eccentric through the trunk.
  for(const side of [-1,1]){
    const x=340+side*166
    const arbor=340+side*(340-firstAxle)
    bar(arbor,axleY,x,154,9)
    belt(d,arbor,axleY,x,154,8.9)
    c.save()
    c.translate(x,154)
    c.scale(-side,1)
    sprite('part2',0,0,144,140,0,.378,.88)
    balance(d,0,0,13.8,-side*angle)
    c.restore()
  }
  const fan=107-51*sweep(t,.21,.84)
  bar(340,fan,340,174,6)
  sprite('part3',340,fan,34,52,push/45,.50,.95)
  bearing(d,340,fan,4)
  windTrain(d,angle*wheelR)
  bar(159,railY-3,521,railY-3,8)
  for(const [x,side] of [[left,-1],[right,1]]){
    const axis=x+side*69
    bar(axis-41,railY-9,axis+41,railY-9,10)
    for(const q of [-31,31])pin(axis+q,railY-9,4)
    const px=side<0?firstAxle:firstAxle+6*78.75*railScale
    const [u,v]=crank(px,axleY,18,angle)
    // The pin slides inside the yoke's vertical slot.
    bar(u,166,u,217,8)
    bar(u,166,axis,railY-9,6)
    pin(u,166,4)
    pin(u,v,5,angle)
  }
  sprite('part1',right-1,66,124,133,0,.015,.265)
  sprite('part0',left+1,66,123,133,0,.988,.268)
  // The two palms stay in contact. The weight transfer turns the
  // open balance at the bear's hip and the lever behind its shoulder.
  const cx=right+60, cy=104
  const p=rocker(cx,cy,cx-22,cy-23,angle,6,12,-1)
  balance(d,cx,cy,14.8,angle)
  couple(d,p,3.1)
  c.restore()
}

function blossoms(d,t){
  const {c,bar,sprite,pin,halo}=d
  const turn=5.7*sweep(t,.21,1)
  liftStage(d,t,.31)
  // Each bud is registered to the ruby at its own branch tip. Folding
  // about an axle in the picture plane reveals the enamel face.
  const centreX=401, centreY=142
  belt(d,firstAxle+315*railScale,axleY,centreX,centreY,12.8,2.2)
  sprite('part1',397,187,177,169,0,.5,1)
  const cam=rocker(centreX,centreY,425,101,turn,8,16,-1)
  balance(d,centreX,centreY,15.2,turn)
  couple(d,cam,3.35)
  for(const [i,[x,y,s]] of [[332,82,43],[317,60,45],[329,32,47],[358,15,48],[461,38,59],[477,62,47]].entries()){
    const u=sweep(t,.31+.084*i,.58+.084*i)
    c.save()
    c.translate(x,y+12)
    c.rotate((1-u)*1.19+i*.55)
    c.scale(.087+.913*Math.sin(u*Math.PI/2),1)
    sprite('part2',0,0,s,.923*s,0,.494,.515)
    c.restore()
    bearing(d,x,y+12,3.9)
  }
  halo(404,67,104,.14*sweep(t,.48,.95),'255,163,130')
  windTrain(d,turn*wheelR,'bloom')
  bar(158,railY-3,534,railY-3,7)
  const thrower=rocker(firstAxle+157.5*railScale,axleY,224,167,turn,9,45,-1)
  couple(d,thrower,4.4)
  sprite('part0',224,167,109,140,thrower.tilt-.03,.486,1)
  c.save()
  c.translate(501,167)
  c.scale(-1,1)
  puppy(d,'part4','part3',0,0,80,turn*2)
  c.restore()
  for(let i=0;i<9;i++){
    const v=sweep(t,.21+i*.029,.58+i*.025)
    if(v>0&&v<1){
      const x=277+63*v+i*7,y=59+25*v-(24+i)*Math.sin(v*Math.PI)
      d.dot(x,y,2.5*Math.sin(v*Math.PI),'#ffeac3')
    }
  }
  c.restore()
}

function teaKettle(d,t){
  const {c,bar,sprite,pin,halo}=d
  const dx=128*sweep(t,.2,1), x=237+dx
  const beat=dx/wheelR, step=dx/12
  liftStage(d,t,.32)
  for(const side of [-1,1]){
    const post=340+side*168, hook=post+side*17
    bar(post,28,post,215,8)
    bar(post-side*7,35,hook,35,7)
    pin(post,35,5)
    const sway=side*.12*Math.sin(step/2)
    sprite('part3',hook,34,42,84,sway,.5,0)
    halo(hook,72,38,.26)
  }
  windTrain(d,dx,'kettle')
  bar(165,153,515,153,3)
  // Eccentric drum beater and tightrope trolley run off the same train.
  const [u,v]=crank(firstAxle+6*78.75*railScale,axleY,17,beat)
  // The guide must be within one rod length even at the outer dead point.
  const guide=454, top=sliderHeight(u,v,guide,63)
  bar(u,v,guide,top,6)
  pin(u,v,5,beat)
  sprite('part2',479,136,65,77)
  bar(guide,top,473,top-1,5)
  pin(473,top-1,6)
  // The crank turns inside the hollow kettle. One link rocks its tail
  // at the spout, the other tips the parasol in the opposite direction.
  const lean=.045*Math.cos(step)
  c.save()
  c.translate(x,153)
  c.rotate(lean)
  bar(0,0,0,22,6)
  pin(0,0,5,step)
  c.translate(-6,-41)
  const tail=rocker(0,0,-33,6,step,5.7,12,1)
  const brolly=rocker(0,0,50,6,step+Math.PI,4.7,18,-1)
  sprite('part4',-33,6,51,44,-.18+tail.tilt,.94,.90)
  sprite('part0',0,0,103,100,0,.432,.59)
  sprite('part1',50,6,104,103,.27+brolly.tilt,.5,.96)
  balance(d,0,0,9.3,step)
  couple(d,tail,2.6)
  couple(d,brolly,2.6)
  c.restore()
  c.restore()
}

/* @part world */
// Four European tales. The switch is the master shaft, including when motion
// reverses in the middle of a story or the user changes the travel duration.
Object.assign(fables,{race:finishLine,bremen:musicians,bean:beanstalk,frog:goldenBall})

function finishLine(d,t){
  const {c,bar,pin,sprite}=d
  const dx=224*sweep(t,.18,1), x=204+dx
  const flag=152*(1-sweep(t,.58,.93))
  liftStage(d,t,.32)
  sprite('part2',228,166,163,153,0,.5,1)
  bar(158,165,521,165,9)
  // A cam raises the hare's ears when the other carriage passes.
  const wake=sweep(t,.57,.94)
  const ear=1.21*wake-.89
  sprite('part1',260,150,92,73,0,.5,1)
  sprite('part5',281,83,48,55,ear,.907,.904)
  bearing(d,281,83,4.3)
  trap(d,165,()=>sprite('part3',503,169+flag,111,147,0,.9,1))
  windTrain(d,dx,'race')
  bar(503,155,503,190,7)
  pin(503,158,5)
  runner(d,x,37)
  const a=dx/11
  // The axle turns with a carriage roller. Two opposed eccentric pins
  // inside the shell drive short levers at the hips.
  const y=railY-52
  for(const s of [-1,1])pin(x+s*27,railY-13,10,a)
  bar(x,y,x,railY-15,6)
  sprite('part0',x,y,118,68,0,.446,.47)
  balance(d,x,y,17.5,a)
  for(const side of [-1,1]){
    const p=rocker(x,y,x+side*32,y+15,side===1?a:a+Math.PI,7,15,side)
    sprite('part4',p.px,p.py,22,35,p.tilt,.48,.11)
    couple(d,p,3.2)
  }
  c.restore()
}

function musicians(d,t){
  const {c,bar,pin,sprite}=d
  liftStage(d,t,.35)
  const travel=179*sweep(t,.15,1)
  // The organ pipes are pistons. Opposed cranks open and close the two
  // bellows, alternating as each extra member joins the chorus.
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const x=340+side*(91+19*i)
      const y=188-(58+i*20)*sweep(t,.14+.05*i,.61+.05*i)
      bar(x,y,x,202,14)
      bar(x-6,y,x+6,y,6)
      bar(x-3,y+11,x+3,y+11,4,['#2f1b12','#20140c'])
    }
  }
  const a=travel/wheelR
  // A rack on each sliding column turns the balance inside that animal.
  // Upper carriages sit behind the lower ones until their feet clear.
  const animals=[
    [349,170,108,103,.456,.61,12.2],
    [338,113,77,63,.489,.541,9.5],
    [330,77,52,55,.454,.57,7.7],
    [324,43,37,38,.527,.565,5.1]
  ]
  trap(d,174,()=>{
    for(let i=3;i>=0;i--){
      const [x,stop,w,h,rx,ry,r]=animals[i]
      const high=i ? sweep(t,.11+(i-1)*.20,.53+(i-1)*.225):1
      const y=stop+(175+h-stop)*(1-high)
      const pivot=y-h*(1-ry)
      const phase=(i%2?-1:1)*(a+(175-y)/r)
      bar(x,174,x,pivot,7)
      bar(x-w*.22,y,x+w*.22,y,5)
      sprite('part'+i,x,pivot,w,h,.036*Math.sin(phase),rx,ry)
      balance(d,x,pivot,r,phase)
      const [u,v]=crank(x,pivot,r*.63,phase)
      pin(u,v,r*.21,phase)
    }
  })
  windTrain(d,travel)
  bar(275,175,403,175,10)
  for(const side of [-1,1]){
    const x=340+side*(340-firstAxle)
    const y=driveRod(d,x,a+(side<0?0:Math.PI),18,72)
    bar(x-17,y,x+17,y,8)
    for(const offset of [-14,14])bar(x+offset,y,x+offset,166,5)
    pin(x,y,5)
  }
  c.restore()
}

function beanstalk(d,t){
  const {c,bar,sprite,pin,halo}=d
  const rise=154*sweep(t,.11,.70)
  const hand=111*sweep(t,.39,1)
  const travel=rise+hand*.5
  liftStage(d,t,.29)
  // A guide runs up the reverse of the stem. The crown and the counter-
  // weight clear their guides before the climber reaches the top.
  const top=189-rise
  bar(332,top,332,197,11)
  bar(323,top,347,top,7)
  pin(332,top,9,-hand/9)
  const cloud=122+139*(1-sweep(t,.17,.76))
  bar(453,cloud-16,453,194,8)
  sprite('part2',454,cloud,101,117,0,.5,1)
  halo(462,cloud-43,45,.3*sweep(t,.48,.88))
  trap(d,185,()=>{
    sprite('part1',336,top-20,101,187,0,.520,0)
    const bob=hand/5
    const y=187-hand
    sprite('part0',328,y,65,105,-.053*Math.sin(bob),.93,.23)
    const birdY=150+100*(1-sweep(t,.61,.956))
    bar(433,birdY,433,190,6)
    sprite('part3',433,birdY,78,86,.04*Math.sin(bob),.32,.604)
    balance(d,433,birdY,4.8,-bob)
    bar(415,birdY+33,453,birdY+33,6)
  })
  windTrain(d,travel,'bean')
  bar(157,178,522,178,6)
  const x=firstAxle
  // A narrow return cable runs over a winding drum beside the boy.
  const pulley=16, hub=top+18
  const load=212-hand, counter=hub+23+hand
  bar(x,hub,x,199,6)
  trap(d,183,()=>{
    bar(x-pulley,hub,x-pulley,counter,3)
    bar(x+pulley,hub,x+pulley,load,3)
    bar(x+pulley,load,282,load,5)
    pin(x-pulley,counter,9)
    pin(x,hub,pulley,-hand/pulley)
  })
  c.restore()
}

function goldenBall(d,t){
  const {c,bar,sprite,pin,halo}=d
  const travel=155*sweep(t,.17,1)
  const lift=sweep(t,.23,.68), jump=sweep(t,.52,.96)
  liftStage(d,t,.29)
  const axis=333.5, stem=172-100*lift, theta=Math.PI*(jump+1)
  const [x,y]=crank(axis,stem,40.5,theta)
  const a=travel/wheelR
  windTrain(d,travel,'frog')
  bar(158,175,521,175,8)
  sprite('part1',365,174,133,154,0,0,1)
  // The ball comes up behind the front lip. A curved throw carries it
  // into the open hand and retraces the same arc when switched off.
  const frogX=196+70*lift, frogY=175-77*lift-28*Math.sin(lift*Math.PI)
  bar(frogX,frogY,frogX,178,7)
  // The folded hind leg shares the bronze hip socket with the lift.
  // The ball rides an arm, following the hand even on reversal.
  c.save()
  c.translate(frogX,frogY)
  c.rotate(-.21*Math.sin(lift*Math.PI))
  sprite('part0',0,0,91,87,0,.497,1)
  sprite('part4',-23,-23,34,32,.18-.92*Math.sin(lift*Math.PI),.09,.128)
  bearing(d,-23,-23,4.6)
  c.restore()
  bar(axis,173,axis,stem,6)
  rod(d,axis,stem,x,y,3.3)
  bearing(d,axis,stem,4.9)
  sprite('part3',x,y,36,36,3*jump)
  halo(x,y,30,.34*lift)
  sprite('part2',294,183,154,91,0,.5,1)
  // A guided heel follows the eccentric. The post keeps the upper
  // joint captive for the full stroke, including when the frog leaps.
  bar(firstAxle,129,firstAxle,179,8)
  bar(firstAxle-9,132,firstAxle+9,132,7)
  const slider=driveRod(d,firstAxle,a,18,44)
  bar(firstAxle-7,slider,firstAxle+7,slider,7)
  pin(firstAxle,slider,4.5,a)
  c.restore()
}

/* @part myths */
// Ancient motifs reinterpreted as small clockwork stages.
Object.assign(fables,{cave:stoneDoor,bridge:starBridge,pegasus:horseSpring,solar:sunBoat})

function stoneDoor(d,t){
  const {c,sprite,bar,pin,halo}=d
  liftStage(d,t,.32)
  const dx=142*sweep(t,.24,.94), rise=sweep(t,.38,1)
  const sun=151-79*rise
  // A mirror rises on its own shaft, behind the figure and the sliding rock.
  bar(340,sun,340,188,8)
  halo(340,sun,202,.84*rise)
  sprite('part2',340,sun,138,138,dx/159)
  sprite('part3',205,173,103,139,.036,.5,1)
  trap(d,169,()=>sprite('part0',340,279-109*rise,109,143,0,.5,1))
  windTrain(d,dx,'cave')
  runner(d,340+dx,61)
  sprite('part1',340+dx,166,151,147,0,.5,1)
  for(const side of [-1,1])pin(340+dx+56*side,160,5,dx/5)
  // Opposite cranks of a parallelogram keep the rod a fixed length.
  // The upper crank sits on the mirror shaft in front of the rail.
  const x=firstAxle+157.5*railScale, turn=dx/wheelR
  const [u,v]=crank(x,axleY,16,turn)
  const [h,k]=crank(340,172,16,turn)
  bar(340,172,h,k,7)
  bar(u,v,h,k,6)
  pin(u,v,5,turn)
  pin(h,k,4,turn)
  pin(340,172,5,turn)
  c.restore()
}

function starBridge(d,t){
  const {c,bar,pin,sprite,halo}=d
  const s=.62, teeth=[18,12,18,18,12,18]
  const span=(4*78.75+94.5)*s, half=span/2
  const angle=-1.13*(1-sweep(t,.19,.67)), meet=sweep(t,.56,1)
  const y=146
  liftStage(d,t,.30)
  // The even wheel count reverses the last shaft. Its matching crank
  // folds the opposite leaf in mirror image. Both stops meet dead centre.
  const {centres,angles}=gearBed(d,340-half,axleY,teeth,s,angle)
  for(const side of [-1,1]){
    const i=side<0?0:5, a=-angle*side,x=centres[i]
    bar(x,y,x,axleY,9)
    bar(x,y,x+side*54,y,9)
    bar(x+side*47,y,x+side*47,201,7)
    bar(x+side*47,201,x,201,8)
    const [u,v]=crank(x,axleY,18,a)
    const [r,h]=crank(x,y,18,a)
    bar(u,v,r,h,7)
    pin(u,v,5,angles[i])
    bar(x,y,r,h,6)
    pin(r,h,4,a)
  }
  // The two sleeves rotate about ruby shoulder hinges. Their fingertips
  // meet above the centre joint only when both spans have locked level.
  const gap=85*(1-meet), tilt=.94*(1-sweep(t,.53,.94))
  const px=294.5-gap, qx=385.5+gap
  for(const [x,side] of [[px,-1],[qx,1]]){
    const axle=x+side*12
    bar(axle-16,138,axle+16,138,7)
    for(const j of [-11,11])pin(axle+j,140,3.7,side*gap/4)
  }
  sprite('part5',px,56,54.6,60,tilt,.132,.091)
  sprite('part6',qx,56,50.5,57,-tilt,.92,.081)
  sprite('part0',px,137,74,119,0,.882,1)
  sprite('part1',qx,137,66,119,0,.208,1)
  bearing(d,px,56,3.9)
  bearing(d,qx,56,3.9)
  for(const side of [-1,1]){
    const x=340+side*half
    c.save()
    c.translate(x,y)
    c.rotate(-angle*side)
    c.beginPath()
    c.rect(side<0?-.4:-half-.4,-76,half+.8,98)
    c.clip()
    sprite('part2',-side*half,3,span,56,0,.5,1)
    c.restore()
    pin(x,y,6,-angle*side)
  }
  // A travelling arm at the rear keeps the beak facing the right bank.
  // The wing on the shoulder is driven from the breast aperture.
  const flight=sweep(t,.29,.98)
  const [bx,by]=crank(340,292,214,3.396+2.14*flight)
  const shaft=flight*tau*2.78
  trap(d,212,()=>{
    // A fine wire suspension is masked behind the casement.
    bar(340,292,bx,by,2.8)
    birdWing(d,'part3','part4',bx,by,-.10*Math.cos(flight*Math.PI),shaft,.80)
  })
  halo(340,52,33,.62*sweep(t,.84,1))
  c.restore()
}

function horseSpring(d,t){
  const {c,bar,sprite,pin,halo}=d
  liftStage(d,t,.29)
  const stride=sweep(t,.13,.83), spray=sweep(t,.69,1)
  const travel=stride*103, x=211+travel, phase=travel/9.7-.35
  const y=119-5*Math.sin(stride*Math.PI)
  windTrain(d,travel,'pegasus')
  bar(164,174,522,174,8)
  // The water glass is a sliding panel behind the ledge.
  trap(d,157,()=>{
    const tip=176-139*spray
    bar(454,tip+65,454,183,7)
    halo(454,tip+45,82,.39*spray,'92,227,255')
    sprite('part2',454,tip,148,122,0,.5,0)
  })
  sprite('part3',449,196,173,66,0,.5,1)
  bar(x-28,164,x+27,164,9)
  for(const sign of [-1,1])pin(x+sign*21,164,8.7,phase)
  rod(d,x,164,x,y,8)
  // The rocker's pivot sits in the ruby shoulder. The far and near
  // wings share the pivot and have different lever ratios.
  const front=rocker(0,0,27,-21,phase,8.5,19,1)
  const rear=rocker(0,0,27,-21,phase-.56,6.8,19,1)
  c.save()
  c.translate(x,y)
  c.rotate(-.14+.22*stride)
  sprite('part4',27,-21,91,66,-.22+rear.tilt,.918,.84)
  sprite('part0',0,0,181,158,0,.563,.54)
  sprite('part1',27,-21,87,85,-.43+front.tilt,.937,.939)
  balance(d,0,0,16.4,phase)
  couple(d,front,3.8)
  c.restore()
  c.restore()
}

function sunBoat(d,t){
  const {c,bar,sprite,pin,halo}=d
  liftStage(d,t,.29)
  const travel=124*sweep(t,.18,1), a=travel/wheelR
  const angle=-2.95+.89*sweep(t,.16,1)
  const [sunX,sunY]=crank(304,189,149,angle)
  bar(304,189,sunX,sunY,6)
  halo(sunX,sunY,125,.69,'255,135,34')
  sprite('part2',sunX,sunY,86,86,angle)
  windTrain(d,travel)
  const x=251+travel
  runner(d,x,75)
  // Identical crank throws translate the deck without tipping the mast.
  // The crank pins seat in the actual two apertures in the hull.
  const level=133
  const [tx,ty]=crank(x,level,8.5,a)
  for(const side of [-1,1]){
    const axis=x+side*59
    bar(axis,railY-8,axis,level,8)
    balance(d,axis,level,15,a)
    rod(d,axis,level,tx+side*59,ty,6)
  }
  sprite('part1',tx-6,ty-11,50,103,0,.5,1)
  sprite('part0',tx,ty,220,94,0,.5,.758)
  for(const side of [-1,1]){
    bearing(d,tx+side*59,ty,5.1)
    const raise=sweep(t,side<0?.52:.21,side<0?.99:.66)
    const post=340+side*161, py=245-96*raise
    const open=sweep(raise,.32,1)
    // Five rigid glass leaves fan out around one hole in the calyx.
    trap(d,226,()=>{
      bar(post,py,post,226,7)
      for(const j of [-2,2,-1,1,0])
        sprite('part4',post,py,18,58-Math.abs(j)*4,j*(.09+.52*open),.50,.938)
      sprite('part3',post,py,71,55,0,.50,.306)
      bearing(d,post,py,4.7)
    })
    const pivot=340+side*(340-firstAxle)
    const spindle=rocker(pivot,axleY,post,208,a,6.3,11,side)
    couple(d,spindle,3.7)
  }
  c.restore()
}

/* @part quarter */
// The clockwork quarter. Every dimension is in the 680 × 500 theatre frame.
// A single reversible shaft drives both the rising backboard and the devices.
// Background paintings can be shared; individual exports only pack the cuts in use.
const quarter = registry.quarter = {
  abyss:    [deepDive, 'turtle', 'sub prop coral anglerkelp angler fanfin', .32],
  luna:     [moonrise, 'sky', 'dome scope lune', .36],
  ballet:   [curtainCall, 'cuckoo', 'curtain horn dancer', .32],
  airfield: [takeOff, 'air', 'beacon biplane prop cloud sock', .32],
  belfry:   [ringBells, 'town', 'bronze hours', .34],
  water:    [bambooWell, 'garden', 'pagoda grove shishi surf', .33],
  koi:      [river, 'bridge', 'koi koifin footbridge autumn surf', .32],
  matsuri:  [festival, 'bamboo', 'lantern grove footbridge', .31],
  forge:    [smith, 'mill', 'kiln mallet anvil', .32],
  acorn:    [harvest, 'wind', 'hollow acorn squirrel plume', .32]
}
function quarterFrame(d,t,id){
  const [draw,,,end]=quarter[id]
  liftStage(d,t,end)
  try{draw(d,t)}finally{d.c.restore()}
}
function quarterFiles(id,theme,transparent){
  const [,sky,list]=quarter[id]
  const result={screw:theme==='gold'?'screw':theme+'-screw',cog12:theme+'-cog12',cog18:theme+'-cog18'}
  if(!transparent)result.sky='backdrop-'+sky
  for(const key of list.split(' '))result[key]='mini-'+key
  return result
}
const quartersY=198, quartersScale=.6, quartersR=pitchRadius(18)*quartersScale
const quartersX=trainCentres([18,12,18,12,18,12,18],340-3*78.75*quartersScale,quartersScale)
function movement(d,angle){
  gearBed(d,quartersX[0],quartersY,[18,12,18,12,18,12,18],quartersScale,angle)
}
function foot(d,x,y,w){
  d.bar(x-w/2,y,x+w/2,y,9)
  d.bar(x-w*.38,y+5,x+w*.38,y+5,5)
}
function postAt(d,x,top){
  d.bar(x,top,x,198,10)
  for(const y of [top+6,166])d.bar(x-5,y,x+5,y,6)
}
// The contact line of the top rack runs tangent to all four large pinions.
// Small idlers clear the rack. The carriage rolls by precisely r * angle.
function quarterRunner(d,angle,start=251){
  movement(d,angle)
  const y=quartersY-quartersR,x=start+quartersR*angle
  // Successive teeth enter the fixed guide from the back of the housing.
  const pitch=tau*quartersR/18
  for(let i=-3;i<=30;i++){
    const u=quartersX[0]+i*pitch+(angle*quartersR)%pitch
    if(u>=178&&u<=502)d.bar(u,y-3,u,y+2.1,3.2)
  }
  d.bar(175,y-4,505,y-4,6)
  foot(d,x,y-10,57)
  return x
}
// Orthographic side view of a two-bladed propeller. The tip traces a circle
// in the vertical/depth plane; the shaft and front cap stay put.
function screwProp(d,x,y,size,a){
  const {c,sprite}=d
  c.save()
  c.translate(x,y)
  c.transform(1,0,Math.sin(a)*.13,Math.cos(a),0,0)
  sprite('prop',0,0,size*.25,size,0,.53,.49)
  c.restore()
  d.pin(x,y,.084*size)
}
function deepDive(d,t){
  const {sprite,bar,pin,halo}=d
  const a=t*tau,x=251+quartersR*a
  sprite('anglerkelp',192,189,91,161,0,.5,1)
  sprite('coral',460,186,143,167,0,.5,1)
  // The lamp fish rocks above the guide, leaving room to pass below.
  const f=rocker(quartersX[2],198,312,56,a,11,23,-1)
  postAt(d,312,56)
  sprite('angler',312,56,88,82,.08,.94,.52)
  sprite('fanfin',312,56,55,60,f.tilt,.11,.5)
  halo(237,34,24,.65)
  quarterRunner(d,a)
  couple(d,f,4)
  bar(x,157,x,126,8)
  sprite('sub',x,128,134,84,0,.5,.65)
  screwProp(d,x-62,128,55,6*a)
}
function moonrise(d,t){
  const {sprite,bar,pin,halo}=d
  const a=t*tau, cx=quartersX[2], px=282,py=111
  const aim=rocker(cx,198,px,py,a+1.1,10,26)
  const arm=rocker(quartersX[6],198,452,147,a+2.2,13,25)
  postAt(d,452,147)
  const moon=crank(452,147,97,arm.tilt-1.7)
  rod(d,452,147,...moon,7)
  halo(...moon,73,.46)
  sprite('lune',...moon,71,74,arm.tilt*.24)
  sprite('dome',196,186,109,137,0,.5,1)
  postAt(d,px,py)
  const angle=Math.atan2(moon[1]-py,moon[0]-px)
  // A telescoping sight rod joins the moon to the tube on the rear plane.
  const end=crank(px,py,63,angle)
  bar(...end,...moon,3)
  sprite('scope',px,py,150,85,angle,.45,.50)
  pin(px,py,8)
  movement(d,a)
  couple(d,arm,4)
  // Fine focus is a separate lever below the tube.
  couple(d,aim,3.8)
}
function curtainCall(d,t){
  const {sprite,bar,pin,halo}=d
  const a=t*tau*2,x=340
  sprite('curtain',340,188,232,182,0,.5,1)
  postAt(d,190,118)
  sprite('horn',190,156,101,112,0,.8,1)
  bar(183,157,208,157,12)
  halo(340,106,87,.25)
  const sway=rocker(quartersX[2],198,x,157,a,6,28,-1)
  // A short rocker mounted under the dancer's shoes, not at her waist.
  sprite('dancer',x,157,63,108,sway.tilt,.51,.97)
  foot(d,x,158,49)
  const lift=sliderHeight(...crank(quartersX[6],198,14,a),quartersX[6],89)
  postAt(d,quartersX[6],62)
  bar(471,lift,493,lift,16)
  movement(d,a)
  couple(d,sway,3.9)
  const from=crank(quartersX[6],198,14,a)
  rod(d,...from,quartersX[6],lift,5)
  pin(...from,4);bearing(d,quartersX[6],lift,7)
}
function takeOff(d,t){
  const {sprite,pin,bar}=d
  const a=tau*t,x=251+quartersR*a,y=124-67*sweep(t,.2,.88)
  bar(252,52,252,190,3)
  sprite('cloud',252,49,103,57)
  sprite('beacon',181,189,75,142,0,.5,1)
  postAt(d,460,124)
  sprite('sock',460,126,87,40,.25+.27*Math.cos(2*a),.12,.5)
  pin(460,126,4)
  bar(x,160,x,y,6)
  bar(x,160,x,133,12)
  const tilt=-.25*Math.sin(Math.PI*sweep(t,.08,.93))
  const hub=crank(x,y,66,tilt)
  sprite('biplane',x,y,132,83,tilt,.5,.48)
  screwProp(d,...hub,64,a*5)
  quarterRunner(d,a)
}
function ringBells(d,t){
  const {sprite,bar,pin}=d
  const a=t*tau*2,arms=[]
  postAt(d,340,47)
  bar(194,62,486,62,12);bar(223,49,457,49,6)
  bar(205,62,277,49,7);bar(475,62,403,49,7)
  for(const side of [-1,1]){
    const x=340+side*125,angle=a+(side===1?Math.PI:0)
    const f=rocker(340+side*141.75,198,x,62,angle,13,30,side)
    arms.push(f)
    const tip=crank(x,62,82,Math.PI/2+f.tilt*.64)
    bar(x,62,...tip,5)
    bearing(d,...tip,7)
    sprite('bronze',x,62,78,79,f.tilt,.5,.105)
  }
  sprite('hours',340,86,125,125)
  for(const [length,angle,width] of [[35,-Math.PI*.75+a/12,6],[45,-Math.PI/2+a,4]]){
    rod(d,340,86,...crank(340,86,length,angle),width)
  }
  pin(340,86,7,a)
  movement(d,a)
  for(const arm of arms)couple(d,arm,4.5)
}
function bambooWell(d,t){
  const {sprite,bar,pin,halo}=d
  const a=t*tau+Math.PI*.64,x=quartersX[2],y=103
  const arm=rocker(x,198,x,y,a,13,25)
  sprite('grove',201,181,133,155,0,.5,1)
  sprite('pagoda',482,180,97,146,0,.5,1)
  halo(482,85,28,.35)
  postAt(d,x,y)
  const angle=arm.tilt-.03
  sprite('shishi',x,y,175,45,angle,.41,.5)
  const lip=crank(x,y,95,angle)
  // Glass inlays on a short rack run between spout and basin.
  const stop=clamp((angle+.1)*3)
  for(let i=0;i<4;i++){
    const y=lip[1]+(163-lip[1])*((4*t+i*.25)%1)
    if(y<164&&stop>.01)d.dot(lip[0],y,3.2*stop,'#8fe4ea')
  }
  sprite('surf',380,181,97,51,0,.5,1)
  movement(d,a)
  couple(d,arm,5)
  pin(x,y,6,angle)
}
function river(d,t){
  const {sprite,bar,pin,c}=d
  const a=tau*t,x=251+quartersR*a,y=100-52*Math.sin(a*.5)
  sprite('autumn',191,184,126,123,0,.5,1)
  sprite('footbridge',392,186,239,92,0,.5,1)
  bar(x,165,x,y,6)
  c.save()
  c.translate(x,y)
  c.rotate(-.21*Math.cos(a*.5))
  const tail=rocker(0,0,-45,0,3*a,6,13)
  sprite('koifin',-45,0,50,44,tail.tilt,.93,.5)
  sprite('koi',0,0,102,75,0,.48,.55)
  balance(d,0,0,12,3*a)
  couple(d,tail,3.1)
  c.restore()
  for(let i=0;i<3;i++){
    const dx=210+133*i+8*Math.cos(a+i*2.1)
    sprite('surf',dx,183+5*Math.sin(a+i*2.1),143,51,0,.5,1)
  }
  quarterRunner(d,a)
}
function festival(d,t){
  const {sprite,bar,pin,halo}=d
  const a=t*tau, poles=[]
  sprite('grove',186,182,124,151,0,.5,1)
  sprite('footbridge',340,177,270,104,0,.5,1)
  for(let i=0;i<4;i++){
    const x=quartersX[2*i],angle=a+i*Math.PI/2
    const throwPin=crank(x,198,16,angle)
    const y=sliderHeight(...throwPin,x,61)
    bar(x,198,x,99,6)
    bar(x-7,123,x+7,123,8)
    bar(x,y,x,y-48,7)
    halo(x,y-68,45,.47+.26*Math.cos(angle))
    sprite('lantern',x,y-67,59,96,0,.5,.5)
    poles.push({x,y,throwPin})
  }
  movement(d,a)
  for(const {x,y,throwPin} of poles){
    rod(d,...throwPin,x,y,5)
    pin(...throwPin,4);bearing(d,x,y,5)
  }
}
// A crank drives a rigid hammer through a four-bar. The lowest position
// of the head coincides with the workpiece at top dead centre.
function hammerPose(a){
  const pivotX=quartersX[2],pivotY=83.2,r=6.5,b=33,h=quartersY-pivotY
  const arm=rocker(pivotX,quartersY,pivotX,pivotY,a,r,b,1)
  // At extension the crank and connecting rod are collinear.
  const stop=Math.asin((2*r*arm.length+r*r)/(2*h*b))
  return {arm,angle:arm.tilt-stop}
}
function smith(d,t){
  const {sprite,bar,halo}=d
  const a=t*tau*2,{arm,angle}=hammerPose(a)
  sprite('kiln',193,182,127,137,0,.5,1)
  halo(192,137,49,.46)
  postAt(d,arm.px,arm.py)
  sprite('anvil',408,121,91,72,0,.5,.03)
  bar(389,117,422,117,7,['#5f2318','#ffbd56','#ff872e','#8e2914'])
  sprite('mallet',arm.px,arm.py,138,72,angle,.09,.51)
  halo(402,114,34,.86*sweep(angle,-.08,0))
  movement(d,a)
  couple(d,arm,5.2)
}
function harvest(d,t){
  const {sprite,bar,pin}=d
  const x=283+172*t, a=(x-283)/quartersR, u=quartersX[0]
  sprite('hollow',455,175,141,124,0,.5,1)
  const tail=rocker(u,198,206,151,a,9,26,1)
  const y=105+17*t
  sprite('plume',206,151,97,125,tail.tilt,.68,.94)
  sprite('squirrel',236,167,100,133,0,.5,.98)
  bar(x,y+18,x,163,6)
  const dx=455-x
  // A nut rides on a fork up to the dark opening of the hollow oak.
  const scale=.98-.18*sweep(x,420,455)
  d.halo(x,y,29,.55)
  sprite('acorn',x,y,37*scale,51*scale,-dx/30)
  bar(x-14,y+20,x+14,y+20,7)
  pin(x,y+20,4)
  quarterRunner(d,a,283)
  couple(d,tail,4)
}

/* @part plays */
// Eight short scenes from traditional tales. Every limb is drawn from a
// separate physical pivot. The same progress parameter drives the entire set.
Object.assign(quarter,{
  loom:   [weavingCrane, 'bamboo','crane ivory loom shuttle silk', .32],
  bowl:   [littleBoat, 'port','boy bowl paddle torii surf', .30],
  grapes: [sourGrapes, 'bloom','fox brush grapes trellis', .29],
  singer: [gardenSinger, 'garden','bird azure perch cage palace', .30],
  petal:  [flowerChild, 'frog','princess tulip sepals bluewing', .35],
  soldier:[nutcracker, 'cuckoo','soldier jaw nut snare cornet', .35],
  icarus: [wingedFlight, 'air','flyer icarwing helios temple cloud', .29],
  jade:   [jadeMoon, 'cave','chang jade bunny mortar pestle cloud', .29]
})
// Capture a vertical slot with a horizontal crank component. The pin is
// mounted on one of the four large wheels beneath the guide.
function transverse(d,axis,phase,r,y){
  const [x,pinY]=crank(axis,198,r,phase)
  d.bar(x,198-r-5,x,y,5)
  for(const sign of [-1,1])d.bar(x+sign*5,198-r-5,x+sign*5,198+r+5,3)
  for(const end of [198-r-5,198+r+5])d.bar(x-5,end,x+5,end,4)
  d.pin(x,pinY,4.4,phase)
  return x
}
function weavingCrane(d,t){
  const {c,bar,sprite,pin}=d, a=2*tau*t
  const loomX=quartersX[4],x=233,y=91
  const wing=rocker(quartersX[0],198,x,y,a+.61,9,28,1)
  postAt(d,x,98)
  sprite('crane',x,y,112,151,0,.61,.45)
  sprite('ivory',x,y,91,53,.04+wing.tilt,.92,.33)
  foot(d,x-9,174,60)
  sprite('loom',loomX,185,167,174,0,.5,1)
  c.save()
  c.beginPath();c.rect(loomX-36,111,72,48);c.clip()
  sprite('silk',loomX,121+38*t,75,71,0,.5,1)
  c.restore()
  movement(d,a)
  const mx=transverse(d,loomX,a,19,99)
  bar(loomX-51,101,loomX+51,101,5)
  sprite('shuttle',mx,98,52,15)
  couple(d,wing,4)
  pin(x,y,5)
}
function littleBoat(d,t){
  const {bar,sprite,pin}=d
  const a=t*tau, x=215+quartersR*a,y=103+5*Math.cos(2*a)
  sprite('torii',477,186,141,157,0,.5,1)
  bar(x,167,x,y+22,10)
  sprite('boy',x-12,y+33,67,97,0,.5,1)
  sprite('bowl',x,y+42,130,83,0,.5,.5)
  const pivot=rocker(x-25,y+42,x+11,y-11,a*2,7,16,-1)
  balance(d,x-25,y+42,13,a*2)
  sprite('paddle',pivot.px,pivot.py,101,14,.95+pivot.tilt,.17,.48)
  couple(d,pivot,3)
  for(let j=0;j<3;j++)sprite('surf',211+j*130,184+5*Math.sin(a*2+2*j),151,52,0,.5,1)
  quarterRunner(d,a,215)
  pin(pivot.px,pivot.py,4)
}
function sourGrapes(d,t){
  const {bar,sprite,pin}=d,a=tau*2*t+Math.PI/2
  const x=quartersX[2],from=crank(x,198,20,a),y=sliderHeight(...from,x,51)
  const stem=rocker(quartersX[4],198,370,47,a+1.6,6,22,1)
  sprite('trellis',342,186,315,183,0,.5,1)
  postAt(d,x,131)
  foot(d,x,y,65)
  sprite('grapes',370,47,43,64,stem.tilt,.46,.09)
  const pivot=rocker(x,y-12,x-15,y-19,a+1,3,10)
  sprite('brush',pivot.px,pivot.py,56,73,pivot.tilt,.879,.88)
  sprite('fox',x,y-2,83,97,0,.36,1)
  balance(d,x,y-12,8,a+1)
  couple(d,pivot,2.2)
  movement(d,a)
  rod(d,...from,x,y,5)
  pin(...from,5);bearing(d,x,y,5)
  couple(d,stem,3.6)
}
function gardenSinger(d,t){
  const {bar,sprite,pin}=d,a=tau*t
  sprite('palace',199,181,144,106,0,.5,1)
  const x=335,y=86
  const f=rocker(quartersX[2],198,x,y,a*2,11,25)
  sprite('perch',340,182,79,77,0,.5,1)
  sprite('bird',x,y,111,70,0,.287,.64)
  sprite('azure',x,y,61,60,.25+f.tilt,.11,.84)
  const hook=rocker(quartersX[6],198,484,29,2*a+.5,8,26,-1)
  bar(511,198,511,29,7);bar(511,29,484,29,8)
  sprite('cage',484,29,107,132,hook.tilt,.5,.067)
  movement(d,2*a)
  couple(d,f,4.2)
  couple(d,hook,3.4)
  pin(x,y,5)
}
// The flower uses two opposite arms on geared hubs. The inner lift
// follows a groove in a face cam, rising only after the petals part.
function flowerChild(d,t){
  const {c,sprite,bar,pin}=d, a=Math.PI*sweep(t,.18,1)
  const px=340,py=140
  const f=(1-Math.cos(a))/2
  const height=155-32*f
  postAt(d,px,104)
  bar(px,173,px,height,12)
  foot(d,px,height,53)
  sprite('princess',px,height,70,102,0,.5,1)
  for(const side of [-1,1]){
    c.save()
    c.translate(px+side*9,py)
    c.scale(-side,1)
    sprite('tulip',0,0,69,96,.56-f*1.30,.864,.9)
    c.restore()
  }
  sprite('sepals',px,179,108,73,0,.5,1)
  const rods=[]
  for(const side of [-1,1]){
    const x=px+side*134
    const p=rocker(side<0?quartersX[0]:quartersX[6],198,x,114,2*a+side*.87,11,24,side)
    postAt(d,x,114)
    const tip=crank(x,114,56,p.tilt-1.57)
    bar(x,114,...tip,4)
    sprite('bluewing',...tip,60,51,side*.22+p.tilt)
    rods.push(p)
  }
  movement(d,2*a)
  for(const p of rods)couple(d,p,4)
  // The reduction shaft is visible through the leaves.
  bar(336,186,336,141,6)
  for(const side of [-1,1]){
    const x=px+side*9
    const end=crank(x,py,14,-Math.PI/2-side*(.16+f*.7))
    bar(x,py,...end,5);pin(x,py,5)
  }
}
function nutcracker(d,t){
  const {sprite,bar,pin}=d, a=tau*2*t+.7
  const x=340,y=198
  const jawPin=crank(x,y,5.9,-1.5*a),top=sliderHeight(...jawPin,x,55)
  const left=rocker(quartersX[0],198,178,96,a+1.88,7,28,-1)
  const right=rocker(quartersX[6],198,452,90,a,9,29,1)
  postAt(d,178,96);postAt(d,452,90)
  const beat=crank(178,96,60,-.19+left.tilt)
  sprite('snare',226,178,86,80,0,.5,1)
  bar(178,96,...beat,4);bearing(d,...beat,6)
  sprite('cornet',452,90,93,50,right.tilt,.15,.5)
  bar(x,top,x,top-40,5)
  sprite('soldier',x,181,90,178,0,.5,1)
  sprite('jaw',x,top-42,25,30,0,.5,.06)
  sprite('nut',x,top-47,9,9)
  movement(d,a)
  rod(d,...jawPin,x,top,4.5);pin(...jawPin,5);pin(x,top,5)
  couple(d,left,3.8);couple(d,right,4.4)
}
function wingedFlight(d,t){
  const {c,sprite,bar,pin,halo}=d
  const a=t*tau,x=239+quartersR*a,y=132-48*sweep(t,.13,.89)
  sprite('temple',178,185,106,112,0,.5,1)
  postAt(d,499,54)
  halo(499,54,64,.48)
  sprite('helios',499,54,83,83,a*.25)
  bar(324,198,324,150,5)
  sprite('cloud',324,146,100,51)
  bar(x,165,x,y,7)
  bar(x,165,x,141,14)
  c.save()
  c.translate(x,y)
  const flap=rocker(1,14,0,0,2*a,3.2,9)
  sprite('flyer',0,0,121,79,.07,.52,.32)
  sprite('icarwing',0,0,81,71,flap.tilt-.16,.88,.84)
  balance(d,1,14,8,2*a)
  couple(d,flap,2.6)
  c.restore()
  quarterRunner(d,a,239)
}
function jadeMoon(d,t){
  const {sprite,bar,halo,pin}=d
  const a=t*tau*2
  postAt(d,373,69)
  halo(373,69,88,.54)
  sprite('jade',373,69,122,122)
  const x=234+100*sweep(t,.03,.99),y=139-74*sweep(t,.12,.99)
  bar(x,169,x,y,6)
  bar(x,169,x,145,11)
  sprite('chang',x,y,116,105,0,.55,.47)
  sprite('cloud',x,y+46,122,62)
  const axis=quartersX[6],p=crank(axis,198,13,a)
  const top=sliderHeight(...p,axis,75)
  postAt(d,axis,128)
  bar(axis,top,axis,top-69,6)
  sprite('pestle',axis,top-22,24,87)
  sprite('bunny',427,176,62,89,.07*Math.sin(a),.5,1)
  sprite('mortar',axis,181,64,59,0,.5,1)
  movement(d,a)
  bar(211,168,354,168,7)
  foot(d,x,162,46)
  rod(d,...p,axis,top,5)
  pin(...p,5);pin(axis,top,5)
}

/* @part workshop */
// Moving miniatures. The travelling stage, ornamental mechanisms and switch
// thumb share one reversible input. Nothing runs on a second timer.
Object.assign(quarter,{
  tea:       [teaService, 'bamboo','server teacup bonsai', .28],
  ink:       [butterflyPress, 'mill','headstock pressbed printcard', .25],
  coffee:    [morningRoast, 'cuckoo','grinder mug roast', .29],
  steam:     [riverQueen, 'port','steamer paddlewheel tidal', .29],
  alpine:    [mountainLift, 'sky','gondola peaks chalet', .28],
  blimp:     [airMail, 'air','zeppelin mast airprop cloud', .29],
  cat:       [tangledThread, 'cuckoo','tabby catpaw yarn', .27],
  ice:       [iceDance, 'turtle','skater flipper icearch', .28],
  woodpecker:[forestKnock, 'garden','pecker crest trunk', .28],
  hoist:     [dockCrane, 'port','derrick boom crate', .26],
  roundabout:[gallop, 'fair','canopy pony kelpie', .27],
  cinema:    [pictureHouse, 'town','projector spool screen pony', .27],
  hats:      [winterKindness, 'bamboo','jizo straw merchant snowpine', .29],
  treasure:  [sparrowGift, 'garden','sparrow sparwing basket lid coins', .29],
  north:     [northWind, 'air','boreas sunface traveler cape', .27],
  axes:      [woodcutter, 'turtle','logger spirit goldaxe silveraxe ironaxe tidal', .27]
})

// An equal-diameter pair can feed another wheel on the same shaft.
function workshopDrive(d,x,y,u,v,r,a){
  belt(d,x,y,u,v,r)
  balance(d,x,y,r,a)
  balance(d,u,v,r,a)
}
function teaService(d,t){
  const {sprite,bar,pin}=d
  const a=tau*t, x=208+quartersR*a*.77
  sprite('bonsai',477,181,126,134,0,.5,1)
  bar(413,182,520,182,10)
  quarterRunner(d,a*.77,208)
  // The cup is seated on the tray. Its base must never separate on reversal.
  bar(x-31,153,x+37,153,7)
  sprite('server',x,155,130,150,0,.45,1)
  sprite('teacup',x+40,75,42,31,0,.5,.97)
  for(const side of [-1,1])pin(x+side*21,156,5,a)
}

function butterflyPress(d,t){
  const {sprite,bar,pin,c,halo}=d
  const x=quartersX[2],a=tau*(t-.25), throwPin=crank(x,198,15,a)
  const bottom=sliderHeight(...throwPin,x,119)+15
  const feed=sweep(t,.54,.96)
  for(const side of [-1,1]){
    postAt(d,x+side*78,25)
    bar(x+side*78,71,x,71,4)
  }
  bar(x-78,25,x+78,25,11)
  bar(x+69,149,504,149,10)
  postAt(d,494,149)
  // The sliding print is revealed by the mouth of the press, after contact.
  c.save()
  c.beginPath();c.rect(x+60,53,204,100);c.clip()
  sprite('printcard',x+153*feed,107,124,82)
  c.restore()
  sprite('pressbed',x,109,155,86,0,.5,.023)
  bar(x,22,x,bottom-37,10)
  sprite('headstock',x,bottom,100,78,0,.5,.98)
  halo(x,109,63,.44*Math.max(0,(bottom-103)/6))
  movement(d,a)
  rod(d,...throwPin,x,bottom-15,6)
  // A wrist pin drives the head through the lower edge of the guide.
  pin(...throwPin,5);bearing(d,x,bottom-15,7)
}

function morningRoast(d,t){
  const {sprite,bar,pin,c}=d
  const x=261, y=42, a=t*tau*2
  postAt(d,x,y)
  sprite('grinder',x,181,126,156,0,.5,1)
  // A horizontal handle projects as an ellipse in the elevation view.
  const hx=x+53*Math.cos(a),hy=y+7*Math.sin(a)
  bar(x,y,x,28,9)
  rod(d,x,28,hx,hy-14,5)
  bar(hx,hy-13,hx,hy-23,10)
  pin(x,28,4,a)
  const trayX=397+47*sweep(t,.3,.93)
  bar(346,171,510,171,10)
  postAt(d,475,171)
  bar(trayX-52,163,trayX+54,163,8)
  sprite('mug',trayX,163,105,93,0,.5,1)
  // A chute fixed to the mill supports each rolling bean up to the hopper.
  rod(d,304,58,432,24,7)
  rod(d,314,56,318,94,6)
  rod(d,377,39,318,94,4)
  pin(318,94,5);pin(377,39,4)
  c.save();c.beginPath();c.rect(302,-4,153,68);c.clip()
  for(let i=0;i<3;i++){
    const f=clamp((t-.13*i)*1.56)
    const pos=380+i*29-(109+i*29)*f
    sprite('roast',pos,44-(pos-304)*34/128,26,22,(pos-380)/12+i)
  }
  c.restore()
  movement(d,a)
  workshopDrive(d,quartersX[2],198,x,145,12,a)
}

function riverQueen(d,t){
  const {sprite,bar,pin}=d, a=tau*t
  // A drive shaft emerges through the hull at the paddle hub.
  const x=quartersX[2],y=128
  for(let i=0;i<3;i++)sprite('tidal',207+i*131+8*Math.cos(2*a+i*2),185,175,69,0,.5,1)
  postAt(d,x,y)
  bar(190,164,484,164,9)
  sprite('steamer',344,164,272,159,0,.5,1)
  movement(d,a)
  belt(d,x,198,x,y,13,3)
  sprite('paddlewheel',x,y,83,83,a)
  balance(d,x,198,13,a)
  pin(x,y,6,a)
  const [u,v]=crank(x,198,13,a),[w,z]=crank(x,y,13,a)
  rod(d,u,v,w,z,4)
  pin(u,v,4);pin(w,z,4)
}

function mountainLift(d,t){
  const {sprite,bar,pin}=d
  const left=quartersX[0],right=quartersX[6],y=31,r=16
  const a=t*183/r
  sprite('peaks',332,165,294,178,0,.5,.88)
  for(const x of [left,right])postAt(d,x,y)
  sprite('chalet',476,183,122,96,0,.5,1)
  movement(d,a)
  workshopDrive(d,left,198,left,y,r,a)
  belt(d,left,y,right,y,r)
  balance(d,right,y,r,a)
  const x=227+r*a
  sprite('gondola',x,y-r,105,110,0,.5,.083)
  bar(x-9,y-r,x+9,y-r,5)
  pin(x,y-r,5)
}

function airMail(d,t){
  const {c,sprite,bar,pin}=d, a=t*tau,x=241+quartersR*a
  const y=102-28*sweep(t,.21,.74), propY=y-19
  bar(346,190,346,52,4)
  sprite('cloud',349,47,119,66)
  sprite('mast',181,182,86,165,0,.5,1)
  bar(x,164,x,y+19,6);bar(x,162,x,128,12)
  sprite('zeppelin',x,y,173,121)
  c.save()
  c.translate(x-86,propY)
  c.transform(1,0,.12*Math.sin(5*a),Math.cos(5*a),0,0)
  sprite('airprop',0,0,16,76)
  c.restore()
  pin(x-86,propY,5)
  quarterRunner(d,a,241)
}

function tangledThread(d,t){
  const {sprite,bar,pin}=d
  const a=t*tau+.7, x=284,y=90
  const paw=rocker(quartersX[2],198,x,y,a,14,25,-1)
  const roll=90*sweep(t,.358,.87)
  bar(194,167,503,167,9)
  sprite('tabby',x,y,161,157,0,.714,.55)
  sprite('catpaw',x,y,77,75,paw.tilt-.14,.167,.206)
  movement(d,a)
  couple(d,paw,4)
  // Roll one arc length for each unit of travel along the upper rail.
  const r=35
  sprite('yarn',377+roll,163-r,2*r,2*r,roll/r)
  pin(377+roll,163-r,4,roll/r)
}

function iceDance(d,t){
  const {sprite,bar,pin}=d, a=t*tau
  sprite('icearch',340,182,235,178,0,.5,1)
  const x=quarterRunner(d,a), y=82
  const f=rocker(x+3,151,x-8,y,a*2,8,19)
  bar(x-26,153,x+30,153,6)
  sprite('skater',x-8,y,84,132,0,.40,.40)
  sprite('flipper',x-8,y,44,63,.21+f.tilt,.80,.12)
  balance(d,x+3,151,12,2*a)
  couple(d,f,3)
  pin(x-8,y,5)
}

function forestKnock(d,t){
  const {sprite,bar,pin}=d, a=t*tau*2-.23
  const x=296,y=67
  const head=rocker(quartersX[2],198,x,y,a,12,28,1)
  postAt(d,217,157)
  bar(196,162,408,162,12)
  sprite('trunk',411,182,159,174,0,.50,1)
  sprite('pecker',x,y,105,123,0,.814,.074)
  sprite('crest',x,y,107,72,head.tilt+.10,.33,.875)
  movement(d,a)
  couple(d,head,4)
  pin(x,y,5,head.tilt)
}

function dockCrane(d,t){
  const {sprite,bar,pin}=d
  const x=228,y=30, axle=quartersX[6],r=14
  const a=4.12*t, hook=117-r*a
  // The hauling drum and both sheaves take up the same length of rope.
  const left=quartersX[0]
  bar(left,198,left,y,5)
  bar(axle+r,y,axle+r,hook,3)
  rod(d,x,112,351,y+5,6)
  sprite('derrick',x,y,106,171,0,.5,.066)
  sprite('boom',x,y,301,71,0,.058,.49)
  movement(d,-a)
  bar(left-r,198,left-r,y,3)
  bar(left,y-r,axle,y-r,3)
  for(const [u,v] of [[left,198],[left,y],[axle,y]])balance(d,u,v,r,-a)
  sprite('crate',axle+r,hook,40,78,0,.5,.052)
  pin(axle+r,hook,3)
}

function gallop(d,t){
  const {sprite,bar,pin,halo}=d, a=t*tau*1.75
  const mounts=[]
  bar(206,182,474,182,11)
  for(const x of [220,460]){
    bar(x,68,x,182,6)
    for(const y of [71,164])pin(x,y,5)
  }
  postAt(d,340,48)
  for(const i of [2,4]){
    const x=quartersX[i], p=a+(i===2?0:Math.PI)
    const from=crank(x,198,14,p), y=sliderHeight(...from,x,54)
    bar(x,46,x,168,6)
    bar(x-6,y,x+6,y,8)
    const horse=i===2
    sprite(horse?'pony':'kelpie',x,y+3,horse?86:68,horse?74:78,0,.5,.96)
    mounts.push({x,y,from})
  }
  sprite('canopy',340,73,270,88,0,.5,.88)
  for(let i=-3;i<=3;i++)halo(340+i*30,70,23,.3+.26*Math.cos(a+i))
  movement(d,a)
  for(const {x,y,from} of mounts){
    rod(d,...from,x,y,5)
    pin(...from,4);bearing(d,x,y,6)
  }
}

function pictureHouse(d,t){
  const {c,sprite,bar,pin,halo}=d,a=tau*t*2
  const x=quartersX[0],y=43
  postAt(d,420,123)
  sprite('screen',434,181,191,176,0,.5,1)
  // A film strip travels behind the screen aperture. No opaque background
  // rectangle is needed for a transparent embed.
  const lit=sweep(t,.21,.54)
  c.save()
  c.globalAlpha=lit
  c.beginPath();c.rect(368,43,132,92);c.clip()
  for(let i=0;i<2;i++){
    const cx=307+260*t-i*160
    sprite('pony',cx,94+7*Math.cos(2*a+i),82,71,.08*Math.sin(2*a+i))
  }
  c.restore()
  halo(431,94,75,.25*lit)
  c.save()
  c.globalAlpha=.17*lit
  c.fillStyle='#ffedaf'
  c.beginPath();c.moveTo(301,91);c.lineTo(367,47);c.lineTo(367,132);c.lineTo(301,107);c.closePath();c.fill()
  c.restore()
  belt(d,x,198,x,y,10)
  bar(181,176,280,176,10)
  sprite('projector',237,174,124,124,0,.5,1)
  belt(d,x,y,x+65,y,16)
  for(const u of [x,x+65]){
    sprite('spool',u,y,60,60,a)
    pin(u,y,5,a)
  }
  halo(290,98,30,.68*lit)
  movement(d,a)
  balance(d,x,198,10,a)
}

// Short mechanical retellings. Dwell sections come from the cam position
// rather than elapsed time so a half-finished performance can run backwards.
function winterKindness(d,t){
  const {bar,sprite,pin}=d,a=t*tau*1.5
  sprite('snowpine',195,181,137,131,0,.5,1)
  sprite('merchant',232,176,116,142,0,.5,1)
  bar(285,174,514,174,10)
  for(let i=0;i<3;i++){
    const x=322+i*75, down=sweep(t,.24+.19*i,.58+.19*i)
    const y=28+51*down
    bar(x,182,x,y,5)
    bar(x-7,84,x+7,84,7)
    sprite('jizo',x,171,54,103,0,.5,1)
    sprite('straw',x,y,72,37,0,.5,.83)
  }
  movement(d,a)
  for(const i of [2,4,6]){
    const x=quartersX[i], p=a-i*.9
    const [u,v]=crank(x,198,13,p)
    rod(d,x,198,u,v,6)
    pin(u,v,4)
  }
}

function sparrowGift(d,t){
  const {sprite,bar,pin,halo}=d,a=tau*t*2
  const x=242,y=85
  const f=rocker(quartersX[0],198,x,y,a,13,25)
  postAt(d,225,130)
  bar(184,138,304,138,12)
  sprite('sparrow',x,y,129,104,0,.36,.434)
  sprite('sparwing',x,y,83,55,.15+f.tilt,.078,.40)
  const lift=sweep(t,.24,.84)
  const gold=sweep(t,.49,.95)
  bar(339,174,515,174,11)
  postAt(d,354,93)
  sprite('lid',354,100,142,59,-.66*lift,.025,.86)
  pin(354,100,6)
  halo(422,99,66,.65*gold)
  sprite('coins',439,132-gold*47,109,67)
  sprite('basket',422,179,161,93,0,.5,1)
  movement(d,a)
  couple(d,f,4)
  pin(x,y,6)
}

function northWind(d,t){
  const {sprite,bar,pin,halo}=d, a=tau*t
  postAt(d,212,58)
  sprite('boreas',215,57,113,94,.16*Math.sin(3*a))
  pin(232,57,5)
  const sun=106-56*sweep(t,.36,.82)
  postAt(d,461,sun)
  halo(461,sun,72,.70*sweep(t,.4,.84))
  sprite('sunface',461,sun,99,103)
  const x=213+quartersR*a
  const open=sweep(t,.54,.94)
  bar(x,160,x,105,6)
  sprite('traveler',x,157,75,102,0,.5,1)
  const px=x-12-49*open,py=85+44*open
  // The costume is hinged at the clasp. A follower slides the pin down
  // and folds the mantle away from the traveller.
  bar(x-12,155,px,py,4)
  sprite('cape',px,py,72,64,.13*Math.sin(3*a)*(1-open)+.72*open,.68,.15)
  pin(px,py,4)
  quarterRunner(d,a,213)
}

function woodcutter(d,t){
  const {sprite,bar,pin,halo,c}=d, a=t*tau*1.5
  const f=sweep(t,.32,.51)+sweep(t,.62,.81)
  const x=340, y=134
  sprite('logger',201,180,130,130,0,.5,1)
  sprite('spirit',483,183,157,153,0,.5,1)
  postAt(d,x,101)
  halo(x,92,62,.36)
  // Three tools on one rotating carrier. The unused blades stay below
  // the waterline, with a long dwell on the ordinary iron axe.
  c.save()
  c.beginPath();c.rect(217,0,246,154);c.clip()
  const axes=['goldaxe','silveraxe','ironaxe']
  for(let i=0;i<axes.length;i++){
    const turn=(i-f)*tau/3
    const end=crank(x,y,26,turn-Math.PI/2)
    rod(d,x,y,...end,6)
    sprite(axes[i],...end,47,91,turn,.78,.95)
    pin(...end,4)
  }
  c.restore()
  for(let i=0;i<2;i++)sprite('tidal',278+123*i,185,157,56,0,.5,1)
  movement(d,a)
  belt(d,quartersX[4],198,x,y,10)
  balance(d,quartersX[4],198,10,a)
  balance(d,x,y,10,a)
}

/* @part seasons */
// Four small seasonal automata. The switch is the only time source.
// Each assembly is clipped by the same slot as the rest of the quarter.
Object.assign(quarter,{
  blossom: [springFan,  'garden', 'rib sakura sprig cho', .26],
  sukui:   [summerFair, 'bridge', 'bowlblue aka kuro scoop lanternred', .27],
  sozu:    [autumnGarden,'wind',  'moss acer pipe spout drop', .25],
  snowman: [winterHoist,'sky',    'frosthead frostbody snowpine snowhare flake', .26]
})

function springFan(d,t){
  const {sprite,bar,pin}=d
  const x=324, y=155, a=1.21*t
  // A bundle of overlapping gilded ribs opens around the same rivet.
  // The last rib is keyed directly to the pulley. Eight equal pleats
  // distribute the opening angle, with the middle rib fixed upright.
  const out=rocker(quartersX[6],198,461,96,a+2.45,16,30,-1)
  postAt(d,461,96)
  sprite('sprig',462,85,104,62,-.76,.04,.50)
  bar(171,177,509,177,8)
  movement(d,a)
  workshopDrive(d,quartersX[4],198,x,y,15,a)
  for(let i=4;i>=0;i--){
    const tilt=(a+.055)*i/4
    if(i)sprite('rib',x,y,55,140,-tilt,.5,.93)
    sprite('rib',x,y,55,140,tilt,.5,.93)
  }
  sprite('sakura',x,y,46,44,a)
  pin(x,y,4,a)
  couple(d,out,4)
  const tip=crank(461,96,55,Math.PI+out.tilt)
  rod(d,461,96,...tip,4)
  sprite('cho',...tip,72,46,out.tilt-.13,.50,.55)
  pin(...tip,2.5)
}

function summerFair(d,t){
  const {sprite,c,bar,pin,halo}=d
  const a=4.55*t, x=quartersX[6],y=111
  const arm=rocker(x,198,x,y,a,13,34)
  const [cx,cy]=crank(x,y,-128,arm.tilt)
  const catchFish=sweep(t,.04,.52)
  postAt(d,x,y)
  const stand=quartersX[0]
  postAt(d,stand,24)
  bar(stand,25,249,25,7)
  const lamp=rocker(stand,198,239,25,a+.9,11,24,-1)
  rod(d,lamp.u,lamp.v,lamp.a,lamp.b,3)
  rod(d,lamp.a,lamp.b,239,25,4)
  sprite('lanternred',239,25,58,80,lamp.tilt*.75,.50,.055)
  halo(239-24*lamp.tilt,67,43,.43)
  pin(239,25,4)
  // Rear bowl, net, two fish, then the near rim in front of the catch.
  sprite('bowlblue',330,155,244,65)
  sprite('scoop',x,y,188,96,arm.tilt,.94,.50)
  sprite('kuro',256+27*t,135-6*Math.sin(a),67,42,-.12*Math.cos(a))
  sprite('aka',cx+56*(1-catchFish),cy-8,73,45,arm.tilt*.56)
  c.save()
  c.beginPath();c.rect(202,151,256,39);c.clip()
  sprite('bowlblue',330,155,244,65)
  c.restore()
  movement(d,a)
  couple(d,arm,5)
  pin(lamp.u,lamp.v,4)
}

function autumnGarden(d,t){
  const {sprite,bar,pin}=d
  const a=.15+4.74*t,x=quartersX[4],y=110
  const arm=rocker(x,198,x,y,a,13,34,-1)
  sprite('acer',460,186,167,135,0,.50,1)
  sprite('spout',228,181,102,159,0,.50,1)
  bar(363,180,x,y,10)
  bar(409,180,x,y,10)
  const fill=sweep(t,.04,.51),pour=sweep(t,.69,.96)
  const lip=crank(x,y,-99,arm.tilt)
  // The glass droplet follows the mouth for the tipping part of the cycle.
  const u=279+(lip[0]-279)*fill
  const v=65+(lip[1]-65)*fill
  sprite('drop',u-9*pour,v+(175-v)*pour,16,26,arm.tilt*(1-pour))
  sprite('pipe',x,y,193,36,arm.tilt,.56,.49)
  sprite('moss',271,167,154,47)
  movement(d,a)
  couple(d,arm,5)
  pin(x,y,7,arm.tilt)
}

function winterHoist(d,t){
  const {bar,sprite,pin}=d
  const a=7.2*t, cx=240+15*a, axis=quartersX[0]
  // The top run of a belt carries a travelling hoist. A winding drum on
  // the trolley lowers the ornament one notch while it traverses the rail.
  sprite('snowpine',474,181,103,145,0,.5,1)
  postAt(d,axis,19)
  postAt(d,435,19)
  bar(axis,19,435,19,8)
  belt(d,axis,198,axis,33,15,3)
  balance(d,axis,33,15,a)
  belt(d,axis,33,435,33,15,3)
  balance(d,435,33,15,a)
  const rear=rocker(quartersX[2],198,263,148,a+.3,10,26)
  const line=22+30*t
  sprite('frostbody',240+15*7.2,185,114,83,0,.5,1)
  bar(cx-14,18,cx+14,18,9)
  bar(cx,18,cx,line+5,2.6)
  sprite('frosthead',cx,line,63,67,0,.50,0)
  balance(d,cx-9,18,9,(line-22)/9)
  sprite('flake',435,33,42,42,a)
  pin(435,33,4)
  movement(d,a)
  balance(d,axis,198,15,a)
  couple(d,rear,4)
  sprite('snowhare',263,148,76,62,rear.tilt,.55,.48)
  pin(263,148,3)
}

/* @part switch */
function switchFiles(type,theme) {
  const rack=type==='rack'
  const parts={base:theme+'-base'+Number(rack),thumb:theme+(rack?'-cog0':'-wood')}
  if(type==='signal')Object.assign(parts,{off:'ruby',on:'emerald'})
  if(type==='turn')parts.cap='knob'
  return parts
}
class KarakuriSwitch extends HTMLElement {
  static formAssociated = true
  static observedAttributes = ['checked', 'disabled', 'label', 'theme', 'type','value','name']
  constructor() {
    super()
    this.api = this.attachInternals?.()
    const shadow = this.attachShadow({mode: 'open'})
    shadow.innerHTML = `<style>
      :host{display:inline-block;width:min(180px,100%);min-width:0;max-width:100%;vertical-align:middle}
      :host([hidden]){display:none}
      button{display:grid;align-items:center;box-sizing:border-box;width:100%;position:relative;min-height:var(--karakuri-min-height,44px);margin:0;padding:0;cursor:pointer;border:0;border-radius:999px;background:transparent;touch-action:manipulation}
      /* Keep the track seated against the case on small stages. Extend only the hit area. */
      button::before{content:"";position:absolute;inset:50% 0 auto;transform:translateY(-50%);height:max(44px,100%);border-radius:inherit}
      button:focus-visible{outline:3px solid #32d9cc;outline-offset:-3px;box-shadow:0 0 0 2px #163239}
      button:disabled{opacity:.55;cursor:not-allowed}
      i{display:block;width:100%;aspect-ratio:540/246;position:relative;pointer-events:none}
      img{display:block;width:100%;user-select:none}
      img+img{position:absolute;width:22.222222%;filter:drop-shadow(1px 3px 3px #14050088)}
      .fitting{position:absolute;pointer-events:none;width:22.222222%;aspect-ratio:1;top:25.61%;display:block}
      .fitting b{display:block;position:absolute;inset:16%;background:var(--off) center/contain no-repeat}
      .fitting b+b{background-image:var(--on);opacity:var(--glow)}
      :host([type=turn]) .fitting b{inset:2%;background:var(--cap) center/contain no-repeat;transform:rotate(var(--angle))}
      :host([type=turn]) .fitting b+b{display:none}
      :host([data-error]) .fitting{display:none}
      :host([data-error]) i{aspect-ratio:2.3;background:#253345;border:2px solid currentColor;border-radius:999px}
      :host([data-error]) i:after{content:"";position:absolute;inset:10% auto 10% 5%;aspect-ratio:1;background:white;border-radius:50%}
      :host([data-error][checked]) i{background:#287665}
      :host([data-error][checked]) i:after{left:auto;right:5%}
      :host([data-error]) img{display:none}
      @media(forced-colors:active){button{border:1px solid ButtonText} button:focus-visible{outline-color:Highlight}}
    </style><button type="button" part="control" role="switch"><i><img alt=""><img alt=""><span class="fitting" hidden><b></b><b></b></span></i></button>`
    this.btn = shadow.querySelector('button')
    ;[this.base, this.thumb] = shadow.querySelectorAll('img')
    this.fitting=shadow.querySelector('.fitting')
    for (const image of [this.base, this.thumb]) image.onerror = () => this.setAttribute('data-error','image')
    this.btn.onclick = () => {
      if (this.btn.disabled) return
      this.checked = !this.checked
      for (const type of ['input','change']) this.dispatchEvent(new Event(type,{bubbles:true, composed:true}))
    }
  }
  get checked() { return this.hasAttribute('checked') }
  set checked(value) { this.toggleAttribute('checked', !!value) }
  get disabled() { return this.hasAttribute('disabled') }
  set disabled(value) { this.toggleAttribute('disabled', !!value) }
  get value() { return this.getAttribute('value') ?? 'on' }
  set value(next) { this.setAttribute('value', String(next)) }
  // Full travel in milliseconds. Partial reversals keep the current position.
  get duration() {
    const custom = Number(this.getAttribute('duration'))
    if (Number.isFinite(custom) && custom > 0) return Math.min(10000,Math.max(100,Math.round(custom)))
    const scene = this.closest('karakuri-stage')?.getAttribute('scene')
    if (scene && Object.hasOwn(registry.quarter || {},scene)) return 1350
    if (Object.hasOwn(registry.theatres || {}, scene)) return 1180
    return scene === 'town' ? 1060 : scene ? 820 : this.getAttribute('type') === 'rack' ? 640 : 500
  }
  set duration(ms) { this.setAttribute('duration', String(ms)) }
  formResetCallback() { this.checked = this.initial }
  formDisabledCallback(state) { this.fieldDisabled = state; this.sync() }
  click() { this.btn.click() }
  focus(options) { this.btn.focus(options) }
  connectedCallback() {
    this.initial ??= this.checked
    upgrade(this, ['checked','disabled','value','duration'])
    this.sync()
    this.load()
    this.paint(+this.checked)
    // The script may have been installed before a parser-inserted child.
    this.parentElement?.connectSwitch?.(this)
  }
  disconnectedCallback() {
    cancelAnimationFrame(this.raf)
    this.detachArt?.()
  }
  sync() {
    this.btn.setAttribute('aria-label', this.getAttribute('label') || 'Switch')
    this.btn.setAttribute('aria-checked', String(this.checked))
    this.btn.disabled = this.disabled || !!this.fieldDisabled
    this.api?.setFormValue(this.checked && !this.btn.disabled ? this.value : null)
  }
  load() {
    const type=this.getAttribute('type')
    this.rack = type === 'rack'
    const files=switchFiles(type,finish(this))
    const base=asset(files.base), thumb=asset(files.thumb)
    const cap=this.fitting
    cap.hidden=!files.off&&!files.cap
    cap.style.display=cap.hidden?'none':'block'
    for(const k of ['on','off','cap']) {
      if(files[k])cap.style.setProperty('--'+k,'url("'+asset(files[k])+'")')
      else cap.style.removeProperty('--'+k)
    }
    if (this.base.src !== base || this.thumb.src !== thumb) {
      this.removeAttribute('data-error')
      this.base.src = base
      this.thumb.src = thumb
    }
  }
  paint(t) {
    this.progress = t
    const travel = this.rack ? Math.PI * 94.5 : 296
    this.thumb.style.left = (210 + (t - .5) * travel) / 5.4 + '%'
    this.thumb.style.top = (this.rack ? 66 : 63) / 2.46 + '%'
    this.thumb.style.transform = 'rotate(' + (this.rack ? t : 0) + 'turn)'
    if(!this.fitting.hidden){
      this.fitting.style.left=this.thumb.style.left
      this.fitting.style.setProperty('--glow',String(ease((t-.35)/.3)))
      this.fitting.style.setProperty('--angle',(-60+120*ease((t-.28)/.72))+'deg')
    }
    this.renderStory?.(t)
  }
  attributeChangedCallback(name, a, b) {
    if (!this.isConnected || a === b || this.progress === undefined) return
    this.sync()
    if (name === 'type' || name === 'theme') {
      this.load()
      this.parentElement?.connectSwitch?.(this, true)
      this.paint(this.progress)
      return
    }
    if (name !== 'checked') return
    cancelAnimationFrame(this.raf)
    const from = this.progress, to = +this.checked
    const stage = this.closest('karakuri-stage')
    if (reduced() || from === to) { this.paint(to); return }
    const duration = this.duration * Math.max(.16, Math.abs(to - from))
    let start
    const step = now => {
      if (stage && this.renderStory && !stage.hasAttribute('data-ready') && !stage.hasAttribute('data-error')) {
        this.raf = requestAnimationFrame(step)
        return
      }
      start ??= now
      const u = reduced() ? 1 : clamp((now - start) / duration)
      this.paint(u === 1 ? to : from + (to-from) * ease(u))
      if (u < 1) this.raf = requestAnimationFrame(step)
    }
    this.raf = requestAnimationFrame(step)
  }
}
define('karakuri-switch', KarakuriSwitch)

/* @part stage */
// Each scene is an independently compressed crop. These are the bounds in the
// original art coordinates, before downsampling the crops for the browser.
const storyArt = {
  town: [0, 0, 1536, 928], port: [0, 0, 612.2, 620], air: [0, 680, 621.84, 485],
  garden: [585.72, 790, 332.62, 349], fair: [0, 0, 1254, 1150], sky: [0, 30, 1254, 1146],
  mill: [0, 0, 1254, 569], wind: [0, 565, 1254, 689],
  train: [0, 0, 1254, 608], cuckoo: [0, 575, 1254, 668],
  ...Object.fromEntries([...Object.keys(fables),...Object.keys(quarter)].map(id => [id, []]))
};
function storyFiles(mode, theme, transparent=false) {
  if (Object.hasOwn(quarter,mode)) return quarterFiles(mode,theme,transparent);
  const files=transparent ? {} : { sky: 'backdrop-' + mode };
  if (Object.hasOwn(fables, mode)) return Object.assign(files,taleFiles(mode, theme));
  files.art='story-' + mode;
  const teeth = { town: [10, 12, 18], mill: [10, 12, 18], wind: [10, 18], cuckoo: [12, 18] };
  for (const n of teeth[mode] || [])
    files[n] = theme + '-cog' + n;
  if (['air','port','garden','fair','sky'].includes(mode))
    files.screw=theme==='gold'?'screw':theme+'-screw';
  if(mode==='garden')Object.assign(files,{
    bee:'garden-bee',wing:'garden-wing',leaf:'garden-leaf',petal:'garden-petal'
  });
  if(mode==='air')Object.assign(files,{craft:'craft-airship',rotor:'craft-propeller'});
  if(mode==='port')Object.assign(files,{craft:'craft-boat',rotor:'craft-paddle'});
  if (mode === 'train' || mode === 'cuckoo')
    files.pin = theme === 'gold' ? 'screw' : theme + '-screw';
  return files;
}
class Story extends HTMLElement {
  static observedAttributes = ['scene','transparent'];
  get transparent() { return this.hasAttribute('transparent'); }
  set transparent(value) { this.toggleAttribute('transparent', Boolean(value)); }
  connectedCallback() {
    upgrade(this, ['transparent']);
    this.connectSwitch(this.querySelector('karakuri-switch'));
  }
  attributeChangedCallback(name, before, after) {
    if (this.isConnected && before !== after && !Object.hasOwn(this, 'transparent'))
      this.connectSwitch(this.querySelector('karakuri-switch'), true);
  }
  connectSwitch(el, refresh = false) {
    if (!el?.btn || !this.isConnected || (this.el === el && !refresh))
      return;
    this.stop?.();
    this.removeAttribute('data-ready');
    this.removeAttribute('data-error');
    const mode = this.getAttribute('scene');
    if (!Object.hasOwn(storyArt, mode)) {
      this.setAttribute('data-error', 'scene');
      if (this.shadowRoot)
        this.shadowRoot.innerHTML = '<slot></slot>';
      return;
    }
    this.el = el;
    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const town = mode === 'town';
    const clear = this.transparent;
    const tale = Object.hasOwn(fables, mode);
    const render = Object.hasOwn(quarter, mode) ? t => quarterFrame(illustration, t, mode) :
      tale ? t => fables[mode](illustration, t) :
      {town:village,port:voyage,air:voyage,garden,fair,sky:astro,mill,wind,train,cuckoo}[mode];
    const [cropX, cropY, cropW, cropH] = storyArt[mode];
    shadow.innerHTML = `<style>
:host{display:block;position:relative;aspect-ratio:680/500;isolation:isolate;overflow:clip;border-radius:inherit}
:host(:not([transparent])){background:#171514}
canvas,div{position:absolute;width:100%;height:100%;inset:0;pointer-events:none}
div{background-size:cover;background-position:center}
div:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 36%,#09051aa1 112%),linear-gradient(transparent 65%,#09061394)}
::slotted(karakuri-switch){--karakuri-min-height:0px;position:absolute;left:10.294%;top:39.4%;width:79.412%!important;margin:0!important;z-index:1}
canvas:last-child{z-index:2}:host([hidden]){display:none}
</style>${clear ? '' : '<div></div>'}<canvas width="1360" height="1000" aria-hidden="true"></canvas><slot></slot>${town ? '<canvas width="1360" height="1000"></canvas>' : ''}`;
    const sky = shadow.querySelector('div'), [c, overlay] = [...shadow.querySelectorAll('canvas')].map(a => {
      const ratio = Math.min(2, Math.max(1, Math.ceil(this.clientWidth * (window.devicePixelRatio || 1) / 680)));
      a.width = 680 * ratio;
      a.height = 500 * ratio;
      const g = a.getContext('2d');
      g.scale(ratio, ratio);
      g.imageSmoothingQuality = 'high';
      return g;
    });
    const names = storyFiles(mode, finish(el), clear);
    const { art, sky: backdrop, pin: pinArt, ...gears } = Object.fromEntries(Object.entries(names).map(([id, name]) => [id, load(name)]));
    const illustration = painter(c, gears, finish(el), !clear);
    if (sky) sky.style.backgroundImage = 'url("' + backdrop.src + '")';
    function pic(x, y, w, h, dx, dy, dw, dh) {
      const sx = art.naturalWidth / cropW, sy = art.naturalHeight / cropH;
      c.drawImage(art, (x - cropX) * sx, (y - cropY) * sy, w * sx, h * sy, dx, dy, dw, dh);
    }
    function glow(x, y, r, alpha, color = '255,189,80') {
      if (clear) return;
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + color + ',' + alpha + ')');
      g.addColorStop(1, 'rgba(' + color + ',0)');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function clipAtFrame() {
      c.beginPath();
      c.rect(0, 0, 680, 260);
      c.clip();
    }
    function wheel(g, x, y, n, angle) {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.shadowColor = '#160700cc';
      g.shadowBlur = 9;
      g.shadowOffsetY = 5;
      g.drawImage(gears[n], -60, -60, 120, 120);
      g.restore();
    }
    // A link carries two meshing gears. Include its change of direction
    // in the rolling constraint, so gears stay in phase while unfolding.
    function mate(a, n, m, d) { return d + Math.PI + (n * (d - a) - Math.PI) / m; }
    function link(g, x, y, u, v, w = 10) {
      g.save();
      g.translate(x, y);
      g.rotate(Math.atan2(v - y, u - x));
      const len = Math.hypot(u - x, v - y);
      g.drawImage(el.base, 315, 86, 450, 38, 0, -w / 2, len, w);
      g.restore();
    }
    function drive(t) {
      const pitch = Math.PI * 5.25, half = pitch * 11, Y = 244.25;
      const phase = 36 * t, turn = Math.PI / 2 + Math.PI / 12 - phase * tau / 12;
      const g = overlay;
      // Recover switch time, so the rise isn't accelerated twice by smoothstep.
      const u = .5 + Math.sin(Math.asin(2 * t - 1) / 3);
      const lift = ease(u / .70), reach = ease((u - .24) / .49), seat = ease((u - .70) / .30);
      const swing = Math.PI / 2 * ease((u - .31) / .66);
      for (const sign of [-1, 1]) {
        // In the parked pose the tip of the lead gear is just behind the lip.
        // Hoist the train vertically, then pivot the large gear out on its carrier.
        const x = 340 + sign * (128 + (half - 128) * reach), ay = 424 - 228 * lift + (Y - 196) * seat;
        const bend = .98 * ease((u - .36) / .24) * (1 - ease((u - .60) / .37));
        const phi = -Math.PI / 2 + sign * swing, psi = -Math.PI / 2 - sign * bend;
        const bx = x + 73.5 * Math.cos(phi), by = ay + 73.5 * Math.sin(phi);
        const cx = bx + 78.75 * Math.cos(psi), cy = by + 78.75 * Math.sin(psi);
        const a = mate(turn, 10, 18, phi), b = mate(a, 18, 12, psi);
        // Pass the rim only at maximum lift, clear of every tooth.
        const layer = u < .70 ? c : g;
        c.save();
        clipAtFrame();
        if (ay < 256)
          link(c, x, ay, x, 256, 19);
        wheel(c, x, Y + 72 * (1 - ease((u - .64) / .36)), 12, turn);
        link(layer, x, ay, bx, by, 14);
        link(layer, bx, by, cx, cy, 14);
        wheel(layer, x, ay, 10, turn);
        wheel(layer, bx, by, 18, a);
        wheel(layer, cx, cy, 12, b);
        c.restore();
      }
    }
    function village(t) {
      // The foundation extends behind the solid frame throughout its lift.
      c.save();
      clipAtFrame();
      const lift = ease((t - .06) / .94), bottom = 254 + (1 - lift) * 236;
      c.translate(340, bottom);
      c.scale(.261, .251);
      c.translate(-768, -922);
      pic(0, 0, 1536, 928, 0, 0, 1536, 928);
      c.save();
      c.translate(771, 525);
      const ivory = c.createRadialGradient(-11, -18, 0, 0, 0, 64);
      ivory.addColorStop(0, '#fff4cc');
      ivory.addColorStop(1, '#e9c797');
      c.fillStyle = ivory;
      c.beginPath();
      c.arc(0, 0, 59, 0, tau);
      c.fill();
      for (let [len, ang, w] of [[38, -1.04 + tau * t / 12, 8], [59, tau * t, 5]]) {
        c.save();
        c.rotate(ang);
        c.fillStyle = '#27190d';
        c.beginPath();
        c.moveTo(-w, 8);
        c.lineTo(0, -len);
        c.lineTo(w, 8);
        c.fill();
        c.restore();
      }
      c.fillStyle = '#b07419';
      c.beginPath();
      c.arc(0, 0, 7, 0, tau);
      c.fill();
      c.restore();
      for (let [x, y, r, n, a] of [[1363, 666, 55, 18, -36 * tau * t / 18], [774, 686, 47, 12, tau * t * 3]]) {
        c.save();
        c.translate(x, y);
        c.fillStyle = '#311902';
        c.beginPath();
        c.arc(0, 0, r, 0, tau);
        c.fill();
        c.scale(r / (n * 2.625 + 2), r / (n * 2.625 + 2));
        wheel(c, 0, 0, n, a);
        c.restore();
      }
      for (let x of [133, 289, 522, 1020, 1193])
        glow(x, 666, 95, .31 * lift);
      for (let i = 0; i < 14; i++) {
        let u = clamp((t - .42 - i * .018) * 3.1);
        glow(1323 + (i % 2) * 69 + 103 * u + Math.sin(i * 12) * 47, 432 - u * 312, 34 + 96 * u, .46 * Math.sin(Math.PI * u), '255,227,188');
      }
      c.restore();
      drive(t);
    }
    function voyage(t) {
      const sea = mode === 'port', f = ease(t / .74), u = ease((t - .12) / .88);
      const d=illustration, {bar,sprite}=d;
      c.save();
      clipAtFrame();
      if (sea) {
        const y = 263 + (1 - f) * 215;
        pic(0, 0, 610, 620, 116, y - 210, 206, 210);
        const lamp = 116 + 247 / 610 * 206, ly = y - 166;
        c.save();
        // The light stays behind the rim until the lantern itself emerges.
        c.globalAlpha *= sweep(f,.32,.47);
        c.translate(lamp, ly);
        c.rotate(clear ? -.11+.42*u : -.63 + 1.01 * u);
        let beam = c.createLinearGradient(0, 0, 397, 0);
        beam.addColorStop(0, '#fffada34');
        beam.addColorStop(.45, '#ffee9912');
        beam.addColorStop(1, '#ffdf8e00');
        c.globalCompositeOperation = 'screen';
        c.fillStyle = beam;
        for (let j = 1; j < (clear ? 6 : 18); j++) {
          let d = 5 + 4.6 * j;
          c.beginPath();
          c.moveTo(0, -6);
          c.lineTo(415, -d);
          c.lineTo(415, d);
          c.lineTo(0, 6);
          c.fill();
        }
        glow(0, 0, 56, .96);
        c.restore();
        c.save();
        const x=256+181*u, h=206+182*(1-f);
        const phase=181*u/29;
        // The paddle and the small crank on the aft deck share a rigid tie.
        bar(207,h+30,525,h+30,8);
        c.translate(x,h);
        sprite('craft',0,0,189,144,0,.498,.787);
        sprite('rotor',0,0,58,58,phase,.50,.496);
        const [dx,dy]=crank(0,0,11.4,phase);
        balance(d,-59,-13,15,phase);
        rod(d,dx,dy,dx-59,dy-13,4);
        d.pin(dx,dy,3.5,phase);
        d.pin(dx-59,dy-13,3.5,phase);
        for (let k = 0; k < 9; k++) {
          const v = (t*2+k/9)%1;
          glow(-23-v*75,-104-v*52,5+18*v,(1-v)*.62,'246,236,209');
        }
        c.restore();
      }
      else {
        // Equal throws keep the cabin level. Both lower pivots stay
        // inside the housing through the whole arc, including reversal.
        const theta=2.03+3.02*u, phase=theta*6;
        const [x,h]=crank(410,295,146,theta);
        for(const offset of [-31,31])rod(d,410+offset,295,x+offset,h,4.7);
        const y = 264 + 207 * (1 - f);
        pic(0,680,621,475,134,y-156,211,161);
        c.save();
        c.translate(x,h);
        sprite('craft',0,0,208,146,0,.527,.907);
        // A horizontal drive shaft and a screw projected at a shallow angle.
        bar(4,0,62,-4,6);
        bar(62,-4,74,-4,7);
        balance(d,0,0,9,phase);
        c.save();
        c.translate(74,-4);
        c.scale(.37,1);
        sprite('rotor',0,0,13,61,phase,.5,.492);
        c.restore();
        bearing(d,74,-4,3.7);
        c.restore();
      }
      c.restore();
    }
    function garden(t) {
      const d=illustration, {bar,sprite}=d;
      c.save();
      clipAtFrame();
      // A long arm under the lip carries the bee right across the garden.
      // The breast wheel drives a pinned wing at the top of the thorax.
      const flight=sweep(t,.075,1), angle=2.82+2.80*flight;
      const [bx,by]=crank(337,263,191,angle);
      rod(d,337,263,bx,by,3.2);
      // Five telescopic stems. The spring leaf on each side pivots on
      // the same cross pin. Petals fan out on a second, concentric shaft.
      for(let j=0;j<5;j++){
        const lift=sweep(t,.056*j,.51+.089*j);
        const open=sweep(t,.22+.079*j,.61+.089*j);
        const x=176+j*82, y=310-(310-[174,148,128,148,176][j])*lift;
        const r=[35,39,47,39,35][j], turn=-Math.PI*1.38*open;
        const node=y+48;
        bar(x,y,x,Math.max(265,node),8);
        for(const side of [-1,1]){
          c.save();
          c.translate(x,node);
          c.scale(side,1);
          sprite('leaf',0,0,20,44,.13+1.05*open,.411,.935);
          c.restore();
        }
        bearing(d,x,node,4);
        if(j%2){
          // The two pink rosettes fold edge-on to enter the case.
          c.save();
          c.translate(x,y);
          c.rotate(-.55+.55*open);
          c.scale(.10+.90*Math.sin(open*Math.PI/2),1);
          pic(586,802,325,332,-r,-r,2*r,2*r);
          c.restore();
          d.dot(x,y,r*.36,'#4b2113');
        }else{
          for(let i=0;i<12;i++){
            const a=(i-5.5)*(tau/12)*(.07+.93*open)+.057*turn;
            sprite('petal',x,y,r*.414,r*1.07,a,.51,.93);
          }
        }
        const size=r*(j%2?.389:.34);
        balance(d,x,y,size,turn);
        const [u,v]=crank(x,y,size*.57,turn);
        const p=sliderHeight(u,-v,x,31);
        rod(d,u,v,x,-p,2.55);
        d.pin(u,v,2.8,turn);
        d.pin(x,-p,3,turn);
      }
      c.save();
      c.translate(bx,by);
      if(!el.checked && t<1)c.scale(-1,1);
      birdWing(d,'bee','wing',0,0,.08*Math.cos(flight*tau),flight*tau*3,.75,true);
      c.restore();
      c.restore();
    }
    function fair(t) {
      const h = ease(t / .99);
      c.save();
      clipAtFrame();
      c.translate(340, 126 + 265 * (1 - h));
      for (let k of [-1, 1]) {
        c.save();
        c.rotate(-k * .33);
        if (el.base.naturalWidth) {
          c.translate(0, 143);
          c.rotate(-Math.PI / 2);
          c.drawImage(el.base, 315, 86, 450, 38, 0, -7, 143, 14);
        }
        c.restore();
        c.save();
        c.translate(k * 125, 138);
        pic(637, 35, 614, 647, -61, -130, 122, 130);
        c.restore();
      }
      c.save();
      // Drive from a pulley at the foot of the wheel. The belt is
      // behind the spokes, the suspended cars and the ruby at the hub.
      const phase=t * tau * .41;
      belt(illustration,0,0,49,101,12,3.2);
      balance(illustration,49,101,15.2,phase);
      c.rotate(phase);
      pic(6, 43, 629, 637, -112, -112, 221, 224);
      c.restore();
      bearing(illustration,0,0,9.8);
      for (let k = 0; k < 8; k++) {
        let a = (k / 8 + t * .41) * tau;
        c.save();
        c.translate(101 * Math.cos(a), 101 * Math.sin(a));
        c.rotate(.32 * Math.sin(t * tau * 2 + a) * Math.sin(Math.PI * t));
        pic(10, 762, 237, 388, -13, -5, 26, 40);
        c.restore();
      }
      c.restore();
    }
    function astro(t) {
      const f = ease(t / .9);
      c.save();
      clipAtFrame();
      c.translate(340, 249 + 251 * (1 - f));
      pic(0, 30, 1254, 831, -185, -239, 370, 242);
      // Planets ride fixed-length arms on four concentric sleeves.
      // They fan out from the sides instead of growing from a point.
      const planets=[
        [0,224,17,3.68,165],[230,219,23,5.61,150],
        [450,364,45,4.57,151],[814,209,13,5.13,145]
      ];
      const points=planets.map(([sx,w,size,stop,r],i)=>{
        const u=sweep(t,.05+i*.052,.81+i*.061);
        const start=stop<4.7 ? Math.PI-.28 : tau+.36;
        const a=start+(stop-start)*u;
        const [px,py]=crank(0,-12,r,a);
        rod(illustration,0,-12,px,py,3.3);
        return {sx,w,size,u,px,py};
      });
      for(const {sx,w,size,u,px,py} of points){
        c.save();
        c.translate(px,py);
        c.rotate((u-1)*.9);
        const height=size*2*222/w;
        pic(sx,950,w,226,-size,-height/2,2*size,height);
        c.restore();
      }
      balance(illustration,0,-12,24,t*tau);
      bearing(illustration,0,-12,6);
      c.restore();
    }
    // The same t drives every axle, including during a reversal.
    function rotor(x, y, a, box, hub, scaleX, scaleY = scaleX) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(scaleX, scaleY);
      pic(...box, box[0] - hub[0], box[1] - hub[1], box[2], box[3]);
      c.restore();
    }
    function pin(x, y, r) {
      c.save();
      c.translate(x, y);
      c.scale(r / 72, r / 72);
      c.drawImage(pinArt, -73, -73, 146, 146);
      c.restore();
    }
    function mill(t) {
      c.save();
      clipAtFrame();
      const y = 244 + 224 * (1 - ease(t / .75));
      pic(0, 0, 638, 556, 158, y - 222, 255, 222);
      const a = -.6 * t * tau - .25, phi = 2.81, psi = 2.92;
      const x = 440, h = y - 81, x2 = x + 78.75 * Math.cos(phi), h2 = h + 78.75 * Math.sin(phi);
      const x3 = x2 + 73.5 * Math.cos(psi), h3 = h2 + 73.5 * Math.sin(psi);
      const b = mate(a, 12, 18, phi);
      glow(287, y - 125, 76, .36 * t);
      rotor(x, h, a, [641, 0, 610, 569], [942, 287], .276, .285);
      link(c, x3, h3, x2, h2, 13);
      link(c, x2, h2, x, h, 13);
      wheel(c, x, h, 12, a);
      wheel(c, x2, h2, 18, b);
      wheel(c, x3, h3, 10, mate(b, 18, 10, psi));
      for (let i = 0; i < 18; i++) {
        const u = (i / 18 + t * 1.8) % 1;
        glow(x + 65 + 31 * u, h + 46 - 108 * u * (1 - u) + 44 * u, 2 + i % 4, .8 * (1 - u) * ease((t - .45) * 3), '186,244,255');
      }
      c.restore();
    }
    function wind(t) {
      c.save();
      clipAtFrame();
      const h = 113 + 242 * (1 - ease(t / .77)), a = t * tau * .72 + .08;
      pic(77, 565, 487, 674, 257, h - 88, 166, 226);
      // Tangents between equal pulleys stay parallel as the tower rises.
      for (const s of [-1, 1]) {
        const x = 340 + s * 110, y = h + 90, d = Math.atan2(90, 110 * s), angle = a;
        for (const side of [-1, 1]) {
          const u = side * 13 * Math.sin(d), v = -side * 13 * Math.cos(d);
          link(c, 340 + u, h + v, x + u, y + v, 4);
        }
        const phi = s > 0 ? -.49 : Math.PI + .49;
        const bx = x + 73.5 * Math.cos(phi), by = y + 73.5 * Math.sin(phi);
        link(c, x, y, bx, by, 12);
        link(c, bx, by, x + s * 15, h + 140, 10);
        wheel(c, bx, by, 10, mate(angle, 18, 10, phi));
        wheel(c, x, y, 18, angle);
      }
      rotor(340, h, a, [627, 581, 627, 644], [935, 887], .248);
      c.restore();
    }
    function train(t) {
      c.save();
      clipAtFrame();
      // The wheels roll over the rail with travel = radius * angle.
      const rise = ease(t / .55), u = ease((t - .23) / .77), x = 258 + 143 * u, y = 230 + 205 * (1 - rise);
      const a = 1.56 + (x - 258) / 33, px = 16 * Math.cos(a), py = 16 * Math.sin(a);
      link(c, 153, y + 4, 527, y + 4, 10);
      c.translate(x, y);
      pic(0, 118, 622, 359, -134, -195, 268, 155);
      glow(110, -143, 32, .68 * rise);
      for (const j of [-85, 0, 85]) {
        rotor(j, -33, a, [650, 8, 589, 600], [941, 307], 66 / 544, 66 / 564);
      }
      link(c, -85 + px, -33 + py, 85 + px, -33 + py, 9);
      for (const j of [-85, 0, 85])
        pin(j + px, -33 + py, 6);
      for (let j = 0; j < 16; j++) {
        const v = clamp((t - .32 - j * .037) / .4);
        glow(82 - v * (54 + j * 4), -192 - v * (37 + j % 3 * 14), 11 + v * 24, .48 * Math.sin(v * Math.PI), '242,235,214');
      }
      c.restore();
    }
    function cuckoo(t) {
      c.save();
      clipAtFrame();
      const y = 244 + 227 * (1 - ease(t / .66)), angle = t * tau * .86;
      pic(0, 575, 626, 668, 229, y - 228, 222, 236);
      // Each crank drives a horizontal sliding bar through a 106-unit rod.
      const hinge = y - 128, phase = (1 - t) * 1.29 * tau;
      const crankX = 13 * Math.cos(phase), crankY = 13 * Math.sin(phase);
      let push = 0;
      for (const s of [-1, 1]) {
        const x = 340 + s * 128, h = y - 42, d = s === 1 ? -1.02 : Math.PI + 1.02;
        const bx = x + 78.75 * Math.cos(d), by = h + 78.75 * Math.sin(d);
        link(c, x, h, bx, by, 12);
        link(c, bx, by, 340 + s * 90, y - 117, 11);
        wheel(c, x, h, 18, s * angle);
        wheel(c, bx, by, 12, mate(s * angle, 18, 12, d));
        const px = bx - s * crankX, py = by - crankY, reach = Math.sqrt(106 ** 2 - (py - hinge) ** 2);
        const rx = px - s * reach;
        link(c, px, py, rx, hinge, 7);
        pin(px, py, 6);
        pin(rx, hinge, 5);
        push = clamp((crankX + reach - 91) / 26);
      }
      // A hinged perch reaches forward from the opening, then the bird bows.
      const out = ease((t - .55) / .25) * push, nod = ease((t - .78) / .22);
      if (out > 0) {
        const dx = -26 * out, dy = 4 * out;
        link(c, 340, hinge, 340 + dx, hinge + dy, 6);
        c.save();
        c.translate(340 + dx, hinge + dy);
        c.rotate(-.38 * Math.sin(Math.PI * nod));
        c.scale(out, out);
        pic(629, 690, 625, 469, -35, -68, 94, 70);
        c.restore();
      }
      c.restore();
    }
    let seed = 39, rand = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
    const stars = clear ? [] : Array.from({ length: 34 }, () => [rand() * 680, rand() * 500, rand() * 2, rand() * 6]);
    const parts = [art, backdrop, pinArt, ...Object.values(gears), el.base, el.thumb].filter(Boolean);
    function draw(t) {
      c.clearRect(0, 0, 680, 500);
      overlay?.clearRect(0, 0, 680, 500);
      if (sky) sky.style.opacity = .64 + .36 * t;
      if (!t || !parts.every(i => i.naturalWidth))
        return;
      c.save();
      c.save();
      c.globalAlpha *= ease(t * 7);
      for (let [x, y, r, z] of stars) {
        let yy = y + (1 - t) * 85, xx = x + Math.sin(z + t * 3) * 13;
        if (r > 1.4)
          glow(xx, yy, 8, .37 * t);
        c.fillStyle = '#ffefbf99';
        c.beginPath();
        c.arc(xx, yy, r * .69, 0, tau);
        c.fill();
      }
      c.restore();
      render(t);
      c.restore();
    }
    el.renderStory = draw;
    draw(el.progress ?? +el.checked);
    Promise.resolve()
      .then(() => Promise.all(parts.map(i => i.decode())))
      .then(() => {
        if (el.renderStory !== draw) return;
        draw(el.progress ?? +el.checked);
        this.setAttribute('data-ready','');
      })
      .catch(() => {
        if (el.renderStory === draw) this.setAttribute('data-error','image');
      });
    this.stop = el.detachArt = () => {
      if (el.renderStory === draw)
        delete el.renderStory;
      this.el = null;
      delete el.detachArt;
      this.stop = null;
    };
  }
  disconnectedCallback() { this.stop?.(); }
}
define('karakuri-stage', Story);

/* @part loaders */
// The scenery is static. Each pose is a function of progress, not a video or timer.
// End motion runs once at completion. Unknown work uses a separate, seamless cycle.
const loaderArt = {
  factory: ['beam','crane','screw','cog12','cog18'],
  spring: ['disk','plinth','key','wing','songbird','screw','cog12','cog18'],
  railway: ['bridge','engine','driver','screw'],
  watch: ['disk','dial','rim','screw','plinth','cog10','cog12','cog18'],
  mesh: ['screw','cog12','cog18'], gauge: ['screw'],
  planet: ['screw','cog18','cog12','ruby'],
  parade: ['screw','cog18','mini-lantern','beam'],
  postage: ['screw','cog18','mini-wax','mini-stamp','beam'],
  yoke: ['screw','cog18','cog12']
}
function loaderFiles(name, theme, transparent = false) {
  const sky = {factory:'factory',spring:'bird',railway:'train',watch:'watch',
    planet:'watch',parade:'bird',postage:'factory',yoke:'train'}[name]
  const stage={silkgauge:'garden',fishdance:'bridge',watermill:'wind',snowfall:'sky',ferris:'fair',chimes:'town',regatta:'port',filmstrip:'sky',freight:'train',roastery:'cuckoo'}[name]
  const backing=transparent?{}:stage?{sky:'backdrop-'+stage}:sky?{sky:'sky-'+sky}:{grain:theme+'-grain'}
  const hardware = ['screw','key','plinth','rim','driver','beam','crane']
  return { ...backing, ...Object.fromEntries(loaderArt[name].map(id =>
    [id, id.startsWith('cog') || (theme!=='gold' && hardware.includes(id)) ? theme+'-'+id : id])) }
}

function factoryScene(draw, t, done, loop) {
  const { c, gear, sprite, pin, bar, dot, halo, colors } = draw
  const teeth = [18,12,18,12,18], scale = 1.22, y = 230
  const centres = trainCentres(teeth, 360-2*78.75*scale, scale)
  const work = loop == null ? t*4 : 4
  const station = Math.min(3, Math.floor(work)), phase = work-station
  const turn = loop == null ? t*.72 + done*.78 : loop*2
  const angles = trainAngles(teeth,turn*tau)
  const trolley = loop == null
    ? centres[station+1] + (centres[Math.min(4,station+2)]-centres[station+1])*sweep(phase,.78,1)
    : 360 + 188*Math.sin(tau*loop)
  // Bosses and a recess in the bed below each shaft.
  for (const [i,x] of centres.entries()) {
    const at = clamp(work-i+1)
    const ready = i===0 || at>=.56
    bar(x, y, x, 306, 19)
    bar(x-21,301,x+21,301,12)
    dot(x,y,18,'#271d19')
    pin(x,y,12)
    if (ready) halo(x,y,83,.19)
  }
  // The carriage moves the press between seats. The ram only extends while stopped.
  const stroke = loop == null ? sweep(phase,.19,.50)*(1-sweep(phase,.58,.78)) : 0
  sprite('beam',360,52,571,77)
  const pressY = 102+stroke*123
  bar(trolley,69,trolley,pressY,16)
  bar(trolley,68,trolley,97,26)
  sprite('crane',trolley,58,120,73)
  for (const sign of [-1,1]) {
    const axle=trolley+sign*38
    // Turn the two rollers around their original centres, retaining the fixed yoke.
    c.save()
    c.beginPath()
    c.arc(axle,60.5,16.5,0,tau)
    c.clip()
    sprite('crane',axle,60.5,120,73,trolley/17, .5+sign*38/120,39/73)
    c.restore()
    bar(axle,42,axle,60.5,6)
    pin(axle,60.5,5.8,trolley/17)
  }
  c.save()
  c.beginPath()
  c.rect(0,0,720,302)
  c.clip()
  for (let i=0; i<teeth.length; i++) {
    const u = clamp(work-i+1)
    const lift = i ? sweep(u,0,.49) : 1
    const cy = y + (1-lift)*145
    if (cy>370) continue
    // Only the fitted part of the train is in mesh.
    const a = lift<1 ? follower(angles[i-1],teeth[i-1],teeth[i],
      Math.min(.23,Math.atan2(cy-y,centres[i]-centres[i-1]))) : angles[i]
    gear(teeth[i],centres[i],cy,a,scale)
  }
  c.restore()
  {
    bar(trolley,100,trolley,pressY,12)
    bar(trolley-12,pressY,trolley+12,pressY,11)
    pin(trolley,pressY,7)
    halo(trolley,pressY,34,.62*sweep(stroke,.88,1))
  }
  sprite('beam',360,317,565,54,Math.PI)
  for(let j=0;j<5;j++) {
    const x=centres[j],on = work>=j-.45
    dot(x,315,9,colors[0])
    dot(x,315,6,on?'#ffd383':'#241912')
    if (on) {
      dot(x-1,314,3,'#fffbe1')
      halo(x,315,25,.6)
    }
  }
}

// A spring drum, a twelve-tooth pinion and an eighteen-tooth crank lift the perch.
function springScene(draw, t, done, loop) {
  const { c, gear, sprite, pin, bar, dot, metal, halo, colors } = draw
  const y=215, cx=245, scale=1.35, pitch=78.75*scale
  const lift=loop==null ? .13*sweep(t,0,.56) + .73*sweep(t,.56,1)+.14*done : .5-.50*Math.cos(loop*tau)
  const turns=loop==null ? 3.1+3.2*t-2*done : 4.2-Math.cos(loop*tau)
  const windAngle=turns*tau-1.48
  const angles=trainAngles([18,12,18], -lift*Math.PI)
  // The crank pin sits directly on the driven wheel. A counter-rotating
  // bearing keeps the little bird level as the long arm rises out of the box.
  const gx=cx+2*pitch, crankAngle=angles[2] + Math.PI/2 - trainAngles([18,12,18],0)[2]
  const [px,py]=crank(gx,y,96,crankAngle)
  const [boltX,boltY]=crank(gx,y,45,crankAngle)
  c.save()
  c.beginPath()
  c.rect(0,0,720,276)
  c.clip()
  bar(gx,y,px,py,14)
  bar(px-25,py,px+39,py,10)
  pin(px,py,8,crankAngle)
  const flap=loop==null ? .10*Math.sin(windAngle)+.5*sweep(t,.79,1)+.49*Math.sin(done*Math.PI*4)*Math.sin(done*Math.PI) : .24+.33*Math.sin(loop*tau*4)
  c.save()
  c.translate(px-4,py)
  c.rotate(-.09*Math.sin(lift*tau))
  halo(18,-55,123,.18+.18*lift)
  sprite('songbird',0,1,155,110,0,.355,.96)
  sprite('wing',-1,-44,91,83,1.03-flap,.094,.87)
  pin(-1,-44,5,flap)
  c.restore()
  // The arbor winds independently of the slower output barrel.
  gear(18,cx,y,angles[0],scale)
  gear(12,cx+pitch,y,angles[1],scale)
  gear(18,gx,y,angles[2],scale)
  bar(gx,y,boltX,boltY,11)
  pin(gx,y,9)
  pin(boltX,boltY,7,crankAngle)
  sprite('disk',cx,y,128,128,angles[0])
  const wind=new Path2D()
  const anchor=-1.48+angles[0]
  for(let i=0;i<=270;i++) {
    const p=i/270, angle=anchor+turns*tau*p, r=49-41*p
    const [wx,wy]=crank(cx,y,r,angle)
    if(!i) wind.moveTo(wx,wy)
    else wind.lineTo(wx,wy)
  }
  c.lineWidth=5
  c.strokeStyle='#200e08'
  c.stroke(wind)
  c.lineWidth=3
  c.strokeStyle=metal(cx-54,y-30,cx+54,y+22)
  c.stroke(wind)
  pin(...crank(cx,y,49,anchor),4)
  pin(cx,y,10,windAngle+angles[0])
  // Side view of a key turning about its horizontal shaft.
  const kx=cx-pitch
  bar(kx-39,y,kx,y,10)
  gear(12,kx,y,follower(angles[0],18,12,Math.PI),scale)
  const face=Math.cos(windAngle-.1)
  sprite('key',kx-47,y,Math.hypot(face*73,9),118,-Math.PI/2)
  pin(kx,y,9,windAngle)
  c.restore()
  sprite('plinth',358,309,555,102)
  bar(320,301,395,301,8)
  for(let j=-1;j<=1;j++) {
    dot(358+j*24,301,5,colors[0])
    halo(358+j*24,301,18,.6*lift)
    dot(358+j*24,301,3,'#f8d57c')
  }
}

function railwayScene(draw, t, done, loop) {
  const {c,sprite,pin,bar,halo,dot}=draw
  const rail=245, track=loop==null?sweep(t,0,.79):1
  const x=loop==null ? 104+358*sweep(t,.22,1) + 106*done : -140+1030*loop
  const radius=24, angle=(x-104)/radius+.39
  sprite('bridge',360,329,762,172)
  // Ties rise onto the viaduct ahead of the driver. Rail ends always precede the wheels.
  for (let j=0;j<32;j++){
    const u=sweep(track,(j-10)/23,(j-6)/23)
    if (!u)continue
    bar(j*23,257-7*u,j*23+12,257-7*u,6*u)
  }
  bar(-10,rail+2,193+537*track,rail+2,5)
  const signal=loop==null ? sweep(t,.19,.35) : sweep(loop,.12,.25)*(1-sweep(loop,.9,1))
  const sx=471,sy=146
  bar(sx,rail+7,sx,sy-20,9)
  bar(sx-11,rail+4,sx+11,rail+4,9)
  const end=crank(sx,sy,49,Math.PI+signal*.86)
  bar(sx,sy,...end,13)
  c.save()
  c.translate(sx,sy)
  c.rotate(signal*.86)
  c.fillStyle='#c33b25'; c.fillRect(-48,-4,38,8);c.fillStyle='#ffeec8';c.fillRect(-39,-4,7,8)
  c.restore()
  dot(sx,sy,15,'#17171a')
  dot(sx,sy,9,signal>.6?'#87ffc5':'#f34d28')
  halo(sx,sy,36,.8,signal>.6?'79,255,174':'255,85,39')
  c.save()
  c.translate(x,rail)
  const puff=(x+140)/48
  for(let j=0;j<25;j++){
    const v=(puff/4+j/25)%1
    halo(61-151*v,-143-72*v+9*Math.sin(18*v),10+v*33,.33*(1-v),'220,234,246')
  }
  halo(83,-102,70,.42)
  sprite('engine',0,-85,201,116)
  halo(82,-105,18,.84)
  for (const j of [-62,0,62]) sprite('driver',j,-radius,52,51,angle,.494,.496)
  const [u,v]=crank(0,-radius,12,angle)
  bar(u-62,v,u+62,v,6)
  for (const j of [-62,0,62]) pin(j+u,v,4.7,angle)
  c.restore()
}

function watchScene(draw, t, done, loop) {
  const {c,gear,sprite,pin,bar,dot,halo,metal,colors}=draw
  const x=360,y=172
  const face=loop==null?sweep(t,.24,.49):1
  const bezel=loop==null?sweep(t,.46,.64):1
  const motion=loop==null?done:loop
  sprite('plinth',360,319,390,73)
  bar(x-53,307,x+53,307,24)
  dot(x,y,143,colors[0])
  dot(x,y,138,metal(228,74,485,240))
  sprite('disk',x,y,278,273)
  dot(x,y,109,'#120f19b0')
  for(let j=0;j<8;j++){
    pin(...crank(x,y,99,(j+.5)*tau/8),5,j*.85)
  }
  // A cutaway shows the motion works even after the dial has seated.
  const train=[12,18,10], scale=1.01, centres=trainCentres(train,x-78.75*scale,scale)
  const angles=trainAngles(train,(.41*t-motion*1.5)*tau)
  for (let j=0;j<3;j++){
    const seat=loop==null?sweep(t,.062*j,.062*j+.143):1
    const gy=y-258*(1-seat)
    bar(centres[j],y-11,centres[j],y+48,10)
    pin(centres[j],y,8)
    gear(train[j],centres[j],gy,angles[j],scale)
  }
  c.save()
  const dy = y-327*(1-face)
  c.beginPath()
  c.arc(x,dy,134,0,tau)
  c.moveTo(x+80,dy)
  c.arc(x,dy,80,0,tau)
  c.clip('evenodd')
  sprite('dial',x,dy,278,274,0,.502,.495)
  c.restore()
  c.beginPath();c.arc(x,dy,81,0,tau);c.lineWidth=4
  c.strokeStyle=metal(x-86,dy-74,x+86,dy+74);c.stroke()
  sprite('rim',x,y-340*(1-bezel),306,300,0,.495,.493)
  const hand=(len,angle,width,seat)=>{
    if(seat<=0)return
    const sy=y-(1-seat)*331
    c.save();c.translate(x,sy);c.rotate(angle)
    c.shadowColor='#0c0b17';c.shadowBlur=5
    bar(0,10,0,-len,width)
    dot(0,-len+12,width*.7,colors[1])
    dot(0,-len+12,width*.36,'#fcf8cf')
    c.restore()
  }
  const minute=1.047+tau*motion
  hand(60,-.96+(minute-1.047)/12,10,sweep(t,.58,.74))
  hand(90,minute,6.4,sweep(t,.69,.83))
  const screw=sweep(t,.79,.955)
  if(screw)pin(x,y-(1-screw)*233,15-3*screw,6*Math.PI*sweep(t,.865,1))
  if(done>0)halo(351,166,29,.46*Math.sin(Math.PI*done))
}
// Two compact loading indicators for inline work in a dialog or a toolbar.
function instrumentStrip(d,mesh,t,done,loop){
  const {c,pin,gear,bar,metal,colors}=d
  if(!d.transparent){
    c.fillStyle=metal(0,0,690,270)
    c.fillRect(0,0,720,240)
    if(d.texture)c.drawImage(d.texture,0,0,720,240)
    c.fillStyle='#181818'
    c.beginPath();c.roundRect(12,12,696,216,31);c.fill()
  }
  if(mesh){
    const s=1.34,y=91,x=316
    const turn=tau*(loop==null?t*1.4+done*.6:2*loop)
    const right=x+78.75*s
    gear(18,x,y,turn,s)
    gear(12,right,y,follower(turn,18,12),s)
    pin(x,y,13,turn)
    pin(right,y,11,follower(turn,18,12))
    for(const sign of [-1,1]){
      const dx=sign<0?213:505
      for(let i=0;i<3;i++)bar(dx+sign*(i*22),74,dx+sign*(i*22),108,5)
    }
  }else{
    const x=360,y=156
    const arc = i=>Math.PI*(1.15+.7*i)
    const pos=loop==null?t:.5-.5*Math.cos(tau*loop)
    for(let n=0;n<=24;n++){
      const dir=arc(n/24)
      bar(...crank(x,y,123,dir),...crank(x,y,n%4?110:98,dir),n%4?2:6,n/24<=pos?colors:['#6e6460','#887b70'])
    }
    bar(x,y,...crank(x,y,94,arc(pos)),6,['#cb4b29','#ffe7c6','#c14728'])
    pin(x,y,13,arc(pos))
  }
}
const scenes = { factory:factoryScene, spring:springScene, railway:railwayScene, watch:watchScene,
  mesh:(d,...args)=>instrumentStrip(d,true,...args),gauge:(d,...args)=>instrumentStrip(d,false,...args) }

/* @part machines */
// Progress mechanisms: the unknown loop has matching position and speed at
// both ends. The determinate display has no time-dependent error in its value.
function orbitLoader(d,p,done,loop){
  const {c,gear,bar,pin,dot,metal,halo}=d
  const x=360,y=167,s=1.13
  const a=tau*(loop==null?p+done:loop*2)
  const radius=(pitchRadius(12)+pitchRadius(18))*s
  // Fixed sun, 3 planet gears. A 12-tooth planet completes 2.5 rotations
  // per carrier revolution. The loop spans two revolutions of the carrier.
  for(const r of [129,143]){
    c.beginPath();c.arc(x,y,r,0,tau)
    c.strokeStyle=metal(x-r,y-r,x+r,y+r);c.lineWidth=r===129?8:3;c.stroke()
  }
  for(let i=0;i<60;i++){
    const u=i*tau/60
    dot(...crank(x,y,137,u),i%5===0?3.2:1,d.colors[3])
  }
  const planets=[0,1,2].map(i=>a+i*tau/3)
  for(const line of planets)bar(x,y,...crank(x,y,radius,line),15)
  gear(18,x,y,0,s)
  for(const line of planets){
    const point=crank(x,y,radius,line),angle=follower(0,18,12,line)
    gear(12,...point,angle,s)
    pin(...point,10,angle)
  }
  pin(x,y,15,a)
  const jewel=crank(x,y,137,a-Math.PI/2)
  dot(...jewel,11,'#381c0a')
  d.sprite('ruby',...jewel,22,22,a)
  halo(...jewel,34,.42)
}
function waveLoader(d,p,done,loop){
  const {bar,pin,gear,sprite,halo}=d
  const a=tau*(loop==null?2*p+.65*done:2*loop)
  const s=.81,y=238,teeth=Array(7).fill(18)
  const xs=trainCentres(teeth,360-6*pitchRadius(18)*s,s)
  const angles=trainAngles(teeth,a)
  sprite('beam',360,300,572,54)
  for(const [i,x] of xs.entries()){
    // Adjacent wheels counter-rotate. Reflected pin phases preserve a single
    // travelling wave without changing the tooth phase.
    const sign=i%2?-1:1
    const phase=sign*(a-i*tau/7)+(sign<0?Math.PI:0)
    const from=crank(x,y,27,phase),top=sliderHeight(...from,x,87)
    bar(x,y,x,294,16)
    if(i===0||i===6)bar(x-26,110,x-26,294,9)
    bar(x-27,110,x+27,110,15)
    bar(x,top,x,top-73,11)
    gear(18,x,y,angles[i],s)
    pin(x,y,7,angles[i])
    bar(...from,x,top,8);pin(...from,6);pin(x,top,8)
    const bright=loop!=null||p*7>=i+1
    const lanternY=top-73
    d.c.save()
    if(!bright)d.c.globalAlpha=.57
    sprite('mini-lantern',x,lanternY,49,77)
    d.c.restore()
    if(bright)halo(x,lanternY,51,.37)
  }
  bar(xs[0]-30,109,xs[6]+30,109,6)
}
function pressLoader(d,p,done,loop){
  const {bar,pin,gear,sprite,halo}=d
  const count=(loop==null?p:loop)*4
  const phase=count%1
  // Dwell for the ram, then advance one envelope. During the last step a
  // sealed envelope stays under the raised ram.
  const finished=loop==null&&p===1
  const advance=finished||loop==null&&count>=3?0:sweep(phase,.61,.97)
  const turn=finished?3:Math.floor(count)+advance
  const stroke=finished?0:sweep(phase,.04,.31)*(1-sweep(phase,.37,.58))
  const pitch=161, radius=pitch/(2*Math.PI)
  sprite('beam',360,51,538,63)
  for(const x of [142,578]){bar(x,56,x,297,18);pin(x,56,13)}
  bar(118,295,602,295,16)
  for(let i=-2;i<=2;i++){
    const x=360+(i+advance)*pitch
    d.c.save()
    d.c.beginPath();d.c.rect(121,104,478,140);d.c.clip()
    // The flap is plain until the stamp descends.
    const c=d.c
    c.fillStyle=d.metal(x-65,149,x+65,225,['#b69667','#fbedc5','#dfc595'])
    c.strokeStyle='#664226';c.lineWidth=2
    c.beginPath();c.roundRect(x-65,146,130,82,4);c.fill();c.stroke()
    c.beginPath();c.moveTo(x-65,226);c.lineTo(x,177);c.lineTo(x+65,226);c.stroke()
    c.fillStyle=d.metal(x-40,143,x,193,['#fff2c8','#f1dfb4','#e1c498'])
    c.beginPath();c.moveTo(x-65,147);c.lineTo(x,195);c.lineTo(x+65,147);c.closePath();c.fill();c.stroke()
    if(finished?i>=0:i>0||(!i&&phase>=.31))sprite('mini-wax',x,184,44,44)
    d.c.restore()
  }
  for(const side of [-1,1]){
    const x=360+side*192
    gear(18,x,265,tau*turn,radius/pitchRadius(18));pin(x,265,10,tau*turn)
  }
  bar(137,234,583,234,9);bar(137,291,583,291,6)
  bar(360,50,360,73+70*stroke,16)
  sprite('mini-stamp',360,116+70*stroke,50,99,0,.5,.975)
  halo(360,184,62,.55*stroke)
}
function yokeLoader(d,p,done,loop){
  const {c,bar,gear,pin,metal}=d
  const angle=tau*(loop==null?p*3+done*.5:loop*2)
  const centre=360,y=167,r=43,scale=2.12
  const [x,v]=crank(centre,y,r,angle)
  // The horizontal carriage captures one crank pin in a vertical slot.
  for(const a of [153,567]){
    bar(a,96,a,240,42)
    bar(a-26,96,a+26,96,15);bar(a-26,240,a+26,240,15)
    pin(a,96,7);pin(a,240,7)
  }
  for(const side of [-1,1]){
    const axle=centre+side*78.75*scale
    const line=side<0?Math.PI:0
    gear(12,axle,y,follower(angle,18,12,line),scale)
    pin(axle,y,12)
  }
  gear(18,centre,y,angle,scale)
  pin(centre,y,16)
  for(const side of [-1,1]){
    bar(x+side*17,y,x+side*287,y,18)
    bar(x+side*282,y-30,x+side*282,y+30,19)
  }
  for(const side of [-1,1]){
    bar(x+side*19,y-73,x+side*19,y+73,15)
    bar(x-19,y+side*73,x+19,y+side*73,15)
  }
  c.fillStyle=metal(x-12,v-10,x+12,v+10)
  c.beginPath();c.roundRect(x-11,v-10,22,20,4);c.fill()
  pin(x,v,9,angle)
}
Object.assign(scenes,{planet:orbitLoader,parade:waveLoader,postage:pressLoader,yoke:yokeLoader})

/* @part carnival */
// Large loading tableaux use the upper 320 pixels. The last 100 pixels
// stay clear for text and the true progress bar. Angle is always a function
// of work done, or a whole number of revolutions per indeterminate cycle.
Object.assign(loaderArt,{
  ferris:    ['screw','cog12','cog18','mini-gondola'],
  regatta:   ['screw','cog18','mini-steamer','mini-paddlewheel','mini-tidal'],
  filmstrip: ['screw','mini-spool','mini-pony','mini-kelpie','mini-tabby','mini-sparrow'],
  chimes:    ['screw','cog18','mini-bronze','beam'],
  freight:   ['screw','cog18','mini-crate','beam','mini-derrick'],
  roastery:  ['screw','cog18','mini-roast','mini-grinder','mini-mug']
})
function midwayWheel(d,p,done,loop){
  const {gear,bar,pin,sprite,c,halo,metal}=d
  const a=tau*(loop==null?p+.125*done:loop*2)
  const x=362,y=151,r=119
  for(const side of [-1,1]){
    const base=x+side*122
    rod(d,x,y,base,300,19)
    bar(base-25,302,base+27,302,13)
  }
  const s=1.12,u=181,v=247
  belt(d,u,v,x,y,23,4)
  const small=u-(pitchRadius(18)+pitchRadius(12))*s
  const b=follower(a,18,12,Math.PI)
  gear(12,small,v,b,s);pin(small,v,8,b)
  gear(18,u,v,a,s)
  // The visible belt uses equal sheaves so the arms follow the gear directly.
  balance(d,u,v,23,a)
  for(const radius of [r-20,r]){
    c.beginPath();c.arc(x,y,radius,0,tau)
    c.strokeStyle=metal(x-r,y-r,x+r,y+r);c.lineWidth=radius===r?9:5;c.stroke()
  }
  const chairs=[]
  for(let i=0;i<8;i++){
    const b=a+tau*i/8-Math.PI/2,hub=crank(x,y,r,b)
    rod(d,x,y,...hub,7)
    bar(...hub,...crank(x,y,r-20,b+tau/8),4)
    chairs.push(hub)
  }
  balance(d,x,y,23,a)
  for(const [i,[cx,cy]] of chairs.entries()){
    // A free hanger stays vertical regardless of the carrier angle.
    sprite('mini-gondola',cx,cy,51,53,0,.5,.08)
    pin(cx,cy,5,a)
    if(loop!=null||p*8>=i+1)halo(cx,cy+26,34,.43)
  }
}

function wheelBoat(d,p,done,loop){
  const {sprite,gear,pin,bar,halo}=d
  const a=tau*(loop==null?2*p+.5*done:2*loop)
  const x=298,y=177,v=267
  for(let i=0;i<4;i++){
    const phase=a+i*1.8
    sprite('mini-tidal',133+151*i+17*Math.cos(phase),218+6*Math.sin(phase),187,75)
  }
  bar(153,221,546,221,15)
  for(const u of [166,523])bar(u,220,u,294,16)
  bar(136,297,552,297,14)
  sprite('mini-steamer',360,210,355,208,0,.5,1)
  sprite('mini-paddlewheel',x,y,115,115,a)
  gear(18,x,v,a,.95)
  const next=x+pitchRadius(18)*1.9,turn=follower(a,18,18)
  gear(18,next,v,turn,.95)
  for(const [h,r] of [[y,11],[v,8]])pin(x,h,r,a)
  pin(next,v,8,turn)
  const from=crank(x,v,27,a),to=crank(x,y,27,a)
  rod(d,...from,...to,9)
  pin(...from,6,a);pin(...to,6,a)
  for(let i=0;i<5;i++){
    const f=.5+.5*Math.sin(2*a-i)
    if(loop!=null||p*5>=i+1)halo(212+i*63,138,41,.28+.22*f)
  }
}

function stripTransport(d,p,done,loop){
  const {c,sprite,bar,pin,metal,halo}=d
  // Four frames travel exactly one roll circumference per lap.
  const pitch=115,r=pitch*4/tau
  const phase=loop==null?p*4:loop*4
  const a=tau*phase/4
  const film=['mini-pony','mini-kelpie','mini-tabby','mini-sparrow']
  const bannerY=223
  for(const u of [185,535]){
    bar(u,86,u,297,11)
    bar(u-46,297,u+46,297,11)
  }
  for(const y of [86-r,86+r])bar(185,y,535,y,5)
  for(const u of [185,535]){
    sprite('mini-spool',u,86,150,150,a)
    pin(u,86,11,a)
  }
  c.save()
  c.beginPath();c.rect(150,153,420,140);c.clip()
  c.fillStyle='#25170f';c.fillRect(150,153,420,140)
  const offset=phase%1
  for(let j=-3;j<=3;j++){
    const x=360+(j-offset)*pitch
    const key=film[(j+Math.floor(phase)+4)%4]
    c.fillStyle=metal(x,175,x+50,272,['#e3c997','#ffedcd','#ddbc8c'])
    c.beginPath();c.roundRect(x-53,174,106,98,7);c.fill()
    const w=key==='mini-kelpie'?70:87
    sprite(key,x,bannerY,w,key==='mini-sparrow'?70:82)
    for(const y of [159,279])for(let n=0;n<5;n++){
      c.fillStyle='#d5b170';c.fillRect(x-pitch/2+n*pitch/5,y,11,7)
    }
  }
  c.restore()
  for(const x of [150,570])bar(x,157,x,293,14)
  for(const y of [156,292])bar(149,y,571,y,7)
  for(const x of [304,416])bar(x,171,x,275,5)
  halo(360,bannerY,79,.25+.35*done)
}

function bellWorks(d,p,done,loop){
  const {sprite,bar,gear,pin,halo}=d
  const scale=1.05,y=252,a=tau*(loop==null?p*2+done*.25:2*loop)
  const xs=trainCentres([18,18,18,18,18],360-4*pitchRadius(18)*scale,scale)
  const angles=trainAngles([18,18,18,18,18],a)
  sprite('beam',360,38,611,78)
  for(const x of [96,624]){
    bar(x,43,x,294,18)
    bar(x-23,300,x+23,300,16)
    pin(x,44,12)
  }
  for(const [i,x] of xs.entries()){
    bar(x,252,x,303,15)
    gear(18,x,y,angles[i],scale)
    pin(x,y,9,angles[i])
    if(i%2)continue
    const phase=a-i*tau/6
    const f=rocker(x,y,x,58,phase,19,47,1)
    const end=crank(x,58,113,Math.PI/2+.41*Math.sin(phase-.75))
    bar(x,58,...end,7);bearing(d,...end,12)
    sprite('mini-bronze',x,58,119,121,f.tilt,.5,.105)
    couple(d,f,6)
    halo(...end,63,.34*Math.abs(f.tilt))
  }
  bar(xs[0]-32,304,xs[4]+32,304,11)
}

function ropeLift(d,p,done,loop){
  const {sprite,bar,gear,pin}=d
  const travel=loop==null?p:(1-Math.cos(tau*loop))/2
  const rise=115*travel,r=25
  const a=-rise/r
  const x=320,b=498,y=79
  sprite('mini-derrick',x,305,167,265,0,.5,1)
  sprite('beam',379,40,435,53)
  for(const u of [x,b])bar(u,40,u,y,13)
  // A single rope links the winding drum, the two pulleys and the load.
  const drumY=248
  bar(x-r,drumY,x-r,y,5)
  bar(x,y-r,b,y-r,5)
  bar(b+r,y,b+r,211-rise,5)
  for(const u of [x,b])balance(d,u,y,r,a)
  sprite('mini-crate',b+r,211-rise,50,97,0,.5,.053)
  pin(b+r,211-rise,6)
  const step=pitchRadius(18)*2*1.09
  bar(x-step,drumY,x,drumY,13)
  const driven=follower(a,18,18,Math.PI)
  gear(18,x-step,drumY,driven,1.09)
  pin(x-step,drumY,9,driven)
  gear(18,x,drumY,a,1.09)
  balance(d,x,drumY,r,a)
  bar(151,309,568,309,12)
}

function roastLine(d,p,done,loop){
  const {c,gear,sprite,bar,pin,halo}=d
  const phase=loop==null?4*p:loop*4
  const x=362,y=96,step=78,r=step*2/tau
  const a=-phase*step/r
  bar(162,303,611,303,15)
  for(const u of [x,590]){
    bar(u,y,u,298,14)
    bar(u-18,298,u+18,298,12)
  }
  belt(d,x,y,590,y,r,6)
  for(const u of [x,590])balance(d,u,y,r,a)
  // The beans sit on the upper flight. One leaves behind the hopper's
  // rim for each pitch of belt travel and another enters at the right.
  c.save();c.beginPath();c.rect(304,7,306,127);c.clip()
  for(let i=-1;i<=4;i++){
    const pos=x+(i-phase%1)*step
    const fall=Math.max(0,x-pos)
    sprite('mini-roast',pos,48+fall*fall*.02,49,42,-fall/17)
  }
  c.restore()
  sprite('mini-grinder',252,307,185,229,0,.5,1)
  const hx=252+73*Math.cos(a)
  bar(252,83,252,63,10)
  rod(d,252,63,hx,63+8*Math.sin(a),7)
  bar(hx,63+8*Math.sin(a),hx,39+8*Math.sin(a),13)
  pin(252,63,7,a)
  const v=208
  belt(d,x,y,x,v,r,4)
  gear(18,x,v,a,1.02)
  balance(d,x,v,r,a)
  const tray=514+27*done
  sprite('mini-mug',tray,294,127,110,0,.5,1)
  halo(tray-12,194,58,done*.5)
}

Object.assign(scenes,{
  ferris:midwayWheel,regatta:wheelBoat,filmstrip:stripTransport,
  chimes:bellWorks,freight:ropeLift,roastery:roastLine
})

/* @part displays */
// Four independent progress displays. A missing value switches to a closed
// periodic trajectory. Numeric progress can be scrubbed in either direction.
Object.assign(loaderArt,{
  silkgauge: ['screw','cog18','mini-rib','mini-sakura','mini-cho','mini-sprig'],
  fishdance: ['screw','cog18','mini-aka','mini-kuro','mini-bowlblue','mini-lanternred'],
  watermill: ['screw','cog18','mini-moss','mini-acer','mini-pipe','mini-spout','mini-drop'],
  snowfall:  ['screw','cog18','cog12','mini-flake','mini-snowhare','mini-snowpine']
})
Object.assign(scenes,{
  silkgauge:silkDial,fishdance:swimmingPair,watermill:mapleMill,snowfall:frostTrain
})
function silkDial(d,p,done,loop){
  const {sprite,bar,pin,gear,halo}=d
  const t=loop==null?p:.5-.5*Math.cos(tau*loop)
  const a=.22+1.13*t,x=357,y=260
  const h=rocker(605,242,571,103,a+2.5,23,43,-1)
  sprite('mini-sprig',158,207,198,108,-.94,.05,.50)
  bar(114,292,610,292,17)
  for(const u of [126,605]){
    belt(d,u,242,x,y,25,3)
    gear(18,u,242,a,1.04)
    balance(d,u,242,25,a)
  }
  balance(d,x,y,25,a)
  for(let i=5;i>=0;i--){
    const b=a*i/5
    if(i)sprite('mini-rib',x,y,92,240,-b,.5,.93)
    sprite('mini-rib',x,y,92,240,b,.5,.93)
  }
  couple(d,h,6)
  const insect=crank(571,103,68,Math.PI+h.tilt)
  rod(d,571,103,...insect,6)
  sprite('mini-cho',...insect,112,73,h.tilt)
  pin(...insect,4)
  halo(x,y,82,.75*done)
  sprite('mini-sakura',x,y,89,84,a)
  pin(x,y,8,a)
}
function swimmingPair(d,p,done,loop){
  const {sprite,bar,pin,gear,halo,c}=d
  const a=tau*(loop==null?2*p+.25*done:loop*2)
  const y=227,fish=[]
  // Two equal cranks on the same belt carry opposing fish. The cranks
  // are half a turn apart and each drives an upright slider.
  bar(151,54,569,54,13)
  sprite('mini-bowlblue',360,256,560,127)
  for(const side of [-1,1]){
    const x=360+side*222
    bar(x,54,x,275,15)
    bar(x-20,281,x+20,281,14)
    pin(x,54,8)
    const lamp=rocker(x,y,x,54,a,17,41,side)
    couple(d,lamp,4)
    sprite('mini-lanternred',x,54,74,98,lamp.tilt,.5,.05)
    halo(x-54*lamp.tilt,104,44,.45)
    const u=360+side*92
    bar(u,93,u,249,10)
    belt(d,x,y,u,y,16,3)
    const phase=side===1?a:a+Math.PI
    const q=crank(u,y,34,phase)
    const v=sliderHeight(...q,u,95)
    gear(18,u,y,phase,.88)
    balance(d,x,y,16,a)
    rod(d,...q,u,v,7)
    pin(...q,5)
    pin(u,y,6,a)
    fish.push([side===1?'mini-aka':'mini-kuro',u,v,159,96,0,.5,.52])
  }
  // The two crank pulleys share the same belt; both pinions turn clockwise.
  belt(d,268,y,452,y,16,3)
  for(const x of [268,452])balance(d,x,y,16,a)
  for(const part of fish)sprite(...part)
  c.save()
  c.beginPath();c.rect(74,258,572,65);c.clip()
  sprite('mini-bowlblue',360,256,560,127)
  c.restore()
}
function mapleMill(d,p,done,loop){
  const {gear,sprite,bar,pin,halo}=d
  const phase=loop==null?p*2+done*.25:loop*2
  const a=tau*phase,x=485,y=213
  bar(68,286,622,286,12)
  sprite('mini-acer',554,290,251,237,0,.5,1)
  sprite('mini-spout',125,289,157,254,0,.5,1)
  bar(319,281,319,149,15)
  const arm=rocker(x,y,319,149,a,25,63,-1)
  const tilt=arm.tilt-.12
  const lip=crank(319,149,-128,tilt)
  // Every cup in the waterwheel stays pinned at the same radius.
  gear(18,x,y,a,1.70)
  for(let i=0;i<8;i++){
    const b=a+i*tau/8
    const [u,v]=crank(x,y,69,b)
    rod(d,u,v,...crank(u,v,16,b+.5),8)
    pin(u,v,4,b)
  }
  for(let i=0;i<3;i++){
    const q=(phase+i/3)%1
    const h=Math.sin(Math.PI*q)
    if(h>0)sprite('mini-drop',lip[0]+(194-lip[0])*(1-q),99+(lip[1]-99)*q*q,18*h,30*h)
  }
  sprite('mini-pipe',319,149,273,51,tilt,.56,.5)
  couple(d,arm,8)
  pin(x,y,9,a)
  sprite('mini-moss',232,278,281,82)
  halo(319,149,43,.44*done)
}
function frostTrain(d,p,done,loop){
  const {gear,pin,sprite,bar,halo}=d
  const a=tau*(loop==null?p*2:loop*2)
  const teeth=[18,12,18,12,18],scale=1.42
  const axes=trainCentres(teeth,360-157.5*scale,scale)
  const angles=trainAngles(teeth,a),y=229
  bar(110,298,615,298,14)
  for(const x of [105,616])sprite('mini-snowpine',x,276,139,193,0,.50,1)
  for(const [i,x] of axes.entries()){
    const b=angles[i]
    gear(teeth[i],x,y,b,scale)
    if(i%2===0){
      const r=13
      belt(d,x,y,x,93,r,3)
      balance(d,x,y,r,b)
      halo(x,93,66,.5*done,'157,220,255')
      sprite('mini-flake',x,93,114,121,b)
      pin(x,93,7,b)
    }else{
      const q=crank(x,y,25,b)
      const v=sliderHeight(...q,x,105)
      bar(x,91,x,y-12,8)
      rod(d,...q,x,v,6)
      pin(...q,5,b)
      pin(x,y,7,b)
      sprite('mini-snowhare',x,v,96,78,0,.5,.6)
    }
  }
}

/* @part progress */
class KarakuriLoader extends HTMLElement {
  static observedAttributes = ['scene','theme','transparent','label','value','max','paused','complete-label']
  constructor() {
    super()
    const root = this.attachShadow({mode:'open'})
    root.innerHTML = `<style>
      :host {display:block;max-width:100%;width:100%;color:#fff7e7;
        font:600 clamp(12px,1em,18px)/1.25 system-ui,sans-serif}
      :host([hidden]){display:none}
      .stage {display:block;position:relative;overflow:hidden;isolation:isolate;
        border-radius:var(--karakuri-radius,18px);background:#161311;container-type:inline-size}
      canvas {display:block;width:100%;height:auto;aspect-ratio:720/420;background-position:center;
        background-size:cover}
      .plate {position:absolute;inset:auto 0 0;padding:7% 6% 4%;background:linear-gradient(transparent,#090810e6 57%,#080910f7)}
      .line {display:flex;align-items:center;justify-content:space-between;gap:10px;
        font-size:clamp(12px,3.25cqw,19px);letter-spacing:.02em}
      .label {min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .value {font-variant-numeric:tabular-nums}
      .small canvas {aspect-ratio:3/1}
      .small .plate {padding:1% 6% 3.2%;background:none}
      .small .track {margin:1.2% 0 0}
      .small .line {font-size:clamp(11px,3.1cqw,17px)}
      .track {overflow:hidden;position:relative;height:clamp(3px,.9cqw,6px);margin:2.2% 0 0;
        display:block;border-radius:100px;background:#ffffff3b}
      .fill {display:block;position:absolute;inset:0;background:var(--karakuri-accent,var(--metal,#f6c776));
        border-radius:inherit;transform-origin:left;will-change:transform}
      @container(max-width:260px){.plate{padding:6% 5% 4%}.line{font-size:11px}}
      :host([transparent]){color:inherit}
      :host([transparent]) .stage,:host([transparent]) .plate{background:transparent}
      :host([transparent]) .track{background:color-mix(in srgb,currentColor 22%,transparent)}
      /* Bare silver and pale wood accents can disappear on white pages. Use
         the host's ink as a base and let an explicit accent take precedence. */
      :host([transparent]) .fill{background:var(--karakuri-accent,currentColor)}
      @supports(background:color-mix(in srgb,red,blue)){
        :host([transparent]) .fill{background:var(--karakuri-accent,color-mix(in srgb,currentColor 80%,var(--metal,#f6c776)))}
      }
      @media(forced-colors:active){
        .line{background:Canvas;color:CanvasText}
        .track,.fill{forced-color-adjust:none}
        .track,:host([transparent]) .track{background:Canvas;outline:1px solid CanvasText;outline-offset:-1px}
        .fill,:host([transparent]) .fill{background:CanvasText}
      }
    </style>
    <div part="stage" class="stage" role="progressbar">
      <canvas width="720" height="420" aria-hidden="true"></canvas>
      <div part="plate" class="plate" aria-hidden="true">
        <div class="line"><span class="label"></span><span class="value"></span></div>
        <span part="track" class="track"><span part="fill" class="fill"></span></span>
      </div>
    </div>`
    for(const name of ['stage','label','value','fill']) this[name+'El']=root.querySelector('.'+name)
    this.canvas=root.querySelector('canvas')
    this.motion=matchMedia('(prefers-reduced-motion: reduce)')
    this.onActivity=()=>this.schedule()
    this.tick=this.tick.bind(this)
    this.visible=true
    this.elapsed=0
    this.end=1
    this.version=0
  }
  get max() {
    const max=Number(this.getAttribute('max'))
    return Number.isFinite(max) && max>0 ? max : 100
  }
  set max(n) { this.setAttribute('max',String(n)) }
  get value() {
    const n=this.getAttribute('value')
    if (n===null || !n.trim() || !Number.isFinite(Number(n))) return null
    return Math.min(this.max,Math.max(0,Number(n)))
  }
  set value(n) {
    if(n==null) this.removeAttribute('value')
    else this.setAttribute('value',String(n))
  }
  get transparent() { return this.hasAttribute('transparent') }
  set transparent(on) { this.toggleAttribute('transparent',Boolean(on)) }
  get paused() { return this.hasAttribute('paused') }
  set paused(on) { this.toggleAttribute('paused',Boolean(on)) }
  connectedCallback() {
    upgrade(this,['max','value','paused','transparent'])
    this.motion.addEventListener('change',this.onActivity)
    document.addEventListener('visibilitychange',this.onActivity)
    if ('IntersectionObserver' in window) {
      this.observer=new IntersectionObserver(entries=>{
        this.visible=entries[entries.length-1].isIntersecting
        this.schedule()
      })
      this.observer.observe(this)
    }
    this.sync()
    this.loadScene()
  }
  disconnectedCallback() {
    this.version++
    this.observer?.disconnect()
    this.motion.removeEventListener('change',this.onActivity)
    document.removeEventListener('visibilitychange',this.onActivity)
    cancelAnimationFrame(this.raf)
    this.last=null
    this.visible=true
  }
  attributeChangedCallback(name,old,next) {
    if (!this.isConnected || old===next) return
    if (name==='scene'||name==='theme'||name==='transparent') this.loadScene()
    else {
      this.sync()
      if (name==='paused'||this.motion.matches||!this.running) this.schedule()
      else this.paint()
    }
  }
  sync() {
    const value=this.value
    const p=value==null ? null : value/this.max
    const label=this.getAttribute('label')||'Loading'
    this.labelEl.textContent=p===1 ? this.getAttribute('complete-label')||label : label
    this.stageEl.setAttribute('aria-label',label)
    this.stageEl.setAttribute('aria-valuemin','0')
    this.stageEl.setAttribute('aria-valuemax',String(this.max))
    if(p==null) this.stageEl.removeAttribute('aria-valuenow')
    else this.stageEl.setAttribute('aria-valuenow',String(value))
    this.valueEl.textContent=p==null ? '…' : (p>=1?100:Math.min(99,Math.floor(p*100+1e-9)))+'%'
    if(p===1 && this.p!==1) this.end=this.p===undefined||this.motion.matches||this.paused ? 1 : 0
    if(p!==1) this.end=0
    this.p=p
  }
  async loadScene() {
    const version=++this.version
    const scene=this.getAttribute('scene')
    this.scene=Object.hasOwn(scenes,scene)?scene:'factory'
    const theme=finish(this)
    const transparent=this.transparent
    const compact=['mesh','gauge'].includes(this.scene)
    const art=loaderFiles(this.scene,theme,transparent)
    const images=Object.fromEntries(Object.entries(art).map(([k,name])=>[k,load(name)]))
    this.removeAttribute('data-ready')
    this.removeAttribute('data-error')
    this.drawer=null
    this.stageEl.style.setProperty('--metal',palettes[theme][2])
    this.stageEl.classList.toggle('small',compact)
    this.canvas.style.backgroundImage=images.sky?'url("'+images.sky.src+'")':'none'
    this.schedule()
    try {
      await Promise.all(Object.values(images).map(img=>img.decode()))
      if (version!==this.version||!this.isConnected) return
      const dpi=Math.min(2,Math.max(1,Math.ceil(this.clientWidth*(window.devicePixelRatio||1)/720)))
      this.canvas.width=720*dpi
      this.canvas.height=(compact?240:420)*dpi
      const c=this.canvas.getContext('2d')
      c.scale(dpi,dpi)
      c.imageSmoothingQuality='high'
      this.drawer=painter(c,images,theme)
      this.drawer.transparent=transparent
      this.drawer.texture=images.grain
      this.setAttribute('data-ready','')
      this.schedule()
    } catch {
      if(version!==this.version)return
      this.setAttribute('data-error','image')
      this.schedule()
    }
  }
  paint() {
    // Preserve the watch's 12:1 reduction across the minute hand's zero crossing.
    const cycles=this.motion.matches ? .5 : this.elapsed/6500
    const loop=this.p==null ? (this.scene==='watch'?cycles:cycles%1) : null
    const p=this.p??1
    this.fillEl.style.transform=loop==null ? 'scaleX('+p+')' :
      'translateX('+(34-34*Math.cos(tau*loop))+'%) scaleX(.32)'
    if(!this.drawer)return
    const c=this.drawer.c
    c.clearRect(0,0,720,420)
    c.save()
    scenes[this.scene](this.drawer,p,ease(this.end),loop)
    c.restore()
  }
  schedule() {
    cancelAnimationFrame(this.raf)
    this.running=false
    this.last=null
    if(this.motion.matches && this.p===1) this.end=1
    this.paint()
    if(this.isConnected&&this.visible&&!document.hidden&&!this.paused&&!this.motion.matches&&
       (this.p==null||(this.p===1&&this.end<1))) {
      this.running=true
      this.raf=requestAnimationFrame(this.tick)
    }
  }
  tick(now) {
    const elapsed=Math.min(100,now-(this.last??now))
    this.last=now
    if(this.p===null) this.elapsed+=elapsed
    else if(this.p===1) this.end=Math.min(1,this.end+elapsed/790)
    this.paint()
    if(this.p==null||(this.p===1&&this.end<1)) this.raf=requestAnimationFrame(this.tick)
    else this.running=false
  }
}
define('karakuri-loader',KarakuriLoader)

/* @part actions */
// Momentary tools. A click never performs an action outside the button.
// Each cycle comes back to a legible resting pose even on rapid repeats.
const actions={
  seal:['Seal',790,['stamp','wax'],sealLetter],
  call:['Call',780,['bronze'],callBell],
  turbine:['Start',890,['prop'],startRotor],
  explore:['Explore',850,['scope'],scanHorizon],
  rewind:['Rewind',850,['hours'],rewindClock],
  light:['Illuminate',790,['lantern'],lightLantern]
}
function sealLetter(d,t){
  const {sprite,bar,halo}=d
  const depth=sweep(t,.06,.36)*(1-sweep(t,.47,.92))
  const mark=sweep(t,.34,.45)*(1-sweep(t,.73,1))
  bar(74,110,154,110,8)
  sprite('wax',114+34*mark,99-20*mark,55,13+41*mark,0, .5,.5)
  sprite('stamp',114-15*mark,89+11*depth-4*mark,40,78,0,.5,.98)
  halo(114,98,40,depth*.55)
}
function callBell(d,t){
  const {bar,sprite,pin,dot,halo}=d
  const a=Math.sin(t*tau*2.1)*.72*(1-ease(t))
  const tip=crank(114,33,77,Math.PI/2+.18*Math.sin(t*tau*2.1-Math.PI/2)*Math.sin(t*Math.PI))
  bar(114,33,...tip,5)
  dot(...tip,9,d.metal(tip[0]-7,tip[1]-8,tip[0]+6,tip[1]+8))
  sprite('bronze',114,33,84,85,a,.5,.105)
  pin(114,33,6)
  halo(...tip,39,.7*Math.abs(a))
}
function startRotor(d,t){
  const angle=tau*3*ease(t), x=114,y=70
  d.dot(x,y,52,d.metal(80,30,148,110))
  d.dot(x,y,47,'#19191c')
  d.sprite('prop',x,y,21,88,angle,.53,.49)
  d.sprite('prop',x,y,21,88,angle+Math.PI/2,.53,.49)
  d.pin(x,y,11,angle)
  d.halo(x,y,48,.4*Math.sin(t*Math.PI))
}
function scanHorizon(d,t){
  const pan=Math.sin(t*tau)*Math.sin(t*Math.PI)
  const a=-.36-.58*pan
  for(const sign of [-1,1])d.bar(105,73,105+sign*24,108,7)
  d.sprite('scope',105,70,112,59,a,.44,.5)
  d.pin(105,70,8,a)
  d.halo(...crank(105,70,57,a),33,.5*Math.sin(t*Math.PI))
}
function rewindClock(d,t,turns=ease(t)){
  const a=-turns*tau
  d.sprite('hours',114,70,103,103)
  d.bar(114,70,...crank(114,70,24,-2.53+a/12),6,['#341108','#a53c21','#351200'])
  d.bar(114,70,...crank(114,70,35,-.74+a),4,['#132331','#116278','#031124'])
  d.pin(114,70,6,a)
}
function lightLantern(d,t){
  const {c,sprite,halo}=d
  const p=sweep(t,0,.28)*(1-sweep(t,.5,1))
  halo(114,67,77,p*.85)
  c.save()
  c.translate(114,22)
  c.rotate(.52*Math.sin(tau*t*1.4)*(1-ease(t)))
  sprite('lantern',0,0,66,105,0,.5,.055)
  halo(0,40,45,p*.88)
  c.restore()
  d.pin(114,22,6)
}

// The rest pose at each end is identical. The visible artwork stays to
// the left of the button label, even while the mechanism is in flight.
Object.assign(actions,{
  gift:     ['Open',920,['lid','basket','coins'],openPannier],
  imprint:  ['Print',890,['headstock','printcard'],printButterfly],
  pounce:   ['Like',740,['catpaw','yarn'],playCatch],
  sunrise:  ['Wake up',860,['sunface','cloud'],dayBreak],
  screening:['Preview',860,['spool'],threadFilm],
  liftbox:  ['Upload',950,['crate'],liftParcel]
})
function openPannier(d,t){
  const lift=sweep(t,.03,.36)*(1-sweep(t,.65,1))
  const spill=sweep(t,.23,.50)*(1-sweep(t,.55,.87))
  d.sprite('lid',74,66,82,33,-.58*lift,.03,.83)
  d.sprite('coins',118,86-spill*32,66,41)
  d.sprite('basket',114,90,96,55)
  d.pin(74,66,4)
  d.halo(117,61,47,.56*spill)
}
function printButterfly(d,t){
  const {c,sprite,bar,pin}=d
  const p=sweep(t,.01,.26)*(1-sweep(t,.34,.61))
  const slide=sweep(t,.29,.69)*(1-sweep(t,.77,1))
  for(const x of [66,161]){
    bar(x,27,x,110,7)
    pin(x,28,5)
  }
  bar(66,28,161,28,8)
  bar(64,102,165,102,10)
  sprite('headstock',114,82+p*17,75,58,0,.5,1)
  c.save()
  c.beginPath();c.rect(70,46,87,57);c.clip()
  sprite('printcard',114,131-57*slide,82,54)
  c.restore()
}
function playCatch(d,t){
  const {sprite,bar,pin}=d
  const a=sweep(t,0,.28)*(1-sweep(t,.31,.69))
  const s=sweep(t,.23,.55)*(1-sweep(t,.65,1))
  bar(78,109,170,109,6)
  sprite('catpaw',71,38,69,66,-.48*a,.16,.20)
  pin(71,38,5)
  sprite('yarn',132+20*s,82,48,48,20*s/24)
}
function dayBreak(d,t){
  const f=sweep(t,0,.46)*(1-sweep(t,.61,1))
  d.bar(114,99,114,38,6)
  d.sprite('sunface',114,68-13*f,72,74,.16*Math.sin(tau*t))
  d.halo(114,63,54,.57*f)
  for(const k of [-1,1])d.sprite('cloud',114+k*(18+16*f),83+12*f,65,36)
  d.bar(71,108,156,108,7)
  d.pin(114,108,5)
}
function threadFilm(d,t){
  const {sprite,bar,pin}=d, a=ease(t)*tau*2
  for(const y of [44,96])bar(83,y,145,y,4)
  for(const x of [83,145]){
    sprite('spool',x,70,60,60,a)
    pin(x,70,5,a)
  }
}
function liftParcel(d,t){
  const {sprite,bar,pin,dot,metal}=d
  const f=sweep(t,0,.45)*(1-sweep(t,.60,1))
  bar(75,28,145,28,9)
  dot(114,31,13,metal(102,20,128,42))
  bar(114,31,...crank(114,31,10,-18*f/13),4)
  bar(127,31,127,59-18*f,4)
  pin(114,31,5,-18*f/13)
  sprite('crate',127,59-18*f,35,56,0,.5,.05)
}

/* @part souvenirs */
// One reversible gesture per activation. Endpoints coincide, including
// the bearing angles, so repeated presses cannot leave an extra animation.
Object.assign(actions,{
  flourish: ['Reveal',860,['rib','sakura'],openSilk],
  jump:     ['Try again',820,['aka','bowlblue'],gildedJump],
  dewdrop:  ['Refresh',870,['pipe','drop'],pourDrop],
  bound:    ['Next',720,['snowhare','flake'],rabbitJump]
})
function openSilk(d,t){
  const spread=.44+.83*sweep(t,0,.36)*(1-sweep(t,.56,1))
  for(let i=3;i>=0;i--){
    if(i)d.sprite('rib',114,105,33,85,-spread*i/3,.50,.93)
    d.sprite('rib',114,105,33,85,spread*i/3,.50,.93)
  }
  d.sprite('sakura',114,103,34,31,tau*ease(t))
  d.pin(114,103,3)
}
function gildedJump(d,t){
  const p=sweep(t,.05,.9),rise=4*p*(1-p)
  const {c,sprite}=d
  sprite('bowlblue',115,96,118,39)
  sprite('aka',113+19*Math.sin(tau*p),76-rise*36,69,43,.72*Math.sin(tau*p))
  c.save()
  c.beginPath();c.rect(50,96,128,24);c.clip()
  sprite('bowlblue',115,96,118,39)
  c.restore()
}
function pourDrop(d,t){
  const angle=.26-.72*sweep(t,.08,.42)*(1-sweep(t,.53,.93))
  const p=sweep(t,.39,.66)
  const x=120-50*Math.cos(angle),y=72-50*Math.sin(angle)
  d.bar(101,107,120,72,7)
  d.bar(139,107,120,72,7)
  d.bar(87,107,153,107,10)
  const h=1-p+sweep(t,.78,1)
  if(h>0)d.sprite('drop',x,y-18+31*p*(1-sweep(t,.68,.77)),18*h,31*h)
  d.sprite('pipe',120,72,118,24,angle,.56,.5)
  d.pin(120,72,6,angle)
}
function rabbitJump(d,t){
  const p=ease(t),a=tau*p
  const x=114+17*Math.sin(a),y=69+17*Math.cos(a)
  d.bar(80,109,149,109,7)
  d.bar(114,109,114,69,6)
  d.bar(114,69,x,y,5)
  d.sprite('flake',65,41,37,37,-a)
  d.sprite('snowhare',x,y,77,61,-.24*Math.sin(a))
  d.pin(114,69,4,a)
}

/* @part button */
// Momentary actions. The host application owns the actual action and its result.
function buttonFiles(scene, theme) {
  const prefix=theme==='gold' ? '' : theme+'-'
  if(Object.hasOwn(actions,scene)){
    const names={plate:prefix+'plate'}
    if(scene!=='seal')names.screw=prefix+'screw'
    for(const key of actions[scene][2])names[key]='mini-'+key
    return names
  }
  if(scene==='press')return {plate:prefix+'plate',stud:theme==='gold'?'stud':theme+'-wood'}
  if(scene==='windup')return {plate:prefix+'plate',screw:prefix+'screw',cog18:theme+'-cog18',cog12:theme+'-cog12'}
  return scene==='letter'
    ? { plate:prefix+'plate', letter:'letter', screw:prefix+'screw' }
    : { plate:prefix+'plate', lens:prefix+'lens' }
}
function shutter(draw, t) {
  const { c,sprite,dot,metal,halo }=draw
  const close=sweep(t,0,.34)*(1-sweep(t,.43,.91))
  sprite('lens',114,70,119,119,.18*close)
  c.save()
  c.translate(114,70)
  // The overlapping blades share a cam ring. Their leading edges bound an octagon.
  const radius=26.6, opening=radius*(1-close)
  c.beginPath()
  c.arc(0,0,radius,0,tau)
  c.clip()
  c.rotate(close*.5)
  for(let j=0;j<8;j++){
    c.rotate(tau/8)
    c.fillStyle=metal(opening,-22,opening+13,19,['#877452','#3d414a','#12131a'])
    c.strokeStyle='#0f1018'
    c.lineWidth=1
    c.beginPath()
    c.moveTo(opening,-opening*.415)
    c.lineTo(opening,41)
    c.lineTo(opening+41,41)
    c.lineTo(opening+41,-opening*.415-41)
    c.closePath()
    c.fill()
    c.stroke()
  }
  c.restore()
  const glint=Math.exp(-(((t-.51)/.092)**2))
  if(glint>.001){
    halo(114,70,82,glint*.86,'190,226,255')
    dot(114,70,18*glint,'rgba(255,255,255,'+glint*.65+')')
  }
}
function post(draw,t) {
  const {c,bar,pin,sprite,halo}=draw
  const feed=sweep(t,.04,.55)
  const refill=sweep(t,.57,1)
  const x=119
  c.save()
  c.beginPath()
  c.rect(41,30,162,66)
  c.clip()
  sprite('letter',x,63+feed*76,95,60,-.045*(1-feed))
  if(refill) sprite('letter',x,63-(1-refill)*78,95,60,-.045*refill)
  c.restore()
  bar(x-57,96,x+57,96,13,['#271003','#604329','#0e0b0a'])
  bar(x-56,95,x+56,95,8)
  pin(x-54,95,7,feed*tau)
  pin(x+54,95,7,-feed*tau)
  halo(x,97,35,Math.sin(feed*Math.PI)*.48)
}
class KarakuriButton extends HTMLElement {
  static observedAttributes=['label','theme','scene','disabled']
  constructor(){
    super()
    this.attachShadow({mode:'open'}).innerHTML=`<style>
      :host{display:inline-block;min-width:0;vertical-align:middle;width:min(260px,100%);max-width:100%;container-type:inline-size}
      :host([hidden]){display:none}
      button{position:relative;display:block;width:100%;aspect-ratio:640/140;min-height:44px;
        color:var(--karakuri-ink,#fff6db);padding:0;margin:0;border:0;background:transparent;
        border-radius:18px;cursor:pointer;touch-action:manipulation;font:inherit;
        transition:transform .19s ease;user-select:none}
      canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      span{position:absolute;inset:0 9% 0 30%;display:block;top:50%;bottom:auto;
        transform:translateY(-50%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        font-size:clamp(12px,6cqw,26px);font-weight:700;line-height:1.4;letter-spacing:.05em}
      button:active:enabled{transform:translateY(2px) scale(.978);transition-duration:.06s}
      button:focus-visible{outline:3px solid #218ab8;outline-offset:3px}
      button:disabled{opacity:.55;cursor:not-allowed}
      :host(:not([data-ready])) button{background:#21212a}
      :host(:not([data-ready])) span{left:9%}
      @media(prefers-reduced-motion:reduce){button{transition:none}button:active:enabled{transform:none}}
      @media(forced-colors:active){canvas{display:none}button{border:1px solid ButtonText}span{left:9%}}
    </style><button type="button" part="control"><canvas width="640" height="140" aria-hidden="true"></canvas><span part="label"></span></button>`
    this.control=this.shadowRoot.querySelector('button')
    this.caption=this.shadowRoot.querySelector('span')
    this.c=this.shadowRoot.querySelector('canvas').getContext('2d')
    this.c.imageSmoothingQuality='high'
    this.version=0
    this.control.addEventListener('click',()=>this.perform())
  }
  connectedCallback(){
    upgrade(this,['disabled'])
    this.sync()
    this.prepare()
  }
  disconnectedCallback(){
    this.version++
    cancelAnimationFrame(this.frame)
  }
  get disabled(){return this.hasAttribute('disabled')}
  set disabled(on){this.toggleAttribute('disabled',!!on)}
  focus(options){this.control.focus(options)}
  click(){this.control.click()}
  attributeChangedCallback(name,old,next){
    if(!this.isConnected||old===next)return
    this.sync()
    if(name==='theme'||name==='scene')this.prepare()
  }
  sync(){
    this.control.disabled=this.disabled
    const labels={letter:'Send',press:'Confirm',windup:'Start'}
    const id=this.getAttribute('scene')
    this.caption.textContent=this.getAttribute('label')||(Object.hasOwn(actions,id)&&actions[id][0])||(Object.hasOwn(labels,this.getAttribute('scene'))?labels[this.getAttribute('scene')]:'Capture')
  }
  async prepare(){
    const version=++this.version
    cancelAnimationFrame(this.frame)
    const theme=finish(this)
    const name=this.getAttribute('scene')
    this.scene=Object.hasOwn(actions,name)||['letter','press','windup'].includes(name)?name:'camera'
    const files=buttonFiles(this.scene,theme)
    const images=Object.fromEntries(Object.entries(files).map(([k,n])=>[k,load(n)]))
    this.removeAttribute('data-error')
    this.removeAttribute('data-ready')
    this.draw=null
    this.c.clearRect(0,0,640,140)
    try{
      await Promise.all(Object.values(images).map(img=>img.decode()))
      if(this.version!==version||!this.isConnected)return
      this.draw=painter(this.c,images,theme)
      this.paint(0)
      this.setAttribute('data-ready','')
    }catch{
      if(this.version===version)this.setAttribute('data-error','image')
    }
  }
  perform(){
    if(!this.draw||this.disabled||reduced())return
    cancelAnimationFrame(this.frame)
    const duration=actions[this.scene]?.[1]??(this.scene==='letter'?780:530)
    const start=performance.now()
    const origin=this.turns||0
    const step=now=>{
      const t=reduced()?1:clamp((now-start)/duration)
      if(this.scene==='rewind')this.turns=origin+ease(t)
      this.paint(t)
      if(t<1)this.frame=requestAnimationFrame(step)
    }
    this.frame=requestAnimationFrame(step)
  }
  paint(t){
    this.c.clearRect(0,0,640,140)
    this.draw.sprite('plate',320,70,640,140)
    if(Object.hasOwn(actions,this.scene))actions[this.scene][3](this.draw,t,this.turns)
    else if(this.scene==='press'){
      const depth=Math.sin(Math.PI*sweep(t,0,.85))
      const size=95-14*depth
      this.draw.dot(114,70,49,'#0c0b0a')
      this.draw.halo(114,70,76,.9*depth)
      this.draw.sprite('stud',114,68+5*depth,size,size,0)
    }else if(this.scene==='windup'){
      const scale=.81, angle=tau*ease(t)
      const {gear,pin}=this.draw, right=95+78.75*scale
      gear(18,95,70,angle,scale)
      gear(12,right,70,follower(angle,18,12),scale)
      pin(95,70,8,angle)
      pin(right,70,6,follower(angle,18,12))
    }else if(this.scene==='letter')post(this.draw,t)
    else shutter(this.draw,t)
  }
}
define('karakuri-button',KarakuriButton)

/* @part instrument */
// Shared hardware for compact controls. Components keep native interactive
// descendants and native focus behavior, including form reset and field values.
const instrumentScenes = {
  contact: ['lever','rocker','rotary','pull'],
  check: ['bolt','flag','shutters','semaphore','clasp','porthole'],
  choice: ['bank','selector','signalbox','belt','compass','pistons'],
  compare: ['alloy','foliage','enamel','nocturne'],
  range: ['calipers','bobbin','brackets','thermoscale'],
  slider: ['fader','dial','aperture','jack','crank','telescope'],
  stepper: ['drum','vernier','maltese','abacus','ratchet','stack'],
  disclosure: ['lock','hinge','scrollwork','doors','fan','drawer'],
  tabs: ['rail','keybank','gantry','folders'],
  pager: ['roller','folio','splice','waypoint'],
  rating: ['wheels','gems','filament','rosette','stars','pearls'],
  meter: ['boiler','fulcrum','column','altitude','pulley'],
  counter: ['miles','flaps','punch','needles','studs'],
  select: ['telegraph','shuttle','sign','junction','liftgate'],
  search: ['keys','loupe','radar','typebar'],
  playback: ['reels','record','cylinder','flywheel','metronome'],
  color: ['prism','bulb','vial','kaleido'],
  date: ['calendar','stampdate','weekday','months'],
  time: ['regulator','fliptime','dayarc','timebars']
}
function controlFiles(kind, scene, theme) {
  const names = {
    calipers:[],bobbin:[],brackets:[],thermoscale:[],
    alloy:['gold-cog18','silver-cog18'],foliage:['mini-acer'],enamel:['mini-aka','ruby'],nocturne:['mini-snowhare'],
    clasp:[],porthole:[],compass:['knob'],pistons:[],stars:[],
    pearls:['ruby'],fan:[],drawer:[],crank:[],telescope:[],
    ratchet:[],stack:[],altitude:['mini-zeppelin'],pulley:[],needles:[],
    studs:[],gantry:[],folders:[],splice:[],waypoint:[],
    flywheel:['cog18'],metronome:[],junction:[],liftgate:[],radar:[],
    typebar:[],vial:[],kaleido:[],weekday:[],months:[],
    dayarc:[],timebars:[],
    lever:['ruby','emerald'],rocker:['ruby','emerald'],rotary:['knob'],pull:['emerald'],
    bolt:[],flag:[],bank:[],selector:['knob'],fader:[],dial:['knob'],
    aperture:[],jack:[],maltese:[],abacus:[],shutters:[],semaphore:[],signalbox:['emerald'],belt:[],
    scrollwork:[],doors:[],filament:[],rosette:[],
    drum:[],vernier:[],lock:[],hinge:[],rail:[],keybank:[],roller:[],folio:[],wheels:[],gems:['ruby'],
    boiler:[],fulcrum:[],column:[],miles:[],flaps:[],punch:[],
    telegraph:['knob'],shuttle:[],sign:[],keys:[],loupe:[],
    reels:[],record:[],cylinder:[],prism:[],bulb:[],
    calendar:[],stampdate:[],regulator:[],fliptime:[]
  }
  const files = {screw:theme==='gold'?'screw':theme+'-screw'}
  const id=instrumentScenes[kind].includes(scene)?scene:instrumentScenes[kind][0]
  for(const n of names[id])files[n]=n.startsWith('cog')?theme+'-'+n:n
  files.grain=theme+'-grain'
  if(['alloy','foliage','enamel','nocturne','crank','ratchet','gantry','flywheel','months','pull','flag','fader','vernier','lock','rail','roller','wheels','shuttle','miles','cylinder','stampdate'].includes(id))files.pinion=theme+'-cog12'
  return files
}
const hardwareCSS=`
  :host{display:inline-block;vertical-align:middle;min-width:0;max-width:100%;width:min(var(--size,260px),100%);
    color:var(--karakuri-text,#302722);font:600 15px/1.5 system-ui,sans-serif;letter-spacing:0;direction:ltr}
  :host([hidden]),[hidden]{display:none!important}
  *{box-sizing:border-box}
  :host([disabled]),:host(:disabled){opacity:.52}
  button,input,select,summary{font:inherit;touch-action:manipulation;cursor:pointer}
  button{display:block;padding:0;border:0;background:none;color:inherit}
  button:disabled,input:disabled,select:disabled{cursor:default}
  :is(button,summary,input,select):focus-visible,.target:has(:is(input,select):focus-visible){outline:3px solid #1881bb;outline-offset:4px}
  .face{background:var(--finish);box-shadow:inset 0 1px 1px #ffffff90,inset 0 -2px 2px #15060078,0 2px 0 var(--edge),0 4px 7px #17090332;position:relative}
  .well{background:linear-gradient(#181513,#302c28);color:#fff8e8;box-shadow:inset 0 2px 4px #090706bb,0 1px #fff6}
  .pin{background:var(--screw) center/contain no-repeat;width:11px;height:11px;display:block;flex:none}
  .axle{display:block;position:absolute;inset:0;background:var(--pinion) center/contain no-repeat}
  .knob{background:var(--knob) center/contain no-repeat;display:block;position:absolute;inset:5%;filter:drop-shadow(0 3px 2px #10090077)}
  .led{display:block;background:var(--emerald) center/contain no-repeat;width:14px;height:14px;filter:brightness(.28) saturate(.45)}
  .active .led{filter:brightness(1.2) drop-shadow(0 0 4px #37d957)}
  .cut{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ring{border-radius:50%;position:relative}
  .mono{font:700 13px/1.2 ui-monospace,monospace;letter-spacing:.04em}
  .under{position:absolute;inset:0;z-index:3;width:100%;height:100%;margin:0;opacity:0}
  .metal{background:var(--finish);box-shadow:inset 0 1px 1px #fffc, inset 0 -2px 3px #0006}
  @media(prefers-reduced-motion:reduce){*,*::after,*::before{transition:none!important;animation:none!important}}
  @media(forced-colors:active){.well,.face{outline:1px solid ButtonText}.knob,.led,.pin,.axle{forced-color-adjust:none}}
`
class Instrument extends HTMLElement {
  static formAssociated=true
  static observedAttributes=['scene','theme','label','value','name','checked','disabled','min','max','step','options','open']
  constructor(){
    super()
    this.attachShadow({mode:'open'})
    this.api=this.attachInternals?.()
    this.version=0
  }
  connectedCallback(){
    this.kind=this.localName.slice('karakuri-'.length)
    this.initial??={checked:this.checked, value:this.getAttribute('value')}
    upgrade(this,['min','max','step','value','checked','disabled','open'])
    this.init()
  }
  disconnectedCallback(){
    this.version++
    this.measure?.disconnect()
    this.disposeFace?.()
    this.disposeFace=null
  }
  animatePart(el,keyframes,options,cleanup){
    // CSS already respects reduced motion. Cancel any in-flight Web Animations
    // as well if the visitor changes this preference while a number turns.
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    if(media.matches||!el?.animate){cleanup?.();return}
    const animation=el.animate(keyframes,options)
    const stop=()=>animation.cancel()
    const done=()=>{media.removeEventListener('change',stop);cleanup?.()}
    media.addEventListener('change',stop)
    animation.onfinish=animation.oncancel=done
  }
  rolling(track,distance){
    // The wheel travels on its pitch circle. Lengths are CSS pixels.
    const update=()=>{
      const degrees=distance(track.clientWidth)*360/(Math.PI*track.querySelector('.axle').offsetWidth*63/120)
      if(Number.isFinite(degrees))this.container.style.setProperty('--travel',degrees+'deg')
    }
    update()
    this.measure=new ResizeObserver(update)
    this.measure.observe(track)
  }
  attributeChangedCallback(key,prev,next){
    if(!this.isConnected||prev===next||!this.container)return
    if(key==='scene'||key==='options')this.init()
    else if(key==='theme'){this.finish();this.sync()}
    else this.sync()
  }
  get disabled(){return this.hasAttribute('disabled')}
  set disabled(disabled){this.toggleAttribute('disabled',!!disabled)}
  get inactive(){return this.disabled||this.fieldDisabled}
  get checked(){return this.hasAttribute('checked')}
  set checked(value){this.toggleAttribute('checked',Boolean(value))}
  get value(){return this.getAttribute('value')??'on'}
  set value(next){this.setAttribute('value',String(next))}
  get label(){return this.getAttribute('label')||this.fallback}
  get $(){return s=>this.shadowRoot.querySelector(s)}
  init(){
    this.measure?.disconnect()
    this.disposeFace?.()
    this.disposeFace=null
    const options=instrumentScenes[this.kind],id=this.getAttribute('scene')
    this.scene=options.includes(id)?id:options[0]
    // A custom face reuses the native input, event and form logic of its kind.
    const layout=registry.faces?.[this.scene]?.(this.scene)??this.design()
    const {css,view,label}=layout
    this.drawFace=layout.draw
    this.fallback=label
    this.shadowRoot.innerHTML='<style>'+hardwareCSS+css+'</style><div class="unit '+this.scene+'">'+view+'</div>'
    this.container=this.$('.unit')
    this.bind()
    this.finish()
    this.sync()
  }
  async finish(){
    const index=++this.version
    const theme=finish(this)
    const [edge,main,bright]=palettes[theme]
    const names=controlFiles(this.kind,this.scene,theme)
    const css=this.container.style
    for(const [k,v] of Object.entries(names))css.setProperty('--'+k,'url("'+asset(v)+'")')
    css.setProperty('--edge',edge)
    css.setProperty('--light',bright)
    css.setProperty('--tint',main)
    css.setProperty('--finish','var(--grain) center / cover')
    this.removeAttribute('data-ready')
    this.removeAttribute('data-error')
    try{
      await Promise.all(Object.values(names).map(n=>load(n).decode()))
      if(index===this.version)this.setAttribute('data-ready','')
    }catch{if(index===this.version)this.setAttribute('data-error','image')}
  }
  get focusTarget(){return this.$('input:checked')||this.$('button:enabled,input,select,summary')}
  focus(opts){this.focusTarget?.focus(opts)}
  click(){if(!this.inactive)this.focusTarget?.click()}
  emit(type){this.dispatchEvent(new Event(type,{bubbles:true,composed:true}))}
  commit(){this.emit('input');this.emit('change')}
  sync(){
    const off=!!this.inactive
    this.shadowRoot.querySelectorAll('button,input,select').forEach(el=>el.disabled=off)
    this.container.classList.toggle('active',this.checked)
    const label=this.$('[data-label]')
    if(label)label.textContent=this.label
    this.render()
    this.drawFace?.(this)
    const check=['contact','check','playback'].includes(this.kind)
    const ignored=off||['disclosure','pager','tabs','meter','counter'].includes(this.kind)||(this.kind==='rating'&&!this.value)
    this.api?.setFormValue(ignored?null:check?(this.checked?this.value:null):String(this.value))
  }
  formDisabledCallback(state){this.fieldDisabled=state;if(this.container)this.sync()}
  formResetCallback(){
    this.checked=this.initial.checked
    if(this.initial.value==null)this.removeAttribute('value')
    else this.value=this.initial.value
    if(this.container)this.sync()
  }
}

/* @part fasteners */
// Small mechanical controls share their native keyboard and form semantics
// with the original faces. Decorative parts never intercept the pointer.
function catchPlate(scene){
  const lid=scene==='porthole'
  return {label:'Select',view:`<label class="target"><input type="checkbox" class="under">
    <span class="face" aria-hidden="true"><i class="well">
      ${lid?'<b class="cover metal"><i class="pin"></i></b>':'<b class="claw metal"></b><b class="claw metal"></b>'}
      <b class="tick"></b></i></span><span data-label></span></label>`,css:`
    .target{display:flex;align-items:center;gap:12px;min-height:58px;position:relative;border-radius:14px;text-align:start}
    [data-label]{min-width:0;overflow-wrap:anywhere}
    .face{padding:6px;border-radius:14px;flex:none}
    .well{position:relative;display:block;width:49px;height:44px;overflow:hidden;border-radius:10px}
    .tick{position:absolute;top:12px;left:14px;width:21px;height:12px;border:solid #fff8dc;border-width:0 0 5px 5px;
      transition:opacity .18s,transform .28s;opacity:0;transform:rotate(-45deg) scale(.4);filter:drop-shadow(0 1px 1px #1f1005)}
    .active .tick{opacity:1;transform:rotate(-45deg) scale(1)}
    .active .well{background:#126552}
    .porthole :is(.face,.well,.cover){border-radius:50%}.porthole .well{width:44px}.porthole .tick{left:11px}
    .cover{position:absolute;inset:4px;box-shadow:0 2px 4px #070401, inset 0 0 0 2px #fffc;transition:transform .37s;transform-origin:5px 50%}
    .cover:before{content:"";position:absolute;inset:6px;box-shadow:0 -1px #fff7,inset 0 1px 2px #381900c7;border-radius:50%}
    .pin{position:absolute;top:13px;left:0}
    .active .cover{transform:rotate(-145deg)}
    .claw{position:absolute;top:4px;left:0;border-radius:3px;height:36px;width:12px;transition:transform .32s;transform:translateX(-8px)}
    .claw:before,.claw:after{position:absolute;content:"";left:100%;width:15px;height:6px;background:var(--finish)}
    .claw:before{top:0}.claw:after{bottom:0}
    .claw:nth-child(2){right:0;left:auto;transform:rotate(180deg) translateX(-8px)}
    .claw:nth-child(2):before,.claw:nth-child(2):after{width:10px}
    .active .claw:first-child{transform:translateX(0)}.active .claw:nth-child(2){transform:rotate(180deg)}
    @media(forced-colors:active){.face{forced-color-adjust:none}.active [data-label]{text-decoration:underline}}
  `}
}
function shiftPlate(scene){
  const dial=scene==='compass'
  const art=dial?'<div class="well dialbox" aria-hidden="true"><div class="arc"></div><i class="pointer"><b class="knob"></b></i></div>':''
  const keys=Array.from({length:3},()=>`<label class="target"><input type="radio" class="under" name="shift">
    <span class="cut"></span>${dial?'':'<i class="well tube" aria-hidden="true"><b class="ram metal"></b></i>'}</label>`).join('')
  return {label:'Mode',view:`<div role="radiogroup" class="face">${art}<div class="well bank">${keys}</div></div>`,css:`
    :host{--size:282px}.face{padding:8px;border-radius:18px}
    .bank{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-radius:11px}
    .target{min-height:46px;position:relative;border-radius:10px;display:flex;align-items:center;flex-direction:column;justify-content:center;
      gap:6px;padding:5px 2px;text-align:center;transition:background-color .2s}
    .cut{max-width:100%;font-size:14px;line-height:1.7}
    .target:has(:checked){color:#fffeda;background:#185d54;box-shadow:inset 0 2px 4px #0008}
    .target:has(:checked) .cut{text-decoration:underline;text-underline-offset:4px}
    .dialbox{margin-bottom:6px;border-radius:11px;position:relative;height:76px;overflow:hidden}
    .arc{position:absolute;top:9px;width:120px;height:120px;left:50%;margin-left:-60px;border-radius:50%;
      background:repeating-conic-gradient(from -56deg,#ffeeca 0deg 1.5deg,transparent 1.6deg 11deg);
      mask:radial-gradient(transparent 62%,#000 63%)}
    .pointer{display:block;position:absolute;bottom:7px;left:50%;height:50px;width:4px;margin-left:-2px;background:#f89d55;
      transform-origin:center bottom;transform:rotate(var(--angle));border-radius:4px;transition:transform .38s cubic-bezier(.23,.8,.38,1)}
    .knob{width:35px;height:35px;inset:auto auto -17px -16px}
    .tube{position:relative;display:block;order:-1;width:32px;height:39px;border-radius:6px;overflow:hidden;background:linear-gradient(90deg,#090503,#4b4138,#090503)}
    .ram{position:absolute;left:10px;top:8px;bottom:-4px;width:12px;transition:transform .29s cubic-bezier(.3,.75,.24,1)}
    .ram:before{content:"";position:absolute;height:12px;width:28px;left:-8px;top:-5px;background:var(--finish);border-radius:5px;box-shadow:0 2px 2px #150906,inset 0 1px 1px white}
    .target:has(:checked) .ram{transform:translateY(20px)}
    @media(forced-colors:active){.dialbox,.tube{forced-color-adjust:none}.target:has(:checked){outline:2px solid Highlight}}
  `}
}

function scorePlate(scene){
  const jewel=scene==='pearls'
  const cells=Array.from({length:5},(_,i)=>`<label class="target">
    <input class="under" type="radio" name="score" value="${i+1}">
    <i aria-hidden="true" class="stand"><b></b></i></label>`).join('')
  return {label:'Rating',view:`<div class="face"><div class="well" role="radiogroup">${cells}</div></div>
    <span class="read"><span data-label></span><output aria-hidden="true"></output></span>`,css:`
    :host{--size:288px}.face{padding:8px;border-radius:17px}
    .well{border-radius:10px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:4px 0}
    .target{display:grid;place-items:center;position:relative;min-height:51px;min-width:0;border-radius:6px}
    .stand{position:relative;display:grid;place-items:center;width:min(40px,90%);perspective:85px}
    .stand:before{content:"";background:var(--finish);position:absolute;border-radius:3px;box-shadow:0 2px 1px #10080090}
    .stand b{display:block;position:relative;transition:transform .44s ease,filter .35s ease;filter:saturate(0) brightness(.53)}
    .lit b{filter:none}
    ${jewel?`.stand{height:53px}.stand:before{width:5px;top:1px;bottom:1px}
    .stand b{width:min(26px,100%);aspect-ratio:1;background:var(--ruby) center/contain no-repeat;transform:translateY(12px) rotate(135deg)}
    .lit b{transform:translateY(-12px) rotate(0deg)}`:`
    .stand:before{width:100%;height:4px}.stand b{width:97%;aspect-ratio:1;background:linear-gradient(135deg,#efaa28,#fff1a0 45%,#b95b0c 70%,#ffdd63);
      clip-path:polygon(50% 0,65% 33%,100% 37%,74% 62%,82% 98%,50% 80%,18% 98%,26% 62%,0 37%,35% 33%)}
    .lit b{transform:rotateY(180deg)}`}
    .read{display:flex;justify-content:space-between;align-items:center;gap:9px;padding:10px 3px 0}
    [data-label]{min-width:0;overflow-wrap:anywhere}output{white-space:nowrap;font-variant-numeric:tabular-nums}
    @media(forced-colors:active){.stand{forced-color-adjust:none}.lit{outline:2px solid Highlight}}
  `}
}
function hingedPanel(scene){
  const fan=scene==='fan'
  const icon=fan?'<i class="leaf metal"></i>'.repeat(7)+'<b class="pin"></b>':
    '<i class="box metal"><b class="pull"></b></i><i class="box metal"><b class="pull"></b></i>'
  return {label:'Details',view:`<div class="face">
    <button type="button" aria-controls="panel" class="well" part="control">
      <span class="device" aria-hidden="true">${icon}</span><span data-label></span><i class="more" aria-hidden="true"></i>
    </button><div id="panel" hidden part="panel"><slot></slot></div></div>`,css:`
    :host{--size:315px}.face{padding:7px;border-radius:16px}
    button{display:flex;gap:14px;align-items:center;text-align:left;width:100%;padding:10px 15px;min-height:56px;border-radius:11px}
    [data-label]{flex:1;min-width:0;overflow-wrap:anywhere}.device{position:relative;flex:none;width:49px;height:36px}
    .more{width:15px;height:2px;border-radius:2px;background:currentColor;flex:none}
    .more:after{content:"";display:block;width:100%;height:100%;background:currentColor;transform:rotate(90deg);transition:transform .25s}
    [aria-expanded=true] .more:after{transform:none}
    .leaf{height:29px;width:8px;position:absolute;left:20px;bottom:4px;border-radius:3px 3px 6px 6px;transform-origin:50% 90%;
      transform:rotate(calc(var(--leaf) * 3deg));transition:transform .41s cubic-bezier(.2,.75,.22,1)}
    .leaf:before{content:"";background:#7a231d;position:absolute;inset:5px 0 19px}
    ${Array.from({length:7},(_,i)=>`.leaf:nth-child(${i+1}){--leaf:${i-3}}`).join('')}
    [aria-expanded=true] .leaf{transform:rotate(calc(var(--leaf) * 16deg))}
    .device .pin{position:absolute;left:19px;bottom:1px}
    .drawer .device{width:40px;border-radius:4px;box-shadow:inset 0 0 0 2px #aa8b58;background:#160f0b;perspective:90px}
    .box{position:absolute;inset:3px 3px auto;height:14px;display:grid;place-items:center;border-radius:2px;transition:transform .31s}
    .box+.box{top:19px}.pull{width:15px;height:4px;border-radius:4px;background:linear-gradient(#42240c,#fceed0,#493223);box-shadow:0 1px 2px #150900}
    [aria-expanded=true] .box+.box{transform:translateZ(13px) translateY(2px) rotateX(-9deg)}
    #panel{margin-top:7px;border-radius:9px;background:#fff9ed;color:#30241a;padding:16px;text-align:left;
      font:400 14px/1.75 system-ui,sans-serif;overflow-wrap:anywhere}
    @media(forced-colors:active){.device{forced-color-adjust:none}}
  `}
}
Object.assign(registry.faces??={},{
  clasp:catchPlate,porthole:catchPlate,compass:shiftPlate,pistons:shiftPlate,
  stars:scorePlate,pearls:scorePlate,fan:hingedPanel,drawer:hingedPanel
})

/* @part gauges */
// The piston pin travels on a fixed circle. Solve the crosshead position
// analytically so its connecting rod has the same length across the stroke.
function pistonPosition(p){
  const a=Math.PI*(1+p)
  const [x,y]=crank(51,49,25,a)
  const u=x+Math.sqrt(89**2-(49-y)**2)
  return {x,y,u,a,tilt:Math.atan2(49-y,u-x)}
}
function travelFace(scene){
  const pump=scene==='crank'
  const drawing=pump?`<div class="bore"><i class="piston metal"><b class="pin"></b></i></div>
    <i class="wheel"><i class="axle"></i><i class="pin"></i></i>
    <i class="rod metal"><b class="pin"></b><b class="pin"></b></i>`:`
    <i class="extension small metal"><b class="glass"></b></i>
    <i class="extension middle metal"></i><i class="extension outer metal"></i>
    <i class="eyepiece"></i><i class="collar metal"><b class="pin"></b></i>`
  return {label:pump?'Travel':'Length',view:`<div class="case face">
    <div class="well box" aria-hidden="true"><div class="mechanism">${drawing}</div></div>
    <label class="target well"><b class="rule" aria-hidden="true"><i class="thumb metal"><b class="pin"></b></i></b>
      <input class="under" type="range"></label>
    </div><div class="read"><span data-label></span><output aria-hidden="true"></output></div>`,css:`
    :host{--size:266px}.case{padding:9px;border-radius:19px}.box{display:grid;place-items:center;overflow:hidden;border-radius:12px;
      background:radial-gradient(ellipse at 37% 20%,#3a4244,#11171d)}
    .mechanism{position:relative;width:min(216px,100%);aspect-ratio:216/98;container-type:inline-size}
    .target{display:block;height:44px;position:relative;border-radius:24px;margin-top:7px}
    .rule{position:absolute;top:21px;left:20px;right:20px;height:4px;background:linear-gradient(to right,var(--light) var(--at),#090807 var(--at));border-radius:4px}
    .rule:before{content:"";position:absolute;bottom:9px;left:0;width:100%;height:4px;background:repeating-linear-gradient(90deg,#fff9 0 1px,transparent 1px 5%)}
    .thumb{position:absolute;top:2px;left:var(--at);width:30px;height:30px;border-radius:50%;transform:translate(-50%,-50%);
      border:1px solid #fffb;display:grid;place-items:center}
    .under{inset-inline:12px;width:calc(100% - 24px);cursor:ew-resize;touch-action:pan-y}
    .read{display:flex;justify-content:space-between;gap:10px;padding:10px 4px 0}
    .read>*{min-width:0;overflow-wrap:anywhere}output{font-variant-numeric:tabular-nums}
    .wheel{position:absolute;display:grid;place-items:center;left:23.611%;top:50%;width:70%;aspect-ratio:1;
      transform:translate(-50%,-50%) rotate(var(--phase))}
    .bore{position:absolute;width:43%;height:46%;left:47%;top:27%;background:#110c08a6;
      border-block:6px solid #aa926c;box-shadow:0 1px #fff9,inset 0 2px 4px #0006}
    .piston{height:33%;position:absolute;top:33.5%;width:17%;left:var(--end);display:grid;place-items:center;
      border-radius:3px;transform:translateX(-50%);outline:1px solid #331e0a}
    .piston:after{content:"";position:absolute;left:64%;width:90%;top:-78%;bottom:-78%;background:var(--finish);
      box-shadow:0 0 0 1px #0009;border-radius:2px}
    .rod{position:absolute;height:9%;width:41.2037%;left:var(--x);top:var(--y);transform-origin:0 50%;transform:translateY(-50%) rotate(var(--tilt))}
    .rod .pin{position:absolute;top:50%;width:6cqw;height:6cqw;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 1px var(--edge)}
    .rod .pin:last-child{left:100%}.rod .pin:first-child{left:0}
    .extension,.eyepiece,.collar{position:absolute;top:50%;border-radius:4px;transform:translateY(-50%);box-shadow:0 2px 3px #090807}
    .extension:before,.collar:before{content:"";position:absolute;inset:0;border-radius:inherit;
      background:linear-gradient(#140c0770,#fff6 19%,transparent 40%,#11080387 84%,#fffa)}
    .extension:after{content:"";position:absolute;inset:0 4px 0 auto;width:3px;border-inline:1px solid #2e11048c}
    .small{width:26%;height:23%;left:calc(26% + 40% * var(--fraction))}
    .middle{width:31%;height:30%;left:calc(21% + 20% * min(1,2 * var(--fraction)))}
    .outer{width:35%;height:39%;left:12%}.eyepiece{width:6%;left:7%;height:27%;background:linear-gradient(#090706,#a89c82,#1d1714)}
    .collar{width:6%;left:22%;height:52%;display:grid;place-items:center}
    .glass{position:absolute;right:-5px;height:128%;width:16%;top:-14%;border-radius:40% 90% 90% 40%;
      background:radial-gradient(ellipse at 65% 27%,#fff,#79dad6 23%,#126172 49%,#131b27 80%);border:2px solid var(--tint)}
    @media(forced-colors:active){.target,.box{forced-color-adjust:none}}
  `,draw(host){
    if(!pump)return
    const {x,y,u,a,tilt}=pistonPosition(host.fraction)
    const style=host.container.style
    style.setProperty('--x',x/216*100+'%')
    style.setProperty('--y',y/98*100+'%')
    style.setProperty('--end',(u/216-.47)/.43*100+'%')
    style.setProperty('--phase',a+'rad')
    style.setProperty('--tilt',tilt+'rad')
  }}
}

function incrementFace(scene){
  const wheel=scene==='ratchet'
  const mechanism=wheel?
    '<i class="ratchet-wheel"><b class="axle"></b><b class="pin"></b></i><i class="dog metal"><b class="pin"></b></i>':
    '<i class="spindle metal"></i>'+Array.from({length:9},(_,i)=>`<i class="disc metal" style="--step:${i}"></i>`).join('')
  return {label:'Count',view:`<span data-label></span><div class="face">
    <div class="diagram well" aria-hidden="true">${mechanism}</div>
    <div class="controls"><div class="well counter" role="status" aria-atomic="true"><span class="number"></span></div>
    <button class="well" type="button">−</button><button class="well" type="button">+</button></div></div>`,css:`
    :host{--size:251px}.face{display:grid;grid-template-columns:43% minmax(0,1fr);gap:8px;border-radius:17px;padding:9px}
    [data-label]{display:block;margin-bottom:8px;text-align:center;overflow-wrap:anywhere}
    .diagram{position:relative;overflow:hidden;border-radius:10px}
    .controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
    button{min-height:44px;border-radius:9px;font-size:24px;line-height:1}
    button:active:enabled{transform:translateY(2px)}button:disabled{opacity:.55}
    .counter{grid-column:1/-1;display:grid;place-items:center;overflow:hidden;height:45px;border-radius:9px}
    .number{font:700 23px/1.2 ui-monospace,monospace;letter-spacing:.04em}
    .ratchet-wheel{position:absolute;width:116px;height:116px;top:50%;left:50%;
      display:grid;place-items:center;transform:translate(-50%,-50%) rotate(var(--turn));transition:transform .27s ease-in-out}
    .dog{position:absolute;width:40px;height:8px;top:9px;left:calc(50% - 34px);transform-origin:4px 50%;
      border-radius:6px;transform:rotate(10deg)}
    .dog:after{position:absolute;content:"";inset:7px 0 -5px auto;width:10px;background:var(--finish);clip-path:polygon(0 0,100% 0,90% 100%)}
    .dog .pin{position:absolute;top:-2px;left:-2px}
    .spindle{position:absolute;top:8px;bottom:7px;left:50%;width:7px;margin-left:-3.5px;border-radius:6px}
    .disc{position:absolute;bottom:7px;left:18%;width:64%;height:12px;outline:1px solid #251309cf;
      border-radius:50%;transition:transform .28s,opacity .2s;transform:translateY(-98px);opacity:0}
    .disc.seated{opacity:1;transform:translateY(calc(var(--step) * -8px))}
    .disc:before{content:"";position:absolute;inset:0 0 36%;border-radius:50%;background:#fff2cf36;border-bottom:1px solid #45220a9c}
    @media(forced-colors:active){.diagram{forced-color-adjust:none}}
  `,draw(host){
    if(wheel){
      if(host.lastTurn!==undefined&&host.lastTurn!==host.value){
        const pawl=host.$('.dog')
        pawl.getAnimations?.().forEach(a=>a.cancel())
        host.animatePart(pawl,[{transform:'rotate(10deg)'},{transform:'rotate(-5deg)'},{transform:'rotate(10deg)'}],
          {duration:270,easing:'ease-in-out'})
      }
      host.lastTurn=host.value
    }else{
      const n=Math.floor(Math.abs(host.value))%10
      host.shadowRoot.querySelectorAll('.disc').forEach((el,i)=>el.classList.toggle('seated',i<n))
    }
  }}
}

function liftMeter(scene){
  const flying=scene==='altitude'
  const tool=flying?'<i class="craft"></i><i class="scale"></i>':
    '<i class="cord"></i><i class="wheel metal"><b class="pin"></b></i><i class="weight metal"></i><i class="weight metal"></i>'
  return {label:'Level',view:`<div class="well" role="meter"><div class="diagram" aria-hidden="true">${tool}</div>
    <div class="read"><span class="cut" data-label></span><span class="val cut"></span></div></div>`,css:`
    :host{--size:231px}.face{padding:9px;border-radius:21px}
    .well{border-radius:12px;overflow:hidden}.diagram{height:131px;position:relative;margin:auto;width:min(164px,100%)}
    .read{display:flex;gap:10px;justify-content:space-between;align-items:center;padding:12px;border-top:1px solid #f3c27b50}
    .val{font:700 17px/1.3 ui-monospace,monospace;font-variant-numeric:tabular-nums;flex:none;max-width:65%}
    .altitude .well{background:linear-gradient(#111927,#2a5264 78%,#0e2027 78%)}
    .craft{position:absolute;width:84px;height:59px;top:66px;left:calc(50% - 54px);background:var(--mini-zeppelin) center/contain no-repeat;
      transform:translateY(calc(-61px * var(--pos)));transition:transform .38s}
    .scale{position:absolute;top:34px;left:calc(50% + 42px);height:62px;width:15px;border-left:1px solid #f6e7c7;
      background:repeating-linear-gradient(#e7d9c5 0 1px,transparent 1px 6.1px)}
    .scale:after{content:"";position:absolute;top:calc(100% - var(--at));left:-9px;width:27px;height:3px;background:#ffb356;border-radius:1px;transition:top .38s}
    .cord{position:absolute;border:3px solid #ead6ac;border-bottom:0;inset:8px auto auto 50%;
      transform:translateX(-50%);width:46px;height:25px;border-radius:24px 24px 0 0}
    .wheel{position:absolute;left:50%;top:31px;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;
      transform:translate(-50%,-50%) rotate(calc(var(--pos) * 152.78deg));transition:transform .4s}
    .wheel:before{content:"";position:absolute;inset:4px;border-radius:50%;background:repeating-conic-gradient(#160b0499 0 50deg,transparent 50deg 90deg)}
    .pin{position:relative}
    .weight{position:absolute;width:27px;height:21px;left:calc(50% - 35px);top:103px;border-radius:4px;
      transform:translateY(calc(var(--pos) * -57px));transition:transform .4s}
    .weight:before{content:"";position:absolute;left:12px;width:3px;height:calc(73px - var(--pos) * 57px);bottom:100%;background:#ead6ac;transition:height .4s}
    .weight:after{content:"";position:absolute;inset:5px;background:#2e190e77;border-radius:2px}
    .weight:last-child{left:calc(50% + 8px);top:46px;transform:translateY(calc(var(--pos) * 57px))}
    .weight:last-child:before{height:calc(16px + var(--pos) * 57px)}
    @media(forced-colors:active){.diagram{forced-color-adjust:none}}
  `}
}

// Read digits from the same normalised value as the accessible output.
// Fractions and out-of-range values keep the plain numeric fallback.
function registerFace(scene){
  const dials=scene==='needles'
  const banks=Array.from({length:5},()=>dials?
    '<i class="scale"><b class="pointer"></b></i>':'<i class="pins">'+'<b></b>'.repeat(9)+'</i>').join('')
  return {label:'Count',view:`<div class="well"><div aria-hidden="true" class="banks">${banks}</div>
    <output></output><span class="caption cut" data-label></span></div>`,css:`
    :host{--size:275px}.face{padding:9px;border-radius:17px}
    .well{border-radius:10px;padding:13px 11px 8px;text-align:center;overflow:hidden}
    .banks,.wheels{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:center;gap:5px}
    .banks{margin-bottom:7px}.caption{font-size:13px;margin-top:7px}
    .window{display:block;height:33px;overflow:hidden;position:relative;border-radius:4px;box-shadow:inset 0 1px 4px #0008,0 1px #fff3}
    .number{position:absolute;inset:0;display:grid;place-items:center;font:700 22px/1.1 ui-monospace,monospace;
      background:linear-gradient(#bbae92,#fff4d9 43%,#e1d3ad 73%,#ac9f84);color:#27170d}
    .text{font:700 21px/1.45 ui-monospace,monospace;overflow-wrap:anywhere}
    .scale{display:grid;place-items:center;width:94%;max-width:39px;aspect-ratio:1;border-radius:50%;position:relative;
      background:#171817;box-shadow:0 0 0 2px var(--tint),0 2px 1px 2px #080604;justify-self:center}
    .scale:before{content:"";position:absolute;inset:1px;border-radius:50%;background:repeating-conic-gradient(from -3deg,#eee4d0 0deg 6deg,transparent 6deg 36deg);mask:radial-gradient(transparent 47%,black 49%)}
    .pointer{position:absolute;top:7%;width:2px;height:43%;background:#ff9e63;transform-origin:bottom;
      transform:rotate(var(--phase));transition:transform .35s}
    .pointer:before{content:"";display:block;width:6px;height:6px;border-radius:50%;background:var(--light);position:absolute;bottom:-3px;left:-2px}
    .pins{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;padding:3px}
    .pins b{justify-self:center;width:100%;max-width:8px;aspect-ratio:1;border-radius:50%;background:var(--finish);
      transition:transform .24s,filter .24s;filter:brightness(.33);transform:scale(.73)}
    .pins .up{filter:brightness(1.27);transform:scale(1);box-shadow:0 1px 2px #0a0400,inset 0 1px #fffa}
    @media(forced-colors:active){.banks{forced-color-adjust:none}.number{color:CanvasText}}
  `,draw(host){
    const active=host.$('output').className==='wheels'
    host.$('.banks').hidden=!active
    if(!active)return
    const digits=String(host.value).padStart(5,'0')
    for(const [i,bank] of [...host.$('.banks').children].entries()){
      const digit=Number(digits[i])
      if(dials){
        const previous=Number(bank.dataset.angle??digit)
        const offset=((digit-previous)%10+15)%10-5
        bank.dataset.angle=previous+offset
        bank.style.setProperty('--phase',(previous+offset)*36+'deg')
      }else{
        [...bank.children].forEach((part,k)=>part.classList.toggle('up',k<digit))
      }
    }
  }}
}
Object.assign(registry.faces??={},{
  crank:travelFace,telescope:travelFace,ratchet:incrementFace,stack:incrementFace,
  altitude:liftMeter,pulley:liftMeter,needles:registerFace,studs:registerFace
})

/* @part stationery */
// Keep platform text, validity, labels, IME handling and picker dialogs.
// The mechanical readout is decorative and excluded from the accessible name.
function stationSelector(scene){
  const junction=scene==='junction'
  const art='<i class="notch"></i>'+(junction?
    '<i class="entry"></i><i class="branch"></i><i class="branch upper"></i><i class="branch lower"></i><b class="tongue metal"><i class="pin"></i></b>':
    '<i class="rails"></i><b class="floor mono"></b>')
  return {art,label:'Choose',style:`
    .junction .notch{border-radius:12px}
    .entry,.branch{position:absolute;top:21px;left:4px;width:14px;height:7px;border-block:2px solid #c5af85}
    .branch{left:35px;width:9px}.upper{top:9px;left:32px;transform:rotate(-31deg)}.lower{top:33px;left:32px;transform:rotate(31deg)}
    .tongue{position:absolute;left:13px;top:21px;width:23px;height:7px;border-radius:4px;transform-origin:3px 50%;
      transform:rotate(var(--route));transition:transform .32s}
    .tongue .pin{position:absolute;top:-2px;left:-2px}
    .liftgate .notch{border-radius:9px}
    .rails{position:absolute;inset:4px 6px;border-inline:3px solid #ac9166;background:repeating-linear-gradient(#d7c9a8aa 0 1px,transparent 1px 5px)}
    .floor{position:absolute;height:21px;width:27px;top:4px;left:10.5px;display:grid;place-items:center;
      background:linear-gradient(#fff5d0,#c8a67a);color:#25190c;border-radius:4px;box-shadow:0 2px 3px #100805;
      transform:translateY(var(--travel));transition:transform .32s;letter-spacing:0}
  `,update(n){
    const f=this.choices.length===1 ? .5 : n/(this.choices.length-1)
    this.container.style.setProperty('--route',((f-.5)*62)+'deg')
    this.container.style.setProperty('--travel',(19*f)+'px')
    if(!junction){
      const plate=this.$('.floor')
      plate.textContent=String(n+1)
      plate.style.fontSize=Math.min(14,33/plate.textContent.length)+'px'
    }
  }}
}
function stationSearch(scene){
  const radar=scene==='radar'
  const art=radar?
    '<i class="notch"></i><i class="grid"></i><i class="scan"></i><i class="blip"></i>':
    '<i class="notch"></i><i class="paper"></i><i class="roller metal"></i><i class="striker metal"><b class="pin"></b></i>'
  return {art,label:'Search',style:`
    .radar :is(.grid,.scan){position:absolute;inset:3px;border-radius:50%}
    .radar .grid{background:linear-gradient(transparent 49%,#86dcc860 50%,transparent 52%),
      linear-gradient(90deg,transparent 49%,#86dcc860 50%,transparent 52%),
      repeating-radial-gradient(#133a32 0 5px,#659487 6px,#11372e 7px 9px)}
    .scan{background:conic-gradient(from 65deg,transparent 0 270deg,#95fad493 357deg,#ccffdd 358deg)}
    .blip{position:absolute;left:31px;top:14px;width:4px;height:4px;border-radius:50%;background:#e3ffb8;box-shadow:0 0 6px #98ffc6}
    .typebar .notch{border-radius:10px}
    .paper{position:absolute;top:5px;left:11px;right:11px;height:24px;background:#faeac0;overflow:hidden;border-radius:2px}
    .paper:after{content:"";position:absolute;inset:3px;background:repeating-linear-gradient(#75573a 0 1px,transparent 1px 5px)}
    .roller{display:block;position:absolute;left:5px;right:5px;height:7px;top:25px;border-radius:4px}
    .striker{position:absolute;bottom:7px;left:11px;height:4px;width:23px;transform-origin:3px 50%;border-radius:3px}
    .striker:before{content:"";position:absolute;right:0;top:-2px;width:8px;height:8px;border-radius:2px;background:var(--finish)}
    .striker .pin{position:absolute;top:-3px;left:-2px}
  `,update(value,old){
    if(old===undefined||old===value)return
    if(radar){
      this.pulse(this.$('.scan'),[{transform:'rotate(-1turn)'},{transform:'rotate(0)'}],560)
    }else{
      this.pulse(this.$('.striker'),[{transform:'none'},{transform:'rotate(-56deg)'},{transform:'none'}],240)
      this.pulse(this.$('.paper'),[{transform:'translateY(4px)'},{transform:'none'}],260)
    }
  }}
}

function stationPigment(scene){
  const sample=scene==='vial'
  const art='<i class="notch"></i>'+(sample?
    '<b class="flask"><i class="ink"></i></b><i class="neck metal"></i>':
    '<i class="roundel"><i class="glass"></i></i><i class="pin"></i>')
  return {art,label:'Pick a colour',style:`
    input{position:absolute;inset:0;opacity:0;height:100%;z-index:4}
    .read{display:flex;align-items:center;justify-content:space-between;gap:7px;padding:7px 10px;flex-wrap:wrap}
    .caption{font-size:13px;padding:0;overflow-wrap:anywhere;white-space:normal}
    .code{display:inline-flex;align-items:center;gap:7px;color:#fff9ea}
    .code:before{content:"";display:block;width:16px;height:16px;border-radius:4px;background:var(--ink);border:1px solid #fffa}
    .vial .notch{border-radius:12px}
    .flask{position:absolute;top:13px;left:10px;width:28px;height:30px;border-radius:9px 9px 7px 7px;overflow:hidden;
      background:#c0e3e746;border:1px solid #fff9d9ce}
    .ink{position:absolute;top:8px;bottom:-7px;left:-7px;right:-7px;border-top:1px solid #fff7fbd6;background:var(--ink)}
    .flask:after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(95deg,#fff0,#fffc 18%,#fff0 30%,transparent 70%,#100d13a6)}
    .neck{position:absolute;top:6px;left:16px;width:16px;height:11px;border-radius:3px}
    .roundel,.glass{position:absolute;inset:4px;border-radius:50%;background:var(--ink);border:1px solid #fff8ca}
    .glass{inset:0;border:none;background:repeating-conic-gradient(#fff5,#fff0 20deg,#0005 42deg,#f9d897 44deg 45deg);
      box-shadow:inset 1px 2px 5px #fff9,inset -3px -4px 7px #2018008c;transform:rotate(var(--glass-angle,0deg));transition:transform .38s}
    .roundel:after{content:"";position:absolute;inset:8px;transform:rotate(45deg);border:1px solid #fffcba9e}
    .pin{position:absolute;left:19px;top:19px}
  `,update(value,old){
    this.update(value,old)
    if(!old||value===old)return
    if(sample)this.pulse(this.$('.ink'),['-15deg','9deg','-4deg','0deg'].map(a=>({transform:'rotate('+a+')'})),445)
    else{
      this.glassSteps=(this.glassSteps||0)+1
      this.container.style.setProperty('--glass-angle',this.glassSteps*45+'deg')
    }
  }}
}

function stationDate(scene){
  const week=scene==='weekday'
  const art='<span class="notch"></span>'+(week?
    '<span class="days">'+'<i></i>'.repeat(7)+'</span>':'<b class="axle"></b><i class="index"></i>')+
    '<b class="window"></b>'
  return {art,label:'Date',style:`
    .days{position:absolute;inset:4px;border-radius:50%;transform:rotate(var(--turn));transition:transform .44s}
    .days i{position:absolute;top:0;left:17px;width:6px;height:6px;transform-origin:3px 20px;background:var(--finish);border-radius:50%}
    ${Array.from({length:7},(_,i)=>`.days i:nth-child(${i+1}){transform:rotate(${360*i/7}deg)}`).join('')}
    .days i:first-child{background:#ff9662;box-shadow:0 0 4px #ff863f}
    .axle{position:absolute;width:69px;height:69px;left:-10.5px;top:-10.5px;transform:rotate(var(--turn));transition:transform .41s}
    .index{position:absolute;left:21px;top:2px;width:6px;height:6px;background:#ffc587;clip-path:polygon(0 0,100% 0,50% 100%)}
    .window{position:absolute;inset:10px;color:#fff8e6;border-radius:50%;display:grid;place-items:center;
      background:linear-gradient(#160f0c,#37302d);border:1px solid #d8af74;text-align:center;font:700 12px/1.1 system-ui,sans-serif}
    .months .window{font-size:14px}.motif.empty .days,.motif.empty .index{opacity:.35}
  `,update(value,old){
    // valueAsDate is midnight UTC for a native calendar field. The weekday
    // must not fall back to yesterday for a visitor west of Greenwich.
    const date=this.$('input').valueAsDate
    const ja=this.closest('[lang]')?.getAttribute('lang')?.toLowerCase().startsWith('ja')
    const labels=ja?'日月火水木金土'.split(''):['Su','Mo','Tu','We','Th','Fr','Sa']
    const n=date?(week?date.getUTCDay():date.getUTCMonth()):0
    this.$('.motif').classList.toggle('empty',!date)
    this.container.style.setProperty('--turn',n*360/(week?7:12)+'deg')
    const cell=this.$('.window')
    cell.textContent=date?(week?labels[n]:String(n+1)):'–'
    if(old!==undefined&&value!==old)this.pulse(cell,[{transform:'rotateX(75deg)'},{transform:'none'}])
  }}
}
function stationTime(scene){
  const circle=scene==='dayarc'
  const art='<span class="notch"></span>'+(circle?
    '<i class="day"></i><i class="hand"></i><i class="pin"></i>':
    '<b class="rod hour"><i class="pin"></i></b><b class="rod minute"><i class="pin"></i></b>')
  return {art,label:'Time',style:`
    .day{position:absolute;inset:4px;border-radius:50%;background:linear-gradient(#315c7e 0 49%,#0c192d 50%)}
    .day:before{content:"";position:absolute;inset:0;border-radius:50%;
      background:repeating-conic-gradient(from -1.5deg,#fff1c6 0deg 3deg,transparent 3deg 15deg);
      mask:radial-gradient(transparent 52%,#000 54%)}
    .day:after{content:"";position:absolute;top:5px;left:17px;width:6px;height:6px;border-radius:50%;background:#fbd15d;box-shadow:0 24px #f0f5ff}
    .dayarc .pin{position:absolute;top:19px;left:19px}
    .hand{position:absolute;bottom:50%;left:22px;width:4px;height:18px;background:#fff5dd;border-radius:4px;
      transform:rotate(var(--clock));transform-origin:bottom;transition:transform .32s;box-shadow:0 0 1px #1a0805}
    .timebars .notch{border-radius:9px}
    .rod{position:absolute;left:9px;width:30px;height:4px;top:14px;background:linear-gradient(#d1b281,#695338);
      box-shadow:0 2px 2px #090706;border-radius:3px}
    .minute{top:30px}
    .rod .pin{position:absolute;width:13px;height:13px;top:2px;transform:translate(-50%,-50%);transition:left .32s}
    .hour .pin{left:var(--hours)}.minute .pin{left:var(--mins)}
    .empty :is(.hand,.rod .pin){visibility:hidden}
  `,update(value){
    const [h,m]=value?value.split(':').map(Number):[0,0]
    this.$('.motif').classList.toggle('empty',!value)
    const css=this.container.style
    css.setProperty('--clock',((h+m/60)*15-180)+'deg')
    css.setProperty('--hours',h/23*100+'%')
    css.setProperty('--mins',m/59*100+'%')
  }}
}
Object.assign(registry.ornaments??={},{
  junction:stationSelector,liftgate:stationSelector,radar:stationSearch,typebar:stationSearch,
  vial:stationPigment,kaleido:stationPigment,weekday:stationDate,months:stationDate,dayarc:stationTime,timebars:stationTime
})

/* @part precision */
// A face contains only the moving artwork. Sliders and steppers retain their
// standard native inputs, form behaviour, buttons, limits and accessible values.
const benchGradient = `<defs>
  <linearGradient id="steel" x2="0" y2="1">
    <stop stop-color="#fff3d7"/><stop offset=".15" stop-color="#d5ab6b"/>
    <stop offset=".65" stop-color="#9e6431"/><stop offset=".95" stop-color="#efc884"/>
  </linearGradient>
  <linearGradient id="nickel" x2="0" y2="1">
    <stop stop-color="#edf2ed"/><stop offset=".48" stop-color="#a6acae"/><stop offset="1" stop-color="#585e61"/>
  </linearGradient>
</defs>`
function apertureShape(p) {
  // A fixed pin on the outer ring and a tangent to the opening define
  // each blade. Neighbours share their radial cut and the same corner.
  const hole=2+32*p, radius=49, offset=Math.acos(hole/radius)-Math.PI/8
  return Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4, b=a-offset, r=hole/Math.cos(Math.PI/8)
    return {x:r*Math.cos(b),y:r*Math.sin(b),pinX:radius*Math.cos(a),pinY:radius*Math.sin(a)}
  })
}
function jackPose(p) {
  // The feet slide towards one another while both 113-unit arms stay rigid.
  const half=54-23*p
  return {left:110-half,right:110+half,top:118-Math.sqrt(113**2-4*half**2)}
}
function benchSlider(scene) {
  const lens=scene==='aperture'
  const parts=lens?
    `<svg viewBox="-65 -65 130 130" class="camera">
      <defs>
        <radialGradient id="glass" cx=".43" cy=".38" r=".68">
          <stop stop-color="#23535f"/><stop offset=".52" stop-color="#0e1c31"/><stop offset=".83" stop-color="#2e6871"/><stop offset="1" stop-color="#010714"/>
        </radialGradient>
        <linearGradient id="blade" x2=".8" y2="1">
          <stop stop-color="#cfd5d8"/><stop offset=".4" stop-color="#727982"/><stop offset="1" stop-color="#34363c"/>
        </linearGradient>
      </defs>
      <circle r="63" stroke="#f2d59c" stroke-width=".65" fill="#0f1114"/>
      <circle r="58" stroke="#ded3c7" stroke-width="2" stroke-dasharray="1 4.062" fill="none"/>
      <circle r="50" fill="url(#glass)"/>
      <path d="M-21 -11Q -17 -23 0 -23" fill="none" stroke="#c9f4ff" stroke-width="4" stroke-linecap="round" opacity=".6"/>
      <ellipse cx="14" cy="15" rx="7" ry="2" fill="#91b7fd" opacity=".34" transform="rotate(-27 14 15)"/>
      <g stroke="#1c2126" stroke-linejoin="round" stroke-width=".8" fill="url(#blade)" class="leaves">${'<path/>'.repeat(8)}</g>
      <circle r="51" stroke="#937247" stroke-width="5" fill="none"/>
      <circle r="53" stroke="#f3d692" fill="none"/>
      ${apertureShape(0).map(b=>`<circle cx="${b.pinX}" cy="${b.pinY}" r="1.7" stroke="#221e1b" fill="#fae2a7"/>`).join('')}
    </svg>`:
    `<svg viewBox="0 0 220 142" class="lift">
      ${benchGradient}
      <defs><pattern id="grooves" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M0 0l3 6" stroke="#30210b" stroke-width="1.4"/></pattern></defs>
      <rect x="24" y="114" width="172" height="9" rx="4" fill="url(#nickel)"/>
      <rect x="24" y="115" width="172" height="6" fill="url(#grooves)"/>
      <rect x="25" y="126" width="170" height="7" rx="3" fill="url(#steel)"/>
      <g class="platform"><rect x="31" y="-10" width="158" height="11" rx="4" fill="url(#steel)"/><rect x="36" y="-1" width="148" height="3" rx="1" fill="#543922"/></g>
      <g stroke-linecap="round" stroke-width="10"><line stroke="url(#nickel)"/><line stroke="url(#steel)"/></g>
      <g fill="#554b3a" stroke="#f5e3b6" stroke-width="2">${'<circle r="4.5"/>'.repeat(5)}</g>
    </svg>`
  return {label:lens?'Aperture':'Height',view:`<div class="case face"><div class="well illustration" aria-hidden="true">${parts}</div>
      <label class="target well"><i class="rule" aria-hidden="true"><b class="head metal"><i class="pin"></i></b></i><input type="range" class="under"></label>
    </div><div class="read"><span data-label></span><output aria-hidden="true"></output></div>`,
    css:`:host{--size:264px}.case{padding:10px;border-radius:22px}
      .illustration{display:grid;place-items:center;border-radius:14px;padding:6px;background:radial-gradient(ellipse at 50% 32%,#343f44,#12161a)}
      svg{display:block;max-width:100%;height:auto}.camera{width:139px}.lift{width:214px}
      .target{display:block;margin-top:8px;height:44px;position:relative;border-radius:24px}
      .rule{position:absolute;top:20px;left:20px;right:20px;height:4px;background:linear-gradient(to right,var(--light) var(--at),#080706 var(--at));border-radius:4px}
      .rule:before{content:"";position:absolute;bottom:9px;left:0;width:100%;height:4px;background:repeating-linear-gradient(90deg,#eee9 0 1px,transparent 1px 5%)}
      .head{position:absolute;top:2px;left:var(--at);width:30px;height:30px;display:grid;place-items:center;transform:translate(-50%,-50%);border-radius:50%;border:1px solid #fffb}
      .under{inset-inline:12px;width:calc(100% - 24px);cursor:ew-resize;touch-action:pan-y}
      .read{display:flex;align-items:baseline;justify-content:center;gap:12px;overflow-wrap:anywhere;margin-top:9px}
      output{font:700 17px/1.1 ui-monospace,monospace}
      @media(forced-colors:active){.under{opacity:1}.rule{visibility:hidden}.illustration{forced-color-adjust:none}}`,
    draw(host){
      const p=host.fraction
      if(lens){
        const corners=apertureShape(p)
        host.shadowRoot.querySelectorAll('.leaves path').forEach((el,i)=>{
          const a=corners[(i+7)%8],b=corners[i]
          el.setAttribute('d',`M${a.x} ${a.y}L${b.x} ${b.y}L${b.pinX} ${b.pinY}A49 49 0 0 0 ${a.pinX} ${a.pinY}Z`)
        })
      }else{
        const {left,right,top}=jackPose(p)
        const ends=[[left,118],[right,118],[right,top],[left,top],[110,(118+top)/2]]
        host.$('.platform').setAttribute('transform','translate(0 '+top+')')
        host.shadowRoot.querySelectorAll('line').forEach((el,i)=>{
          for(const [j,key] of ['x1','y1','x2','y2'].entries())el.setAttribute(key,ends[i+(j>1?2:0)][j%2])
        })
        host.shadowRoot.querySelectorAll('circle').forEach((el,i)=>{
          el.setAttribute('cx',ends[i][0]);el.setAttribute('cy',ends[i][1])
        })
      }
    }}
}

// External Geneva motion. The pin is tangent to a radial slot at ±60°.
// One driver revolution gives a 60° index with a stationary dwell on each end.
function genevaPose(turns){
  const step=Math.floor(turns),turn=2*Math.PI*(turns-step-.5)
  const a=Math.min(Math.PI/3,Math.max(-Math.PI/3,turn))
  const out=step*Math.PI/3+Math.PI/6+Math.atan2(27*Math.sin(a),54-27*Math.cos(a))
  return {output:out,driver:-turn}
}
function indexWheel(host){
  const wheel=host.$('.star'),pin=host.$('.drive'),n=(host.value-host.min)/host.step
  const place=v=>{
    const {output,driver}=genevaPose(v)
    wheel.setAttribute('transform','rotate('+output*180/Math.PI+' 693 535)')
    pin.setAttribute('transform','rotate('+driver*180/Math.PI+' 1233 535)')
  }
  const state=host.turnState
  if(state?.wheel===wheel&&state.n===n)return
  const previous=state?.n
  host.disposeFace?.()
  host.turnState={wheel,n}
  if(state?.wheel!==wheel||Math.abs(n-previous)>1.000001||reduced()){
    place(n);return
  }
  const start=performance.now()
  let frame
  const move=now=>{
    const p=reduced()?1:clamp((now-start)/490)
    place(p===1?n:previous+(n-previous)*p)
    if(p<1)frame=requestAnimationFrame(move)
  }
  frame=requestAnimationFrame(move)
  host.disposeFace=()=>cancelAnimationFrame(frame)
}
function benchStepper(scene){
  const star=scene==='maltese'
  const picture=star?
    `<svg class="malta" viewBox="0 0 1820 1070">
      ${benchGradient}
      <circle cx="1233" cy="535" r="321" fill="#3e4244" stroke="#baa680" stroke-width="15"/>
      <defs><mask id="slots" maskUnits="userSpaceOnUse" x="0" y="0" width="1820" height="1070"><circle cx="693" cy="535" r="467.65" fill="white"/>
        ${Array.from({length:6},(_,i)=>`<g transform="rotate(${i*60} 693 535)">
          <circle cx="1233" cy="535" r="228" fill="black"/>
          <rect x="919" y="494" width="300" height="82" rx="41" transform="rotate(30 693 535)" fill="black"/>
          <circle cx="913" cy="535" r="45" fill="black"/>
        </g>`).join('')}
      </mask></defs>
      <g class="star"><circle cx="693" cy="535" r="467.65" mask="url(#slots)" fill="url(#steel)"/>
        <circle cx="693" cy="535" r="127" fill="#4b351d" stroke="#d4b074" stroke-width="12"/>
      </g>
      <g class="drive">
        <rect x="928" y="488" width="365" height="94" rx="47" fill="url(#nickel)" stroke="#1c1d1c" stroke-width="6"/>
        <circle cx="963" cy="535" r="31" stroke="#512112" stroke-width="8" fill="#ff6541"/>
      </g>
      <g stroke="#14191e" stroke-width="11" fill="url(#nickel)"><circle cx="693" cy="535" r="65"/><circle cx="1233" cy="535" r="65"/></g>
      <path d="M658 499l70 72m466 -71l78 70" stroke="#1a1b1b" stroke-width="18"/>
    </svg>`:
    `<div class="rods">${Array.from({length:3},()=>`<div class="rod">${Array.from({length:9},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>`).join('')}</div>`
  return {label:'Quantity',view:`<span data-label></span><div class="case face">
    <div class="diagram well" aria-hidden="true">${picture}</div>
    <div class="keys"><button class="well" type="button">−</button>
    <div class="counter well" role="status" aria-atomic="true"><span class="number"></span></div>
    <button class="well" type="button">+</button></div></div>`,css:`
      :host{--size:246px}.case{border-radius:20px;padding:10px}.diagram{display:grid;place-items:center;border-radius:12px;overflow:hidden}
      .malta{display:block;width:180px;max-width:100%;height:auto;background:#242629}
      .maltese .diagram{background:#242629}
      .rods{padding:9px 7px;display:grid;gap:6px;width:100%}.rod{height:21px;position:relative}
      .rod::before{content:'';position:absolute;top:9px;height:4px;width:100%;left:0;background:linear-gradient(#eee1b9,#756039)}
      .rod i{display:block;position:absolute;background:radial-gradient(ellipse at 43% 23%,#d89c60,#924828 46%,#441808);left:calc(var(--i)*8%);top:1px;width:7.7%;height:20px;box-shadow:inset 0 1px #fee3ac8a,0 2px 2px #100a09;border-radius:48%;transition:transform .32s ease}
      .rod i:not(.counted){transform:translateX(363.64%);background:radial-gradient(ellipse at 42% 20%,#f9df9c,#a2793c 52%,#58341e)}
      .keys{margin-top:8px;display:flex;align-items:center;gap:8px}.keys button{width:44px;height:44px;border-radius:50%;font-size:26px;line-height:1;flex:none}
      button:active:enabled{transform:translateY(2px)}button:disabled{opacity:.6}
      .counter{border-radius:9px;flex:1;min-width:0;height:44px;display:grid;place-items:center;overflow:hidden;font:700 22px/1.1 ui-monospace,monospace}
      [data-label]{display:block;margin:0 0 8px;text-align:center;overflow-wrap:anywhere}
      @media(forced-colors:active){.diagram{forced-color-adjust:none}}`,
    draw(host){
      if(star)return indexWheel(host)
      const n=host.value
      host.$('.diagram').hidden=!Number.isInteger(n)||n<0||n>999
      host.shadowRoot.querySelectorAll('.rod').forEach((row,i)=>{
        const digit=Math.floor(n/(10**(2-i)))%10
        Array.from(row.children).forEach((bead,j)=>bead.classList.toggle('counted',j<digit))
      })
    }}
}
Object.assign(registry.faces??={},{aperture:benchSlider,jack:benchSlider,maltese:benchStepper,abacus:benchStepper})

/* @part signals */
// Native labels and inputs give the small mechanisms their full hit area.
function foldingCheck(scene){
  const mark=scene==='shutters'
    ? '<span class="yes"></span>'+ '<i class="blade"></i>'.repeat(4)
    : '<i class="short"></i><i class="long"></i><i class="pin"></i>'
  return {label:'Select',view:`<label class="target"><input type="checkbox" class="under">
    <span class="face" aria-hidden="true"><b class="well">${mark}</b></span>
    <span data-label></span></label>`,css:`
    .target{min-height:56px;display:flex;align-items:center;position:relative;gap:13px;border-radius:11px;text-align:start}
    .face{display:block;width:58px;height:58px;padding:7px;border-radius:13px;flex:none}
    .well{position:relative;display:grid;height:44px;width:44px;border-radius:8px;overflow:hidden;align-content:stretch;transition:background-color .28s}
    .active .well{background:#276553;box-shadow:inset 0 2px 5px #000a,inset 0 0 0 1px #12483f}
    .shutters .well{grid-template-rows:repeat(4,1fr);perspective:130px}
    .blade{display:block;width:100%;height:100%;position:relative;transform-origin:50% 50%;border-bottom:1px solid #181511;
      background:linear-gradient(to bottom,#c3b599 0%,#675d50 40%,#37332e 95%);transition:transform .34s ease,opacity .12s .11s}
    .active .blade{transform:rotateX(-90deg);opacity:0}
    .yes{position:absolute;left:10px;top:11px;width:24px;height:14px;border-left:5px solid #fffcdf;border-bottom:5px solid #fffcdf;transform:rotate(-45deg);opacity:0;transition:opacity .17s}
    .active .yes{opacity:1}
    .semaphore .well{border-radius:50%}.semaphore .face{border-radius:50%}
    .semaphore .well i{position:absolute;left:17px;top:26px;transform:translate(-50%,-50%);transition:transform .32s cubic-bezier(.3,.7,.2,1)}
    .semaphore .well :is(.short,.long){border-radius:4px;height:6px;transform-origin:3px center;box-shadow:0 2px 2px #0007;
      background:linear-gradient(#dbd4ca,#9a958d);transition:transform .3s ease}
    .semaphore .well .short{width:15px;transform:translate(-3px,-3px) rotate(-90deg)}
    .semaphore .well .long{width:26px;transform:translate(-3px,-3px) rotate(-90deg)}
    .semaphore.active .well .short{transform:translate(-3px,-3px) rotate(-135deg)}
    .semaphore.active .well .long{transform:translate(-3px,-3px) rotate(-44deg)}
    .semaphore.active .well :is(.short,.long){background:linear-gradient(#fff,#fbeab9)}
    .semaphore.active .well .pin{transform:translate(-50%,-50%) rotate(-45deg)}
    [data-label]{min-width:0;overflow-wrap:anywhere}
    @media(forced-colors:active){.face{forced-color-adjust:none}.active [data-label]{text-decoration:underline}}`}
}

function indicatorBank(scene){
  const belt=scene==='belt'
  const options=Array.from({length:3},(_,i)=>`<label class="target">
    <input class="under" type="radio" name="position" value="${i}"><span class="cut"></span>
    ${belt?'':'<i class="light ring" aria-hidden="true"><b class="led"></b><b class="screen"></b></i>'}</label>`).join('')
  const carriage=`<div class="well casing" aria-hidden="true"><div class="run">
     <i class="pulley left metal"><b class="pin"></b></i><i class="pulley right metal"><b class="pin"></b></i>
     <i class="marker metal"><b class="pin"></b></i>
  </div></div>`
  return {label:'Mode',view:`<div class="face" role="radiogroup">${belt?carriage:''}<div class="keys well">${options}</div></div>`,css:`
    :host{--size:282px}.face{padding:9px;border-radius:17px}
    .keys{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-radius:10px}
    .target{min-height:51px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;position:relative;
      text-align:center;cursor:pointer;border-radius:9px;transition:background-color .18s}
    .target:has(:checked){background-color:#185c51;box-shadow:inset 0 2px 5px #0008}
    .target:has(:checked) .cut{text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px}
    .cut{font-size:14px;max-width:100%;padding:3px 0}
    .light{display:grid;place-items:center;order:-1;height:36px;width:36px;background:#171613;overflow:hidden;
      box-shadow:0 1px 0 #fff5,inset 0 0 0 2px #0f0d09,inset 0 0 5px 3px #040403}
    .led{width:31px;height:31px;transition:filter .26s}
    .target:has(:checked) .led{filter:brightness(1.1) drop-shadow(0 0 5px #90e884)}
    .screen{position:absolute;inset:2px 1px 35% 1px;background:linear-gradient(160deg,#827868,#4a443e 33%,#181512);
      border:1px solid #b6a47f59;border-bottom:2px solid #958464;border-radius:50% 50% 0 0;transition:transform .29s ease}
    .target:has(:checked) .screen{transform:translateY(-90%)}
    .casing{overflow:hidden;padding:21px 0 12px;border-radius:9px;margin-bottom:6px}
    .run{width:66.666667%;position:relative;margin:auto;height:28px}
    .run:before{content:"";position:absolute;inset:0 -14px;border:3px solid #92724e;border-radius:16px;box-shadow:0 2px 3px #000}
    .pulley{height:25px;width:25px;top:14px;position:absolute;border-radius:50%;display:grid;place-items:center;
      transform:translate(-50%,-50%) rotate(var(--spin));transition:transform .42s ease}
    .pulley:before{content:"";position:absolute;inset:3px;border-radius:50%;background:repeating-conic-gradient(#27190c9e 0deg 40deg,transparent 40deg 90deg)}
    .left{left:0}.right{left:100%}.pin{position:relative}
    .marker{position:absolute;left:var(--stop);top:1.5px;width:27px;height:18px;border-radius:5px;transform:translate(-50%,-50%);
      display:grid;place-items:center;transition:left .42s ease;outline:1px solid #180e08}
    .marker:before{content:"";position:absolute;bottom:100%;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:8px solid #f19644}
    @media(forced-colors:active){.light,.casing{forced-color-adjust:none}.target:has(:checked){outline:2px solid Highlight}}`,
    draw(host){
      if(!belt)return
      const run=host.$('.run')
      const position=()=>{
        const p=host.value/2
        run.style.setProperty('--stop',p*100+'%')
        run.style.setProperty('--spin',p*run.getBoundingClientRect().width/12.5+'rad')
      }
      position()
      if(!host.disposeFace){
        const observer=new ResizeObserver(position)
        observer.observe(run)
        host.disposeFace=()=>observer.disconnect()
      }
    }}
}
Object.assign(registry.faces??={},{shutters:foldingCheck,semaphore:foldingCheck,signalbox:indicatorBank,belt:indicatorBank})

/* @part cabinet */
// Five native radio buttons remain individually focusable. The fixed bar
// marks the exact score even when effects or colour are unavailable.
function awardFace(scene){
  const flowers=scene==='rosette'
  const part=flowers?`<i class="flower">${Array.from({length:8},(_,i)=>`<b class="petal metal" style="--a:${45*i}deg"></b>`).join('')}<i class="pin"></i></i>`:
    '<i class="socket"></i><i class="bulb"><i class="wire"></i></i>'
  const lamps=Array.from({length:5},(_,i)=>`<label class="target">
    <input class="under" type="radio" name="score" value="${i+1}">
    <span class="indicator" aria-hidden="true" style="--order:${i}">${part}</span></label>`)
  return {label:'Rating',view:`<div class="face" role="radiogroup"><div class="row well">${lamps.join('')}</div></div>
    <div class="caption"><span data-label></span><output aria-hidden="true"></output></div>`,css:`
    :host{--size:286px}
    .face{border-radius:16px;padding:9px}
    .row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:6px 4px 9px;border-radius:10px}
    .target{display:grid;position:relative;place-items:center;min-height:53px;border-radius:7px}
    .target:has(:checked)::after{content:"";width:15px;height:3px;border-radius:2px;position:absolute;bottom:-3px;background:#f7f3de}
    .indicator{position:relative;display:grid;place-items:center;width:min(100%,43px);aspect-ratio:1;min-height:35px}
    .socket{width:53%;height:29%;border-radius:2px 2px 42% 42%;position:absolute;bottom:2%;z-index:1;
      background:linear-gradient(to right,#170f0b5e 4%,#ffffff40 40%,#0005 90%),repeating-linear-gradient(#a7905e 0px 2px,#5d422b 2px 4px)}
    .bulb{width:66%;height:70%;position:absolute;bottom:17%;border-radius:50% 50% 44% 44% / 46% 46% 54% 54%;
      background:radial-gradient(ellipse at 30% 17%,#ffffffdb,#cfdded20 21%,#8098a11f 55%,#8e9b9557);
      box-shadow:inset 0 0 0 1px #c8dee957;transform:translateY(12%);transition:transform .24s,box-shadow .3s}
    .bulb:after{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse at 50% 57%,#fffbd8,#ffc643aa 47%,#ff983e88);opacity:0;transition:opacity .24s}
    .wire{position:absolute;left:37%;bottom:0;height:57%;width:26%;border:1.5px solid #a49377;border-bottom:0;border-radius:10px 10px 0 0}
    .lit .wire{border-color:white;box-shadow:0 0 5px #fff185;z-index:1}
    .lit .bulb{transform:translateY(-11%);box-shadow:0 0 9px #ff9d3466,inset 0 0 0 1px #fce091}
    .lit .bulb:after{opacity:1}
    .flower{position:absolute;inset:0;display:grid;place-items:center;filter:grayscale(1) brightness(.7);transition:filter .25s}
    .flower .pin{position:relative;border-radius:50%;box-shadow:0 0 0 2px #573710;transition:transform .4s}
    .petal{width:25%;height:40%;border-radius:70% 70% 40% 40%;position:absolute;top:3%;left:37.5%;transform-origin:50% 118%;
      transform:rotate(calc(var(--a) - 40deg)) scale(.48,.62);transition:transform .42s cubic-bezier(.2,.85,.22,1)}
    .lit .flower{filter:none}.lit .flower .pin{transform:rotate(120deg)}
    .lit .petal{transform:rotate(var(--a)) scale(1)}
    .lit :is(.bulb,.petal,.pin),.lit .bulb:after{transition-delay:calc(var(--order)*33ms)}
    .caption{display:flex;justify-content:center;align-items:baseline;gap:12px;margin-top:9px;overflow-wrap:anywhere}
    output{font:700 14px/1.2 ui-monospace,monospace;flex:none}
    @media(forced-colors:active){.indicator{forced-color-adjust:none}.target:has(:checked){outline:2px solid Highlight}}`}
}
function panelFace(scene){
  const roll=scene==='scrollwork'
  const icon=roll?'<i class="sheet"></i><i class="roller top metal"></i><i class="roller bottom metal"></i>':
    '<i class="door left metal"><b class="pin"></b></i><i class="door right metal"><b class="pin"></b></i>'
  return {label:'Details',view:`<div class="housing face">
      <button type="button" class="well" part="control" aria-controls="panel">
        <i class="symbol" aria-hidden="true">${icon}</i>
        <span data-label></span><i class="chevron" aria-hidden="true"></i>
      </button>
      <div part="panel" hidden id="panel"><slot></slot></div>
    </div>`,css:`
    :host{--size:315px}.housing{padding:7px;border-radius:16px}
    button{width:100%;min-height:57px;padding:9px 16px 9px 12px;display:flex;align-items:center;gap:13px;border-radius:10px;text-align:left}
    .symbol{display:block;position:relative;width:36px;height:34px;flex:none;perspective:95px}
    .chevron{width:10px;height:10px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .3s;flex:none}
    [aria-expanded=true] .chevron{transform:rotate(225deg)}
    [data-label]{flex:1;overflow-wrap:anywhere}
    .sheet{position:absolute;left:5px;right:5px;top:5px;height:23px;background:linear-gradient(#e4c88d,#fff3cf 37%,#dbbb7b);transition:transform .38s ease;transform-origin:top;transform:scaleY(.45)}
    .sheet:before{content:"";position:absolute;inset:6px 4px 2px;background:repeating-linear-gradient(#715338a1 0 1px,transparent 1px 4px)}
    .roller{position:absolute;left:0;right:0;height:7px;border-radius:4px;transition:transform .38s ease}
    .roller:after{content:"";position:absolute;inset:0;border-radius:4px;background:linear-gradient(#fff6,#fff1 35%,#1008037a)}
    .top{top:2px}.bottom{top:13px}
    [aria-expanded=true] .sheet{transform:scaleY(1)}[aria-expanded=true] .bottom{transform:translateY(12px) rotateX(360deg)}
    .doors .symbol{border-radius:3px;background:radial-gradient(#ffd786,#59341d 72%);box-shadow:0 0 0 1px #baa176}
    .door{position:absolute;top:0;bottom:0;width:50%;border-radius:2px;border:1px solid #24170f50;transition:transform .45s cubic-bezier(.25,.7,.22,1)}
    .door:before{content:"";position:absolute;inset:3px;border:1px solid #14080050}
    .door .pin{position:absolute;top:39%;height:7px;width:7px}
    .left{left:0;transform-origin:left}.right{right:0;transform-origin:right}
    .left .pin{right:2px}.right .pin{left:2px}
    [aria-expanded=true] .left{transform:rotateY(-78deg)}
    [aria-expanded=true] .right{transform:rotateY(78deg)}
    #panel{color:#382719;background:#fff9ec;border-radius:7px;margin-top:7px;padding:15px;
      text-align:left;font:400 14px/1.75 system-ui,sans-serif;overflow-wrap:anywhere}
    .scrollwork #panel{background:linear-gradient(#e3d0a3,#fff6de 12px,#f9edcf calc(100% - 12px),#d6bc87);border-block:4px solid var(--edge)}
    @media(forced-colors:active){.symbol{forced-color-adjust:none}}`}
}
Object.assign(registry.faces??={},{filament:awardFace,rosette:awardFace,scrollwork:panelFace,doors:panelFace})

/* @part contact */
class KarakuriContact extends Instrument {
  design(){
    const shapes={
      lever:'<i class="gate well"><b class="shaft metal"></b><u></u></i>',
      rocker:'<i class="well mount"><b class="rock"><u>Ⅰ</u><u>○</u></b></i>',
      rotary:'<i class="dial well ring"><b class="knob"></b></i>',
      pull:'<i class="sleeve well ring"><b class="axle"></b><u class="pin"></u></i><i class="chain"><b class="metal"></b></i>'
    }
    const view=`<button part="control" type="button" role="switch">
      <span aria-hidden="true" class="case face"><i class="pin"></i><i class="pin"></i>
      <i class="led"></i>${shapes[this.scene]}<b class="mono read"></b></span></button>`
    const css=`
      :host{--size:122px}
      button{margin:auto;max-width:100%;border-radius:16px;display:flex;flex-direction:column;align-items:center}
      .case{display:grid;place-items:center;width:110px;height:114px;border-radius:19px;isolation:isolate}
      .case>.pin{position:absolute;top:9px;left:9px}
      .case>.pin+.pin{top:auto;left:auto;bottom:9px;right:9px;transform:rotate(-24deg)}
      .led{position:absolute;top:6px;left:calc(50% - 7px)}
      .read{font-size:11px;position:absolute;bottom:7px;color:#fff4de;background:#241f1d;
        border-radius:5px;line-height:16px;width:37px;letter-spacing:.09em}
      .active .read{color:#9affba}
      .gate{display:block;height:64px;width:32px;border:3px solid #2d2523;border-radius:24px;position:relative}
      .shaft{display:block;width:14px;height:34px;border-radius:8px;position:absolute;left:6px;top:22px;
        transform-origin:50% 7px;transform:perspective(160px) rotateX(33deg);
        transition:transform .29s cubic-bezier(.35,.01,.29,1.2)}
      .active .shaft{transform:perspective(160px) rotateX(147deg)}
      .shaft::before{content:"";position:absolute;left:-4px;top:-4px;width:22px;height:22px;
        background:radial-gradient(circle at 40% 28%,#fdfbf3,#aaa29a 26%,#100c0a 70%);border-radius:50%}
      .gate u{position:absolute;top:11px;left:-5px;width:36px;height:36px;
        background:var(--ruby) center/contain no-repeat;filter:drop-shadow(0 3px 3px #0005);
        transform:translateY(21px);transition:transform .29s cubic-bezier(.35,.01,.29,1.2)}
      .active .gate u{transform:translateY(-21px)}
      .lever .read{right:8px;bottom:33px;font-size:10px;width:27px}
      .mount{display:grid;position:relative;place-items:center;border-radius:8px;width:54px;height:65px;perspective:120px}
      .rock{display:flex;background:linear-gradient(#4d4644,#262324 67%,#100e0d);
        flex-direction:column;align-items:center;justify-content:space-around;line-height:1;font-style:normal;
        width:46px;height:62px;border-radius:6px;color:#fff4de;text-shadow:0 1px 2px #120e0b;
        box-shadow:inset 0 2px 2px #ffffff6b,0 6px 5px #0008;transition:transform .25s,box-shadow .25s;
        transform:rotateX(-24deg)}
      .active .rock{transform:rotateX(24deg);box-shadow:inset 0 -1px 2px #ffffff56,0 -5px 5px #0007}
      .rock u{text-decoration:none;font:600 15px/1 system-ui}
      .rotary .led{display:none}
      .dial{width:70px;height:70px;margin-bottom:9px}
      .dial::before,.dial::after{position:absolute;content:"";background:#32261e;top:1px;left:4px;
        width:3px;height:8px;border-radius:4px;transform:rotate(-40deg)}
      .dial::after{left:auto;right:4px;transform:rotate(40deg)}
      .knob{transform:rotate(-42deg);transition:transform .32s cubic-bezier(.45,.01,.08,1.1)}
      .active .knob{transform:rotate(42deg)}
      .pull .case{height:90px}
      .pull button{padding-bottom:53px}
      .pull .read{bottom:11px;left:7px;width:31px}
      .pull .led{left:14px;top:38px}
      .sleeve{position:absolute;display:grid;place-items:center;width:57px;height:57px;left:37px;top:15px}
      .sleeve .axle{inset:-27%}
      .sleeve .pin{z-index:1}
      .chain{display:block;position:absolute;height:78px;top:47px;left:87px;width:4px;
        background:repeating-linear-gradient(to bottom,#59402c 0 1px,#f4dfaa 1px 3px,#6b5131 3px 4px);
        z-index:-1;transform-origin:top}
      .chain b{display:block;position:absolute;width:19px;height:23px;bottom:-10px;left:-7px;border-radius:9px 9px 13px 13px}
      .active .chain{transform:translateY(-9px)}
      .active .axle{transform:rotate(-24deg)}
      @media(forced-colors:active){.read{color:ButtonText}}
    `
    return {view,css,label:'Power'}
  }
  bind(){
    this.btn=this.$('button')
    this.btn.onclick=()=>{
      if(this.inactive)return
      this.checked=!this.checked
      this.commit()
      if(this.scene==='pull'&&!reduced()){
        const y=this.checked?0:-9, z=this.checked?-9:0
        for(const [id,move] of [['.chain',v=>'translateY('+v+'px)'],['.axle',v=>'rotate('+(v*8/3)+'deg)']]){
          this.$(id).animate([y,14,z-2,z].map(v=>({transform:move(v)})),{duration:460,easing:'ease-in-out'})
        }
      }
    }
  }
  render(){
    this.btn.setAttribute('aria-label',this.label)
    this.btn.setAttribute('aria-checked',String(this.checked))
    this.$('.read').textContent=this.checked?'ON':'OFF'
  }
}
define('karakuri-contact',KarakuriContact)

/* @part choose */
class KarakuriCheck extends Instrument {
  design(){
    const view=`<label class="target"><input type="checkbox" class="under">
      <i class="face" aria-hidden="true"><b class="well"><span class="tick"></span></b>
      ${this.scene==='flag'?'<span class="axle"></span>':'<span class="pin"></span>'}</i>
      <span data-label></span></label>`
    const css=`
      .target{display:flex;align-items:center;gap:14px;position:relative;min-height:56px;border-radius:10px;text-align:start}
      i{flex:none;display:grid;width:51px;height:51px;border-radius:12px;place-items:center}
      b{display:grid;place-items:center;width:36px;height:36px;overflow:hidden;border-radius:7px;position:relative}
      .tick{position:relative;display:grid;place-items:center;width:100%;height:100%;transform:translateY(105%);background:#215945;
        transition:transform .28s cubic-bezier(.2,.7,.2,1)}
      .tick::after{content:"";width:18px;height:9px;border:solid #fff9e8;border-width:0 0 4px 4px;
        transform:translateY(-2px) rotate(-45deg)}
      .active .tick{transform:translateY(0)}
      .axle{inset:auto -11px -8px auto;width:37px;height:37px;transition:transform .28s cubic-bezier(.2,.7,.2,1)}
      .active .axle{transform:rotate(-212deg)}
      .bolt .tick{transform:translateX(-105%)}
      .bolt.active .tick{transform:translateX(0)}
      .pin{position:absolute;bottom:-2px;left:1px;transition:transform .29s}
      .active .pin{transform:translateX(38px) rotate(180deg)}
      [data-label]{min-width:0;overflow-wrap:anywhere}
      @media(forced-colors:active){.tick::after{border-color:ButtonText}}
    `
    return {view,css,label:'Select'}
  }
  bind(){
    this.box=this.$('input')
    this.box.addEventListener('input',e=>{
      e.stopPropagation()
      this.checked=this.box.checked
      this.emit('input')
    })
    this.box.addEventListener('change',e=>{e.stopPropagation();this.emit('change')})
  }
  render(){this.box.checked=this.checked}
}
define('karakuri-check',KarakuriCheck)

class KarakuriChoice extends Instrument {
  get options(){
    const list=(this.getAttribute('options')||'').split('|').map(s=>s.trim()).filter(Boolean)
    return list.length===3 ? list : ['I','II','III']
  }
  get value(){
    const v=Number(this.getAttribute('value'))
    return Number.isInteger(v)&&v>=0&&v<=2?v:0
  }
  set value(n){this.setAttribute('value',String(n))}
  design(){
    const buttons=this.options.map((_,i)=>`<label class="target"><input class="under" type="radio" name="position" value="${i}"><span class="cut"></span></label>`)
    const view=`<div class="rack face" role="radiogroup"><div class="well">
      ${buttons.join('')}</div>${this.scene==='selector'?'<div class="dial ring well"><i class="knob"></i></div>':''}</div>`
    const css=`
      :host{--size:288px}
      .rack{border-radius:18px;padding:9px}
      .rack>.well:first-child{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:4px;border-radius:11px;gap:3px;position:relative}
      .target{position:relative;text-align:center;cursor:pointer;border-radius:7px;display:grid;align-items:center;
        min-height:44px;padding:4px 3px;transition:background-color .2s,box-shadow .2s,transform .2s}
      .bank .target{box-shadow:inset 0 1px #ffffff42,0 2px 2px #000; background:linear-gradient(#524d47,#2e2b27)}
      .cut{font:inherit;font-size:14px}
      .target:has(:checked){color:#fff7e2;background:#205647;box-shadow:inset 0 3px 5px #0007;transform:translateY(1px)}
      .target:has(:checked)::after{content:"";position:absolute;bottom:5px;left:42%;width:16%;height:2px;border-radius:6px;background:var(--light)}
      .selector .rack{padding:8px 10px 13px;border-radius:23px}
      .selector .target{border-radius:7px}
      .dial{width:82px;height:82px;margin:10px auto 0;cursor:ew-resize;touch-action:pan-y}
      .knob{transform:rotate(var(--angle));transition:transform .36s cubic-bezier(.3,.75,.24,1.13)}
      @media(forced-colors:active){.target:has(:checked){outline:2px solid Highlight}}
    `
    return {css,view,label:'Mode'}
  }
  bind(){
    this.boxes=Array.from(this.shadowRoot.querySelectorAll('input'))
    const options=this.options
    for(const [i,box] of this.boxes.entries()){
      box.nextElementSibling.textContent=options[i]
      box.title=options[i]
      box.addEventListener('input',e=>{e.stopPropagation();if(box.checked){this.value=i;this.emit('input')}})
      box.addEventListener('change',e=>{e.stopPropagation();this.emit('change')})
    }
    const dial=this.$('.dial')
    if(dial){
      let anchor
      dial.onpointerdown=e=>{
        if(this.inactive||e.button!==0)return
        anchor={x:e.clientX,n:this.value}
        dial.setPointerCapture(e.pointerId)
        this.focus()
      }
      dial.onpointercancel=()=>{anchor=null}
      dial.onpointerup=e=>{
        if(!anchor||this.inactive)return
        const dx=e.clientX-anchor.x
        const n=Math.abs(dx)<6?(anchor.n+1)%3:Math.min(2,Math.max(0,anchor.n+Math.sign(dx)))
        anchor=null
        if(n!==this.value){this.value=n;this.focus();this.commit()}
      }
    }
  }
  render(){
    this.$('[role]').setAttribute('aria-label',this.label)
    this.boxes.forEach((input,i)=>input.checked=i===this.value)
    this.container.style.setProperty('--angle',(this.value-1)*55+'deg')
  }
}
define('karakuri-choice',KarakuriChoice)

/* @part numeric */
class NumericInstrument extends Instrument {
  set min(n){this.setAttribute('min',String(n))}
  set max(n){this.setAttribute('max',String(n))}
  set step(n){this.setAttribute('step',String(n))}
  get min(){
    const n=Number(this.getAttribute('min'))
    return Number.isFinite(n)?n:0
  }
  get max(){
    const n=Number(this.getAttribute('max'))
    return this.hasAttribute('max')&&Number.isFinite(n)&&n>this.min?n:this.min+100
  }
  get step(){
    const n=Number(this.getAttribute('step'))
    return Number.isFinite(n)&&n>0?n:1
  }
  get value(){
    const n=Number(this.getAttribute('value'))
    const q=Number.isFinite(n)&&this.hasAttribute('value')?n:this.min
    return this.quantize(q)
  }
  quantize(q){
    const ticks=Math.min(Math.round((q-this.min)/this.step),Math.floor((this.max-this.min)/this.step+1e-9))
    // Round on the declared decimal grid. Significant figures alone keep
    // cancellation noise at zero, e.g. -1.2 + 12 * 0.1.
    const places=n=>{
      const [mantissa,exponent='0']=String(n).split('e')
      return (mantissa.split('.')[1]?.length||0)-Number(exponent)
    }
    const digits=Math.max(0,places(this.min),places(this.step))
    const aligned=this.min+Math.max(0,ticks)*this.step
    return Number(digits<=100?aligned.toFixed(digits):aligned.toPrecision(12))
  }
  set value(n){this.setAttribute('value',String(n))}
  get fraction(){return clamp((this.value-this.min)/(this.max-this.min))}
}

/* @part range */
// Two form values on one scale. The controls occupy separate touch lanes
// above and below the graduation so even coincident ends remain reachable.
class KarakuriRange extends NumericInstrument {
  static observedAttributes=[...Instrument.observedAttributes,'end','lang','low-label','high-label']
  connectedCallback(){
    if(!this.initial)this.initialEnd=this.getAttribute('end')
    super.connectedCallback()
    upgrade(this,['end'])
  }
  get end(){
    const n=Number(this.getAttribute('end'))
    return this.quantize(this.hasAttribute('end')&&Number.isFinite(n)?n:this.max)
  }
  set end(n){this.setAttribute('end',String(Math.max(this.value,Number(n))))}
  get value(){return Math.min(super.value,this.end)}
  set value(n){super.value=Math.min(Number(n),this.end)}
  formResetCallback(){
    if(this.initialEnd==null)this.removeAttribute('end')
    else this.setAttribute('end',this.initialEnd)
    super.formResetCallback()
  }
  design(){
    const css=`
      :host{--size:316px}
      .target{display:block;border-radius:18px;padding:9px}
      .dial{position:relative;border-radius:12px;padding:0 24px}
      .axis{position:relative;height:96px;display:block}
      .axis:before{content:"";position:absolute;left:0;right:0;top:39px;height:18px;
        background:repeating-linear-gradient(90deg,#fff5d78c 0 1px,transparent 1px 5%) center center/100% 6px no-repeat,
          repeating-linear-gradient(90deg,#fff5d7db 0 1px,transparent 1px 25%) center center/100% 14px no-repeat;
        border-right:1px solid #fff5d7b0}
      .span{position:absolute;left:var(--lo);right:calc(100% - var(--hi));top:46px;
        height:4px;background:var(--light);border-radius:5px}
      .carriage{position:absolute;top:23px;left:var(--lo);width:36px;height:34px;
        transform:translate(-50%,-50%);display:grid;place-items:center}
      .top{--mark:#6ec8e1}
      .bottom{top:73px;left:var(--hi);--mark:#ff9978}
      .handle{display:block;position:absolute;inset:1px 3px;border-radius:6px;
        box-shadow:inset 0 1px 1px #ffffffe6,inset 0 -2px 3px #0007,0 2px 4px #100a05ad;background:var(--finish)}
      .handle:after{content:"";display:block;width:4px;height:13px;
        background:var(--mark);position:absolute;left:calc(50% - 2px);top:100%;border-radius:1px}
      .bottom .handle:after{top:auto;bottom:100%}
      .pin{position:relative}
      .track{position:absolute;z-index:1;height:48px;top:0;left:-22px;width:calc(var(--hi) + 44px);
        opacity:0;margin:0;appearance:none;cursor:ew-resize;touch-action:pan-y}
      .high{top:48px;left:calc(var(--lo) - 22px);width:calc(100% - var(--lo) + 44px)}
      .track::-webkit-slider-thumb{appearance:none;height:44px;width:44px}
      .track::-moz-range-thumb{height:44px;width:44px;border:none}
      .track:focus-visible+.carriage{outline:3px solid #91deff;outline-offset:2px;border-radius:7px}
      .readout{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 15px;align-items:center;
        margin-top:11px;overflow-wrap:anywhere}
      output{font:700 16px/1.2 ui-monospace,monospace;letter-spacing:.02em}
      .calipers .axis{background:linear-gradient(#0a0805,#524e41 40%,#17120e) center center/100% 24px no-repeat}
      .calipers .handle{border-radius:7px 7px 1px 12px}
      .calipers .bottom .handle{border-radius:1px 12px 7px 7px}
      .calipers .top .handle:after,.calipers .bottom .handle:after{
        background:var(--finish);height:27px;width:10px;left:calc(50% - 10px);
        clip-path:polygon(0 0,100% 0,100% 100%,53% 95%,0 53%)}
      .calipers .bottom .handle:after{left:50%;transform:rotate(180deg)}
      .bobbin .handle{inset:0;border-radius:50%;border:3px double #392414;transform:rotate(var(--spin))}
      .bobbin .handle:after{left:4px;top:4px;bottom:4px;width:auto;height:auto;right:4px;
        border-radius:50%;background:conic-gradient(#371404,#b9311b,#ef9e6c,#972715,#651811,#e97342,#371404)}
      .bobbin .handle:before{content:"";position:absolute;left:13px;top:1px;
        width:5px;height:5px;border-radius:50%;background:#1f130d}
      .bobbin .span{background:linear-gradient(#cb331a,#ffc18d,#ae280c)}
      .bobbin .carriage:before{content:"";position:absolute;width:4px;top:30px;height:14px;
        background:linear-gradient(90deg,#cb331a,#ffc18d,#ae280c)}
      .bobbin .bottom:before{bottom:30px;top:auto}
      .brackets .handle{inset:5px 0;border-radius:3px;background:var(--finish)}
      .brackets .handle:before{content:"";position:absolute;inset:5px 3px;
        background:repeating-linear-gradient(90deg,#15080380 0 2px,#fff4 2px 3px,transparent 3px 5px)}
      .brackets .handle:after{left:calc(50% - 5px);width:9px;height:24px;border:3px solid var(--light);
        border-width:0 0 3px 4px;background:transparent}
      .brackets .bottom .handle:after{transform:rotate(180deg)}
      .brackets .span{opacity:.45;height:22px;top:37px;background:repeating-linear-gradient(90deg,var(--light) 0 3px,transparent 3px 5px)}
      .thermoscale .handle{inset:1px 3px;border-radius:50%;border:2px solid var(--light);
        background:radial-gradient(circle at 33% 28%,#fff 1%,var(--mark) 20%,#131314 88%)}
      .thermoscale .handle:after{width:12px;left:calc(50% - 6px);clip-path:polygon(0 0,100% 0,50% 100%)}
      .thermoscale .bottom .handle:after{transform:rotate(180deg)}
      .thermoscale .span{height:7px;top:44px;box-shadow:inset 0 1px 2px #fffc;
        background:linear-gradient(90deg,#55b9ff,#b0f2e6,#ffb766,#fa5d39)}
      @media(forced-colors:active){.track{opacity:1;appearance:auto}.axis i{display:none}}
    `
    const lane=(input,position)=>`<input class="track ${input}" type="range">
      <i aria-hidden="true" class="carriage ${position}"><i class="handle"></i><i class="pin"></i></i>`
    return {label:'Range',css,view:`
      <div class="target face"><div class="dial well"><div class="axis">
        <i class="span" aria-hidden="true"></i>${lane('low','top')}${lane('high','bottom')}
      </div></div></div>
      <div class="readout"><span data-label></span><output aria-hidden="true"></output></div>`}
  }
  bind(){
    for(const [selector,key] of [['.low','value'],['.high','end']]){
      const input=this.$(selector)
      input.oninput=e=>{
        e.stopPropagation()
        this[key]=input.valueAsNumber
        this.emit('input')
      }
      input.onchange=e=>{e.stopPropagation();this.emit('change')}
    }
    // The belt unwraps by the distance travelled at the spool radius.
    const axis=this.$('.axis')
    const update=()=>this.container.style.setProperty('--turns',(axis.clientWidth/(tau*16))+'turn')
    this.measure=new ResizeObserver(update)
    this.measure.observe(axis)
    update()
  }
  render(){
    const {min,step,value,end}=this
    const last=this.quantize(this.max)
    const fraction=v=>last===min?0:clamp((v-min)/(last-min))
    const english=!this.matches(':lang(ja)')
    const low=this.$('.low'),high=this.$('.high')
    Object.assign(low,{min,max:end,step,value})
    Object.assign(high,{min:value,max:last,step,value:end})
    low.setAttribute('aria-label',this.label+' '+(this.getAttribute('low-label')||(english?'Minimum':'下限')))
    high.setAttribute('aria-label',this.label+' '+(this.getAttribute('high-label')||(english?'Maximum':'上限')))
    for(const [n,k,selector] of [[value,'--lo','.top'],[end,'--hi','.bottom']]){
      this.container.style.setProperty(k,fraction(n)*100+'%')
      this.$(selector).style.setProperty('--spin','calc(var(--turns,0turn)*'+fraction(n)+')')
    }
    this.$('output').textContent=value+' – '+end
  }
  sync(){
    super.sync()
    const name=this.getAttribute('name')
    if(!this.api||!name||this.inactive)return
    const data=new FormData()
    data.append(name,String(this.value))
    data.append(name,String(this.end))
    this.api.setFormValue(data)
  }
}
define('karakuri-range',KarakuriRange)

/* @part compare */
// Two stationary image planes, one travelling gate. Authors can replace
// either example with a named slot. The native range handles focus and touch.
class KarakuriCompare extends NumericInstrument {
  get value(){
    return this.hasAttribute('value')?super.value:this.quantize(this.min+(this.max-this.min)/2)
  }
  set value(n){super.value=n}
  design(){
    const css=`
      :host{--size:336px}
      .face{display:block;border-radius:17px;padding:9px}
      .window{display:block;position:relative;border-radius:10px;isolation:isolate;overflow:hidden;
        width:100%;aspect-ratio:1.87;min-height:126px;direction:ltr}
      .plane,.scene,slot{position:absolute;display:block;inset:0;pointer-events:none}
      .plane{overflow:hidden;background:#181717}
      .before{clip-path:inset(0 calc(100% - var(--at)) 0 0)}
      .scene{background:radial-gradient(ellipse at 50% 30%,#26455d,#0b1728)}
      .scene:before{content:"";position:absolute;inset:7% 14%;background:center/contain no-repeat;
        filter:drop-shadow(0 3px 3px #06030073)}
      .before .scene{background:radial-gradient(ellipse at 50% 10%,#633d27,#201510)}
      .alloy .before .scene:before{background-image:var(--gold-cog18)}
      .alloy .after .scene:before{background-image:var(--silver-cog18)}
      .alloy .scene:after{content:"";position:absolute;inset:43% 40%;background:var(--screw) center/contain no-repeat}
      .foliage .scene{background:linear-gradient(150deg,#fff7dd,#e8c6a2)}
      .foliage .before .scene{background:linear-gradient(150deg,#faffec,#bddabe)}
      .foliage .scene:before{background-image:var(--mini-acer);inset:4% 8%}
      .foliage .before .scene:before{filter:hue-rotate(90deg) saturate(.8) drop-shadow(0 3px 3px #07070157)}
      .enamel .scene{background:linear-gradient(150deg,#fffbef,#e9e5dc)}
      .enamel .scene:before{background-image:var(--mini-aka);inset:5%}
      .enamel .after .scene:before{filter:hue-rotate(202deg) saturate(.92) drop-shadow(0 3px 3px #07070145)}
      .nocturne .scene{background:radial-gradient(ellipse at 46% 100%,#537695,#101637)}
      .nocturne .before .scene{background:linear-gradient(#a6cced,#f4f9ff)}
      .nocturne .scene:before{background-image:var(--mini-snowhare);inset:8%}
      .nocturne .after .scene:before{filter:brightness(.68) drop-shadow(0 0 9px #e8edffa8)}
      ::slotted(*){display:block;width:100%;height:100%;object-fit:var(--karakuri-fit,cover);margin:0;pointer-events:none}
      .rule{position:absolute;inset:0 auto 0 var(--at);width:3px;transform:translateX(-50%);
        background:var(--light);box-shadow:0 0 2px 1px #000a}
      .runner{display:block;position:absolute;left:var(--at);top:50%;width:0;height:0}
      .runner:before,.runner:after{content:"";position:absolute;width:7px;height:7px;top:-4px;
        border:3px solid white;border-width:0 0 3px 3px;filter:drop-shadow(0 1px 2px #111)}
      .runner:before{right:22px;transform:rotate(45deg)}
      .runner:after{left:22px;transform:rotate(225deg)}
      .axle{width:61px;height:61px;inset:0;transform:translate(-50%,-50%) rotate(calc(var(--travel,720deg)*var(--fraction)));
        filter:drop-shadow(0 1px 2px #0008)}
      .pin{position:absolute;transform:translate(-50%,-50%);top:0;left:0}
      .foliage .runner{top:80%}
      .enamel .runner{top:82%}
      .runner .axle{border-radius:50%;background-color:transparent}
      .foliage .axle{width:72px;height:72px}
      .enamel .axle{width:56px;height:56px}
      .enamel .pin{width:15px;height:15px;background-image:var(--ruby)}
      .nocturne .runner{top:72%}
      .nocturne .arm{position:absolute;bottom:0;left:-3px;height:34px;width:6px;transform-origin:50% 100%;
        background:var(--finish);transform:rotate(calc((var(--fraction) - .5)*108deg))}
      .nocturne .arm:before{content:"";position:absolute;top:-4px;left:-5px;
        width:16px;height:16px;background:var(--screw) center/contain no-repeat}
      .target .under{appearance:none;width:calc(100% + 44px);left:-22px;touch-action:pan-y;cursor:ew-resize}
      .under::-webkit-slider-thumb{appearance:none;width:44px;height:44px}
      .under::-moz-range-thumb{width:44px;height:44px;border:none}
      .caption{display:flex;align-items:center;justify-content:space-between;gap:9px;overflow-wrap:anywhere;margin-top:10px}
      output{font:700 16px/1.2 ui-monospace,monospace}
      @media(forced-colors:active){.rule{background:CanvasText}.runner{outline:2px solid CanvasText}}
    `
    return {label:'Compare',css,view:`
      <label class="target face"><span class="window">
        <span class="plane after"><slot name="after"><i class="scene" aria-hidden="true"></i></slot></span>
        <span class="plane before"><slot name="before"><i class="scene" aria-hidden="true"></i></slot></span>
        <i aria-hidden="true" class="rule"></i>
        <i aria-hidden="true" class="runner"><i class="axle"></i><i class="arm"></i><i class="pin"></i></i>
        <input type="range" class="under">
      </span></label>
      <div class="caption"><span data-label></span><output aria-hidden="true"></output></div>`}
  }
  bind(){
    this.input=this.$('input')
    this.rolling(this.$('.window'),width=>width)
    this.input.oninput=e=>{
      e.stopPropagation()
      this.value=this.input.valueAsNumber
      this.emit('input')
    }
    this.input.onchange=e=>{e.stopPropagation();this.emit('change')}
  }
  render(){
    const {min,max,step,value,fraction}=this
    Object.assign(this.input,{min,max,step,value})
    this.input.setAttribute('aria-label',this.label)
    const percent=Math.round(fraction*100)+'%'
    this.input.setAttribute('aria-valuetext',percent)
    this.$('output').textContent=percent
    this.container.style.setProperty('--fraction',fraction)
    this.container.style.setProperty('--at',fraction*100+'%')
  }
}
define('karakuri-compare',KarakuriCompare)

/* @part adjust */
class KarakuriSlider extends NumericInstrument {
  design(){
    const css=`
      :host{--size:278px}
      .target{display:block;position:relative;border-radius:15px;padding:15px}
      .fader .track{display:block;position:relative;height:50px;border-radius:12px;overflow:hidden}
      .ticks{position:absolute;top:7px;bottom:7px;left:22px;right:22px;
        background:linear-gradient(var(--tint),var(--tint)) left 50% / var(--at) 4px no-repeat,
          repeating-linear-gradient(to right,#fffb 0 1px,transparent 1px 10%) left top/100% 5px no-repeat,
          repeating-linear-gradient(to right,#fffc 0 1px,transparent 1px 5%) left bottom/100% 3px no-repeat}
      .ticks:before{content:"";position:absolute;left:0;right:0;top:calc(50% - 3px);height:6px;
        background:linear-gradient(90deg,var(--light) var(--at),#09090a var(--at));border-radius:4px}
      .rail{display:block;position:absolute;left:22px;right:22px;top:50%}
      .fader .axle{left:var(--at);top:0;width:62px;height:62px;
        transform:translate(-50%,-50%) rotate(calc(var(--fraction)*var(--travel,720deg)));filter:drop-shadow(0 2px 2px #000)}
      .fader .pin{position:absolute;left:var(--at);top:0;transform:translate(-50%,-50%)}
      .under{cursor:ew-resize;touch-action:pan-y}
      .fader input{width:calc(100% - 59px);left:29.5px}
      input::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px}
      .dial .target{width:148px;height:148px;border-radius:50%;margin:0 auto;padding:10px}
      .dial .track{width:100%;height:100%;display:block;border-radius:50%}
      .graduations{display:block;position:absolute;inset:15px;border-radius:50%;background:repeating-conic-gradient(from -135deg,#fff2ce 0deg 1.3deg,transparent 1.3deg 13.5deg);
        mask:radial-gradient(circle at center,transparent 60%,black 61%),conic-gradient(from -135deg,black 271.4deg,transparent 271.5deg);
        mask-composite:intersect}
      .knob{inset:16%;transform:rotate(var(--rotation))}
      .mark{display:block;position:absolute;bottom:24px;left:calc(50% - 3px);width:6px;height:6px;border-radius:50%;background:var(--light)}
      .value{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:6px 14px;overflow-wrap:anywhere;margin-top:12px}
      output{font:700 17px/1.1 ui-monospace,monospace;min-width:3ch}
      @media(forced-colors:active){.under{opacity:1}}
    `
    return {css,view:`<label class="target face"><i class="track well" aria-hidden="true">
      ${this.scene==='fader'?'<b class="ticks"></b><b class="rail"><i class="axle"></i><i class="pin"></i></b>':
        '<b class="graduations"></b><b class="knob"></b><b class="mark"></b>'}
      </i><input class="under" type="range"></label>
      <div class="value"><span data-label></span><output aria-hidden="true"></output></div>`,label:'Level'}
  }
  bind(){
    const input=this.$('input')
    this.input=input
    if(this.scene==='fader')this.rolling(this.$('.rail'),width=>width)
    input.addEventListener('input',e=>{e.stopPropagation();this.value=input.valueAsNumber;this.emit('input')})
    input.addEventListener('change',e=>{e.stopPropagation();this.emit('change')})
    if(this.scene==='dial'){
      let pointer,changed
      const update=e=>{
        if(pointer!==e.pointerId||this.inactive)return
        const b=input.getBoundingClientRect()
        const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
        if(Math.hypot(x,y)<10)return
        const a=Math.atan2(x,-y)*180/Math.PI
        // The unused arc is a stop, not a shortcut from maximum to zero.
        const p=Math.abs(a)>135?(this.fraction>.5?1:0):clamp((a+135)/270)
        const old=this.value
        this.value=this.min+p*(this.max-this.min)
        if(this.value!==old){this.emit('input');changed=true}
      }
      input.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary||this.inactive)return
        e.preventDefault()
        input.focus({preventScroll:true})
        input.setPointerCapture(e.pointerId)
        pointer=e.pointerId;changed=false
        update(e)
      }
      input.onpointermove=update
      input.onlostpointercapture=()=>{
        pointer=null
        if(changed)this.emit('change')
        changed=false
      }
      input.style.touchAction='none'
      input.onclick=e=>e.preventDefault()
    }
  }
  render(){
    const {min,max,step,value}=this
    Object.assign(this.input,{min,max,step,value})
    this.input.setAttribute('aria-label',this.label)
    this.$('output').textContent=String(value)
    const p=this.fraction
    this.container.style.setProperty('--at',p*100+'%')
    this.container.style.setProperty('--fraction',p)
    this.container.style.setProperty('--rotation',(p*270-135)+'deg')
  }
}
define('karakuri-slider',KarakuriSlider)
class KarakuriStepper extends NumericInstrument {
  design(){
    const css=`
      :host{--size:238px}
      .face{display:flex;position:relative;align-items:center;gap:7px;border-radius:19px;padding:10px}
      button{border-radius:50%;height:46px;width:46px;flex:none;display:grid;place-items:center;
        color:#fff9ea;box-shadow:inset 0 2px 2px #fff4,0 3px 2px #100d0a85;transition:transform .15s;
        font:500 26px/1 system-ui;user-select:none}
      button:enabled:active{transform:translateY(2px)}
      button:disabled{color:#b9b3a7}
      .counter{height:48px;flex:1;min-width:0;overflow:hidden;position:relative;display:grid;place-items:center;border-radius:7px}
      .number{position:relative;z-index:1;font:700 24px/1 ui-monospace,monospace;letter-spacing:.055em;font-variant-numeric:tabular-nums}
      .drum .counter{background:linear-gradient(#080706,#413b34 50%,#1e1a18 51%,#110e0d)}
      .counter:after{content:"";position:absolute;left:0;top:50%;height:1px;width:100%;background:#0006}
      .vernier .counter{border-radius:25px;background:#22201d}
      .vernier .counter:after{display:none}
      .vernier .axle{top:-8px;left:-12px;width:66px;height:66px;transition:transform .25s;transform:rotate(var(--turn))}
      .vernier .number{margin-left:30px}
      [data-label]{display:block;text-align:center;margin-bottom:9px;overflow-wrap:anywhere}
      @media(forced-colors:active){button:disabled{color:GrayText}}
    `
    const view=`<span data-label></span><div class="face">
      <button type="button" class="well">−</button><div class="counter well" role="status" aria-atomic="true">
        ${this.scene==='vernier'?'<i class="axle" aria-hidden="true"></i>':''}
        <span class="number"></span></div><button type="button" class="well">+</button></div>`
    return {css,view,label:'Quantity'}
  }
  bind(){
    this.keys=[...this.shadowRoot.querySelectorAll('button')]
    this.keys.forEach((button,i)=>{
      button.onclick=()=>{
        if(this.inactive||button.disabled)return
        const direction=i?1:-1
        this.value=this.value+direction*this.step
        if(button.disabled)this.keys[1-i].focus({preventScroll:true})
        this.commit()
        this.animatePart(this.$('.number'),[{transform:'translateY('+direction*26+'px)'},{transform:'none'}],
          {duration:180,easing:'ease-out'})
      }
    })
  }
  render(){
    const n=this.value
    this.keys.forEach((b,i)=>{
      b.setAttribute('aria-label',this.label+(i?' +':' −'))
      b.disabled=!!this.inactive||(i?n+this.step>this.max+this.step*1e-9:n<=this.min)
    })
    this.$('.counter').setAttribute('aria-label',this.label)
    const read=this.$('.number')
    read.textContent=Number.isInteger(n)&&n>=0?String(n).padStart(2,'0'):String(n)
    read.style.fontSize=Math.min(24,75/Math.max(1,read.textContent.length))+'px'
    this.container.style.setProperty('--turn',(n-this.min)/this.step*30+'deg')
  }
}
define('karakuri-stepper',KarakuriStepper)

/* @part readouts */
// Readouts expose a single accessible value. Decorative scale marks and the
// extra positions on each number wheel stay out of the accessibility tree.
class KarakuriMeter extends NumericInstrument {
  design(){
    const boiler=this.scene==='boiler'
    const scale=Array.from({length:31},(_,i)=>{
      const major=i%5===0
      return `<path transform="rotate(${(i-15)*6} 100 94)" d="M100 13v${major?13:6}" stroke="${i>=26?'#fa7759':'#ffefc9'}" stroke-width="${major?2.8:1.2}"/>`
    }).join('')
    const css=`
      :host{--size:240px}
      .unit{padding:10px;border-radius:22px}
      .boiler{border-radius:50% 50% 13% 13% / 70% 70% 18% 18%}
      .well{position:relative;overflow:hidden;border-radius:14px;padding:0 10px 9px}
      .boiler .well{border-radius:inherit;background:radial-gradient(ellipse at bottom,#3a3c39,#1d2020 74%,#090e10)}
      .dial{display:block;width:100%;overflow:visible}
      .needle{transform-origin:100px 94px;transform:rotate(calc((var(--pos) - .5)*180deg));transition:transform .42s cubic-bezier(.18,.68,.35,1)}
      .line{display:flex;align-items:center;justify-content:center;font-size:13px;gap:8px;min-height:28px;padding:4px 0 0}
      .val{font:700 17px/1.25 ui-monospace,monospace;letter-spacing:.035em;color:#fff3cd}
      .pin{position:absolute;bottom:11px;left:9px}
      .pin+.pin{right:9px;left:auto}
      .boiler .line{padding-inline:14px}
      .unit:not(.boiler) .well{padding:13px 15px}
      .beam{height:63px;position:relative;background:linear-gradient(to top,#c2b18c52 1px,transparent 1px) 0 0/100% 50%}
      .arm{position:absolute;width:90%;left:5%;top:45%;height:7px;border-radius:6px;transform:rotate(calc((var(--pos) - .5)*26deg));transition:transform .35s}
      .weight{position:absolute;left:var(--at);top:50%;transform:translate(-50%,-50%);width:15px;height:20px;border-radius:3px;transition:left .35s}
      .weight:after{content:"";position:absolute;top:-6px;left:50%;border:4px solid transparent;border-top-color:#fa806c;transform:translateX(-50%)}
      .support{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:36px;height:42px;clip-path:polygon(45% 0,55% 0,100% 100%,0 100%)}
      .pivot{top:50%;left:50%;transform:translate(-50%,-50%);width:16px;height:16px}
      .ruler{height:9px;background:repeating-linear-gradient(to right,#ffefc9 0 1px,transparent 1px 5%);border-right:1px solid #ffefc9}
      .tube{margin:9px 0;height:21px;background:#0f1413;box-shadow:inset 0 1px 2px #000,0 1px #fff4;border-radius:18px;overflow:hidden;position:relative}
      .tube:after{content:"";position:absolute;inset:2px 3px;border-radius:18px;background:linear-gradient(#fff2 0%,#fff9 22%,#fff1 35%,transparent 48%,#0006)}
      .liquid{display:block;height:100%;width:var(--at);background:linear-gradient(90deg,#0d736b,#6feacc);border-right:2px solid #ddfff4;transition:width .33s}
      .column .line,.fulcrum .line{justify-content:space-between}
    `
    const tool=boiler?`<svg class="dial" viewBox="0 0 200 113" aria-hidden="true">
        <path d="M12 94a88 88 0 0 1 176 0" fill="none" stroke="#f3ebd363"/>${scale}
        <g font-size="14" font-family="ui-monospace,monospace" fill="#fff3cd" text-anchor="middle"><text x="100" y="45" class="middle"></text><text x="22" y="110" class="low"></text><text x="178" y="110" class="high"></text></g>
        <g class="needle"><path d="M99 15h2l3 79 3 14H93l3-14Z" fill="#f9784e" stroke="#54291b"/><circle cx="100" cy="94" r="9" fill="#211911" stroke="var(--light)" stroke-width="2"/><circle cx="100" cy="94" r="4" fill="var(--tint)"/></g>
      </svg>`:this.scene==='fulcrum'?
      '<div class="beam"><i class="support metal"></i><i class="metal arm"><i class="weight metal"></i></i><i class="pin pivot"></i></div>':
      '<div class="ruler"></div><div class="tube"><i class="liquid"></i></div>'
    const view=`<div class="well" role="meter"><div aria-hidden="true">${tool}</div>
      <div class="line"><span class="cut" data-label></span><span class="val cut"></span></div>
      ${boiler?'<i class="pin"></i><i class="pin"></i>':''}</div>`
    return {css,view,label:'Level'}
  }
  bind(){this.container.classList.add('face')}
  render(){
    const {min,max,fraction,value}=this
    const gauge=this.$('.well')
    gauge.setAttribute('aria-label',this.label)
    for(const [prop,n] of Object.entries({min,max,now:value}))gauge.setAttribute('aria-value'+prop,n)
    this.$('.val').textContent=value
    if(this.scene==='boiler'){
      for(const [cls,v] of [['low',min],['high',max],['middle',Number(((min+max)/2).toPrecision(8))]]){
        this.$('.'+cls).textContent=String(v).length>5?'':v
      }
    }
    this.container.style.setProperty('--pos',fraction)
    this.container.style.setProperty('--at',fraction*100+'%')
  }
}
define('karakuri-meter',KarakuriMeter)

class KarakuriCounter extends NumericInstrument {
  get max(){return this.hasAttribute('max')?super.max:Math.max(99999,this.min+1)}
  set max(value){super.max=value}
  design(){
    const css=`
      :host{--size:270px}
      .unit{padding:11px;border-radius:15px}
      .well{display:flex;gap:5px;align-items:center;padding:9px;border-radius:10px}
      .well>.pin{align-self:center}
      .panel{overflow:hidden;flex:auto;min-width:0}
      .wheels{display:flex;gap:3px;align-items:center;justify-content:center}
      .window{flex:1;min-width:0;position:relative;overflow:hidden;border-radius:4px;font:700 25px/1 ui-monospace,monospace;text-align:center;height:46px}
      .window:after{content:"";position:absolute;inset:0;box-shadow:inset 0 2px 4px #000c,inset 0 -3px 6px #0008;border-radius:inherit}
      .number{display:grid;place-items:center;position:absolute;inset:0}
      .miles .window{background:linear-gradient(#86775f,#fff4d9 40%,#f3e7cd 64%,#8f7f69);color:#221f1e}
      .miles .window:last-child{color:#8b2121}
      .name{display:block;font-size:12px;text-align:center;margin:6px 0 0;color:#f3e5c8}
      .gear{position:relative;flex:0 0 23px;height:34px;overflow:hidden}
      .gear i{width:61px;height:61px;inset:-14px -19px;transition:transform .4s;transform:rotate(var(--spin))}
      .flaps .window{background:linear-gradient(#69635b,#443f39 49%,#231f1a 50%,#3c3834)}
      .flaps .window:after{background:linear-gradient(transparent 48%,#0b0a09 49% 51%,#fffa 52%,transparent 53%)}
      .punch .panel{padding:4px 0;background:linear-gradient(90deg,#b8a98b,#fff9df 12%,#fff5d0 90%,#b9a881);color:#2c2922}
      .punch .window{font:600 22px/1 ui-monospace,monospace;height:35px}
      .punch .window:after{box-shadow:none;border-right:1px dashed #6e61552b}
      .punch .panel:before,.punch .panel:after{content:"";display:block;height:5px;background:radial-gradient(circle,#24201c 2px,transparent 2.4px) center/11px 5px}
      .punch .name{color:#553522;border-top:1px solid #a5997c;margin:0 9px 4px;padding-top:3px}
      .text{text-align:center;overflow-wrap:anywhere;font:600 15px ui-monospace,monospace}
      .punch .text{color:#2c2922}
    `
    const side=this.scene==='miles'?'<span class="gear"><i class="axle"></i></span>':'<i class="pin"></i>'
    const view=`<div class="well">${side}<div class="panel"><output class="wheels"></output><span class="name cut" data-label></span></div>${side}</div>`
    return {css,view,label:'Count'}
  }
  bind(){
    this.container.classList.add('face')
    this.last=null
  }
  render(){
    const n=this.value, out=this.$('output')
    out.setAttribute('aria-label',this.label)
    out.setAttribute('aria-live','polite')
    out.setAttribute('aria-atomic','true')
    const number=Number.isInteger(n)&&n>=0&&n<=99999?String(n).padStart(5,'0'):''
    if(!number){
      out.className='text'
      out.textContent=n
      this.last=null
      return
    }
    if(this.last===null){
      out.className='wheels'
      out.innerHTML='<span class="window"><span class="number"></span></span>'.repeat(5)
    }
    const dir=n<this.last?-1:1
    for(const [i,cell] of [...out.children].entries()){
      const digit=cell.firstElementChild
      if(digit.textContent===number[i])continue
      const old=digit.textContent
      digit.textContent=number[i]
      if(!old||reduced()||!digit.animate)continue
      const opts={duration:280+(4-i)*32,easing:'cubic-bezier(.2,.6,.35,1)'}
      const flip=this.scene==='flaps',punch=this.scene==='punch'
      const offset=v=>flip?'perspective(80px) rotateX('+v*89+'deg)':punch?'translateX('+v*100+'%)':'translateY('+v*100+'%)'
      digit.getAnimations().forEach(a=>a.cancel())
      if(cell.lastElementChild!==digit)cell.lastElementChild.remove()
      const ghost=digit.cloneNode()
      ghost.setAttribute('aria-hidden','true')
      ghost.textContent=old;cell.append(ghost)
      this.animatePart(ghost,[{transform:'none'},{transform:offset(-dir),opacity:0}],opts,()=>ghost.remove())
      this.animatePart(digit,[{transform:offset(dir),opacity:0},{transform:'none'}],opts)
    }
    this.last=n
    this.container.style.setProperty('--spin',n*30+'deg')
  }
}
define('karakuri-counter',KarakuriCounter)

/* @part fields */
// Every picker uses the platform field. Decoration stays outside the editable
// text area so selection, IME composition and OS pickers keep working.
class KarakuriField extends Instrument {
  design(){
    const kind=this.kind
    const {art,style,label,update}=registry.ornaments?.[this.scene]?.(this.scene)??this.ornament()
    this.readout=update??this.update
    const control=kind==='select'?'<select></select>':'<input type="'+kind+'">'
    const css=`
      :host{--size:284px}
      .target{display:flex;align-items:center;gap:9px;position:relative;padding:10px;border-radius:17px}
      .well{position:relative;min-width:0;flex:1;display:flex;align-items:center;border-radius:9px;overflow:hidden;min-height:46px}
      .motif{position:relative;flex:none;width:48px;height:48px;pointer-events:none;color:#fff2ce}
      .notch{position:absolute;inset:0;border-radius:50%;background:linear-gradient(#151619,#3b3531);box-shadow:inset 0 2px 5px #0d0806,0 1px 1px #fff7}
      input,select{border:0;margin:0;padding:0 10px;min-width:0;width:100%;border-radius:9px;background:transparent;color:inherit;
        height:46px;font:600 16px/1.25 system-ui,sans-serif;outline:0!important;color-scheme:dark}
      option{background:#211d19;color:#fff6e0}
      input[type=search]{cursor:text}
      input::placeholder{color:#eee5d4;opacity:.85}
      .read{min-width:0;flex:1}
      .caption{display:block;font-size:12px;text-align:left;padding:3px 9px 0;line-height:1.25;color:#f9e5ba}
      input[type=date],input[type=time]{height:34px;padding:0 5px 2px 8px;font-size:16px;display:block}
      @media(forced-colors:active){.target:focus-within{outline:3px solid Highlight}.motif{forced-color-adjust:none}}
      ${style}
    `
    const caption=['date','time'].includes(kind)?'<span data-label class="caption cut"></span>':''
    const view=`<label class="face target">
        <span aria-hidden="true" class="motif">${art}</span>
        <span class="well"><span class="read">${caption}${control}</span></span>
      </label>`
    return {css,view,label}
  }
  get value(){
    if(this.kind==='select'||this.localName==='karakuri-select'){
      const n=Number(this.getAttribute('value'))
      return Number.isInteger(n)&&n>=0&&n<this.choices.length?n:0
    }
    const raw=this.getAttribute('value')||''
    if(this.localName==='karakuri-search')return raw.replace(/[\r\n]/g,'')
    // The browser normalises time, colour and invalid calendar dates.
    const input=this.$('input')
    if(input&&this.reading)return input.value
    const formatter=this.formatter??=document.createElement('input')
    formatter.type=this.localName.slice(9)
    formatter.value=raw
    return formatter.value
  }
  set value(next){this.setAttribute('value',String(next??''))}
  get choices(){
    const values=(this.getAttribute('options')||'').split('|').map(s=>s.trim()).filter(Boolean)
    return values.length?values:['A','B','C']
  }
  bind(){
    const input=this.$('input,select')
    this.previous=undefined
    if(this.kind==='select')this.choices.forEach((name,i)=>input.add(new Option(name,String(i))))
    for(const type of ['input','change'])input.addEventListener(type,e=>{
      e.stopPropagation()
      this.reading=true
      try{this.value=input.value}finally{this.reading=false}
      this.emit(type)
    })
    if(this.kind==='search')input.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!e.isComposing&&!e.repeat&&!this.inactive){
        this.emit('search')
      }
    })
  }
  render(){
    const input=this.$('input,select')
    input.setAttribute('aria-label',this.label)
    if(this.kind==='search')input.placeholder=this.label
    if(this.kind==='date'||this.kind==='time'){
      for(const key of ['min','max','step']){
        if(this.hasAttribute(key))input.setAttribute(key,this.getAttribute(key))
        else input.removeAttribute(key)
      }
    }
    const n=this.value
    if(!this.reading&&input.value!==String(n))input.value=n
    this.readout(n,this.previous)
    this.previous=n
    if(this.api?.setValidity){
      if(input.validity.valid||this.inactive)this.api.setValidity({})
      else{
        const flags={}
        for(const key of ['rangeUnderflow','rangeOverflow','stepMismatch','badInput'])if(input.validity[key])flags[key]=true
        this.api.setValidity(flags,input.validationMessage,input)
      }
    }
  }
  pulse(el,frames,duration=265){
    if(reduced()||!el?.animate)return
    el.getAnimations().forEach(a=>a.cancel())
    this.animatePart(el,frames,{duration,easing:'ease-out'})
  }
}

/* @part selection */
class KarakuriSelect extends KarakuriField {
  ornament(){
    const design={
      telegraph:'<span class="notch"></span><i class="knob"></i><i class="hand"></i>',
      shuttle:'<span class="notch"><i class="axle"></i><i class="pin"></i></span><i class="rack metal"></i>',
      sign:'<i class="rod" style="left:25%"></i><i class="rod" style="left:75%"></i><i class="pin"></i><i class="board"></i>'
    }
    const style=`
      .knob,.hand,.axle,.rack,.board{transition:transform .36s cubic-bezier(.2,.74,.23,1)}
      .knob{transform:rotate(var(--angle))}
      .hand{position:absolute;top:50%;left:50%;height:18px;width:4px;margin:-18px -2px;border-radius:4px;background:#def9ef;
        border:1px solid #27403b;transform-origin:center bottom;transform:rotate(var(--angle))}
      .shuttle .motif{height:55px;width:52px;overflow:hidden;border-radius:11px}
      .shuttle .notch{overflow:hidden;border-radius:10px}
      .shuttle .axle{inset:-10px -6px -9px -16px;transform:rotate(var(--angle))}
      .shuttle .pin{position:absolute;left:10px;top:22px}
      .rack{display:block;position:absolute;left:34px;top:-28px;width:13px;height:110px;transform:translateY(var(--drive));border-radius:3px}
      .rack:after{content:"";position:absolute;right:100%;height:100%;width:5px;background:repeating-linear-gradient(to bottom,var(--tint) 0 5px,transparent 5px 10px)}
      .sign .motif{width:44px}
      .sign .pin{position:absolute;left:50%;transform:translateX(-50%);top:-1px}
      .sign .rod{position:absolute;top:6px;width:3px;height:20px;background:#352916}
      .board{position:absolute;display:grid;place-items:center;inset:12px 0 0;border-radius:5px;
        background:linear-gradient(#493929,#201b17);border:2px solid #d8c399;box-shadow:0 2px 2px #25190061;
        font:700 18px/1 ui-monospace,monospace;font-style:normal}
    `
    return {style,art:design[this.scene],label:'Choose'}
  }
  update(n,old){
    const f=n/Math.max(1,this.choices.length-1)-.5
    const {style}=this.container
    style.setProperty('--angle',f*(this.scene==='telegraph'?265:158)+'deg')
    style.setProperty('--drive',f*52+'px')
    if(this.scene==='sign'){
      const board=this.$('.board')
      board.textContent=String(n+1).padStart(2,'0')
      board.style.fontSize=n<99?'18px':'12px'
      if(n!==old&&old!==undefined)this.pulse(board,[{transform:'translateY(-9px) rotate(-7deg)'},{transform:'translateY(1px) rotate(2deg)'},{transform:'none'}],360)
    }
  }
}
define('karakuri-select',KarakuriSelect)

class KarakuriSearch extends KarakuriField {
  ornament(){
    const art=this.scene==='keys'?'<span class="keyboard">'+'<i class="key"></i>'.repeat(9)+'</span>':
      '<span class="notch"></span><i class="detail"></i><i class="glass"><i class="metal"></i></i>'
    const style=`
      :host{--size:305px}
      .keyboard{position:absolute;inset:-1px;display:grid;gap:2px;grid-template-columns:repeat(3,1fr);border-radius:8px;padding:4px;background:#241e19;box-shadow:inset 0 1px 4px #0a0605}
      .key{border:1px solid #cba774;border-radius:50%;aspect-ratio:1;background:radial-gradient(#f7ebce 0 14%,#544635 19%,#28211e 65%);box-shadow:0 2px 0 #000}
      .glass{position:absolute;inset:5px 13px 13px 5px;transition:transform .28s;border:3px solid #e5c489;box-shadow:0 0 0 2px #35251677,0 2px 4px #160d07;
        border-radius:50%;background:radial-gradient(ellipse at 33% 20%,#fff9,#55bcff20 45%,#b1ddfb60);transform:translateX(var(--x))}
      .glass i{width:7px;height:17px;position:absolute;left:20px;top:20px;border:1px solid #271f14;border-radius:4px;transform:rotate(-45deg);transform-origin:50% 0}
      .detail{position:absolute;left:16%;top:31%;height:12px;width:67%;background:repeating-linear-gradient(#dcc3a5 0 1px,transparent 1px 5px)}
      .loupe .target:focus-within .glass{scale:1.12}
    `
    return {style,art,label:'Search'}
  }
  update(n,old){
    const count=Array.from(n).length
    if(this.scene==='keys'){
      if(n!==old&&old!==undefined)this.pulse(this.shadowRoot.querySelectorAll('.key')[(count*5+4)%9],
        [{transform:'translateY(2px)',background:'#f6db9e'},{transform:'none'}],190)
    }else this.container.style.setProperty('--x',(-1+6*(1-Math.cos(count*.8)))+'px')
  }
}
define('karakuri-search',KarakuriSearch)

/* @part tint */
class KarakuriColor extends KarakuriField {
  ornament(){
    const style=`
      input{position:absolute;inset:0;opacity:0;height:100%;z-index:4}
      .read{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;flex-wrap:wrap}
      .caption{font-size:13px;padding:0;overflow-wrap:anywhere;white-space:normal}
      .code{display:inline-flex;align-items:center;gap:7px;color:#fff9ea}
      .code:before{content:"";display:block;width:16px;height:16px;border-radius:4px;background:var(--ink);border:1px solid #fffa}
      .lens{position:absolute;inset:4px;overflow:hidden;border-radius:50%;background:var(--ink);box-shadow:0 1px 2px #0007,inset 0 0 0 1px #160d06}
      .lens:after,.bulbglass:after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 1px 1px 5px #fff9,inset -2px -3px 6px #0006;
        background:radial-gradient(ellipse at 32% 24%,#fff9,transparent 18%)}
      .blades{position:absolute;inset:0;background:repeating-conic-gradient(#2a2927,#666460 49deg,#161514 50deg 51.428571deg);
        mask:radial-gradient(circle,transparent 0 43%,#000 45%)}
      .bulbglass{position:absolute;inset:4px 9px 14px;border:1px solid #f3e9c7;border-radius:50% 50% 44% 44%;
        background:var(--ink);box-shadow:0 0 12px var(--ink)}
      .bulbglass:before{content:"";position:absolute;inset:14px 9px 0;border:2px solid #ffedc0;border-bottom:0;transform:perspective(20px) rotateX(-25deg)}
      .thread{position:absolute;left:16px;top:32px;background:repeating-linear-gradient(170deg,#534935,#dad0ae 3px,#302f27 4px);width:16px;height:12px;border-radius:2px 2px 6px 6px}
    `
    const art='<span class="notch"></span>'+(this.scene==='prism'?'<i class="lens"><i class="blades"></i></i>':
      '<i class="bulbglass"></i><i class="thread"></i>')
    return {style,art,label:'Pick a colour'}
  }
  bind(){
    super.bind()
    const text=document.createElement('span')
    text.className='caption cut'
    text.dataset.label=''
    this.$('.read').append(text)
    const value=document.createElement('span')
    value.className='code mono'
    this.$('.read').append(value)
  }
  update(value,old){
    this.container.style.setProperty('--ink',value)
    this.$('.code').textContent=value.toUpperCase()
    if(this.scene==='prism'&&old&&old!==value)this.pulse(this.$('.blades'),[{transform:'scale(.55) rotate(-51deg)'},{transform:'none'}],330)
  }
}
define('karakuri-color',KarakuriColor)

/* @part pickers */
class KarakuriDate extends KarakuriField {
  ornament(){
    const art=this.scene==='calendar'?'<i class="sheet"></i>':
      '<i class="notch"><i class="axle"></i></i><i class="sheet"></i>'
    const style=`
      :host{--size:292px;container-type:inline-size}
      .sheet{display:grid;position:absolute;inset:4px 3px;place-items:center;background:linear-gradient(150deg,#fffcee,#e7d9b6);
        color:#2b201a;box-shadow:0 2px 0 #baaa89,0 4px 1px #553b23;border-radius:4px;font:800 21px/1 ui-monospace,monospace}
      .calendar .sheet{border-top:10px solid #953d27;transform-origin:top}
      .calendar .sheet:before,.calendar .sheet:after{content:"";position:absolute;top:-14px;left:7px;width:4px;height:10px;
        background:linear-gradient(90deg,#483323,#ece5d0,#483323);border-radius:2px}
      .calendar .sheet:after{left:auto;right:7px}
      .stampdate .sheet{inset:12px 6px;font-size:17px;box-shadow:0 2px 5px #231b0d98;border:1px solid #352312}
      .notch{overflow:hidden}
      .axle{inset:-2px;transform:rotate(var(--turn));transition:transform .45s}
      @container(max-width:227px){.motif{width:36px;height:36px}.sheet{font-size:15px}.stampdate .sheet{inset:9px 3px;font-size:13px}.target{padding:7px;gap:6px}
        input[type=date]{font-size:14px;padding-inline:4px}}
      @container(max-width:178px){.motif{display:none}}
    `
    return {art,style,label:'Date'}
  }
  update(n,old){
    const day=n.slice(-2)
    this.$('.sheet').textContent=day||'–'
    this.container.style.setProperty('--turn',Number(day)*30+'deg')
    if(n!==old&&old!==undefined)this.pulse(this.$('.sheet'),this.scene==='calendar'?
      [{transform:'perspective(90px) rotateX(-78deg)'},{transform:'none'}]:
      [{transform:'translateY(-5px)'},{transform:'none'}])
  }
}
define('karakuri-date',KarakuriDate)

class KarakuriTime extends KarakuriField {
  ornament(){
    const art=this.scene==='regulator'?
      '<i class="clock"><i class="short"></i><i class="long"></i><i class="pin"></i></i>':
      '<i class="box"></i><i class="box"></i>'
    const style=`
      :host{--size:275px;container-type:inline-size}
      .clock{display:block;position:absolute;inset:0;border:2px solid #2a1b0d;border-radius:50%;background:
        radial-gradient(#f8efd4 0 49%,transparent 50%),repeating-conic-gradient(#4c3a29 0 3deg,#f8efd4 3deg 30deg);
        box-shadow:0 1px 2px #250f0999,inset 0 1px 4px #53301299}
      .clock i{position:absolute}
      .clock .pin{inset:50%;transform:translate(-50%,-50%);width:8px;height:8px}
      .short,.long{left:50%;bottom:50%;background:#262523;height:28%;width:4px;margin-left:-2px;border-radius:3px;
        transform-origin:center bottom;transform:rotate(var(--hour));transition:transform .35s}
      .long{height:41%;background:#ab372f;width:2px;margin-left:-1px;transform:rotate(var(--minute))}
      .fliptime .motif{display:flex;align-items:center;width:65px;gap:3px}
      .box{display:grid;place-items:center;position:relative;flex:1;height:39px;box-shadow:0 2px 2px #160f09a0;
        background:linear-gradient(#4d4844,#252526 49%,#151514 50%,#433f3c);border-radius:4px;font:700 19px/1 ui-monospace,monospace}
      .box:after{content:"";position:absolute;top:50%;width:100%;height:1px;background:#100f0db3}
      @container(max-width:228px){.target{padding:7px;gap:6px}.fliptime .motif{width:49px}.box{font-size:15px}input[type=time]{font-size:14px;padding-inline:4px}}
      @container(max-width:192px){.motif,.fliptime .motif{display:none}}
    `
    return {art,style,label:'Time'}
  }
  update(n,old){
    const [h,m]=n.split(':').map(Number)
    const clock=this.$('.clock')
    if(clock){
      clock.hidden=!n
      clock.style.setProperty('--hour',((h%12)*30+m/2)+'deg')
      clock.style.setProperty('--minute',m*6+'deg')
    }else{
      this.shadowRoot.querySelectorAll('.box').forEach((box,i)=>{
        const value=n.split(':')[i]||'–'
        if(value!==box.textContent&&old!==undefined)this.pulse(box,
          [{transform:'perspective(120px) rotateX(84deg)'},{transform:'none'}],245)
        box.textContent=value
      })
    }
  }
}
define('karakuri-time',KarakuriTime)

/* @part playback */
// Play/pause control, deliberately silent. Host applications own playback
// and can mirror pause, end and error events back to the checked property.
class KarakuriPlayback extends Instrument {
  design(){
    const art={
      flywheel:'<span class="drive"><b><i class="pin"></i></b><b><i class="pin"></i></b></span>',
      metronome:'<span class="beat"><i class="pendulum metal"></i><b class="pin"></b></span>',
      reels:'<span class="tape"></span><i class="reel metal"><i class="pin"></i></i><i class="reel metal"><i class="pin"></i></i>',
      record:'<i class="disc"><i class="pin"></i></i><i class="arm metal"><i class="pin"></i></i>',
      cylinder:'<span class="music"><i class="axle"></i><i class="barrel"></i><i class="teeth"></i></span>'
    }
    const view=`<button type="button" class="face">
      <span class="well" aria-hidden="true">${art[this.scene]}</span>
      <span data-label></span><i class="action well" aria-hidden="true"></i></button>`
    const css=`
      :host{--size:305px;container-type:inline-size}
      button{display:grid;grid-template-columns:103px minmax(0,1fr) 41px;gap:10px;align-items:center;width:100%;padding:10px;border-radius:18px;
        font-size:14px;line-height:1.32;--run:paused}
      [data-label]{display:block;text-wrap:balance;font-size:13px;border-radius:8px;background:#201c18;color:#fff4df;padding:6px;overflow-wrap:anywhere}
      button:active:enabled{transform:translateY(1px)}
      button:hover:enabled .action{filter:brightness(1.25)}
      .active.visible button:enabled{--run:running}
      .well{position:relative;display:flex;align-items:center;justify-content:center;gap:7px;height:62px;overflow:hidden;border-radius:11px}
      .action{width:41px;height:41px;border-radius:50%;box-shadow:inset 0 2px 4px #100b07,0 1px 1px #fff7}
      .action:before{content:"";width:0;height:0;border-style:solid;border-width:9px 0 9px 14px;
        border-color:transparent transparent transparent #ffeece;margin-left:3px}
      .active .action:before{border:solid #9ce7c5;border-width:0 5px;width:5px;margin:0;height:16px;box-sizing:content-box}
      .reel,.disc{position:relative;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;
        animation:drive 2s linear infinite;animation-play-state:var(--run)}
      .reel:before{content:"";position:absolute;inset:4px;background:radial-gradient(circle at 50% 19%,#211b18 0 4px,transparent 4.5px),
        radial-gradient(circle at 25% 66%,#211b18 0 4px,transparent 4.5px),radial-gradient(circle at 75% 66%,#211b18 0 4px,transparent 4.5px)}
      .pin{position:relative}
      .tape{position:absolute;top:10px;bottom:7px;left:8px;right:8px;border-radius:25px;border:2px solid #c88c55;transform:perspective(95px) rotateX(9deg)}
      .disc{margin-right:16px;width:53px;height:53px;box-shadow:0 2px 4px #0b0604;background:
        radial-gradient(#19100d 8%,#b64425 9% 23%,#d58d3d 24% 28%,transparent 29%),
        conic-gradient(#ffffff2e,transparent 24%,#ffffff2e 50%,transparent 74%,#ffffff2e),
        repeating-radial-gradient(#070608 0 1px,#363533 1px 1.6px,#121012 1.6px 3px);animation-duration:1.8s}
      .disc:after{content:"";position:absolute;inset:38% 42% auto;height:1px;background:#ffedc6}
      .arm{width:6px;height:42px;position:absolute;top:10px;left:78%;transform:rotate(4deg);transform-origin:50% 5px;transition:transform .35s}
      .arm:after{content:"";position:absolute;left:-4px;bottom:-2px;background:var(--light);width:10px;height:11px;border-radius:3px}
      .arm .pin{position:absolute;top:0;left:-3px}
      .active .arm{transform:rotate(35deg)}
      .music{position:absolute;inset:0;display:grid;place-items:center}
      .axle{inset:0 auto 0 -18px;width:62px;animation:drive 2s linear infinite;animation-play-state:var(--run)}
      .barrel{position:absolute;width:65%;height:68%;left:26%;top:10%;border-radius:5px;border-inline:4px solid var(--tint);
        background:linear-gradient(#120b04b8,transparent 30%,#fff6 42%,transparent 54%,#100703c4),
        radial-gradient(circle at 4px 4px,#342315 1.5px,transparent 2px) 0 0/13px 18px,
        radial-gradient(circle at 10px 13px,#342315 1.5px,transparent 2px) 0 0/23px 18px,var(--tint);
        animation:scroll 2s linear infinite;animation-play-state:var(--run)}
      .teeth{position:absolute;left:29%;width:58%;bottom:12%;height:25%;border-bottom:4px solid var(--light);
        background:repeating-linear-gradient(to right,#d3cbb8 0 3px,transparent 3px 5px)}
      .drive{width:96px;height:60px;position:relative;display:block}
      .drive b{position:absolute;width:64px;aspect-ratio:1;top:50%;translate:-50% -50%;
        display:grid;place-items:center;animation:drive 3s linear infinite;animation-play-state:var(--run)}
      .drive b:first-child{left:32px;background:var(--cog18) center/contain}
      .drive b+b{left:74px;background:var(--pinion) center/contain;rotate:165deg;animation-duration:2s;animation-direction:reverse}
      .beat{position:relative;display:block;width:50px;height:51px;overflow:visible}
      .beat:before{content:"";position:absolute;inset:1px 1px 0;background:linear-gradient(90deg,#3a2011,#966140,#321b10);
        clip-path:polygon(41% 0,59% 0,100% 100%,0 100%)}
      .beat:after{content:"";position:absolute;inset:8px 21px 12px;background:repeating-linear-gradient(#f6dc99 0 1px,transparent 1px 4px)}
      .beat .pin{position:absolute;bottom:2px;left:19px;z-index:2}
      .pendulum{position:absolute;z-index:1;bottom:7px;width:4px;height:42px;left:22px;border-radius:3px;transform-origin:bottom;
        animation:beat .63s ease-in-out infinite alternate;animation-play-state:var(--run)}
      .pendulum:before{content:"";position:absolute;top:9px;left:-4px;border-radius:2px;width:12px;height:7px;
        background:linear-gradient(#fffae1,#db9e38,#774319);box-shadow:0 1px 2px #1108029c}
      @keyframes beat{from{transform:rotate(-36deg)}to{transform:rotate(36deg)}}
      @media(prefers-reduced-motion:reduce){.drive b,.pendulum{animation:none}}
      @keyframes drive{to{transform:rotate(360deg)}}
      @keyframes scroll{to{background-position:0 0,0 54px,0 54px,0 0}}
      @container(max-width:264px){button{padding:8px;grid-template-columns:minmax(0,1fr) 41px;gap:6px}
        button .well:first-child{grid-column:1/-1} .tape,.music{left:50%;right:auto;width:90px;translate:-50%}
        .arm{left:calc(50% + 28px)}}
    `
    return {view,css,label:'Play / pause'}
  }
  bind(){
    this.$('button').addEventListener('click',()=>{
      this.checked=!this.checked
      this.commit()
    })
    if(typeof IntersectionObserver==='undefined')this.container.classList.add('visible')
    else{
      this.measure=new IntersectionObserver(entries=>{
        for(const e of entries)if(e.target===this.container)this.container.classList.toggle('visible',e.isIntersecting)
      })
      this.measure.observe(this.container)
    }
  }
  render(){
    this.$('button').setAttribute('aria-pressed',String(this.checked))
  }
}
define('karakuri-playback',KarakuriPlayback)

/* @part disclosure */
// The panel contains user-supplied light DOM. No HTML is parsed from labels.
class KarakuriDisclosure extends Instrument {
  get open(){return this.hasAttribute('open')}
  set open(on){this.toggleAttribute('open',!!on)}
  design(){
    const view=`<div class="face">
      <button part="control" class="well" type="button" aria-controls="panel">
        <i class="device" aria-hidden="true">${this.scene==='lock'?'<b class="axle"></b>':'<b class="arm metal"></b>'}<b class="pin"></b></i>
        <span data-label></span><i class="arrow" aria-hidden="true"></i>
      </button>
      <div id="panel" part="panel" hidden><slot></slot></div>
    </div>`
    const css=`
      :host{--size:315px}
      .face{border-radius:14px;padding:7px}
      button{display:flex;text-align:start;align-items:center;gap:12px;padding:8px 16px 8px 13px;
        width:100%;min-height:54px;border-radius:9px}
      [data-label]{flex:1;overflow-wrap:anywhere}
      .device{width:33px;height:33px;display:grid;position:relative;place-items:center;flex:none}
      .arrow{width:10px;height:10px;border-right:2px solid;border-bottom:2px solid;transform:rotate(45deg);transition:transform .3s}
      [aria-expanded=true] .arrow{transform:rotate(225deg)}
      .axle{inset:-25%;transition:transform .42s}
      .pin{z-index:1}
      .hinge .device{border-radius:50%;background:#100e0d}
      .arm{width:7px;height:32px;transform:rotate(90deg);transition:transform .32s;border-radius:6px;position:absolute}
      [aria-expanded=true] .arm{transform:rotate(0)}
      [aria-expanded=true] .axle{transform:rotate(150deg)}
      #panel{background:#fffaf2;color:#261b16;border-radius:7px;margin-top:6px;
        padding:15px;text-align:left;font:400 14px/1.75 system-ui,sans-serif;overflow-wrap:anywhere}
    `
    return {view,css,label:'Details'}
  }
  bind(){
    this.button=this.$('button')
    this.button.onclick=()=>{
      if(this.inactive)return
      this.open=!this.open
      const panel=this.$('#panel')
      panel.getAnimations?.().forEach(animation=>animation.cancel())
      if(this.open){
        const doors=this.scene==='doors'
        this.animatePart(panel,[
          {clipPath:doors?'inset(0 50% 0 50%)':'inset(0 0 100%)'},{clipPath:'inset(0 0 0%)'}
        ],{duration:doors?450:this.scene==='scrollwork'?380:250,easing:'ease-out'})
      }
      this.emit('toggle')
    }
  }
  render(){
    this.button.setAttribute('aria-expanded',String(this.open))
    this.$('#panel').hidden=!this.open
  }
}
define('karakuri-disclosure',KarakuriDisclosure)

/* @part navigation */
// Panel identifiers are scoped to the shadow root, so copied instances can
// coexist. The three content slots take ordinary, author-supplied HTML.
class KarakuriTabs extends Instrument {
  get value(){
    const v=Number(this.getAttribute('value'))
    return Number.isInteger(v)&&v>=0&&v<=2?v:0
  }
  set value(v){this.setAttribute('value',String(v))}
  get options(){
    const labels=(this.getAttribute('options')||'').split('|').map(s=>s.trim()).filter(Boolean)
    return labels.length===3?labels:['I','II','III']
  }
  get focusTarget(){return this.keys?.[this.value]}
  design(){
    const positions=[0,1,2]
    const view=`<div class="face">
      <div class="well track" role="tablist">
        ${positions.map(i=>`<button part="tab" id="key${i}" type="button" role="tab" aria-controls="body${i}"><span class="cut"></span></button>`).join('')}
        <div class="index" aria-hidden="true">${['rail','gantry'].includes(this.scene)?'<b class="axle"></b><i class="pin"></i>':''}</div>
      </div>
      ${positions.map(i=>`<div id="body${i}" role="tabpanel" part="panel" aria-labelledby="key${i}" tabindex="0"><slot name="panel-${i}"></slot></div>`).join('')}
    </div>`
    return {label:'Sections',view,css:`
      :host{--size:344px}
      .face{padding:8px;border-radius:17px}
      .track{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));position:relative;border-radius:11px;
        padding-bottom:15px;isolation:isolate}
      button{min-height:47px;color:#e7ded2;min-width:0;padding:4px 6px;border-radius:8px;font-size:14px}
      button[aria-selected=true]{color:var(--light)}
      button:focus-visible{outline-offset:-3px}
      .track:after{content:'';position:absolute;bottom:9px;left:9%;right:9%;height:3px;background:#070607;
        border-bottom:1px solid #675341;border-radius:5px;z-index:-2}
      .index{position:absolute;width:33.3333%;bottom:11px;transform:translateX(calc(var(--v)*100%));
        transition:transform .42s cubic-bezier(.2,.75,.15,1);pointer-events:none}
      .axle,.pin{top:0;left:50%;width:36px;height:36px;transform:translate(-50%,-50%) rotate(calc(var(--v)*var(--travel,1.5turn)));
        transition:transform .42s cubic-bezier(.2,.75,.15,1)}
      .pin{width:9px;height:9px;position:absolute}
      [role=tabpanel]{margin-top:8px;border-radius:10px;padding:14px 16px;overflow-wrap:anywhere;
        text-align:start;color:#352b22;background:#fffaf0;font:400 14px/1.7 system-ui}
      .gantry .track{padding:44px 0 0}
      .gantry .track:after{top:27px;bottom:auto;left:5%;right:5%;height:5px;background:var(--finish);border:0}
      .gantry .index{top:16px;bottom:auto}
      .gantry .index:before{content:"";position:absolute;top:0;left:50%;transform:translate(-50%,-50%);border-radius:50%;
        width:27px;height:27px;background:#1d1b18}
      .gantry .index:after{content:"";position:absolute;top:15px;left:calc(50% - 6px);
        border:solid transparent;border-width:8px 6px 0;border-top-color:#f99144}
      .gantry .axle{width:42px;height:42px}
      .gantry button[aria-selected=true]{background:#1c594c;text-decoration:underline;text-underline-offset:4px}
      .folders .track{padding:16px 3px 0;gap:3px;background:#1e1915;overflow:hidden}
      .folders :is(.track:after,.index){display:none}
      .folders button{background:linear-gradient(170deg,#d4bd95,#bda579);color:#21190f;
        border-radius:8px 8px 0 0;position:relative;transform:translateY(8px);transition:transform .31s;padding-bottom:12px}
      .folders button:before{content:"";position:absolute;top:-4px;left:9%;width:43%;height:7px;background:#d4bd95;border-radius:5px 8px 0 0}
      .folders [aria-selected=true]{background:#fffaf0;color:#382715;transform:translateY(0);text-decoration:underline;text-underline-offset:5px}
      .folders [aria-selected=true]:before{background:#fffaf0}
      .folders [role=tabpanel]{margin-top:0;border-radius:0 0 11px 11px}
      .keybank .track{padding:3px 0}
      .keybank .track:after{display:none}
      .keybank button{color:#eee8df}
      .keybank [aria-selected=true]{color:white;text-shadow:0 1px 2px #061213}
      .keybank .index{background:linear-gradient(#366c58,#174234);inset:3px auto 3px 0;border-radius:9px;
        box-shadow:inset 0 1px 2px #ffffffa0,inset 0 -3px 3px #10080770,0 2px 5px #0007;z-index:-1}
      .keybank .index:after{content:'';display:block;position:absolute;bottom:5px;left:40%;right:40%;height:2px;background:var(--light)}
      @media(forced-colors:active){[aria-selected=true]{outline:2px solid Highlight;outline-offset:-3px}}
    `}
  }
  select(index){
    if(this.inactive)return
    const changed=this.value!==index
    this.value=index
    this.focus({preventScroll:true})
    if(changed)this.commit()
  }
  bind(){
    const options=this.options
    if(['rail','gantry'].includes(this.scene))this.rolling(this.$('.track'),width=>width/3)
    this.keys=Array.from(this.shadowRoot.querySelectorAll('[role=tab]'))
    this.keys.forEach((button,i)=>{
      button.firstElementChild.textContent=options[i]
      button.title=options[i]
      button.onclick=()=>this.select(i)
      button.onkeydown=event=>{
        const keys={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}
        if(!Object.hasOwn(keys,event.key)||event.altKey||event.metaKey||event.ctrlKey)return
        event.preventDefault()
        this.select(keys[event.key])
      }
    })
  }
  render(){
    const selected=this.value
    this.$('[role=tablist]').setAttribute('aria-label',this.label)
    this.keys.forEach((button,i)=>{
      button.setAttribute('aria-selected',String(i===selected))
      button.tabIndex=i===selected?0:-1
      const panel=this.$('#body'+i)
      panel.hidden=i!==selected
      panel.tabIndex=this.inactive?-1:0
    })
    this.container.style.setProperty('--v',String(selected))
  }
}
define('karakuri-tabs',KarakuriTabs)

// A page picker. Host applications supply the records and react to change.
class KarakuriPager extends Instrument {
  get max(){
    const n=Number(this.getAttribute('max'))
    return Number.isSafeInteger(n)&&n>0?Math.min(n,9999):5
  }
  set max(n){this.setAttribute('max',String(n))}
  get value(){
    const n=Math.floor(Number(this.getAttribute('value')))
    return Number.isFinite(n)?Math.min(this.max,Math.max(1,n)):1
  }
  set value(n){this.setAttribute('value',String(n))}
  design(){
    const view=`<nav class="face">
      <button type="button" class="well arrow" part="previous"><span aria-hidden="true">‹</span></button>
      ${this.scene==='waypoint'?'<i class="well compass" aria-hidden="true"><b class="pointer"></b><b class="pin"></b></i>':''}
      <span class="well list">
        ${this.scene==='roller'?'<i class="axle" aria-hidden="true"></i>':''}
        ${Array.from({length:3},()=>'<button type="button" part="number"></button>').join('')}
      </span>
      <button type="button" class="well arrow" part="next"><span aria-hidden="true">›</span></button>
    </nav>`
    return {label:'Page',view,css:`
      :host{--size:310px;container-type:inline-size}
      .face{padding:9px;border-radius:19px;display:flex;gap:6px;align-items:center}
      button{min-height:46px;min-width:0;border-radius:8px;font:700 16px/1 ui-monospace,monospace}
      button:focus-visible{outline-offset:-3px}
      .arrow{width:44px;font:700 29px/1 Georgia,serif;flex:none;border-radius:50%}
      .arrow span{display:block;transform:translateY(-2px)}
      .arrow:disabled{color:#aaa196}
      .arrow:enabled:active{transform:translateY(2px)}
      .list{flex:1;min-width:0;padding:4px;display:flex;position:relative;justify-content:center;border-radius:11px}
      .list button{flex:1;max-width:64px;position:relative;transition:color .2s,box-shadow .2s}
      [aria-current]{color:#fff;border:1px solid #fff4;box-shadow:inset 0 3px 3px #10070375;background:#1c5144}
      .roller .axle{width:54px;height:54px;top:0;left:-9px;transition:transform .32s;transform:rotate(var(--turn))}
      .roller .list{padding-left:36px;overflow:hidden}
      .roller button:not(.arrow){font-size:clamp(12px,5cqw,16px)}
      .folio .list button:not([aria-current]){background:linear-gradient(#f6eddb,#d0bda4);
        color:#2c211a;border:1px solid #433124;box-shadow:inset 0 -3px 2px #5f44274f}
      .folio .list button{border-radius:4px}
      .splice .list{padding:11px 4px;background:#161410;gap:3px}
      .splice .list:before,.splice .list:after{content:"";position:absolute;inset:3px 6px auto;
        height:5px;background:repeating-linear-gradient(90deg,#f7e4b0 0 6px,transparent 6px 12px);border-radius:1px;
        background-position:var(--feed) 0;transition:background-position .32s ease}
      .splice .list:after{top:auto;bottom:3px}
      .splice .list button{border-radius:3px;border:1px solid #a99b82}
      .splice [aria-current]{background:#ffeed1;color:#36210a;box-shadow:inset 0 0 0 3px #df9955}
      .waypoint .face{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-rows:auto auto}
      .waypoint .arrow{grid-row:1/3}.waypoint .arrow:last-child{grid-column:3}
      .waypoint .list{grid-row:2;grid-column:2}
      .compass{grid-row:1;grid-column:2;height:44px;overflow:hidden;position:relative;border-radius:45px 45px 2px 2px;
        justify-self:center;width:100%;max-width:88px}
      .compass:before{content:"";position:absolute;top:4px;left:4px;right:4px;aspect-ratio:1;border-radius:50%;
        background:repeating-conic-gradient(from -1deg,#fceac9 0 2deg,transparent 2deg 15deg);
        mask:radial-gradient(transparent 52%,#000 53%)}
      .pointer{position:absolute;bottom:3px;left:50%;margin-left:-1.5px;border-radius:4px;
        height:30px;width:3px;background:#faa35a;transform-origin:center bottom;transform:rotate(var(--heading));transition:transform .35s}
      .compass .pin{position:absolute;bottom:-2px;left:calc(50% - 5px)}
      @container(max-width:269px){.roller .axle{display:none}.roller .list{padding-left:4px}
        .face{gap:4px;padding:7px}}
      @container(max-width:221px){.list button:not([aria-current]){display:none}}
      @media(forced-colors:active){[aria-current]{outline:2px solid Highlight;outline-offset:-3px}}
    `}
  }
  bind(){
    const [prev,next]=this.shadowRoot.querySelectorAll('.arrow')
    this.prev=prev;this.next=next
    this.pages=Array.from(this.shadowRoot.querySelectorAll('.list button'))
    prev.onclick=()=>this.select(this.value-1,prev)
    next.onclick=()=>this.select(this.value+1,next)
    for(const el of this.pages)el.onclick=()=>this.select(Number(el.textContent),el)
  }
  select(value,trigger){
    if(this.inactive||this.value===value)return
    const direction=Math.sign(value-this.value)
    this.value=value
    const current=this.$('[aria-current]')
    if(trigger.disabled||this.pages.includes(trigger))current.focus({preventScroll:true})
    if(!reduced()&&this.scene==='folio')current.animate(
      [{transform:'perspective(120px) rotateY('+(-65*direction)+'deg)'},{transform:'none'}],{duration:240})
    this.commit()
  }
  render(){
    const {value,max}=this
    const ja=this.closest('[lang]')?.getAttribute('lang')?.toLowerCase().startsWith('ja')
    this.$('nav').setAttribute('aria-label',this.label)
    this.prev.disabled=!!this.inactive||value<=1
    this.next.disabled=!!this.inactive||value>=max
    this.prev.setAttribute('aria-label',ja?'前のページ':'Previous page')
    this.next.setAttribute('aria-label',ja?'次のページ':'Next page')
    const first=Math.max(1,Math.min(value-1,max-2))
    this.pages.forEach((button,i)=>{
      const page=first+i
      button.hidden=page>max
      button.textContent=String(page)
      button.style.fontSize=page>=1000?'11px':page>=100?'13px':''
      button.setAttribute('aria-label',this.label+' '+page+' / '+max)
      if(page===value)button.setAttribute('aria-current','page')
      else button.removeAttribute('aria-current')
    })
    this.container.style.setProperty('--turn',((value-1)*60)+'deg')
    if(this.scene==='waypoint')this.container.style.setProperty('--heading',(max===1?0:(value-1)/(max-1)*168-84)+'deg')
    if(this.scene==='splice')this.container.style.setProperty('--feed',-(value-1)*36+'px')
  }
}
define('karakuri-pager',KarakuriPager)

/* @part rating */
// Five native radios. The selected position also has a visible mark, so the
// result can be read independently of colour and motion.
class KarakuriRating extends Instrument {
  get value(){
    const n=Number(this.getAttribute('value'))
    return Number.isFinite(n)?Math.min(5,Math.max(0,Math.round(n))):0
  }
  set value(n){this.setAttribute('value',String(n))}
  design(){
    const wheels=this.scene==='wheels'
    const items=Array.from({length:5},(_,i)=>`<label class="target">
      <input class="under" name="score" value="${i+1}" type="radio">
      <span class="unitMark" aria-hidden="true">${wheels?'<b class="axle"></b><i class="pin"></i>':'<b class="ruby"></b>'}</span>
    </label>`)
    return {label:'Rating',view:`<div class="face" role="radiogroup"><div class="well">${items.join('')}</div></div>
      <span class="caption"><span data-label></span> <output aria-hidden="true"></output></span>`,css:`
      :host{--size:290px}
      .face{border-radius:34px;padding:8px}
      .well{border-radius:27px;padding:4px 9px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}
      .target{display:grid;position:relative;min-height:48px;place-items:center;cursor:pointer;border-radius:50%}
      .target:has(input:checked)::after{content:'';width:14px;height:3px;position:absolute;bottom:-2px;
        background:white;border-radius:3px}
      .caption{display:flex;justify-content:center;gap:12px;margin-top:10px;align-items:baseline;overflow-wrap:anywhere}
      output{flex:none;font:700 14px/1.4 ui-monospace,monospace}
      .wheels .unitMark{width:100%}
      .unitMark{display:grid;place-items:center;position:relative;width:min(100%,42px);aspect-ratio:1;
        transition:filter .25s,transform .3s;filter:saturate(0) brightness(.68)}
      .lit .unitMark{filter:drop-shadow(0 1px 3px #100807)}
      .axle{inset:-45.238095%;transition:transform .48s cubic-bezier(.2,.8,.25,1);transform:rotate(var(--turn))}
      .target:nth-child(2n) .axle{transform:rotate(calc(15deg - var(--turn)))}
      .pin{position:relative;width:10px;height:10px}
      .ruby{display:block;position:absolute;inset:4%;background:var(--ruby) center/contain no-repeat}
      .gems .unitMark{transform:translateY(2px) scale(.82)}
      .gems .lit .unitMark{transform:translateY(-1px) scale(1);filter:drop-shadow(0 0 4px #ff754c80)}
      @media(forced-colors:active){.target:has(input:checked){outline:2px solid Highlight}}
    `}
  }
  bind(){
    this.radios=Array.from(this.shadowRoot.querySelectorAll('input'))
    this.radios.forEach((el,i)=>{
      el.setAttribute('aria-label',(i+1)+' / 5')
      el.addEventListener('input',event=>{
        event.stopPropagation()
        if(el.checked){this.value=i+1;this.emit('input')}
      })
      el.addEventListener('change',event=>{event.stopPropagation();this.emit('change')})
    })
  }
  render(){
    const n=this.value
    this.$('[role=radiogroup]').setAttribute('aria-label',this.label)
    this.radios.forEach((el,i)=>{
      el.checked=n===i+1
      el.parentElement.classList.toggle('lit',i<n)
    })
    this.container.style.setProperty('--turn',(n*90)+'deg')
    this.$('output').textContent=(n||'–')+' / 5'
  }
}
define('karakuri-rating',KarakuriRating)

/* @part manifest */
// An individual export needs only one scene and one finish.
registry.filesFor=(kind,scene,theme,type,transparent=false)=>{
  if(kind==='loader')return Object.values(loaderFiles(scene,theme,transparent))
  if(kind==='button')return Object.values(buttonFiles(scene,theme))
  if(Object.hasOwn(instrumentScenes,kind))return Object.values(controlFiles(kind,scene,theme))
  const files=Object.values(switchFiles(type,theme))
  if(Object.hasOwn(storyArt,scene))files.push(...Object.values(storyFiles(scene,theme,transparent)))
  return files
}
/* @part end */
})()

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
if (script?.src) registry.root = new URL('assets/', script.src)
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
  return registry.files.get(name) || new URL(name + '.webp', registry.root || document.baseURI).href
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
function painter(c, images, material) {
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
    if (alpha <= 0) return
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
function taleFiles(scene,theme) {
  const result={ sky:'backdrop-'+scene, screw:theme==='gold'?'screw':theme+'-screw' }
  for(let i=0;i<4;i++) result['part'+i]='tale-'+scene+i
  for(const n of [12,18]) result['cog'+n]=theme+'-cog'+n
  return result
}
function liftStage(draw,t,end) {
  const {c,bar}=draw
  c.save()
  c.beginPath()
  c.rect(100,0,480,257)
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
function gearBed(draw,x,y,teeth,s,turn) {
  const {bar,gear,pin}=draw
  const centres=trainCentres(teeth,x,s),angles=trainAngles(teeth,turn)
  bar(x-11,y,centres.at(-1)+11,y,13)
  for(let i=0;i<teeth.length;i++){
    gear(teeth[i],centres[i],y,angles[i],s)
    pin(centres[i],y,6*s,angles[i])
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
  sprite('part2',204,182,106,152,-.06,.5,1)
  sprite('part2',445,182,117,135,0,.5,1)
  sprite('part3',457,182,154,160,0,.5,1)
  halo(454,82,52,.38*sweep(t,.56,.9))
  const [px,py]=crank(x,y,17,theta)
  const ear=sliderHeight(px,py,x+32,55)
  c.save()
  c.translate(x+24,ear+20)
  c.scale(-1,1)
  sprite('part1',0,0,103,99,-.055*Math.sin(theta),.5,1)
  c.restore()
  sprite('part2',161,204,78,112,.07,.5,1)
  bar(x+32,ear,x+32,203,9)
  const {centres}=gearBed(d,x,y,[18,12,18,12,18,12,18],s,theta)
  bar(px,py,x+32,ear,7)
  pin(px,py,5,theta)
  pin(x+32,ear,5)
  // Crossing the moving and fixed parts in different planes keeps the feet
  // above the pinions. The top of each large wheel moves to the right.
  const rail=y-r
  bar(centres[0]-14,rail-3,centres.at(-1)+14,rail-3,6)
  const actor=223+travel
  bar(actor-25,rail-7,actor+23,rail-7,10)
  const step=travel/7
  sprite('part0',actor+2,rail-10-3*Math.sin(step)**2,106,116,.046*Math.sin(step),.58,1)
  for(const q of [-17,16])pin(actor+q,rail-7,4,travel/4)
  c.restore()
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
    sprite('part2',179,221+131*(1-sweep(t,.19,.63)),90,106,0,.5,1)
    sprite('part3',477,perchY,111,94,.04*Math.sin(t*tau),.26,1)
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
  sprite('part3',359,plane+105*sweep(t,.2,.52),84,95,-.22*stroke,.5,1)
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
function windTrain(d,travel){
  return gearBed(d,firstAxle,axleY,[18,12,18,12,18,12,18],railScale,travel/wheelR)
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
  c.rect(103,0,474,bottom)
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
  const dx=134*sweep(t,.18,1), x=194+dx, a=dx/wheelR
  liftStage(d,t,.33)
  // The coral is a front shutter. Two parallel carriages cross behind it.
  const gate=168+159*(1-sweep(t,.23,.70))
  bar(460,gate-30,460,217,12)
  sprite('part1',458,gate,149,153,0,.5,1)
  halo(456,gate-76,50,.32*sweep(t,.65,1))
  const fishX=432-1.68*dx, fishY=74-16*Math.sin(a)
  bar(fishX,fishY,fishX,202,4)
  sprite('part3',fishX,fishY,68,54,-.13*Math.cos(a))
  windTrain(d,dx)
  runner(d,x,40)
  // A pin on the trolley wheel drives the post under the turtle.
  const [u,v]=crank(x,railY-9,9,-dx/13)
  const shaft=sliderHeight(u,v,x,29)
  bar(u,v,x,shaft,5)
  pin(x,shaft,4,a)
  pin(u,v,4,a)
  sprite('part0',x,shaft+22,158,144,.058*Math.cos(dx/13),.5,1)
  sprite('part2',156,210,99,99,-.18,.5,1)
  sprite('part2',514,210,73,73,.15,.5,1)
  c.restore()
}

function sumo(d,t){
  const {c,bar,sprite,pin}=d
  liftStage(d,t,.31)
  const lock=sweep(t,.20,.54)
  const angle=Math.PI*2.65*sweep(t,.20,1)
  const push=18*Math.cos(angle)
  const left=340+push-36*(1-lock),right=340+push+36*(1-lock)
  // Hands are registered to their common contact line, even on reversal.
  for(const x of [179,505])sprite('part2',x,187,126,131,(x-340)*.001,.5,1)
  const fan=85-52*sweep(t,.33,.96)
  bar(340,fan+44,340,174,6)
  sprite('part3',340,fan+26,38,55,push/45,.5,1)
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
  sprite('part1',right-1,78,118,135,0,.015,.38)
  sprite('part0',left+1,78,124,134,0,.988,.375)
  c.restore()
}

function blossoms(d,t){
  const {c,bar,sprite,pin,halo}=d
  const turn=5.7*sweep(t,.21,1)
  liftStage(d,t,.31)
  // Each twig swivels out from behind the trunk. A small stop on each
  // successive shaft delays the next spray of flowers.
  sprite('part1',408,181,188,181,0,.5,1)
  for(const [i,[x,y,side]] of [[355,86,-1],[475,86,1],[382,54,-1],[443,54,1],[413,42,1]].entries()){
    const u=sweep(t,.35+.091*i,.62+.094*i)
    const pivotY=y+28, angle=side*2.68*(1-u)
    // Leaves are seen edge-on in their folded position.
    c.save()
    c.translate(x,pivotY)
    c.rotate(angle)
    c.scale(Math.max(.002,Math.sin(u*Math.PI/2)),1)
    sprite('part2',0,0,86,65,0,.53,1)
    c.restore()
    if(i<2)pin(x,pivotY,3.4,angle)
  }
  halo(416,67,104,.14*sweep(t,.48,.95),'255,163,130')
  windTrain(d,turn*wheelR)
  bar(158,railY-3,521,railY-3,7)
  const rise=driveRod(d,firstAxle+157.5*railScale,turn,18,43)
  const tilt=(rise-156)*.009-.074
  sprite('part0',242,169,111,144,tilt,.53,1)
  sprite('part3',512,184,69,82,.058*Math.sin(turn),.5,1)
  for(let i=0;i<9;i++){
    const v=sweep(t,.21+i*.029,.58+i*.025)
    if(v>0&&v<1){
      const x=287+75*v+i*7,y=52+25*v-(24+i)*Math.sin(v*Math.PI)
      d.dot(x,y,2.5*Math.sin(v*Math.PI),'#ffeac3')
    }
  }
  c.restore()
}

function teaKettle(d,t){
  const {c,bar,sprite,pin,halo}=d
  const dx=168*sweep(t,.20,1), x=219+dx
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
  windTrain(d,dx)
  bar(165,153,515,153,3)
  // Eccentric drum beater and tightrope trolley run off the same train.
  const [u,v]=crank(firstAxle+6*78.75*railScale,axleY,17,beat)
  // The guide must be within one rod length even at the outer dead point.
  const guide=454, top=sliderHeight(u,v,guide,63)
  bar(u,v,guide,top,6)
  pin(u,v,5,beat)
  sprite('part2',474,151,74,74)
  bar(guide,top,470,top-1,5)
  pin(470,top-1,6)
  const lean=.059*Math.cos(step)
  c.save()
  c.translate(x,153)
  c.rotate(lean)
  bar(0,0,0,22,6)
  pin(0,0,4,step)
  sprite('part0',0,0,103,101,0,.5,1)
  sprite('part1',45,-30,120,117,-.12-.23*Math.sin(step*.5),.5,1)
  pin(45,-30,3.6)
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
  const flag=124*(1-sweep(t,.58,.93))
  liftStage(d,t,.32)
  sprite('part2',230,167,173,171,0,.5,1)
  bar(158,165,521,165,9)
  sprite('part1',261,151,90,109,.032*Math.sin(dx/wheelR),.5,1)
  trap(d,165,()=>sprite('part3',490,169+flag,111,147,0,.9,1))
  windTrain(d,dx)
  bar(490,155,490,190,7)
  pin(490,158,5)
  runner(d,x,37)
  // Wheels roll on the upper rail. Off-centre pins carry the shell on a
  // short parallel link, just high enough to pass in front of the hare.
  const angle=dx/10
  for(const side of [-1,1]){
    const u=x+side*26
    pin(u,railY-14,10,angle)
    const [a,b]=crank(u,railY-14,2.75,angle)
    bar(a,b,a,b-7,4)
    pin(a,b,2)
  }
  sprite('part0',x+2.75*Math.cos(angle),railY-19+2.75*Math.sin(angle),116,79,0,.5,1)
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
  const a=travel/wheelR,beat=Math.sin(a)
  const rise=touch=>sweep(t,touch,touch+.33)
  // Each successive puppet is masked by the one in front until its lift
  // clears the top of the stack. Their feet stop at the carved saddles.
  const dog=174-54*rise(.16), cat=dog-44*rise(.35)
  const levels=[174,dog,cat,cat-32*rise(.62)]
  const actors=[[353,94,98],[338,75,71],[328,55,58],[320,38,40]]
  trap(d,177,()=>{
    for(let i=3;i>=0;i--){
      const [x,w,h]=actors[i]
      const y=levels[i]+(i?90*(1-rise(.09+i*.15)):0)
      bar(x,y-19,x,202,6)
      sprite('part'+i,x,y,w,h,.032*beat*(i%2?1:-1),.5,1)
    }
  })
  windTrain(d,travel)
  bar(275,175,403,175,10)
  for(const side of [-1,1]){
    const x=340+side*(340-firstAxle)
    const y=driveRod(d,x,a+(side<0?0:Math.PI),18,72)
    bar(x-17,y,x+17,y,8)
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
  const top=181-rise
  bar(332,top,332,197,11)
  bar(323,top,347,top,7)
  pin(332,top,9,-hand/9)
  const cloud=115+139*(1-sweep(t,.17,.76))
  bar(453,cloud-16,453,194,8)
  sprite('part2',454,cloud,129,118,0,.5,1)
  halo(462,cloud-43,45,.3*sweep(t,.48,.88))
  trap(d,185,()=>{
    sprite('part1',332,top-21,146,185,0,.5,0)
    const bob=hand/5
    const y=187-hand
    sprite('part0',328,y,73,102,-.053*Math.sin(bob),.93,.31)
    sprite('part3',432,186+88*(1-sweep(t,.63,.95)),59,83,.028*Math.sin(bob),.5,1)
  })
  windTrain(d,travel)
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
  const x=293+81*jump, y=172-103*lift-38*Math.sin(jump*Math.PI)
  const a=travel/wheelR
  windTrain(d,travel)
  bar(158,175,521,175,8)
  sprite('part1',365,174,133,154,0,0,1)
  // The ball comes up behind the front lip. A curved throw carries it
  // into the open hand and retraces the same arc when switched off.
  const frogX=202+75*lift, frogY=175-79*lift-44*Math.sin(lift*Math.PI)
  bar(frogX,frogY,frogX,178,7)
  sprite('part0',frogX,frogY,79,89,-.24*Math.sin(lift*Math.PI),.5,1)
  sprite('part3',x,y,36,36,3*jump)
  halo(x,y,30,.34*lift)
  sprite('part2',294,183,154,91,0,.5,1)
  driveRod(d,firstAxle,a,18,44)
  c.restore()
}

/* @part myths */
// Ancient motifs reinterpreted as small clockwork stages.
Object.assign(fables,{cave:stoneDoor,bridge:starBridge,pegasus:horseSpring,solar:sunBoat})

function stoneDoor(d,t){
  const {c,sprite,bar,pin,halo}=d
  liftStage(d,t,.32)
  const dx=142*sweep(t,.24,.94), rise=sweep(t,.38,1)
  const sun=151-86*rise
  // A mirror rises on its own shaft, behind the figure and the sliding rock.
  bar(340,sun,340,188,8)
  halo(340,sun,202,.84*rise)
  sprite('part2',340,sun,138,138,dx/159)
  sprite('part3',205,173,122,139,.085,.5,1)
  trap(d,169,()=>sprite('part0',340,279-109*rise,87,159,0,.5,1))
  windTrain(d,dx)
  runner(d,340+dx,40)
  sprite('part1',340+dx,165,144,163,0,.5,1)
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
  // Their hands touch only once the bridge is level.
  const gap=89*(1-meet)
  sprite('part0',341-gap,137,104,125,0,1,1)
  sprite('part1',339+gap,133,100,124,0,0,1)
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
  // One magpie draws an arc between the banks.
  const flight=sweep(t,.18,.92)
  sprite('part3',181+318*flight,93-51*Math.sin(flight*Math.PI),93,86,
    -.46*Math.cos(flight*Math.PI))
  halo(340,45,37,.62*sweep(t,.84,1))
  c.restore()
}

function horseSpring(d,t){
  const {c,bar,sprite,pin,halo}=d
  liftStage(d,t,.29)
  const stride=sweep(t,.13,.76), spray=sweep(t,.72,1)
  const angle=stride*5.6, x=239+89*stride
  const y=102-20*Math.sin(stride*Math.PI)
  const wing=-.52+.48*Math.cos(angle*2)
  windTrain(d,stride*164)
  bar(164,174,522,174,8)
  // Lift the glass jet behind the ledge as the front hoof arrives.
  trap(d,153,()=>{
    const tip=169-148*spray
    bar(451,tip+65,451,171,7)
    halo(451,tip+45,82,.39*spray,'92,227,255')
    sprite('part2',451,tip,130,138,0,.5,0)
  })
  sprite('part3',440,207,184,70,0,.5,1)
  bar(x-34,y,x-34,175,8)
  pin(x-34,174,5,angle)
  // The front wing turns about the rivet at the shoulder. The whole horse
  // pitches on the moving post. The wing and shoulder stay concentric.
  c.save()
  c.translate(x,y)
  c.rotate(-.22+.33*stride)
  sprite('part0',0,0,176,162,0,.69,.52)
  sprite('part1',0,0,115,103,wing,.922,.89)
  pin(0,0,6,wing)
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
  const offset=crank(0,0,9,a)
  // Two cranks of equal throw put the hull through a wave without
  // rotating the deck. The falcon and staff share the frame of the boat.
  for(const side of [-1,1]){
    const axis=x+side*59
    const [u,v]=crank(axis,155,9,a)
    pin(axis,155,11,a)
    bar(u,v,u,v-13,6)
    pin(u,v,3,a)
  }
  c.save()
  c.translate(x+offset[0],155+offset[1])
  sprite('part1',-7,-44,47,104,0,.5,1)
  sprite('part0',0,5,219,100,0,.5,1)
  c.restore()
  for(const side of [-1,1]){
    const raise=sweep(t,side<0?.56:.23,side<0?.99:.62)
    const post=340+side*157
    trap(d,215,()=>sprite('part3',post,212+84*(1-raise),78,65,side*.15,.5,1))
    pin(post,211,4,-a)
  }
  c.restore()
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
      button{display:grid;align-items:center;box-sizing:border-box;width:100%;min-height:44px;margin:0;padding:0;cursor:pointer;border:0;border-radius:999px;background:transparent;touch-action:manipulation}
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
  town: [0, 0, 1536, 928], port: [0, 0, 1254, 620], air: [0, 680, 1254, 485],
  garden: [247, 790, 1007, 349], fair: [0, 0, 1254, 1150], sky: [0, 30, 1254, 1146],
  mill: [0, 0, 1254, 569], wind: [0, 565, 1254, 689],
  train: [0, 0, 1254, 608], cuckoo: [0, 575, 1254, 668],
  ...Object.fromEntries(Object.keys(fables).map(id => [id, []]))
};
function storyFiles(mode, theme) {
  if (Object.hasOwn(fables, mode)) return taleFiles(mode, theme);
  const files = { art: 'story-' + mode, sky: 'backdrop-' + mode };
  const teeth = { town: [10, 12, 18], mill: [10, 12, 18], wind: [10, 18], cuckoo: [12, 18] };
  for (const n of teeth[mode] || [])
    files[n] = theme + '-cog' + n;
  if (mode === 'train' || mode === 'cuckoo')
    files.pin = theme === 'gold' ? 'screw' : theme + '-screw';
  return files;
}
class Story extends HTMLElement {
  static observedAttributes = ['scene'];
  connectedCallback() {
    this.connectSwitch(this.querySelector('karakuri-switch'));
  }
  attributeChangedCallback() {
    if (this.isConnected)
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
    const tale = Object.hasOwn(fables, mode);
    const render = tale ? t => fables[mode](illustration, t) :
      {town:village,port:voyage,air:voyage,garden,fair,sky:astro,mill,wind,train,cuckoo}[mode];
    const mechanical = tale || town || ['mill','wind','train','cuckoo'].includes(mode);
    const [cropX, cropY, cropW, cropH] = storyArt[mode];
    shadow.innerHTML = `<style>
:host{display:block;position:relative;aspect-ratio:680/500;isolation:isolate;overflow:clip;border-radius:inherit;background:#171514}
canvas,div{position:absolute;width:100%;height:100%;inset:0;pointer-events:none}
div{background-size:cover;background-position:center}
div:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 36%,#09051aa1 112%),linear-gradient(transparent 65%,#09061394)}
::slotted(karakuri-switch){position:absolute;left:10.294%;top:39.4%;width:79.412%!important;margin:0!important;z-index:1}
canvas:last-child{z-index:2}:host([hidden]){display:none}
</style><div></div><canvas width="1360" height="1000" aria-hidden="true"></canvas><slot></slot>${town ? '<canvas width="1360" height="1000"></canvas>' : ''}`;
    const sky = shadow.querySelector('div'), [c, overlay] = [...shadow.querySelectorAll('canvas')].map(a => {
      const ratio = Math.min(2, Math.max(1, Math.ceil(this.clientWidth * (window.devicePixelRatio || 1) / 680)));
      a.width = 680 * ratio;
      a.height = 500 * ratio;
      const g = a.getContext('2d');
      g.scale(ratio, ratio);
      g.imageSmoothingQuality = 'high';
      return g;
    });
    const names = storyFiles(mode, finish(el));
    const { art, sky: backdrop, pin: pinArt, ...gears } = Object.fromEntries(Object.entries(names).map(([id, name]) => [id, load(name)]));
    const illustration = tale ? painter(c, gears, finish(el)) : null;
    sky.style.backgroundImage = 'url("' + backdrop.src + '")';
    function pic(x, y, w, h, dx, dy, dw, dh) {
      const sx = art.naturalWidth / cropW, sy = art.naturalHeight / cropH;
      c.drawImage(art, (x - cropX) * sx, (y - cropY) * sy, w * sx, h * sy, dx, dy, dw, dh);
    }
    function glow(x, y, r, alpha, color = '255,189,80') {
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
      // Chain glides out from the upper lip, in contact with the thumb.
      g.save();
      g.beginPath();
      g.rect(145, 264, 390, 19);
      g.clip();
      const y = Y + 31.5 - 18 * (1 - ease(t / .24));
      for (let j = -13; j <= 13; j++) {
        const x = 340 + (j + phase % 1) * pitch;
        if (x < 146 || x > 534)
          continue;
        g.save();
        g.translate(x, y);
        g.scale(1, .76);
        const brass = g.createLinearGradient(0, -4, 0, 4);
        ['#291205', '#ffe3a3', '#a45e22', '#673207', '#ffbd5d'].forEach((v, i) => brass.addColorStop(i / 4, v));
        g.fillStyle = brass;
        g.beginPath();
        g.roundRect(-9, -3.3, 18, 6.6, 3);
        g.fill();
        g.beginPath();
        g.arc(0, 0, 3.6, 0, tau);
        g.fill();
        g.fillStyle = '#482811';
        g.beginPath();
        g.arc(0, 0, 1.6, 0, tau);
        g.fill();
        g.restore();
      }
      g.restore();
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
      let sea = mode === 'port', f = ease(t / .74), u = ease((t - .12) / .88);
      c.save();
      clipAtFrame();
      if (sea) {
        const y = 263 + (1 - f) * 195;
        pic(0, 0, 610, 620, 116, y - 210, 206, 210);
        const x = 116 + 247 / 610 * 206, ly = y - 166;
        c.save();
        c.translate(x, ly);
        c.rotate(-.63 + 1.01 * u);
        let beam = c.createLinearGradient(0, 0, 397, 0);
        beam.addColorStop(0, '#fffada34');
        beam.addColorStop(.45, '#ffee9912');
        beam.addColorStop(1, '#ffdf8e00');
        c.globalCompositeOperation = 'screen';
        c.fillStyle = beam;
        for (let j = 1; j < 18; j++) {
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
        c.translate(244 + 189 * u, 190 + (1 - f) * 137 + 4 * Math.sin(t * 13));
        c.rotate(.075 * Math.sin(t * 11));
        pic(630, 130, 624, 440, -94, -69, 197, 139);
        for (let k = 0; k < 9; k++) {
          let v = (t * 2 + k / 9) % 1;
          glow(-22 - v * 86, -62 - v * 60, 5 + 20 * v, (1 - v) * .65, '246,236,209');
        }
        c.restore();
      }
      else {
        const y = 264 + 207 * (1 - f);
        pic(0, 680, 621, 475, 132, y - 161, 212, 174);
        c.save();
        c.translate(226 + 207 * u, 95 + 231 * (1 - ease(t / .88)));
        c.rotate(-.18 * Math.sin(Math.PI * t));
        const s = .68 + .32 * u;
        c.scale(s, s);
        pic(628, 710, 626, 455, -127, -85, 254, 176);
        c.restore();
      }
      c.restore();
    }
    function garden(t) {
      c.save();
      clipAtFrame();
      for (let j = 0; j < 5; j++) {
        let f = ease((t - .076 * j) / .58);
        if (!f)
          continue;
        let x = 166 + 87 * j, h = [94, 128, 170, 123, 88][j] * f, r = [39, 43, 56, 43, 38][j], b = ease((t - .155 - .084 * j) / .49);
        c.save();
        c.translate(x, 254 - h);
        const stem = c.createLinearGradient(-4, 0, 4, 0);
        ['#784019', '#ffdf88', '#b17122', '#472509'].forEach((v, i) => stem.addColorStop(i / 3, v));
        c.fillStyle = stem;
        c.fillRect(-4, 0, 8, h + 2);
        for (let k of [-1, 1]) {
          c.save();
          c.translate(0, h * .72);
          c.rotate(k * (f * .89 + Math.sin(t * tau) * .06));
          c.scale(f, f);
          let leaf = c.createLinearGradient(-11, 0, 11, 0);
          ['#a07023', '#547359', '#153728', '#f3ba55', '#1d513d', '#82a884', '#ae792e'].forEach((v, i) => leaf.addColorStop(i / 6, v));
          c.fillStyle = leaf;
          c.beginPath();
          c.ellipse(0, -23, 10, 26, 0, 0, tau);
          c.fill();
          c.restore();
        }
        if (b) {
          c.save();
          c.rotate((b - 1) * 1.5);
          c.scale(b, b);
          c.shadowColor = '#251701b3';
          c.shadowBlur = 11;
          c.shadowOffsetY = 6;
          if (j % 2)
            pic(586, 802, 325, 332, -r, -r, 2 * r, 2 * r);
          else
            pic(247, 790, 338, 349, -r, -r, 2 * r, 2 * r);
          c.restore();
        }
        c.restore();
      }
      if (t > .26) {
        let u = ease((t - .26) / .74);
        c.save();
        c.translate(50 + 472 * u, 98 + 9 * u - 59 * Math.sin(Math.PI * u) + 12 * Math.sin(u * tau * 2));
        c.scale(ease(u * 6), ease(u * 6));
        c.rotate(.19 * Math.cos(u * tau * 2));
        // The original illustration faces right. Turn back with the return journey.
        if (!el.checked && t < 1) c.scale(-1, 1);
        pic(915, 797, 339, 327, -32, -30, 64, 60);
        c.restore();
      }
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
        pic(635, 35, 616, 647, -61, -130, 122, 130);
        c.restore();
      }
      c.save();
      c.rotate(t * tau * .41);
      pic(6, 43, 637, 637, -112, -112, 224, 224);
      c.restore();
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
      c.translate(340, 254 + 242 * (1 - f));
      pic(0, 30, 1254, 831, -185, -239, 370, 242);
      for (let [i, x, w, size, angle, d] of [[0, 0, 224, 17, 3.68, 0], [1, 230, 219, 23, 5.61, 1], [2, 450, 364, 45, 4.57, 0], [3, 814, 209, 13, 5.13, 0]]) {
        let u = ease((t - i * .066) / .8), a = angle - (1 - u) * 1.42;
        let px = (d ? 164 : 174) * Math.cos(a), py = (d ? 135 : 155) * Math.sin(a) - 15;
        c.save();
        c.translate(px, py);
        c.scale(u, u);
        c.rotate((u - 1) * .9);
        let height = size * 2 * 222 / w;
        pic(x, 950, w, 226, -size, -height / 2, size * 2, height);
        c.restore();
      }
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
    const stars = Array.from({ length: 34 }, () => [rand() * 680, rand() * 500, rand() * 2, rand() * 6]);
    const parts = [art, backdrop, pinArt, ...Object.values(gears), el.base, el.thumb].filter(Boolean);
    function draw(t) {
      c.clearRect(0, 0, 680, 500);
      overlay?.clearRect(0, 0, 680, 500);
      sky.style.opacity = .64 + .36 * t;
      if (!t || !parts.every(i => i.naturalWidth))
        return;
      c.save();
      c.globalAlpha = mechanical ? 1 : ease(t * 7);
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
  mesh: ['screw','cog12','cog18'], gauge: ['screw']
}
function loaderFiles(name, theme) {
  const names = ['factory','bird','train','watch']
  const sky = names[Object.keys(loaderArt).indexOf(name)]
  const backing=sky?{sky:'sky-'+sky}:{grain:theme+'-grain'}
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
  c.fillStyle=metal(0,0,690,270)
  c.fillRect(0,0,720,240)
  if(d.texture)c.drawImage(d.texture,0,0,720,240)
  c.fillStyle='#181818'
  c.beginPath();c.roundRect(12,12,696,216,31);c.fill()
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

/* @part progress */
class KarakuriLoader extends HTMLElement {
  static observedAttributes = ['scene','theme','label','value','max','paused','complete-label']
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
      @media(forced-colors:active){.line{background:Canvas;color:CanvasText}.track,.fill{forced-color-adjust:none}.track{background:GrayText}.fill{background:Highlight}}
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
  get paused() { return this.hasAttribute('paused') }
  set paused(on) { this.toggleAttribute('paused',Boolean(on)) }
  connectedCallback() {
    upgrade(this,['max','value','paused'])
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
    if (name==='scene'||name==='theme') this.loadScene()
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
    const art=loaderFiles(this.scene,theme)
    const images=Object.fromEntries(Object.entries(art).map(([k,name])=>[k,load(name)]))
    this.removeAttribute('data-ready')
    this.removeAttribute('data-error')
    this.drawer=null
    this.stageEl.style.setProperty('--metal',palettes[theme][2])
    this.stageEl.classList.toggle('small',!images.sky)
    this.canvas.style.backgroundImage=images.sky?'url("'+images.sky.src+'")':'none'
    this.schedule()
    try {
      await Promise.all(Object.values(images).map(img=>img.decode()))
      if (version!==this.version||!this.isConnected) return
      const dpi=Math.min(2,Math.max(1,Math.ceil(this.clientWidth*(window.devicePixelRatio||1)/720)))
      this.canvas.width=720*dpi
      this.canvas.height=(images.sky?420:240)*dpi
      const c=this.canvas.getContext('2d')
      c.scale(dpi,dpi)
      c.imageSmoothingQuality='high'
      this.drawer=painter(c,images,theme)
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

/* @part button */
// Momentary actions. The host application owns the actual action and its result.
function buttonFiles(scene, theme) {
  const prefix=theme==='gold' ? '' : theme+'-'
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
    this.caption.textContent=this.getAttribute('label')||(Object.hasOwn(labels,this.getAttribute('scene'))?labels[this.getAttribute('scene')]:'Capture')
  }
  async prepare(){
    const version=++this.version
    cancelAnimationFrame(this.frame)
    const theme=finish(this)
    const name=this.getAttribute('scene')
    this.scene=['letter','press','windup'].includes(name)?name:'camera'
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
    const duration=this.scene==='letter'?780:530
    const start=performance.now()
    const step=now=>{
      const t=reduced()?1:clamp((now-start)/duration)
      this.paint(t)
      if(t<1)this.frame=requestAnimationFrame(step)
    }
    this.frame=requestAnimationFrame(step)
  }
  paint(t){
    this.c.clearRect(0,0,640,140)
    this.draw.sprite('plate',320,70,640,140)
    if(this.scene==='press'){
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
  check: ['bolt','flag'],
  choice: ['bank','selector'],
  slider: ['fader','dial'],
  stepper: ['drum','vernier'],
  disclosure: ['lock','hinge'],
  tabs: ['rail','keybank'],
  pager: ['roller','folio'],
  rating: ['wheels','gems']
}
function controlFiles(kind, scene, theme) {
  const names = {
    lever:['ruby','emerald'],rocker:['ruby','emerald'],rotary:['knob'],pull:['emerald'],
    bolt:[],flag:[],bank:[],selector:['knob'],fader:[],dial:['knob'],
    drum:[],vernier:[],lock:[],hinge:[],rail:[],keybank:[],roller:[],folio:[],wheels:[],gems:['ruby']
  }
  const files = {screw:theme==='gold'?'screw':theme+'-screw'}
  const id=instrumentScenes[kind].includes(scene)?scene:instrumentScenes[kind][0]
  for(const n of names[id])files[n]=n
  files.grain=theme+'-grain'
  if(['pull','flag','fader','vernier','lock','rail','roller','wheels'].includes(id))files.pinion=theme+'-cog12'
  return files
}
const hardwareCSS=`
  :host{display:inline-block;vertical-align:middle;min-width:0;max-width:100%;width:min(var(--size,260px),100%);
    color:var(--karakuri-text,#302722);font:600 15px/1.5 system-ui,sans-serif;letter-spacing:0;direction:ltr}
  :host([hidden]),[hidden]{display:none!important}
  *{box-sizing:border-box}
  :host([disabled]),:host(:disabled){opacity:.52}
  button,input,summary{font:inherit;touch-action:manipulation;cursor:pointer}
  button{display:block;padding:0;border:0;background:none;color:inherit}
  button:disabled,input:disabled{cursor:default}
  :is(button,summary,input):focus-visible,.target:has(input:focus-visible){outline:3px solid #1881bb;outline-offset:4px}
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
    const options=instrumentScenes[this.kind],id=this.getAttribute('scene')
    this.scene=options.includes(id)?id:options[0]
    const {css,view,label}=this.design()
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
  get focusTarget(){return this.$('input:checked')||this.$('button:enabled,input,summary')}
  focus(opts){this.focusTarget?.focus(opts)}
  click(){if(!this.inactive)this.focusTarget?.click()}
  emit(type){this.dispatchEvent(new Event(type,{bubbles:true,composed:true}))}
  commit(){this.emit('input');this.emit('change')}
  sync(){
    const off=!!this.inactive
    this.shadowRoot.querySelectorAll('button,input').forEach(el=>el.disabled=off)
    this.container.classList.toggle('active',this.checked)
    const label=this.$('[data-label]')
    if(label)label.textContent=this.label
    this.render()
    const check=this.kind==='contact'||this.kind==='check'
    const ignored=off||['disclosure','pager','tabs'].includes(this.kind)||(this.kind==='rating'&&!this.value)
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

/* @part adjust */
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
        if(!reduced())this.$('.number').animate([{transform:'translateY('+direction*26+'px)'},{transform:'none'}],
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
      if(this.open&&!reduced())this.$('#panel').animate([
        {clipPath:'inset(0 0 100%)'},{clipPath:'inset(0 0 0%)'}
      ],{duration:250,easing:'ease-out'})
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
        <div class="index" aria-hidden="true">${this.scene==='rail'?'<b class="axle"></b><i class="pin"></i>':''}</div>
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
    if(this.scene==='rail')this.rolling(this.$('.track'),width=>width/3)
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
registry.filesFor=(kind,scene,theme,type)=>{
  if(kind==='loader')return Object.values(loaderFiles(scene,theme))
  if(kind==='button')return Object.values(buttonFiles(scene,theme))
  if(Object.hasOwn(instrumentScenes,kind))return Object.values(controlFiles(kind,scene,theme))
  const files=Object.values(switchFiles(type,theme))
  if(Object.hasOwn(storyArt,scene))files.push(...Object.values(storyFiles(scene,theme)))
  return files
}
/* @part end */
})()

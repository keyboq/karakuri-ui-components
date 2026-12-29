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

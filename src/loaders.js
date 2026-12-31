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

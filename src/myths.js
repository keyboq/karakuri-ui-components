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

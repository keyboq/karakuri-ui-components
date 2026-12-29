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

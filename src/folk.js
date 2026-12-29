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

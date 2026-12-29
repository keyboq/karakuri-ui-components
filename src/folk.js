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

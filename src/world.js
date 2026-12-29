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

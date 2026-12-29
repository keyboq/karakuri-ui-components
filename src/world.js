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

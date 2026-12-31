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

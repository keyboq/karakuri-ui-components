// Progress mechanisms: the unknown loop has matching position and speed at
// both ends. The determinate display has no time-dependent error in its value.
function orbitLoader(d,p,done,loop){
  const {c,gear,bar,pin,dot,metal,halo}=d
  const x=360,y=167,s=1.13
  const a=tau*(loop==null?p+done:loop*2)
  const radius=(pitchRadius(12)+pitchRadius(18))*s
  // Fixed sun, 3 planet gears. A 12-tooth planet completes 2.5 rotations
  // per carrier revolution. The loop spans two revolutions of the carrier.
  for(const r of [129,143]){
    c.beginPath();c.arc(x,y,r,0,tau)
    c.strokeStyle=metal(x-r,y-r,x+r,y+r);c.lineWidth=r===129?8:3;c.stroke()
  }
  for(let i=0;i<60;i++){
    const u=i*tau/60
    dot(...crank(x,y,137,u),i%5===0?3.2:1,d.colors[3])
  }
  const planets=[0,1,2].map(i=>a+i*tau/3)
  for(const line of planets)bar(x,y,...crank(x,y,radius,line),15)
  gear(18,x,y,0,s)
  for(const line of planets){
    const point=crank(x,y,radius,line),angle=follower(0,18,12,line)
    gear(12,...point,angle,s)
    pin(...point,10,angle)
  }
  pin(x,y,15,a)
  const jewel=crank(x,y,137,a-Math.PI/2)
  dot(...jewel,11,'#381c0a')
  d.sprite('ruby',...jewel,22,22,a)
  halo(...jewel,34,.42)
}
function waveLoader(d,p,done,loop){
  const {bar,pin,gear,sprite,halo}=d
  const a=tau*(loop==null?2*p+.65*done:2*loop)
  const s=.81,y=238,teeth=Array(7).fill(18)
  const xs=trainCentres(teeth,360-6*pitchRadius(18)*s,s)
  const angles=trainAngles(teeth,a)
  sprite('beam',360,300,572,54)
  for(const [i,x] of xs.entries()){
    // Adjacent wheels counter-rotate. Reflected pin phases preserve a single
    // travelling wave without changing the tooth phase.
    const sign=i%2?-1:1
    const phase=sign*(a-i*tau/7)+(sign<0?Math.PI:0)
    const from=crank(x,y,27,phase),top=sliderHeight(...from,x,87)
    bar(x,y,x,294,16)
    if(i===0||i===6)bar(x-26,110,x-26,294,9)
    bar(x-27,110,x+27,110,15)
    bar(x,top,x,top-73,11)
    gear(18,x,y,angles[i],s)
    pin(x,y,7,angles[i])
    bar(...from,x,top,8);pin(...from,6);pin(x,top,8)
    const bright=loop!=null||p*7>=i+1
    const lanternY=top-73
    d.c.save()
    if(!bright)d.c.globalAlpha=.57
    sprite('mini-lantern',x,lanternY,49,77)
    d.c.restore()
    if(bright)halo(x,lanternY,51,.37)
  }
  bar(xs[0]-30,109,xs[6]+30,109,6)
}
function pressLoader(d,p,done,loop){
  const {bar,pin,gear,sprite,halo}=d
  const count=(loop==null?p:loop)*4
  const phase=count%1
  // Dwell for the ram, then advance one envelope. During the last step a
  // sealed envelope stays under the raised ram.
  const finished=loop==null&&p===1
  const advance=finished||loop==null&&count>=3?0:sweep(phase,.61,.97)
  const turn=finished?3:Math.floor(count)+advance
  const stroke=finished?0:sweep(phase,.04,.31)*(1-sweep(phase,.37,.58))
  const pitch=161, radius=pitch/(2*Math.PI)
  sprite('beam',360,51,538,63)
  for(const x of [142,578]){bar(x,56,x,297,18);pin(x,56,13)}
  bar(118,295,602,295,16)
  for(let i=-2;i<=2;i++){
    const x=360+(i+advance)*pitch
    d.c.save()
    d.c.beginPath();d.c.rect(121,104,478,140);d.c.clip()
    // The flap is plain until the stamp descends.
    const c=d.c
    c.fillStyle=d.metal(x-65,149,x+65,225,['#b69667','#fbedc5','#dfc595'])
    c.strokeStyle='#664226';c.lineWidth=2
    c.beginPath();c.roundRect(x-65,146,130,82,4);c.fill();c.stroke()
    c.beginPath();c.moveTo(x-65,226);c.lineTo(x,177);c.lineTo(x+65,226);c.stroke()
    c.fillStyle=d.metal(x-40,143,x,193,['#fff2c8','#f1dfb4','#e1c498'])
    c.beginPath();c.moveTo(x-65,147);c.lineTo(x,195);c.lineTo(x+65,147);c.closePath();c.fill();c.stroke()
    if(finished?i>=0:i>0||(!i&&phase>=.31))sprite('mini-wax',x,184,44,44)
    d.c.restore()
  }
  for(const side of [-1,1]){
    const x=360+side*192
    gear(18,x,265,tau*turn,radius/pitchRadius(18));pin(x,265,10,tau*turn)
  }
  bar(137,234,583,234,9);bar(137,291,583,291,6)
  bar(360,50,360,73+70*stroke,16)
  sprite('mini-stamp',360,116+70*stroke,50,99,0,.5,.975)
  halo(360,184,62,.55*stroke)
}
function yokeLoader(d,p,done,loop){
  const {c,bar,gear,pin,metal}=d
  const angle=tau*(loop==null?p*3+done*.5:loop*2)
  const centre=360,y=167,r=43,scale=2.12
  const [x,v]=crank(centre,y,r,angle)
  // The horizontal carriage captures one crank pin in a vertical slot.
  for(const a of [153,567]){
    bar(a,96,a,240,42)
    bar(a-26,96,a+26,96,15);bar(a-26,240,a+26,240,15)
    pin(a,96,7);pin(a,240,7)
  }
  for(const side of [-1,1]){
    const axle=centre+side*78.75*scale
    const line=side<0?Math.PI:0
    gear(12,axle,y,follower(angle,18,12,line),scale)
    pin(axle,y,12)
  }
  gear(18,centre,y,angle,scale)
  pin(centre,y,16)
  for(const side of [-1,1]){
    bar(x+side*17,y,x+side*287,y,18)
    bar(x+side*282,y-30,x+side*282,y+30,19)
  }
  for(const side of [-1,1]){
    bar(x+side*19,y-73,x+side*19,y+73,15)
    bar(x-19,y+side*73,x+19,y+side*73,15)
  }
  c.fillStyle=metal(x-12,v-10,x+12,v+10)
  c.beginPath();c.roundRect(x-11,v-10,22,20,4);c.fill()
  pin(x,v,9,angle)
}
Object.assign(scenes,{planet:orbitLoader,parade:waveLoader,postage:pressLoader,yoke:yokeLoader})

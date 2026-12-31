// The clockwork quarter. Every dimension is in the 680 × 500 theatre frame.
// A single reversible shaft drives both the rising backboard and the devices.
// Background paintings can be shared; individual exports only pack the cuts in use.
const quarter = registry.quarter = {
  abyss:    [deepDive, 'turtle', 'sub prop coral anglerkelp angler fanfin', .32],
  luna:     [moonrise, 'sky', 'dome scope lune', .36],
  ballet:   [curtainCall, 'cuckoo', 'curtain horn dancer', .32],
  airfield: [takeOff, 'air', 'beacon biplane prop cloud sock', .32],
  belfry:   [ringBells, 'town', 'bronze hours', .34],
  water:    [bambooWell, 'garden', 'pagoda grove shishi surf', .33],
  koi:      [river, 'bridge', 'koi koifin footbridge autumn surf', .32],
  matsuri:  [festival, 'bamboo', 'lantern grove footbridge', .31],
  forge:    [smith, 'mill', 'kiln mallet anvil', .32],
  acorn:    [harvest, 'wind', 'hollow acorn squirrel plume', .32]
}
function quarterFrame(d,t,id){
  const [draw,,,end]=quarter[id]
  liftStage(d,t,end)
  try{draw(d,t)}finally{d.c.restore()}
}
function quarterFiles(id,theme,transparent){
  const [,sky,list]=quarter[id]
  const result={screw:theme==='gold'?'screw':theme+'-screw',cog12:theme+'-cog12',cog18:theme+'-cog18'}
  if(!transparent)result.sky='backdrop-'+sky
  for(const key of list.split(' '))result[key]='mini-'+key
  return result
}
const quartersY=198, quartersScale=.6, quartersR=pitchRadius(18)*quartersScale
const quartersX=trainCentres([18,12,18,12,18,12,18],340-3*78.75*quartersScale,quartersScale)
function movement(d,angle){
  gearBed(d,quartersX[0],quartersY,[18,12,18,12,18,12,18],quartersScale,angle)
}
function foot(d,x,y,w){
  d.bar(x-w/2,y,x+w/2,y,9)
  d.bar(x-w*.38,y+5,x+w*.38,y+5,5)
}
function postAt(d,x,top){
  d.bar(x,top,x,198,10)
  for(const y of [top+6,166])d.bar(x-5,y,x+5,y,6)
}
// The contact line of the top rack runs tangent to all four large pinions.
// Small idlers clear the rack. The carriage rolls by precisely r * angle.
function quarterRunner(d,angle,start=251){
  movement(d,angle)
  const y=quartersY-quartersR,x=start+quartersR*angle
  // Successive teeth enter the fixed guide from the back of the housing.
  const pitch=tau*quartersR/18
  for(let i=-3;i<=30;i++){
    const u=quartersX[0]+i*pitch+(angle*quartersR)%pitch
    if(u>=178&&u<=502)d.bar(u,y-3,u,y+2.1,3.2)
  }
  d.bar(175,y-4,505,y-4,6)
  foot(d,x,y-10,57)
  return x
}
// Orthographic side view of a two-bladed propeller. The tip traces a circle
// in the vertical/depth plane; the shaft and front cap stay put.
function screwProp(d,x,y,size,a){
  const {c,sprite}=d
  c.save()
  c.translate(x,y)
  c.transform(1,0,Math.sin(a)*.13,Math.cos(a),0,0)
  sprite('prop',0,0,size*.25,size,0,.53,.49)
  c.restore()
  d.pin(x,y,.084*size)
}
function deepDive(d,t){
  const {sprite,bar,pin,halo}=d
  const a=t*tau,x=251+quartersR*a
  sprite('anglerkelp',192,189,91,161,0,.5,1)
  sprite('coral',460,186,143,167,0,.5,1)
  // The lamp fish rocks above the guide, leaving room to pass below.
  const f=rocker(quartersX[2],198,312,56,a,11,23,-1)
  postAt(d,312,56)
  sprite('angler',312,56,88,82,.08,.94,.52)
  sprite('fanfin',312,56,55,60,f.tilt,.11,.5)
  halo(237,34,24,.65)
  quarterRunner(d,a)
  couple(d,f,4)
  bar(x,157,x,126,8)
  sprite('sub',x,128,134,84,0,.5,.65)
  screwProp(d,x-62,128,55,6*a)
}
function moonrise(d,t){
  const {sprite,bar,pin,halo}=d
  const a=t*tau, cx=quartersX[2], px=282,py=111
  const aim=rocker(cx,198,px,py,a+1.1,10,26)
  const arm=rocker(quartersX[6],198,452,147,a+2.2,13,25)
  postAt(d,452,147)
  const moon=crank(452,147,97,arm.tilt-1.7)
  rod(d,452,147,...moon,7)
  halo(...moon,73,.46)
  sprite('lune',...moon,71,74,arm.tilt*.24)
  sprite('dome',196,186,109,137,0,.5,1)
  postAt(d,px,py)
  const angle=Math.atan2(moon[1]-py,moon[0]-px)
  // A telescoping sight rod joins the moon to the tube on the rear plane.
  const end=crank(px,py,63,angle)
  bar(...end,...moon,3)
  sprite('scope',px,py,150,85,angle,.45,.50)
  pin(px,py,8)
  movement(d,a)
  couple(d,arm,4)
  // Fine focus is a separate lever below the tube.
  couple(d,aim,3.8)
}
function curtainCall(d,t){
  const {sprite,bar,pin,halo}=d
  const a=t*tau*2,x=340
  sprite('curtain',340,188,232,182,0,.5,1)
  postAt(d,190,118)
  sprite('horn',190,156,101,112,0,.8,1)
  bar(183,157,208,157,12)
  halo(340,106,87,.25)
  const sway=rocker(quartersX[2],198,x,157,a,6,28,-1)
  // A short rocker mounted under the dancer's shoes, not at her waist.
  sprite('dancer',x,157,63,108,sway.tilt,.51,.97)
  foot(d,x,158,49)
  const lift=sliderHeight(...crank(quartersX[6],198,14,a),quartersX[6],89)
  postAt(d,quartersX[6],62)
  bar(471,lift,493,lift,16)
  movement(d,a)
  couple(d,sway,3.9)
  const from=crank(quartersX[6],198,14,a)
  rod(d,...from,quartersX[6],lift,5)
  pin(...from,4);bearing(d,quartersX[6],lift,7)
}
function takeOff(d,t){
  const {sprite,pin,bar}=d
  const a=tau*t,x=251+quartersR*a,y=124-67*sweep(t,.2,.88)
  bar(252,52,252,190,3)
  sprite('cloud',252,49,103,57)
  sprite('beacon',181,189,75,142,0,.5,1)
  postAt(d,460,124)
  sprite('sock',460,126,87,40,.25+.27*Math.cos(2*a),.12,.5)
  pin(460,126,4)
  bar(x,160,x,y,6)
  bar(x,160,x,133,12)
  const tilt=-.25*Math.sin(Math.PI*sweep(t,.08,.93))
  const hub=crank(x,y,66,tilt)
  sprite('biplane',x,y,132,83,tilt,.5,.48)
  screwProp(d,...hub,64,a*5)
  quarterRunner(d,a)
}
function ringBells(d,t){
  const {sprite,bar,pin}=d
  const a=t*tau*2,arms=[]
  postAt(d,340,47)
  bar(194,62,486,62,12);bar(223,49,457,49,6)
  bar(205,62,277,49,7);bar(475,62,403,49,7)
  for(const side of [-1,1]){
    const x=340+side*125,angle=a+(side===1?Math.PI:0)
    const f=rocker(340+side*141.75,198,x,62,angle,13,30,side)
    arms.push(f)
    const tip=crank(x,62,82,Math.PI/2+f.tilt*.64)
    bar(x,62,...tip,5)
    bearing(d,...tip,7)
    sprite('bronze',x,62,78,79,f.tilt,.5,.105)
  }
  sprite('hours',340,86,125,125)
  for(const [length,angle,width] of [[35,-Math.PI*.75+a/12,6],[45,-Math.PI/2+a,4]]){
    rod(d,340,86,...crank(340,86,length,angle),width)
  }
  pin(340,86,7,a)
  movement(d,a)
  for(const arm of arms)couple(d,arm,4.5)
}
function bambooWell(d,t){
  const {sprite,bar,pin,halo}=d
  const a=t*tau+Math.PI*.64,x=quartersX[2],y=103
  const arm=rocker(x,198,x,y,a,13,25)
  sprite('grove',201,181,133,155,0,.5,1)
  sprite('pagoda',482,180,97,146,0,.5,1)
  halo(482,85,28,.35)
  postAt(d,x,y)
  const angle=arm.tilt-.03
  sprite('shishi',x,y,175,45,angle,.41,.5)
  const lip=crank(x,y,95,angle)
  // Glass inlays on a short rack run between spout and basin.
  const stop=clamp((angle+.1)*3)
  for(let i=0;i<4;i++){
    const y=lip[1]+(163-lip[1])*((4*t+i*.25)%1)
    if(y<164&&stop>.01)d.dot(lip[0],y,3.2*stop,'#8fe4ea')
  }
  sprite('surf',380,181,97,51,0,.5,1)
  movement(d,a)
  couple(d,arm,5)
  pin(x,y,6,angle)
}
function river(d,t){
  const {sprite,bar,pin,c}=d
  const a=tau*t,x=251+quartersR*a,y=100-52*Math.sin(a*.5)
  sprite('autumn',191,184,126,123,0,.5,1)
  sprite('footbridge',392,186,239,92,0,.5,1)
  bar(x,165,x,y,6)
  c.save()
  c.translate(x,y)
  c.rotate(-.21*Math.cos(a*.5))
  const tail=rocker(0,0,-45,0,3*a,6,13)
  sprite('koifin',-45,0,50,44,tail.tilt,.93,.5)
  sprite('koi',0,0,102,75,0,.48,.55)
  balance(d,0,0,12,3*a)
  couple(d,tail,3.1)
  c.restore()
  for(let i=0;i<3;i++){
    const dx=210+133*i+8*Math.cos(a+i*2.1)
    sprite('surf',dx,183+5*Math.sin(a+i*2.1),143,51,0,.5,1)
  }
  quarterRunner(d,a)
}
function festival(d,t){
  const {sprite,bar,pin,halo}=d
  const a=t*tau, poles=[]
  sprite('grove',186,182,124,151,0,.5,1)
  sprite('footbridge',340,177,270,104,0,.5,1)
  for(let i=0;i<4;i++){
    const x=quartersX[2*i],angle=a+i*Math.PI/2
    const throwPin=crank(x,198,16,angle)
    const y=sliderHeight(...throwPin,x,61)
    bar(x,198,x,99,6)
    bar(x-7,123,x+7,123,8)
    bar(x,y,x,y-48,7)
    halo(x,y-68,45,.47+.26*Math.cos(angle))
    sprite('lantern',x,y-67,59,96,0,.5,.5)
    poles.push({x,y,throwPin})
  }
  movement(d,a)
  for(const {x,y,throwPin} of poles){
    rod(d,...throwPin,x,y,5)
    pin(...throwPin,4);bearing(d,x,y,5)
  }
}
// A crank drives a rigid hammer through a four-bar. The lowest position
// of the head coincides with the workpiece at top dead centre.
function hammerPose(a){
  const pivotX=quartersX[2],pivotY=83.2,r=6.5,b=33,h=quartersY-pivotY
  const arm=rocker(pivotX,quartersY,pivotX,pivotY,a,r,b,1)
  // At extension the crank and connecting rod are collinear.
  const stop=Math.asin((2*r*arm.length+r*r)/(2*h*b))
  return {arm,angle:arm.tilt-stop}
}
function smith(d,t){
  const {sprite,bar,halo}=d
  const a=t*tau*2,{arm,angle}=hammerPose(a)
  sprite('kiln',193,182,127,137,0,.5,1)
  halo(192,137,49,.46)
  postAt(d,arm.px,arm.py)
  sprite('anvil',408,121,91,72,0,.5,.03)
  bar(389,117,422,117,7,['#5f2318','#ffbd56','#ff872e','#8e2914'])
  sprite('mallet',arm.px,arm.py,138,72,angle,.09,.51)
  halo(402,114,34,.86*sweep(angle,-.08,0))
  movement(d,a)
  couple(d,arm,5.2)
}
function harvest(d,t){
  const {sprite,bar,pin}=d
  const x=283+172*t, a=(x-283)/quartersR, u=quartersX[0]
  sprite('hollow',455,175,141,124,0,.5,1)
  const tail=rocker(u,198,206,151,a,9,26,1)
  const y=105+17*t
  sprite('plume',206,151,97,125,tail.tilt,.68,.94)
  sprite('squirrel',236,167,100,133,0,.5,.98)
  bar(x,y+18,x,163,6)
  const dx=455-x
  // A nut rides on a fork up to the dark opening of the hollow oak.
  const scale=.98-.18*sweep(x,420,455)
  d.halo(x,y,29,.55)
  sprite('acorn',x,y,37*scale,51*scale,-dx/30)
  bar(x-14,y+20,x+14,y+20,7)
  pin(x,y+20,4)
  quarterRunner(d,a,283)
  couple(d,tail,4)
}

// Four independent progress displays. A missing value switches to a closed
// periodic trajectory. Numeric progress can be scrubbed in either direction.
Object.assign(loaderArt,{
  silkgauge: ['screw','cog18','mini-rib','mini-sakura','mini-cho','mini-sprig'],
  fishdance: ['screw','cog18','mini-aka','mini-kuro','mini-bowlblue','mini-lanternred'],
  watermill: ['screw','cog18','mini-moss','mini-acer','mini-pipe','mini-spout','mini-drop'],
  snowfall:  ['screw','cog18','cog12','mini-flake','mini-snowhare','mini-snowpine']
})
Object.assign(scenes,{
  silkgauge:silkDial,fishdance:swimmingPair,watermill:mapleMill,snowfall:frostTrain
})
function silkDial(d,p,done,loop){
  const {sprite,bar,pin,gear,halo}=d
  const t=loop==null?p:.5-.5*Math.cos(tau*loop)
  const a=.22+1.13*t,x=357,y=260
  const h=rocker(605,242,571,103,a+2.5,23,43,-1)
  sprite('mini-sprig',158,207,198,108,-.94,.05,.50)
  bar(114,292,610,292,17)
  for(const u of [126,605]){
    belt(d,u,242,x,y,25,3)
    gear(18,u,242,a,1.04)
    balance(d,u,242,25,a)
  }
  balance(d,x,y,25,a)
  for(let i=5;i>=0;i--){
    const b=a*i/5
    if(i)sprite('mini-rib',x,y,92,240,-b,.5,.93)
    sprite('mini-rib',x,y,92,240,b,.5,.93)
  }
  couple(d,h,6)
  const insect=crank(571,103,68,Math.PI+h.tilt)
  rod(d,571,103,...insect,6)
  sprite('mini-cho',...insect,112,73,h.tilt)
  pin(...insect,4)
  halo(x,y,82,.75*done)
  sprite('mini-sakura',x,y,89,84,a)
  pin(x,y,8,a)
}
function swimmingPair(d,p,done,loop){
  const {sprite,bar,pin,gear,halo,c}=d
  const a=tau*(loop==null?2*p+.25*done:loop*2)
  const y=227,fish=[]
  // Two equal cranks on the same belt carry opposing fish. The cranks
  // are half a turn apart and each drives an upright slider.
  bar(151,54,569,54,13)
  sprite('mini-bowlblue',360,256,560,127)
  for(const side of [-1,1]){
    const x=360+side*222
    bar(x,54,x,275,15)
    bar(x-20,281,x+20,281,14)
    pin(x,54,8)
    const lamp=rocker(x,y,x,54,a,17,41,side)
    couple(d,lamp,4)
    sprite('mini-lanternred',x,54,74,98,lamp.tilt,.5,.05)
    halo(x-54*lamp.tilt,104,44,.45)
    const u=360+side*92
    bar(u,93,u,249,10)
    belt(d,x,y,u,y,16,3)
    const phase=side===1?a:a+Math.PI
    const q=crank(u,y,34,phase)
    const v=sliderHeight(...q,u,95)
    gear(18,u,y,phase,.88)
    balance(d,x,y,16,a)
    rod(d,...q,u,v,7)
    pin(...q,5)
    pin(u,y,6,a)
    fish.push([side===1?'mini-aka':'mini-kuro',u,v,159,96,0,.5,.52])
  }
  // The two crank pulleys share the same belt; both pinions turn clockwise.
  belt(d,268,y,452,y,16,3)
  for(const x of [268,452])balance(d,x,y,16,a)
  for(const part of fish)sprite(...part)
  c.save()
  c.beginPath();c.rect(74,258,572,65);c.clip()
  sprite('mini-bowlblue',360,256,560,127)
  c.restore()
}
function mapleMill(d,p,done,loop){
  const {gear,sprite,bar,pin,halo}=d
  const phase=loop==null?p*2+done*.25:loop*2
  const a=tau*phase,x=485,y=213
  bar(68,286,622,286,12)
  sprite('mini-acer',554,290,251,237,0,.5,1)
  sprite('mini-spout',125,289,157,254,0,.5,1)
  bar(319,281,319,149,15)
  const arm=rocker(x,y,319,149,a,25,63,-1)
  const tilt=arm.tilt-.12
  const lip=crank(319,149,-128,tilt)
  // Every cup in the waterwheel stays pinned at the same radius.
  gear(18,x,y,a,1.70)
  for(let i=0;i<8;i++){
    const b=a+i*tau/8
    const [u,v]=crank(x,y,69,b)
    rod(d,u,v,...crank(u,v,16,b+.5),8)
    pin(u,v,4,b)
  }
  for(let i=0;i<3;i++){
    const q=(phase+i/3)%1
    const h=Math.sin(Math.PI*q)
    if(h>0)sprite('mini-drop',lip[0]+(194-lip[0])*(1-q),99+(lip[1]-99)*q*q,18*h,30*h)
  }
  sprite('mini-pipe',319,149,273,51,tilt,.56,.5)
  couple(d,arm,8)
  pin(x,y,9,a)
  sprite('mini-moss',232,278,281,82)
  halo(319,149,43,.44*done)
}
function frostTrain(d,p,done,loop){
  const {gear,pin,sprite,bar,halo}=d
  const a=tau*(loop==null?p*2:loop*2)
  const teeth=[18,12,18,12,18],scale=1.42
  const axes=trainCentres(teeth,360-157.5*scale,scale)
  const angles=trainAngles(teeth,a),y=229
  bar(110,298,615,298,14)
  for(const x of [105,616])sprite('mini-snowpine',x,276,139,193,0,.50,1)
  for(const [i,x] of axes.entries()){
    const b=angles[i]
    gear(teeth[i],x,y,b,scale)
    if(i%2===0){
      const r=13
      belt(d,x,y,x,93,r,3)
      balance(d,x,y,r,b)
      halo(x,93,66,.5*done,'157,220,255')
      sprite('mini-flake',x,93,114,121,b)
      pin(x,93,7,b)
    }else{
      const q=crank(x,y,25,b)
      const v=sliderHeight(...q,x,105)
      bar(x,91,x,y-12,8)
      rod(d,...q,x,v,6)
      pin(...q,5,b)
      pin(x,y,7,b)
      sprite('mini-snowhare',x,v,96,78,0,.5,.6)
    }
  }
}

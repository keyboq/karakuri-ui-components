// Four small seasonal automata. The switch is the only time source.
// Each assembly is clipped by the same slot as the rest of the quarter.
Object.assign(quarter,{
  blossom: [springFan,  'garden', 'rib sakura sprig cho', .26],
  sukui:   [summerFair, 'bridge', 'bowlblue aka kuro scoop lanternred', .27],
  sozu:    [autumnGarden,'wind',  'moss acer pipe spout drop', .25],
  snowman: [winterHoist,'sky',    'frosthead frostbody snowpine snowhare flake', .26]
})

function springFan(d,t){
  const {sprite,bar,pin}=d
  const x=324, y=155, a=1.21*t
  // A bundle of overlapping gilded ribs opens around the same rivet.
  // The last rib is keyed directly to the pulley. Eight equal pleats
  // distribute the opening angle, with the middle rib fixed upright.
  const out=rocker(quartersX[6],198,461,96,a+2.45,16,30,-1)
  postAt(d,461,96)
  sprite('sprig',462,85,104,62,-.76,.04,.50)
  bar(171,177,509,177,8)
  movement(d,a)
  workshopDrive(d,quartersX[4],198,x,y,15,a)
  for(let i=4;i>=0;i--){
    const tilt=(a+.055)*i/4
    if(i)sprite('rib',x,y,55,140,-tilt,.5,.93)
    sprite('rib',x,y,55,140,tilt,.5,.93)
  }
  sprite('sakura',x,y,46,44,a)
  pin(x,y,4,a)
  couple(d,out,4)
  const tip=crank(461,96,55,Math.PI+out.tilt)
  rod(d,461,96,...tip,4)
  sprite('cho',...tip,72,46,out.tilt-.13,.50,.55)
  pin(...tip,2.5)
}

function summerFair(d,t){
  const {sprite,c,bar,pin,halo}=d
  const a=4.55*t, x=quartersX[6],y=111
  const arm=rocker(x,198,x,y,a,13,34)
  const [cx,cy]=crank(x,y,-128,arm.tilt)
  const catchFish=sweep(t,.04,.52)
  postAt(d,x,y)
  const stand=quartersX[0]
  postAt(d,stand,24)
  bar(stand,25,249,25,7)
  const lamp=rocker(stand,198,239,25,a+.9,11,24,-1)
  rod(d,lamp.u,lamp.v,lamp.a,lamp.b,3)
  rod(d,lamp.a,lamp.b,239,25,4)
  sprite('lanternred',239,25,58,80,lamp.tilt*.75,.50,.055)
  halo(239-24*lamp.tilt,67,43,.43)
  pin(239,25,4)
  // Rear bowl, net, two fish, then the near rim in front of the catch.
  sprite('bowlblue',330,155,244,65)
  sprite('scoop',x,y,188,96,arm.tilt,.94,.50)
  sprite('kuro',256+27*t,135-6*Math.sin(a),67,42,-.12*Math.cos(a))
  sprite('aka',cx+56*(1-catchFish),cy-8,73,45,arm.tilt*.56)
  c.save()
  c.beginPath();c.rect(202,151,256,39);c.clip()
  sprite('bowlblue',330,155,244,65)
  c.restore()
  movement(d,a)
  couple(d,arm,5)
  pin(lamp.u,lamp.v,4)
}

function autumnGarden(d,t){
  const {sprite,bar,pin}=d
  const a=.15+4.74*t,x=quartersX[4],y=110
  const arm=rocker(x,198,x,y,a,13,34,-1)
  sprite('acer',460,186,167,135,0,.50,1)
  sprite('spout',228,181,102,159,0,.50,1)
  bar(363,180,x,y,10)
  bar(409,180,x,y,10)
  const fill=sweep(t,.04,.51),pour=sweep(t,.69,.96)
  const lip=crank(x,y,-99,arm.tilt)
  // The glass droplet follows the mouth for the tipping part of the cycle.
  const u=279+(lip[0]-279)*fill
  const v=65+(lip[1]-65)*fill
  sprite('drop',u-9*pour,v+(175-v)*pour,16,26,arm.tilt*(1-pour))
  sprite('pipe',x,y,193,36,arm.tilt,.56,.49)
  sprite('moss',271,167,154,47)
  movement(d,a)
  couple(d,arm,5)
  pin(x,y,7,arm.tilt)
}

function winterHoist(d,t){
  const {bar,sprite,pin}=d
  const a=7.2*t, cx=240+15*a, axis=quartersX[0]
  // The top run of a belt carries a travelling hoist. A winding drum on
  // the trolley lowers the ornament one notch while it traverses the rail.
  sprite('snowpine',474,181,103,145,0,.5,1)
  postAt(d,axis,19)
  postAt(d,435,19)
  bar(axis,19,435,19,8)
  belt(d,axis,198,axis,33,15,3)
  balance(d,axis,33,15,a)
  belt(d,axis,33,435,33,15,3)
  balance(d,435,33,15,a)
  const rear=rocker(quartersX[2],198,263,148,a+.3,10,26)
  const line=22+30*t
  sprite('frostbody',240+15*7.2,185,114,83,0,.5,1)
  bar(cx-14,18,cx+14,18,9)
  bar(cx,18,cx,line+5,2.6)
  sprite('frosthead',cx,line,63,67,0,.50,0)
  balance(d,cx-9,18,9,(line-22)/9)
  sprite('flake',435,33,42,42,a)
  pin(435,33,4)
  movement(d,a)
  balance(d,axis,198,15,a)
  couple(d,rear,4)
  sprite('snowhare',263,148,76,62,rear.tilt,.55,.48)
  pin(263,148,3)
}

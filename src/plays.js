// Eight short scenes from traditional tales. Every limb is drawn from a
// separate physical pivot. The same progress parameter drives the entire set.
Object.assign(quarter,{
  loom:   [weavingCrane, 'bamboo','crane ivory loom shuttle silk', .32],
  bowl:   [littleBoat, 'port','boy bowl paddle torii surf', .30],
  grapes: [sourGrapes, 'bloom','fox brush grapes trellis', .29],
  singer: [gardenSinger, 'garden','bird azure perch cage palace', .30],
  petal:  [flowerChild, 'frog','princess tulip sepals bluewing', .35],
  soldier:[nutcracker, 'cuckoo','soldier jaw nut snare cornet', .35],
  icarus: [wingedFlight, 'air','flyer icarwing helios temple cloud', .29],
  jade:   [jadeMoon, 'cave','chang jade bunny mortar pestle cloud', .29]
})
// Capture a vertical slot with a horizontal crank component. The pin is
// mounted on one of the four large wheels beneath the guide.
function transverse(d,axis,phase,r,y){
  const [x,pinY]=crank(axis,198,r,phase)
  d.bar(x,198-r-5,x,y,5)
  for(const sign of [-1,1])d.bar(x+sign*5,198-r-5,x+sign*5,198+r+5,3)
  for(const end of [198-r-5,198+r+5])d.bar(x-5,end,x+5,end,4)
  d.pin(x,pinY,4.4,phase)
  return x
}
function weavingCrane(d,t){
  const {c,bar,sprite,pin}=d, a=2*tau*t
  const loomX=quartersX[4],x=233,y=91
  const wing=rocker(quartersX[0],198,x,y,a+.61,9,28,1)
  postAt(d,x,98)
  sprite('crane',x,y,112,151,0,.61,.45)
  sprite('ivory',x,y,91,53,.04+wing.tilt,.92,.33)
  foot(d,x-9,174,60)
  sprite('loom',loomX,185,167,174,0,.5,1)
  c.save()
  c.beginPath();c.rect(loomX-36,111,72,48);c.clip()
  sprite('silk',loomX,121+38*t,75,71,0,.5,1)
  c.restore()
  movement(d,a)
  const mx=transverse(d,loomX,a,19,99)
  bar(loomX-51,101,loomX+51,101,5)
  sprite('shuttle',mx,98,52,15)
  couple(d,wing,4)
  pin(x,y,5)
}
function littleBoat(d,t){
  const {bar,sprite,pin}=d
  const a=t*tau, x=215+quartersR*a,y=103+5*Math.cos(2*a)
  sprite('torii',477,186,141,157,0,.5,1)
  bar(x,167,x,y+22,10)
  sprite('boy',x-12,y+33,67,97,0,.5,1)
  sprite('bowl',x,y+42,130,83,0,.5,.5)
  const pivot=rocker(x-25,y+42,x+11,y-11,a*2,7,16,-1)
  balance(d,x-25,y+42,13,a*2)
  sprite('paddle',pivot.px,pivot.py,101,14,.95+pivot.tilt,.17,.48)
  couple(d,pivot,3)
  for(let j=0;j<3;j++)sprite('surf',211+j*130,184+5*Math.sin(a*2+2*j),151,52,0,.5,1)
  quarterRunner(d,a,215)
  pin(pivot.px,pivot.py,4)
}
function sourGrapes(d,t){
  const {bar,sprite,pin}=d,a=tau*2*t+Math.PI/2
  const x=quartersX[2],from=crank(x,198,20,a),y=sliderHeight(...from,x,51)
  const stem=rocker(quartersX[4],198,370,47,a+1.6,6,22,1)
  sprite('trellis',342,186,315,183,0,.5,1)
  postAt(d,x,131)
  foot(d,x,y,65)
  sprite('grapes',370,47,43,64,stem.tilt,.46,.09)
  const pivot=rocker(x,y-12,x-15,y-19,a+1,3,10)
  sprite('brush',pivot.px,pivot.py,56,73,pivot.tilt,.879,.88)
  sprite('fox',x,y-2,83,97,0,.36,1)
  balance(d,x,y-12,8,a+1)
  couple(d,pivot,2.2)
  movement(d,a)
  rod(d,...from,x,y,5)
  pin(...from,5);bearing(d,x,y,5)
  couple(d,stem,3.6)
}
function gardenSinger(d,t){
  const {bar,sprite,pin}=d,a=tau*t
  sprite('palace',199,181,144,106,0,.5,1)
  const x=335,y=86
  const f=rocker(quartersX[2],198,x,y,a*2,11,25)
  sprite('perch',340,182,79,77,0,.5,1)
  sprite('bird',x,y,111,70,0,.287,.64)
  sprite('azure',x,y,61,60,.25+f.tilt,.11,.84)
  const hook=rocker(quartersX[6],198,484,29,2*a+.5,8,26,-1)
  bar(511,198,511,29,7);bar(511,29,484,29,8)
  sprite('cage',484,29,107,132,hook.tilt,.5,.067)
  movement(d,2*a)
  couple(d,f,4.2)
  couple(d,hook,3.4)
  pin(x,y,5)
}
// The flower uses two opposite arms on geared hubs. The inner lift
// follows a groove in a face cam, rising only after the petals part.
function flowerChild(d,t){
  const {c,sprite,bar,pin}=d, a=Math.PI*sweep(t,.18,1)
  const px=340,py=140
  const f=(1-Math.cos(a))/2
  const height=155-32*f
  postAt(d,px,104)
  bar(px,173,px,height,12)
  foot(d,px,height,53)
  sprite('princess',px,height,70,102,0,.5,1)
  for(const side of [-1,1]){
    c.save()
    c.translate(px+side*9,py)
    c.scale(-side,1)
    sprite('tulip',0,0,69,96,.56-f*1.30,.864,.9)
    c.restore()
  }
  sprite('sepals',px,179,108,73,0,.5,1)
  const rods=[]
  for(const side of [-1,1]){
    const x=px+side*134
    const p=rocker(side<0?quartersX[0]:quartersX[6],198,x,114,2*a+side*.87,11,24,side)
    postAt(d,x,114)
    const tip=crank(x,114,56,p.tilt-1.57)
    bar(x,114,...tip,4)
    sprite('bluewing',...tip,60,51,side*.22+p.tilt)
    rods.push(p)
  }
  movement(d,2*a)
  for(const p of rods)couple(d,p,4)
  // The reduction shaft is visible through the leaves.
  bar(336,186,336,141,6)
  for(const side of [-1,1]){
    const x=px+side*9
    const end=crank(x,py,14,-Math.PI/2-side*(.16+f*.7))
    bar(x,py,...end,5);pin(x,py,5)
  }
}
function nutcracker(d,t){
  const {sprite,bar,pin}=d, a=tau*2*t+.7
  const x=340,y=198
  const jawPin=crank(x,y,5.9,-1.5*a),top=sliderHeight(...jawPin,x,55)
  const left=rocker(quartersX[0],198,178,96,a+1.88,7,28,-1)
  const right=rocker(quartersX[6],198,452,90,a,9,29,1)
  postAt(d,178,96);postAt(d,452,90)
  const beat=crank(178,96,60,-.19+left.tilt)
  sprite('snare',226,178,86,80,0,.5,1)
  bar(178,96,...beat,4);bearing(d,...beat,6)
  sprite('cornet',452,90,93,50,right.tilt,.15,.5)
  bar(x,top,x,top-40,5)
  sprite('soldier',x,181,90,178,0,.5,1)
  sprite('jaw',x,top-42,25,30,0,.5,.06)
  sprite('nut',x,top-47,9,9)
  movement(d,a)
  rod(d,...jawPin,x,top,4.5);pin(...jawPin,5);pin(x,top,5)
  couple(d,left,3.8);couple(d,right,4.4)
}
function wingedFlight(d,t){
  const {c,sprite,bar,pin,halo}=d
  const a=t*tau,x=239+quartersR*a,y=132-48*sweep(t,.13,.89)
  sprite('temple',178,185,106,112,0,.5,1)
  postAt(d,499,54)
  halo(499,54,64,.48)
  sprite('helios',499,54,83,83,a*.25)
  bar(324,198,324,150,5)
  sprite('cloud',324,146,100,51)
  bar(x,165,x,y,7)
  bar(x,165,x,141,14)
  c.save()
  c.translate(x,y)
  const flap=rocker(1,14,0,0,2*a,3.2,9)
  sprite('flyer',0,0,121,79,.07,.52,.32)
  sprite('icarwing',0,0,81,71,flap.tilt-.16,.88,.84)
  balance(d,1,14,8,2*a)
  couple(d,flap,2.6)
  c.restore()
  quarterRunner(d,a,239)
}
function jadeMoon(d,t){
  const {sprite,bar,halo,pin}=d
  const a=t*tau*2
  postAt(d,373,69)
  halo(373,69,88,.54)
  sprite('jade',373,69,122,122)
  const x=234+100*sweep(t,.03,.99),y=139-74*sweep(t,.12,.99)
  bar(x,169,x,y,6)
  bar(x,169,x,145,11)
  sprite('chang',x,y,116,105,0,.55,.47)
  sprite('cloud',x,y+46,122,62)
  const axis=quartersX[6],p=crank(axis,198,13,a)
  const top=sliderHeight(...p,axis,75)
  postAt(d,axis,128)
  bar(axis,top,axis,top-69,6)
  sprite('pestle',axis,top-22,24,87)
  sprite('bunny',427,176,62,89,.07*Math.sin(a),.5,1)
  sprite('mortar',axis,181,64,59,0,.5,1)
  movement(d,a)
  bar(211,168,354,168,7)
  foot(d,x,162,46)
  rod(d,...p,axis,top,5)
  pin(...p,5);pin(axis,top,5)
}

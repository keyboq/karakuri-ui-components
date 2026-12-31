// Moving miniatures. The travelling stage, ornamental mechanisms and switch
// thumb share one reversible input. Nothing runs on a second timer.
Object.assign(quarter,{
  tea:       [teaService, 'bamboo','server teacup bonsai', .28],
  ink:       [butterflyPress, 'mill','headstock pressbed printcard', .25],
  coffee:    [morningRoast, 'cuckoo','grinder mug roast', .29],
  steam:     [riverQueen, 'port','steamer paddlewheel tidal', .29],
  alpine:    [mountainLift, 'sky','gondola peaks chalet', .28],
  blimp:     [airMail, 'air','zeppelin mast airprop cloud', .29],
  cat:       [tangledThread, 'cuckoo','tabby catpaw yarn', .27],
  ice:       [iceDance, 'turtle','skater flipper icearch', .28],
  woodpecker:[forestKnock, 'garden','pecker crest trunk', .28],
  hoist:     [dockCrane, 'port','derrick boom crate', .26],
  roundabout:[gallop, 'fair','canopy pony kelpie', .27],
  cinema:    [pictureHouse, 'town','projector spool screen pony', .27],
  hats:      [winterKindness, 'bamboo','jizo straw merchant snowpine', .29],
  treasure:  [sparrowGift, 'garden','sparrow sparwing basket lid coins', .29],
  north:     [northWind, 'air','boreas sunface traveler cape', .27],
  axes:      [woodcutter, 'turtle','logger spirit goldaxe silveraxe ironaxe tidal', .27]
})

// An equal-diameter pair can feed another wheel on the same shaft.
function workshopDrive(d,x,y,u,v,r,a){
  belt(d,x,y,u,v,r)
  balance(d,x,y,r,a)
  balance(d,u,v,r,a)
}
function teaService(d,t){
  const {sprite,bar,pin}=d
  const a=tau*t, x=208+quartersR*a*.77
  sprite('bonsai',477,181,126,134,0,.5,1)
  bar(413,182,520,182,10)
  quarterRunner(d,a*.77,208)
  // The cup is seated on the tray. Its base must never separate on reversal.
  bar(x-31,153,x+37,153,7)
  sprite('server',x,155,130,150,0,.45,1)
  sprite('teacup',x+40,75,42,31,0,.5,.97)
  for(const side of [-1,1])pin(x+side*21,156,5,a)
}

function butterflyPress(d,t){
  const {sprite,bar,pin,c,halo}=d
  const x=quartersX[2],a=tau*(t-.25), throwPin=crank(x,198,15,a)
  const bottom=sliderHeight(...throwPin,x,119)+15
  const feed=sweep(t,.54,.96)
  for(const side of [-1,1]){
    postAt(d,x+side*78,25)
    bar(x+side*78,71,x,71,4)
  }
  bar(x-78,25,x+78,25,11)
  bar(x+69,149,504,149,10)
  postAt(d,494,149)
  // The sliding print is revealed by the mouth of the press, after contact.
  c.save()
  c.beginPath();c.rect(x+60,53,204,100);c.clip()
  sprite('printcard',x+153*feed,107,124,82)
  c.restore()
  sprite('pressbed',x,109,155,86,0,.5,.023)
  bar(x,22,x,bottom-37,10)
  sprite('headstock',x,bottom,100,78,0,.5,.98)
  halo(x,109,63,.44*Math.max(0,(bottom-103)/6))
  movement(d,a)
  rod(d,...throwPin,x,bottom-15,6)
  // A wrist pin drives the head through the lower edge of the guide.
  pin(...throwPin,5);bearing(d,x,bottom-15,7)
}

function morningRoast(d,t){
  const {sprite,bar,pin,c}=d
  const x=261, y=42, a=t*tau*2
  postAt(d,x,y)
  sprite('grinder',x,181,126,156,0,.5,1)
  // A horizontal handle projects as an ellipse in the elevation view.
  const hx=x+53*Math.cos(a),hy=y+7*Math.sin(a)
  bar(x,y,x,28,9)
  rod(d,x,28,hx,hy-14,5)
  bar(hx,hy-13,hx,hy-23,10)
  pin(x,28,4,a)
  const trayX=397+47*sweep(t,.3,.93)
  bar(346,171,510,171,10)
  postAt(d,475,171)
  bar(trayX-52,163,trayX+54,163,8)
  sprite('mug',trayX,163,105,93,0,.5,1)
  // A chute fixed to the mill supports each rolling bean up to the hopper.
  rod(d,304,58,432,24,7)
  rod(d,314,56,318,94,6)
  rod(d,377,39,318,94,4)
  pin(318,94,5);pin(377,39,4)
  c.save();c.beginPath();c.rect(302,-4,153,68);c.clip()
  for(let i=0;i<3;i++){
    const f=clamp((t-.13*i)*1.56)
    const pos=380+i*29-(109+i*29)*f
    sprite('roast',pos,44-(pos-304)*34/128,26,22,(pos-380)/12+i)
  }
  c.restore()
  movement(d,a)
  workshopDrive(d,quartersX[2],198,x,145,12,a)
}

function riverQueen(d,t){
  const {sprite,bar,pin}=d, a=tau*t
  // A drive shaft emerges through the hull at the paddle hub.
  const x=quartersX[2],y=128
  for(let i=0;i<3;i++)sprite('tidal',207+i*131+8*Math.cos(2*a+i*2),185,175,69,0,.5,1)
  postAt(d,x,y)
  bar(190,164,484,164,9)
  sprite('steamer',344,164,272,159,0,.5,1)
  movement(d,a)
  belt(d,x,198,x,y,13,3)
  sprite('paddlewheel',x,y,83,83,a)
  balance(d,x,198,13,a)
  pin(x,y,6,a)
  const [u,v]=crank(x,198,13,a),[w,z]=crank(x,y,13,a)
  rod(d,u,v,w,z,4)
  pin(u,v,4);pin(w,z,4)
}

function mountainLift(d,t){
  const {sprite,bar,pin}=d
  const left=quartersX[0],right=quartersX[6],y=31,r=16
  const a=t*183/r
  sprite('peaks',332,165,294,178,0,.5,.88)
  for(const x of [left,right])postAt(d,x,y)
  sprite('chalet',476,183,122,96,0,.5,1)
  movement(d,a)
  workshopDrive(d,left,198,left,y,r,a)
  belt(d,left,y,right,y,r)
  balance(d,right,y,r,a)
  const x=227+r*a
  sprite('gondola',x,y-r,105,110,0,.5,.083)
  bar(x-9,y-r,x+9,y-r,5)
  pin(x,y-r,5)
}

function airMail(d,t){
  const {c,sprite,bar,pin}=d, a=t*tau,x=241+quartersR*a
  const y=102-28*sweep(t,.21,.74), propY=y-19
  bar(346,190,346,52,4)
  sprite('cloud',349,47,119,66)
  sprite('mast',181,182,86,165,0,.5,1)
  bar(x,164,x,y+19,6);bar(x,162,x,128,12)
  sprite('zeppelin',x,y,173,121)
  c.save()
  c.translate(x-86,propY)
  c.transform(1,0,.12*Math.sin(5*a),Math.cos(5*a),0,0)
  sprite('airprop',0,0,16,76)
  c.restore()
  pin(x-86,propY,5)
  quarterRunner(d,a,241)
}

function tangledThread(d,t){
  const {sprite,bar,pin}=d
  const a=t*tau+.7, x=284,y=90
  const paw=rocker(quartersX[2],198,x,y,a,14,25,-1)
  const roll=90*sweep(t,.358,.87)
  bar(194,167,503,167,9)
  sprite('tabby',x,y,161,157,0,.714,.55)
  sprite('catpaw',x,y,77,75,paw.tilt-.14,.167,.206)
  movement(d,a)
  couple(d,paw,4)
  // Roll one arc length for each unit of travel along the upper rail.
  const r=35
  sprite('yarn',377+roll,163-r,2*r,2*r,roll/r)
  pin(377+roll,163-r,4,roll/r)
}

function iceDance(d,t){
  const {sprite,bar,pin}=d, a=t*tau
  sprite('icearch',340,182,235,178,0,.5,1)
  const x=quarterRunner(d,a), y=82
  const f=rocker(x+3,151,x-8,y,a*2,8,19)
  bar(x-26,153,x+30,153,6)
  sprite('skater',x-8,y,84,132,0,.40,.40)
  sprite('flipper',x-8,y,44,63,.21+f.tilt,.80,.12)
  balance(d,x+3,151,12,2*a)
  couple(d,f,3)
  pin(x-8,y,5)
}

function forestKnock(d,t){
  const {sprite,bar,pin}=d, a=t*tau*2-.23
  const x=296,y=67
  const head=rocker(quartersX[2],198,x,y,a,12,28,1)
  postAt(d,217,157)
  bar(196,162,408,162,12)
  sprite('trunk',411,182,159,174,0,.50,1)
  sprite('pecker',x,y,105,123,0,.814,.074)
  sprite('crest',x,y,107,72,head.tilt+.10,.33,.875)
  movement(d,a)
  couple(d,head,4)
  pin(x,y,5,head.tilt)
}

function dockCrane(d,t){
  const {sprite,bar,pin}=d
  const x=228,y=30, axle=quartersX[6],r=14
  const a=4.12*t, hook=117-r*a
  // The hauling drum and both sheaves take up the same length of rope.
  const left=quartersX[0]
  bar(left,198,left,y,5)
  bar(axle+r,y,axle+r,hook,3)
  rod(d,x,112,351,y+5,6)
  sprite('derrick',x,y,106,171,0,.5,.066)
  sprite('boom',x,y,301,71,0,.058,.49)
  movement(d,-a)
  bar(left-r,198,left-r,y,3)
  bar(left,y-r,axle,y-r,3)
  for(const [u,v] of [[left,198],[left,y],[axle,y]])balance(d,u,v,r,-a)
  sprite('crate',axle+r,hook,40,78,0,.5,.052)
  pin(axle+r,hook,3)
}

function gallop(d,t){
  const {sprite,bar,pin,halo}=d, a=t*tau*1.75
  const mounts=[]
  bar(206,182,474,182,11)
  for(const x of [220,460]){
    bar(x,68,x,182,6)
    for(const y of [71,164])pin(x,y,5)
  }
  postAt(d,340,48)
  for(const i of [2,4]){
    const x=quartersX[i], p=a+(i===2?0:Math.PI)
    const from=crank(x,198,14,p), y=sliderHeight(...from,x,54)
    bar(x,46,x,168,6)
    bar(x-6,y,x+6,y,8)
    const horse=i===2
    sprite(horse?'pony':'kelpie',x,y+3,horse?86:68,horse?74:78,0,.5,.96)
    mounts.push({x,y,from})
  }
  sprite('canopy',340,73,270,88,0,.5,.88)
  for(let i=-3;i<=3;i++)halo(340+i*30,70,23,.3+.26*Math.cos(a+i))
  movement(d,a)
  for(const {x,y,from} of mounts){
    rod(d,...from,x,y,5)
    pin(...from,4);bearing(d,x,y,6)
  }
}

function pictureHouse(d,t){
  const {c,sprite,bar,pin,halo}=d,a=tau*t*2
  const x=quartersX[0],y=43
  postAt(d,420,123)
  sprite('screen',434,181,191,176,0,.5,1)
  // A film strip travels behind the screen aperture. No opaque background
  // rectangle is needed for a transparent embed.
  const lit=sweep(t,.21,.54)
  c.save()
  c.globalAlpha=lit
  c.beginPath();c.rect(368,43,132,92);c.clip()
  for(let i=0;i<2;i++){
    const cx=307+260*t-i*160
    sprite('pony',cx,94+7*Math.cos(2*a+i),82,71,.08*Math.sin(2*a+i))
  }
  c.restore()
  halo(431,94,75,.25*lit)
  c.save()
  c.globalAlpha=.17*lit
  c.fillStyle='#ffedaf'
  c.beginPath();c.moveTo(301,91);c.lineTo(367,47);c.lineTo(367,132);c.lineTo(301,107);c.closePath();c.fill()
  c.restore()
  belt(d,x,198,x,y,10)
  bar(181,176,280,176,10)
  sprite('projector',237,174,124,124,0,.5,1)
  belt(d,x,y,x+65,y,16)
  for(const u of [x,x+65]){
    sprite('spool',u,y,60,60,a)
    pin(u,y,5,a)
  }
  halo(290,98,30,.68*lit)
  movement(d,a)
  balance(d,x,198,10,a)
}

// Short mechanical retellings. Dwell sections come from the cam position
// rather than elapsed time so a half-finished performance can run backwards.
function winterKindness(d,t){
  const {bar,sprite,pin}=d,a=t*tau*1.5
  sprite('snowpine',195,181,137,131,0,.5,1)
  sprite('merchant',232,176,116,142,0,.5,1)
  bar(285,174,514,174,10)
  for(let i=0;i<3;i++){
    const x=322+i*75, down=sweep(t,.24+.19*i,.58+.19*i)
    const y=28+51*down
    bar(x,182,x,y,5)
    bar(x-7,84,x+7,84,7)
    sprite('jizo',x,171,54,103,0,.5,1)
    sprite('straw',x,y,72,37,0,.5,.83)
  }
  movement(d,a)
  for(const i of [2,4,6]){
    const x=quartersX[i], p=a-i*.9
    const [u,v]=crank(x,198,13,p)
    rod(d,x,198,u,v,6)
    pin(u,v,4)
  }
}

function sparrowGift(d,t){
  const {sprite,bar,pin,halo}=d,a=tau*t*2
  const x=242,y=85
  const f=rocker(quartersX[0],198,x,y,a,13,25)
  postAt(d,225,130)
  bar(184,138,304,138,12)
  sprite('sparrow',x,y,129,104,0,.36,.434)
  sprite('sparwing',x,y,83,55,.15+f.tilt,.078,.40)
  const lift=sweep(t,.24,.84)
  const gold=sweep(t,.49,.95)
  bar(339,174,515,174,11)
  postAt(d,354,93)
  sprite('lid',354,100,142,59,-.66*lift,.025,.86)
  pin(354,100,6)
  halo(422,99,66,.65*gold)
  sprite('coins',439,132-gold*47,109,67)
  sprite('basket',422,179,161,93,0,.5,1)
  movement(d,a)
  couple(d,f,4)
  pin(x,y,6)
}

function northWind(d,t){
  const {sprite,bar,pin,halo}=d, a=tau*t
  postAt(d,212,58)
  sprite('boreas',215,57,113,94,.16*Math.sin(3*a))
  pin(232,57,5)
  const sun=106-56*sweep(t,.36,.82)
  postAt(d,461,sun)
  halo(461,sun,72,.70*sweep(t,.4,.84))
  sprite('sunface',461,sun,99,103)
  const x=213+quartersR*a
  const open=sweep(t,.54,.94)
  bar(x,160,x,105,6)
  sprite('traveler',x,157,75,102,0,.5,1)
  const px=x-12-49*open,py=85+44*open
  // The costume is hinged at the clasp. A follower slides the pin down
  // and folds the mantle away from the traveller.
  bar(x-12,155,px,py,4)
  sprite('cape',px,py,72,64,.13*Math.sin(3*a)*(1-open)+.72*open,.68,.15)
  pin(px,py,4)
  quarterRunner(d,a,213)
}

function woodcutter(d,t){
  const {sprite,bar,pin,halo,c}=d, a=t*tau*1.5
  const f=sweep(t,.32,.51)+sweep(t,.62,.81)
  const x=340, y=134
  sprite('logger',201,180,130,130,0,.5,1)
  sprite('spirit',483,183,157,153,0,.5,1)
  postAt(d,x,101)
  halo(x,92,62,.36)
  // Three tools on one rotating carrier. The unused blades stay below
  // the waterline, with a long dwell on the ordinary iron axe.
  c.save()
  c.beginPath();c.rect(217,0,246,154);c.clip()
  const axes=['goldaxe','silveraxe','ironaxe']
  for(let i=0;i<axes.length;i++){
    const turn=(i-f)*tau/3
    const end=crank(x,y,26,turn-Math.PI/2)
    rod(d,x,y,...end,6)
    sprite(axes[i],...end,47,91,turn,.78,.95)
    pin(...end,4)
  }
  c.restore()
  for(let i=0;i<2;i++)sprite('tidal',278+123*i,185,157,56,0,.5,1)
  movement(d,a)
  belt(d,quartersX[4],198,x,y,10)
  balance(d,quartersX[4],198,10,a)
  balance(d,x,y,10,a)
}

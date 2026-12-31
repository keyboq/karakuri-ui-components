// Momentary tools. A click never performs an action outside the button.
// Each cycle comes back to a legible resting pose even on rapid repeats.
const actions={
  seal:['Seal',790,['stamp','wax'],sealLetter],
  call:['Call',780,['bronze'],callBell],
  turbine:['Start',890,['prop'],startRotor],
  explore:['Explore',850,['scope'],scanHorizon],
  rewind:['Rewind',850,['hours'],rewindClock],
  light:['Illuminate',790,['lantern'],lightLantern]
}
function sealLetter(d,t){
  const {sprite,bar,halo}=d
  const depth=sweep(t,.06,.36)*(1-sweep(t,.47,.92))
  const mark=sweep(t,.34,.45)*(1-sweep(t,.73,1))
  bar(74,110,154,110,8)
  sprite('wax',114+34*mark,99-20*mark,55,13+41*mark,0, .5,.5)
  sprite('stamp',114-15*mark,89+11*depth-4*mark,40,78,0,.5,.98)
  halo(114,98,40,depth*.55)
}
function callBell(d,t){
  const {bar,sprite,pin,dot,halo}=d
  const a=Math.sin(t*tau*2.1)*.72*(1-ease(t))
  const tip=crank(114,33,77,Math.PI/2+.18*Math.sin(t*tau*2.1-Math.PI/2)*Math.sin(t*Math.PI))
  bar(114,33,...tip,5)
  dot(...tip,9,d.metal(tip[0]-7,tip[1]-8,tip[0]+6,tip[1]+8))
  sprite('bronze',114,33,84,85,a,.5,.105)
  pin(114,33,6)
  halo(...tip,39,.7*Math.abs(a))
}
function startRotor(d,t){
  const angle=tau*3*ease(t), x=114,y=70
  d.dot(x,y,52,d.metal(80,30,148,110))
  d.dot(x,y,47,'#19191c')
  d.sprite('prop',x,y,21,88,angle,.53,.49)
  d.sprite('prop',x,y,21,88,angle+Math.PI/2,.53,.49)
  d.pin(x,y,11,angle)
  d.halo(x,y,48,.4*Math.sin(t*Math.PI))
}
function scanHorizon(d,t){
  const pan=Math.sin(t*tau)*Math.sin(t*Math.PI)
  const a=-.36-.58*pan
  for(const sign of [-1,1])d.bar(105,73,105+sign*24,108,7)
  d.sprite('scope',105,70,112,59,a,.44,.5)
  d.pin(105,70,8,a)
  d.halo(...crank(105,70,57,a),33,.5*Math.sin(t*Math.PI))
}
function rewindClock(d,t,turns=ease(t)){
  const a=-turns*tau
  d.sprite('hours',114,70,103,103)
  d.bar(114,70,...crank(114,70,24,-2.53+a/12),6,['#341108','#a53c21','#351200'])
  d.bar(114,70,...crank(114,70,35,-.74+a),4,['#132331','#116278','#031124'])
  d.pin(114,70,6,a)
}
function lightLantern(d,t){
  const {c,sprite,halo}=d
  const p=sweep(t,0,.28)*(1-sweep(t,.5,1))
  halo(114,67,77,p*.85)
  c.save()
  c.translate(114,22)
  c.rotate(.52*Math.sin(tau*t*1.4)*(1-ease(t)))
  sprite('lantern',0,0,66,105,0,.5,.055)
  halo(0,40,45,p*.88)
  c.restore()
  d.pin(114,22,6)
}

// The rest pose at each end is identical. The visible artwork stays to
// the left of the button label, even while the mechanism is in flight.
Object.assign(actions,{
  gift:     ['Open',920,['lid','basket','coins'],openPannier],
  imprint:  ['Print',890,['headstock','printcard'],printButterfly],
  pounce:   ['Like',740,['catpaw','yarn'],playCatch],
  sunrise:  ['Wake up',860,['sunface','cloud'],dayBreak],
  screening:['Preview',860,['spool'],threadFilm],
  liftbox:  ['Upload',950,['crate'],liftParcel]
})
function openPannier(d,t){
  const lift=sweep(t,.03,.36)*(1-sweep(t,.65,1))
  const spill=sweep(t,.23,.50)*(1-sweep(t,.55,.87))
  d.sprite('lid',74,66,82,33,-.58*lift,.03,.83)
  d.sprite('coins',118,86-spill*32,66,41)
  d.sprite('basket',114,90,96,55)
  d.pin(74,66,4)
  d.halo(117,61,47,.56*spill)
}
function printButterfly(d,t){
  const {c,sprite,bar,pin}=d
  const p=sweep(t,.01,.26)*(1-sweep(t,.34,.61))
  const slide=sweep(t,.29,.69)*(1-sweep(t,.77,1))
  for(const x of [66,161]){
    bar(x,27,x,110,7)
    pin(x,28,5)
  }
  bar(66,28,161,28,8)
  bar(64,102,165,102,10)
  sprite('headstock',114,82+p*17,75,58,0,.5,1)
  c.save()
  c.beginPath();c.rect(70,46,87,57);c.clip()
  sprite('printcard',114,131-57*slide,82,54)
  c.restore()
}
function playCatch(d,t){
  const {sprite,bar,pin}=d
  const a=sweep(t,0,.28)*(1-sweep(t,.31,.69))
  const s=sweep(t,.23,.55)*(1-sweep(t,.65,1))
  bar(78,109,170,109,6)
  sprite('catpaw',71,38,69,66,-.48*a,.16,.20)
  pin(71,38,5)
  sprite('yarn',132+20*s,82,48,48,20*s/24)
}
function dayBreak(d,t){
  const f=sweep(t,0,.46)*(1-sweep(t,.61,1))
  d.bar(114,99,114,38,6)
  d.sprite('sunface',114,68-13*f,72,74,.16*Math.sin(tau*t))
  d.halo(114,63,54,.57*f)
  for(const k of [-1,1])d.sprite('cloud',114+k*(18+16*f),83+12*f,65,36)
  d.bar(71,108,156,108,7)
  d.pin(114,108,5)
}
function threadFilm(d,t){
  const {sprite,bar,pin}=d, a=ease(t)*tau*2
  for(const y of [44,96])bar(83,y,145,y,4)
  for(const x of [83,145]){
    sprite('spool',x,70,60,60,a)
    pin(x,70,5,a)
  }
}
function liftParcel(d,t){
  const {sprite,bar,pin,dot,metal}=d
  const f=sweep(t,0,.45)*(1-sweep(t,.60,1))
  bar(75,28,145,28,9)
  dot(114,31,13,metal(102,20,128,42))
  bar(114,31,...crank(114,31,10,-18*f/13),4)
  bar(127,31,127,59-18*f,4)
  pin(114,31,5,-18*f/13)
  sprite('crate',127,59-18*f,35,56,0,.5,.05)
}

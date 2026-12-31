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

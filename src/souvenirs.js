// One reversible gesture per activation. Endpoints coincide, including
// the bearing angles, so repeated presses cannot leave an extra animation.
Object.assign(actions,{
  flourish: ['Reveal',860,['rib','sakura'],openSilk],
  jump:     ['Try again',820,['aka','bowlblue'],gildedJump],
  dewdrop:  ['Refresh',870,['pipe','drop'],pourDrop],
  bound:    ['Next',720,['snowhare','flake'],rabbitJump]
})
function openSilk(d,t){
  const spread=.44+.83*sweep(t,0,.36)*(1-sweep(t,.56,1))
  for(let i=3;i>=0;i--){
    if(i)d.sprite('rib',114,105,33,85,-spread*i/3,.50,.93)
    d.sprite('rib',114,105,33,85,spread*i/3,.50,.93)
  }
  d.sprite('sakura',114,103,34,31,tau*ease(t))
  d.pin(114,103,3)
}
function gildedJump(d,t){
  const p=sweep(t,.05,.9),rise=4*p*(1-p)
  const {c,sprite}=d
  sprite('bowlblue',115,96,118,39)
  sprite('aka',113+19*Math.sin(tau*p),76-rise*36,69,43,.72*Math.sin(tau*p))
  c.save()
  c.beginPath();c.rect(50,96,128,24);c.clip()
  sprite('bowlblue',115,96,118,39)
  c.restore()
}
function pourDrop(d,t){
  const angle=.26-.72*sweep(t,.08,.42)*(1-sweep(t,.53,.93))
  const p=sweep(t,.39,.66)
  const x=120-50*Math.cos(angle),y=72-50*Math.sin(angle)
  d.bar(101,107,120,72,7)
  d.bar(139,107,120,72,7)
  d.bar(87,107,153,107,10)
  const h=1-p+sweep(t,.78,1)
  if(h>0)d.sprite('drop',x,y-18+31*p*(1-sweep(t,.68,.77)),18*h,31*h)
  d.sprite('pipe',120,72,118,24,angle,.56,.5)
  d.pin(120,72,6,angle)
}
function rabbitJump(d,t){
  const p=ease(t),a=tau*p
  const x=114+17*Math.sin(a),y=69+17*Math.cos(a)
  d.bar(80,109,149,109,7)
  d.bar(114,109,114,69,6)
  d.bar(114,69,x,y,5)
  d.sprite('flake',65,41,37,37,-a)
  d.sprite('snowhare',x,y,77,61,-.24*Math.sin(a))
  d.pin(114,69,4,a)
}

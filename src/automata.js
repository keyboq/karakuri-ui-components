// Small openwork movements for the puppet figures. All coordinates are in
// the rigid parent part's local frame. Rest position is the neutral angle
// of the output lever, perpendicular to the line of the two fixed arbors.
function rocker(x,y,px,py,phase,throwRadius,arm,side=1){
  const [u,v]=crank(x,y,throwRadius,phase)
  const base=Math.hypot(x-px,y-py), reach=Math.hypot(u-px,v-py)
  const length=Math.hypot(base,arm)
  const home=Math.atan2(y-py,x-px)+side*Math.PI/2
  // Intersect a circle about the crank pin with one about the rocker pivot.
  // Keep one assembly branch on reversal, even at the atan2 wrap.
  const cos=(reach*reach+arm*arm-length*length)/(2*reach*arm)
  const end=Math.atan2(v-py,u-px)+side*Math.acos(Math.max(-1,Math.min(1,cos)))
  const [a,b]=crank(px,py,arm,end)
  const tilt=Math.atan2(Math.sin(end-home),Math.cos(end-home))
  return {x,y,px,py,u,v,a,b,tilt,length}
}
function bearing(d,x,y,r){
  d.dot(x,y,r+1,'#381b10')
  d.dot(x,y,r,d.metal(x-r*.6,y-r,x+r*.45,y+r))
  const core=r*.66
  d.dot(x,y,core,d.metal(x+core*.7,y+core,x-core*.5,y-core,
    ['#340914','#a52936','#70111d','#e46256']))
  d.dot(x-core*.36,y-core*.46,r*.155,'#fff3d9')
}
function rod(d,x,y,u,v,w){
  d.bar(x,y,u,v,w+1.6,['#4b2611','#31170e'])
  d.bar(x,y,u,v,w)
}
// The counterweight is diametrically opposite the crank pin.
// Clearances between its spokes and rim are actual holes.
function balance(d,x,y,r,phase){
  const {c,bar,metal}=d
  c.save()
  c.translate(x,y)
  c.rotate(phase)
  c.beginPath()
  c.arc(0,0,r*.89,0,tau)
  c.lineWidth=r*.205
  c.strokeStyle=metal(0,-r,0,r)
  c.stroke()
  for(const a of [0,2.12,-2.12]){
    const [u,v]=crank(0,0,r*.85,a)
    bar(0,0,u,v,r*.172)
  }
  c.beginPath()
  c.arc(0,0,.68*r,2.46,3.82)
  c.lineWidth=r*.31
  c.stroke()
  c.restore()
  d.pin(x,y,r*.21,phase)
}
function couple(d,p,w){
  rod(d,p.px,p.py,p.a,p.b,w*1.4)
  rod(d,p.u,p.v,p.a,p.b,w)
  bearing(d,p.px,p.py,w*1.51)
  d.pin(p.u,p.v,w*.83)
  d.pin(p.a,p.b,w*.86)
}
// At equal pulley radii these two straight belt runs have constant length
// and equal surface speed. The pulleys rotate in the same direction.
function belt(d,x,y,u,v,r,width=2){
  const a=Math.atan2(v-y,u-x)
  for(const side of [-1,1]){
    const dx=r*side*Math.sin(a),dy=-r*side*Math.cos(a)
    d.bar(x+dx,y+dy,u+dx,v+dy,width,['#352018','#b88048','#381709'])
  }
}
// Each frame is solved from the current shaft position. No animation
// continues after the thumb stops or reverses.
function birdWing(d,bird,wing,x,y,angle,phase,size,bee=false){
  const {c,sprite}=d
  const [px,py,rad,drive,arm]=bee?[-3.7,-22,8.7,4,9]:[-6.5,-14,7.9,3.15,7.6]
  const p=rocker(0,0,px,py,phase,drive,arm,1)
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(size,size)
  if(bee){
    sprite(bird,0,0,83,68,0,.543,.514)
    sprite(wing,px,py,47,43,.22+p.tilt,.93,.92)
  }else{
    sprite(bird,0,0,108,53,0,.674,.503)
    sprite(wing,px,py,55,57,-.19+p.tilt,.936,.939)
  }
  balance(d,0,0,rad,phase)
  couple(d,p,2.3)
  c.restore()
}

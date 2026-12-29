// Logical pixels. The 18, 12 and 10 tooth wheels all share a 5.25-unit module.
// Angles are in radians. Positive rotation is clockwise in canvas coordinates.
const pitchRadius = teeth => 2.625 * teeth
function follower(angle, driver, driven, line = 0) {
  // A tooth on the driver faces a gap on its neighbour, also on a moving arm.
  return line + Math.PI + (driver * (line - angle) - Math.PI) / driven
}
function trainAngles(teeth, first) {
  const angles = [first]
  for (let i = 1; i < teeth.length; i++) {
    angles.push(follower(angles[i - 1], teeth[i - 1], teeth[i]))
  }
  return angles
}
function trainCentres(teeth, start, scale) {
  const centres = [start]
  for (let i = 1; i < teeth.length; i++) {
    centres.push(centres[i-1] + (teeth[i - 1] + teeth[i]) * scale * 2.625)
  }
  return centres
}
function crank(x, y, radius, angle) {
  return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)]
}
function sliderHeight(crankX, crankY, axis, length) {
  return crankY - Math.sqrt(length ** 2 - (crankX - axis) ** 2)
}
const sweep = (p, a, b) => ease((p-a)/(b-a))
const palettes = {
  gold: ['#4e240d','#c48933','#fff3ae','#dba34e','#6c3c16'],
  silver: ['#21303e','#8995a0','#ffffff','#c7d6e5','#354255'],
  copper: ['#52241b','#cd6e4b','#ffe1bd','#e79470','#763125'],
  maple: ['#63391b','#cb8950','#ffe2b1','#dba164','#73411b'],
  walnut: ['#311509','#82472c','#f0bc80','#965133','#452111']
}
function painter(c, images, material, atmosphere=true) {
  const colors = palettes[material]
  function sprite(key, x, y, w, h, angle = 0, pivotX = .5, pivotY = .5) {
    const img = images[key]
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.drawImage(img, -w*pivotX, -h*pivotY, w, h)
    c.restore()
  }
  function metal(a, b, x, y, stops = colors) {
    const gradient = c.createLinearGradient(a,b,x,y)
    stops.forEach((v,i) => gradient.addColorStop(i/(stops.length - 1),v))
    return gradient
  }
  function dot(x, y, r, fill) {
    c.beginPath()
    c.arc(x,y,r,0,tau)
    c.fillStyle = fill
    c.fill()
  }
  function halo(x, y, r, alpha, rgb='255,198,100') {
    if (!atmosphere || alpha <= 0) return
    const gradient = c.createRadialGradient(x,y,0,x,y,r)
    gradient.addColorStop(0,'rgba('+rgb+','+alpha+')')
    gradient.addColorStop(1,'rgba('+rgb+',0)')
    c.fillStyle = gradient
    c.fillRect(x-r,y-r,2*r,2*r)
  }
  function bar(x, y, x2, y2, width, stops = colors) {
    c.save()
    c.translate(x,y)
    c.rotate(Math.atan2(y2-y,x2-x))
    const length = Math.hypot(x2-x,y2-y)
    c.fillStyle = metal(0,-width/2,0,width/2,stops)
    c.beginPath()
    c.roundRect(-width/2,-width/2,length+width,width,width/2)
    c.fill()
    c.restore()
  }
  function pin(x, y, radius, angle = 0) {
    dot(x,y,radius+1,'#321503')
    sprite('screw',x,y,2.16*radius,2.16*radius,angle)
  }
  function gear(n, x, y, a, scale=1) {
    const w = 120*scale
    c.save()
    c.shadowColor = '#130906a8'
    c.shadowBlur = 5*scale
    c.shadowOffsetY = 3*scale
    sprite('cog'+n,x,y,w,w,a)
    c.restore()
  }
  return { c, sprite, metal, dot, halo, bar, pin, gear, colors }
}

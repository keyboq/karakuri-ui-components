// Momentary actions. The host application owns the actual action and its result.
function buttonFiles(scene, theme) {
  const prefix=theme==='gold' ? '' : theme+'-'
  if(Object.hasOwn(actions,scene)){
    const names={plate:prefix+'plate'}
    if(scene!=='seal')names.screw=prefix+'screw'
    for(const key of actions[scene][2])names[key]='mini-'+key
    return names
  }
  if(scene==='press')return {plate:prefix+'plate',stud:theme==='gold'?'stud':theme+'-wood'}
  if(scene==='windup')return {plate:prefix+'plate',screw:prefix+'screw',cog18:theme+'-cog18',cog12:theme+'-cog12'}
  return scene==='letter'
    ? { plate:prefix+'plate', letter:'letter', screw:prefix+'screw' }
    : { plate:prefix+'plate', lens:prefix+'lens' }
}
function shutter(draw, t) {
  const { c,sprite,dot,metal,halo }=draw
  const close=sweep(t,0,.34)*(1-sweep(t,.43,.91))
  sprite('lens',114,70,119,119,.18*close)
  c.save()
  c.translate(114,70)
  // The overlapping blades share a cam ring. Their leading edges bound an octagon.
  const radius=26.6, opening=radius*(1-close)
  c.beginPath()
  c.arc(0,0,radius,0,tau)
  c.clip()
  c.rotate(close*.5)
  for(let j=0;j<8;j++){
    c.rotate(tau/8)
    c.fillStyle=metal(opening,-22,opening+13,19,['#877452','#3d414a','#12131a'])
    c.strokeStyle='#0f1018'
    c.lineWidth=1
    c.beginPath()
    c.moveTo(opening,-opening*.415)
    c.lineTo(opening,41)
    c.lineTo(opening+41,41)
    c.lineTo(opening+41,-opening*.415-41)
    c.closePath()
    c.fill()
    c.stroke()
  }
  c.restore()
  const glint=Math.exp(-(((t-.51)/.092)**2))
  if(glint>.001){
    halo(114,70,82,glint*.86,'190,226,255')
    dot(114,70,18*glint,'rgba(255,255,255,'+glint*.65+')')
  }
}
function post(draw,t) {
  const {c,bar,pin,sprite,halo}=draw
  const feed=sweep(t,.04,.55)
  const refill=sweep(t,.57,1)
  const x=119
  c.save()
  c.beginPath()
  c.rect(41,30,162,66)
  c.clip()
  sprite('letter',x,63+feed*76,95,60,-.045*(1-feed))
  if(refill) sprite('letter',x,63-(1-refill)*78,95,60,-.045*refill)
  c.restore()
  bar(x-57,96,x+57,96,13,['#271003','#604329','#0e0b0a'])
  bar(x-56,95,x+56,95,8)
  pin(x-54,95,7,feed*tau)
  pin(x+54,95,7,-feed*tau)
  halo(x,97,35,Math.sin(feed*Math.PI)*.48)
}
class KarakuriButton extends HTMLElement {
  static observedAttributes=['label','theme','scene','disabled']
  constructor(){
    super()
    this.attachShadow({mode:'open'}).innerHTML=`<style>
      :host{display:inline-block;min-width:0;vertical-align:middle;width:min(260px,100%);max-width:100%;container-type:inline-size}
      :host([hidden]){display:none}
      button{position:relative;display:block;width:100%;aspect-ratio:640/140;min-height:44px;
        color:var(--karakuri-ink,#fff6db);padding:0;margin:0;border:0;background:transparent;
        border-radius:18px;cursor:pointer;touch-action:manipulation;font:inherit;
        transition:transform .19s ease;user-select:none}
      canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      span{position:absolute;inset:0 9% 0 30%;display:block;top:50%;bottom:auto;
        transform:translateY(-50%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        font-size:clamp(12px,6cqw,26px);font-weight:700;line-height:1.4;letter-spacing:.05em}
      button:active:enabled{transform:translateY(2px) scale(.978);transition-duration:.06s}
      button:focus-visible{outline:3px solid #218ab8;outline-offset:3px}
      button:disabled{opacity:.55;cursor:not-allowed}
      :host(:not([data-ready])) button{background:#21212a}
      :host(:not([data-ready])) span{left:9%}
      @media(prefers-reduced-motion:reduce){button{transition:none}button:active:enabled{transform:none}}
      @media(forced-colors:active){canvas{display:none}button{border:1px solid ButtonText}span{left:9%}}
    </style><button type="button" part="control"><canvas width="640" height="140" aria-hidden="true"></canvas><span part="label"></span></button>`
    this.control=this.shadowRoot.querySelector('button')
    this.caption=this.shadowRoot.querySelector('span')
    this.c=this.shadowRoot.querySelector('canvas').getContext('2d')
    this.c.imageSmoothingQuality='high'
    this.version=0
    this.control.addEventListener('click',()=>this.perform())
  }
  connectedCallback(){
    upgrade(this,['disabled'])
    this.sync()
    this.prepare()
  }
  disconnectedCallback(){
    this.version++
    cancelAnimationFrame(this.frame)
  }
  get disabled(){return this.hasAttribute('disabled')}
  set disabled(on){this.toggleAttribute('disabled',!!on)}
  focus(options){this.control.focus(options)}
  click(){this.control.click()}
  attributeChangedCallback(name,old,next){
    if(!this.isConnected||old===next)return
    this.sync()
    if(name==='theme'||name==='scene')this.prepare()
  }
  sync(){
    this.control.disabled=this.disabled
    const labels={letter:'Send',press:'Confirm',windup:'Start'}
    const id=this.getAttribute('scene')
    this.caption.textContent=this.getAttribute('label')||(Object.hasOwn(actions,id)&&actions[id][0])||(Object.hasOwn(labels,this.getAttribute('scene'))?labels[this.getAttribute('scene')]:'Capture')
  }
  async prepare(){
    const version=++this.version
    cancelAnimationFrame(this.frame)
    const theme=finish(this)
    const name=this.getAttribute('scene')
    this.scene=Object.hasOwn(actions,name)||['letter','press','windup'].includes(name)?name:'camera'
    const files=buttonFiles(this.scene,theme)
    const images=Object.fromEntries(Object.entries(files).map(([k,n])=>[k,load(n)]))
    this.removeAttribute('data-error')
    this.removeAttribute('data-ready')
    this.draw=null
    this.c.clearRect(0,0,640,140)
    try{
      await Promise.all(Object.values(images).map(img=>img.decode()))
      if(this.version!==version||!this.isConnected)return
      this.draw=painter(this.c,images,theme)
      this.paint(0)
      this.setAttribute('data-ready','')
    }catch{
      if(this.version===version)this.setAttribute('data-error','image')
    }
  }
  perform(){
    if(!this.draw||this.disabled||reduced())return
    cancelAnimationFrame(this.frame)
    const duration=actions[this.scene]?.[1]??(this.scene==='letter'?780:530)
    const start=performance.now()
    const origin=this.turns||0
    const step=now=>{
      const t=reduced()?1:clamp((now-start)/duration)
      if(this.scene==='rewind')this.turns=origin+ease(t)
      this.paint(t)
      if(t<1)this.frame=requestAnimationFrame(step)
    }
    this.frame=requestAnimationFrame(step)
  }
  paint(t){
    this.c.clearRect(0,0,640,140)
    this.draw.sprite('plate',320,70,640,140)
    if(Object.hasOwn(actions,this.scene))actions[this.scene][3](this.draw,t,this.turns)
    else if(this.scene==='press'){
      const depth=Math.sin(Math.PI*sweep(t,0,.85))
      const size=95-14*depth
      this.draw.dot(114,70,49,'#0c0b0a')
      this.draw.halo(114,70,76,.9*depth)
      this.draw.sprite('stud',114,68+5*depth,size,size,0)
    }else if(this.scene==='windup'){
      const scale=.81, angle=tau*ease(t)
      const {gear,pin}=this.draw, right=95+78.75*scale
      gear(18,95,70,angle,scale)
      gear(12,right,70,follower(angle,18,12),scale)
      pin(95,70,8,angle)
      pin(right,70,6,follower(angle,18,12))
    }else if(this.scene==='letter')post(this.draw,t)
    else shutter(this.draw,t)
  }
}
define('karakuri-button',KarakuriButton)

class KarakuriLoader extends HTMLElement {
  static observedAttributes = ['scene','theme','transparent','label','value','max','paused','complete-label']
  constructor() {
    super()
    const root = this.attachShadow({mode:'open'})
    root.innerHTML = `<style>
      :host {display:block;max-width:100%;width:100%;color:#fff7e7;
        font:600 clamp(12px,1em,18px)/1.25 system-ui,sans-serif}
      :host([hidden]){display:none}
      .stage {display:block;position:relative;overflow:hidden;isolation:isolate;
        border-radius:var(--karakuri-radius,18px);background:#161311;container-type:inline-size}
      canvas {display:block;width:100%;height:auto;aspect-ratio:720/420;background-position:center;
        background-size:cover}
      .plate {position:absolute;inset:auto 0 0;padding:7% 6% 4%;background:linear-gradient(transparent,#090810e6 57%,#080910f7)}
      .line {display:flex;align-items:center;justify-content:space-between;gap:10px;
        font-size:clamp(12px,3.25cqw,19px);letter-spacing:.02em}
      .label {min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .value {font-variant-numeric:tabular-nums}
      .small canvas {aspect-ratio:3/1}
      .small .plate {padding:1% 6% 3.2%;background:none}
      .small .track {margin:1.2% 0 0}
      .small .line {font-size:clamp(11px,3.1cqw,17px)}
      .track {overflow:hidden;position:relative;height:clamp(3px,.9cqw,6px);margin:2.2% 0 0;
        display:block;border-radius:100px;background:#ffffff3b}
      .fill {display:block;position:absolute;inset:0;background:var(--karakuri-accent,var(--metal,#f6c776));
        border-radius:inherit;transform-origin:left;will-change:transform}
      @container(max-width:260px){.plate{padding:6% 5% 4%}.line{font-size:11px}}
      :host([transparent]){color:inherit}
      :host([transparent]) .stage,:host([transparent]) .plate{background:transparent}
      :host([transparent]) .track{background:color-mix(in srgb,currentColor 22%,transparent)}
      /* Bare silver and pale wood accents can disappear on white pages. Use
         the host's ink as a base and let an explicit accent take precedence. */
      :host([transparent]) .fill{background:var(--karakuri-accent,currentColor)}
      @supports(background:color-mix(in srgb,red,blue)){
        :host([transparent]) .fill{background:var(--karakuri-accent,color-mix(in srgb,currentColor 80%,var(--metal,#f6c776)))}
      }
      @media(forced-colors:active){
        .line{background:Canvas;color:CanvasText}
        .track,.fill{forced-color-adjust:none}
        .track,:host([transparent]) .track{background:Canvas;outline:1px solid CanvasText;outline-offset:-1px}
        .fill,:host([transparent]) .fill{background:CanvasText}
      }
    </style>
    <div part="stage" class="stage" role="progressbar">
      <canvas width="720" height="420" aria-hidden="true"></canvas>
      <div part="plate" class="plate" aria-hidden="true">
        <div class="line"><span class="label"></span><span class="value"></span></div>
        <span part="track" class="track"><span part="fill" class="fill"></span></span>
      </div>
    </div>`
    for(const name of ['stage','label','value','fill']) this[name+'El']=root.querySelector('.'+name)
    this.canvas=root.querySelector('canvas')
    this.motion=matchMedia('(prefers-reduced-motion: reduce)')
    this.onActivity=()=>this.schedule()
    this.tick=this.tick.bind(this)
    this.visible=true
    this.elapsed=0
    this.end=1
    this.version=0
  }
  get max() {
    const max=Number(this.getAttribute('max'))
    return Number.isFinite(max) && max>0 ? max : 100
  }
  set max(n) { this.setAttribute('max',String(n)) }
  get value() {
    const n=this.getAttribute('value')
    if (n===null || !n.trim() || !Number.isFinite(Number(n))) return null
    return Math.min(this.max,Math.max(0,Number(n)))
  }
  set value(n) {
    if(n==null) this.removeAttribute('value')
    else this.setAttribute('value',String(n))
  }
  get transparent() { return this.hasAttribute('transparent') }
  set transparent(on) { this.toggleAttribute('transparent',Boolean(on)) }
  get paused() { return this.hasAttribute('paused') }
  set paused(on) { this.toggleAttribute('paused',Boolean(on)) }
  connectedCallback() {
    upgrade(this,['max','value','paused','transparent'])
    this.motion.addEventListener('change',this.onActivity)
    document.addEventListener('visibilitychange',this.onActivity)
    if ('IntersectionObserver' in window) {
      this.observer=new IntersectionObserver(entries=>{
        this.visible=entries[entries.length-1].isIntersecting
        this.schedule()
      })
      this.observer.observe(this)
    }
    this.sync()
    this.loadScene()
  }
  disconnectedCallback() {
    this.version++
    this.observer?.disconnect()
    this.motion.removeEventListener('change',this.onActivity)
    document.removeEventListener('visibilitychange',this.onActivity)
    cancelAnimationFrame(this.raf)
    this.last=null
    this.visible=true
  }
  attributeChangedCallback(name,old,next) {
    if (!this.isConnected || old===next) return
    if (name==='scene'||name==='theme'||name==='transparent') this.loadScene()
    else {
      this.sync()
      if (name==='paused'||this.motion.matches||!this.running) this.schedule()
      else this.paint()
    }
  }
  sync() {
    const value=this.value
    const p=value==null ? null : value/this.max
    const label=this.getAttribute('label')||'Loading'
    this.labelEl.textContent=p===1 ? this.getAttribute('complete-label')||label : label
    this.stageEl.setAttribute('aria-label',label)
    this.stageEl.setAttribute('aria-valuemin','0')
    this.stageEl.setAttribute('aria-valuemax',String(this.max))
    if(p==null) this.stageEl.removeAttribute('aria-valuenow')
    else this.stageEl.setAttribute('aria-valuenow',String(value))
    this.valueEl.textContent=p==null ? '…' : (p>=1?100:Math.min(99,Math.floor(p*100+1e-9)))+'%'
    if(p===1 && this.p!==1) this.end=this.p===undefined||this.motion.matches||this.paused ? 1 : 0
    if(p!==1) this.end=0
    this.p=p
  }
  async loadScene() {
    const version=++this.version
    const scene=this.getAttribute('scene')
    this.scene=Object.hasOwn(scenes,scene)?scene:'factory'
    const theme=finish(this)
    const transparent=this.transparent
    const compact=['mesh','gauge'].includes(this.scene)
    const art=loaderFiles(this.scene,theme,transparent)
    const images=Object.fromEntries(Object.entries(art).map(([k,name])=>[k,load(name)]))
    this.removeAttribute('data-ready')
    this.removeAttribute('data-error')
    this.drawer=null
    this.stageEl.style.setProperty('--metal',palettes[theme][2])
    this.stageEl.classList.toggle('small',compact)
    this.canvas.style.backgroundImage=images.sky?'url("'+images.sky.src+'")':'none'
    this.schedule()
    try {
      await Promise.all(Object.values(images).map(img=>img.decode()))
      if (version!==this.version||!this.isConnected) return
      const dpi=Math.min(2,Math.max(1,Math.ceil(this.clientWidth*(window.devicePixelRatio||1)/720)))
      this.canvas.width=720*dpi
      this.canvas.height=(compact?240:420)*dpi
      const c=this.canvas.getContext('2d')
      c.scale(dpi,dpi)
      c.imageSmoothingQuality='high'
      this.drawer=painter(c,images,theme)
      this.drawer.transparent=transparent
      this.drawer.texture=images.grain
      this.setAttribute('data-ready','')
      this.schedule()
    } catch {
      if(version!==this.version)return
      this.setAttribute('data-error','image')
      this.schedule()
    }
  }
  paint() {
    // Preserve the watch's 12:1 reduction across the minute hand's zero crossing.
    const cycles=this.motion.matches ? .5 : this.elapsed/6500
    const loop=this.p==null ? (this.scene==='watch'?cycles:cycles%1) : null
    const p=this.p??1
    this.fillEl.style.transform=loop==null ? 'scaleX('+p+')' :
      'translateX('+(34-34*Math.cos(tau*loop))+'%) scaleX(.32)'
    if(!this.drawer)return
    const c=this.drawer.c
    c.clearRect(0,0,720,420)
    c.save()
    scenes[this.scene](this.drawer,p,ease(this.end),loop)
    c.restore()
  }
  schedule() {
    cancelAnimationFrame(this.raf)
    this.running=false
    this.last=null
    if(this.motion.matches && this.p===1) this.end=1
    this.paint()
    if(this.isConnected&&this.visible&&!document.hidden&&!this.paused&&!this.motion.matches&&
       (this.p==null||(this.p===1&&this.end<1))) {
      this.running=true
      this.raf=requestAnimationFrame(this.tick)
    }
  }
  tick(now) {
    const elapsed=Math.min(100,now-(this.last??now))
    this.last=now
    if(this.p===null) this.elapsed+=elapsed
    else if(this.p===1) this.end=Math.min(1,this.end+elapsed/790)
    this.paint()
    if(this.p==null||(this.p===1&&this.end<1)) this.raf=requestAnimationFrame(this.tick)
    else this.running=false
  }
}
define('karakuri-loader',KarakuriLoader)

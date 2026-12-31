// Shared hardware for compact controls. Components keep native interactive
// descendants and native focus behavior, including form reset and field values.
const instrumentScenes = {
  contact: ['lever','rocker','rotary','pull'],
  check: ['bolt','flag','shutters','semaphore','clasp','porthole'],
  choice: ['bank','selector','signalbox','belt','compass','pistons'],
  compare: ['alloy','foliage','enamel','nocturne'],
  range: ['calipers','bobbin','brackets','thermoscale'],
  slider: ['fader','dial','aperture','jack','crank','telescope'],
  stepper: ['drum','vernier','maltese','abacus','ratchet','stack'],
  disclosure: ['lock','hinge','scrollwork','doors','fan','drawer'],
  tabs: ['rail','keybank','gantry','folders'],
  pager: ['roller','folio','splice','waypoint'],
  rating: ['wheels','gems','filament','rosette','stars','pearls'],
  meter: ['boiler','fulcrum','column','altitude','pulley'],
  counter: ['miles','flaps','punch','needles','studs'],
  select: ['telegraph','shuttle','sign','junction','liftgate'],
  search: ['keys','loupe','radar','typebar'],
  playback: ['reels','record','cylinder','flywheel','metronome'],
  color: ['prism','bulb','vial','kaleido'],
  date: ['calendar','stampdate','weekday','months'],
  time: ['regulator','fliptime','dayarc','timebars']
}
function controlFiles(kind, scene, theme) {
  const names = {
    calipers:[],bobbin:[],brackets:[],thermoscale:[],
    alloy:['gold-cog18','silver-cog18'],foliage:['mini-acer'],enamel:['mini-aka','ruby'],nocturne:['mini-snowhare'],
    clasp:[],porthole:[],compass:['knob'],pistons:[],stars:[],
    pearls:['ruby'],fan:[],drawer:[],crank:[],telescope:[],
    ratchet:[],stack:[],altitude:['mini-zeppelin'],pulley:[],needles:[],
    studs:[],gantry:[],folders:[],splice:[],waypoint:[],
    flywheel:['cog18'],metronome:[],junction:[],liftgate:[],radar:[],
    typebar:[],vial:[],kaleido:[],weekday:[],months:[],
    dayarc:[],timebars:[],
    lever:['ruby','emerald'],rocker:['ruby','emerald'],rotary:['knob'],pull:['emerald'],
    bolt:[],flag:[],bank:[],selector:['knob'],fader:[],dial:['knob'],
    aperture:[],jack:[],maltese:[],abacus:[],shutters:[],semaphore:[],signalbox:['emerald'],belt:[],
    scrollwork:[],doors:[],filament:[],rosette:[],
    drum:[],vernier:[],lock:[],hinge:[],rail:[],keybank:[],roller:[],folio:[],wheels:[],gems:['ruby'],
    boiler:[],fulcrum:[],column:[],miles:[],flaps:[],punch:[],
    telegraph:['knob'],shuttle:[],sign:[],keys:[],loupe:[],
    reels:[],record:[],cylinder:[],prism:[],bulb:[],
    calendar:[],stampdate:[],regulator:[],fliptime:[]
  }
  const files = {screw:theme==='gold'?'screw':theme+'-screw'}
  const id=instrumentScenes[kind].includes(scene)?scene:instrumentScenes[kind][0]
  for(const n of names[id])files[n]=n.startsWith('cog')?theme+'-'+n:n
  files.grain=theme+'-grain'
  if(['alloy','foliage','enamel','nocturne','crank','ratchet','gantry','flywheel','months','pull','flag','fader','vernier','lock','rail','roller','wheels','shuttle','miles','cylinder','stampdate'].includes(id))files.pinion=theme+'-cog12'
  return files
}
const hardwareCSS=`
  :host{display:inline-block;vertical-align:middle;min-width:0;max-width:100%;width:min(var(--size,260px),100%);
    color:var(--karakuri-text,#302722);font:600 15px/1.5 system-ui,sans-serif;letter-spacing:0;direction:ltr}
  :host([hidden]),[hidden]{display:none!important}
  *{box-sizing:border-box}
  :host([disabled]),:host(:disabled){opacity:.52}
  button,input,select,summary{font:inherit;touch-action:manipulation;cursor:pointer}
  button{display:block;padding:0;border:0;background:none;color:inherit}
  button:disabled,input:disabled,select:disabled{cursor:default}
  :is(button,summary,input,select):focus-visible,.target:has(:is(input,select):focus-visible){outline:3px solid #1881bb;outline-offset:4px}
  .face{background:var(--finish);box-shadow:inset 0 1px 1px #ffffff90,inset 0 -2px 2px #15060078,0 2px 0 var(--edge),0 4px 7px #17090332;position:relative}
  .well{background:linear-gradient(#181513,#302c28);color:#fff8e8;box-shadow:inset 0 2px 4px #090706bb,0 1px #fff6}
  .pin{background:var(--screw) center/contain no-repeat;width:11px;height:11px;display:block;flex:none}
  .axle{display:block;position:absolute;inset:0;background:var(--pinion) center/contain no-repeat}
  .knob{background:var(--knob) center/contain no-repeat;display:block;position:absolute;inset:5%;filter:drop-shadow(0 3px 2px #10090077)}
  .led{display:block;background:var(--emerald) center/contain no-repeat;width:14px;height:14px;filter:brightness(.28) saturate(.45)}
  .active .led{filter:brightness(1.2) drop-shadow(0 0 4px #37d957)}
  .cut{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ring{border-radius:50%;position:relative}
  .mono{font:700 13px/1.2 ui-monospace,monospace;letter-spacing:.04em}
  .under{position:absolute;inset:0;z-index:3;width:100%;height:100%;margin:0;opacity:0}
  .metal{background:var(--finish);box-shadow:inset 0 1px 1px #fffc, inset 0 -2px 3px #0006}
  @media(prefers-reduced-motion:reduce){*,*::after,*::before{transition:none!important;animation:none!important}}
  @media(forced-colors:active){.well,.face{outline:1px solid ButtonText}.knob,.led,.pin,.axle{forced-color-adjust:none}}
`
class Instrument extends HTMLElement {
  static formAssociated=true
  static observedAttributes=['scene','theme','label','value','name','checked','disabled','min','max','step','options','open']
  constructor(){
    super()
    this.attachShadow({mode:'open'})
    this.api=this.attachInternals?.()
    this.version=0
  }
  connectedCallback(){
    this.kind=this.localName.slice('karakuri-'.length)
    this.initial??={checked:this.checked, value:this.getAttribute('value')}
    upgrade(this,['min','max','step','value','checked','disabled','open'])
    this.init()
  }
  disconnectedCallback(){
    this.version++
    this.measure?.disconnect()
    this.disposeFace?.()
    this.disposeFace=null
  }
  animatePart(el,keyframes,options,cleanup){
    // CSS already respects reduced motion. Cancel any in-flight Web Animations
    // as well if the visitor changes this preference while a number turns.
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    if(media.matches||!el?.animate){cleanup?.();return}
    const animation=el.animate(keyframes,options)
    const stop=()=>animation.cancel()
    const done=()=>{media.removeEventListener('change',stop);cleanup?.()}
    media.addEventListener('change',stop)
    animation.onfinish=animation.oncancel=done
  }
  rolling(track,distance){
    // The wheel travels on its pitch circle. Lengths are CSS pixels.
    const update=()=>{
      const degrees=distance(track.clientWidth)*360/(Math.PI*track.querySelector('.axle').offsetWidth*63/120)
      if(Number.isFinite(degrees))this.container.style.setProperty('--travel',degrees+'deg')
    }
    update()
    this.measure=new ResizeObserver(update)
    this.measure.observe(track)
  }
  attributeChangedCallback(key,prev,next){
    if(!this.isConnected||prev===next||!this.container)return
    if(key==='scene'||key==='options')this.init()
    else if(key==='theme'){this.finish();this.sync()}
    else this.sync()
  }
  get disabled(){return this.hasAttribute('disabled')}
  set disabled(disabled){this.toggleAttribute('disabled',!!disabled)}
  get inactive(){return this.disabled||this.fieldDisabled}
  get checked(){return this.hasAttribute('checked')}
  set checked(value){this.toggleAttribute('checked',Boolean(value))}
  get value(){return this.getAttribute('value')??'on'}
  set value(next){this.setAttribute('value',String(next))}
  get label(){return this.getAttribute('label')||this.fallback}
  get $(){return s=>this.shadowRoot.querySelector(s)}
  init(){
    this.measure?.disconnect()
    this.disposeFace?.()
    this.disposeFace=null
    const options=instrumentScenes[this.kind],id=this.getAttribute('scene')
    this.scene=options.includes(id)?id:options[0]
    // A custom face reuses the native input, event and form logic of its kind.
    const layout=registry.faces?.[this.scene]?.(this.scene)??this.design()
    const {css,view,label}=layout
    this.drawFace=layout.draw
    this.fallback=label
    this.shadowRoot.innerHTML='<style>'+hardwareCSS+css+'</style><div class="unit '+this.scene+'">'+view+'</div>'
    this.container=this.$('.unit')
    this.bind()
    this.finish()
    this.sync()
  }
  async finish(){
    const index=++this.version
    const theme=finish(this)
    const [edge,main,bright]=palettes[theme]
    const names=controlFiles(this.kind,this.scene,theme)
    const css=this.container.style
    for(const [k,v] of Object.entries(names))css.setProperty('--'+k,'url("'+asset(v)+'")')
    css.setProperty('--edge',edge)
    css.setProperty('--light',bright)
    css.setProperty('--tint',main)
    css.setProperty('--finish','var(--grain) center / cover')
    this.removeAttribute('data-ready')
    this.removeAttribute('data-error')
    try{
      await Promise.all(Object.values(names).map(n=>load(n).decode()))
      if(index===this.version)this.setAttribute('data-ready','')
    }catch{if(index===this.version)this.setAttribute('data-error','image')}
  }
  get focusTarget(){return this.$('input:checked')||this.$('button:enabled,input,select,summary')}
  focus(opts){this.focusTarget?.focus(opts)}
  click(){if(!this.inactive)this.focusTarget?.click()}
  emit(type){this.dispatchEvent(new Event(type,{bubbles:true,composed:true}))}
  commit(){this.emit('input');this.emit('change')}
  sync(){
    const off=!!this.inactive
    this.shadowRoot.querySelectorAll('button,input,select').forEach(el=>el.disabled=off)
    this.container.classList.toggle('active',this.checked)
    const label=this.$('[data-label]')
    if(label)label.textContent=this.label
    this.render()
    this.drawFace?.(this)
    const check=['contact','check','playback'].includes(this.kind)
    const ignored=off||['disclosure','pager','tabs','meter','counter'].includes(this.kind)||(this.kind==='rating'&&!this.value)
    this.api?.setFormValue(ignored?null:check?(this.checked?this.value:null):String(this.value))
  }
  formDisabledCallback(state){this.fieldDisabled=state;if(this.container)this.sync()}
  formResetCallback(){
    this.checked=this.initial.checked
    if(this.initial.value==null)this.removeAttribute('value')
    else this.value=this.initial.value
    if(this.container)this.sync()
  }
}

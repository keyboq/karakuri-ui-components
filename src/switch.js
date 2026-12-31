function switchFiles(type,theme) {
  const rack=type==='rack'
  const parts={base:theme+'-base'+Number(rack),thumb:theme+(rack?'-cog0':'-wood')}
  if(type==='signal')Object.assign(parts,{off:'ruby',on:'emerald'})
  if(type==='turn')parts.cap='knob'
  return parts
}
class KarakuriSwitch extends HTMLElement {
  static formAssociated = true
  static observedAttributes = ['checked', 'disabled', 'label', 'theme', 'type','value','name']
  constructor() {
    super()
    this.api = this.attachInternals?.()
    const shadow = this.attachShadow({mode: 'open'})
    shadow.innerHTML = `<style>
      :host{display:inline-block;width:min(180px,100%);min-width:0;max-width:100%;vertical-align:middle}
      :host([hidden]){display:none}
      button{display:grid;align-items:center;box-sizing:border-box;width:100%;position:relative;min-height:var(--karakuri-min-height,44px);margin:0;padding:0;cursor:pointer;border:0;border-radius:999px;background:transparent;touch-action:manipulation}
      /* Keep the track seated against the case on small stages. Extend only the hit area. */
      button::before{content:"";position:absolute;inset:50% 0 auto;transform:translateY(-50%);height:max(44px,100%);border-radius:inherit}
      button:focus-visible{outline:3px solid #32d9cc;outline-offset:-3px;box-shadow:0 0 0 2px #163239}
      button:disabled{opacity:.55;cursor:not-allowed}
      i{display:block;width:100%;aspect-ratio:540/246;position:relative;pointer-events:none}
      img{display:block;width:100%;user-select:none}
      img+img{position:absolute;width:22.222222%;filter:drop-shadow(1px 3px 3px #14050088)}
      .fitting{position:absolute;pointer-events:none;width:22.222222%;aspect-ratio:1;top:25.61%;display:block}
      .fitting b{display:block;position:absolute;inset:16%;background:var(--off) center/contain no-repeat}
      .fitting b+b{background-image:var(--on);opacity:var(--glow)}
      :host([type=turn]) .fitting b{inset:2%;background:var(--cap) center/contain no-repeat;transform:rotate(var(--angle))}
      :host([type=turn]) .fitting b+b{display:none}
      :host([data-error]) .fitting{display:none}
      :host([data-error]) i{aspect-ratio:2.3;background:#253345;border:2px solid currentColor;border-radius:999px}
      :host([data-error]) i:after{content:"";position:absolute;inset:10% auto 10% 5%;aspect-ratio:1;background:white;border-radius:50%}
      :host([data-error][checked]) i{background:#287665}
      :host([data-error][checked]) i:after{left:auto;right:5%}
      :host([data-error]) img{display:none}
      @media(forced-colors:active){button{border:1px solid ButtonText} button:focus-visible{outline-color:Highlight}}
    </style><button type="button" part="control" role="switch"><i><img alt=""><img alt=""><span class="fitting" hidden><b></b><b></b></span></i></button>`
    this.btn = shadow.querySelector('button')
    ;[this.base, this.thumb] = shadow.querySelectorAll('img')
    this.fitting=shadow.querySelector('.fitting')
    for (const image of [this.base, this.thumb]) image.onerror = () => this.setAttribute('data-error','image')
    this.btn.onclick = () => {
      if (this.btn.disabled) return
      this.checked = !this.checked
      for (const type of ['input','change']) this.dispatchEvent(new Event(type,{bubbles:true, composed:true}))
    }
  }
  get checked() { return this.hasAttribute('checked') }
  set checked(value) { this.toggleAttribute('checked', !!value) }
  get disabled() { return this.hasAttribute('disabled') }
  set disabled(value) { this.toggleAttribute('disabled', !!value) }
  get value() { return this.getAttribute('value') ?? 'on' }
  set value(next) { this.setAttribute('value', String(next)) }
  // Full travel in milliseconds. Partial reversals keep the current position.
  get duration() {
    const custom = Number(this.getAttribute('duration'))
    if (Number.isFinite(custom) && custom > 0) return Math.min(10000,Math.max(100,Math.round(custom)))
    const scene = this.closest('karakuri-stage')?.getAttribute('scene')
    if (scene && Object.hasOwn(registry.quarter || {},scene)) return 1350
    if (Object.hasOwn(registry.theatres || {}, scene)) return 1180
    return scene === 'town' ? 1060 : scene ? 820 : this.getAttribute('type') === 'rack' ? 640 : 500
  }
  set duration(ms) { this.setAttribute('duration', String(ms)) }
  formResetCallback() { this.checked = this.initial }
  formDisabledCallback(state) { this.fieldDisabled = state; this.sync() }
  click() { this.btn.click() }
  focus(options) { this.btn.focus(options) }
  connectedCallback() {
    this.initial ??= this.checked
    upgrade(this, ['checked','disabled','value','duration'])
    this.sync()
    this.load()
    this.paint(+this.checked)
    // The script may have been installed before a parser-inserted child.
    this.parentElement?.connectSwitch?.(this)
  }
  disconnectedCallback() {
    cancelAnimationFrame(this.raf)
    this.detachArt?.()
  }
  sync() {
    this.btn.setAttribute('aria-label', this.getAttribute('label') || 'Switch')
    this.btn.setAttribute('aria-checked', String(this.checked))
    this.btn.disabled = this.disabled || !!this.fieldDisabled
    this.api?.setFormValue(this.checked && !this.btn.disabled ? this.value : null)
  }
  load() {
    const type=this.getAttribute('type')
    this.rack = type === 'rack'
    const files=switchFiles(type,finish(this))
    const base=asset(files.base), thumb=asset(files.thumb)
    const cap=this.fitting
    cap.hidden=!files.off&&!files.cap
    cap.style.display=cap.hidden?'none':'block'
    for(const k of ['on','off','cap']) {
      if(files[k])cap.style.setProperty('--'+k,'url("'+asset(files[k])+'")')
      else cap.style.removeProperty('--'+k)
    }
    if (this.base.src !== base || this.thumb.src !== thumb) {
      this.removeAttribute('data-error')
      this.base.src = base
      this.thumb.src = thumb
    }
  }
  paint(t) {
    this.progress = t
    const travel = this.rack ? Math.PI * 94.5 : 296
    this.thumb.style.left = (210 + (t - .5) * travel) / 5.4 + '%'
    this.thumb.style.top = (this.rack ? 66 : 63) / 2.46 + '%'
    this.thumb.style.transform = 'rotate(' + (this.rack ? t : 0) + 'turn)'
    if(!this.fitting.hidden){
      this.fitting.style.left=this.thumb.style.left
      this.fitting.style.setProperty('--glow',String(ease((t-.35)/.3)))
      this.fitting.style.setProperty('--angle',(-60+120*ease((t-.28)/.72))+'deg')
    }
    this.renderStory?.(t)
  }
  attributeChangedCallback(name, a, b) {
    if (!this.isConnected || a === b || this.progress === undefined) return
    this.sync()
    if (name === 'type' || name === 'theme') {
      this.load()
      this.parentElement?.connectSwitch?.(this, true)
      this.paint(this.progress)
      return
    }
    if (name !== 'checked') return
    cancelAnimationFrame(this.raf)
    const from = this.progress, to = +this.checked
    const stage = this.closest('karakuri-stage')
    if (reduced() || from === to) { this.paint(to); return }
    const duration = this.duration * Math.max(.16, Math.abs(to - from))
    let start
    const step = now => {
      if (stage && this.renderStory && !stage.hasAttribute('data-ready') && !stage.hasAttribute('data-error')) {
        this.raf = requestAnimationFrame(step)
        return
      }
      start ??= now
      const u = reduced() ? 1 : clamp((now - start) / duration)
      this.paint(u === 1 ? to : from + (to-from) * ease(u))
      if (u < 1) this.raf = requestAnimationFrame(step)
    }
    this.raf = requestAnimationFrame(step)
  }
}
define('karakuri-switch', KarakuriSwitch)

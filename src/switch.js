class KarakuriSwitch extends HTMLElement {
  static observedAttributes = ['checked', 'disabled', 'label', 'theme', 'type']
  constructor() {
    super()
    const shadow = this.attachShadow({mode: 'open'})
    shadow.innerHTML = `<style>
      :host{display:inline-block;width:180px;max-width:100%;vertical-align:middle}
      :host([hidden]){display:none}
      button{display:grid;align-items:center;box-sizing:border-box;width:100%;min-height:44px;margin:0;padding:0;cursor:pointer;border:0;border-radius:999px;background:transparent;touch-action:manipulation}
      button:focus-visible{outline:3px solid #32d9cc;outline-offset:-3px;box-shadow:0 0 0 2px #163239}
      button:disabled{opacity:.55;cursor:not-allowed}
      i{display:block;width:100%;aspect-ratio:540/246;position:relative;pointer-events:none}
      img{display:block;width:100%;user-select:none}
      img+img{position:absolute;width:22.222222%;filter:drop-shadow(1px 3px 3px #14050088)}
      :host([data-error]) i{aspect-ratio:2.3;background:#253345;border:2px solid currentColor;border-radius:999px}
      :host([data-error]) i:after{content:"";position:absolute;inset:10% auto 10% 5%;aspect-ratio:1;background:white;border-radius:50%}
      :host([data-error][checked]) i{background:#287665}
      :host([data-error][checked]) i:after{left:auto;right:5%}
      :host([data-error]) img{display:none}
      @media(forced-colors:active){button{border:1px solid ButtonText} button:focus-visible{outline-color:Highlight}}
    </style><button type="button" part="control" role="switch"><i><img alt=""><img alt=""></i></button>`
    this.btn = shadow.querySelector('button')
    ;[this.base, this.thumb] = shadow.querySelectorAll('img')
    for (const image of [this.base, this.thumb]) image.onerror = () => this.setAttribute('data-error','image')
    this.btn.onclick = () => {
      if (this.disabled) return
      this.checked = !this.checked
      for (const type of ['input','change']) this.dispatchEvent(new Event(type,{bubbles:true, composed:true}))
    }
  }
  get checked() { return this.hasAttribute('checked') }
  set checked(value) { this.toggleAttribute('checked', !!value) }
  get disabled() { return this.hasAttribute('disabled') }
  set disabled(value) { this.toggleAttribute('disabled', !!value) }
  click() { this.btn.click() }
  focus(options) { this.btn.focus(options) }
  connectedCallback() {
    upgrade(this, ['checked','disabled'])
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
    this.btn.disabled = this.disabled
  }
  load() {
    this.rack = this.getAttribute('type') === 'rack'
    const prefix = finish(this) + '-'
    const base = asset(prefix + 'base' + Number(this.rack))
    const thumb = asset(prefix + (this.rack ? 'cog0' : 'wood'))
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
    const ms = stage?.getAttribute('scene') === 'town' ? 1060 : stage ? 820 : this.rack ? 640 : 500
    const duration = ms * Math.max(.16, Math.abs(to - from))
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

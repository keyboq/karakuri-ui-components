/*! Karakuri UI · KEYBOQ
MIT License

Copyright (c) 2026 KEYBOQ

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
;(() => {
"use strict"
/* @part core */
// Classic script, relative assets and a shared registry for repeated HTML snippets.
// No framework, server, global style sheet or network service is required.
const key = Symbol.for('keyboq.karakuri.assets.v1')
const script = document.currentScript
const registry = globalThis[key] ??= {
  files: new Map(), images: new Map(), root: null
}
if (script?.src) registry.root = new URL('assets/', script.src)
const embedded = /*@karakuri-assets*/ {}
for (const [name, data] of Object.entries(embedded)) registry.files.set(name, data)

const tau = 2 * Math.PI
const clamp = x => Math.max(0, Math.min(1, x))
const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const themes = ['gold', 'silver', 'copper', 'maple', 'walnut']
function finish(element) {
  const value = element.getAttribute('theme')
  if (themes.includes(value)) return value
  return value === 'lunar' ? 'silver' : value === 'sand' ? 'copper' : 'gold'
}
function asset(name) {
  return registry.files.get(name) || new URL(name + '.webp', registry.root || document.baseURI).href
}
function load(name) {
  if (!registry.images.has(name)) {
    const image = new Image()
    image.decoding = 'async'
    image.src = asset(name)
    registry.images.set(name, image)
    image.onerror = () => registry.images.delete(name)
  }
  return registry.images.get(name)
}
function define(name, tag) {
  if (!customElements.get(name)) customElements.define(name, tag)
}
function upgrade(element, properties) {
  for (const name of properties) {
    if (!Object.hasOwn(element, name)) continue
    const value = element[name]
    delete element[name]
    element[name] = value
  }
}

/* @part switch */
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

/* @part stage */
// Each scene is an independently compressed crop. These are the bounds in the
// original art coordinates, before downsampling the crops for the browser.
const storyArt = {
  town: [0, 0, 1536, 928], port: [0, 0, 1254, 620], air: [0, 680, 1254, 485],
  garden: [247, 790, 1007, 349], fair: [0, 0, 1254, 1150], sky: [0, 30, 1254, 1146],
  mill: [0, 0, 1254, 569], wind: [0, 565, 1254, 689],
  train: [0, 0, 1254, 608], cuckoo: [0, 575, 1254, 668]
};
function storyFiles(mode, theme) {
  const files = { art: 'story-' + mode, sky: 'backdrop-' + mode };
  const teeth = { town: [10, 12, 18], mill: [10, 12, 18], wind: [10, 18], cuckoo: [12, 18] };
  for (const n of teeth[mode] || [])
    files[n] = theme + '-cog' + n;
  if (mode === 'train' || mode === 'cuckoo')
    files.pin = theme === 'gold' ? 'screw' : theme + '-screw';
  return files;
}
class Story extends HTMLElement {
  static observedAttributes = ['scene'];
  connectedCallback() {
    this.connectSwitch(this.querySelector('karakuri-switch'));
  }
  attributeChangedCallback() {
    if (this.isConnected)
      this.connectSwitch(this.querySelector('karakuri-switch'), true);
  }
  connectSwitch(el, refresh = false) {
    if (!el?.btn || !this.isConnected || (this.el === el && !refresh))
      return;
    this.stop?.();
    this.removeAttribute('data-ready');
    this.removeAttribute('data-error');
    const mode = this.getAttribute('scene');
    if (!Object.hasOwn(storyArt, mode)) {
      this.setAttribute('data-error', 'scene');
      if (this.shadowRoot)
        this.shadowRoot.innerHTML = '<slot></slot>';
      return;
    }
    this.el = el;
    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const town = mode === 'town';
    const render = {town:village,port:voyage,air:voyage,garden,fair,sky:astro,mill,wind,train,cuckoo}[mode];
    const mechanical = town || ['mill','wind','train','cuckoo'].includes(mode);
    const [cropX, cropY, cropW, cropH] = storyArt[mode];
    shadow.innerHTML = `<style>
:host{display:block;position:relative;aspect-ratio:680/500;isolation:isolate;overflow:clip;border-radius:inherit;background:#171514}
canvas,div{position:absolute;width:100%;height:100%;inset:0;pointer-events:none}
div{background-size:cover;background-position:center}
div:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 36%,#09051aa1 112%),linear-gradient(transparent 65%,#09061394)}
::slotted(karakuri-switch){position:absolute;left:10.294%;top:39.4%;width:79.412%!important;margin:0!important;z-index:1}
canvas:last-child{z-index:2}:host([hidden]){display:none}
</style><div></div><canvas width="1360" height="1000" aria-hidden="true"></canvas><slot></slot>${town ? '<canvas width="1360" height="1000"></canvas>' : ''}`;
    const sky = shadow.querySelector('div'), [c, overlay] = [...shadow.querySelectorAll('canvas')].map(a => {
      const ratio = Math.min(2, Math.max(1, Math.ceil(this.clientWidth * (window.devicePixelRatio || 1) / 680)));
      a.width = 680 * ratio;
      a.height = 500 * ratio;
      const g = a.getContext('2d');
      g.scale(ratio, ratio);
      g.imageSmoothingQuality = 'high';
      return g;
    });
    const names = storyFiles(mode, finish(el));
    const { art, sky: backdrop, pin: pinArt, ...gears } = Object.fromEntries(Object.entries(names).map(([id, name]) => [id, load(name)]));
    sky.style.backgroundImage = 'url("' + backdrop.src + '")';
    function pic(x, y, w, h, dx, dy, dw, dh) {
      const sx = art.naturalWidth / cropW, sy = art.naturalHeight / cropH;
      c.drawImage(art, (x - cropX) * sx, (y - cropY) * sy, w * sx, h * sy, dx, dy, dw, dh);
    }
    function glow(x, y, r, alpha, color = '255,189,80') {
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + color + ',' + alpha + ')');
      g.addColorStop(1, 'rgba(' + color + ',0)');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function clipAtFrame() {
      c.beginPath();
      c.rect(0, 0, 680, 260);
      c.clip();
    }
    function wheel(g, x, y, n, angle) {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.shadowColor = '#160700cc';
      g.shadowBlur = 9;
      g.shadowOffsetY = 5;
      g.drawImage(gears[n], -60, -60, 120, 120);
      g.restore();
    }
    // A link carries two meshing gears. Include its change of direction
    // in the rolling constraint, so gears stay in phase while unfolding.
    function mate(a, n, m, d) { return d + Math.PI + (n * (d - a) - Math.PI) / m; }
    function link(g, x, y, u, v, w = 10) {
      g.save();
      g.translate(x, y);
      g.rotate(Math.atan2(v - y, u - x));
      const len = Math.hypot(u - x, v - y);
      g.drawImage(el.base, 315, 86, 450, 38, 0, -w / 2, len, w);
      g.restore();
    }
    function drive(t) {
      const pitch = Math.PI * 5.25, half = pitch * 11, Y = 244.25;
      const phase = 36 * t, turn = Math.PI / 2 + Math.PI / 12 - phase * tau / 12;
      const g = overlay;
      // Chain glides out from the upper lip, in contact with the thumb.
      g.save();
      g.beginPath();
      g.rect(145, 264, 390, 19);
      g.clip();
      const y = Y + 31.5 - 18 * (1 - ease(t / .24));
      for (let j = -13; j <= 13; j++) {
        const x = 340 + (j + phase % 1) * pitch;
        if (x < 146 || x > 534)
          continue;
        g.save();
        g.translate(x, y);
        g.scale(1, .76);
        const brass = g.createLinearGradient(0, -4, 0, 4);
        ['#291205', '#ffe3a3', '#a45e22', '#673207', '#ffbd5d'].forEach((v, i) => brass.addColorStop(i / 4, v));
        g.fillStyle = brass;
        g.beginPath();
        g.roundRect(-9, -3.3, 18, 6.6, 3);
        g.fill();
        g.beginPath();
        g.arc(0, 0, 3.6, 0, tau);
        g.fill();
        g.fillStyle = '#482811';
        g.beginPath();
        g.arc(0, 0, 1.6, 0, tau);
        g.fill();
        g.restore();
      }
      g.restore();
      // Recover switch time, so the rise isn't accelerated twice by smoothstep.
      const u = .5 + Math.sin(Math.asin(2 * t - 1) / 3);
      const lift = ease(u / .70), reach = ease((u - .24) / .49), seat = ease((u - .70) / .30);
      const swing = Math.PI / 2 * ease((u - .31) / .66);
      for (const sign of [-1, 1]) {
        // In the parked pose the tip of the lead gear is just behind the lip.
        // Hoist the train vertically, then pivot the large gear out on its carrier.
        const x = 340 + sign * (128 + (half - 128) * reach), ay = 424 - 228 * lift + (Y - 196) * seat;
        const bend = .98 * ease((u - .36) / .24) * (1 - ease((u - .60) / .37));
        const phi = -Math.PI / 2 + sign * swing, psi = -Math.PI / 2 - sign * bend;
        const bx = x + 73.5 * Math.cos(phi), by = ay + 73.5 * Math.sin(phi);
        const cx = bx + 78.75 * Math.cos(psi), cy = by + 78.75 * Math.sin(psi);
        const a = mate(turn, 10, 18, phi), b = mate(a, 18, 12, psi);
        // Pass the rim only at maximum lift, clear of every tooth.
        const layer = u < .70 ? c : g;
        c.save();
        clipAtFrame();
        if (ay < 256)
          link(c, x, ay, x, 256, 19);
        wheel(c, x, Y + 72 * (1 - ease((u - .64) / .36)), 12, turn);
        link(layer, x, ay, bx, by, 14);
        link(layer, bx, by, cx, cy, 14);
        wheel(layer, x, ay, 10, turn);
        wheel(layer, bx, by, 18, a);
        wheel(layer, cx, cy, 12, b);
        c.restore();
      }
    }
    function village(t) {
      // The foundation extends behind the solid frame throughout its lift.
      c.save();
      clipAtFrame();
      const lift = ease((t - .06) / .94), bottom = 254 + (1 - lift) * 236;
      c.translate(340, bottom);
      c.scale(.261, .251);
      c.translate(-768, -922);
      pic(0, 0, 1536, 928, 0, 0, 1536, 928);
      c.save();
      c.translate(771, 525);
      const ivory = c.createRadialGradient(-11, -18, 0, 0, 0, 64);
      ivory.addColorStop(0, '#fff4cc');
      ivory.addColorStop(1, '#e9c797');
      c.fillStyle = ivory;
      c.beginPath();
      c.arc(0, 0, 59, 0, tau);
      c.fill();
      for (let [len, ang, w] of [[38, -1.04 + tau * t / 12, 8], [59, tau * t, 5]]) {
        c.save();
        c.rotate(ang);
        c.fillStyle = '#27190d';
        c.beginPath();
        c.moveTo(-w, 8);
        c.lineTo(0, -len);
        c.lineTo(w, 8);
        c.fill();
        c.restore();
      }
      c.fillStyle = '#b07419';
      c.beginPath();
      c.arc(0, 0, 7, 0, tau);
      c.fill();
      c.restore();
      for (let [x, y, r, n, a] of [[1363, 666, 55, 18, -36 * tau * t / 18], [774, 686, 47, 12, tau * t * 3]]) {
        c.save();
        c.translate(x, y);
        c.fillStyle = '#311902';
        c.beginPath();
        c.arc(0, 0, r, 0, tau);
        c.fill();
        c.scale(r / (n * 2.625 + 2), r / (n * 2.625 + 2));
        wheel(c, 0, 0, n, a);
        c.restore();
      }
      for (let x of [133, 289, 522, 1020, 1193])
        glow(x, 666, 95, .31 * lift);
      for (let i = 0; i < 14; i++) {
        let u = clamp((t - .42 - i * .018) * 3.1);
        glow(1323 + (i % 2) * 69 + 103 * u + Math.sin(i * 12) * 47, 432 - u * 312, 34 + 96 * u, .46 * Math.sin(Math.PI * u), '255,227,188');
      }
      c.restore();
      drive(t);
    }
    function voyage(t) {
      let sea = mode === 'port', f = ease(t / .74), u = ease((t - .12) / .88);
      c.save();
      clipAtFrame();
      if (sea) {
        const y = 263 + (1 - f) * 195;
        pic(0, 0, 610, 620, 116, y - 210, 206, 210);
        const x = 116 + 247 / 610 * 206, ly = y - 166;
        c.save();
        c.translate(x, ly);
        c.rotate(-.63 + 1.01 * u);
        let beam = c.createLinearGradient(0, 0, 397, 0);
        beam.addColorStop(0, '#fffada34');
        beam.addColorStop(.45, '#ffee9912');
        beam.addColorStop(1, '#ffdf8e00');
        c.globalCompositeOperation = 'screen';
        c.fillStyle = beam;
        for (let j = 1; j < 18; j++) {
          let d = 5 + 4.6 * j;
          c.beginPath();
          c.moveTo(0, -6);
          c.lineTo(415, -d);
          c.lineTo(415, d);
          c.lineTo(0, 6);
          c.fill();
        }
        glow(0, 0, 56, .96);
        c.restore();
        c.save();
        c.translate(244 + 189 * u, 190 + (1 - f) * 137 + 4 * Math.sin(t * 13));
        c.rotate(.075 * Math.sin(t * 11));
        pic(630, 130, 624, 440, -94, -69, 197, 139);
        for (let k = 0; k < 9; k++) {
          let v = (t * 2 + k / 9) % 1;
          glow(-22 - v * 86, -62 - v * 60, 5 + 20 * v, (1 - v) * .65, '246,236,209');
        }
        c.restore();
      }
      else {
        const y = 264 + 207 * (1 - f);
        pic(0, 680, 621, 475, 132, y - 161, 212, 174);
        c.save();
        c.translate(226 + 207 * u, 95 + 231 * (1 - ease(t / .88)));
        c.rotate(-.18 * Math.sin(Math.PI * t));
        const s = .68 + .32 * u;
        c.scale(s, s);
        pic(628, 710, 626, 455, -127, -85, 254, 176);
        c.restore();
      }
      c.restore();
    }
    function garden(t) {
      c.save();
      clipAtFrame();
      for (let j = 0; j < 5; j++) {
        let f = ease((t - .076 * j) / .58);
        if (!f)
          continue;
        let x = 166 + 87 * j, h = [94, 128, 170, 123, 88][j] * f, r = [39, 43, 56, 43, 38][j], b = ease((t - .155 - .084 * j) / .49);
        c.save();
        c.translate(x, 254 - h);
        const stem = c.createLinearGradient(-4, 0, 4, 0);
        ['#784019', '#ffdf88', '#b17122', '#472509'].forEach((v, i) => stem.addColorStop(i / 3, v));
        c.fillStyle = stem;
        c.fillRect(-4, 0, 8, h + 2);
        for (let k of [-1, 1]) {
          c.save();
          c.translate(0, h * .72);
          c.rotate(k * (f * .89 + Math.sin(t * tau) * .06));
          c.scale(f, f);
          let leaf = c.createLinearGradient(-11, 0, 11, 0);
          ['#a07023', '#547359', '#153728', '#f3ba55', '#1d513d', '#82a884', '#ae792e'].forEach((v, i) => leaf.addColorStop(i / 6, v));
          c.fillStyle = leaf;
          c.beginPath();
          c.ellipse(0, -23, 10, 26, 0, 0, tau);
          c.fill();
          c.restore();
        }
        if (b) {
          c.save();
          c.rotate((b - 1) * 1.5);
          c.scale(b, b);
          c.shadowColor = '#251701b3';
          c.shadowBlur = 11;
          c.shadowOffsetY = 6;
          if (j % 2)
            pic(586, 802, 325, 332, -r, -r, 2 * r, 2 * r);
          else
            pic(247, 790, 338, 349, -r, -r, 2 * r, 2 * r);
          c.restore();
        }
        c.restore();
      }
      if (t > .26) {
        let u = ease((t - .26) / .74);
        c.save();
        c.translate(50 + 472 * u, 98 + 9 * u - 59 * Math.sin(Math.PI * u) + 12 * Math.sin(u * tau * 2));
        c.scale(ease(u * 6), ease(u * 6));
        c.rotate(.19 * Math.cos(u * tau * 2));
        c.scale(-1, 1);
        pic(915, 797, 339, 327, -32, -30, 64, 60);
        c.restore();
      }
      c.restore();
    }
    function fair(t) {
      const h = ease(t / .99);
      c.save();
      clipAtFrame();
      c.translate(340, 126 + 265 * (1 - h));
      for (let k of [-1, 1]) {
        c.save();
        c.rotate(-k * .33);
        if (el.base.naturalWidth) {
          c.translate(0, 143);
          c.rotate(-Math.PI / 2);
          c.drawImage(el.base, 315, 86, 450, 38, 0, -7, 143, 14);
        }
        c.restore();
        c.save();
        c.translate(k * 125, 138);
        pic(635, 35, 616, 647, -61, -130, 122, 130);
        c.restore();
      }
      c.save();
      c.rotate(t * tau * .41);
      pic(6, 43, 637, 637, -112, -112, 224, 224);
      c.restore();
      for (let k = 0; k < 8; k++) {
        let a = (k / 8 + t * .41) * tau;
        c.save();
        c.translate(101 * Math.cos(a), 101 * Math.sin(a));
        c.rotate(.32 * Math.sin(t * tau * 2 + a) * Math.sin(Math.PI * t));
        pic(10, 762, 237, 388, -13, -5, 26, 40);
        c.restore();
      }
      c.restore();
    }
    function astro(t) {
      const f = ease(t / .9);
      c.save();
      clipAtFrame();
      c.translate(340, 254 + 242 * (1 - f));
      pic(0, 30, 1254, 831, -185, -239, 370, 242);
      for (let [i, x, w, size, angle, d] of [[0, 0, 224, 17, 3.68, 0], [1, 230, 219, 23, 5.61, 1], [2, 450, 364, 45, 4.57, 0], [3, 814, 209, 13, 5.13, 0]]) {
        let u = ease((t - i * .066) / .8), a = angle - (1 - u) * 1.42;
        let px = (d ? 164 : 174) * Math.cos(a), py = (d ? 135 : 155) * Math.sin(a) - 15;
        c.save();
        c.translate(px, py);
        c.scale(u, u);
        c.rotate((u - 1) * .9);
        let height = size * 2 * 222 / w;
        pic(x, 950, w, 226, -size, -height / 2, size * 2, height);
        c.restore();
      }
      c.restore();
    }
    // The same t drives every axle, including during a reversal.
    function rotor(x, y, a, box, hub, scaleX, scaleY = scaleX) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(scaleX, scaleY);
      pic(...box, box[0] - hub[0], box[1] - hub[1], box[2], box[3]);
      c.restore();
    }
    function pin(x, y, r) {
      c.save();
      c.translate(x, y);
      c.scale(r / 72, r / 72);
      c.drawImage(pinArt, -73, -73, 146, 146);
      c.restore();
    }
    function mill(t) {
      c.save();
      clipAtFrame();
      const y = 244 + 224 * (1 - ease(t / .75));
      pic(0, 0, 638, 556, 158, y - 222, 255, 222);
      const a = -.6 * t * tau - .25, phi = 2.81, psi = 2.92;
      const x = 440, h = y - 81, x2 = x + 78.75 * Math.cos(phi), h2 = h + 78.75 * Math.sin(phi);
      const x3 = x2 + 73.5 * Math.cos(psi), h3 = h2 + 73.5 * Math.sin(psi);
      const b = mate(a, 12, 18, phi);
      glow(287, y - 125, 76, .36 * t);
      rotor(x, h, a, [641, 0, 610, 569], [942, 287], .276, .285);
      link(c, x3, h3, x2, h2, 13);
      link(c, x2, h2, x, h, 13);
      wheel(c, x, h, 12, a);
      wheel(c, x2, h2, 18, b);
      wheel(c, x3, h3, 10, mate(b, 18, 10, psi));
      for (let i = 0; i < 18; i++) {
        const u = (i / 18 + t * 1.8) % 1;
        glow(x + 65 + 31 * u, h + 46 - 108 * u * (1 - u) + 44 * u, 2 + i % 4, .8 * (1 - u) * ease((t - .45) * 3), '186,244,255');
      }
      c.restore();
    }
    function wind(t) {
      c.save();
      clipAtFrame();
      const h = 113 + 242 * (1 - ease(t / .77)), a = t * tau * .72 + .08;
      pic(77, 565, 487, 674, 257, h - 88, 166, 226);
      // Tangents between equal pulleys stay parallel as the tower rises.
      for (const s of [-1, 1]) {
        const x = 340 + s * 110, y = h + 90, d = Math.atan2(90, 110 * s), angle = a;
        for (const side of [-1, 1]) {
          const u = side * 13 * Math.sin(d), v = -side * 13 * Math.cos(d);
          link(c, 340 + u, h + v, x + u, y + v, 4);
        }
        const phi = s > 0 ? -.49 : Math.PI + .49;
        const bx = x + 73.5 * Math.cos(phi), by = y + 73.5 * Math.sin(phi);
        link(c, x, y, bx, by, 12);
        link(c, bx, by, x + s * 15, h + 140, 10);
        wheel(c, bx, by, 10, mate(angle, 18, 10, phi));
        wheel(c, x, y, 18, angle);
      }
      rotor(340, h, a, [627, 581, 627, 644], [935, 887], .248);
      c.restore();
    }
    function train(t) {
      c.save();
      clipAtFrame();
      // The wheels roll over the rail with travel = radius * angle.
      const rise = ease(t / .55), u = ease((t - .23) / .77), x = 258 + 143 * u, y = 230 + 205 * (1 - rise);
      const a = 1.56 + (x - 258) / 33, px = 16 * Math.cos(a), py = 16 * Math.sin(a);
      link(c, 153, y + 4, 527, y + 4, 10);
      c.translate(x, y);
      pic(0, 118, 622, 359, -134, -195, 268, 155);
      glow(110, -143, 32, .68 * rise);
      for (const j of [-85, 0, 85]) {
        rotor(j, -33, a, [650, 8, 589, 600], [941, 307], 66 / 544, 66 / 564);
      }
      link(c, -85 + px, -33 + py, 85 + px, -33 + py, 9);
      for (const j of [-85, 0, 85])
        pin(j + px, -33 + py, 6);
      for (let j = 0; j < 16; j++) {
        const v = clamp((t - .32 - j * .037) / .4);
        glow(82 - v * (54 + j * 4), -192 - v * (37 + j % 3 * 14), 11 + v * 24, .48 * Math.sin(v * Math.PI), '242,235,214');
      }
      c.restore();
    }
    function cuckoo(t) {
      c.save();
      clipAtFrame();
      const y = 244 + 227 * (1 - ease(t / .66)), angle = t * tau * .86;
      pic(0, 575, 626, 668, 229, y - 228, 222, 236);
      // Each crank drives a horizontal sliding bar through a 106-unit rod.
      const hinge = y - 128, phase = (1 - t) * 1.29 * tau;
      const crankX = 13 * Math.cos(phase), crankY = 13 * Math.sin(phase);
      let push = 0;
      for (const s of [-1, 1]) {
        const x = 340 + s * 128, h = y - 42, d = s === 1 ? -1.02 : Math.PI + 1.02;
        const bx = x + 78.75 * Math.cos(d), by = h + 78.75 * Math.sin(d);
        link(c, x, h, bx, by, 12);
        link(c, bx, by, 340 + s * 90, y - 117, 11);
        wheel(c, x, h, 18, s * angle);
        wheel(c, bx, by, 12, mate(s * angle, 18, 12, d));
        const px = bx - s * crankX, py = by - crankY, reach = Math.sqrt(106 ** 2 - (py - hinge) ** 2);
        const rx = px - s * reach;
        link(c, px, py, rx, hinge, 7);
        pin(px, py, 6);
        pin(rx, hinge, 5);
        push = clamp((crankX + reach - 91) / 26);
      }
      // A hinged perch reaches forward from the opening, then the bird bows.
      const out = ease((t - .55) / .25) * push, nod = ease((t - .78) / .22);
      if (out > 0) {
        const dx = -26 * out, dy = 4 * out;
        link(c, 340, hinge, 340 + dx, hinge + dy, 6);
        c.save();
        c.translate(340 + dx, hinge + dy);
        c.rotate(-.38 * Math.sin(Math.PI * nod));
        c.scale(out, out);
        pic(629, 690, 625, 469, -35, -68, 94, 70);
        c.restore();
      }
      c.restore();
    }
    let seed = 39, rand = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
    const stars = Array.from({ length: 34 }, () => [rand() * 680, rand() * 500, rand() * 2, rand() * 6]);
    const parts = [art, backdrop, pinArt, ...Object.values(gears), el.base, el.thumb].filter(Boolean);
    function draw(t) {
      c.clearRect(0, 0, 680, 500);
      overlay?.clearRect(0, 0, 680, 500);
      sky.style.opacity = .64 + .36 * t;
      if (!t || !parts.every(i => i.naturalWidth))
        return;
      c.save();
      c.globalAlpha = mechanical ? 1 : ease(t * 7);
      c.save();
      c.globalAlpha *= ease(t * 7);
      for (let [x, y, r, z] of stars) {
        let yy = y + (1 - t) * 85, xx = x + Math.sin(z + t * 3) * 13;
        if (r > 1.4)
          glow(xx, yy, 8, .37 * t);
        c.fillStyle = '#ffefbf99';
        c.beginPath();
        c.arc(xx, yy, r * .69, 0, tau);
        c.fill();
      }
      c.restore();
      render(t);
      c.restore();
    }
    el.renderStory = draw;
    draw(el.progress ?? +el.checked);
    Promise.resolve()
      .then(() => Promise.all(parts.map(i => i.decode())))
      .then(() => {
        if (el.renderStory !== draw) return;
        draw(el.progress ?? +el.checked);
        this.setAttribute('data-ready','');
      })
      .catch(() => {
        if (el.renderStory === draw) this.setAttribute('data-error','image');
      });
    this.stop = el.detachArt = () => {
      if (el.renderStory === draw)
        delete el.renderStory;
      this.el = null;
      delete el.detachArt;
      this.stop = null;
    };
  }
  disconnectedCallback() { this.stop?.(); }
}
define('karakuri-stage', Story);

/* @part mechanics */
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
function painter(c, images, material) {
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
    if (alpha <= 0) return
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

/* @part loaders */
// The scenery is static. Each pose is a function of progress, not a video or timer.
// End motion runs once at completion. Unknown work uses a separate, seamless cycle.
const loaderArt = {
  factory: ['beam','crane','screw','cog12','cog18'],
  spring: ['disk','plinth','key','wing','songbird','screw','cog12','cog18'],
  railway: ['bridge','engine','driver','screw'],
  watch: ['disk','dial','rim','screw','plinth','cog10','cog12','cog18']
}
function loaderFiles(name, theme) {
  const names = ['factory','bird','train','watch']
  const sky = 'sky-' + names[Object.keys(loaderArt).indexOf(name)]
  const hardware = ['screw','key','plinth','rim','driver','beam','crane']
  return { sky, ...Object.fromEntries(loaderArt[name].map(id =>
    [id, id.startsWith('cog') || (theme!=='gold' && hardware.includes(id)) ? theme+'-'+id : id])) }
}

function factoryScene(draw, t, done, loop) {
  const { c, gear, sprite, pin, bar, dot, halo, colors } = draw
  const teeth = [18,12,18,12,18], scale = 1.22, y = 230
  const centres = trainCentres(teeth, 360-2*78.75*scale, scale)
  const work = loop == null ? t*4 : 4
  const station = Math.min(3, Math.floor(work)), phase = work-station
  const turn = loop == null ? t*.72 + done*.78 : loop*2
  const angles = trainAngles(teeth,turn*tau)
  const trolley = loop == null
    ? centres[station+1] + (centres[Math.min(4,station+2)]-centres[station+1])*sweep(phase,.78,1)
    : 360 + 188*Math.sin(tau*loop)
  // Bosses and a recess in the bed below each shaft.
  for (const [i,x] of centres.entries()) {
    const at = clamp(work-i+1)
    const ready = i===0 || at>=.56
    bar(x, y, x, 306, 19)
    bar(x-21,301,x+21,301,12)
    dot(x,y,18,'#271d19')
    pin(x,y,12)
    if (ready) halo(x,y,83,.19)
  }
  // The carriage moves the press between seats. The ram only extends while stopped.
  const stroke = loop == null ? sweep(phase,.19,.50)*(1-sweep(phase,.58,.78)) : 0
  sprite('beam',360,52,571,77)
  const pressY = 102+stroke*123
  bar(trolley,69,trolley,pressY,16)
  bar(trolley,68,trolley,97,26)
  sprite('crane',trolley,58,120,73)
  for (const sign of [-1,1]) {
    const axle=trolley+sign*38
    // Turn the two rollers around their original centres, retaining the fixed yoke.
    c.save()
    c.beginPath()
    c.arc(axle,60.5,16.5,0,tau)
    c.clip()
    sprite('crane',axle,60.5,120,73,trolley/17, .5+sign*38/120,39/73)
    c.restore()
    bar(axle,42,axle,60.5,6)
    pin(axle,60.5,5.8,trolley/17)
  }
  c.save()
  c.beginPath()
  c.rect(0,0,720,302)
  c.clip()
  for (let i=0; i<teeth.length; i++) {
    const u = clamp(work-i+1)
    const lift = i ? sweep(u,0,.49) : 1
    const cy = y + (1-lift)*145
    if (cy>370) continue
    // Only the fitted part of the train is in mesh.
    const a = lift<1 ? follower(angles[i-1],teeth[i-1],teeth[i],
      Math.min(.23,Math.atan2(cy-y,centres[i]-centres[i-1]))) : angles[i]
    gear(teeth[i],centres[i],cy,a,scale)
  }
  c.restore()
  {
    bar(trolley,100,trolley,pressY,12)
    bar(trolley-12,pressY,trolley+12,pressY,11)
    pin(trolley,pressY,7)
    halo(trolley,pressY,34,.62*sweep(stroke,.88,1))
  }
  sprite('beam',360,317,565,54,Math.PI)
  for(let j=0;j<5;j++) {
    const x=centres[j],on = work>=j-.45
    dot(x,315,9,colors[0])
    dot(x,315,6,on?'#ffd383':'#241912')
    if (on) {
      dot(x-1,314,3,'#fffbe1')
      halo(x,315,25,.6)
    }
  }
}

// A spring drum, a twelve-tooth pinion and an eighteen-tooth crank lift the perch.
function springScene(draw, t, done, loop) {
  const { c, gear, sprite, pin, bar, dot, metal, halo, colors } = draw
  const y=215, cx=245, scale=1.35, pitch=78.75*scale
  const lift=loop==null ? .13*sweep(t,0,.56) + .73*sweep(t,.56,1)+.14*done : .5-.50*Math.cos(loop*tau)
  const turns=loop==null ? 3.1+3.2*t-2*done : 4.2-Math.cos(loop*tau)
  const windAngle=turns*tau-1.48
  const angles=trainAngles([18,12,18], -lift*Math.PI)
  // The crank pin sits directly on the driven wheel. A counter-rotating
  // bearing keeps the little bird level as the long arm rises out of the box.
  const gx=cx+2*pitch, crankAngle=angles[2] + Math.PI/2 - trainAngles([18,12,18],0)[2]
  const [px,py]=crank(gx,y,96,crankAngle)
  const [boltX,boltY]=crank(gx,y,45,crankAngle)
  c.save()
  c.beginPath()
  c.rect(0,0,720,276)
  c.clip()
  bar(gx,y,px,py,14)
  bar(px-25,py,px+39,py,10)
  pin(px,py,8,crankAngle)
  const flap=loop==null ? .10*Math.sin(windAngle)+.5*sweep(t,.79,1)+.49*Math.sin(done*Math.PI*4)*Math.sin(done*Math.PI) : .24+.33*Math.sin(loop*tau*4)
  c.save()
  c.translate(px-4,py)
  c.rotate(-.09*Math.sin(lift*tau))
  halo(18,-55,123,.18+.18*lift)
  sprite('songbird',0,1,155,110,0,.355,.96)
  sprite('wing',-1,-44,91,83,1.03-flap,.094,.87)
  pin(-1,-44,5,flap)
  c.restore()
  // The arbor winds independently of the slower output barrel.
  gear(18,cx,y,angles[0],scale)
  gear(12,cx+pitch,y,angles[1],scale)
  gear(18,gx,y,angles[2],scale)
  bar(gx,y,boltX,boltY,11)
  pin(gx,y,9)
  pin(boltX,boltY,7,crankAngle)
  sprite('disk',cx,y,128,128,angles[0])
  const wind=new Path2D()
  const anchor=-1.48+angles[0]
  for(let i=0;i<=270;i++) {
    const p=i/270, angle=anchor+turns*tau*p, r=49-41*p
    const [wx,wy]=crank(cx,y,r,angle)
    if(!i) wind.moveTo(wx,wy)
    else wind.lineTo(wx,wy)
  }
  c.lineWidth=5
  c.strokeStyle='#200e08'
  c.stroke(wind)
  c.lineWidth=3
  c.strokeStyle=metal(cx-54,y-30,cx+54,y+22)
  c.stroke(wind)
  pin(...crank(cx,y,49,anchor),4)
  pin(cx,y,10,windAngle+angles[0])
  // Side view of a key turning about its horizontal shaft.
  const kx=cx-pitch
  bar(kx-39,y,kx,y,10)
  gear(12,kx,y,follower(angles[0],18,12,Math.PI),scale)
  const face=Math.cos(windAngle-.1)
  sprite('key',kx-47,y,Math.hypot(face*73,9),118,-Math.PI/2)
  pin(kx,y,9,windAngle)
  c.restore()
  sprite('plinth',358,309,555,102)
  bar(320,301,395,301,8)
  for(let j=-1;j<=1;j++) {
    dot(358+j*24,301,5,colors[0])
    halo(358+j*24,301,18,.6*lift)
    dot(358+j*24,301,3,'#f8d57c')
  }
}

function railwayScene(draw, t, done, loop) {
  const {c,sprite,pin,bar,halo,dot}=draw
  const rail=245, track=loop==null?sweep(t,0,.79):1
  const x=loop==null ? 104+358*sweep(t,.22,1) + 106*done : -140+1030*loop
  const radius=24, angle=(x-104)/radius+.39
  sprite('bridge',360,329,762,172)
  // Ties rise onto the viaduct ahead of the driver. Rail ends always precede the wheels.
  for (let j=0;j<32;j++){
    const u=sweep(track,(j-10)/23,(j-6)/23)
    if (!u)continue
    bar(j*23,257-7*u,j*23+12,257-7*u,6*u)
  }
  bar(-10,rail+2,193+537*track,rail+2,5)
  const signal=loop==null ? sweep(t,.19,.35) : sweep(loop,.12,.25)*(1-sweep(loop,.9,1))
  const sx=471,sy=146
  bar(sx,rail+7,sx,sy-20,9)
  bar(sx-11,rail+4,sx+11,rail+4,9)
  const end=crank(sx,sy,49,Math.PI+signal*.86)
  bar(sx,sy,...end,13)
  c.save()
  c.translate(sx,sy)
  c.rotate(signal*.86)
  c.fillStyle='#c33b25'; c.fillRect(-48,-4,38,8);c.fillStyle='#ffeec8';c.fillRect(-39,-4,7,8)
  c.restore()
  dot(sx,sy,15,'#17171a')
  dot(sx,sy,9,signal>.6?'#87ffc5':'#f34d28')
  halo(sx,sy,36,.8,signal>.6?'79,255,174':'255,85,39')
  c.save()
  c.translate(x,rail)
  const puff=(x+140)/48
  for(let j=0;j<25;j++){
    const v=(puff/4+j/25)%1
    halo(61-151*v,-143-72*v+9*Math.sin(18*v),10+v*33,.33*(1-v),'220,234,246')
  }
  halo(83,-102,70,.42)
  sprite('engine',0,-85,201,116)
  halo(82,-105,18,.84)
  for (const j of [-62,0,62]) sprite('driver',j,-radius,52,51,angle,.494,.496)
  const [u,v]=crank(0,-radius,12,angle)
  bar(u-62,v,u+62,v,6)
  for (const j of [-62,0,62]) pin(j+u,v,4.7,angle)
  c.restore()
}

function watchScene(draw, t, done, loop) {
  const {c,gear,sprite,pin,bar,dot,halo,metal,colors}=draw
  const x=360,y=172
  const face=loop==null?sweep(t,.24,.49):1
  const bezel=loop==null?sweep(t,.46,.64):1
  const motion=loop==null?done:loop
  sprite('plinth',360,319,390,73)
  bar(x-53,307,x+53,307,24)
  dot(x,y,143,colors[0])
  dot(x,y,138,metal(228,74,485,240))
  sprite('disk',x,y,278,273)
  dot(x,y,109,'#120f19b0')
  for(let j=0;j<8;j++){
    pin(...crank(x,y,99,(j+.5)*tau/8),5,j*.85)
  }
  // A cutaway shows the motion works even after the dial has seated.
  const train=[12,18,10], scale=1.01, centres=trainCentres(train,x-78.75*scale,scale)
  const angles=trainAngles(train,(.41*t-motion*1.5)*tau)
  for (let j=0;j<3;j++){
    const seat=loop==null?sweep(t,.062*j,.062*j+.143):1
    const gy=y-258*(1-seat)
    bar(centres[j],y-11,centres[j],y+48,10)
    pin(centres[j],y,8)
    gear(train[j],centres[j],gy,angles[j],scale)
  }
  c.save()
  const dy = y-327*(1-face)
  c.beginPath()
  c.arc(x,dy,134,0,tau)
  c.moveTo(x+80,dy)
  c.arc(x,dy,80,0,tau)
  c.clip('evenodd')
  sprite('dial',x,dy,278,274,0,.502,.495)
  c.restore()
  c.beginPath();c.arc(x,dy,81,0,tau);c.lineWidth=4
  c.strokeStyle=metal(x-86,dy-74,x+86,dy+74);c.stroke()
  sprite('rim',x,y-340*(1-bezel),306,300,0,.495,.493)
  const hand=(len,angle,width,seat)=>{
    if(seat<=0)return
    const sy=y-(1-seat)*331
    c.save();c.translate(x,sy);c.rotate(angle)
    c.shadowColor='#0c0b17';c.shadowBlur=5
    bar(0,10,0,-len,width)
    dot(0,-len+12,width*.7,colors[1])
    dot(0,-len+12,width*.36,'#fcf8cf')
    c.restore()
  }
  const minute=1.047+tau*motion
  hand(60,-.96+(minute-1.047)/12,10,sweep(t,.58,.74))
  hand(90,minute,6.4,sweep(t,.69,.83))
  const screw=sweep(t,.79,.955)
  if(screw)pin(x,y-(1-screw)*233,15-3*screw,6*Math.PI*sweep(t,.865,1))
  if(done>0)halo(351,166,29,.46*Math.sin(Math.PI*done))
}
const scenes = { factory:factoryScene, spring:springScene, railway:railwayScene, watch:watchScene }

/* @part progress */
class KarakuriLoader extends HTMLElement {
  static observedAttributes = ['scene','theme','label','value','max','paused','complete-label']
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
      .track {overflow:hidden;position:relative;height:clamp(3px,.9cqw,6px);margin:2.2% 0 0;
        display:block;border-radius:100px;background:#ffffff3b}
      .fill {display:block;position:absolute;inset:0;background:var(--karakuri-accent,var(--metal,#f6c776));
        border-radius:inherit;transform-origin:left;will-change:transform}
      @container(max-width:260px){.plate{padding:6% 5% 4%}.line{font-size:11px}}
      @media(forced-colors:active){.line{background:Canvas;color:CanvasText}.track,.fill{forced-color-adjust:none}.track{background:GrayText}.fill{background:Highlight}}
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
  get paused() { return this.hasAttribute('paused') }
  set paused(on) { this.toggleAttribute('paused',Boolean(on)) }
  connectedCallback() {
    upgrade(this,['max','value','paused'])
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
    if (name==='scene'||name==='theme') this.loadScene()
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
    const art=loaderFiles(this.scene,theme)
    const images=Object.fromEntries(Object.entries(art).map(([k,name])=>[k,load(name)]))
    this.removeAttribute('data-ready')
    this.removeAttribute('data-error')
    this.drawer=null
    this.stageEl.style.setProperty('--metal',palettes[theme][2])
    this.canvas.style.backgroundImage='url("'+images.sky.src+'")'
    this.schedule()
    try {
      await Promise.all(Object.values(images).map(img=>img.decode()))
      if (version!==this.version||!this.isConnected) return
      const dpi=Math.min(2,Math.max(1,Math.ceil(this.clientWidth*(window.devicePixelRatio||1)/720)))
      this.canvas.width=720*dpi
      this.canvas.height=420*dpi
      const c=this.canvas.getContext('2d')
      c.scale(dpi,dpi)
      c.imageSmoothingQuality='high'
      this.drawer=painter(c,images,theme)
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

/* @part button */
// Momentary actions. The host application owns the actual action and its result.
function buttonFiles(scene, theme) {
  const prefix=theme==='gold' ? '' : theme+'-'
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
      :host{display:inline-block;vertical-align:middle;width:260px;max-width:100%;container-type:inline-size}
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
    this.caption.textContent=this.getAttribute('label')||(this.getAttribute('scene')==='letter'?'Send':'Capture')
  }
  async prepare(){
    const version=++this.version
    cancelAnimationFrame(this.frame)
    const theme=finish(this)
    this.scene=this.getAttribute('scene')==='letter'?'letter':'camera'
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
    const duration=this.scene==='letter'?780:530
    const start=performance.now()
    const step=now=>{
      const t=reduced()?1:clamp((now-start)/duration)
      this.paint(t)
      if(t<1)this.frame=requestAnimationFrame(step)
    }
    this.frame=requestAnimationFrame(step)
  }
  paint(t){
    this.c.clearRect(0,0,640,140)
    this.draw.sprite('plate',320,70,640,140)
    if(this.scene==='letter')post(this.draw,t)
    else shutter(this.draw,t)
  }
}
define('karakuri-button',KarakuriButton)

/* @part manifest */
// An individual export needs only one scene and one finish.
registry.filesFor=(kind,scene,theme,type)=>{
  if(kind==='loader')return Object.values(loaderFiles(scene,theme))
  if(kind==='button')return Object.values(buttonFiles(scene,theme))
  const prefix=theme+'-'
  const files=[prefix+(type==='rack'?'base1':'base0'),prefix+(type==='rack'?'cog0':'wood')]
  if(Object.hasOwn(storyArt,scene))files.push(...Object.values(storyFiles(scene,theme)))
  return files
}
/* @part end */
})()

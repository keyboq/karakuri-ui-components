// Classic script, relative assets and a shared registry for repeated HTML snippets.
// No framework, server, global style sheet or network service is required.
const key = Symbol.for('keyboq.karakuri.assets.v1')
const script = document.currentScript
const registry = globalThis[key] ??= {
  files: new Map(), images: new Map(), root: null
}
if (script?.src) {
  registry.root = new URL('assets/', script.src)
  // A hosted gallery can pin its runtime and artwork to the same build.
  // Forward only a short content hash, never arbitrary script parameters.
  const version = new URL(script.src).searchParams.get('v')
  registry.assetQuery = /^[a-f0-9]{12}$/i.test(version) ? '?v=' + version : ''
}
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
  return registry.files.get(name) || new URL(name + '.webp' + (registry.assetQuery || ''), registry.root || document.baseURI).href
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

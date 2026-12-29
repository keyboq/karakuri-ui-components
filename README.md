# Karakuri UI

**Mechanical web components by [KEYBOQ](https://keyboq.com/), made in Japan.**

[日本語](README.ja.md) · [Component reference](docs/reference.md) · [MIT license](LICENSE)

![Four working loaders. Five wheels mesh, a bird rises, a train crosses a bridge and a watch is assembled.](docs/loader.gif)

The factory seats a new gear as the work advances. The spring winds, the perch rises and a tiny bird unfolds its wing. Each scene is drawn from the current value, so a slow job, a skipped step and a restart all have a place in the motion.

**4 loaders · 12 switches · 2 push buttons · 5 finishes.** Standard HTML custom elements. No framework, runtime dependencies, tracking or third-party image service.

## Try it

1. Download the repository ZIP and extract it. Open [index.html](index.html) in a browser. Choose **English** at the top.
2. Pick a finish, drag a progress slider or press a switch. **Unknown** shows a loop without reporting a percentage.
3. Open **HTML** to set a label or starting value. Copy the self-contained fragment, save a working HTML file, or download a ZIP containing the shared script and just the artwork you need.

When opening the gallery directly from a source checkout, run `node build.mjs --portable` once to enable offline export. Viewing the gallery needs no build. Serving the project over HTTP enables export without the portable file. Use Node 20+ for the build.

![Gear Town and the Woodland Mill unfolding from gold and walnut switches](docs/switch.gif)

## Put one on a page

Place [karakuri.js](karakuri.js) beside your page with the [assets](assets/) directory. Load the script once. The example below reports 9 of 15 completed tasks.

```html
<script src="./karakuri.js" defer></script>
<karakuri-loader scene="factory" theme="gold" label="Preparing files"
  complete-label="Ready" value="9" max="15"></karakuri-loader>
```

Update `document.querySelector('karakuri-loader').value` as real work completes. Omit `value` to loop when the total is unknown. See [the working example](examples/connected.html) for a switch, an action button and a loader driven by real image decodes.

```html
<karakuri-stage scene="town">
  <karakuri-switch type="rack" theme="walnut" label="Night mode"></karakuri-switch>
</karakuri-stage>
<script>
  document.querySelector('karakuri-switch').addEventListener('change', event => {
    document.body.classList.toggle('night', event.target.checked)
  })
</script>
```

The stage is optional. A bare switch works on its own. The thumb and scene use a single position, including when you reverse direction mid-press.

![Camera iris and letter rollers responding to an action](docs/button.gif)

```html
<karakuri-button scene="letter" theme="copper" label="Send"></karakuri-button>
```

Connect your own action to `click`. The animation acknowledges a press. It never sends a message, accesses a camera or reports that a request succeeded.

## Choose a scene

| Element | Scene or type |
| --- | --- |
| `karakuri-loader` | `factory` · `spring` · `railway` · `watch` |
| `karakuri-stage` with a switch | `town` · `train` · `mill` · `cuckoo` · `wind` · `port` · `air` · `garden` · `fair` · `sky` |
| `karakuri-switch` | `type="rack"` or `type="walnut"` |
| `karakuri-button` | `camera` · `letter` |
| All finishes | `gold` · `silver` · `copper` · `maple` · `walnut` |

Native buttons support keyboard operation. Loaders expose `role="progressbar"`, suspend automatic motion off screen and respect reduced-motion preferences. See [sizing, events, installation and tests](docs/reference.md).

## License and credits

Copyright © 2026 KEYBOQ. The components and bundled artwork are provided under the [MIT License](LICENSE) to the extent of the rights held by KEYBOQ. You may use, modify and distribute them, including commercially. Keep the copyright and license notice with copies or substantial portions. No visible credit link is required.

The artwork uses ChatGPT Image with separately animated parts. The gallery uses Zen Maru Gothic under the [SIL Open Font License](gallery/OFL.txt). Neither the gallery font nor the KEYBOQ logo is needed in an exported component. See [credits](docs/credits.md).

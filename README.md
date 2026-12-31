# Karakuri UI

**A collection of tiny working machines for the web, made in Japan by [KEYBOQ](https://keyboq.com/).**

**[Open the gallery](https://keyboq.com/products/karakuri-ui/?lang=en)** · **[Play the puppet theatre](https://keyboq.com/products/karakuri-ui/examples/theatre.html?lang=en&scene=bridge)** · [日本語](README.ja.md) · [API and examples](docs/reference.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)

[![A turtle works its flippers beside a turning coral reef. Red walks past a wolf. Both switches sit on a light page.](docs/automata.gif)](https://keyboq.com/products/karakuri-ui/?lang=en#demo=turtle&checked=1&background=clear)

Roll a gear across a switch to open a miniature theatre. Reverse the switch halfway through and the characters retrace their steps. The switch and its scenery share one position, so the last wheel stops when the thumb arrives.

**120 designs · 19 categories · 5 finishes.** Browse 60 simple controls, 36 mechanical scenes such as Gear Town, 18 fairy tales and 6 myths and legends. Every design uses HTML custom elements. The runtime has no framework, tracking, external image service or build dependency.

## New in 0.4.0

![A submarine dives, a crane weaves cloth, Thumbelina emerges from a flower and a biplane lifts off.](docs/clockwork.webp)

Choose **New** in the gallery to try the 60 additions. Follow a flying shuttle or a blacksmith’s hammer with the switch. Try the wax seal press, seven lanterns on offset cranks and [controls for search, dates, playback and live readings](docs/reference.md#instruments-and-pickers). Drive a scissor lift with a slider or advance a six-slot Geneva wheel a single step. The same controls work offline.

## A collection of mechanical tales

[![A tanuki on a tightrope, Pegasus opening a spring, a tree bursting into bloom and the bridge of the Star Festival.](docs/legends.gif)](https://keyboq.com/products/karakuri-ui/examples/theatre.html?lang=en&scene=kettle)

Try a [fairy tale](https://keyboq.com/products/karakuri-ui/?lang=en&style=tale) or a [myth](https://keyboq.com/products/karakuri-ui/?lang=en&style=myth). Open **Theatre** to choose the cast, change the finish, slow the action and inspect the mechanism. **Use this switch** takes those settings back to the gallery. [Watch four classic tales](docs/stories.gif) · [View all 24 stories and sources](docs/sources.md)

## Try it locally

For a single portable HTML file, run `node tools/onefile.mjs` in this repository with Node 20 or later. Move `preview/Karakuri-UI.html` anywhere and open it in your browser. The gallery starts on **New**. Choose **All** for every design. The theatre, materials and HTML exporter work offline.

Download the **Karakuri-UI** ZIP from [Releases](https://github.com/keyboq/karakuri-ui-components/releases/latest), extract it and open `index.html`. The offline copy can export HTML without installing anything.

To work from source instead, follow these steps.

1. Download the source ZIP and extract it, or clone this repository.
2. In its root, run `node tools/serve.mjs` with Node 20 or later. Open the local URL it prints and choose **English**. This works without `npm install`.
3. Pick a category or search for a motion. Use **Try** on a card to open it in a new tab. Under **HTML**, choose **Copy preview URL** for the browser address bar or **Copy HTML** for the body of your page.

The local URL works on the same computer while the server is running. **Save HTML** creates a working file with its own script and images. **Settings and code → Separate files → Save ZIP** creates a ZIP for hosting. A site that removes scripts or custom tags will need a different integration. See [hosting and content policy](docs/reference.md#install).

You can also open [index.html](index.html) directly after extracting the source. To enable exports from a local file, run `node build.mjs --portable` once. The gallery includes two examples under **How to use**. Try the [puppet theatre](examples/theatre.html) at half speed, or watch a [loader driven by 15 real image decodes](examples/connected.html). Open these files in a browser after downloading.

## Your first switch

Place [karakuri.js](karakuri.js) and [assets/](assets/) together. Load the script once. This complete body example reveals a short message and works from a local file.

```html
<script src="./karakuri.js" defer></script>
<karakuri-stage scene="riding" transparent style="max-width: 28rem; border-radius: 16px">
  <karakuri-switch type="rack" theme="walnut" label="Show the story"
    duration="1500"></karakuri-switch>
</karakuri-stage>
<p id="story" hidden>Red has reached the cottage.</p>
<script>
  const wheel = document.querySelector('karakuri-switch')
  wheel.addEventListener('change', () => {
    document.getElementById('story').hidden = !wheel.checked
  })
</script>
```

All 120 designs export with a transparent surround by default. Select **With background** to keep the scenery or backing panel. On a switch, the case and track remain visible in both modes. When writing HTML by hand, add `transparent` to `karakuri-stage` or `karakuri-loader` to let your page show through. Omit it to keep the original background. Re-export older self-contained snippets to use these options.

Omit the stage for a compact switch. Choose `gold`, `silver`, `copper`, `maple` or `walnut`. The optional `duration` sets the full travel time in milliseconds. Motion respects the visitor's reduced-motion setting.

![Gear Town on brass and a bee flying right across Clockwork Garden on walnut](docs/switch.gif)

## Find the right control

| Interaction | Designs | Elements |
| --- | ---: | --- |
| Switch a setting | 34 | `karakuri-switch` with an optional `karakuri-stage`, or `karakuri-contact` for a lever, rocker, rotary switch or pull chain |
| Trigger an action | 4 | `karakuri-button` |
| Show progress | 6 | `karakuri-loader` |
| Check an option | 2 | `karakuri-check` |
| Choose one of three | 2 | `karakuri-choice` |
| Set a level | 2 | `karakuri-slider` |
| Adjust a count | 2 | `karakuri-stepper` |
| Switch panels | 2 | `karakuri-tabs` |
| Change pages | 2 | `karakuri-pager` |
| Give a score | 2 | `karakuri-rating` |
| Reveal details | 2 | `karakuri-disclosure` |

![Twelve compact controls with wood grain, metal plates, levers, dials and gear teeth](docs/controls.webp)

Named controls can submit values with a form. Use `input` for continuous changes and `change` for a committed choice. [The reference](docs/reference.md) covers initial values, keyboard behaviour, form integration and every scene.

## Loading and actions

![Four progress scenes showing a gear train, a bird, a steam locomotive and a watch](docs/loader.gif)

```html
<karakuri-loader scene="railway" theme="gold" label="Preparing files"
  complete-label="Ready" value="9" max="15"></karakuri-loader>
<karakuri-button scene="letter" theme="copper" label="Send"></karakuri-button>
```

Set `meter.value` as real work completes. Omit `value` when the total is unknown. Listen for `click` on a push button to run your own action. The animation signals a press. Only the host application knows whether the action succeeded.

![An iris closing and a letter feeding through rollers](docs/button.gif)

## License and artwork

Copyright © 2026 KEYBOQ. Use, modify and distribute the components, including commercially, under the [MIT License](LICENSE). Keep the copyright and permission notice with copies or substantial portions. A visible credit link is optional.

The artwork uses ChatGPT Image with independently animated parts. The gallery uses Zen Maru Gothic under the [SIL Open Font License](gallery/OFL.txt). The gallery font and the KEYBOQ logo are separate from exported components. See [credits and permissions](docs/credits.md).

# Component reference

[Overview](../README.md) · [日本語](../README.ja.md) · [Working example](../examples/connected.html)

## Install

Include `<script src="./karakuri.js" defer></script>` on a browser page. The classic script resolves `assets/` relative to its own URL. Preserve that directory when moving the script to another folder. Use one shared script per page. For a single component, the gallery can generate a complete standalone HTML fragment. CSS, JavaScript and WebP are sufficient. No animation file or remote service is loaded.

On sites with a Content Security Policy that blocks inline JavaScript or data images, choose **Separate files**. Serve the script and assets from an allowed origin. The components use style elements in their shadow roots, which your site's style policy must allow. Hosts that strip script or custom tags cannot use the pasted widget directly. For best results, place the markup in an HTML page, not in a plain text or Markdown field.

## Common settings

- Set `theme` on the loader, switch or button. Available values are `gold` (default), `silver`, `copper`, `maple` and `walnut`. An embedded export contains one selected material and scene. For live changes, include the corresponding assets from the complete library.
- Use `label` to describe the action or work. A switch uses it as its accessible name. A loader or button also displays it. Keep visible labels short.
- Control width with ordinary CSS. The stage and loaders adapt to the width of their container. Aim for 240–720 CSS pixels for a detailed scene. A compact switch or button can use less space.
- `prefers-reduced-motion: reduce` skips automatic movement while keeping the current state. Loaders pause automatic motion when offscreen or when the document is hidden. Programmatic updates to the progress value still update its displayed state.
- `karakuri.d.ts` declares DOM types. Add the file to a TypeScript project's included files. There is no browser module import and no package installation is required.

```css
karakuri-loader, karakuri-stage {
  display: block;
  width: min(100%, 32rem);
  --karakuri-radius: 16px;
  border-radius: 16px;
}
karakuri-loader { --karakuri-accent: #ffe09a; }
karakuri-button { --karakuri-ink: #fff6de; }
```

## Loading scenes

| Scene | Progress | When complete |
| --- | --- | --- |
| `factory` | The trolley moves between shafts. Each press seats another wheel. | The full train spins together. |
| `spring` | The key winds the spring. A crank lifts a bird. | The wing flutters and the spring relaxes. |
| `railway` | Track extends ahead of three coupled wheels. | The locomotive clears the signal. |
| `watch` | The train, dial, bezel, hands and centre screw seat in order. | The minute hand makes a turn, the hour hand advances 30°. |

| Loader property | Default | Behaviour |
| --- | --- | --- |
| `value` | `null` | A finite number in [0, max]. Missing, empty or invalid means indeterminate, without a numeric percentage. Set to `null` to return to this mode. |
| `max` | `100` | Any positive finite number. |
| `paused` | `false` | Stops autonomous motion until resumed. Explicit value updates still render. |
| `complete-label` attribute | same as label | Optional visible caption at 100%. |

The accessible progressbar exposes the actual numerical values. Reaching the maximum from below starts a short completion gesture. This does not block your application. Mounting at the maximum displays the resting position. The gallery's timed playback is a separate demonstration, never included in an export.

```js
const meter = document.querySelector('karakuri-loader')
meter.max = files.length
meter.value = 0
for (const file of files) {
  await processFile(file) // provided by your application
  meter.value += 1
}
```

For a long operation, make a pause control available as appropriate. Use a separate status area for a failure or an announcement of completion.

## Switches

| `karakuri-stage` scene | Suggested switch `type` |
| --- | --- |
| `town`, `train`, `mill`, `cuckoo`, `wind`, `port`, `fair` | `rack` |
| `air`, `garden`, `sky` | `walnut` |

Put one switch directly inside the optional stage. Use `checked` to start on and `disabled` to prevent activation. Read or set the corresponding Boolean properties. Like native Boolean attributes, `checked="false"` is still present and therefore on. Remove the attribute to turn it off.

Each user activation updates the value, then emits bubbling, composed `input` and `change` events. Programmatic assignments do not emit either event. Use `change` for state. The control contains a real keyboard-operable button with `role="switch"`. It does not submit a form field on its own.

## Push buttons

`scene="camera"` operates an iris and `scene="letter"` feeds a letter through rollers. Both use an internal native `button type="button"`. Set `disabled` or listen for `click`. There is no automatic submission, camera request or messaging service. The host owns the result of each action.

## Motion model

The gear module is 5.25 logical pixels. Pitch radius is half the product of module and tooth count. The centre spacing equals the sum of pitch radii. Angular velocities of opposing wheels follow the inverse tooth ratio. Moving carriers include the changing centre-line angle. The rack travel is one pitch circumference. Wheel rotation on the railway follows travel divided by radius. The three crank pins share one phase, which holds their separation constant. The hands have a 12:1 angular ratio.

These are illustrated kinematic models for UI feedback. Clearances, forces, wear and manufacturability are outside the model. Some ornamental parts are stationary.

## Development

- `node build.mjs` creates the classic script from `src/` without installing dependencies.
- `node build.mjs --portable` also creates a local asset cache for the gallery's file-based export. This generated file is never loaded on a hosted page.
- `node tools/stage.mjs` builds a separate preview below `preview/products/karakuri-ui/`. No deployment is performed. The preview carries a noindex directive.
- `node --test tests/contract.test.mjs` checks the distribution, material inventory, kinematics and progress inputs.
- Browser checks use Playwright and local Chrome, supplied separately. Once available, run `npm run test:browser`, `node tools/stage.mjs` and `node tests/integration.cjs`. The browser test uses a test clipboard and an isolated local directory. An extracted-download directory can be passed to the integration test.

# Component reference

[Overview](../README.md) · [日本語](../README.ja.md) · [Working example](../examples/connected.html)

## Install

Include `<script src="./karakuri.js" defer></script>` on a browser page. The classic script resolves `assets/` relative to its own URL. Preserve that directory when moving the script to another folder. Use one shared script per page. For a single component, the gallery can generate a complete standalone HTML fragment. CSS, JavaScript and WebP are sufficient. No animation file or remote service is loaded.

On sites with a Content Security Policy that blocks inline JavaScript or data images, choose **Settings and code → Separate files**. Serve the script and assets from an allowed origin. The components use style elements in their shadow roots, which your site's style policy must allow. Hosts that strip script or custom tags cannot use the pasted widget directly. For best results, place the markup in an HTML page, not in a plain text or Markdown field.

For the address bar, use **HTML → Copy preview URL**. The URL encodes the selected finish and optional initial settings. Do not include sensitive information in labels. A URL on `127.0.0.1` or a file URL is local to the current machine. To distribute a working demo, use **Save HTML**.

The gallery exports all 200 designs on a transparent surround by default. Select **With background** to include scenery for a story, the sky or backing plate for a loader, or a pale panel for a plain control. **Settings and code** holds the initial state, label, timing where applicable, delivery format and markup.

[Four seasonal machines, image comparison and range sliders in 0.6.0](seasons.md) · [All 60 additions in 0.5.0, with working examples in English and Japanese](workshop.md)

## Common settings

- Set `theme` on each interactive control or loader. Available values are `gold` (default), `silver`, `copper`, `maple` and `walnut`. An embedded export contains one selected material and scene. For live changes, include the corresponding assets from the complete library.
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
karakuri-slider, karakuri-check { --karakuri-text: #302722; }
```

## Loading scenes

| Scene | Progress | When complete |
| --- | --- | --- |
| `factory` | The trolley moves between shafts. Each press seats another wheel. | The full train spins together. |
| `spring` | The key winds the spring. A crank lifts a bird. | The wing flutters and the spring relaxes. |
| `railway` | Track extends ahead of three coupled wheels. | The locomotive clears the signal. |
| `watch` | The train, dial, bezel, hands and centre screw seat in order. | The minute hand makes a turn, the hour hand advances 30°. |
| `mesh` | Two meshed gears turn at a 3:2 speed ratio. | The input gear finishes its second revolution. |
| `gauge` | A needle sweeps from left to right. | It rests at the last graduation. |
| `planet` | Three moving gears roll around a stationary sun gear. | The carrier stops at its starting orientation. |
| `parade` | Seven cranks lift a row of lanterns in a travelling wave. | The lanterns settle at their respective heights. |
| `postage` | A press seals a letter while its feed is stationary. | A sealed letter leaves the press. |
| `yoke` | A pin in a slot drives a reciprocating crossbar. | The pin completes its circuit. |
| `ferris` | Eight cabins hang from a belt-driven wheel. | All eight cabins are lit. |
| `regatta` | A rod joins two equal cranks and drives a paddle wheel. | The paddle makes a final half turn. |
| `filmstrip` | A pair of reels carries a strip of animal portraits past a window. | The final frame is held in place. |
| `chimes` | A train of five gears rocks three bells in sequence. | The bells settle silently. |
| `freight` | The hoist raises a crate in proportion to the work done. | The crate reaches the upper station. |
| `roastery` | Beans ride a conveyor to a coffee mill. | A cup slides forward. |
| `silkgauge` | Two belts open a pleated cherry blossom fan. | The fan opens fully. |
| `fishdance` | Two offset cranks drive the red and black fish. | A final quarter turn seats them. |
| `watermill` | A wheel rocks a bamboo spout. | The crank stops a quarter turn later. |
| `snowfall` | A train of five gears drives two hares and three crystals. | Light gathers on the crystals. |

| Loader property | Default | Behaviour |
| --- | --- | --- |
| `value` | `null` | A finite number in [0, max]. Missing, empty or invalid means indeterminate, without a numeric percentage. Set to `null` to return to this mode. |
| `max` | `100` | Any positive finite number. |
| `transparent` | `false` | Boolean attribute and property. Omits sky, plate and grain. Text inherits the page color. Restoring the background needs the corresponding assets. |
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

A slide toggle uses `karakuri-switch`. It stays a two-state switch with or without a stage. The other four switch shapes use `karakuri-contact`. Each control contains a native button with `role="switch"` and responds to Space, Enter, pointer and touch.

| Element | Setting | Behaviour |
| --- | --- | --- |
| `karakuri-switch` | `type="rack"` | A gear rolls once along teeth in the lower rim. |
| `karakuri-switch` | `type="walnut"` | A smooth slider. Its appearance follows `theme`, including metal. |
| `karakuri-switch` | `type="signal"` or `type="turn"` | A signal lens or a turning dial moves from left to right. |
| `karakuri-contact` | `scene="lever"`, `rocker`, `rotary` or `pull` | Flip, rock, turn or pull a latching control. |

For a story, put exactly one `karakuri-switch` directly inside a `karakuri-stage`. Apply `theme`, `label`, `checked`, `disabled`, `name` and `value` to the **switch**. Put the scene name on the **stage**.

| `karakuri-stage` scene | Suggested switch type |
| --- | --- |
| `riding`, `bamboo`, `peach`, `coach` | `rack` |
| `turtle`, `bear`, `bloom`, `kettle` | `rack` |
| `race`, `bremen`, `bean`, `frog` | `rack` |
| `cave`, `bridge`, `pegasus`, `solar` | `rack` |
| `town`, `train`, `mill`, `cuckoo`, `wind`, `port`, `fair` | `rack` |
| `air`, `garden`, `sky` | `walnut` |
| `abyss`, `luna`, `ballet`, `airfield`, `belfry`, `water`, `koi`, `matsuri`, `forge`, `acorn` | `rack` |
| `loom`, `bowl`, `grapes`, `singer`, `petal`, `soldier`, `icarus`, `jade` | `rack` |
| `tea`, `cat`, `hats`, `steam`, `treasure`, `ink`, `alpine`, `coffee` | `rack` |
| `north`, `ice`, `roundabout`, `axes`, `blimp`, `woodpecker`, `hoist`, `cinema` | `rack` |

```html
<karakuri-stage scene="bamboo" transparent>
  <karakuri-switch type="rack" label="Moonlight" name="light"
    theme="maple" duration="2400"></karakuri-switch>
</karakuri-stage>
<karakuri-contact scene="rocker" name="sound" label="Sound"></karakuri-contact>
```

Set `checked` to start on. Like other HTML Boolean attributes, `checked="false"` is still present and therefore on. Remove the attribute or set `control.checked = false` to turn it off.

The seasonal stages use the same housing and shaft as the other miniature theatres. Choose `blossom` for the fan, `sukui` for a festival scoop, `sozu` for the bamboo water chime or `snowman` for the travelling winter hoist.

The gallery previews stories with scenery. When exporting, **Transparent** is the default. It excludes the painted background file, vignette and sky effects. The frame, track and mechanism are still part of the control. **With background** includes the painted background. Both keep the same 680:500 stage area so an opening story cannot push neighbouring content around.

In a hand-written stage, `transparent` is a boolean attribute. Its presence enables transparency. Remove it to show the scenery, or assign `stage.transparent = false`. The default for an unmarked stage preserves existing pages. Switching from transparent to painted at runtime requires the full assets directory or an export made with scenery. The minimal transparent export deliberately omits that image. Older inline snippets bundle their own runtime. Re-export them together if a page contains multiple switches.

The horizontal switch accepts `duration` in milliseconds for a full trip. Positive values are rounded and clamped to 100–10000. Other values restore the default. Default travel times are 1350 ms for the 38 stages added in 0.4.0 through 0.6.0, 1180 ms for the 16 earlier [theatre scenes](sources.md), 1060 for Gear Town, 820 for other stories, 640 for the bare gear and 500 for other bare switches. A mid-travel reversal starts at the current position and takes less time. A duration change applies to the next movement. Reduced motion takes priority. In the [puppet theatre](../examples/theatre.html), slow down a story and switch between **Transparent** and **Scenery**. An explicit background choice carries over to **Use this switch** and its HTML export.

## Push buttons

`karakuri-button` uses a native `button type="button"`. Set `disabled` or listen for `click`. Choose `scene="press"` for a plunger, `windup` for a pair of gears, `camera` for an iris or `letter` for envelope rollers. Other scenes include `seal` for a wax stamp, `call` for a silent service bell, `turbine` for a rotor, `explore` for a telescope, `rewind` for a clock and `light` for a lantern. Use `gift` to open a basket, `imprint` to stamp a butterfly, `pounce` to bat a yarn ball, `sunrise` to part the clouds, `screening` to turn film reels or `liftbox` to hoist a crate. The seasonal buttons are `flourish` for a silk fan, `jump` for a goldfish, `dewdrop` for a bamboo spout, and `bound` for a porcelain hare. There is no automatic form submission, camera request or messaging service. Connect real actions and report their results in the host page.

## Form fields

Use distinct `name` attributes if you need form values. The following fields use `ElementInternals.setFormValue` in supporting browsers. A disabled field or one inside a disabled fieldset is omitted. A native form reset restores the initial checked state or numeric value. The fields do not implement built-in required-field validation. Apply project-specific validation to the resulting values.

| Element | Available designs | Data and controls |
| --- | --- | --- |
| `karakuri-switch`, `karakuri-contact` | See above | A checked switch submits the supplied string `value` or `on`. Unchecked switches are omitted. |
| `karakuri-check` | `bolt`, `flag`, `shutters`, `semaphore`, `clasp`, `porthole` | Boolean `checked`. Same submission rules as a switch. Space toggles the native checkbox. |
| `karakuri-choice` | `bank`, `selector`, `signalbox`, `belt`, `compass`, `pistons` | Three radios. Set three short labels with `options="Low\|Mid\|High"`. Numeric `value` is 0, 1 or 2, default 0. Arrow keys change selection. |
| `karakuri-slider` | `fader`, `dial`, `aperture`, `jack`, `crank`, `telescope` | Native range with numeric `min`, `max`, `step` and `value`. Use arrows, Home or End. The dial also accepts a circular drag. |
| `karakuri-compare` | `alloy`, `foliage`, `enamel`, `nocturne` | Native range. Two named image slots, `before` and `after`. The divider starts in the middle. |
| `karakuri-range` | `calipers`, `bobbin`, `brackets`, `thermoscale` | Two native ranges. Numeric lower `value` and upper `end`, both inclusive. |
| `karakuri-stepper` | `drum`, `vernier`, `maltese`, `abacus`, `ratchet`, `stack` | Two native buttons, one step per press. Same numeric attributes as the slider. |
| `karakuri-rating` | `wheels`, `gems`, `filament`, `rosette`, `stars`, `pearls` | Five radios. Integer scores 1–5. A zero value means unrated and is omitted. |

Slider and stepper default to a range of 0 to 100 with step 1 and start at the minimum. A nonpositive step becomes 1. If the maximum is missing or no greater than the minimum, the range spans 100 units. Values snap to the step grid starting at the minimum and stop at the last valid step. Use finite numbers that fit the visible counter. Prefer short labels, especially inside compact controls.

```html
<form id="settings">
  <karakuri-contact name="light" scene="lever" label="Light" checked></karakuri-contact>
  <karakuri-choice name="mode" scene="bank" options="Low|Mid|High"
    label="Power" value="1"></karakuri-choice>
  <karakuri-slider name="level" scene="dial" min="0" max="1"
    step="0.05" value="0.4" label="Level"></karakuri-slider>
  <button type="reset">Reset</button>
</form>
<script>
  const panel = document.querySelector('#settings')
  panel.addEventListener('change', () => {
    console.log(Object.fromEntries(new FormData(panel)))
  })
</script>
```

The aperture slider moves the eight leaves of a camera iris. The scissor lift keeps its two crossed arms at a fixed length. For a stepper, `maltese` turns a six-slot Geneva wheel one stop per step, and `abacus` groups hundreds, tens and units from top to bottom. The beads are shown for integers from 0 through 999. Other values use the numeric display alone.

The disclosure designs `scrollwork` and `doors` unroll a sheet and open two doors respectively. Like `lock` and `hinge`, both use the host's own text or HTML as panel content.

### Image comparison and range sliders

See [the seasonal examples](seasons.md) for complete markup.

- For comparison, `value` controls how much of the left (`before`) image is visible. The default scale is 0 to 100. Use `slot="before"` and `slot="after"` on two images of the same subject. Provide meaningful alt text. The built-in artwork is used when the corresponding slot is empty. The images are centred and cropped to fill the frame. To show the whole image set `--karakuri-fit: contain` on the element.
- On a range, defaults are `value=min` and `end=max` rounded to the step grid. Set `min`, `max` and `step` as on a slider. The upper lane controls the lower limit. The lower lane controls the upper limit. A handle stops at its neighbour. Tab cycles through the two independent inputs. Use `low-label` and `high-label` to customise their accessible names in addition to the shared `label`.
- Both controls emit bubbling `input` and `change` events. Give a range a `name` and read both form values in order with `new FormData(form).getAll(name)`. A disabled range submits neither value. Reset restores both initial attributes.

## Instruments and pickers

Use a meter or counter when the host page owns the reading. Both are read-only, stay out of form submission and accept a numeric `value`. They need no timer. For a live preview, link an input to a gauge.

```html
<label>Water level <input id="level" type="range" value="38"></label>
<karakuri-meter id="tank" scene="column" label="Water level" value="38"></karakuri-meter>
<script>
  const tank = document.getElementById('tank')
  document.getElementById('level').addEventListener('input', event => {
    tank.value = event.target.valueAsNumber
  })
</script>
```

| Element | Scene IDs | How to use it |
| --- | --- | --- |
| `karakuri-meter` | `boiler`, `fulcrum`, `column`, `altitude`, `pulley` | Set `min`, `max` and `step` to match the scale. The default range is 0–100. |
| `karakuri-counter` | `miles`, `flaps`, `punch`, `needles`, `studs` | Supply a whole number between 0 and 99999. |
| `karakuri-playback` | `reels`, `record`, `cylinder`, `flywheel`, `metronome` | Read `checked` on `change`. The switch is silent. Connect your own media and reset the state if playback stops. |
| `karakuri-select` | `telegraph`, `shuttle`, `sign`, `junction`, `liftgate` | Separate short labels with `\|` in `options`. The value is a zero-based index. |
| `karakuri-search` | `keys`, `loupe`, `radar`, `typebar` | Read the string on `input`. Pressing Enter outside IME composition emits `search`. The component makes no requests. |
| `karakuri-color` | `prism`, `bulb`, `vial`, `kaleido` | Choose a color with the system picker. Use an HTML color such as `#dc663b`. |
| `karakuri-date` | `calendar`, `stampdate`, `weekday`, `months` | ISO date, for example `2027-01-15`. |
| `karakuri-time` | `regulator`, `fliptime`, `dayarc`, `timebars` | Local time, for example `10:08`. |

The date and time fields use the device’s native input. The displayed order and picker controls depend on the browser and locale. Set `min`, `max` and `step` on the element for native range and step constraints. The gallery leaves search text out of exported snippets and shareable settings. When using the component in your own form, omit `name` if the input should stay out of form submissions.

```html
<karakuri-select name="speed" scene="telegraph" label="Speed"
  options="Slow|Cruise|Full" value="1"></karakuri-select>
<karakuri-date name="day" scene="calendar" label="Departure"></karakuri-date>
<karakuri-search id="lookup" scene="loupe" label="Find a ship"></karakuri-search>
<output id="query"></output>
<script>
  document.getElementById('lookup').addEventListener('search', event => {
    document.getElementById('query').textContent = event.target.value
  })
</script>
```

## Navigation and details

| Element | Available designs | Settings |
| --- | --- | --- |
| `karakuri-tabs` | `rail`, `keybank`, `gantry`, `folders` | Three labels in `options`, three named slots. `value` is 0–2, default 0. Left and Right wrap, Home and End select the first and last tab. |
| `karakuri-pager` | `roller`, `folio`, `splice`, `waypoint` | Current page `value` starts at 1. Set `max` for the number of pages (default 5, at most 9999). Listen for `change` to update your own content. Set `lang="ja"` on the page or an ancestor for Japanese navigation labels. |
| `karakuri-disclosure` | `lock`, `hinge`, `scrollwork`, `doors`, `fan`, `drawer` | Boolean `open`, default closed. Put your content inside the element. The toggle button exposes `aria-expanded`. |

```html
<karakuri-tabs scene="rail" label="Instructions" options="Cut|Fit|Test">
  <div slot="panel-0">Cut out the two wheels.</div>
  <div slot="panel-1">Fit the wheels to their shafts.</div>
  <div slot="panel-2">Turn one wheel by hand.</div>
</karakuri-tabs>
<karakuri-pager scene="roller" label="Page" max="8" value="2"></karakuri-pager>
<karakuri-disclosure scene="lock" label="How it works">
  The wheels turn in opposite directions.
</karakuri-disclosure>
```

These three controls do not submit form values. A disclosure covers one independent section. Coordinate several disclosures yourself for an exclusive accordion.

## Events and state

- Watch `input` during a continuous adjustment and `change` when the visitor commits a value. Switches, checkboxes, choices, steppers, ratings, tabs and pagers emit both on a user change. Read `event.target.checked` for binary controls and `event.target.value` for numeric controls.
- A disclosure emits `toggle` and exposes `event.target.open`. A push button exposes `click`. Loader values are owned by the host.
- Custom state events bubble across the shadow boundary. Programmatic state assignments update the view without emitting input or change events.
- For script loaded with `defer`, use `await customElements.whenDefined('karakuri-switch')` before reading initial properties in an early inline script. For keyboard users, keep focus visible and provide descriptive, stable labels.

## Motion model

The gear module is 5.25 logical pixels. Pitch radius is half the product of module and tooth count. The centre spacing equals the sum of pitch radii. Angular velocities of opposing wheels follow the inverse tooth ratio. Moving carriers include the changing centre-line angle. The rack travel is one pitch circumference. Wheel rotation on the railway follows travel divided by radius. The three crank pins share one phase, which holds their separation constant. The hands have a 12:1 angular ratio.

In the puppet theatres, a moving pin turns a rocker through a connecting rod of fixed length. Each pose is the intersection of two circles. In Urashima Taro the turtle's foreflipper, the fish's tail and the coral levers pivot on separate arbors. In Little Red Riding Hood, the shoes swing in opposite phases and the wolf turns its head as it rises. The openwork rods on nine stages join three crank pins. Their rotation follows the same switch travel in both directions.

These are illustrated kinematic models for UI feedback. Clearances, forces, wear and manufacturability are outside the model. Some ornamental parts are stationary.

## Development

- `node tools/serve.mjs` starts a loopback-only server on an available port. The optional first argument specifies a port.

- `node build.mjs` creates the classic script from `src/` without installing dependencies.
- `node build.mjs --portable` also creates a local asset cache for the gallery's file-based export. This generated file is never loaded on a hosted page.
- `node tools/onefile.mjs` builds the full offline gallery and both examples into `preview/Karakuri-UI.html`. `npm run test:onefile` checks that it can run by itself after renaming. The bundled gallery is for browsing. Embed just the exported component on your website.
- `node tools/studio.mjs` creates `preview/Karakuri-Studio.html`, a frame-by-frame inspector for all 64 stage switches. Pass `?scene=tea&lang=en` to choose the first scene and language. Run `npm run test:studio` for offline playback and keyboard tests.
- `node tools/stage.mjs` builds a separate preview below `preview/products/karakuri-ui/`. No deployment is performed. The preview carries a noindex directive.
- `node --test tests/contract.test.mjs` checks the distribution, material inventory, kinematics and progress inputs.
- `node tests/transparency.cjs` checks the export choices and the 64 animated stages with and without scenery, including offline embeds. It is included in `npm run test:browser`.
- `node tests/photos.cjs` checks that gallery photos remain local, survive invalid replacements and are released on reset.
- `node tests/seasons.cjs` exercises both handles, the image slots, preview links, mobile touch, keyboard navigation, decimal bounds and form reset.
- `node tests/fields.cjs` checks 36 instruments and fields, form behaviour, reduced motion and keyboard operation. `node tests/standalone.cjs` tests the 1,000 combinations of design and finish in standalone HTML.
- Browser checks use Playwright and local Chrome, supplied separately. Once available, run `npm run test:browser`, `node tools/stage.mjs` and `node tests/integration.cjs`. The browser test uses a test clipboard and an isolated local directory. Set `KARAKURI_PREVIEW` to the extracted project root for an independent check. To recheck the component downloads, pass the temporary directory printed by the browser suite as the first argument to `node tests/integration.cjs`.

# Contributing to Karakuri UI

A visitor should be able to identify the action, see the resulting state and operate the component without watching the animation. Keep the mechanism readable in a small space.

## Local workflow

- Use Node 20 or later. Run `node tools/serve.mjs` and open the loopback address it prints.
- Edit the source in `src/`. Use `node build.mjs --portable` to refresh the distributed script and local gallery cache. Commit `karakuri.js` with the source. The portable cache is generated locally.
- For a design, add a unique gallery ID, Japanese and English labels in `gallery/catalog.js`, its asset mapping and its HTML export. Add a reference entry and TypeScript declarations where appropriate.
- Run `npm test`. Update catalogue totals and tests if adding a design. For the optional browser suite, make Playwright available to Node and install a compatible browser separately. Run `npm run test:browser`. The default channel is Chrome. Set `BROWSER_CHANNEL=msedge` for Edge. Run `npm run test:embed` to test every design and finish as an independent offline HTML document at 320 px with no image or script requests.
- Check a clean copy with `node tools/stage.mjs`. The preview is written to `preview/products/karakuri-ui/`. No site is published.

## What to check

1. Try both directions and reverse midway. On a horizontal switch the thumb always traverses the track, and attached scenery comes from the housing. No delayed movement after arrival.
2. Let a moving part do a visible job, such as opening petals or working a hinged fin. Check that the hinges line up on both dark and light pages with the scenery switched off. Verify gear pitch and direction, joints, stops and clearances at intermediate positions. Mark purely illustrative connections as such. The illustrations are not fabrication drawings.
3. Test all five finishes and both languages. Check 320 px and desktop layouts, a narrow host grid, touch, keyboard, focus, disabled states, reduced motion and form reset where applicable.
4. Check a pasted component and an extracted ZIP without the gallery. Keep the MIT notice intact. Avoid external requests from exported controls.
5. Include the affected component, browser, reproduction steps and before/after captures in a change proposal. Keep credentials, personal files and user data out of reports and demos.

Submit only code and artwork you are entitled to contribute under the [MIT License](LICENSE). Document artwork origins and any separate notices in [credits](docs/credits.md).

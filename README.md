# The Weather Is Under Contract

[Play the effects booth](https://rstevens-dev.github.io/RollForComp/docs/). Patch fog, wind, rain, and confetti into a six-cue Wonderland World show. Roll the d20 to fire the rig, then watch the effects play out onstage. Using the same line twice builds heat, and rain or paper can still be on the deck for the next cue. Late in the show you can change the finale. Watch the cue replay or start over with the same rolls and a different plan.

This is a static, single-show prototype. The booth has no accounts or server. A refresh starts a new show and does not touch an Exception Desk save.

## Previous games

- [The Exception Desk](https://rstevens-dev.github.io/RollForComp/docs/exception-desk.html) stays on the same origin and uses the same browser save as before.
- [The Wrong Parade](https://rstevens-dev.github.io/RollForComp/docs/exception-desk.html?shift=parade) remains playable with its separate save. The old `?shift=parade` URL forwards here.
- The [Exception Desk audit](design/exception-desk-first-audit.md) and [park-worker playtest guide](design/exception-desk-playtest.md) describe the original game.

## Run locally and deploy

```sh
npm test
python3 -m http.server 4173 --directory docs
```

Open `http://localhost:4173`. The same relative assets work at a GitHub Pages project subpath or under the static-assets Wrangler configuration. The main entry point is `docs/index.html`; the bureau game starts at `docs/exception-desk.html`. Changes to weather cues and rolls are in `docs/weather/engine.mjs`. The legacy case catalogs remain under `docs/catalog/`; keep old IDs and catalog versions available for in-progress saves.

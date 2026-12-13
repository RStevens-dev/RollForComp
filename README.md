# One Last Ride

[Play today’s puzzle](https://rstevens-dev.github.io/RollForComp/docs/). A short, shared daily route puzzle for Wonderland World. Each ticket resets at 00:00 UTC, and progress is local to the current browser.

## Previous games

- [Original One Last Ride](https://rstevens-dev.github.io/RollForComp/docs/classic-ride.html), with its original dates and browser saves.
- [The Weather Is Under Contract](https://rstevens-dev.github.io/RollForComp/docs/weather-booth.html)
- [The Exception Desk](https://rstevens-dev.github.io/RollForComp/docs/exception-desk.html), with existing browser saves unchanged.
- [The Wrong Parade](https://rstevens-dev.github.io/RollForComp/docs/exception-desk.html?shift=parade). Old parade deep links still work.

## Run and test

```sh
npm test
python3 -m http.server 4173 --directory docs
```

This static site works on GitHub Pages under the existing RollForComp project path. Current puzzles use `docs/night/play.mjs`; the original puzzle and saves remain on their own entry point.

# One Last Ride

[Play today’s puzzle](https://rstevens-dev.github.io/RollForComp/docs/). You have 45 in-game minutes before EverAfter Kingdom closes. Walk the map, ride a coaster, and get your bag back. A churro is optional. There are no dice or real-time timers.

- Ride queues accept anyone who arrives before 9:00 PM, even if the ride finishes after close.
- The Churro Cart closes at park close. Lost & Found has its own posted final pickup cutoff and stops sending search crews at park close.
- The same dated puzzle is available to everyone. A new one opens at 00:00 UTC. Routes save locally, and changes can be undone.

## Previous games

- [The Weather Is Under Contract](https://rstevens-dev.github.io/RollForComp/docs/weather-booth.html)
- [The Exception Desk](https://rstevens-dev.github.io/RollForComp/docs/exception-desk.html), with existing browser saves unchanged.
- [The Wrong Parade](https://rstevens-dev.github.io/RollForComp/docs/exception-desk.html?shift=parade). Old parade deep links still work.

## Run and test

```sh
npm test
python3 -m http.server 4173 --directory docs
```

This static site works on GitHub Pages under the existing RollForComp project path. Daily generation, timing rules, and saved-route validation live in `docs/ride/engine.mjs`.

# RollForComp

Work Guest Relations at Wonderland World, home to EverAfter Kingdom and Backlot Studio. Read the complaint, check what the resort promised, choose a reply, and roll a d20 when the outcome is uncertain.

**First playable build:** June’s welcome email, a shuttle training case, a ten-email pilot shift, and three conditional follow-ups. There is no case editor, account system, server, or real email integration.

## Run locally

With Node.js 22 or later, run `npm test`. Serve `docs/` with a static web server and open its local address, for example:

```sh
python3 -m http.server 4173 --directory docs
```

## Deployment

For GitHub Pages, choose **Settings → Pages → Deploy from a branch → main → /docs**. The game uses relative URLs so it works at a project subpath. Cloudflare Workers has a separate static-assets Wrangler configuration; it is not needed for GitHub Pages. No Cloudflare service or database needs to be provisioned for the public game.

## Case catalog

The `wonderland-v7` catalog builds on the v5 rebalance of the original v4 case bank. The bank combines the earlier cases with the three files in `docs/catalog/bank-v4/`: General, Tier 2, and Executive Support. There are 350 opening tickets: 150 General (Probation and Tier 1), 100 Tier 2, and 100 Executive Support. Training, Staff Mail, follow-ups, and the special early-exit email do not count toward 350.

Use a stable ID for each email. Give each reply its own draft, tie any evidence gate to an actual record ID, and write success, partial, and setback outcomes for rollable replies. Mark genuinely absurd openers with `wild: true`. A follow-up is a playable email marked `callback: true`; the specific reply and outcome that schedules it lists its ID under `follow`. Follow-ups cannot jump to a higher rank.

Run `npm test` after a content edit or `npm run catalog:stats` for a count by queue. Tests check all three bank counts, the 10% wild and 25% linked minimums, reachability of follow-ups, and each reply path. The game prefers new opening tickets over ones already filed in a prior shift, while still serving eligible callbacks. Saves stay in the browser. Keep previously published catalogs available so an old shift can finish without resetting.

Future case editing can use the same schema to create and validate an export. The public game only needs approved catalog files.

## Playtest update

The original 22 Probation cases and optional staff emails remain in the game. Staff mail never spends a turn. The shuttle, Duke, and animatronic cases use written drafts and alternate wording unlocked by specific evidence. The animatronic callbacks retain the exact prior reply. Guest email remains text-only.

Existing v1 through v6 shifts still load their original catalogs and use their original rules. When those shifts finish, the next shift starts with the v7 catalog. Help includes save export/import and optional sound. Sent moments can be copied or saved as an image without sharing player progress or identity. The game still uses no editor or server.


## Support ranks

Start on **Probation** and earn **Tier 1**, **Tier 2**, then **Executive Support**. A full shift with at least 75% overall and 75% for judgment earns one promotion. A shift that ends early does not promote or demote you. Your Performance review tells you what rank your next shift will use.

Higher ranks add their own cases without dropping the earlier queues. Each promoted shift opens with two emails from its own rank and one from a lower rank. The rest can mix eligible cases and delayed callbacks. Rank requirements are gameplay rules, not access controls: all fictional cases are public static assets.


## Starting and ending a shift

Use **Start shift** in the top bar. **End shift** asks for confirmation during a full shift. Leaving by choice ends the shift, keeps the partial review, and drops one rank, with Probation as the floor. The next shift opens with a special People Ops error email before normal mail arrives. An automatic stop after three warnings is not a voluntary exit and does not demote you.


## Reply rolls and refunds

Most replies now use the d20. For a straightforward verified action, the roll measures follow-through: a correction or handoff can be logged while the complaint remains open. Required verification and selected policy actions still file without a roll.

When a refund is verified, you can pay it in full, short the tax, or deny it. The full refund goes through on every roll; Finance can still mark it against your review. The other choices risk a dispute and hurt judgment. The company tracks retained money off the books, and taking those shortcuts can unlock a cursed cosmetic dice finish. Dice finishes share the same odds.


## Checking records

The Send button never requires a record check. Checking the records lets you see whether they back your draft or contradict it, and allows June’s help. V7 applies a hidden signed modifier on ordinary rolls; the reader shows the actual records and outcome, never the number. Sending unchecked raises the target by up to 3. Success earns a June call; a miss loses judgment and adds a warning, or two for an unchecked natural 1. Three warnings end a shift. A natural 20 cannot undo an expired offer or complete a still-unverified handoff.

### Play The Wrong Parade

Open **Help and settings → Play The Wrong Parade**, or visit [the assignment directly](https://rstevens-dev.github.io/RollForComp/docs/?shift=parade). It’s a separate ten-email shift about two parks trying to put one animatronic king on the right stage. Every clue is in the email itself, with no records to open. The sponsor writes back about your photo call mid-shift, and the final email picks up both that thread and what you wrote about Gus. Replay it to try a different reply; the career save, rank, and dice aren’t affected.


### Career pacing

The first full shift, **The Rain Check**, starts with a parade you have to move or cancel. The second, **The Morning After**, opens with a response to what you wrote. The rest of the career draws a mix of related and standalone emails from the same 350 openings and 132 playable follow-ups. Clues are in the email itself. Pick a reply and roll; a few replies deliberately go off script, with no separate step for looking up records.

Active shifts keep their original mail and rules. The new format starts with the next shift without clearing rank, saved progress, or earned dice. To try the new opening without touching an existing career, open the game in a private window.

### The Exception Desk

You're an outside contractor authorized to settle the cases Wonderland World's own teams couldn't. Each ordinary case shows how it got to your desk. The rare direct emails are exceptions to that rule, not a second inbox. Promotions grant you a broader remit: from resolving one team's exception to speaking for both parks.

The opening shifts, **The Rain Check** and **The Morning After**, are still connected. New scenarios in both parks add distinct department voices, six playable follow-ups, and calls where taking a chance is worth it. Existing active shifts keep their original edition and rank.

See the [park-worker playtest guide](design/exception-desk-playtest.md) for the uncoached test script.

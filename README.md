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

`docs/catalog/wonderland-v1.json` is the playable, versioned catalog. Keep IDs stable, verify all required record references, include outcomes for every rollable reply, and point callbacks to authored follow-up cases. The pure engine in `docs/engine.mjs` validates the catalog and controls eligibility, rolls, scores, and queue rules. The interface reads the catalog rather than embedding case content. Player progress lives on this browser and origin. Keep published catalog versions available when introducing a new one; v1 refuses to overwrite an unsupported or unreadable save.

Future case editing can use the same schema to create and validate an export. The public game only needs approved catalog files.

## Playtest update

New shifts use the v2 storytelling catalog: 22 opening cases, five follow-up cases, and three optional staff emails that never spend a turn. The shuttle, Duke, and animatronic cases use written drafts and alternate wording unlocked by specific evidence. The animatronic callbacks retain the exact prior reply. Guest email remains text-only.

Existing v1 shifts still load the original catalog and use their original roll rules. When those shifts finish, the next shift starts with the new catalog. Help includes save export/import and optional sound. Sent moments can be copied or saved as an image without sharing player progress or identity. The game still uses no editor or server.

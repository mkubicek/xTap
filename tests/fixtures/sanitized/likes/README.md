# likes

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `Likes`, instructions at `data.user.result.timeline.timeline.instructions`.

- Note tweet over 280 characters, with line breaks, preferred over the shortened `legacy.full_text`
- Retweet of a note tweet, text taken from the note on the original

## Invariants

- Produces exactly 2 tweets, matching `expected.jsonl`
- Neither `text` value contains the `…` that ends the shortened legacy text

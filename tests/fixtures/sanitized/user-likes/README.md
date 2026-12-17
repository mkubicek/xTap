# user-likes

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `UserLikes`, instructions at `data.user.result.timeline.timeline.instructions`.

- `TweetWithVisibilityResults` wrapper with limited actions
- `TweetWithVisibilityResults` wrapper with an interstitial

## Invariants

- Produces exactly 2 tweets, matching `expected.jsonl`
- Wrapper text and limits do not leak into the normalized rows

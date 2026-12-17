# user-tweets

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `UserTweets`, instructions at `data.user.result.timeline.timeline.instructions`.

- Pinned tweet delivered through `TimelinePinEntry.entry` rather than `entries[]`
- Instruction without entries (`TimelineClearCache`)
- `TimelineUser` module items skipped

## Invariants

- Produces exactly 2 tweets, matching `expected.jsonl`
- The suggested user in the who-to-follow module produces no row

# list-latest-tweets

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `ListLatestTweetsTimeline`, instructions at `data.list.tweets_timeline.timeline.instructions`.

- Self-thread in a list conversation module
- Tweet that is both a reply and a quote
- Quoted tweet inside a module, with its own media

## Invariants

- Produces exactly 3 tweets, matching `expected.jsonl`
- The quoted photo belongs to the quoted row only

# bookmarks

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `Bookmarks`, instructions at `data.bookmark_timeline_v2.timeline.instructions`.

- Quoted tweet wrapped in `TweetWithVisibilityResults`
- Quoted tweet replaced by a `TweetTombstone`

## Invariants

- Produces exactly 3 tweets, matching `expected.jsonl`
- The tombstoned quote keeps its ID in `quoted_tweet_id` but produces no row

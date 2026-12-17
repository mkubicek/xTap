# home-latest-timeline

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `HomeLatestTimeline`, instructions at `data.home.home_timeline_urt.instructions`.

- Hashtag, mention, URL and photo (with alt text) extraction
- Retweet text restored from the original instead of the shortened `RT @` form
- Quoted tweet carried only by the retweeted original
- Missing view count normalized to `null`
- Top and bottom cursors skipped

## Invariants

- Produces exactly 3 tweets, matching `expected.jsonl`
- The retweeted original is referenced by `retweeted_tweet_id` but not emitted as its own row

# community-tweets

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `CommunityTweetsTimeline`, instructions at `data.communityResults.result.ranked_community_timeline.timeline.instructions`.

- Pinned community tweet
- Zero metrics kept as `0`, missing view count as `null`
- Author with zero followers kept as `0`

## Invariants

- Produces exactly 2 tweets, matching `expected.jsonl`
- Zero and missing values stay distinguishable

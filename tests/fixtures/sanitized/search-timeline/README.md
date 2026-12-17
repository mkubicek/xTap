# search-timeline

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `SearchTimeline`, instructions at `data.search_by_raw_query.search_timeline.timeline.instructions`.

- People module skipped
- Multiple hashtags and a URL
- Non-ASCII text (Japanese, emoji, accents, curly quotes) and a non-English `lang`
- Cursors delivered through `TimelineReplaceEntry.entry`

## Invariants

- Produces exactly 2 tweets, matching `expected.jsonl`
- Replaced cursors produce no rows

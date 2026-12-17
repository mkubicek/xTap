# bookmark-folder-timeline

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `BookmarkFolderTimeline`, instructions at `data.bookmark_collection_timeline.timeline.instructions`.

- `exclusivityInfo` mapped to `is_subscriber_only`
- Article stub without `content_state.blocks` skipped among regular tweets

## Invariants

- Produces exactly 2 tweets, matching `expected.jsonl`
- The article stub produces no row, so a later full payload is not deduplicated away

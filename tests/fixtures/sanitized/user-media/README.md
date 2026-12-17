# user-media

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `UserMedia`, instructions at `data.user.result.timeline.timeline.instructions`.

- `VerticalGrid` module
- `TimelineAddToModule.moduleItems[]` appended to an existing grid
- Multiple photos, alt text present and absent
- Video: highest-bitrate MP4 chosen from unordered variants, HLS ignored, duration kept
- Animated GIF: MP4 URL, no `duration_ms`

## Invariants

- Produces exactly 3 tweets, matching `expected.jsonl`
- The video and GIF tweets exist only in `moduleItems[]`

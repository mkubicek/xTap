# tweet-result-article

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `TweetResultByRestId`, a single tweet at `data.tweetResult.result` (no instructions array).

- Full article body from `content_state.blocks`
- Every block type the parser renders: three heading levels, ordered and unordered items, block quote, paragraph
- Image block resolved through `entityMap` and `media_entities` to a local path
- Atomic block without media (divider) omitted from the rendered text

## Invariants

- Produces exactly 1 tweet, matching `expected.jsonl`
- `text` equals `article.text`, not the t.co link in `legacy.full_text`
- `article.blocks` is preserved verbatim

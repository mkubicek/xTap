# Fixture Pack Conventions

## Directory layout

```
tests/fixtures/
  private-raw/           ← gitignored, local-only raw captures
  sanitized/             ← committed packs: anonymized captures and synthetic packs
    <scenario>/
      manifest.json      ← scenario metadata
      fixture.json       ← sanitized GraphQL response
      expected.jsonl     ← golden parser output (one tweet per line)
      README.md          ← scenario description
  tools/
    sanitize.mjs         ← raw → sanitized anonymization tool
```

## Fixture pack contents

### manifest.json

```json
{
  "scenario": "timeline-basic",
  "endpoint": "HomeTimeline",
  "description": "...",
  "files": {
    "fixture": "fixture.json",
    "expected": "expected.jsonl"
  },
  "tweet_count": 46,
  "remap_stats": { "tweet_ids": 166, "...": 0 },
  "notes": "..."
}
```

- `scenario` must match the directory name.
- `tweet_count` must equal the number of rows in `expected.jsonl`. The E2E
  harness waits for that many rows and slices its output by it.
- Provenance is mandatory: `remap_stats` (written by `sanitize.mjs`) marks an
  anonymized capture, `"provenance": "synthetic"` marks a hand-authored pack.

### fixture.json

The sanitized GraphQL response, ready to be fed to `extractTweets(endpoint, data)`.
Contains the `data` field from the raw response (the GraphQL payload, not the envelope).

### expected.jsonl

One normalized tweet object per line, in the order `extractTweets` returns them.
This is the golden output — tests compare parser output against this file.
Both harnesses ignore `captured_at`, so it can be omitted.

Tweet IDs in `expected.jsonl` must be unique within a pack and across all packs.
The E2E harness runs every pack through one service worker and one daemon, and
both drop IDs they have already seen.

## Coverage rules

**Every endpoint the parser names needs a pack.** That means each key of
`INSTRUCTION_PATHS` in `lib/tweet-parser.js`, plus endpoints with their own
branch such as `TweetResultByRestId`. `tests/parser-golden.test.mjs` reads the
exported SUPPORTED_ENDPOINTS list and fails when one has no pack. It also checks that
each fixture has an instructions array at the endpoint's named path, because the
parser's recursive fallback would otherwise hide a broken path.

**Every parser regression fix starts with a fixture that reproduces it.** Follow these steps before changing the parser.

1. Add a pack, or extend a synthetic one, containing the response shape that
   breaks. Prefer a sanitized capture of the real failure. Use a synthetic pack
   when no capture exists or it cannot be shared.
2. Write `expected.jsonl` as the *correct* output. `sanitize.mjs` records
   whatever the parser currently returns, so correct its output by hand if you
   run it before the fix.
3. Run `node --test tests/parser-golden.test.mjs` and confirm the pack fails for
   the reason you expect.
4. Fix the parser and re-run until green. Commit the pack together with the fix.

## Anonymization rules

The sanitization tool replaces **all prose and identifiers**, not just handles.

| Category | Transformation |
|----------|---------------|
| Tweet IDs | Deterministic hash remap (19-digit decimal) |
| User IDs | Deterministic hash remap (12-digit decimal) |
| Screen names | `user_<hash>` |
| Display names | `User <hash>` |
| Tweet text (`full_text`, note_tweet `text`) | Replaced with deterministic synthetic prose |
| User bios / descriptions | Replaced with synthetic prose |
| Card titles, descriptions, alt text | Replaced with synthetic prose |
| Article titles, preview_text | Replaced with synthetic prose |
| Affiliate / business-label org names | `Organization <hash>` |
| Cashtag company names | `Company <hash>` |
| All pbs.twimg.com / video.twimg.com URLs | `*/sanitized/<hash>.*` |
| t.co URLs | `https://t.co/SAN_<hash>` |
| Expanded URLs | `https://example.com/sanitized/<hash>` |
| twitter.com / x.com handle URLs | Handles remapped in-place |
| Birdwatch destination URLs | Redacted |
| Feedback action URLs, prompts | Redacted |
| controllerData, action_metadata | Redacted |
| Base64 node IDs | `SANITIZED_<hash>` |

Transformations are **deterministic** — the same raw input always produces the
same sanitized output. This preserves internal consistency: reply chains, quote
references, conversation threads, and author linkage all remain valid.

Fields preserved as-is: metrics, timestamps, hashtag **text** (not user PII),
language codes, cursor values, structural type annotations, entity indices,
media dimensions, platform `source` attribution.

## Adding a new fixture pack

1. Capture a raw response and place it in `private-raw/`
2. Run: `node tests/fixtures/tools/sanitize.mjs private-raw/<file>.json <scenario>`
3. Review the sanitized output for any remaining PII
4. Commit the sanitized pack under `sanitized/<scenario>/`

## Hand-authored synthetic packs

Synthetic packs cover endpoints and shapes that have no shareable capture. They
live under `sanitized/` so both harnesses discover them, but they never came
from X. They pin the expected behavior of the parser for these examples. When a sanitized capture becomes available for the same endpoint, add it
alongside the synthetic pack.

- Set `"provenance": "synthetic"` in `manifest.json`, omit `remap_stats`, and
  state the provenance at the top of the pack's `README.md`.
- Invent everything. Never start from a real response, even a redacted one.
- Tweet, article and media IDs: 19 digits, `9900000000000PPNNNN`, where `PP` is
  the pack number and `NNNN` the item. These exceed the signed 64-bit maximum,
  so they cannot be real IDs. Pack numbers 01–13 are taken.
- User IDs: `9900000000NN`. Handles: `synthetic_user_<name>`, which is longer
  than X's 15-character limit and so cannot belong to a real account.
- Text says it is synthetic. Links use `example.com` and `https://t.co/SYN…`;
  media uses `https://pbs.twimg.com/synthetic/…` or
  `https://video.twimg.com/synthetic/…`.
- Keep only the fields the parser reads plus the surrounding timeline structure.
- Write `expected.jsonl` from the values you authored, not from parser output.
- Each pack that emits tweets makes the E2E run wait for one more extension
  flush, so cover several shapes in one pack instead of adding near-duplicates.

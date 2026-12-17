# tweet-detail

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `TweetDetail`, instructions at `data.threaded_conversation_with_injections_v2.instructions`.

- `TweetTombstone` parent skipped while its ID survives in `in_reply_to` and `conversation_id`
- `TimelineTweet` whose `tweet_results.result` is missing
- Focal tweet with an inline quoted tweet
- Two-level reply chain inside a conversation thread module
- Show-more cursor inside a module

## Invariants

- Produces exactly 4 tweets, matching `expected.jsonl`
- The focal tweet and both replies share the tombstoned root as `conversation_id`
- Neither unavailable tweet produces a row

# user-tweets-and-replies

**Provenance: synthetic.** Hand-authored for this repository. Not captured from
X and not produced by `sanitize.mjs`; every ID, handle, name, text and URL is
invented. It pins parser behavior for the shapes below and is not evidence of
what X currently sends.

## What it covers

Endpoint `UserTweetsAndReplies`, instructions at `data.user.result.timeline.timeline.instructions`.

- Conversation module with a root and its reply
- `in_reply_to` and `conversation_id` linkage inside a module
- Reply whose parent and conversation root are not in the payload

## Invariants

- Produces exactly 3 tweets, matching `expected.jsonl`
- The root and its reply share one `conversation_id`
- The second reply keeps different `in_reply_to` and `conversation_id` values

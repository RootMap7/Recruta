# AIInsight

Everything the AI writes appears in this panel until the recruiter approves it.

**Provide:** a `rc-ai` block with a `rc-ai__label` (draft icon + *Recruta draft* + where it came from), a `rc-ai__body`, and for drafts a `rc-ai__actions` row: Approve, Edit, Regenerate. After approval switch to `rc-ai--approved` and replace the label with who approved it and when (Africa/Nairobi time).

- The label is always *Recruta draft*. Never *AI magic*, never a sparkle icon.
- Nothing in a draft reaches a client until it is approved. Packs only accept approved summaries.
- Quote evidence from the CV in plain text; bold only the questions to ask.

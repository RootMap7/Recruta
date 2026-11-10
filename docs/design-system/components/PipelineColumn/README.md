# PipelineColumn

One kanban column per stage with compact, draggable candidate cards.

**Provide:** a `<section class="rc-column">` with a `rc-column__head` (title and count) and `rc-mini` cards (name, MatchScore, current title · employer). Add `rc-mini--dragging` while a card is lifted.

- Columns follow the pipeline stages in order: Applied, Screened, Interview, Shortlisted, Submitted, Client interview, Offer, Placed. Rejected and Withdrawn sit behind a filter, not as columns.
- Sort cards by score within a column unless the recruiter has reordered them.
- On phones show one column at a time with the stage tabs above.

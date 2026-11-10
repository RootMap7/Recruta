# Button

Near-square buttons in four weights; one primary per view.

**Provide:** a `<button>` (or `<a>`) with `rc-btn` plus one variant: `rc-btn--primary`, `rc-btn--strong`, `rc-btn--secondary`, `rc-btn--ghost` or `rc-btn--danger`. Add `rc-btn--sm` inside cards and toolbars. An optional 16px line icon goes before the label.

- `rc-btn--primary` (blue) is the next step in the hiring flow: *New job*, *Screen all*, *Approve*. One per screen.
- `rc-btn--strong` (navy `contrast`) is for sends that leave Recruta: *Send shortlist*, *Send invoice*.
- `rc-btn--secondary` for everything else; `rc-btn--ghost` for Cancel and toolbar actions.
- `rc-btn--danger` only for deletes (right to erasure). Confirm in the page, never with `confirm()`.
- Labels are verbs plus object, sentence case: *Upload CVs*, not *Upload* or *UPLOAD CVS*.

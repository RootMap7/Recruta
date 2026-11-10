# RequirementMatch

Each job requirement with the screening verdict and the CV evidence behind it.

**Provide:** a `rc-reqs` list of `rc-req` rows with `--met`, `--partial` or `--missing`; each row has `rc-req__status` (the word), `rc-req__name` (plus `rc-req__must` for must-haves) and `rc-req__evidence` (a `<q>` quoting the CV, or a note when missing).

- Status is always a word plus a shape (filled, half, empty square). Colour alone never carries it.
- Must-haves first, in the order of the job record.
- The same table appears in the candidate summary and the client pack.

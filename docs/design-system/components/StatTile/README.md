# StatTile

One figure per tile for the dashboard.

**Provide:** a `rc-stats` grid of `rc-stat` tiles, each with `rc-stat__label`, and a `rc-stat__row` holding `rc-stat__value` and an optional `rc-delta`.

- Only on the dashboard. Four tiles maximum: open roles, time to shortlist, placements this month, fees invoiced vs paid.
- Money uses the currency code, not a symbol: *KES 840k*, *USD 3,200*.
- `rc-delta` shows the change in a mint pill; add `rc-delta--down` when the change is bad (it is about direction of good, not of the number).

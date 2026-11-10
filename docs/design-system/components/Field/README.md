# Field

Label above input, hint or error below; used for every form in Recruta.

**Provide:** a `<label class="rc-field">` holding `rc-field__label`, an `<input class="rc-input">` (or `textarea`), and optionally `rc-field__hint` or `rc-field__error`. For money, wrap the input in `rc-input-group` with a `rc-addon` showing the currency (`KES` by default, `USD` when the client pays in dollars).

- Labels are plain nouns in sentence case; no colons.
- Fields the AI filled from a brief keep normal styling; mark the whole form with an AI insight panel instead of tinting each field.
- Error text says what to do: *Enter a full email address*, not *Invalid input*.

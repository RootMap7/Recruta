/** What every server action returns. Error messages say what to do next. */
export type ActionResult<T = null, F extends string = string> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Partial<Record<F, string>> };

import type { FieldErrors, FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

/**
 * Like zodResolver, but loads the schema (and Zod) the first time the form validates,
 * keeping it out of the page's first-load JavaScript.
 */
export function lazyZodResolver<S extends z.ZodType<unknown, FieldValues>>(
  loadSchema: () => Promise<S>,
): Resolver<z.input<S>, unknown, z.output<S>> {
  let resolver: Resolver<z.input<S>, unknown, z.output<S>> | undefined;
  return async (values, context, options) => {
    resolver ??= zodResolver(await loadSchema());
    return resolver(values, context, options);
  };
}

/**
 * Connects a Zod schema to react-hook-form, so the form and the server action validate
 * with the same rules. Field messages come straight from the schema.
 */
export function zodResolver<S extends z.ZodType<unknown, FieldValues>>(
  schema: S,
): Resolver<z.input<S>, unknown, z.output<S>> {
  return async (values) => {
    const result = await schema.safeParseAsync(values);
    if (result.success) return { values: result.data, errors: {} };
    return { values: {}, errors: issuesToErrors(result.error.issues) as FieldErrors<z.input<S>> };
  };
}

type ErrorTree = { [key: string]: ErrorTree | { type: string; message: string } };

/** ["contacts", 0, "name"] → { contacts: { 0: { name: { message } } } }, keeping the first message per field. */
export function issuesToErrors(issues: z.core.$ZodIssue[]): ErrorTree {
  const errors: ErrorTree = {};
  for (const issue of issues) {
    if (issue.path.length === 0) continue;
    let node = errors;
    issue.path.forEach((key, i) => {
      const k = String(key);
      if (i === issue.path.length - 1) {
        if (!node[k]) node[k] = { type: issue.code, message: issue.message };
      } else {
        node[k] ??= {};
        node = node[k] as ErrorTree;
      }
    });
  }
  return errors;
}

/** Flatten issues to "contacts.0.name" → message, for a server action's fieldErrors. */
export function issuesToFieldErrors(issues: z.core.$ZodIssue[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.join(".");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/ui/button/button";
import { Field, Input } from "@/components/ui/field/field";
import { signIn, type SignInState } from "./actions";

export function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, null);
  const failed = state?.ok === false ? state : null;
  const idle = params.get("reason") === "idle" && !state;

  return (
    <form action={action} className="grid gap-4" noValidate>
      <input type="hidden" name="next" value={params.get("next") ?? ""} />

      {idle ? (
        <p role="status" className="rounded-md bg-blue-soft px-4 py-3 text-small text-ink">
          You were signed out after 12 hours without activity. Sign in again to carry on.
        </p>
      ) : null}

      <Field id="email" label="Email" error={failed?.fieldErrors?.email}>
        {(c) => (
          <Input
            {...c}
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            defaultValue={failed?.email}
            required
          />
        )}
      </Field>

      <Field id="password" label="Password" error={failed?.fieldErrors?.password}>
        {(c) => <Input {...c} name="password" type="password" autoComplete="current-password" required />}
      </Field>

      {failed && !failed.fieldErrors ? (
        <p role="alert" className="text-small text-danger">
          {failed.error}
        </p>
      ) : null}

      <Button type="submit" variant="primary" disabled={pending} className="mt-2 w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

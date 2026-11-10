import type { Metadata } from "next";
import { Suspense } from "react";
import { Wordmark } from "@/components/ui/wordmark";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-content flex-col px-4 py-6 md:px-6">
      <Wordmark />
      <main className="flex flex-1 items-start pt-12 md:items-center md:pt-0">
        <div className="grid w-full max-w-sm gap-8">
          <div className="grid gap-2">
            <h1 className="font-display text-heading-1">Sign in</h1>
            <p className="text-body text-ink-muted">Your hiring desk, from brief to placed candidate.</p>
          </div>
          {/* The form reads ?next= and ?reason= from the URL, which only exist at request time. */}
          <Suspense fallback={<LoginFormSkeleton />}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

function LoginFormSkeleton() {
  return (
    <div className="grid gap-4" aria-hidden="true">
      {[0, 1].map((i) => (
        <div key={i} className="grid gap-1.5">
          <div className="h-4 w-20 rounded-xs bg-line" />
          <div className="h-9.5 rounded-xs bg-surface-sunken inset-ring inset-ring-line pointer-coarse:h-11" />
        </div>
      ))}
      <div className="mt-2 h-9 rounded-xs bg-line pointer-coarse:h-11" />
    </div>
  );
}

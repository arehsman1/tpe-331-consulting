import { createFileRoute } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { pageHead } from "@/lib/content";

export const Route = createFileRoute("/login")({
  head: () =>
    pageHead({
      title: "Staff sign-in | TPE 331 Consulting",
      description: "Private sign-in for authorized staff of TPE 331 Consulting.",
      path: "/login",
      noindex: true,
    }),
  component: LoginPage,
});

function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-navy px-6 text-ivory">
      <div className="w-full max-w-md border border-white/15 bg-navy-deep p-8">
        <p className="text-xs font-semibold tracking-widest text-gold uppercase">TPE 331 Flight Advisors</p>
        <h1 className="mt-3 font-display text-4xl">Staff sign-in</h1>
        <p className="mt-3 text-sm text-silver">
          This is not a public registration page. Sign in with Google or X. Access to enquiries and website settings
          is limited to authorized staff.
        </p>
        <div className="mt-8 grid gap-3">
          {authEnabled ? (
            GROK_PROVIDERS.map((provider) => (
              <button
                key={provider.providerId}
                type="button"
                className="btn btn-gold"
                onClick={() => signIn(provider.providerId, { callbackURL: "/admin" })}
              >
                Continue with {provider.label}
              </button>
            ))
          ) : (
            <p className="text-sm text-silver">Staff sign-in is not enabled.</p>
          )}
        </div>
        <a href="/" className="mt-8 inline-block text-sm text-silver underline">
          Return to the website
        </a>
      </div>
    </main>
  );
}

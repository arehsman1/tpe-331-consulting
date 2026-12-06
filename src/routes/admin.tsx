import { createFileRoute } from "@tanstack/react-router";
import { RedirectToSignIn, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { pageHead } from "@/lib/content";
import { Dashboard } from "@/components/admin/dashboard";

export const Route = createFileRoute("/admin")({
  head: () =>
    pageHead({
      title: "Staff dashboard | TPE 331 Consulting",
      description: "Private website administration.",
      path: "/admin",
      noindex: true,
    }),
  component: AdminPage,
});

function AdminPage() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) {
    return <p className="grid min-h-screen place-items-center bg-ivory text-muted">Checking staff access…</p>;
  }
  if (!user) return <RedirectToSignIn />;
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <header className="flex items-center justify-between gap-4 border-b border-line bg-navy px-4 py-3 text-ivory">
        <div>
          <p className="font-display text-2xl">Staff dashboard</p>
          <a href="/" className="text-xs text-silver underline">
            View website
          </a>
        </div>
        <UserButton />
      </header>
      <Dashboard />
    </div>
  );
}

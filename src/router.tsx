import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { previewPathRewrite } from "@/lib/preview-path-prefix";
import { routeTree } from "./routeTree.gen";

function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-ivory px-6 text-center text-ink">
      <div>
        <p className="eyebrow">TPE 331 Flight Advisors</p>
        <h1 className="mt-3 font-display text-5xl text-navy">Page not found</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">
          That address is not part of this website. The main pages are still available from the home page.
        </p>
        <a className="btn btn-navy mt-8" href="/">
          Back to home
        </a>
      </div>
    </main>
  );
}

export function getRouter() {
  return createRouter({
    routeTree,
    rewrite: previewPathRewrite(),
    defaultErrorComponent: AppErrorComponent,
    defaultNotFoundComponent: NotFound,
  });
}

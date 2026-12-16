import type { ReactNode } from "react";
import { AppFooter } from "./app-footer";
import { AppNav } from "./app-nav";

/**
 * Authenticated app chrome: sticky nav, flex-growing main (max-w-6xl), footer
 * pinned to the bottom of the viewport when content is short.
 */
export function AppShell({
  children,
  mainClassName = "",
}: {
  children: ReactNode;
  /** Extra classes on the centered main element (spacing variants per page). */
  mainClassName?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--page)] text-[var(--text)]">
      <AppNav />
      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12 ${mainClassName}`}
      >
        {children}
      </main>
      <AppFooter />
    </div>
  );
}

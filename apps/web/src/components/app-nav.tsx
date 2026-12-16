"use client";

import { authClient } from "@iris/auth/client";
import { Link, useLocation, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useSession } from "../hooks/use-session";
import { useI18n } from "../lib/i18n";
import { BrandMark } from "./brand-mark";
import { LanguageToggle } from "./language-toggle";
import { ThemeToggle } from "./theme-toggle";
import { Spinner } from "./ui";

/**
 * Sticky top navigation for authenticated pages: brand monogram + app links +
 * user email + sign out. Theme + language toggles live in the right cluster.
 * Project repo/issues links intentionally live only in the footer.
 *
 * Visual language (docs/design-md/anthropic/DESIGN.md): ivory canvas header
 * separated by a hairline, serif wordmark, small rounded-full nav pills with
 * the active section one oat step darker.
 */
export function AppNav() {
  const pathname = useLocation().pathname;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, loaded } = useSession();
  const { t } = useI18n();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);

  const handleSignOut = async () => {
    setSignOutError(false);
    setSigningOut(true);
    try {
      await authClient.signOut();
      queryClient.clear();
      navigate("/login", { replace: true });
    } catch {
      // Network/API failure: stay signed in, tell the user, keep the button
      // usable for a retry.
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  };

  const navLink = (href: string, label: string) => {
    // Home/products stays active on product detail routes; other links use
    // prefix match so nested settings paths still highlight.
    const active =
      href === "/"
        ? pathname === "/" || pathname.startsWith("/products")
        : pathname === href || pathname.startsWith(href);
    return (
      <Link
        to={href}
        aria-current={active ? "page" : undefined}
        className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-full border px-3.5 text-center text-[13px] font-semibold tracking-[0.01em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page)] sm:min-h-7 sm:flex-none sm:px-4 ${
          active
            ? "border-[var(--border-strong)] bg-[var(--surface-muted)] text-[var(--text)]"
            : "border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--page)]/95 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-2 px-3 py-2.5 sm:grid-cols-[auto_1fr_auto] sm:gap-x-6 sm:px-6 sm:py-3 lg:px-8">
        <Link
          to="/"
          className="inline-flex min-w-0 items-center gap-2 rounded-lg text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page)]"
        >
          <BrandMark className="h-7 w-7 shrink-0" decorative />
          <span className="font-serif text-xl font-medium leading-none tracking-tight sm:text-2xl">
            {t("brand.name")}
          </span>
        </Link>
        <nav
          className="col-span-2 row-start-2 flex gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-auto sm:justify-start"
          aria-label={t("nav.main")}
        >
          {navLink("/", t("nav.products"))}
          {navLink("/settings", t("nav.settings"))}
        </nav>
        <div className="col-start-2 row-start-1 flex min-w-0 items-center justify-end gap-1.5 sm:col-start-3 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <span className="hidden max-w-[12rem] truncate font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--text-muted)] xl:inline">
            {loaded ? user?.email ?? "" : "…"}
          </span>
          <button
            type="button"
            aria-label={signingOut ? t("nav.signingOut") : t("nav.signOut")}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-muted)] px-2 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent-ring)] hover:bg-[var(--surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page)] disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-9 sm:px-3.5 sm:text-[13px]"
            onClick={handleSignOut}
            disabled={signingOut}
            title={signOutError ? t("nav.signOutError") : undefined}
          >
            {signingOut ? (
              <Spinner label={t("nav.signingOut")} />
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 sm:hidden" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10 17l5-5-5-5M15 12H3" />
                  <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                </svg>
                <span className="hidden sm:inline">{t("nav.signOut")}</span>
              </>
            )}
          </button>
          {signOutError ? (
            <span role="alert" className="text-xs text-[var(--danger)]">
              {t("nav.signOutError")}
            </span>
          ) : null}
        </div>
      </div>
    </header>
  );
}

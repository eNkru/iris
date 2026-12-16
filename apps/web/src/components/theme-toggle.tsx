"use client";

import { useI18n } from "../lib/i18n";
import { useTheme } from "../lib/theme";

/** Light/dark mode toggle using inline icons to keep the app dependency-free. */
export function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();
  const { t } = useI18n();

  const label =
    theme === "dark" ? t("nav.toggleTheme.dark") : t("nav.toggleTheme");
  const iconClass = "h-[18px] w-[18px]";
  const buttonClass =
    "inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page)] sm:h-9 sm:w-9";

  return (
    <button
      type="button"
      aria-label={mounted ? label : t("nav.toggleTheme")}
      title={mounted ? label : t("nav.toggleTheme")}
      onClick={toggleTheme}
      disabled={!mounted}
      className={`${buttonClass} disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {mounted && theme === "dark" ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={iconClass}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </svg>
      ) : mounted ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={iconClass}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20.2 15.3A8.4 8.4 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z" />
          <path d="M16 3v2m-1-1h2" />
        </svg>
      ) : null}
    </button>
  );
}

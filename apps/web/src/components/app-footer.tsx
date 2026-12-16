"use client";

import {
  PROJECT_ISSUES_URL,
  PROJECT_REPO_URL,
} from "../lib/project-links";
import { useI18n } from "../lib/i18n";

function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function IssuesIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
    >
      <path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
      <path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0zM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0z" />
    </svg>
  );
}

const linkBase =
  "inline-flex min-h-10 items-center gap-1.5 rounded-lg text-[13px] font-semibold tracking-[0.01em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

const linkTones = {
  light:
    "text-[var(--text-muted)] hover:text-[var(--text)] focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-[var(--page)]",
  dark:
    "text-[var(--footer-muted)] hover:text-[var(--footer-text)] focus-visible:ring-[var(--footer-text)] focus-visible:ring-offset-[var(--footer)]",
} as const;

/**
 * Shared project links (repo + issues). Used by the full app footer (dark ink
 * band) and the compact login footer (light canvas) so URL/i18n stay in one
 * place.
 */
export function ProjectLinks({
  className = "",
  tone = "light",
}: {
  className?: string;
  tone?: keyof typeof linkTones;
}) {
  const { t } = useI18n();
  return (
    <nav
      aria-label={t("footer.navLabel")}
      className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${className}`}
    >
      <a
        href={PROJECT_REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`${linkBase} ${linkTones[tone]}`}
      >
        <GitHubIcon />
        {t("footer.repo")}
      </a>
      <a
        href={PROJECT_ISSUES_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`${linkBase} ${linkTones[tone]}`}
      >
        <IssuesIcon />
        {t("footer.issues")}
      </a>
    </nav>
  );
}

/**
 * Authenticated-page footer: near-black closing band with the tagline in serif
 * and repo/issues entry points (footer-only placement — no GitHub controls in
 * the top nav).
 */
export function AppFooter() {
  const { t } = useI18n();
  return (
    <footer className="mt-auto bg-[var(--footer)] text-[var(--footer-muted)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-16 lg:px-8">
        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--footer-muted)]">
            {t("brand.name")}
          </p>
          <p className="max-w-md font-serif text-xl leading-snug text-[var(--footer-text)] sm:text-2xl">
            {t("footer.tagline")}
          </p>
        </div>
        <ProjectLinks tone="dark" />
      </div>
    </footer>
  );
}

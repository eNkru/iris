import { AddProductForm } from "../components/add-product-form";
import { AppShell } from "../components/app-shell";
import { AuthGate } from "../components/auth-gate";
import { ProductList } from "../components/product-list";
import { PageHeader } from "../components/ui";
import { useI18n } from "../lib/i18n";

/**
 * Home page: add-a-product form + tracked products list.
 *
 * Former `app/page.tsx` (server component) read the lang cookie via `getLang()`
 * and called `t(lang, …)`. The client `LanguageProvider` already syncs lang
 * from localStorage + cookie, so the client `useI18n()` hook replaces it.
 */
export function HomePage() {
  const { t } = useI18n();
  return (
    <AuthGate>
      <AppShell mainClassName="space-y-8">
        <PageHeader
          title={t("home.title")}
          description={t("home.intro")}
          className="mb-2"
        />

        <section className="relative overflow-hidden rounded-[1.75rem] border border-[var(--accent)]/10 bg-[linear-gradient(120deg,var(--surface),var(--surface-muted))] p-5 shadow-[0_16px_50px_-38px_rgba(48,40,33,.35)] sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-[var(--accent)]/10 blur-3xl" />
          <div className="relative grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,1.1fr)] lg:items-center">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--accent-muted)] text-[var(--accent-strong)]" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 8.5h14l-1.3 12H6.3L5 8.5Z" />
                  <path d="M9 9V6a3 3 0 0 1 6 0v3" />
                  <path d="M9 13h6" />
                </svg>
              </span>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-[var(--text)] sm:text-xl">
                  {t("home.addSection")}
                </h2>
                <p className="mt-1 max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
                  {t("home.welcome")}
                </p>
              </div>
            </div>
            <AddProductForm />
          </div>
        </section>

        <section className="space-y-4">
          <ProductList />
        </section>
      </AppShell>
    </AuthGate>
  );
}

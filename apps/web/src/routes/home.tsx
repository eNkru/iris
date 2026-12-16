import { AddProductForm } from "../components/add-product-form";
import { AppShell } from "../components/app-shell";
import { AuthGate } from "../components/auth-gate";
import { ProductList } from "../components/product-list";
import { PageHeader } from "../components/ui";
import { useI18n } from "../lib/i18n";

/**
 * Home page: add-a-product form + tracked products list.
 *
 * Editorial layout (docs/design-md/anthropic/DESIGN.md): serif reading lead
 * under a bold sans title, one flat oat announcement card for the add form,
 * then a hairline-ruled product list.
 */
export function HomePage() {
  const { t } = useI18n();
  return (
    <AuthGate>
      <AppShell mainClassName="space-y-12">
        <PageHeader title={t("home.title")} description={t("home.intro")} />

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,1.05fr)] lg:items-center lg:gap-10">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text)]" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 8.5h14l-1.3 12H6.3L5 8.5Z" />
                    <path d="M9 9V6a3 3 0 0 1 6 0v3" />
                    <path d="M9 13h6" />
                  </svg>
                </span>
                <h2 className="text-2xl font-bold leading-tight tracking-tight text-[var(--text)]">
                  {t("home.addSection")}
                </h2>
              </div>
              <p className="max-w-md font-serif text-lg leading-relaxed text-[var(--text-muted)]">
                {t("home.welcome")}
              </p>
            </div>
            <AddProductForm />
          </div>
        </section>

        <section className="space-y-5">
          <ProductList />
        </section>
      </AppShell>
    </AuthGate>
  );
}

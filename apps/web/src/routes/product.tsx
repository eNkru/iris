import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ORPCError } from "@orpc/client";
import { useCheckNow, useProduct } from "../hooks/use-products";
import { formatRelativeTime } from "@iris/utils/format";
import { fallAlertPrice } from "@iris/prices/alert-rules";
import { AppShell } from "../components/app-shell";
import { AuthGate } from "../components/auth-gate";
import { PriceChart } from "../components/price-chart";
import { ProductEditForm } from "../components/product-edit-form";
import { useI18n } from "../lib/i18n";
import {
  Badge,
  ButtonSecondary,
  Card,
  ErrorBox,
  Spinner,
  formatDateTime,
  formatPrice,
} from "../components/ui";

export function ProductDetailPage() {
  const { t, lang } = useI18n();
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const { data, isLoading, isError, error } = useProduct(id);
  const checkNow = useCheckNow();
  const [checkError, setCheckError] = useState<{
    id: string;
    message: string;
  } | null>(null);

  // Reset stale mutation state when navigating between products so the
  // previous product's check-now result/banner doesn't render on the new one.
  //
  // Depend on `id` ONLY. Including the `useMutation` result object
  // (`checkNow`) here re-runs the effect on every notification: `reset()`
  // itself notifies subscribers and React Query delivers a fresh result object,
  // so the dep changes every render → reset() → notify → … → infinite render
  // loop → React error #185 ("Maximum update depth exceeded"), caught by the
  // top-level ErrorBoundary as "Something went wrong". `checkNow.reset` is a
  // stable React Query method, so calling it on an `id` change is sufficient.
  useEffect(() => {
    checkNow.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Scope the error banner to the product it came from, so navigating to a
  // different product hides the previous product's failure without an effect.
  const checkErrorMessage = checkError?.id === id ? checkError.message : null;

  if (isLoading) {
    return (
      <AuthGate>
        <AppShell>
          <Spinner label={t("detail.loading")} />
        </AppShell>
      </AuthGate>
    );
  }

  if (isError || !data) {
    // A NOT_FOUND from the API means the id is unknown (deleted elsewhere,
    // stale link, or a hand-edited URL) — show the friendly not-found page
    // copy instead of the generic load-error box with a raw message.
    const notFound = error instanceof ORPCError && error.code === "NOT_FOUND";
    return (
      <AuthGate>
        <AppShell>
          <ErrorBox
            message={
              notFound
                ? t("notFound.title")
                : error instanceof Error
                  ? error.message
                  : t("detail.loadError")
            }
          />
          <div className="mt-4">
            <Link
              to="/"
              className="text-sm font-semibold text-[var(--text-muted)] transition-colors hover:text-[var(--accent-strong)]"
            >
              {t("detail.back")}
            </Link>
          </div>
        </AppShell>
      </AuthGate>
    );
  }

  const { product, history } = data;

  // Price at which the next drop alert fires, given the current price and the
  // product's rules. null when only "alert on any change" is configured — there
  // is no absolute price to draw in that case.
  const alertPrice =
    product.currentPrice === null
      ? null
      : fallAlertPrice(product.currentPrice, product.alertRules);

  return (
    <AuthGate>
      <AppShell mainClassName="space-y-6">
        <div className="space-y-4">
          <Link
            to="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
          >
            {t("detail.back")}
          </Link>
          <Card className="overflow-hidden border-[var(--accent)]/10 bg-[linear-gradient(125deg,var(--surface),var(--surface-muted))] p-4 sm:p-6">
            <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="flex min-w-0 items-start gap-4 sm:gap-5">
                {product.imagePath ? (
                  <img
                    src={`/api/images/${product.id}`}
                    alt={product.name ?? product.url}
                    className="h-24 w-24 shrink-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] object-cover shadow-sm sm:h-32 sm:w-32"
                  />
                ) : (
                  <div className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl bg-[var(--accent-muted)] text-[var(--accent-strong)] sm:h-32 sm:w-32" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 8.5h14l-1.3 12H6.3L5 8.5Z" />
                      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
                    </svg>
                  </div>
                )}
                <div className="min-w-0 space-y-2">
                  <Badge tone={product.active ? "success" : "neutral"}>
                    {product.active ? t("detail.active") : t("detail.paused")}
                  </Badge>
                  <h1 className="line-clamp-2 text-xl font-bold tracking-tight text-[var(--text)] sm:text-2xl" title={product.url}>
                    {product.name ?? product.url}
                  </h1>
                  <p className="max-w-xl truncate text-xs text-[var(--text-muted)] sm:text-sm">
                    {product.url}
                  </p>
                </div>
              </div>
              <div className="flex flex-row items-end justify-between gap-4 border-t border-[var(--border-subtle)] pt-4 sm:min-w-56 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                <div className="space-y-1 sm:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t("detail.priceNow")}
                  </p>
                  {product.currentPrice != null ? (
                    <p className="text-3xl font-bold tracking-tight text-[var(--text)] tabular-nums sm:text-4xl">
                      {formatPrice(product.currentPrice, product.currency)}
                    </p>
                  ) : (
                    <p className="text-lg font-semibold text-[var(--text-muted)]">
                      {t("detail.noPrice")}
                    </p>
                  )}
                  <p className="text-xs text-[var(--text-muted)]" title={formatDateTime(product.lastCheckedAt)}>
                    {t("detail.lastChecked", {
                      time: product.lastCheckedAt
                        ? formatRelativeTime(product.lastCheckedAt, lang)
                        : "—",
                    })}
                  </p>
                </div>
                <ButtonSecondary
                  className="border-transparent bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm hover:bg-[var(--accent-hover)]"
                  onClick={() => {
                    setCheckError(null);
                    checkNow.reset();
                    checkNow.mutate(
                      { id: product.id },
                      {
                        onError: () =>
                          setCheckError({
                            id: product.id,
                            message: t("detail.checkError"),
                          }),
                      },
                    );
                  }}
                  disabled={checkNow.isPending}
                >
                  {checkNow.isPending ? (
                    <Spinner label={t("detail.checking")} />
                  ) : (
                    t("detail.checkNow")
                  )}
                </ButtonSecondary>
              </div>
            </div>
            {product.lastCheckStatus === "failed" && !checkNow.data ? (
              <p className="mt-4 rounded-xl bg-[var(--warning-muted)] px-4 py-3 text-sm font-medium text-[var(--warning)]">
                {t("detail.checkFailed", {
                  reason:
                    product.lastCheckError ?? t("detail.checkFailedUnknown"),
                })}
              </p>
            ) : null}
            {checkErrorMessage ? (
              <div className="mt-4">
                <ErrorBox message={checkErrorMessage} />
              </div>
            ) : null}
            {checkNow.data?.check.status === "changed" ? (
              <p className="mt-4 rounded-xl bg-[var(--deal-muted)] px-4 py-3 text-sm font-semibold text-[var(--deal)]">
                {t("detail.priceChanged", {
                  prices: `${
                    checkNow.data.check.oldPrice != null
                      ? `${formatPrice(checkNow.data.check.oldPrice, checkNow.data.check.currency)} → `
                      : ""
                  }${formatPrice(checkNow.data.check.newPrice, checkNow.data.check.currency)}`,
                  alert: checkNow.data.check.alertDispatched
                    ? t("detail.alertSent")
                    : "",
                })}
              </p>
            ) : null}
            {checkNow.data?.check.status === "unchanged" ? (
              <p className="mt-4 text-sm text-[var(--text-muted)]">
                {t("detail.priceUnchanged", {
                  price: formatPrice(checkNow.data.check.price, product.currency),
                })}
              </p>
            ) : null}
            {checkNow.data?.check.status === "unavailable" ? (
              <p className="mt-4 text-sm font-medium text-[var(--warning)]">
                {t("detail.unavailable")}
              </p>
            ) : null}
            {checkNow.data?.check.status === "failed" ? (
              <p className="mt-4 text-sm font-medium text-[var(--danger)]">
                {t("detail.checkFailed", { reason: checkNow.data.check.reason })}
              </p>
            ) : null}
          </Card>
        </div>

        <Card className="p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t("detail.historyEyebrow")}
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-[var(--text)] sm:text-2xl">
                {t("detail.priceHistory")}
              </h2>
            </div>
          </div>
          <PriceChart
            history={history}
            currency={product.currency}
            alertPrice={alertPrice}
            fallbackPrice={product.currentPrice}
            fallbackCheckedAt={product.createdAt}
          />
        </Card>

        <Card>
          <h2 className="mb-4 text-xl font-bold tracking-tight text-[var(--text)]">
            {t("detail.settings")}
          </h2>
          <ProductEditForm product={product} />
        </Card>
      </AppShell>
    </AuthGate>
  );
}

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
              className="text-sm font-medium text-stone-500 transition-colors hover:text-[var(--accent)] dark:text-stone-400 dark:hover:text-[var(--accent)]"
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
        <div className="space-y-3">
          <Link
            to="/"
            className="inline-flex text-sm font-medium text-stone-500 transition-colors hover:text-[var(--accent)] dark:text-stone-400 dark:hover:text-[var(--accent)]"
          >
            {t("detail.back")}
          </Link>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 gap-4">
              {product.imagePath ? (
                <img
                  src={`/api/images/${product.id}`}
                  alt={product.name ?? product.url}
                  className="h-48 w-48 shrink-0 rounded-lg border border-stone-200 object-cover dark:border-stone-700"
                />
              ) : null}
              <div className="min-w-0 space-y-1">
                <h1
                  className="truncate text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-50"
                  title={product.url}
                >
                  {product.name ?? product.url}
                </h1>
                <p className="truncate text-sm text-stone-500 dark:text-stone-400">
                  {product.url}
                </p>
              </div>
            </div>
            <Badge tone={product.active ? "success" : "neutral"}>
              {product.active ? t("detail.active") : t("detail.paused")}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone-600 dark:text-stone-300">
            {product.currentPrice != null ? (
              <span className="text-base font-semibold text-stone-900 dark:text-stone-100">
                {t("detail.currentPrice", {
                  price: formatPrice(product.currentPrice, product.currency),
                })}
              </span>
            ) : (
              <span>{t("detail.noPrice")}</span>
            )}
            <span title={formatDateTime(product.lastCheckedAt)}>
              {t("detail.lastChecked", {
                time: product.lastCheckedAt
                  ? formatRelativeTime(product.lastCheckedAt, lang)
                  : "—",
              })}
            </span>
            {/* Persisted last-check failure (scheduler checks included). Hidden
                while a fresh manual-check result is displayed below so the
                same failure is not shown twice. */}
            {product.lastCheckStatus === "failed" && !checkNow.data ? (
              <span className="text-amber-700 dark:text-amber-300">
                {t("detail.checkFailed", {
                  reason:
                    product.lastCheckError ?? t("detail.checkFailedUnknown"),
                })}
              </span>
            ) : null}
          </div>

          <div className="pt-1">
            <ButtonSecondary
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
            {checkErrorMessage ? (
              <div className="mt-2">
                <ErrorBox message={checkErrorMessage} />
              </div>
            ) : null}
            {checkNow.data?.check.status === "changed" ? (
              <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">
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
              <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
                {t("detail.priceUnchanged", {
                  price: formatPrice(
                    checkNow.data.check.price,
                    product.currency,
                  ),
                })}
              </p>
            ) : null}
            {checkNow.data?.check.status === "unavailable" ? (
              <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
                {t("detail.unavailable")}
              </p>
            ) : null}
            {checkNow.data?.check.status === "failed" ? (
              <p className="mt-2 text-sm text-red-700 dark:text-red-300">
                {t("detail.checkFailed", {
                  reason: checkNow.data.check.reason,
                })}
              </p>
            ) : null}
          </div>
        </div>

        <Card>
          <h2 className="mb-4 text-base font-semibold tracking-tight text-stone-900 dark:text-stone-100">
            {t("detail.priceHistory")}
          </h2>
          <PriceChart
            history={history}
            currency={product.currency}
            alertPrice={alertPrice}
            fallbackPrice={product.currentPrice}
            fallbackCheckedAt={product.createdAt}
          />
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold tracking-tight text-stone-900 dark:text-stone-100">
            {t("detail.settings")}
          </h2>
          <ProductEditForm product={product} />
        </Card>
      </AppShell>
    </AuthGate>
  );
}

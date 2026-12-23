"use client";

import { Link } from "react-router";
import { forwardRef, useEffect, useRef, useState } from "react";
import {
  useCheckNow,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from "../hooks/use-products";
import { useSendSummary } from "../hooks/use-channels";
import { ORPCError } from "@orpc/client";
import { formatRelativeTime } from "@iris/utils/format";
import { useI18n } from "../lib/i18n";
import { TelegramHelpTooltip } from "./telegram-help-tooltip";
import {
  Badge,
  ButtonDanger,
  ButtonSecondary,
  ErrorBox,
  Spinner,
  SuccessBox,
  formatDateTime,
  formatPrice,
} from "./ui";

/** Return only the store host for a quick shopping-list scan. */
function storeLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * Product list for the home page: current price, last-checked time, and row
 * actions (view, check now, pause/resume, delete).
 */
export function ProductList() {
  const { t, lang } = useI18n();
  const { data, isLoading, isError, error, refetch, isFetching } = useProducts();
  const checkNow = useCheckNow();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const sendSummary = useSendSummary();
  // Per-action pending ids: two rows can run operations concurrently without
  // stealing each other's spinner (a single {id, kind} slot dropped the first
  // row's state when a second row's action started).
  const [pendingCheckId, setPendingCheckId] = useState<string | null>(null);
  const [pendingToggleId, setPendingToggleId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [summaryResult, setSummaryResult] = useState<{
    sent: number;
    productsCount: number;
  } | null>(null);
  const [lightbox, setLightbox] = useState<
    { id: string; alt: string; triggerId: string } | null
  >(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);

  const products = data?.products ?? [];

  const handleCheckNow = (id: string) => {
    setPendingCheckId(id);
    setActionError(null);
    checkNow.mutate(
      { id },
      {
        // Localized fallback — raw oRPC messages are English-only.
        onError: () => setActionError(t("productList.checkError")),
        onSettled: () => setPendingCheckId((current) => (current === id ? null : current)),
      },
    );
  };

  const handleToggleActive = (id: string) => {
    const product = products.find((p) => p.id === id);
    if (!product) {
      return;
    }
    setPendingToggleId(id);
    setActionError(null);
    updateProduct.mutate(
      { id, active: !product.active },
      {
        onError: () => setActionError(t("productList.updateError")),
        onSettled: () => setPendingToggleId((current) => (current === id ? null : current)),
      },
    );
  };

  const handleDelete = async (id: string) => {
    setConfirmingDeleteId(null);
    setDeletingId(id);
    setActionError(null);
    try {
      await deleteProduct.mutateAsync(id);
      // Move focus to the next row (or the list header) so keyboard users do
      // not fall back to <body> when the deleted row unmounts.
      const index = products.findIndex((p) => p.id === id);
      const neighbor = products[index + 1] ?? products[index - 1];
      const focusTargetId = neighbor ? `product-row-${neighbor.id}` : "product-list";
      requestAnimationFrame(() => {
        document.getElementById(focusTargetId)?.focus();
      });
    } catch {
      setActionError(t("productList.deleteError"));
    } finally {
      setDeletingId(null);
    }
  };

  const handleSendSummary = () => {
    setActionError(null);
    setSummaryResult(null);
    sendSummary.mutate(undefined, {
      onSuccess: (data) => {
        setSummaryResult({ sent: data.sent, productsCount: data.productsCount });
      },
      onError: (err) => {
        // Distinguish "not configured" (actionable guidance) from a send
        // failure so the user knows whether to head to Settings or retry.
        setActionError(
          err instanceof ORPCError && err.code === "PRECONDITION_FAILED"
            ? t("productList.summaryNoChannel")
            : t("productList.summarySendError"),
        );
      },
    });
  };

  if (isLoading) {
    return <Spinner label={t("productList.loading")} />;
  }

  if (isError) {
    return (
      <ErrorBox
        message={
          error instanceof Error ? error.message : t("productList.loadError")
        }
      />
    );
  }

  // `sent` is the honest per-channel delivery count (sendSummary API); when
  // nothing arrived (e.g. Telegram send failed) tell the user instead of
  // pretending the summary went out.
  const summaryBox =
    summaryResult === null ? null : summaryResult.sent === 0 ? (
      <ErrorBox message={t("productList.summaryNotSent")} />
    ) : (
      <SuccessBox
        message={t("productList.summarySent", {
          n: summaryResult.productsCount,
          items: t(
            summaryResult.productsCount === 1
              ? "productList.summarySent.one"
              : "productList.summarySent.other",
          ),
        })}
      />
    );

  const listToolbar = (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
      <div className="mr-auto flex items-baseline gap-2.5">
        <h2 className="text-2xl font-bold leading-tight tracking-tight text-[var(--text)] sm:text-[1.75rem]">
          {t("home.tracked")}
        </h2>
        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[11px] font-medium leading-5 text-[var(--text-muted)]">
          {products.length}
        </span>
      </div>
      {summaryBox}
      <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
        <TelegramHelpTooltip />
        <ButtonSecondary
          aria-label={t("productList.sendSummary")}
          onClick={handleSendSummary}
          disabled={sendSummary.isPending}
          className="min-w-0"
        >
          {sendSummary.isPending ? (
            <Spinner label={t("productList.sending")} />
          ) : (
            <>
              <span className="sm:hidden">{t("productList.summaryShort")}</span>
              <span className="hidden sm:inline">{t("productList.sendSummary")}</span>
            </>
          )}
        </ButtonSecondary>
        {products.length > 0 ? (
          <ButtonSecondary onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? (
              <Spinner label={t("productList.refreshing")} />
            ) : (
              t("productList.refresh")
            )}
          </ButtonSecondary>
        ) : null}
      </div>
    </div>
  );

  if (products.length === 0) {
    return (
      <div className="space-y-5">
        {listToolbar}
        <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-10 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-muted)]" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 8.5h14l-1.3 12H6.3L5 8.5Z" />
              <path d="M9 9V6a3 3 0 0 1 6 0v3" />
              <path d="M9 13h6" />
            </svg>
          </span>
          <p className="text-xl font-bold tracking-tight text-[var(--text)]">
            {t("productList.emptyTitle")}
          </p>
          <p className="max-w-sm font-serif text-base leading-relaxed text-[var(--text-muted)]">
            {t("productList.empty")}
          </p>
        </div>
        {actionError ? <ErrorBox message={actionError} /> : null}
      </div>
    );
  }

  return (
    <div id="product-list" className="space-y-5">
      {listToolbar}
      {actionError ? <ErrorBox message={actionError} /> : null}
      <div className="border-t border-[var(--border-subtle)]">
      {products.map((product) => {
        const checkPending = pendingCheckId === product.id;
        const togglePending = pendingToggleId === product.id;
        const isConfirming = confirmingDeleteId === product.id;
        return (
          <div
            key={product.id}
            id={`product-row-${product.id}`}
            tabIndex={-1}
            className="grid min-w-0 gap-4 border-b border-[var(--border-subtle)] py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-ring)] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:py-6"
          >
            <div className="flex min-w-0 items-start gap-3 sm:gap-4">
              {product.imagePath ? (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({
                      id: product.id,
                      alt: product.name ?? product.url,
                      triggerId: `lightbox-trigger-${product.id}`,
                    })
                  }
                  id={`lightbox-trigger-${product.id}`}
                  aria-label={t("productList.openImage", {
                    name: product.name ?? product.url,
                  })}
                  className="shrink-0 cursor-zoom-in self-start rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page)]"
                >
                  <img
                    src={`/api/images/${product.id}`}
                    alt={product.name ?? product.url}
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--image-surface)] object-contain mix-blend-multiply dark:mix-blend-normal sm:h-24 sm:w-24"
                    loading="lazy"
                  />
                </button>
              ) : (
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-muted)] sm:h-24 sm:w-24" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7 sm:h-9 sm:w-9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 8.5h14l-1.3 12H6.3L5 8.5Z" />
                    <path d="M9 9V6a3 3 0 0 1 6 0v3" />
                  </svg>
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-2">
                <p className="truncate font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  {storeLabel(product.url)}
                </p>
                <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                  <Link
                    to={`/products/${product.id}`}
                    title={product.url}
                    className={`min-w-0 max-w-full truncate rounded-sm font-sans text-lg font-bold tracking-tight underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page)] sm:text-xl ${
                      product.active
                        ? "text-[var(--text)]"
                        : "text-[var(--text-muted)]"
                    }`}
                  >
                    {product.name ?? product.url}
                  </Link>
                  <Badge tone={product.active ? "success" : "neutral"}>
                    {product.active
                      ? t("productList.active")
                      : t("productList.paused")}
                  </Badge>
                  {product.lastCheckStatus === "failed" ? (
                    <Badge
                      tone="warning"
                      title={product.lastCheckError ?? undefined}
                    >
                      {t("productList.checkFailed")}
                    </Badge>
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-[var(--text-muted)]">
                  {product.currentPrice != null ? (
                    <>
                      <span
                        className={`font-serif text-2xl font-medium tracking-tight tabular-nums sm:text-[1.75rem] ${
                          product.active
                            ? "text-[var(--text)]"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {formatPrice(product.currentPrice, product.currency)}
                      </span>
                      <span className="text-xs">
                        {t("productList.checked")}
                        <span
                          title={formatDateTime(product.lastCheckedAt)}
                          className="font-medium text-[var(--text-muted)]"
                        >
                          {product.lastCheckedAt
                            ? formatRelativeTime(product.lastCheckedAt, lang)
                            : "—"}
                        </span>
                      </span>
                    </>
                  ) : (
                    <span className="text-sm">{t("productList.noPrice")}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex w-full flex-wrap items-center justify-between gap-1.5 sm:w-auto sm:justify-end sm:gap-2">
              <ButtonSecondary
                aria-label={t("productList.checkNow")}
                onClick={() => handleCheckNow(product.id)}
                disabled={checkPending || togglePending}
              >
                {checkPending ? (
                  <Spinner label={t("detail.checking")} />
                ) : (
                  <>
                    <span className="sm:hidden">{t("productList.checkShort")}</span>
                    <span className="hidden sm:inline">{t("productList.checkNow")}</span>
                  </>
                )}
              </ButtonSecondary>
              <ButtonSecondary
                aria-label={product.active ? t("productList.pause") : t("productList.resume")}
                onClick={() => handleToggleActive(product.id)}
                disabled={checkPending || togglePending}
              >
                {togglePending ? (
                  <Spinner label={t("productList.updating")} />
                ) : product.active ? (
                  <>
                    <span className="sm:hidden">{t("productList.pauseShort")}</span>
                    <span className="hidden sm:inline">{t("productList.pause")}</span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">{t("productList.resumeShort")}</span>
                    <span className="hidden sm:inline">{t("productList.resume")}</span>
                  </>
                )}
              </ButtonSecondary>
              {isConfirming ? (
                <>
                  <ButtonDanger
                    onClick={() => handleDelete(product.id)}
                    disabled={deletingId !== null}
                  >
                    {deletingId === product.id
                      ? t("productList.deleting")
                      : t("productList.confirmDelete")}
                  </ButtonDanger>
                  <ButtonSecondary
                    onClick={() => setConfirmingDeleteId(null)}
                    disabled={deletingId !== null}
                  >
                    {t("productList.cancel")}
                  </ButtonSecondary>
                </>
              ) : (
                <ButtonDanger
                  onClick={() => {
                    setActionError(null);
                    setConfirmingDeleteId(product.id);
                  }}
                  disabled={confirmingDeleteId !== null && !isConfirming}
                >
                  {t("productList.delete")}
                </ButtonDanger>
              )}
            </div>
          </div>
        );
      })}
      </div>

      {lightbox ? (
        <Lightbox
          ref={lightboxRef}
          imageId={lightbox.id}
          alt={lightbox.alt}
          label={t("productList.imageDialog", {
            name: lightbox.alt,
          })}
          onClose={() => {
            setLightbox(null);
            // Return focus to the triggering thumbnail button.
            const trigger = document.getElementById(lightbox.triggerId);
            if (trigger instanceof HTMLElement) trigger.focus();
          }}
        />
      ) : null}
    </div>
  );
}

/**
 * Accessible image lightbox: a focus-trapped dialog with `role="dialog"` /
 * `aria-modal`, `Escape` to close, background scroll lock, and backdrop click
 * to close. Focus moves to the Close button on open and returns to the
 * triggering element on close (handled by the parent's `onClose`).
 */
interface LightboxProps {
  imageId: string;
  alt: string;
  label: string;
  onClose: () => void;
}

const Lightbox = forwardRef<HTMLDivElement, LightboxProps>(function Lightbox(
  { imageId, alt, label, onClose },
  ref,
) {
  const { t } = useI18n();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Move focus into the dialog on open; lock background scroll.
  useEffect(() => {
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Close on Escape; trap Tab within the dialog (only the Close button is focusable).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab") {
        // Single focusable element: keep focus on the Close button.
        e.preventDefault();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-2xl text-white transition-colors hover:bg-black/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
        aria-label={t("productList.closeLightbox")}
      >
        ✕
      </button>
      <img
        src={`/api/images/${imageId}`}
        alt={alt}
        className="max-h-[85vh] max-w-[90vw] rounded-[4px] object-contain"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
});

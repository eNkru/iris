"use client";

import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
} from "react";
/**
 * Small Tailwind-styled primitives shared across pages. Kept intentionally
 * dependency-free (no clsx/tailwind-merge) — plain template strings.
 *
 * All surfaces and states use the semantic CSS tokens in `index.css`; the
 * component primitives stay dependency-free and theme-aware.
 */

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page)]";

export function Button({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] shadow-[0_8px_18px_-10px_var(--accent)] transition-all hover:-translate-y-px hover:bg-[var(--accent-hover)] hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none ${focusRing} disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}

export function ButtonSecondary({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] shadow-sm transition-colors hover:border-[var(--accent-ring)] hover:bg-[var(--surface-muted)] ${focusRing} disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}

export function ButtonDanger({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--danger-muted)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--danger)] shadow-sm transition-colors hover:bg-[var(--danger-muted)] ${focusRing} disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}

export function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--text)] shadow-sm placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]/35 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}

export function Label({
  className = "",
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={`mb-1.5 block text-sm font-semibold text-[var(--text)] ${className}`}
      {...props}
    />
  );
}

export function Card({
  children,
  className = "",
  ...rest
}: {
  children: ReactNode;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, "className">) {
  return (
    <div
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-[0_12px_34px_-28px_rgba(66,39,24,.36)] sm:p-6 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
      <span
        className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--border-subtle)] border-t-[var(--accent)]"
        aria-hidden
      />
      {label ? <span>{label}</span> : null}
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[var(--danger-muted)] bg-[var(--danger-muted)]/55 px-4 py-3 text-sm font-medium text-[var(--danger)]"
    >
      {message}
    </div>
  );
}

export function SuccessBox({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="rounded-xl border border-[var(--deal)]/20 bg-[var(--deal-muted)] px-4 py-3 text-sm font-medium text-[var(--deal)]"
    >
      {message}
    </div>
  );
}

/**
 * Compact status / label chip. Text is required so status is never color-only.
 */
export function Badge({
  children,
  tone = "neutral",
  className = "",
  title,
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "accent";
  className?: string;
  /** Optional native tooltip text (e.g. the persisted lastCheckError). */
  title?: string;
}) {
  const tones: Record<NonNullable<typeof tone>, string> = {
    neutral:
      "bg-[var(--surface-muted)] text-[var(--text-muted)]",
    success:
      "bg-[var(--deal-muted)] text-[var(--deal)]",
    warning:
      "bg-[var(--warning-muted)] text-[var(--warning)]",
    accent:
      "bg-[var(--accent-muted)] text-[var(--accent-strong)]",
  };
  return (
    <span
      title={title}
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Consistent page title block used inside AppShell main content.
 */
export function PageHeader({
  title,
  description,
  actions,
  className = "",
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between ${className}`}
    >
      <div className="min-w-0 space-y-1.5">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <div className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            {description}
          </div>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

export function formatPrice(price: number, currency: string | null): string {
  const amount = price.toFixed(2);
  if (!currency) {
    return amount;
  }
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(price);
  } catch {
    // Invalid/unknown currency code (RangeError) — fall back to `CODE amount`.
    return `${currency} ${amount}`;
  }
}

export function formatDateTime(date: Date | null): string {
  if (!date) {
    return "—";
  }
  return date.toLocaleString();
}

/**
 * Dependency-free segmented control (R10): a group of mutually exclusive
 * options rendered as buttons with `aria-pressed` reflecting selection.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  disabled,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-1 shadow-sm"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`min-h-11 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${focusRing} ${
              active
                ? "bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm"
                : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

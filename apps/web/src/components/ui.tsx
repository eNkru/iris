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
 * component primitives stay dependency-free and theme-aware. Visual language:
 * docs/design-md/anthropic/DESIGN.md — ink controls, oat surfaces, hairlines,
 * 10px buttons, no shadows.
 */

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page)]";

export function Button({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[var(--accent)] bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold tracking-[0.01em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] sm:min-h-9 sm:py-2 motion-reduce:transition-none ${focusRing} disabled:cursor-not-allowed disabled:opacity-45 ${className}`}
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
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent-ring)] hover:bg-[var(--surface)] sm:min-h-9 ${focusRing} disabled:cursor-not-allowed disabled:opacity-45 ${className}`}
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
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-transparent bg-transparent px-4 py-2 text-sm font-semibold text-[var(--danger)] transition-colors hover:border-[var(--danger-muted)] hover:bg-[var(--danger-muted)] sm:min-h-9 ${focusRing} disabled:cursor-not-allowed disabled:opacity-45 ${className}`}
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
      className={`min-h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-[15px] text-[var(--text)] placeholder:text-[var(--text-muted)]/75 transition-colors focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]/30 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:py-2 ${className}`}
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
      className={`mb-1.5 block text-[13px] font-semibold tracking-[0.01em] text-[var(--text)] ${className}`}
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
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-current">
      <span
        className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current/25 border-t-current"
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
      className="rounded-lg border border-[var(--danger-muted)] bg-[var(--danger-muted)]/55 px-4 py-3 text-sm font-medium text-[var(--danger)]"
    >
      {message}
    </div>
  );
}

export function SuccessBox({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="rounded-lg border border-[var(--deal)]/20 bg-[var(--deal-muted)] px-4 py-3 text-sm font-medium text-[var(--deal)]"
    >
      {message}
    </div>
  );
}

/**
 * Compact status / label chip. Text is required so status is never color-only.
 * Mono uppercase keeps metadata quiet and editorial (DESIGN.md badge-new).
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
      "border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-muted)]",
    success:
      "border-[var(--deal)]/20 bg-[var(--deal-muted)] text-[var(--deal)]",
    warning:
      "border-[var(--warning)]/25 bg-[var(--warning-muted)] text-[var(--warning)]",
    accent:
      "border-[var(--border-subtle)] bg-[var(--accent-muted)] text-[var(--accent-strong)]",
  };
  return (
    <span
      title={title}
      className={`inline-flex shrink-0 items-center rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.08em] ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Consistent page title block used inside AppShell main content: bold sans
 * heading over a serif reading lead.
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
      className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="min-w-0 space-y-3">
        <h1 className="text-4xl font-bold leading-[1.06] tracking-tight text-[var(--text)] sm:text-[3.25rem]">
          {title}
        </h1>
        {description ? (
          <div className="max-w-2xl font-serif text-lg leading-relaxed text-[var(--text-muted)] sm:text-xl">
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
 * Pill container + ink active pill; touch height stays 44px on mobile.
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
      className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] p-1"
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
            className={`min-h-11 rounded-full px-3 py-1.5 text-[13px] font-semibold tracking-[0.01em] transition-colors sm:min-h-7 sm:px-3.5 sm:py-1 ${focusRing} ${
              active
                ? "bg-[var(--text)] text-[var(--page)]"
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

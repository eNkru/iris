import { authClient } from "@iris/auth/client";
import { useSearchParams } from "react-router";
import { useState, type FormEvent } from "react";
import { ProjectLinks } from "../components/app-footer";
import { BrandMark } from "../components/brand-mark";
import { LanguageToggle } from "../components/language-toggle";
import { ThemeToggle } from "../components/theme-toggle";
import {
  Button,
  ButtonSecondary,
  Card,
  ErrorBox,
  Input,
  Label,
} from "../components/ui";
import { useI18n } from "../lib/i18n";

function LoginForm() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") ?? "/";

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** Shared by the initial submit and the resend button on the sent screen. */
  const sendMagicLink = async (): Promise<boolean> => {
    setError(null);
    setIsSubmitting(true);
    try {
      const { error: authError } = await authClient.signIn.magicLink({
        email: email.trim(),
        callbackURL: `${window.location.origin}${redirectTo}`,
      });

      if (authError) {
        setError(authError.message ?? t("login.sendError"));
        return false;
      }

      return true;
    } catch {
      setError(t("login.sendError"));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!email.trim()) {
      setError(t("login.emailEmpty"));
      return;
    }

    if (await sendMagicLink()) {
      setSent(true);
    }
  };

  /** Actually re-sends the magic link (the address is kept in state). */
  const onResend = async () => {
    if (await sendMagicLink()) {
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3 text-sm text-[var(--text)]">
          {t("login.sent", { email: email.trim() })}
        </div>
        {error ? <ErrorBox message={error} /> : null}
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            onClick={onResend}
            disabled={isSubmitting}
            className="w-full bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
          >
            {isSubmitting ? t("login.sending") : t("login.resend")}
          </Button>
          <ButtonSecondary onClick={() => setSent(false)} className="w-full">
            {t("login.differentEmail")}
          </ButtonSecondary>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="email">{t("login.emailLabel")}</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          placeholder={t("login.emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      {error ? <ErrorBox message={error} /> : null}

      <Button type="submit" disabled={isSubmitting} className="w-full bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]">
        {isSubmitting ? t("login.sending") : t("login.sendLink")}
      </Button>
    </form>
  );
}

export function LoginPage() {
  const { t } = useI18n();
  return (
    <main className="relative flex min-h-screen items-center bg-[var(--page)] px-4 py-16 sm:px-8">
      <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-6 sm:top-6">
        <LanguageToggle />
        <ThemeToggle />
      </div>

      <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-14">
        <section className="hidden space-y-6 lg:block">
          <div className="inline-flex items-center gap-3 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text-muted)] shadow-sm">
            <BrandMark className="h-6 w-6" decorative />
            <span>{t("login.brand")}</span>
          </div>
          <div className="space-y-4">
            <p className="text-sm font-bold uppercase tracking-[.18em] text-[var(--accent-strong)]">
              {t("home.welcome")}
            </p>
            <h1 className="max-w-xl text-5xl font-bold leading-[1.05] tracking-tight text-[var(--text)] xl:text-6xl">
              {t("login.heroTitle")}
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-[var(--text-muted)]">
              {t("login.tagline")}
            </p>
          </div>
          <div className="relative h-52 max-w-xl overflow-hidden rounded-[2rem] border border-[var(--border-subtle)] bg-[linear-gradient(135deg,var(--surface),var(--surface-muted))] p-6 shadow-[0_24px_70px_-50px_rgba(48,40,33,.45)]">
            <div className="absolute -right-6 -top-12 h-48 w-48 rounded-full bg-[var(--accent)]/10 blur-2xl" />
            <div className="relative flex h-full items-end justify-between">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[var(--text-muted)]">{t("login.goodPrice")}</p>
                <p className="text-4xl font-bold tracking-tight text-[var(--deal)]">{t("login.goodDeal")}</p>
              </div>
              <svg viewBox="0 0 250 120" fill="none" className="absolute bottom-2 right-0 h-32 w-64 text-[var(--deal)]" aria-hidden="true">
                <path d="M12 94c24-4 34-8 54-7s34 17 54 5 28-41 47-34 30 29 68-30" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray="0 0" />
                <circle cx="235" cy="28" r="7" fill="var(--accent)" />
              </svg>
            </div>
          </div>
        </section>

        <div className="mx-auto w-full max-w-md space-y-5">
          <Card className="space-y-6 p-6 sm:p-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 lg:hidden">
                <BrandMark className="h-9 w-9" decorative />
                <span className="text-2xl font-bold tracking-tight text-[var(--text)]">
                  {t("login.brand")}
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text)] lg:sr-only">
                {t("login.signInTitle")}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                {t("login.instruction")}
              </p>
            </div>
            <LoginForm />
          </Card>

          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              {t("login.projectLinks")}
            </p>
            <ProjectLinks className="justify-center" />
          </div>
        </div>
      </div>
    </main>
  );
}

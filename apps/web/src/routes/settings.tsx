import { AdminSettingsSection } from "../components/admin-settings-section";
import { AppShell } from "../components/app-shell";
import { AuthGate } from "../components/auth-gate";
import { ChannelsSection } from "../components/channels-section";
import { UserSettingsSection } from "../components/user-settings-section";
import { PageHeader } from "../components/ui";
import { useSession } from "../hooks/use-session";
import { useI18n } from "../lib/i18n";

export function SettingsPage() {
  const { t } = useI18n();
  const { user } = useSession();
  const isAdmin = user?.role === "admin";

  return (
    <AuthGate>
      <AppShell mainClassName="space-y-10">
        <PageHeader
          title={t("settings.title")}
          description={t("settings.signedInAs", {
            email: user?.email ?? "",
            admin: isAdmin ? t("settings.adminSuffix") : "",
          })}
        />

        <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          <section className="py-8 sm:py-10">
            <h2 className="mb-6 text-2xl font-bold tracking-tight text-[var(--text)]">
              {t("settings.alertChannels")}
            </h2>
            <ChannelsSection />
          </section>

          <section className="py-8 sm:py-10">
            <h2 className="mb-6 text-2xl font-bold tracking-tight text-[var(--text)]">
              {t("settings.yourSettings")}
            </h2>
            <UserSettingsSection />
          </section>

          {isAdmin ? (
            <section className="py-8 sm:py-10">
              <h2 className="mb-6 text-2xl font-bold tracking-tight text-[var(--text)]">
                {t("settings.globalAdmin")}
              </h2>
              <AdminSettingsSection />
            </section>
          ) : null}
        </div>
      </AppShell>
    </AuthGate>
  );
}

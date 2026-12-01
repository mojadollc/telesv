import { requireAuth } from "@/lib/session";
import { can } from "@/lib/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { NotificationPreferencesClient } from "@/components/modules/notifications/notification-preferences-client";
import { NotificationSettingsClient } from "@/components/modules/notifications/notification-settings-client";
import { NotificationHistoryClient } from "@/components/modules/notifications/notification-history-client";
import { PushNotificationToggle } from "@/components/modules/notifications/push-notification-toggle";

export const metadata = { title: "Notification Settings – TELECENTRIX" };

export default async function NotificationSettingsPage() {
  const session = await requireAuth();
  const isAdmin = can(session.user.role, "settings:update");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notification Settings"
        subtitle="Manage how and when you receive notifications"
        backHref="/dashboard/settings/profile"
      />

      <div className="space-y-8">
        <section>
          <h2 className="text-base font-semibold text-brand-primary mb-4">My Preferences</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Choose which notifications you receive and through which channels.
            These settings only affect your own account.
          </p>
          <div className="card p-5 mb-6">
            <PushNotificationToggle />
          </div>
          <NotificationPreferencesClient />
        </section>

        {isAdmin && (
          <>
            <hr className="border-border" />
            <section>
              <h2 className="text-base font-semibold text-brand-primary mb-4">Global Notification Controls</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Enable or disable notification types platform-wide. Disabling a type prevents it from being sent to any user.
              </p>
              <NotificationSettingsClient />
            </section>

            <hr className="border-border" />
            <section>
              <h2 className="text-base font-semibold text-brand-primary mb-4">Delivery History</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Audit log of all notification delivery attempts across all channels.
              </p>
              <NotificationHistoryClient />
            </section>
          </>
        )}
      </div>
    </div>
  );
}

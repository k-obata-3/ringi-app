import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notificationRepository } from "@/repositories/notificationRepository";
import { AppShell } from "@/components/AppShell";
import type { NotificationPayload, NotificationType } from "@/lib/types";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const notifications = await notificationRepository.findByUser(session.user.id);
  const initialNotifications = notifications.map((n) => {
    const payload = JSON.parse(n.payload) as NotificationPayload;
    return {
      id: n.id,
      type: n.type as NotificationType,
      message: payload.message,
      requestId: payload.requestId,
      action: payload.action,
      readAt: n.readAt ? n.readAt.toISOString() : null,
      createdAt: n.createdAt.toISOString(),
    };
  });

  return (
    <AppShell user={session.user} initialNotifications={initialNotifications}>
      {children}
    </AppShell>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { Card, ListGroup } from "react-bootstrap";
import { useNotificationStore, type ClientNotification } from "@/store/notificationStore";

export function NotificationPanel() {
  const router = useRouter();
  const { notifications, markRead } = useNotificationStore();
  const unread = notifications.filter((n) => !n.readAt);
  const recent = unread.slice(0, 3);

  async function handleClick(n: ClientNotification) {
    markRead(n.id);
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: n.id }),
    });
    if (n.requestId) {
      router.push(`/requests/${n.requestId}`);
    }
    router.refresh();
  }

  return (
    <Card className="mb-4">
      <Card.Header className="fw-bold">
        未読通知 {unread.length}件
      </Card.Header>
      {recent.length === 0 ? (
        <Card.Body className="text-muted small">
          未読通知はありません
        </Card.Body>
      ) : (
        <ListGroup variant="flush">
          {recent.map((n) => (
            <ListGroup.Item
              key={n.id}
              action
              onClick={() => handleClick(n)}
              className="small"
            >
              {n.message}
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}
      {unread.length > 3 && (
        <Card.Footer className="text-muted small">
          他{unread.length - 3}件の通知があります
        </Card.Footer>
      )}
    </Card>
  );
}

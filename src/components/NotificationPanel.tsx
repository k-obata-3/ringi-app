"use client";

import { useRouter } from "next/navigation";
import { Card, ListGroup } from "react-bootstrap";
import { useNotificationStore, type ClientNotification } from "@/store/notificationStore";
import { truncateText } from "@/lib/format";

const MESSAGE_MAX_LENGTH = 40;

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
      // 差戻し通知はそのまま編集画面へ遷移させ、修正して再申請しやすくする
      const path =
        n.action === "sendBack"
          ? `/requests/${n.requestId}?mode=edit`
          : `/requests/${n.requestId}`;
      router.push(path);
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
              {truncateText(n.message, MESSAGE_MAX_LENGTH)}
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

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Badge, Button, Dropdown, Navbar } from "react-bootstrap";
import { useNotificationStore, type ClientNotification } from "@/store/notificationStore";
import { AppToastContainer } from "@/components/ToastContainer";

interface ShellUser {
  id: string;
  name?: string | null;
  email?: string | null;
  role: "ADMIN" | "EMPLOYEE";
}

export function AppShell({
  user,
  initialNotifications,
  children,
}: {
  user: ShellUser;
  initialNotifications: ClientNotification[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { notifications, setNotifications, markRead } = useNotificationStore();

  useEffect(() => {
    setNotifications(initialNotifications);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialNotifications]);

  const unread = notifications.filter((n) => !n.readAt);
  const recent = unread.slice(0, 3);

  async function handleNotificationClick(n: ClientNotification) {
    if (!n.readAt) {
      markRead(n.id);
      await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: n.id }),
      });
    }
    if (n.requestId) {
      router.push(`/requests/${n.requestId}`);
    }
    router.refresh();
  }

  const navLinks = [
    { href: "/dashboard", label: "ダッシュボード" },
    { href: "/requests/new", label: "新規申請" },
  ];
  if (user.role === "ADMIN") {
    navLinks.push(
      { href: "/admin/users", label: "ユーザー管理" },
      { href: "/admin/templates", label: "テンプレート管理" }
    );
  }

  return (
    <div className="app-shell">
      <AppToastContainer />
      <aside className={`app-sidebar p-3 ${sidebarOpen ? "open" : ""}`}>
        <div className="fw-bold fs-5 text-white mb-4">稟議申請アプリ</div>
        <nav className="d-flex flex-column gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? "active" : ""}
              onClick={() => setSidebarOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="app-main">
        <Navbar bg="white" className="border-bottom px-3 py-2" expand={false}>
          <Button
            variant="outline-secondary"
            size="sm"
            className="d-md-none me-2"
            onClick={() => setSidebarOpen((v) => !v)}
          >
            ☰
          </Button>
          <Navbar.Brand className="d-md-none">稟議申請アプリ</Navbar.Brand>
          <div className="ms-auto d-flex align-items-center gap-3">
            <Dropdown align="end">
              <Dropdown.Toggle
                variant="outline-secondary"
                size="sm"
                id="notification-dropdown"
              >
                通知
                {unread.length > 0 && (
                  <Badge bg="danger" className="ms-1">
                    {unread.length}
                  </Badge>
                )}
              </Dropdown.Toggle>
              <Dropdown.Menu style={{ minWidth: 320 }}>
                <Dropdown.Header>
                  未読通知 {unread.length}件
                </Dropdown.Header>
                {recent.length === 0 && (
                  <div className="px-3 py-2 text-muted small">
                    未読通知はありません
                  </div>
                )}
                {recent.map((n) => (
                  <Dropdown.Item
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                  >
                    <div className="small">{n.message}</div>
                  </Dropdown.Item>
                ))}
                {unread.length > 3 && (
                  <div className="px-3 py-2 text-muted small">
                    他{unread.length - 3}件の通知があります
                  </div>
                )}
              </Dropdown.Menu>
            </Dropdown>
            <span className="text-muted small d-none d-sm-inline">
              {user.name}（{user.role === "ADMIN" ? "管理者" : "社員"}）
            </span>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              ログアウト
            </Button>
          </div>
        </Navbar>
        <main className="p-3 p-md-4">{children}</main>
      </div>
    </div>
  );
}

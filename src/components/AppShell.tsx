"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button, Navbar } from "react-bootstrap";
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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { setNotifications } = useNotificationStore();

  useEffect(() => {
    setNotifications(initialNotifications);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialNotifications]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: "/dashboard", label: "ダッシュボード" },
    { href: "/requests", label: "稟議一覧" },
    { href: "/requests/new", label: "新規申請" },
  ];
  if (user.role === "ADMIN") {
    navLinks.push(
      { href: "/admin/users", label: "ユーザー管理" },
      { href: "/admin/templates", label: "テンプレート管理" }
    );
  }

  // 詳細・編集画面(例: /requests/{id}, /admin/users/{id})の表示中も、
  // 対応する一覧のナビ項目をactiveのままにする
  // (/requests/newだけは専用のナビ項目があるため、/requestsの対象から除外する)
  const isNavLinkActive = (href: string) => {
    if (href === "/requests") {
      return (
        pathname === "/requests" ||
        (pathname.startsWith("/requests/") && !pathname.startsWith("/requests/new"))
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="app-shell">
      <AppToastContainer />
      {sidebarOpen && (
        <div
          className="app-sidebar-backdrop app-mobile-only"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`app-sidebar p-3 d-flex flex-column ${sidebarOpen ? "open" : ""}`}>
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div className="fw-bold fs-5 text-white">稟議申請アプリ</div>
          <button
            type="button"
            className="app-sidebar-close app-mobile-only"
            onClick={() => setSidebarOpen(false)}
            aria-label="メニューを閉じる"
          >
            ✕
          </button>
        </div>
        <nav className="d-flex flex-column gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isNavLinkActive(link.href) ? "active" : ""}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="app-sidebar-footer mt-auto pt-3">
          <div className="text-white-50 small mb-2 px-1">
            {user.name}（{user.role === "ADMIN" ? "管理者" : "社員"}）
          </div>
          <Button
            variant="outline-light"
            size="sm"
            className="w-100"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            ログアウト
          </Button>
        </div>
      </aside>

      <div className="app-main">
        <Navbar bg="white" className="border-bottom px-2 py-2 app-mobile-only">
          <Button
            variant="outline-secondary"
            className="app-icon-button me-2"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="メニューを開く"
          >
            ☰
          </Button>
          <Navbar.Brand className="fs-6 mb-0">稟議申請アプリ</Navbar.Brand>
        </Navbar>
        <main className="p-3 p-md-4">{children}</main>
      </div>
    </div>
  );
}

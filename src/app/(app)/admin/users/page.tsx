"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Badge, Button, Card, Table } from "react-bootstrap";
import { useToastStore } from "@/store/toastStore";
import { truncateText } from "@/lib/format";

const USER_NAME_MAX_LENGTH = 20;

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
  isActive: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const pushToast = useToastStore((s) => s.push);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/users");
    const json = await res.json();
    if (json.ok) {
      setUsers(json.data.users);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleToggleActive(user: UserRow) {
    const res = await fetch("/api/admin/users/toggle-active", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id }),
    });
    const json = await res.json();
    if (!json.ok) {
      pushToast("danger", json.error?.message ?? "更新に失敗しました");
      return;
    }
    pushToast("success", "更新しました");
    load();
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">ユーザー管理</h1>
        <Link href="/admin/users/new" className="btn btn-primary">
          新規登録
        </Link>
      </div>

      {loading ? (
        <p>読み込み中...</p>
      ) : (
        <>
          {/* デスクトップ/タブレット: テーブル表示 */}
          <div className="d-none d-md-block table-responsive">
            <Table className="bg-white align-middle">
              <thead>
                <tr>
                  <th>氏名</th>
                  <th>メールアドレス</th>
                  <th>ロール</th>
                  <th>状態</th>
                  <th>作成日</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{truncateText(u.name, USER_NAME_MAX_LENGTH)}</td>
                    <td>{u.email}</td>
                    <td>{u.role === "ADMIN" ? "管理者" : "社員"}</td>
                    <td>
                      <Badge bg={u.isActive ? "success" : "secondary"}>
                        {u.isActive ? "有効" : "無効"}
                      </Badge>
                    </td>
                    <td>{new Date(u.createdAt).toLocaleDateString("ja-JP")}</td>
                    <td className="d-flex gap-2">
                      <Link
                        href={`/admin/users/${u.id}`}
                        className="btn btn-sm btn-outline-secondary"
                      >
                        編集
                      </Link>
                      <Button
                        size="sm"
                        variant={u.isActive ? "outline-danger" : "outline-success"}
                        onClick={() => handleToggleActive(u)}
                        disabled={u.id === currentUserId}
                        title={
                          u.id === currentUserId
                            ? "自分自身は無効化できません"
                            : undefined
                        }
                      >
                        {u.isActive ? "無効化" : "有効化"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {/* モバイル: カード表示 */}
          <div className="d-md-none d-flex flex-column gap-2">
            {users.map((u) => (
              <Card key={u.id}>
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <Card.Title as="div" className="h6 mb-0">
                      {truncateText(u.name, USER_NAME_MAX_LENGTH)}
                    </Card.Title>
                    <Badge bg={u.isActive ? "success" : "secondary"}>
                      {u.isActive ? "有効" : "無効"}
                    </Badge>
                  </div>
                  <dl className="row mb-2 small">
                    <dt className="col-5 text-muted fw-normal">
                      メールアドレス
                    </dt>
                    <dd className="col-7 mb-1 text-break">{u.email}</dd>
                    <dt className="col-5 text-muted fw-normal">ロール</dt>
                    <dd className="col-7 mb-1">
                      {u.role === "ADMIN" ? "管理者" : "社員"}
                    </dd>
                    <dt className="col-5 text-muted fw-normal">作成日</dt>
                    <dd className="col-7 mb-0">
                      {new Date(u.createdAt).toLocaleDateString("ja-JP")}
                    </dd>
                  </dl>
                  <div className="d-flex gap-2">
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="btn btn-outline-secondary flex-fill"
                    >
                      編集
                    </Link>
                    <Button
                      variant={u.isActive ? "outline-danger" : "outline-success"}
                      className="flex-fill"
                      onClick={() => handleToggleActive(u)}
                      disabled={u.id === currentUserId}
                    >
                      {u.isActive ? "無効化" : "有効化"}
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

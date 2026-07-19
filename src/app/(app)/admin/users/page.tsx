"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Form, Modal, Table } from "react-bootstrap";
import { useToastStore } from "@/store/toastStore";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
  isActive: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const pushToast = useToastStore((s) => s.push);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"ADMIN" | "EMPLOYEE">("EMPLOYEE");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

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

  function openCreate() {
    setEditing(null);
    setName("");
    setEmail("");
    setRole("EMPLOYEE");
    setPassword("");
    setFieldErrors({});
    setShowModal(true);
  }

  function openEdit(user: UserRow) {
    setEditing(user);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    setPassword("");
    setFieldErrors({});
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});

    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing?.id,
        name,
        email,
        role,
        password: password || undefined,
      }),
    });
    const json = await res.json();
    setSubmitting(false);

    if (!json.ok) {
      setFieldErrors(json.error?.fieldErrors ?? {});
      pushToast("danger", json.error?.message ?? "保存に失敗しました");
      return;
    }

    pushToast("success", "保存しました");
    setShowModal(false);
    load();
  }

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
        <Button onClick={openCreate}>新規登録</Button>
      </div>

      {loading ? (
        <p>読み込み中...</p>
      ) : (
        <div className="table-responsive">
          <Table hover className="bg-white align-middle">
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
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role === "ADMIN" ? "管理者" : "社員"}</td>
                  <td>
                    <Badge bg={u.isActive ? "success" : "secondary"}>
                      {u.isActive ? "有効" : "無効"}
                    </Badge>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString("ja-JP")}</td>
                  <td className="d-flex gap-2">
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      onClick={() => openEdit(u)}
                    >
                      編集
                    </Button>
                    <Button
                      size="sm"
                      variant={u.isActive ? "outline-danger" : "outline-success"}
                      onClick={() => handleToggleActive(u)}
                    >
                      {u.isActive ? "無効化" : "有効化"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>
              {editing ? "ユーザー編集" : "ユーザー新規登録"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3" controlId="userName">
              <Form.Label>氏名</Form.Label>
              <Form.Control
                value={name}
                onChange={(e) => setName(e.target.value)}
                isInvalid={!!fieldErrors.name}
              />
              <Form.Control.Feedback type="invalid">
                {fieldErrors.name?.join(", ")}
              </Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3" controlId="userEmail">
              <Form.Label>メールアドレス</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                isInvalid={!!fieldErrors.email}
              />
              <Form.Control.Feedback type="invalid">
                {fieldErrors.email?.join(", ")}
              </Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3" controlId="userRole">
              <Form.Label>ロール</Form.Label>
              <Form.Select
                value={role}
                onChange={(e) => setRole(e.target.value as "ADMIN" | "EMPLOYEE")}
              >
                <option value="EMPLOYEE">社員</option>
                <option value="ADMIN">管理者</option>
              </Form.Select>
            </Form.Group>
            <Form.Group controlId="userPassword">
              <Form.Label>
                パスワード{editing ? "（変更する場合のみ入力）" : ""}
              </Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                isInvalid={!!fieldErrors.password}
              />
              <Form.Control.Feedback type="invalid">
                {fieldErrors.password?.join(", ")}
              </Form.Control.Feedback>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowModal(false)}>
              キャンセル
            </Button>
            <Button type="submit" disabled={submitting}>
              保存
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

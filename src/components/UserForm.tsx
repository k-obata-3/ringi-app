"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Form } from "react-bootstrap";
import { useToastStore } from "@/store/toastStore";

interface InitialUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
}

export function UserForm({
  mode,
  initialUser,
  isSelf = false,
}: {
  mode: "new" | "edit";
  initialUser?: InitialUser;
  isSelf?: boolean;
}) {
  const router = useRouter();
  const pushToast = useToastStore((s) => s.push);

  const [name, setName] = useState(initialUser?.name ?? "");
  const [email, setEmail] = useState(initialUser?.email ?? "");
  const [role, setRole] = useState<"ADMIN" | "EMPLOYEE">(
    initialUser?.role ?? "EMPLOYEE"
  );
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});

    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: initialUser?.id,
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
    router.push("/admin/users");
  }

  return (
    <Card>
      <Card.Body>
        <Form onSubmit={handleSubmit}>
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
              disabled={isSelf}
            >
              <option value="EMPLOYEE">社員</option>
              <option value="ADMIN">管理者</option>
            </Form.Select>
            {isSelf && (
              <Form.Text className="text-muted">
                自分自身のロールは変更できません
              </Form.Text>
            )}
          </Form.Group>
          <Form.Group className="mb-4" controlId="userPassword">
            <Form.Label>
              パスワード{mode === "edit" ? "（変更する場合のみ入力）" : ""}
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

          <div className="d-flex gap-2 modal-footer-responsive">
            <Button
              variant="outline-secondary"
              onClick={() => router.push("/admin/users")}
              type="button"
            >
              キャンセル
            </Button>
            <Button type="submit" disabled={submitting}>
              保存
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, Form, Table } from "react-bootstrap";
import { RequestStatusBadge, ApprovalStatusBadge } from "@/components/StatusBadge";
import { useToastStore } from "@/store/toastStore";
import type { RequestDetailDTO } from "@/lib/dto";

interface AuditLogEntry {
  id: string;
  createdAt: string;
  action: string;
  userName: string | null;
}

const ACTION_LABEL: Record<string, string> = {
  REQUEST_DRAFT_CREATED: "下書き作成",
  REQUEST_DRAFT_UPDATED: "下書き更新",
  REQUEST_DRAFT_DELETED: "下書き削除",
  REQUEST_SUBMITTED: "申請",
  REQUEST_APPROVED: "承認",
  REQUEST_REJECTED: "却下",
  SENT_BACK: "差戻し",
};

export function RequestDetailView({
  request,
  auditLogs,
  currentUserId,
}: {
  request: RequestDetailDTO;
  auditLogs: AuditLogEntry[];
  currentUserId: string;
}) {
  const router = useRouter();
  const pushToast = useToastStore((s) => s.push);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const myApproval = request.approvals.find(
    (a) => a.approverId === currentUserId
  );
  const canDecide =
    request.status === "PENDING" &&
    myApproval !== undefined &&
    myApproval.status === "PENDING";

  async function handleDecision(action: "approve" | "reject" | "sendBack") {
    setSubmitting(action);
    setError(null);
    try {
      const res = await fetch("/api/requests/approval", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, requestId: request.id, comment }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error?.message ?? "処理に失敗しました");
        pushToast("danger", json.error?.message ?? "処理に失敗しました");
        setSubmitting(null);
        return;
      }
      pushToast("success", "処理が完了しました");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("通信エラーが発生しました");
      setSubmitting(null);
    }
  }

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4">
        <h1 className="h3 mb-0">{request.title}</h1>
        <RequestStatusBadge status={request.status} />
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="mb-4">
        <Card.Header>申請内容</Card.Header>
        <Card.Body>
          <dl className="row mb-0">
            <dt className="col-sm-3">申請種類</dt>
            <dd className="col-sm-9">{request.type}</dd>
            <dt className="col-sm-3">申請者</dt>
            <dd className="col-sm-9">{request.requestedByName}</dd>
            <dt className="col-sm-3">申請日</dt>
            <dd className="col-sm-9">
              {new Date(request.requestedAt).toLocaleString("ja-JP")}
            </dd>
            {request.jsonData.map((f) => (
              <div className="contents" key={f.key}>
                <dt className="col-sm-3">{f.label}</dt>
                <dd className="col-sm-9">{String(f.value ?? "")}</dd>
              </div>
            ))}
          </dl>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header>承認状況</Card.Header>
        <Table className="mb-0" responsive>
          <thead>
            <tr>
              <th>順序</th>
              <th>承認者</th>
              <th>ステータス</th>
              <th>コメント</th>
              <th>実施日</th>
            </tr>
          </thead>
          <tbody>
            {request.approvals
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((a) => (
                <tr key={a.id}>
                  <td>{a.order}</td>
                  <td>{a.approverName}</td>
                  <td>
                    <ApprovalStatusBadge status={a.status} />
                  </td>
                  <td>{a.comment ?? ""}</td>
                  <td>
                    {a.decidedAt
                      ? new Date(a.decidedAt).toLocaleString("ja-JP")
                      : ""}
                  </td>
                </tr>
              ))}
          </tbody>
        </Table>
      </Card>

      <Card className="mb-4">
        <Card.Header>操作履歴</Card.Header>
        <Table className="mb-0" responsive>
          <thead>
            <tr>
              <th>日時</th>
              <th>実施者</th>
              <th>アクション</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log) => (
              <tr key={log.id}>
                <td>{new Date(log.createdAt).toLocaleString("ja-JP")}</td>
                <td>{log.userName ?? "-"}</td>
                <td>{ACTION_LABEL[log.action] ?? log.action}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      {canDecide && (
        <Card>
          <Card.Header>承認アクション</Card.Header>
          <Card.Body>
            <Form.Group className="mb-3" controlId="comment">
              <Form.Label>コメント（任意）</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </Form.Group>
            <div className="d-flex gap-2">
              <Button
                variant="success"
                disabled={submitting !== null}
                onClick={() => handleDecision("approve")}
              >
                承認する
              </Button>
              <Button
                variant="warning"
                disabled={submitting !== null}
                onClick={() => handleDecision("sendBack")}
              >
                差戻す
              </Button>
              <Button
                variant="danger"
                disabled={submitting !== null}
                onClick={() => handleDecision("reject")}
              >
                却下する
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}

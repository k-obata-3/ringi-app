"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, Form } from "react-bootstrap";
import { RequestStatusBadge } from "@/components/StatusBadge";
import { ApprovalTimeline } from "@/components/ApprovalTimeline";
import { ActivityTimeline, type AuditLogEntry } from "@/components/ActivityTimeline";
import { useToastStore } from "@/store/toastStore";
import { formatFieldValueForDisplay } from "@/lib/requestFormValidation";
import { truncateText } from "@/lib/format";
import type { RequestDetailDTO } from "@/lib/dto";

const TYPE_MAX_LENGTH = 15;
const USER_NAME_MAX_LENGTH = 20;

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

  const commentRequired = comment.trim().length === 0;

  async function handleDecision(action: "approve" | "reject" | "sendBack") {
    if ((action === "reject" || action === "sendBack") && commentRequired) {
      setError("却下・差戻しの場合はコメントの入力が必須です");
      return;
    }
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
      <div className="mb-4">
        <div className="d-flex align-items-center flex-wrap gap-3 mb-2">
          <h1 className="h3 mb-0">{request.title}</h1>
          <RequestStatusBadge status={request.status} />
        </div>
        <div className="d-flex flex-wrap column-gap-4 row-gap-1 small text-muted">
          <span>
            申請種類:{" "}
            <span className="text-body fw-medium">
              {truncateText(request.type, TYPE_MAX_LENGTH)}
            </span>
          </span>
          <span>
            申請者:{" "}
            <span className="text-body fw-medium">
              {truncateText(request.requestedByName, USER_NAME_MAX_LENGTH)}
            </span>
          </span>
          <span>
            申請日:{" "}
            <span className="text-body fw-medium">
              {new Date(request.requestedAt).toLocaleString("ja-JP")}
            </span>
          </span>
          {request.totalApprovers > 0 && (
            <span>
              承認状況:{" "}
              <span className="text-body fw-medium">
                {request.approvedCount}/{request.totalApprovers}
              </span>
            </span>
          )}
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <Card>
            <Card.Header>申請内容</Card.Header>
            <Card.Body>
              {request.jsonData.length === 0 ? (
                <p className="text-muted small mb-0">入力項目はありません。</p>
              ) : (
                <div className="row g-3">
                  {request.jsonData.map((f) => (
                    <div
                      className={
                        f.inputType === "textarea" ? "col-12" : "col-12 col-md-6"
                      }
                      key={f.key}
                    >
                      <div className="small text-muted mb-1">{f.label}</div>
                      <div
                        className="fw-medium"
                        style={{ whiteSpace: "pre-wrap" }}
                      >
                        {formatFieldValueForDisplay(f)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>

          {canDecide && (
            <Card className="mt-4">
              <Card.Header>承認アクション</Card.Header>
              <Card.Body>
                <Form.Group className="mb-3" controlId="comment">
                  <Form.Label>
                    コメント
                    <span className="text-muted fw-normal">
                      （却下・差戻しの場合は必須）
                    </span>
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </Form.Group>
                <div className="d-flex flex-column flex-sm-row gap-2">
                  <Button
                    variant="success"
                    className="flex-sm-fill py-2"
                    disabled={submitting !== null}
                    onClick={() => handleDecision("approve")}
                  >
                    承認する
                  </Button>
                  <Button
                    variant="warning"
                    className="flex-sm-fill py-2"
                    disabled={submitting !== null || commentRequired}
                    onClick={() => handleDecision("sendBack")}
                  >
                    差戻す
                  </Button>
                  <Button
                    variant="danger"
                    className="flex-sm-fill py-2"
                    disabled={submitting !== null || commentRequired}
                    onClick={() => handleDecision("reject")}
                  >
                    却下する
                  </Button>
                </div>
              </Card.Body>
            </Card>
          )}
        </div>

        <div className="col-12 col-xl-4">
          <Card className="mb-4">
            <Card.Header>承認状況</Card.Header>
            <Card.Body>
              <ApprovalTimeline approvals={request.approvals} />
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>操作履歴</Card.Header>
            <Card.Body>
              <ActivityTimeline logs={auditLogs} />
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}

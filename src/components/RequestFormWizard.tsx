"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  Form,
  ListGroup,
  ProgressBar,
} from "react-bootstrap";
import { useToastStore } from "@/store/toastStore";
import { canSubmitRequest } from "@/lib/requestFormValidation";
import type { RequestFieldValue, TemplateFieldDef } from "@/lib/types";
import { ApprovalStatusBadge } from "@/components/StatusBadge";

interface TemplateSummary {
  id: string;
  name: string;
  fields: TemplateFieldDef[];
}

interface ApproverCandidate {
  id: string;
  name: string;
}

interface ExistingApproval {
  approverId: string;
  approverName: string;
  order: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SENT_BACK";
  comment: string | null;
}

const STEP_LABELS = ["基本情報", "入力項目", "承認者選択"];

export function RequestFormWizard({
  mode,
  requestId,
  status,
  templates,
  approverCandidates,
  initialTitle = "",
  initialTypeId = "",
  initialFields = [],
  initialApproverIds = [],
  existingApprovals = [],
}: {
  mode: "new" | "edit";
  requestId?: string;
  status?: "DRAFT" | "SENT_BACK";
  templates: TemplateSummary[];
  approverCandidates: ApproverCandidate[];
  initialTitle?: string;
  initialTypeId?: string;
  initialFields?: RequestFieldValue[];
  initialApproverIds?: string[];
  existingApprovals?: ExistingApproval[];
}) {
  const router = useRouter();
  const pushToast = useToastStore((s) => s.push);

  const [step, setStep] = useState(0);
  const [title, setTitle] = useState(initialTitle);
  const [typeId, setTypeId] = useState(initialTypeId);
  const [fields, setFields] = useState<RequestFieldValue[]>(initialFields);
  const [approverIds, setApproverIds] = useState<string[]>(initialApproverIds);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const approversLocked = mode === "edit" && status === "SENT_BACK";
  const selectedTemplate = templates.find((t) => t.id === typeId);

  function handleSelectTemplate(id: string) {
    setTypeId(id);
    const template = templates.find((t) => t.id === id);
    if (template) {
      setFields(
        template.fields.map((f) => ({
          ...f,
          value: f.inputType === "number" ? "" : "",
        }))
      );
    }
  }

  function updateFieldValue(key: string, value: string) {
    setFields((prev) =>
      prev.map((f) => (f.key === key ? { ...f, value } : f))
    );
  }

  function toggleApprover(id: string) {
    setApproverIds((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }

  const canSubmit = useMemo(
    () =>
      canSubmitRequest({
        title,
        typeId,
        approverIds,
        fields,
        approversLocked,
      }),
    [title, typeId, approverIds, fields, approversLocked]
  );

  async function callApi(action: string) {
    setSubmitting(action);
    setError(null);

    const payload: Record<string, unknown> = {
      action,
      title,
      type: selectedTemplate?.name ?? "",
      typeId,
      jsonData: fields,
      approverIds,
    };
    if (requestId) payload.requestId = requestId;

    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!json.ok) {
        setError(json.error?.message ?? "エラーが発生しました");
        pushToast("danger", json.error?.message ?? "処理に失敗しました");
        setSubmitting(null);
        return;
      }

      pushToast("success", "処理が完了しました");
      const newId = json.data?.request?.id ?? requestId;
      router.push(`/requests/${newId}`);
      router.refresh();
    } catch {
      setError("通信エラーが発生しました");
      pushToast("danger", "通信エラーが発生しました");
      setSubmitting(null);
    }
  }

  async function handleDeleteDraft() {
    if (!requestId) return;
    if (!confirm("この下書きを削除しますか？")) return;
    setSubmitting("deleteDraft");
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "deleteDraft", requestId }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error?.message ?? "削除に失敗しました");
        pushToast("danger", json.error?.message ?? "削除に失敗しました");
        setSubmitting(null);
        return;
      }
      pushToast("success", "下書きを削除しました");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("通信エラーが発生しました");
      setSubmitting(null);
    }
  }

  return (
    <Card>
      <Card.Body>
        <ProgressBar
          now={((step + 1) / 3) * 100}
          label={`ステップ ${step + 1}/3: ${STEP_LABELS[step]}`}
          className="mb-4"
        />

        {error && <Alert variant="danger">{error}</Alert>}

        {step === 0 && (
          <div>
            <Form.Group className="mb-3" controlId="title">
              <Form.Label>タイトル</Form.Label>
              <Form.Control
                value={title}
                maxLength={100}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例: 備品購入の稟議"
              />
              <Form.Text className="text-muted">
                1〜100文字で入力してください
              </Form.Text>
            </Form.Group>
            <Form.Group controlId="template">
              <Form.Label>申請種類</Form.Label>
              <Form.Select
                value={typeId}
                onChange={(e) => handleSelectTemplate(e.target.value)}
              >
                <option value="">選択してください</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </div>
        )}

        {step === 1 && (
          <div>
            {fields.length === 0 && (
              <p className="text-muted">
                申請種類を選択すると入力項目が表示されます。
              </p>
            )}
            {fields.map((f) => (
              <Form.Group className="mb-3" controlId={f.key} key={f.key}>
                <Form.Label>
                  {f.label}
                  {f.required && <span className="text-danger"> *</span>}
                </Form.Label>
                {f.inputType === "textarea" ? (
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={(f.value as string) ?? ""}
                    onChange={(e) => updateFieldValue(f.key, e.target.value)}
                  />
                ) : (
                  <Form.Control
                    type={
                      f.inputType === "number"
                        ? "number"
                        : f.inputType === "date"
                        ? "date"
                        : "text"
                    }
                    value={(f.value as string) ?? ""}
                    onChange={(e) => updateFieldValue(f.key, e.target.value)}
                  />
                )}
              </Form.Group>
            ))}
          </div>
        )}

        {step === 2 && (
          <div>
            {approversLocked ? (
              <div>
                <p className="text-muted small">
                  差戻し状態のため、承認者の変更はできません。前回の承認状況を表示しています。
                </p>
                <ListGroup>
                  {existingApprovals
                    .slice()
                    .sort((a, b) => a.order - b.order)
                    .map((a) => (
                      <ListGroup.Item
                        key={a.approverId}
                        className="d-flex justify-content-between align-items-center"
                      >
                        <span>
                          {a.order}. {a.approverName}
                        </span>
                        <ApprovalStatusBadge status={a.status} />
                      </ListGroup.Item>
                    ))}
                </ListGroup>
              </div>
            ) : (
              <div>
                <p className="text-muted small">
                  承認者を選択した順に承認順序として記録されます（1名以上必須）
                </p>
                <ListGroup>
                  {approverCandidates.map((u) => {
                    const idx = approverIds.indexOf(u.id);
                    return (
                      <ListGroup.Item
                        key={u.id}
                        action
                        active={idx >= 0}
                        onClick={() => toggleApprover(u.id)}
                        className="d-flex justify-content-between align-items-center"
                      >
                        <Form.Check
                          type="checkbox"
                          readOnly
                          checked={idx >= 0}
                          label={u.name}
                        />
                        {idx >= 0 && <span>順序: {idx + 1}</span>}
                      </ListGroup.Item>
                    );
                  })}
                </ListGroup>
              </div>
            )}
          </div>
        )}

        <div className="d-flex justify-content-between mt-4">
          <Button
            variant="outline-secondary"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            戻る
          </Button>
          {step < 2 ? (
            <Button onClick={() => setStep((s) => Math.min(2, s + 1))}>
              次へ
            </Button>
          ) : (
            <div className="d-flex gap-2">
              {mode === "edit" && status === "DRAFT" && (
                <Button
                  variant="outline-danger"
                  disabled={submitting !== null}
                  onClick={handleDeleteDraft}
                >
                  下書きを削除
                </Button>
              )}
              {(mode === "new" || status === "DRAFT") && (
                <Button
                  variant="secondary"
                  disabled={submitting !== null}
                  onClick={() => callApi("saveDraft")}
                >
                  {submitting === "saveDraft" ? "保存中..." : "下書き保存"}
                </Button>
              )}
              <Button
                variant="primary"
                disabled={!canSubmit || submitting !== null}
                onClick={() =>
                  callApi(status === "SENT_BACK" ? "resubmit" : "submit")
                }
              >
                {submitting === "submit" || submitting === "resubmit"
                  ? "送信中..."
                  : status === "SENT_BACK"
                  ? "再申請する"
                  : "申請する"}
              </Button>
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}

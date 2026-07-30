"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, Form, ListGroup } from "react-bootstrap";
import { useToastStore } from "@/store/toastStore";
import {
  getMissingRequiredFieldLabels,
  formatDateValueForDisplay,
} from "@/lib/requestFormValidation";
import type { RequestFieldValue, TemplateFieldDef } from "@/lib/types";
import { ApprovalStatusBadge } from "@/components/StatusBadge";
import { StepIndicator } from "@/components/StepIndicator";
import { ApproverPicker } from "@/components/ApproverPicker";
import { truncateText } from "@/lib/format";

const COMMENT_MAX_LENGTH = 50;
const TEMPLATE_NAME_MAX_LENGTH = 20;

interface TemplateSummary {
  id: string;
  name: string;
  fields: TemplateFieldDef[];
}

interface ApproverCandidate {
  id: string;
  name: string;
  email?: string;
}

interface ExistingApproval {
  approverId: string;
  approverName: string;
  order: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SENT_BACK";
  comment: string | null;
}

const STEP_LABELS = ["基本情報", "入力項目", "承認者選択", "内容確認"];
const LAST_STEP = STEP_LABELS.length - 1;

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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const approversLocked = mode === "edit" && status === "SENT_BACK";
  const selectedTemplate = templates.find((t) => t.id === typeId);

  function handleSelectTemplate(id: string) {
    setTypeId(id);
    const template = templates.find((t) => t.id === id);
    if (template) {
      setFields(
        template.fields.map((f) => ({
          ...f,
          value: f.value ?? "",
        }))
      );
    }
  }

  function updateFieldValue(key: string, value: string) {
    setFields((prev) =>
      prev.map((f) => (f.key === key ? { ...f, value } : f))
    );
  }

  // 日付入力欄はどこをクリックしてもカレンダーが開くようにする
  // （デフォルトではカレンダーアイコン部分をクリックしないと開かないため）
  function handleDateInputClick(e: React.MouseEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    if (typeof input.showPicker === "function") {
      try {
        input.showPicker();
      } catch {
        // ユーザー操作以外から呼ばれた場合など、失敗しても無視して問題ない
      }
    }
  }

  function toggleApprover(id: string) {
    setApproverIds((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }

  // 申請ボタン押下時にクライアント側で入力チェックを行い、サーバーと同じ形の
  // fieldErrorsを組み立てる（ボタン自体は常に活性のままにする）
  function getClientFieldErrors(): Record<string, string[]> {
    const errors: Record<string, string[]> = {};

    if (title.trim().length === 0) {
      errors.title = ["タイトルは必須です"];
    } else if (title.length > 100) {
      errors.title = ["タイトルは100文字以内です"];
    }

    if (!typeId) {
      errors.typeId = ["申請種類は必須です"];
    }

    if (!approversLocked && approverIds.length === 0) {
      errors.approverIds = ["承認者を1人以上指定してください"];
    }

    const missingLabels = getMissingRequiredFieldLabels(fields);
    if (missingLabels.length > 0) {
      errors.jsonData = missingLabels.map((label) => `「${label}」は必須です`);
    }

    return errors;
  }

  function jumpToFirstErrorStep(errors: Record<string, string[]>) {
    if (errors.title || errors.type || errors.typeId) {
      setStep(0);
    } else if (errors.jsonData) {
      setStep(1);
    } else if (errors.approverIds) {
      setStep(2);
    }
  }

  async function callApi(action: string) {
    setSubmitting(action);
    setError(null);
    setFieldErrors({});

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
        const errors = json.error?.fieldErrors ?? {};
        setError(json.error?.message ?? "エラーが発生しました");
        setFieldErrors(errors);
        jumpToFirstErrorStep(errors);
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

  function handleSubmitClick() {
    const clientErrors = getClientFieldErrors();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setError("入力内容に誤りがあります");
      jumpToFirstErrorStep(clientErrors);
      return;
    }
    callApi(status === "SENT_BACK" ? "resubmit" : "submit");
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

  // "type"は申請種類選択(typeId)から自動的に設定される値で、ユーザーが直接
  // 編集する項目ではないため、typeIdのエラーと重複しないようここでは除外する
  const fieldErrorMessages = Array.from(
    new Set(
      Object.entries(fieldErrors)
        .filter(([key]) => key !== "type")
        .flatMap(([, messages]) => messages)
    )
  );

  return (
    <Card>
      <Card.Body>
        <StepIndicator steps={STEP_LABELS} currentStep={step} />

        {error && (
          <Alert variant="danger">
            <div>{error}</div>
            {fieldErrorMessages.length > 0 && (
              <ul className="mb-0 mt-2 ps-3 small">
                {fieldErrorMessages.map((message, i) => (
                  <li key={i}>{message}</li>
                ))}
              </ul>
            )}
          </Alert>
        )}

        {approversLocked &&
          existingApprovals.some((a) => a.status === "SENT_BACK" && a.comment) && (
            <Alert variant="warning" className="mb-4">
              <Alert.Heading as="div" className="h6 mb-2">
                差戻し理由
              </Alert.Heading>
              {existingApprovals
                .filter((a) => a.status === "SENT_BACK" && a.comment)
                .map((a) => (
                  <div className="small" key={a.approverId}>
                    {truncateText(a.comment ?? "", COMMENT_MAX_LENGTH)}
                  </div>
                ))}
            </Alert>
          )}

        {step === 0 && (
          <div>
            <Form.Group className="mb-3" controlId="title">
              <Form.Label>タイトル</Form.Label>
              <Form.Control
                value={title}
                maxLength={100}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例: 備品購入の稟議"
                isInvalid={!!fieldErrors.title}
              />
              <Form.Text className="text-muted">
                1〜100文字で入力してください
              </Form.Text>
              <Form.Control.Feedback type="invalid">
                {fieldErrors.title?.join(", ")}
              </Form.Control.Feedback>
            </Form.Group>
            <Form.Group controlId="template">
              <Form.Label>申請種類</Form.Label>
              <Form.Select
                value={typeId}
                onChange={(e) => handleSelectTemplate(e.target.value)}
                isInvalid={!!(fieldErrors.typeId || fieldErrors.type)}
              >
                <option value="">選択してください</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {truncateText(t.name, TEMPLATE_NAME_MAX_LENGTH)}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {(fieldErrors.typeId ?? fieldErrors.type)?.join(", ")}
              </Form.Control.Feedback>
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
                    onClick={
                      f.inputType === "date" ? handleDateInputClick : undefined
                    }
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
                      <ListGroup.Item key={a.approverId}>
                        <div className="d-flex justify-content-between align-items-center">
                          <span>{a.approverName}</span>
                          <ApprovalStatusBadge status={a.status} />
                        </div>
                        {a.comment && (
                          <div className="small text-muted mt-1">
                            {truncateText(a.comment, COMMENT_MAX_LENGTH)}
                          </div>
                        )}
                      </ListGroup.Item>
                    ))}
                </ListGroup>
              </div>
            ) : (
              <ApproverPicker
                candidates={approverCandidates}
                selectedIds={approverIds}
                onToggle={toggleApprover}
                error={fieldErrors.approverIds?.join(", ")}
              />
            )}
          </div>
        )}

        {step === 3 && (
          <div>
            <p className="text-muted small">
              以下の内容で間違いがないかご確認ください。
            </p>
            <dl className="row mb-4">
              <dt className="col-sm-3">タイトル</dt>
              <dd className="col-sm-9">{title || "（未入力）"}</dd>
              <dt className="col-sm-3">申請種類</dt>
              <dd className="col-sm-9">
                {selectedTemplate
                  ? truncateText(selectedTemplate.name, TEMPLATE_NAME_MAX_LENGTH)
                  : "（未選択）"}
              </dd>
              {fields.map((f) => (
                <div className="contents" key={f.key}>
                  <dt className="col-sm-3">{f.label}</dt>
                  <dd className="col-sm-9">
                    {f.value !== undefined && f.value !== null && f.value !== ""
                      ? formatDateValueForDisplay(f.inputType, f.value)
                      : "（未入力）"}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="fw-bold mb-2">承認者</div>
            {approversLocked ? (
              <ListGroup className="mb-2">
                {existingApprovals
                  .slice()
                  .sort((a, b) => a.order - b.order)
                  .map((a) => (
                    <ListGroup.Item key={a.approverId}>
                      <div className="d-flex justify-content-between align-items-center">
                        <span>{a.approverName}</span>
                        <ApprovalStatusBadge status={a.status} />
                      </div>
                      {a.comment && (
                        <div className="small text-muted mt-1">
                          {truncateText(a.comment, COMMENT_MAX_LENGTH)}
                        </div>
                      )}
                    </ListGroup.Item>
                  ))}
              </ListGroup>
            ) : approverIds.length === 0 ? (
              <p className="text-muted small">承認者が選択されていません。</p>
            ) : (
              <ListGroup className="mb-2">
                {approverIds.map((id) => {
                  const candidate = approverCandidates.find((c) => c.id === id);
                  return (
                    <ListGroup.Item key={id}>
                      {candidate?.name ?? "(不明なユーザー)"}
                    </ListGroup.Item>
                  );
                })}
              </ListGroup>
            )}
          </div>
        )}

        {/* デスクトップ/タブレット: 横並び配置 */}
        <div className="d-none d-md-flex justify-content-between mt-4">
          <Button
            variant="outline-secondary"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            戻る
          </Button>
          {step < LAST_STEP ? (
            <Button onClick={() => setStep((s) => Math.min(LAST_STEP, s + 1))}>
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
                disabled={submitting !== null}
                onClick={handleSubmitClick}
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

        {/* モバイル: 縦積み・フル幅配置 */}
        <div className="d-md-none d-flex flex-column gap-2 mt-4">
          {step < LAST_STEP ? (
            <Button
              className="w-100 py-2"
              onClick={() => setStep((s) => Math.min(LAST_STEP, s + 1))}
            >
              次へ
            </Button>
          ) : (
            <>
              <Button
                variant="primary"
                className="w-100 py-2"
                disabled={submitting !== null}
                onClick={handleSubmitClick}
              >
                {submitting === "submit" || submitting === "resubmit"
                  ? "送信中..."
                  : status === "SENT_BACK"
                  ? "再申請する"
                  : "申請する"}
              </Button>
              {(mode === "new" || status === "DRAFT") && (
                <Button
                  variant="secondary"
                  className="w-100 py-2"
                  disabled={submitting !== null}
                  onClick={() => callApi("saveDraft")}
                >
                  {submitting === "saveDraft" ? "保存中..." : "下書き保存"}
                </Button>
              )}
              {mode === "edit" && status === "DRAFT" && (
                <Button
                  variant="outline-danger"
                  className="w-100 py-2"
                  disabled={submitting !== null}
                  onClick={handleDeleteDraft}
                >
                  下書きを削除
                </Button>
              )}
            </>
          )}
          <Button
            variant="outline-secondary"
            className="w-100 py-2"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            戻る
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Form, Modal, Table } from "react-bootstrap";
import { useToastStore } from "@/store/toastStore";
import type { TemplateFieldInputType } from "@/lib/types";

export interface TemplateFieldDraft {
  key: string;
  label: string;
  inputType: TemplateFieldInputType;
  required: boolean;
  value?: string;
}

const EMPTY_FIELD: TemplateFieldDraft = {
  key: "",
  label: "",
  inputType: "text",
  required: false,
  value: "",
};

export function TemplateForm({
  mode,
  initialTemplate,
}: {
  mode: "new" | "edit";
  initialTemplate?: {
    id: string;
    name: string;
    isActive: boolean;
    fields: TemplateFieldDraft[];
  };
}) {
  const router = useRouter();
  const pushToast = useToastStore((s) => s.push);

  const [name, setName] = useState(initialTemplate?.name ?? "");
  const [isActive, setIsActive] = useState(initialTemplate?.isActive ?? true);
  const [fields, setFields] = useState<TemplateFieldDraft[]>(
    initialTemplate?.fields ?? []
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [showFieldModal, setShowFieldModal] = useState(false);
  const [fieldEditIndex, setFieldEditIndex] = useState<number | null>(null);
  const [fieldDraft, setFieldDraft] = useState<TemplateFieldDraft>(EMPTY_FIELD);

  function openAddField() {
    setFieldEditIndex(null);
    setFieldDraft(EMPTY_FIELD);
    setShowFieldModal(true);
  }

  function openEditField(index: number) {
    setFieldEditIndex(index);
    setFieldDraft(fields[index]);
    setShowFieldModal(true);
  }

  function handleSaveField() {
    if (!fieldDraft.label) return;
    setFields((prev) => {
      if (fieldEditIndex === null) {
        return [...prev, fieldDraft];
      }
      const next = [...prev];
      next[fieldEditIndex] = fieldDraft;
      return next;
    });
    setShowFieldModal(false);
  }

  function handleDeleteField(index: number) {
    setFields((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSaveTemplate() {
    setSubmitting(true);
    setErrorMessage(null);

    const url = initialTemplate
      ? `/api/admin/request-templates/${initialTemplate.id}`
      : "/api/admin/request-templates";
    const method = initialTemplate ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, fields, isActive }),
    });
    const json = await res.json();
    setSubmitting(false);

    if (!json.ok) {
      setErrorMessage(json.error?.message ?? "保存に失敗しました");
      pushToast("danger", json.error?.message ?? "保存に失敗しました");
      return;
    }

    pushToast("success", "保存しました");
    router.push("/admin/templates");
  }

  return (
    <>
      <Card>
        <Card.Body>
          {errorMessage && <p className="text-danger">{errorMessage}</p>}
          <Form.Group className="mb-3" controlId="templateName">
            <Form.Label>テンプレート名</Form.Label>
            <Form.Control value={name} onChange={(e) => setName(e.target.value)} />
          </Form.Group>
          <Form.Check
            className="mb-3"
            type="switch"
            id="templateActive"
            label="有効"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />

          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="fw-bold">入力項目</span>
            <Button size="sm" onClick={openAddField}>
              項目を追加
            </Button>
          </div>
          {fields.length === 0 ? (
            <p className="text-muted text-center small mb-0">
              項目がありません
            </p>
          ) : (
            <>
              {/* デスクトップ/タブレット: テーブル表示 */}
              <div className="d-none d-md-block">
                <Table size="sm" bordered>
                  <thead>
                    <tr>
                      <th>ラベル</th>
                      <th>入力タイプ</th>
                      <th>必須</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((f, i) => (
                      <tr key={i}>
                        <td>{f.label}</td>
                        <td>{f.inputType}</td>
                        <td>{f.required ? "必須" : "任意"}</td>
                        <td className="d-flex gap-2">
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => openEditField(i)}
                          >
                            編集
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleDeleteField(i)}
                          >
                            削除
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              {/* モバイル: カード表示 */}
              <div className="d-md-none d-flex flex-column gap-2">
                {fields.map((f, i) => (
                  <Card key={i} body className="small">
                    <div className="d-flex justify-content-between align-items-start mb-1">
                      <span className="fw-bold">{f.label}</span>
                      <span className="text-muted">
                        {f.required ? "必須" : "任意"}
                      </span>
                    </div>
                    <div className="text-muted mb-2">
                      inputType: {f.inputType}
                    </div>
                    <div className="d-flex gap-2">
                      <Button
                        variant="outline-secondary"
                        className="flex-fill"
                        onClick={() => openEditField(i)}
                      >
                        編集
                      </Button>
                      <Button
                        variant="outline-danger"
                        className="flex-fill"
                        onClick={() => handleDeleteField(i)}
                      >
                        削除
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}

          <div className="d-flex gap-2 modal-footer-responsive mt-4">
            <Button
              variant="outline-secondary"
              type="button"
              onClick={() => router.push("/admin/templates")}
            >
              キャンセル
            </Button>
            <Button
              onClick={handleSaveTemplate}
              disabled={submitting || !name || fields.length === 0}
            >
              保存
            </Button>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showFieldModal} onHide={() => setShowFieldModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>入力項目の設定</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3" controlId="fieldLabel">
            <Form.Label>表示ラベル (label)</Form.Label>
            <Form.Control
              value={fieldDraft.label}
              onChange={(e) =>
                setFieldDraft((f) => ({ ...f, label: e.target.value }))
              }
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="fieldInputType">
            <Form.Label>入力タイプ (inputType)</Form.Label>
            <Form.Select
              value={fieldDraft.inputType}
              onChange={(e) =>
                setFieldDraft((f) => ({
                  ...f,
                  inputType: e.target.value as TemplateFieldInputType,
                }))
              }
            >
              <option value="text">text</option>
              <option value="number">number</option>
              <option value="textarea">textarea</option>
              <option value="date">date</option>
            </Form.Select>
          </Form.Group>
          <Form.Check
            className="mb-3"
            type="checkbox"
            id="fieldRequired"
            label="必須項目 (required)"
            checked={fieldDraft.required}
            onChange={(e) =>
              setFieldDraft((f) => ({ ...f, required: e.target.checked }))
            }
          />
          <Form.Group controlId="fieldValue">
            <Form.Label>デフォルト値 (value)</Form.Label>
            <Form.Control
              value={fieldDraft.value ?? ""}
              onChange={(e) =>
                setFieldDraft((f) => ({ ...f, value: e.target.value }))
              }
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className="modal-footer-responsive">
          <Button
            variant="outline-secondary"
            onClick={() => setShowFieldModal(false)}
          >
            キャンセル
          </Button>
          <Button onClick={handleSaveField} disabled={!fieldDraft.label}>
            この項目を保存
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Form, Modal, Table } from "react-bootstrap";
import { useToastStore } from "@/store/toastStore";
import type { TemplateFieldInputType } from "@/lib/types";

interface TemplateField {
  key: string;
  label: string;
  inputType: TemplateFieldInputType;
  required: boolean;
  value?: string;
}

interface TemplateRow {
  id: string;
  name: string;
  fields: string;
  isActive: boolean;
}

const EMPTY_FIELD: TemplateField = {
  key: "",
  label: "",
  inputType: "text",
  required: false,
  value: "",
};

export default function AdminTemplatesPage() {
  const pushToast = useToastStore((s) => s.push);
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [fields, setFields] = useState<TemplateField[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [showFieldModal, setShowFieldModal] = useState(false);
  const [fieldEditIndex, setFieldEditIndex] = useState<number | null>(null);
  const [fieldDraft, setFieldDraft] = useState<TemplateField>(EMPTY_FIELD);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/request-templates");
    const json = await res.json();
    if (json.ok) {
      setTemplates(json.data.templates);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditingId(null);
    setName("");
    setIsActive(true);
    setFields([]);
    setErrorMessage(null);
    setShowModal(true);
  }

  function openEdit(t: TemplateRow) {
    setEditingId(t.id);
    setName(t.name);
    setIsActive(t.isActive);
    setFields(JSON.parse(t.fields));
    setErrorMessage(null);
    setShowModal(true);
  }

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
    if (!fieldDraft.key || !fieldDraft.label) return;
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

    const url = editingId
      ? `/api/admin/request-templates/${editingId}`
      : "/api/admin/request-templates";
    const method = editingId ? "PUT" : "POST";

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
    setShowModal(false);
    load();
  }

  async function handleDeleteTemplate(id: string) {
    if (!confirm("このテンプレートを削除しますか？")) return;
    const res = await fetch(`/api/admin/request-templates/${id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!json.ok) {
      pushToast("danger", json.error?.message ?? "削除に失敗しました");
      return;
    }
    pushToast("success", "削除しました");
    load();
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">稟議テンプレート管理</h1>
        <Button onClick={openCreate}>新規作成</Button>
      </div>

      {loading ? (
        <p>読み込み中...</p>
      ) : (
        <div className="table-responsive">
          <Table hover className="bg-white align-middle">
            <thead>
              <tr>
                <th>テンプレート名</th>
                <th>項目数</th>
                <th>状態</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {templates.map((t) => (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  <td>{(JSON.parse(t.fields) as unknown[]).length}</td>
                  <td>
                    <Badge bg={t.isActive ? "success" : "secondary"}>
                      {t.isActive ? "有効" : "無効"}
                    </Badge>
                  </td>
                  <td className="d-flex gap-2">
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      onClick={() => openEdit(t)}
                    >
                      編集
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => handleDeleteTemplate(t.id)}
                    >
                      削除
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingId ? "テンプレート編集" : "テンプレート新規作成"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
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
          <Table size="sm" bordered>
            <thead>
              <tr>
                <th>キー</th>
                <th>ラベル</th>
                <th>入力タイプ</th>
                <th>必須</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {fields.map((f, i) => (
                <tr key={f.key + i}>
                  <td>{f.key}</td>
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
              {fields.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-muted text-center">
                    項目がありません
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowModal(false)}>
            キャンセル
          </Button>
          <Button
            onClick={handleSaveTemplate}
            disabled={submitting || !name || fields.length === 0}
          >
            保存
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showFieldModal} onHide={() => setShowFieldModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>入力項目の設定</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3" controlId="fieldKey">
            <Form.Label>キー (key)</Form.Label>
            <Form.Control
              value={fieldDraft.key}
              onChange={(e) =>
                setFieldDraft((f) => ({ ...f, key: e.target.value }))
              }
            />
          </Form.Group>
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
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setShowFieldModal(false)}
          >
            キャンセル
          </Button>
          <Button
            onClick={handleSaveField}
            disabled={!fieldDraft.key || !fieldDraft.label}
          >
            この項目を保存
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

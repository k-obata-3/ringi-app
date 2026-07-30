"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Button, Card, Table } from "react-bootstrap";
import { useToastStore } from "@/store/toastStore";
import { truncateText } from "@/lib/format";

const TEMPLATE_NAME_MAX_LENGTH = 20;

interface TemplateRow {
  id: string;
  name: string;
  fields: string;
  isActive: boolean;
}

export default function AdminTemplatesPage() {
  const pushToast = useToastStore((s) => s.push);
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [loading, setLoading] = useState(true);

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
        <Link href="/admin/templates/new" className="btn btn-primary">
          新規作成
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
                  <th>テンプレート名</th>
                  <th>項目数</th>
                  <th>状態</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {templates.map((t) => (
                  <tr key={t.id}>
                    <td>{truncateText(t.name, TEMPLATE_NAME_MAX_LENGTH)}</td>
                    <td>{(JSON.parse(t.fields) as unknown[]).length}</td>
                    <td>
                      <Badge bg={t.isActive ? "success" : "secondary"}>
                        {t.isActive ? "有効" : "無効"}
                      </Badge>
                    </td>
                    <td className="d-flex gap-2">
                      <Link
                        href={`/admin/templates/${t.id}`}
                        className="btn btn-sm btn-outline-secondary"
                      >
                        編集
                      </Link>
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

          {/* モバイル: カード表示 */}
          <div className="d-md-none d-flex flex-column gap-2">
            {templates.map((t) => (
              <Card key={t.id}>
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <Card.Title as="div" className="h6 mb-0">
                      {truncateText(t.name, TEMPLATE_NAME_MAX_LENGTH)}
                    </Card.Title>
                    <Badge bg={t.isActive ? "success" : "secondary"}>
                      {t.isActive ? "有効" : "無効"}
                    </Badge>
                  </div>
                  <div className="small text-muted mb-2">
                    項目数: {(JSON.parse(t.fields) as unknown[]).length}
                  </div>
                  <div className="d-flex gap-2">
                    <Link
                      href={`/admin/templates/${t.id}`}
                      className="btn btn-outline-secondary flex-fill"
                    >
                      編集
                    </Link>
                    <Button
                      variant="outline-danger"
                      className="flex-fill"
                      onClick={() => handleDeleteTemplate(t.id)}
                    >
                      削除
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

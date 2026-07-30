export interface AuditLogEntry {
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

const ACTION_DOT_VARIANT: Record<string, string> = {
  REQUEST_DRAFT_CREATED: "secondary",
  REQUEST_DRAFT_UPDATED: "secondary",
  REQUEST_DRAFT_DELETED: "danger",
  REQUEST_SUBMITTED: "primary",
  REQUEST_APPROVED: "success",
  REQUEST_REJECTED: "danger",
  SENT_BACK: "info",
};

export function ActivityTimeline({ logs }: { logs: AuditLogEntry[] }) {
  if (logs.length === 0) {
    return <p className="text-muted small mb-0">操作履歴はありません。</p>;
  }

  return (
    <ul className="timeline">
      {logs.map((log) => (
        <li className="timeline-item" key={log.id}>
          <span
            className={`timeline-dot ${ACTION_DOT_VARIANT[log.action] ?? "secondary"}`}
          />
          <div className="d-flex justify-content-between align-items-start gap-2">
            <span className="fw-bold small">
              {ACTION_LABEL[log.action] ?? log.action}
            </span>
            <span className="small text-muted text-nowrap">
              {new Date(log.createdAt).toLocaleString("ja-JP")}
            </span>
          </div>
          <div className="small text-muted">{log.userName ?? "-"}</div>
        </li>
      ))}
    </ul>
  );
}

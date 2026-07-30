import { ApprovalStatusBadge, APPROVAL_STATUS_VARIANT } from "@/components/StatusBadge";
import type { RequestDetailDTO } from "@/lib/dto";
import { truncateText } from "@/lib/format";

const COMMENT_MAX_LENGTH = 50;

type ApprovalItem = RequestDetailDTO["approvals"][number];

// バッジと同じ色分けを流用しつつ、承認待ちのドットだけは枠線のみのニュートラルにする
// （並行承認方式のため、承認待ちのノード同士に優劣・順番待ちの意味を持たせないため）
const DOT_VARIANT: Record<ApprovalItem["status"], string> = {
  ...APPROVAL_STATUS_VARIANT,
  PENDING: "",
};

const DOT_CONTENT: Record<ApprovalItem["status"], string> = {
  PENDING: "",
  APPROVED: "✓",
  REJECTED: "✕",
  SENT_BACK: "↺",
};

export function ApprovalTimeline({ approvals }: { approvals: ApprovalItem[] }) {
  const sorted = approvals.slice().sort((a, b) => a.order - b.order);

  return (
    <ul className="timeline">
      {sorted.map((a) => (
        <li className="timeline-item" key={a.id}>
          <span className={`timeline-dot ${DOT_VARIANT[a.status]}`}>
            {DOT_CONTENT[a.status]}
          </span>
          <div className="d-flex justify-content-between align-items-start gap-2">
            <span className="fw-bold small">{a.approverName}</span>
            <ApprovalStatusBadge status={a.status} />
          </div>
          {a.comment && (
            <div className="small text-muted mt-1">
              {truncateText(a.comment, COMMENT_MAX_LENGTH)}
            </div>
          )}
          {a.decidedAt && (
            <div className="small text-muted mt-1">
              {new Date(a.decidedAt).toLocaleString("ja-JP")}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

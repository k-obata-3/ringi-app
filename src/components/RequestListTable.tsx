import Link from "next/link";
import { Table } from "react-bootstrap";
import { RequestStatusBadge } from "@/components/StatusBadge";
import type { RequestSummaryDTO } from "@/lib/dto";

export function RequestListTable({
  requests,
  currentUserId,
}: {
  requests: RequestSummaryDTO[];
  currentUserId: string;
}) {
  if (requests.length === 0) {
    return <p className="text-muted">該当する稟議はありません。</p>;
  }

  return (
    <div className="table-responsive">
      <Table hover className="align-middle bg-white">
        <thead>
          <tr>
            <th>タイトル</th>
            <th>申請種類</th>
            <th>ステータス</th>
            <th>申請日</th>
            <th>承認状況</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => {
            const canEdit =
              (r.status === "DRAFT" || r.status === "SENT_BACK") &&
              r.requestedById === currentUserId;
            return (
              <tr key={r.id}>
                <td>{r.title}</td>
                <td>{r.type}</td>
                <td>
                  <RequestStatusBadge status={r.status} />
                </td>
                <td>{new Date(r.requestedAt).toLocaleDateString("ja-JP")}</td>
                <td>
                  {r.totalApprovers > 0
                    ? `${r.approvedCount}/${r.totalApprovers}`
                    : "-"}
                </td>
                <td>
                  <Link
                    href={
                      canEdit
                        ? `/requests/${r.id}?mode=edit`
                        : `/requests/${r.id}`
                    }
                  >
                    {canEdit ? "編集" : "詳細"}
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}

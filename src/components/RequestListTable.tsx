import Link from "next/link";
import { Card, Table } from "react-bootstrap";
import { RequestStatusBadge } from "@/components/StatusBadge";
import type { RequestSummaryDTO } from "@/lib/dto";
import { truncateText } from "@/lib/format";

const TITLE_MAX_LENGTH = 30;
const TYPE_MAX_LENGTH = 15;

function buildHref(
  r: RequestSummaryDTO,
  currentUserId: string,
  linkQuery?: string
) {
  const canEdit =
    (r.status === "DRAFT" || r.status === "SENT_BACK") &&
    r.requestedById === currentUserId;
  const params = new URLSearchParams(linkQuery ?? "");
  if (canEdit) {
    params.set("mode", "edit");
  }
  const qs = params.toString();
  return `/requests/${r.id}${qs ? `?${qs}` : ""}`;
}

export function RequestListTable({
  requests,
  currentUserId,
  linkQuery,
}: {
  requests: RequestSummaryDTO[];
  currentUserId: string;
  // 一覧のタブ/スイッチ状態をクエリとして詳細/編集画面のURLに引き継ぐ（戻る際に状態復元するため）
  linkQuery?: string;
}) {
  if (requests.length === 0) {
    return <p className="text-muted">該当する稟議はありません。</p>;
  }

  return (
    <>
      {/* デスクトップ/タブレット: テーブル表示 */}
      <div className="d-none d-md-block table-responsive">
        <Table className="align-middle bg-white">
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
                  <td>{truncateText(r.title, TITLE_MAX_LENGTH)}</td>
                  <td>{truncateText(r.type, TYPE_MAX_LENGTH)}</td>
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
                    <Link href={buildHref(r, currentUserId, linkQuery)}>
                      {canEdit ? "編集" : "詳細"}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>

      {/* モバイル: カード表示 */}
      <div className="d-md-none d-flex flex-column gap-2">
        {requests.map((r) => {
          const canEdit =
            (r.status === "DRAFT" || r.status === "SENT_BACK") &&
            r.requestedById === currentUserId;
          return (
            <Link
              key={r.id}
              href={buildHref(r, currentUserId, linkQuery)}
              className="text-decoration-none text-body"
            >
              <Card>
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <Card.Title as="div" className="h6 mb-0">
                      {truncateText(r.title, TITLE_MAX_LENGTH)}
                    </Card.Title>
                    <RequestStatusBadge status={r.status} />
                  </div>
                  <dl className="row mb-0 small">
                    <dt className="col-5 text-muted fw-normal">申請種類</dt>
                    <dd className="col-7 mb-1">
                      {truncateText(r.type, TYPE_MAX_LENGTH)}
                    </dd>
                    <dt className="col-5 text-muted fw-normal">申請日</dt>
                    <dd className="col-7 mb-1">
                      {new Date(r.requestedAt).toLocaleDateString("ja-JP")}
                    </dd>
                    <dt className="col-5 text-muted fw-normal">承認状況</dt>
                    <dd className="col-7 mb-0">
                      {r.totalApprovers > 0
                        ? `${r.approvedCount}/${r.totalApprovers}`
                        : "-"}
                    </dd>
                  </dl>
                  <div className="text-end mt-2">
                    <span className="small text-primary">
                      {canEdit ? "編集する ›" : "詳細を見る ›"}
                    </span>
                  </div>
                </Card.Body>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}

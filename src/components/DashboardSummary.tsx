"use client";

import Link from "next/link";
import { Card, Col, Row } from "react-bootstrap";
import { RequestStatusBadge } from "@/components/StatusBadge";
import type { RequestSummaryDTO } from "@/lib/dto";
import type { RequestStatus } from "@/lib/types";

const STATUS_ORDER: RequestStatus[] = [
  "DRAFT",
  "PENDING",
  "APPROVED",
  "REJECTED",
  "SENT_BACK",
];

function countByStatus(requests: RequestSummaryDTO[]) {
  const counts = Object.fromEntries(
    STATUS_ORDER.map((s) => [s, 0])
  ) as Record<RequestStatus, number>;
  for (const r of requests) {
    counts[r.status]++;
  }
  return counts;
}

function StatusBreakdown({ requests }: { requests: RequestSummaryDTO[] }) {
  const counts = countByStatus(requests);
  const nonZero = STATUS_ORDER.filter((s) => counts[s] > 0);
  if (nonZero.length === 0) return null;

  return (
    <div className="d-flex flex-wrap gap-2 mt-2">
      {nonZero.map((s) => (
        <span key={s} className="d-inline-flex align-items-center gap-1">
          <RequestStatusBadge status={s} />
          <span className="text-muted small">{counts[s]}件</span>
        </span>
      ))}
    </div>
  );
}

function SummaryCard({
  href,
  label,
  count,
  breakdown,
}: {
  href: string;
  label: string;
  count: number;
  breakdown?: RequestSummaryDTO[];
}) {
  return (
    <Link href={href} className="text-decoration-none text-body">
      <Card className="h-100">
        <Card.Body>
          <div className="text-muted small">{label}</div>
          <div className="display-6 fw-bold mb-0">
            {count}
            <span className="fs-6 fw-normal text-muted">件</span>
          </div>
          {breakdown && <StatusBreakdown requests={breakdown} />}
        </Card.Body>
      </Card>
    </Link>
  );
}

export function DashboardSummary({
  isAdmin,
  myRequests,
  pendingApprovals,
  allRequests,
}: {
  isAdmin: boolean;
  myRequests: RequestSummaryDTO[];
  pendingApprovals: RequestSummaryDTO[];
  allRequests: RequestSummaryDTO[];
}) {
  return (
    <Row className="g-3 mb-4">
      <Col xs={12} md={isAdmin ? 4 : 6}>
        <SummaryCard
          href={isAdmin ? "/requests?tab=all&onlyMine=1" : "/requests?tab=mine"}
          label="自分の申請"
          count={myRequests.length}
          breakdown={myRequests}
        />
      </Col>
      <Col xs={12} md={isAdmin ? 4 : 6}>
        <SummaryCard
          href="/requests?tab=pending"
          label="承認待ち"
          count={pendingApprovals.length}
        />
      </Col>
      {isAdmin && (
        <Col xs={12} md={4}>
          <SummaryCard
            href="/requests?tab=all"
            label="全社の稟議"
            count={allRequests.length}
            breakdown={allRequests}
          />
        </Col>
      )}
    </Row>
  );
}

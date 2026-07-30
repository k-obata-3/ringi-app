import { Badge } from "react-bootstrap";
import type { RequestStatus, ApprovalStatus } from "@/lib/types";

const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  DRAFT: "下書き",
  PENDING: "承認待ち",
  APPROVED: "承認済み",
  REJECTED: "却下",
  SENT_BACK: "差戻し",
};

const REQUEST_STATUS_VARIANT: Record<RequestStatus, string> = {
  DRAFT: "secondary",
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  SENT_BACK: "info",
};

const APPROVAL_STATUS_LABEL: Record<ApprovalStatus, string> = {
  PENDING: "承認待ち",
  APPROVED: "承認済み",
  REJECTED: "却下",
  SENT_BACK: "差戻し",
};

export const APPROVAL_STATUS_VARIANT: Record<ApprovalStatus, string> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  SENT_BACK: "info",
};

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return (
    <Badge bg={REQUEST_STATUS_VARIANT[status]} className="status-badge">
      {REQUEST_STATUS_LABEL[status]}
    </Badge>
  );
}

export function ApprovalStatusBadge({ status }: { status: ApprovalStatus }) {
  return (
    <Badge bg={APPROVAL_STATUS_VARIANT[status]} className="status-badge">
      {APPROVAL_STATUS_LABEL[status]}
    </Badge>
  );
}

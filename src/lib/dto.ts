import type { RequestStatus, ApprovalStatus, RequestFieldValue } from "@/lib/types";

interface ApprovalWithApprover {
  id: string;
  approverId: string;
  order: number;
  status: string;
  comment: string | null;
  decidedAt: Date | null;
  approver: { id: string; name: string };
}

interface RequestWithRelations {
  id: string;
  title: string;
  status: string;
  type: string;
  typeId: string;
  requestedById: string;
  requestedAt: Date;
  submittedAt: Date | null;
  jsonData: string | null;
  createdAt: Date;
  updatedAt: Date;
  requestedBy: { id: string; name: string };
  approvals: ApprovalWithApprover[];
}

export interface RequestSummaryDTO {
  id: string;
  title: string;
  status: RequestStatus;
  type: string;
  requestedByName: string;
  requestedById: string;
  requestedAt: string;
  approvedCount: number;
  totalApprovers: number;
}

export interface RequestDetailDTO extends RequestSummaryDTO {
  typeId: string;
  submittedAt: string | null;
  jsonData: RequestFieldValue[];
  approvals: {
    id: string;
    approverId: string;
    approverName: string;
    order: number;
    status: ApprovalStatus;
    comment: string | null;
    decidedAt: string | null;
  }[];
}

export function toSummaryDTO(request: RequestWithRelations): RequestSummaryDTO {
  return {
    id: request.id,
    title: request.title,
    status: request.status as RequestStatus,
    type: request.type,
    requestedByName: request.requestedBy.name,
    requestedById: request.requestedById,
    requestedAt: request.requestedAt.toISOString(),
    approvedCount: request.approvals.filter((a) => a.status === "APPROVED").length,
    totalApprovers: request.approvals.length,
  };
}

export function toDetailDTO(request: RequestWithRelations): RequestDetailDTO {
  return {
    ...toSummaryDTO(request),
    typeId: request.typeId,
    submittedAt: request.submittedAt ? request.submittedAt.toISOString() : null,
    jsonData: request.jsonData ? JSON.parse(request.jsonData) : [],
    approvals: request.approvals.map((a) => ({
      id: a.id,
      approverId: a.approverId,
      approverName: a.approver.name,
      order: a.order,
      status: a.status as ApprovalStatus,
      comment: a.comment,
      decidedAt: a.decidedAt ? a.decidedAt.toISOString() : null,
    })),
  };
}

import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/apiResponse";
import { approvalRepository } from "@/repositories/approvalRepository";
import { requestRepository } from "@/repositories/requestRepository";
import { auditLogRepository } from "@/repositories/auditLogRepository";
import { notificationRepository } from "@/repositories/notificationRepository";
import type { RequestStatus, ApprovalStatus } from "@/lib/types";

const ACTION_TO_STATUS: Record<string, ApprovalStatus> = {
  approve: "APPROVED",
  reject: "REJECTED",
  sendBack: "SENT_BACK",
};

const ACTION_TO_AUDIT: Record<string, string> = {
  approve: "REQUEST_APPROVED",
  reject: "REQUEST_REJECTED",
  sendBack: "SENT_BACK",
};

const ACTION_TO_MESSAGE_VERB: Record<string, string> = {
  approve: "承認されました",
  reject: "却下されました",
  sendBack: "差し戻されました",
};

interface ActorUser {
  id: string;
}

export const approvalService = {
  async decide(
    actor: ActorUser,
    requestId: string,
    action: "approve" | "reject" | "sendBack",
    comment?: string
  ) {
    const request = await requestRepository.findById(requestId);
    if (!request) {
      throw new ApiError("NOT_FOUND", "対象の稟議が見つかりません");
    }

    const myApproval = await approvalRepository.findOne(requestId, actor.id);
    if (!myApproval) {
      throw new ApiError("FORBIDDEN", "この稟議の承認者ではありません");
    }
    if (myApproval.status !== "PENDING") {
      throw new ApiError(
        "INVALID_STATE",
        "既に処理済みの承認です",
      );
    }

    const decidedAt = new Date();
    const newApprovalStatus = ACTION_TO_STATUS[action];

    const updated = await prisma.$transaction(async (tx) => {
      await approvalRepository.updateStatus(
        myApproval.id,
        { status: newApprovalStatus, comment, decidedAt },
        tx
      );

      let requestStatus: RequestStatus = request.status as RequestStatus;
      if (action === "reject" || action === "sendBack") {
        requestStatus = newApprovalStatus as RequestStatus;
      } else {
        const allApprovals = await approvalRepository.findByRequestId(
          requestId,
          tx
        );
        const allApproved = allApprovals.every((a) =>
          a.id === myApproval.id ? true : a.status === "APPROVED"
        );
        requestStatus = allApproved ? "APPROVED" : "PENDING";
      }

      const updatedRequest = await requestRepository.update(
        requestId,
        { status: requestStatus },
        tx
      );

      await auditLogRepository.create(
        {
          userId: actor.id,
          requestId,
          action: ACTION_TO_AUDIT[action],
          detail: JSON.stringify({ comment: comment ?? null }),
        },
        tx
      );

      await notificationRepository.createMany(
        [request.requestedById],
        "INFO",
        JSON.stringify({
          message: `あなたの申請が${ACTION_TO_MESSAGE_VERB[action]}: ${request.title}`,
          requestId,
          action,
        }),
        tx
      );

      return updatedRequest;
    });

    return updated;
  },
};

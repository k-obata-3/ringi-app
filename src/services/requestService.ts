import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/apiResponse";
import { requestRepository } from "@/repositories/requestRepository";
import { approvalRepository } from "@/repositories/approvalRepository";
import { auditLogRepository } from "@/repositories/auditLogRepository";
import { notificationRepository } from "@/repositories/notificationRepository";
import { templateRepository } from "@/repositories/templateRepository";
import { getMissingRequiredFieldLabels } from "@/lib/requestFormValidation";
import type { RequestFieldValue } from "@/lib/types";

interface ActorUser {
  id: string;
  role: "ADMIN" | "EMPLOYEE";
}

interface DraftInput {
  requestId?: string;
  title: string;
  type: string;
  typeId: string;
  jsonData: RequestFieldValue[];
  approverIds: string[];
}

async function assertTemplateActive(typeId: string) {
  const template = await templateRepository.findById(typeId);
  if (!template || !template.isActive) {
    throw new ApiError(
      "VALIDATION_ERROR",
      "選択された申請種類は無効です",
      { typeId: ["有効な申請種類を選択してください"] }
    );
  }
}

async function loadExistingDraftOrThrow(requestId: string, userId: string) {
  const existing = await requestRepository.findById(requestId);
  if (!existing) {
    throw new ApiError("NOT_FOUND", "対象の稟議が見つかりません");
  }
  if (existing.requestedById !== userId) {
    throw new ApiError("FORBIDDEN", "この操作を行う権限がありません");
  }
  return existing;
}

function filterOutSelf(approverIds: string[], userId: string) {
  const filtered = approverIds.filter((id) => id !== userId);
  if (filtered.length === 0) {
    throw new ApiError(
      "VALIDATION_ERROR",
      "承認者を1人以上指定してください",
      { approverIds: ["承認者を1人以上指定してください"] }
    );
  }
  return filtered;
}

async function replaceApprovals(
  requestId: string,
  approverIds: string[],
  tx: Parameters<typeof approvalRepository.deleteAllForRequest>[1]
) {
  await approvalRepository.deleteAllForRequest(requestId, tx);
  await approvalRepository.createMany(requestId, approverIds, tx);
}

export const requestService = {
  async saveDraft(actor: ActorUser, input: DraftInput) {
    await assertTemplateActive(input.typeId);
    const approverIds = filterOutSelf(input.approverIds, actor.id);
    const jsonData = JSON.stringify(input.jsonData);

    const result = await prisma.$transaction(async (tx) => {
      let request;
      if (input.requestId) {
        await loadExistingDraftOrThrow(input.requestId, actor.id);
        const existing = await tx.request.findUnique({
          where: { id: input.requestId },
        });
        if (!existing || existing.status !== "DRAFT") {
          throw new ApiError(
            "INVALID_STATE",
            "下書き状態の稟議のみ編集できます"
          );
        }
        request = await requestRepository.update(
          input.requestId,
          {
            title: input.title,
            type: input.type,
            typeId: input.typeId,
            jsonData,
            status: "DRAFT",
          },
          tx
        );
        await replaceApprovals(request.id, approverIds, tx);
        await auditLogRepository.create(
          {
            userId: actor.id,
            requestId: request.id,
            action: "REQUEST_DRAFT_UPDATED",
            detail: JSON.stringify({ title: input.title }),
          },
          tx
        );
      } else {
        request = await requestRepository.create(
          {
            title: input.title,
            type: input.type,
            typeId: input.typeId,
            requestedById: actor.id,
            jsonData,
            status: "DRAFT",
          },
          tx
        );
        await replaceApprovals(request.id, approverIds, tx);
        await auditLogRepository.create(
          {
            userId: actor.id,
            requestId: request.id,
            action: "REQUEST_DRAFT_CREATED",
            detail: JSON.stringify({ title: input.title }),
          },
          tx
        );
      }
      return request;
    });

    return result;
  },

  async submit(
    actor: ActorUser,
    input: DraftInput,
    isResubmit: boolean
  ) {
    await assertTemplateActive(input.typeId);

    const missingLabels = getMissingRequiredFieldLabels(input.jsonData);
    if (missingLabels.length > 0) {
      throw new ApiError(
        "VALIDATION_ERROR",
        "必須項目が入力されていません",
        { jsonData: missingLabels.map((label) => `「${label}」は必須です`) }
      );
    }

    const approverIds = filterOutSelf(input.approverIds, actor.id);
    const jsonData = JSON.stringify(input.jsonData);

    if (!input.requestId && isResubmit) {
      throw new ApiError("VALIDATION_ERROR", "再申請には稟議IDが必要です");
    }

    const result = await prisma.$transaction(async (tx) => {
      let request;
      if (input.requestId) {
        const existing = await loadExistingDraftOrThrow(
          input.requestId,
          actor.id
        );
        const allowedStatuses = isResubmit ? ["SENT_BACK"] : ["DRAFT"];
        if (!allowedStatuses.includes(existing.status)) {
          throw new ApiError(
            "INVALID_STATE",
            isResubmit
              ? "差戻し状態の稟議のみ再申請できます"
              : "下書き状態の稟議のみ申請できます"
          );
        }
        request = await requestRepository.update(
          input.requestId,
          {
            title: input.title,
            type: input.type,
            typeId: input.typeId,
            jsonData,
            status: "PENDING",
            submittedAt: new Date(),
          },
          tx
        );
      } else {
        request = await requestRepository.create(
          {
            title: input.title,
            type: input.type,
            typeId: input.typeId,
            requestedById: actor.id,
            jsonData,
            status: "PENDING",
            submittedAt: new Date(),
          },
          tx
        );
      }

      await replaceApprovals(request.id, approverIds, tx);

      await auditLogRepository.create(
        {
          userId: actor.id,
          requestId: request.id,
          action: "REQUEST_SUBMITTED",
          detail: JSON.stringify({ title: input.title }),
        },
        tx
      );

      await notificationRepository.createMany(
        approverIds,
        "ACTION",
        JSON.stringify({
          message: `新しい申請が承認待ちです: ${input.title}`,
          requestId: request.id,
        }),
        tx
      );

      return request;
    });

    return result;
  },

  async deleteDraft(actor: ActorUser, requestId: string) {
    const existing = await loadExistingDraftOrThrow(requestId, actor.id);
    if (existing.status !== "DRAFT") {
      throw new ApiError("FORBIDDEN", "下書き状態の稟議のみ削除できます");
    }

    await prisma.$transaction(async (tx) => {
      await auditLogRepository.create(
        {
          userId: actor.id,
          requestId,
          action: "REQUEST_DRAFT_DELETED",
          detail: JSON.stringify({ requestId, title: existing.title }),
        },
        tx
      );
      await requestRepository.delete(requestId, tx);
    });
  },
};

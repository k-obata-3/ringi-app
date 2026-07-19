import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import type { ApprovalStatus } from "@/lib/types";

export const approvalRepository = {
  findByRequestId(requestId: string, tx?: Prisma.TransactionClient) {
    return (tx ?? prisma).approval.findMany({
      where: { requestId },
      orderBy: { order: "asc" },
    });
  },

  findOne(requestId: string, approverId: string, tx?: Prisma.TransactionClient) {
    return (tx ?? prisma).approval.findFirst({
      where: { requestId, approverId },
    });
  },

  deleteAllForRequest(requestId: string, tx?: Prisma.TransactionClient) {
    return (tx ?? prisma).approval.deleteMany({ where: { requestId } });
  },

  createMany(
    requestId: string,
    approverIds: string[],
    tx?: Prisma.TransactionClient
  ) {
    return (tx ?? prisma).approval.createMany({
      data: approverIds.map((approverId, index) => ({
        requestId,
        approverId,
        order: index + 1,
        status: "PENDING" as ApprovalStatus,
      })),
    });
  },

  updateStatus(
    id: string,
    data: { status: ApprovalStatus; comment?: string; decidedAt: Date },
    tx?: Prisma.TransactionClient
  ) {
    return (tx ?? prisma).approval.update({ where: { id }, data });
  },
};

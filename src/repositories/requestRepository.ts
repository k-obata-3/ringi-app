import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import type { RequestStatus } from "@/lib/types";

const fullInclude = {
  requestedBy: true,
  approvals: {
    include: { approver: true },
    orderBy: { order: "asc" as const },
  },
} satisfies Prisma.RequestInclude;

export const requestRepository = {
  findById(id: string) {
    return prisma.request.findUnique({ where: { id }, include: fullInclude });
  },

  // 他人のDRAFT状態の稟議は除外する（自分自身のDRAFTは含める）
  findAll(currentUserId: string) {
    return prisma.request.findMany({
      where: {
        OR: [
          { status: { not: "DRAFT" } },
          { status: "DRAFT", requestedById: currentUserId },
        ],
      },
      include: fullInclude,
      orderBy: { createdAt: "desc" },
    });
  },

  findByRequester(requestedById: string) {
    return prisma.request.findMany({
      where: { requestedById },
      include: fullInclude,
      orderBy: { createdAt: "desc" },
    });
  },

  findPendingForApprover(approverId: string) {
    return prisma.request.findMany({
      where: {
        status: "PENDING",
        approvals: { some: { approverId, status: "PENDING" } },
      },
      include: fullInclude,
      orderBy: { createdAt: "desc" },
    });
  },

  create(
    data: {
      title: string;
      type: string;
      typeId: string;
      requestedById: string;
      jsonData: string;
      status: RequestStatus;
      submittedAt?: Date;
    },
    tx?: Prisma.TransactionClient
  ) {
    return (tx ?? prisma).request.create({ data });
  },

  update(
    id: string,
    data: Partial<{
      title: string;
      type: string;
      typeId: string;
      jsonData: string;
      status: RequestStatus;
      submittedAt: Date;
    }>,
    tx?: Prisma.TransactionClient
  ) {
    return (tx ?? prisma).request.update({ where: { id }, data });
  },

  delete(id: string, tx?: Prisma.TransactionClient) {
    return (tx ?? prisma).request.delete({ where: { id } });
  },
};

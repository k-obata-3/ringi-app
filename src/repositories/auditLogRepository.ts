import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const auditLogRepository = {
  create(
    data: {
      userId?: string | null;
      requestId?: string | null;
      action: string;
      detail?: string | null;
    },
    tx?: Prisma.TransactionClient
  ) {
    return (tx ?? prisma).auditLog.create({ data });
  },

  findByRequestId(requestId: string) {
    return prisma.auditLog.findMany({
      where: { requestId },
      include: { user: true },
      orderBy: { createdAt: "asc" },
    });
  },
};

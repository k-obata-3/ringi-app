import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import type { NotificationType } from "@/lib/types";

export const notificationRepository = {
  createMany(
    userIds: string[],
    type: NotificationType,
    payload: string,
    tx?: Prisma.TransactionClient
  ) {
    return (tx ?? prisma).notification.createMany({
      data: userIds.map((userId) => ({ userId, type, payload })),
    });
  },

  findByUser(userId: string) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  },

  findUnreadByUser(userId: string) {
    return prisma.notification.findMany({
      where: { userId, readAt: null },
      orderBy: { createdAt: "desc" },
    });
  },

  markRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId, readAt: null },
      data: { readAt: new Date() },
    });
  },
};

import { prisma } from "@/lib/prisma";
import type { Role } from "@/lib/types";

export const userRepository = {
  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findMany() {
    return prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  },

  findManyByIds(ids: string[]) {
    return prisma.user.findMany({ where: { id: { in: ids } } });
  },

  findActiveExcluding(excludeId: string) {
    return prisma.user.findMany({
      where: { isActive: true, id: { not: excludeId } },
      orderBy: { name: "asc" },
    });
  },

  create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: Role;
  }) {
    return prisma.user.create({ data });
  },

  update(
    id: string,
    data: Partial<{
      name: string;
      email: string;
      passwordHash: string;
      role: Role;
    }>
  ) {
    return prisma.user.update({ where: { id }, data });
  },

  setActive(id: string, isActive: boolean) {
    return prisma.user.update({ where: { id }, data: { isActive } });
  },
};

import { prisma } from "@/lib/prisma";

export const templateRepository = {
  findById(id: string) {
    return prisma.requestTemplate.findUnique({ where: { id } });
  },

  findAll() {
    return prisma.requestTemplate.findMany({ orderBy: { createdAt: "asc" } });
  },

  findActive() {
    return prisma.requestTemplate.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });
  },

  create(data: { name: string; fields: string; isActive?: boolean }) {
    return prisma.requestTemplate.create({ data });
  },

  update(
    id: string,
    data: Partial<{ name: string; fields: string; isActive: boolean }>
  ) {
    return prisma.requestTemplate.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.requestTemplate.delete({ where: { id } });
  },
};

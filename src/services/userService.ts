import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/apiResponse";
import { userRepository } from "@/repositories/userRepository";
import { auditLogRepository } from "@/repositories/auditLogRepository";
import type { Role } from "@/lib/types";

const SALT_ROUNDS = 10;

interface UpsertUserInput {
  id?: string;
  name: string;
  email: string;
  role: Role;
  password?: string;
}

export const userService = {
  list() {
    return userRepository.findMany();
  },

  async upsert(actorId: string, input: UpsertUserInput) {
    if (input.id) {
      const existing = await userRepository.findById(input.id);
      if (!existing) {
        throw new ApiError("NOT_FOUND", "対象のユーザーが見つかりません");
      }

      if (input.id === actorId && input.role !== existing.role) {
        throw new ApiError(
          "FORBIDDEN",
          "自分自身のロールを変更することはできません"
        );
      }

      const data: Parameters<typeof userRepository.update>[1] = {
        name: input.name,
        email: input.email,
        role: input.role,
      };

      if (input.password && input.password.length > 0) {
        data.passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
      }

      const updated = await prisma.$transaction(async (tx) => {
        const user = await tx.user.update({ where: { id: input.id }, data });
        await auditLogRepository.create(
          {
            userId: actorId,
            requestId: null,
            action: "USER_UPDATED",
            detail: JSON.stringify({ targetUserId: user.id }),
          },
          tx
        );
        return user;
      });

      return updated;
    }

    if (!input.password || input.password.length === 0) {
      throw new ApiError(
        "VALIDATION_ERROR",
        "新規登録時はパスワードが必須です",
        { password: ["パスワードは必須です"] }
      );
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    try {
      const created = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            name: input.name,
            email: input.email,
            role: input.role,
            passwordHash,
          },
        });
        await auditLogRepository.create(
          {
            userId: actorId,
            requestId: null,
            action: "USER_CREATED",
            detail: JSON.stringify({ targetUserId: user.id }),
          },
          tx
        );
        return user;
      });

      return created;
    } catch (err) {
      if (
        err &&
        typeof err === "object" &&
        "code" in err &&
        (err as { code: string }).code === "P2002"
      ) {
        throw new ApiError(
          "VALIDATION_ERROR",
          "このメールアドレスは既に使用されています",
          { email: ["このメールアドレスは既に使用されています"] }
        );
      }
      throw err;
    }
  },

  async toggleActive(actorId: string, userId: string) {
    if (userId === actorId) {
      throw new ApiError(
        "FORBIDDEN",
        "自分自身を無効化することはできません"
      );
    }

    const existing = await userRepository.findById(userId);
    if (!existing) {
      throw new ApiError("NOT_FOUND", "対象のユーザーが見つかりません");
    }

    const nextActive = !existing.isActive;

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: { isActive: nextActive },
      });
      await auditLogRepository.create(
        {
          userId: actorId,
          requestId: null,
          action: nextActive ? "USER_ENABLED" : "USER_DISABLED",
          detail: JSON.stringify({ targetUserId: userId }),
        },
        tx
      );
      return user;
    });

    return updated;
  },
};

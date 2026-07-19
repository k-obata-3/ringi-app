import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ApiError } from "@/lib/apiResponse";

export async function requireSessionUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new ApiError("UNAUTHORIZED", "ログインが必要です");
  }
  return session.user;
}

export async function requireAdminUser() {
  const user = await requireSessionUser();
  if (user.role !== "ADMIN") {
    throw new ApiError("FORBIDDEN", "管理者のみアクセス可能です");
  }
  return user;
}

import { NextRequest } from "next/server";
import { ok, fail, handleApiError } from "@/lib/apiResponse";
import { requireAdminUser } from "@/lib/session";
import { userUpsertSchema } from "@/lib/validation/user";
import { userService } from "@/services/userService";
import { toSafeUser } from "@/lib/sanitize";

export async function GET() {
  try {
    await requireAdminUser();
    const users = await userService.list();
    return ok({ users: users.map(toSafeUser) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminUser();
    const body = await req.json();
    const parsed = userUpsertSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors as Record<
        string,
        string[]
      >;
      return fail("VALIDATION_ERROR", "入力内容に誤りがあります", fieldErrors);
    }

    const user = await userService.upsert(admin.id, parsed.data);
    return ok({ user: toSafeUser(user) });
  } catch (err) {
    return handleApiError(err);
  }
}

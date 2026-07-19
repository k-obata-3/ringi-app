import { NextRequest } from "next/server";
import { ok, fail, handleApiError } from "@/lib/apiResponse";
import { requireAdminUser } from "@/lib/session";
import { toggleActiveSchema } from "@/lib/validation/user";
import { userService } from "@/services/userService";
import { toSafeUser } from "@/lib/sanitize";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminUser();
    const body = await req.json();
    const parsed = toggleActiveSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors as Record<
        string,
        string[]
      >;
      return fail("VALIDATION_ERROR", "入力内容に誤りがあります", fieldErrors);
    }

    const user = await userService.toggleActive(admin.id, parsed.data.userId);
    return ok({ user: toSafeUser(user) });
  } catch (err) {
    return handleApiError(err);
  }
}

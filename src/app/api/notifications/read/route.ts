import { NextRequest } from "next/server";
import { z } from "zod";
import { ok, fail, handleApiError } from "@/lib/apiResponse";
import { requireSessionUser } from "@/lib/session";
import { notificationRepository } from "@/repositories/notificationRepository";

const schema = z.object({
  notificationId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireSessionUser();
    const body = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors as Record<
        string,
        string[]
      >;
      return fail("VALIDATION_ERROR", "入力内容に誤りがあります", fieldErrors);
    }

    await notificationRepository.markRead(parsed.data.notificationId, user.id);
    return ok({ read: true });
  } catch (err) {
    return handleApiError(err);
  }
}

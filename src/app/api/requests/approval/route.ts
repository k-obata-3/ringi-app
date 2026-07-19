import { NextRequest } from "next/server";
import { ok, fail, handleApiError } from "@/lib/apiResponse";
import { requireSessionUser } from "@/lib/session";
import { approvalActionSchema } from "@/lib/validation/request";
import { approvalService } from "@/services/approvalService";

export async function POST(req: NextRequest) {
  try {
    const user = await requireSessionUser();
    const body = await req.json();
    const parsed = approvalActionSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors as Record<
        string,
        string[]
      >;
      return fail("VALIDATION_ERROR", "入力内容に誤りがあります", fieldErrors);
    }

    const { action, requestId, comment } = parsed.data;
    const request = await approvalService.decide(user, requestId, action, comment);
    return ok({ request });
  } catch (err) {
    return handleApiError(err);
  }
}

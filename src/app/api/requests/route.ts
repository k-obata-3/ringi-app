import { NextRequest } from "next/server";
import { ok, fail, handleApiError, ApiError } from "@/lib/apiResponse";
import { requireSessionUser } from "@/lib/session";
import { requestActionSchema } from "@/lib/validation/request";
import { requestService } from "@/services/requestService";

export async function POST(req: NextRequest) {
  try {
    const user = await requireSessionUser();
    const body = await req.json();
    const parsed = requestActionSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors as Record<
        string,
        string[]
      >;
      return fail("VALIDATION_ERROR", "入力内容に誤りがあります", fieldErrors);
    }

    const input = parsed.data;

    if (input.action === "saveDraft") {
      const request = await requestService.saveDraft(user, {
        requestId: input.requestId,
        title: input.title,
        type: input.type,
        typeId: input.typeId,
        jsonData: input.jsonData,
        approverIds: input.approverIds,
      });
      return ok({ request });
    }

    if (input.action === "submit" || input.action === "resubmit") {
      const request = await requestService.submit(
        user,
        {
          requestId: input.requestId,
          title: input.title,
          type: input.type,
          typeId: input.typeId,
          jsonData: input.jsonData,
          approverIds: input.approverIds,
        },
        input.action === "resubmit"
      );
      return ok({ request });
    }

    if (input.action === "deleteDraft") {
      await requestService.deleteDraft(user, input.requestId);
      return ok({ deleted: true });
    }

    throw new ApiError("VALIDATION_ERROR", "不明なアクションです");
  } catch (err) {
    return handleApiError(err);
  }
}

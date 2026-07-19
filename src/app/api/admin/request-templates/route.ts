import { NextRequest } from "next/server";
import { ok, fail, handleApiError } from "@/lib/apiResponse";
import { requireAdminUser } from "@/lib/session";
import { templateSchema } from "@/lib/validation/template";
import { templateService } from "@/services/templateService";

export async function GET() {
  try {
    await requireAdminUser();
    const templates = await templateService.list();
    return ok({ templates });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminUser();
    const body = await req.json();
    const parsed = templateSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors as Record<
        string,
        string[]
      >;
      return fail("VALIDATION_ERROR", "入力内容に誤りがあります", fieldErrors);
    }

    const template = await templateService.create(parsed.data);
    return ok({ template }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

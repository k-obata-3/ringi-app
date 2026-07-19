import { NextRequest } from "next/server";
import { ok, fail, handleApiError } from "@/lib/apiResponse";
import { requireAdminUser } from "@/lib/session";
import { templateSchema } from "@/lib/validation/template";
import { templateService } from "@/services/templateService";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const template = await templateService.update(params.id, parsed.data);
    return ok({ template });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdminUser();
    await templateService.delete(params.id);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}

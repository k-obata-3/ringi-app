import { NextResponse } from "next/server";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "INVALID_STATE"
  | "UNAUTHORIZED"
  | "INTERNAL_ERROR";

const STATUS_BY_CODE: Record<ApiErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INVALID_STATE: 409,
  INTERNAL_ERROR: 500,
};

export function ok<T>(data: T, init?: number) {
  return NextResponse.json({ ok: true, data }, { status: init ?? 200 });
}

export function fail(
  code: ApiErrorCode,
  message: string,
  fieldErrors?: Record<string, string[]>
) {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(fieldErrors ? { fieldErrors } : {}),
      },
    },
    { status: STATUS_BY_CODE[code] }
  );
}

export class ApiError extends Error {
  code: ApiErrorCode;
  fieldErrors?: Record<string, string[]>;

  constructor(
    code: ApiErrorCode,
    message: string,
    fieldErrors?: Record<string, string[]>
  ) {
    super(message);
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export function handleApiError(err: unknown) {
  if (err instanceof ApiError) {
    return fail(err.code, err.message, err.fieldErrors);
  }
  console.error(err);
  return fail("INTERNAL_ERROR", "サーバー内部でエラーが発生しました");
}
